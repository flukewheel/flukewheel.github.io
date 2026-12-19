# Flukewheel catalogue review standard

Working moderation rule for Phase 8, based on the owner's choice to exclude explicit adult content while allowing under-13 accounts. It governs Flukewheel's own listing decisions; each independent site remains responsible for its own service. A reviewer must inspect the current page and the site's relevant audience/content rules. Names, descriptions, embedding status and a successful HTTP response alone are insufficient.

## Keep or approve a listing only when

1. The destination and redirects are the intended website and do not expose explicit sexual content or clearly adult-only material through the selected landing page or its ordinary navigation. Do not list a broad user-generated catalogue that permits 18+/NSFW content unless a stable, genuinely restricted child-suitable destination is verified.
2. Record the destination's stated age rules and do not describe access as available to everyone where the site sets restrictions. The external operator remains responsible for applying its own access rules. A restriction alone does not decide whether Flukewheel lists the site; the actual content and landing page determine whether it conflicts with the no-adult-content rule.
3. The page is useful in Flukewheel's viewer, or an explicit product decision records why a blocked embedding remains listed. A technical recheck is separate from a content decision.
4. The reviewer records the page checked, date, content/audience finding, embedding result, and decision in the existing administrator recheck note. Mark a report as handled only after resolving the listing decision. Do not include visitors' personal details in review notes.

## Review order and response

- **Immediate pause:** A credible report or direct observation of explicit adult content, an unexpected redirect to such content, malware or a serious privacy/safety issue. Deactivate the listing while it is investigated; restore only after a documented review.
- **Priority review:** The 10 active entries marked embedding blocked, then the 195 marked unknown, sites with open user-generated content, changing news/current events, external accounts, and any site with a report. The [inventory](phase-8-catalogue-review.md) records current counts.
- **Routine review:** Work through the existing 30-day recheck queue. Its daily cron job enqueues up to 25 stale or never-validated active sites; **it does not inspect or approve content automatically**. A completed technical recheck is not proof of ongoing suitability.
- **Storage review:** If an embedded site sets analytics or advertising storage before an informed choice, flag the entry for the [privacy review](phase-8-privacy-review.md). Do not label the storage necessary from a cookie name alone. Resolve by a compliant embed choice or a different destination before treating the privacy issue as closed.

The GlobalComix and Encyclopedia Dramatica deactivations illustrate the immediate-pause rule. This standard establishes review criteria; it does not claim that all 565 currently active websites have passed the review.
