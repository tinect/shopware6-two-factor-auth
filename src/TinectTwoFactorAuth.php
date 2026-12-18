<?php

declare(strict_types=1);

namespace Tinect\TwoFactorAuth;

use Doctrine\DBAL\Connection;
use Shopware\Core\Framework\Plugin;
use Shopware\Core\Framework\Plugin\Context\UninstallContext;
use Tinect\TwoFactorAuth\Service\SecretStorage;

class TinectTwoFactorAuth extends Plugin
{
    /**
     * Data of the customer 2FA up to 8.x. It moved to "Customer login: passkeys, social login & 2FA"
     * (tinect/storefront-login-methods), which copies it from these tables when it is activated.
     */
    private const CUSTOMER_TABLES = [
        'rl_2fa_customer_secret',
        'rl_2fa_customer_email',
        'rl_2fa_customer_challenge',
        'rl_2fa_trusted_device',
    ];

    private const CUSTOMER_MAIL_TEMPLATE_TYPE = 'tinect_2fa_email_code';

    private const CUSTOMER_DATA_COPIED_KEY = 'TinectStorefrontLoginMethods.legacy.twoFactorImportedAt';

    public function executeComposerCommands(): bool
    {
        return true;
    }

    public function uninstall(UninstallContext $uninstallContext): void
    {
        parent::uninstall($uninstallContext);

        if ($uninstallContext->keepUserData()) {
            return;
        }

        $connection = $this->container?->get(Connection::class);
        if (!$connection instanceof Connection) {
            return;
        }

        $connection->executeStatement(\sprintf('DROP TABLE IF EXISTS `%s`', SecretStorage::USER_TABLE));

        if ($this->canRemoveCustomerData($connection)) {
            $this->removeCustomerData($connection);
        }
    }

    /**
     * Customer data of 8.x is only removed once the new plugin copied it, or when there is none:
     * uninstalling this plugin before the switch must not lose the customers' 2FA.
     */
    private function canRemoveCustomerData(Connection $connection): bool
    {
        $copied = $connection->fetchOne(
            'SELECT 1 FROM `system_config` WHERE `configuration_key` = :key',
            ['key' => self::CUSTOMER_DATA_COPIED_KEY]
        );
        if ($copied !== false) {
            return true;
        }

        foreach (self::CUSTOMER_TABLES as $table) {
            if ($this->tableExists($connection, $table)
                && $connection->fetchOne(\sprintf('SELECT 1 FROM `%s` LIMIT 1', $table)) !== false
            ) {
                return false;
            }
        }

        return true;
    }

    private function removeCustomerData(Connection $connection): void
    {
        foreach (self::CUSTOMER_TABLES as $table) {
            $connection->executeStatement(\sprintf('DROP TABLE IF EXISTS `%s`', $table));
        }

        $connection->executeStatement(
            'DELETE `mail_template` FROM `mail_template`
            INNER JOIN `mail_template_type` ON `mail_template_type`.`id` = `mail_template`.`mail_template_type_id`
            WHERE `mail_template_type`.`technical_name` = :name',
            ['name' => self::CUSTOMER_MAIL_TEMPLATE_TYPE]
        );
        $connection->delete('mail_template_type', ['technical_name' => self::CUSTOMER_MAIL_TEMPLATE_TYPE]);
    }

    private function tableExists(Connection $connection, string $table): bool
    {
        return $connection->fetchOne(
            'SELECT 1 FROM `information_schema`.`TABLES` WHERE `TABLE_SCHEMA` = DATABASE() AND `TABLE_NAME` = :table',
            ['table' => $table]
        ) !== false;
    }
}
