# Phase 8 owner checks

The engineering and automated checks are recorded in [Phase 8 progress](phase-8-progress.md). The project owner confirmed that published Google sign-in succeeds in a private browser, **For you** appears, reloading preserves the signed-in session, and the guest prompt returns after sign-out. The privacy and cookie decisions below remain open. The owner has deferred the authenticated hosted preview-fetch check and the manual browser-zoom/screen-reader check; do not treat those checks as passed.

## Published Google sign-in

1. In a private browser window, open <https://flukewheel.github.io/> and choose **Log in → Sign in with Google**.
2. Complete sign-in with your own Google account. Confirm that you return to Flukewheel, the account menu appears, and **For you** shows recommendations. The owner has confirmed sign-in and **For you**.
3. Reload once to confirm the session restores. Sign out and confirm the guest prompt returns. The owner has confirmed both checks. Report any error text or unexpected redirect. Do not send passwords, codes or session tokens.

The automated check verified that the published button reaches `accounts.google.com`. The owner then completed a real account sign-in.

## Privacy and cookie decisions

Use the [technical privacy review](phase-8-privacy-review.md) to decide and record:

- Purposes and lawful bases, processors/recipients and transfer details. The owner has supplied Shaun Schwegler and flukewheel@gmail.com for the controller/contact fields.
- Retention periods or criteria for accounts, guest suggestions, moderation and operational records.
- The consent/disclosure flow for embedded sites. A 21 November sample found third-party cookies on four of twelve viewer routes before any separate notice; their purposes and behaviour across browsers still need assessment.
- The public privacy notice and any minors policy.
- Review the [child privacy and safety assessment](phase-8-children-dpia.md), including account eligibility, external-site suitability and the age-appropriate catalogue review.

These are owner decisions because the repository cannot establish legal identity, business purpose or retention rationale. The current UI should not claim that external sites are cookie-free; the broader sample found third-party cookies, and the catalogue contains many independently operated sites.
