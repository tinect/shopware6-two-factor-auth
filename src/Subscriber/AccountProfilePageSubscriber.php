<?php

declare(strict_types=1);

namespace Tinect\TwoFactorAuth\Subscriber;

use Shopware\Storefront\Page\Account\Profile\AccountProfilePageLoadedEvent;
use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Tinect\TwoFactorAuth\Service\ConfigurationService;
use Tinect\TwoFactorAuth\Service\CustomerMethodResolver;
use Tinect\TwoFactorAuth\Service\TrustedDeviceService;

#[AutoconfigureTag(name: 'kernel.event_subscriber')]
readonly class AccountProfilePageSubscriber implements EventSubscriberInterface
{
    public function __construct(
        private CustomerMethodResolver $methodResolver,
        private ConfigurationService $configurationService,
        private TrustedDeviceService $trustedDeviceService,
    ) {
    }

    public static function getSubscribedEvents(): array
    {
        return [
            AccountProfilePageLoadedEvent::class => 'onProfilePageLoaded',
        ];
    }

    public function onProfilePageLoaded(AccountProfilePageLoadedEvent $event): void
    {
        $context = $event->getSalesChannelContext();
        $customer = $context->getCustomer();
        $salesChannelId = $context->getSalesChannelId();
        $method = $customer === null ? null : $this->methodResolver->resolve($customer->getId(), $salesChannelId, $customer->getEmail());

        $event->getPage()->addArrayExtension('tinect2fa', [
            'enabled' => $method !== null,
            'method' => $method,
            'forced' => $customer === null
                ? $this->configurationService->isStorefrontForced($salesChannelId)
                : $this->methodResolver->isForced($customer->getId(), $salesChannelId, $customer->getEmail()),
            'trustedDeviceDays' => $this->configurationService->getStorefrontTrustedDeviceDays($salesChannelId),
            'trustedDevices' => $customer === null ? [] : $this->trustedDeviceService->getDevices($customer->getId(), $event->getRequest()),
        ]);
    }
}
