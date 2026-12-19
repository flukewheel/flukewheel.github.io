# Phase 8 owner checks

The engineering and automated checks are recorded in [Phase 8 progress](phase-8-progress.md). The project owner confirmed that published Google sign-in succeeds in a private browser, **For you** appears, reloading preserves the signed-in session, and the guest prompt returns after sign-out. The hosted authenticated preview-fetch and automated real browser-zoom checks passed on 18 December. A manual screen-reader listening and interaction check is still open.

## Published Google sign-in

1. In a private browser window, open <https://flukewheel.github.io/> and choose **Log in → Sign in with Google**.
2. Complete sign-in with your own Google account. Confirm that you return to Flukewheel, the account menu appears, and **For you** shows recommendations. The owner has confirmed sign-in and **For you**.
3. Reload once to confirm the session restores. Sign out and confirm the guest prompt returns. The owner has confirmed both checks. Report any error text or unexpected redirect. Do not send passwords, codes or session tokens.

The automated check verified that the published button reaches `accounts.google.com`. The owner then completed a real account sign-in.

## Privacy and catalogue decisions

Use the [technical privacy review](phase-8-privacy-review.md) and [purpose-by-purpose privacy decision sheet](phase-8-privacy-decisions.md) to decide and record:

- Review the documented [legitimate interests assessment](phase-8-legitimate-interests-assessment.md) against actual child use and catalogue safeguards. The current-purpose bases and interests now appear in the draft notice. Verify remaining processors/recipients and transfer details. The owner has supplied Shaun Schwegler and flukewheel@gmail.com for the controller/contact fields.
- The [database retention schedule](phase-8-retention-schedule.md) now automates guest suggestions, reviewed member suggestions, moderation records and short-lived operational records. The owner chose to leave inactive accounts until account deletion. Confirm the chosen periods and separately verify provider logs and backups.
- The owner has chosen to leave cookie and age checks to external sites. The viewer still embeds them directly. The [ICO guidance on third-party cookies](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guide-to-pecr/cookies-and-similar-technologies/) indicates the embedding service can also have responsibilities; this approach needs a legal assessment rather than being treated as resolved by the external site's policy.
- The public privacy notice and any minors policy.
- Review the [child privacy and safety assessment](phase-8-children-dpia.md), including account eligibility, external-site suitability and the age-appropriate catalogue review.
- Use the [catalogue review standard](phase-8-catalogue-standard.md) and [hosted inventory](phase-8-catalogue-review.md) to enforce the owner's pornography-only listing rule and review sites with blocked or unknown embedding. GlobalComix is restored; Encyclopedia Dramatica remains removed by the owner's specific decision. The database has 566 active approved sites, including 11 marked embedding blocked. Metadata alone cannot decide what an independent site currently displays.

These are owner decisions because the repository cannot establish legal identity, business purpose or retention rationale. The current UI should not claim that external sites are cookie-free; the broader sample found third-party cookies, and the catalogue contains many independently operated sites.

The owner has since confirmed that Shaun Schwegler operates Flukewheel personally in the UK and plans a Google AdSense ad alongside a Flukewheel Premium promotion on a separate transition screen after about five to seven Wheel spins, plus a £2.99/month Premium plan. The [terms draft](terms-and-conditions-draft.md) and [privacy draft](phase-8-privacy-notice-draft.md) contain publication notes for the remaining legal, provider and retention decisions. Ads and Premium are not live. The proposed transition screen still needs review against AdSense placement rules before it is built.

## Manual accessibility check

Listen to the published homepage, sign-in, recent catalogue, viewer and settings in a screen reader, including keyboard navigation, announcements after actions and return of focus. The automated checks found no unnamed interactive controls on four published views, and Firefox 200%/400% zoom plus 320 px reflow found no horizontal overflow, but they cannot judge spoken order or usability. Report the browser and screen reader used and any control where the announcement or focus is confusing.
