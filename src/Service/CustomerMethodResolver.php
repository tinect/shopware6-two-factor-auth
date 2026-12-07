<?php

declare(strict_types=1);

namespace Tinect\TwoFactorAuth\Service;

use Doctrine\DBAL\Connection;
use Shopware\Core\Framework\Uuid\Uuid;

/**
 * Decides which second factor a storefront customer has to pass.
 */
readonly class CustomerMethodResolver
{
    public const METHOD_TOTP = 'totp';
    public const METHOD_EMAIL = 'email';

    public function __construct(
        private SecretStorage $secretStorage,
        private ConfigurationService $configurationService,
        private Connection $connection,
    ) {
    }

    /**
     * For callers without a sales channel context, like the administration: uses the customer's own sales channel.
     *
     * @return self::METHOD_*|null
     */
    public function resolveForCustomer(string $customerId): ?string
    {
        if (!Uuid::isValid($customerId)) {
            return null;
        }

        $customer = $this->connection->fetchAssociative(
            'SELECT LOWER(HEX(`sales_channel_id`)) AS `salesChannelId`, `email` FROM `customer` WHERE `id` = :id',
            ['id' => Uuid::fromHexToBytes($customerId)]
        );

        if (!\is_array($customer) || !\is_string($customer['salesChannelId'])) {
            return null;
        }

        return $this->resolve($customerId, $customer['salesChannelId'], \is_string($customer['email']) ? $customer['email'] : null);
    }

    /**
     * @param string|null $customerEmail the customer's e-mail address, loaded when needed and not given
     *
     * @return self::METHOD_*|null
     */
    public function resolve(string $customerId, string $salesChannelId, ?string $customerEmail = null): ?string
    {
        // The app keeps working even with storefront 2FA turned off, so nobody loses a factor they set up.
        if ($this->secretStorage->getCustomerSecret($customerId) !== null) {
            return self::METHOD_TOTP;
        }

        if (!$this->configurationService->isStorefrontEnabled($salesChannelId)) {
            return null;
        }

        if ($this->secretStorage->hasCustomerEmail($customerId)
            || $this->isForced($customerId, $salesChannelId, $customerEmail)
        ) {
            return self::METHOD_EMAIL;
        }

        return null;
    }

    /**
     * Whether the customer gets e-mail codes without choosing them: for all customers or for their e-mail domain.
     */
    public function isForced(string $customerId, string $salesChannelId, ?string $customerEmail = null): bool
    {
        if ($this->configurationService->isStorefrontForced($salesChannelId)) {
            return true;
        }

        if ($this->configurationService->getStorefrontForceDomains($salesChannelId) === []) {
            return false;
        }

        if ($customerEmail === null && Uuid::isValid($customerId)) {
            $email = $this->connection->fetchOne(
                'SELECT `email` FROM `customer` WHERE `id` = :id',
                ['id' => Uuid::fromHexToBytes($customerId)]
            );
            $customerEmail = \is_string($email) ? $email : null;
        }

        return $customerEmail !== null
            && $this->configurationService->isStorefrontForcedForEmail($customerEmail, $salesChannelId);
    }
}
