# Settings sections and authenticator MFA

## Implemented flow

1. Settings uses five native expandable sections: profile, interests, account security, data, and account deletion. Existing actions remain in their sections.
2. A signed-in member can enroll one TOTP authenticator in Account security. The QR code and manual secret stay in component memory. The six digit entry boxes advance focus and submit automatically when full, showing verification progress and the result. A valid code activates the factor. Cancelling unenrolls the unverified factor.
3. Supabase Auth supplies the sign-in challenge after password, Google, or a restored session. `AuthProvider` checks the current and next assurance levels before exposing the member to account features. The member can verify a code or sign out.
4. Restrictive RLS policies deny access to private member rows and avatar objects from an AAL1 token when the account has a verified factor. Elevated Edge Functions check assurance before using service-role access for member operations. Guest discovery remains available.
5. Removing the factor requires an AAL2 session and confirmation. A member who loses the authenticator must contact the site owner for recovery; there is no self-service recovery code flow in this application.

## Rollout order

1. Run lint, typecheck, unit tests and production build. Verify the settings expansion, enrollment QR, wrong and correct code, sign-out and sign-in challenge in local Supabase.
2. Apply `20261218120000_member_mfa_access.sql` to the hosted development backend, then deploy the changed `bump-website`, `admin-catalogue`, `process-avatar`, and `delete-account` functions. Verify AAL1 direct REST/RPC/Storage denial and AAL2 access with a disposable account.
3. Publish the frontend only after the backend checks pass. Verify password and Google sign-in, refresh, failed code retry, factor removal, and account deletion on the published origin.
4. For a lost device, verify account ownership out of band before resetting any factor. An administrator can use Supabase Auth's server-only `admin.mfa.listFactors({ userId })` to identify the factor and `admin.mfa.deleteFactor({ userId, id: factorId })` to remove it. The member then signs in and enrolls a new authenticator. Never place the service key or factor-reset operation in the browser. Record the recovery action privately. Keep the privacy and child-safety work tracked in Phase 8.

## Local verification on 18 December 2026

An isolated Supabase stack on 546xx ports completed a fresh reset through the MFA migration. A disposable account passed TOTP enrollment, AAL1 private-profile denial after enrollment, AAL2 access, the next sign-in challenge and factor removal. All 12 rollback-only SQL checks passed. The existing account/settings browser journey passed in Chromium, and the new enrollment/sign-in/removal journey passed in Chromium and mobile Chromium. The working Flukewheel database was not reset.

The hosted development backend received the MFA migration and the four changed Edge Functions on 18 December 2026. A disposable hosted account passed TOTP enrollment, AAL1 private-profile denial, AAL2 access, the next sign-in challenge and factor removal; the account was deleted afterward. The Pages workflow passed lint, tests, build, secret scan, and deployment. The published origin returned the new app bundle with authenticator UI and without the removed homepage link. The full signed-in browser journey on the published origin remains to be checked.
