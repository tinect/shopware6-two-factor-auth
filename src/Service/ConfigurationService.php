<?php

declare(strict_types=1);

namespace Tinect\TwoFactorAuth\Service;

use Shopware\Core\System\SystemConfig\SystemConfigService;

readonly class ConfigurationService
{
    public const CONFIGURATION_KEY = 'TinectTwoFactorAuth.config.';

    public function __construct(private SystemConfigService $systemConfig)
    {
    }

    public function getAdministrationCompany(?string $salesChannelId = null): string
    {
        return $this->systemConfig->getString(self::CONFIGURATION_KEY . 'administrationCompany', $salesChannelId);
    }

    public function isStorefrontEnabled(?string $salesChannelId = null): bool
    {
        return $this->systemConfig->getBool(self::CONFIGURATION_KEY . 'storefrontEnabled', $salesChannelId);
    }

    public function isStorefrontForced(?string $salesChannelId = null): bool
    {
        return $this->systemConfig->getBool(self::CONFIGURATION_KEY . 'storefrontForce', $salesChannelId);
    }

    /**
     * Whether enforcing applies to a customer with this e-mail address: for all customers or for the domain.
     */
    public function isStorefrontForcedForEmail(string $email, ?string $salesChannelId = null): bool
    {
        if ($this->isStorefrontForced($salesChannelId)) {
            return true;
        }

        $domains = $this->getStorefrontForceDomains($salesChannelId);
        if ($domains === []) {
            return false;
        }

        $position = strrpos($email, '@');
        if ($position === false) {
            return false;
        }

        $domain = self::normalizeDomain(substr($email, $position + 1));

        return $domain !== '' && \in_array($domain, $domains, true);
    }

    /**
     * Normalized domains of the "Enforce 2FA for e-mail domains" option: lowercase, punycode, without a leading "@".
     *
     * @return list<string>
     */
    public function getStorefrontForceDomains(?string $salesChannelId = null): array
    {
        $value = $this->systemConfig->getString(self::CONFIGURATION_KEY . 'storefrontForceDomains', $salesChannelId);

        $domains = [];
        foreach (preg_split('/[\s,;]+/', $value) ?: [] as $domain) {
            $domain = self::normalizeDomain($domain);
            if ($domain !== '') {
                $domains[$domain] = $domain;
            }
        }

        return array_values($domains);
    }

    private static function normalizeDomain(string $domain): string
    {
        $domain = rtrim(ltrim(trim($domain), '@'), '.');
        if ($domain === '') {
            return '';
        }

        // Shopware stores e-mail addresses with internationalized domains in punycode.
        if (!mb_check_encoding($domain, 'ASCII')) {
            $ascii = idn_to_ascii($domain);
            if (\is_string($ascii)) {
                $domain = $ascii;
            }
        }

        return strtolower($domain);
    }

    public function getStorefrontTrustedDeviceDays(?string $salesChannelId = null): int
    {
        return max(0, $this->systemConfig->getInt(self::CONFIGURATION_KEY . 'storefrontTrustedDeviceDays', $salesChannelId));
    }

    public function getStorefrontCompany(?string $salesChannelId = null): string
    {
        return $this->systemConfig->getString(self::CONFIGURATION_KEY . 'storefrontCompany', $salesChannelId);
    }
}
