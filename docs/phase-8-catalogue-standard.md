# Flukewheel catalogue review standard

Working moderation rule for Phase 8. The owner bans **pornography from Flukewheel's own catalogue**: do not list a pornographic website as a Flukewheel discovery or accept pornographic material in a submission. A general-interest site is not excluded just because some pages it independently offers are 18+ or change after listing. The operator of each external site controls and is responsible for its own content and age rules. Flukewheel remains responsible for its own listing decisions and data handling; this document does not make a blanket legal-liability determination.

## Listing checks

1. Check the intended landing URL and redirects. Reject a destination that is itself pornographic or redirects to a pornographic page. Do not classify a broad site as pornographic solely because it permits some 18+ material elsewhere.
2. Record the destination's stated age rules without attempting to enforce those rules for the external operator. Do not describe restricted content as freely available to all visitors.
3. Check whether the landing page works usefully in Flukewheel's viewer. A blocked embed is a technical issue for review, separate from the pornography rule.
4. Record the page checked, date, finding, embedding result and decision in the administrator recheck note. Do not include visitors' personal details in review notes.

## Review order and response

- **Immediate pause:** A credible report or direct observation that Flukewheel itself lists pornography, that a listing redirects to it, or that a destination is malicious. Deactivate pending investigation; restore only after a documented review. Encyclopedia Dramatica remains removed by the owner's specific decision.
- **Priority review:** The 11 active entries marked embedding blocked, then the 195 marked unknown, sites with reports and rapidly changing destinations. The [inventory](phase-8-catalogue-review.md) records current counts.
- **Routine review:** The existing daily cron job enqueues up to 25 stale or never-validated active sites for human review. It does not inspect content or decide suitability automatically.
- **Storage review:** If an embedded site sets analytics or advertising storage before an informed choice, flag it for the [privacy review](phase-8-privacy-review.md). Do not label storage necessary from a cookie name alone.

GlobalComix was briefly deactivated under an overbroad rule and restored after the owner clarified this policy. The standard supplies review criteria; it does not claim that all 566 currently active websites have been reviewed.
