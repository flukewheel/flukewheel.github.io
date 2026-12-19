# Phase 8 technical privacy review

This is an implementation inventory for the project owner. It does not establish Flukewheel's legal bases, retention schedule or a complete cookie consent policy. On 6 December the owner said the site is suitable for children and chose guest browsing for under-13s; on 12 December the owner changed the policy to allow under-13 accounts and removed the self-declaration. The owner supplied Shaun Schwegler and flukewheel@gmail.com as the publishable controller name and privacy contact.

## Data currently used

| Data | Purpose in the app | Current lifetime and controls |
| --- | --- | --- |
| Supabase Auth account, email and session | Sign-in, recovery and owner-scoped access | Session persists in browser storage until sign-out, expiry or deletion. Account deletion calls the server function and removes the Auth user. |
| Profile username and avatar | Account display | Profile is owner-scoped; the avatar is in a private Storage bucket. Account deletion removes avatar objects and the profile. |
| Interests, reactions, bookmarks and visit history | Saved activity and optional personalisation | Owner-scoped rows persist while the account exists. Members can clear history, export these collections and delete the account. The new `personalisation_enabled` account setting defaults off for new and existing members; when off, recommendation and Wheel scoring ignore these account signals. The member may explicitly enable and later disable scoring. The records themselves still exist for their saved-activity features. |
| Website suggestions and moderation records | Catalogue review and abuse handling | A guest suggestion has no account ID. Member suggestions are exportable and deleted with the account. The new daily job deletes guest suggestions after 180 days, reviewed member suggestions after 12 months and moderation events after 12 months, with a time-limited investigation hold. Pending member suggestions await review or account deletion. |
| Discovery quota counters | Limit costly requests | Member counters use verified Auth IDs; guest Bump calls share one counter. The daily cleanup removes counters older than two days. No guest IP is stored by this code. |
| Browser session state | Restore interest, recent discovery IDs, scroll position and pending sign-in action | Primarily `sessionStorage`, which is scoped to the tab session. A cross-tab Auth return route is placed in `localStorage` and ignored after one hour. Supabase Auth also persists its session in browser storage. |

On 18 December 2026, the linked hosted database contained one guest suggestion dated 3 December. The [retention schedule](phase-8-retention-schedule.md) records the new lightweight daily cleanup, including the report throttle and finished validation jobs. The owner chose to keep inactive accounts until user deletion. Supabase Free-plan log and backup terms are documented; any manual exports and other providers' periods remain to be verified.

The app does not load an analytics SDK or deliberately set a first-party tracking cookie in its source. Account and activity data are processed by Supabase as the backend; Google receives information during Google OAuth. A loaded external website receives the browser connection and may use storage or cookies. The owner's description that data is used only “internally” should not be published as a claim that no other provider receives data.

The owner has decided that external sites should handle their own cookies and age assurance. No new Flukewheel viewer choice or account age check is planned on that basis. This records the product decision, not a finding that Flukewheel has no responsibility: it embeds external pages directly, and four of twelve sampled viewer routes set third-party cookies in the Flukewheel browser context. The [ICO's cookie guidance](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guide-to-pecr/cookies-and-similar-technologies/) calls for appropriate arrangements for third-party cookies. The applicable information and consent obligations still need a legal assessment before the notice can be finalised.

In one headless guest sample on 8 November 2026, the published homepage and a recently added site's viewer produced no cookies visible to that Chromium context; the viewer did request `picturesofwalls.com`. This is a single-site sample under one browser configuration and cannot establish behavior for every catalogue site or browser.

On 21 November 2026, a broader read-only sample loaded 12 approved viewer routes on the published origin in separate fresh, signed-out headless Chromium contexts. Each route was observed for three seconds after its iframe appeared. Four routes left cookies in the browser context:

| Viewer route | Cookie names and domains observed |
| --- | --- |
| Age Geek | `TESTCOOKIESENABLED` on `www.agegeek.com` |
| Liveable Leicester Redux | `_GRECAPTCHA` on `www.google.com`; partitioned `__cf_bm` on `.ice.org.uk` |
| School for Poetic Computation | `is_unique` and `is_visitor_unique` on `.statcounter.com` |
| Skate | Partitioned `cf_clearance` on `.soweme.com` |

The other eight sampled routes had no cookies visible to that Chromium context during the observation window. All 12 made external requests, ranging from one to 78 requests per route. No cookie values were read or recorded. This sample shows that embedded sites can store third-party cookies before Flukewheel displays any separate consent notice. It does not establish each cookie's purpose, lifetime, legal classification, or behaviour in other browsers or later visits. The owner still needs to decide the consent and disclosure approach; the sample is not a complete catalogue audit.

## External websites

The homepage does not mount an external website. A viewer route mounts the external iframe as soon as the approved site's catalogue data resolves, without a separate load choice. The iframe uses a sandbox with forms, scripts and same-origin behavior allowed, and a strict-origin-when-cross-origin referrer policy. The external site can receive the visitor's IP address and origin referrer and may set cookies or collect other data. Its behavior is outside the catalogue database and can change after approval. An embedded site's redirects are handled by the browser. Separately, on administrator approval, the server requests the site's page and advertised preview image and stores a copy in the public thumbnail bucket. Card viewers load that stored copy rather than contacting the image host directly.

The [ICO consent guidance](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/how-do-we-manage-consent-in-practice/) discusses feature-led consent for embedded content, including information about the relevant technologies and third parties before access. Direct viewer loading means the external request occurs before any separate in-viewer choice. Cookie purposes, third parties, and withdrawal behavior still require review, especially for children.

## Owner decisions needed before a final privacy notice

1. The current-purpose lawful bases and balancing analysis are recorded in the [legitimate interests assessment](phase-8-legitimate-interests-assessment.md). Verify recipients/processors and international transfers. The controller name and contact are recorded in the [working notice](phase-8-privacy-notice-draft.md).
2. Confirm and review the implemented [database retention periods](phase-8-retention-schedule.md), document the rationale for retaining accounts until user deletion, and verify provider log and backup periods.
3. Cookie and similar-technology audit of Supabase Auth, Google sign-in and a representative set of embedded sites; then the applicable consent and disclosure flow.
4. Age assurance, child-readable information and the remaining Children's Code safeguards for under-13 accounts. The chosen bases do not rely on GDPR consent for current app purposes, so the Article 8 parental-consent route is not used for those purposes. This does not settle any consent required under PECR or for future processing. The sign-up interface has no age check or authorisation flow.

The [ICO privacy information guidance](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/the-right-to-be-informed/what-privacy-information-should-we-provide/) calls for the controller's identity, purposes, lawful basis, recipients, retention periods or criteria, and rights information. Its [storage limitation guidance](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/data-protection-principles/a-guide-to-the-data-protection-principles/storage-limitation/) leaves the specific retention period to the organisation to justify. This review records the implementation facts so those decisions can be made without guessing.
