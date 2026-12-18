# Two-factor authentication for the Shopware 6 administration
[![Latest Stable Version](https://poser.pugx.org/tinect/shopware6-two-factor-auth/v)](//packagist.org/packages/tinect/shopware6-two-factor-auth)
[![Total Downloads](https://poser.pugx.org/tinect/shopware6-two-factor-auth/downloads)](//packagist.org/packages/tinect/shopware6-two-factor-auth)
[![License](https://poser.pugx.org/tinect/shopware6-two-factor-auth/license)](//packagist.org/packages/tinect/shopware6-two-factor-auth)

![Two Factor Authentication for Shopware 6](https://user-images.githubusercontent.com/3930922/90954708-f8394c80-e476-11ea-940d-4733d4ce2588.png)

> **Fork notice**
> This is a maintained fork of [runelaenen/shopware6-two-factor-auth](https://github.com/runelaenen/shopware6-two-factor-auth),
> originally created and published by [Rune Laenen](https://github.com/runelaenen) and [Kraftware](https://www.kraftware.be).
> The original repository seems no longer maintained, so this fork continues development under the
> package name `tinect/shopware6-two-factor-auth`.

Add extra security to the administration of your Shopware 6 shop: administration users confirm their login with a
code from an authenticator app.

> **2FA for customers moved**
> From 9.0 on, this plugin only protects administration users. The 2FA for customers (storefront and Store API, codes
> by e-mail, trusted devices, dashboard widgets) is part of
> [Customer login: passkeys, social login & 2FA](https://github.com/tinect/TinectStorefrontLoginMethods)
> (`tinect/storefront-login-methods`), together with passkeys and social login. See
> [Updating from 8.x to 9.0](#updating-from-8x-to-90).

## Features
 - Authenticator apps (TOTP), for example Google Authenticator, Microsoft Authenticator, Authy, Bitwarden, ...
 - 2FA for administration users, set up in the user profile or by admins in the user detail
 - Also asked for API logins of administration users with a password (`tinect_2fa_otp`)
 - Every code is accepted only once, also within its 30 second window
 - Local QR code generation
 - Fully localized: English, German, French, Dutch, Polish

## Installation guide

This plugin can only be installed using Composer.

```
# Install plugin using composer
composer require tinect/shopware6-two-factor-auth

# Refresh plugins & install & activate plugin
bin/console plugin:refresh
bin/console plugin:install --activate TinectTwoFactorAuth

# Build javascript files
bin/build-js.sh
```

## Updating from 8.x to 9.0

9.0 removes everything for customers. Customers with 2FA set up are no longer asked for a code until the customer 2FA
is active again in the new plugin:

1. Install [Customer login: passkeys, social login & 2FA](https://github.com/tinect/TinectStorefrontLoginMethods)
   (`composer require tinect/storefront-login-methods`) together with this update.
2. Activate it. It copies the customers' authenticator apps, e-mail code choices, trusted devices, the e-mail code
   mail template and the storefront configuration (`TinectTwoFactorAuth.config.storefront*`) once. Nothing of this
   plugin is changed by the copy.
3. Keep this plugin for administration users. If nobody uses it there, it can be uninstalled.

The new plugin can not be activated while 8.x is active, the two would both ask customers for a code.

The customer data of 8.x (`rl_2fa_customer_*`, `rl_2fa_trusted_device`, mail template type `tinect_2fa_email_code`)
stays in the database. Uninstalling this plugin without keeping its data removes it only if the new plugin copied it
before, or if it is empty, so it can not get lost before the switch.

Without the new plugin, the customer 2FA is gone after the update. Stay on 8.x if you need it and can not switch.

## Updating from 8.0 or older

Secrets used to be stored in the `rl_2fa_secret` custom field of customers and users, where the Store API and
Admin API returned them. The update moves them to their own tables and removes the custom field. Enabled accounts
keep working, but downgrading after the update turns 2FA off for those accounts.

## Development
Keep in mind that 2FA authentication will not work in the development Administration watcher mode.

## Migrating from `runelaenen/shopware6-two-factor-auth`
The plugin technical name changed from `RuneLaenenTwoFactorAuth` to `TinectTwoFactorAuth`.
Existing 2FA secrets (the `rl_2fa_secret` custom field, or the `rl_2fa_customer_secret` /
`rl_2fa_user_secret` tables of newer versions) are kept as-is, so users do not have to
re-register their authenticator apps. Secrets of customers are moved from the custom field to `rl_2fa_customer_secret`
on installing; to keep them, install this plugin first and then activate
[Customer login: passkeys, social login & 2FA](https://github.com/tinect/TinectStorefrontLoginMethods), which copies
them from there. The plugin configuration
(`RuneLaenenTwoFactorAuth.config.*` vs. `TinectTwoFactorAuth.config.*`) is *not* migrated
and has to be set again after switching.

Everything else that carried the `rl` prefix is now prefixed with `tinect`. Adjust your
project if you rely on any of these:

| Before | After |
|---|---|
| snippet keys `rl-2fa.*` | `tinect-2fa.*` |
| routes `frontend.rl2fa.*`, `widgets.rl-2fa.*` | `frontend.tinect2fa.*`, `widgets.tinect-2fa.*` |
| URLs `/rl-2fa/...` | `/tinect-2fa/...` |
| admin API `_action/rl-2fa` | `_action/tinect-2fa` |
| OAuth token parameters `rl_2fa_otp`, `rl_2fa_ticket` | `tinect_2fa_otp`, `tinect_2fa_ticket` |
| Store API login parameter `rl2faOtp` | `tinect2faOtp` |
| error codes / session keys `RL_2FA_*` | `TINECT_2FA_*` |
| CSS `.rl-2fa-*`, `.rl2fa-*` | `.tinect-2fa-*`, `.tinect2fa-*` |
| storefront plugin `Rl2faVerificationPlugin`, `data-rl2fa-verification-plugin` | `Tinect2faVerificationPlugin`, `data-tinect2fa-verification-plugin` |
| admin component `rl-user-otp`, service `rl2faService`, Twig filter `rl2fa_main_js` | `tinect-user-otp`, `tinect2faService`, `tinect2fa_main_js` |
| custom field `rl_2fa_secret`, tables `rl_2fa_customer_secret`, `rl_2fa_user_secret` | **unchanged** |

```
composer remove runelaenen/shopware6-two-factor-auth
composer require tinect/shopware6-two-factor-auth
bin/console plugin:refresh
bin/console plugin:install --activate TinectTwoFactorAuth
```

## Credits
Original author: [Rune Laenen](https://github.com/runelaenen) / [Kraftware](https://www.kraftware.be) — MIT licensed.
Thanks to all [contributors](https://github.com/tinect/shopware6-two-factor-auth/graphs/contributors) of the original project.
