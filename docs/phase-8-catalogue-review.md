# Phase 8 catalogue review inventory

Linked hosted catalogue snapshot on 19 December 2026, after deactivating two conflicting entries. These metadata checks identify review work; they do not establish that a website is suitable for children or that its current content matches its catalogue description. The owner has set a policy that adult content is excluded from Flukewheel.

| Measure | Count |
| --- | ---: |
| All website records | 576 |
| Approved and active | 565 |
| Approved and active, embedding allowed | 360 |
| Approved and active, embedding unknown | 195 |
| Approved and active, embedding blocked | 10 |
| Approved and active, no `last_validated_at` | 462 |
| Approved and active, no stored thumbnail | 302 |

The 104 live records with a validation timestamp were last validated between 30 and 31 October 2026. The `last_validated_at` field is not a child-suitability decision. Category counts in the earlier snapshot overlap because sites can have multiple categories.

On 19 December, a read-only scan of the active catalogue's titles, descriptions and URLs for explicit-content terms returned nine candidate matches. Inspection found no new clear explicit-content conflict: the matches were benign names or substring matches, including **SNES Graphics**, **School for Poetic Computation** and **Nuclear Weapon Archive**. There were no active sites with a recorded `inappropriate` reaction. This is only a metadata and report check, not a review of the live pages or their later content. No additional site was deactivated on that evidence.

## Review queue

1. Review the 10 remaining active records whose embedding status is `blocked`. The status suggests the in-app viewer may not show the intended page. An administrator should verify each and decide whether to keep it active, update it, or deactivate it. Examples include **Liveuamap UK** and **Bad Kids Jokes**. The names alone cannot settle child suitability.
2. Review the 195 active records with unknown embedding status. Verify that the page loads usefully in the viewer and that its current destination and redirects are expected.
3. Work through the 462 active records without a validation timestamp, prioritising newly added sites and categories with open user-generated content, current events, or external accounts. Record both technical validation and a separate suitability judgment; embedding alone is insufficient.
4. For all approved sites, document an age-appropriate catalogue standard, review frequency, who can approve changes, and a path to remove sites when content changes. The existing report and administrator controls can support this process, but no complete suitability review is recorded.

**Encyclopedia Dramatica** was approved and active despite its widely documented NSFW content. Migration `20261218191100_deactivate_adult_catalogue_entry.sql` set it inactive in the linked hosted database, and `supabase/seed.sql` now keeps it inactive after reset. The hosted check confirmed `active=false`; the published viewer now shows “That discovery isn't available” and mounts no external iframe (`scripts/verify-published-catalogue-restriction.mjs`). This was a clear conflict with the owner's no-adult-content policy; the earlier owner decision to keep the entry active concerned whether it rendered in the viewer. A human reviewer still needs to inspect the rest of the live external content and apply an agreed standard before bulk approval or removal decisions.

**GlobalComix** was also active, though marked embedding blocked. Its [catalogue](https://globalcomix.com/browse/comics) covers broad user-published comics, its [terms](https://globalcomix.com/terms-of-use) say the site is not intended for under-13s, and its own forum confirms [18+ and NSFW comics are permitted](https://globalcomix.com/forums/threads/842/access). This conflicts with Flukewheel's no-adult-content policy for a general catalogue link. Migration `20261219052000_deactivate_globalcomix.sql` and the seed now keep it inactive. The linked hosted database confirmed `active=false`, leaving 565 approved active sites and 10 active sites marked embedding blocked. The earlier metadata keyword scan did not catch this entry, illustrating why live-page and policy review are needed.
