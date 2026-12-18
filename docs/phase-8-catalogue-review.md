# Phase 8 catalogue review inventory

Read-only snapshot of the linked hosted catalogue on 18 December 2026. These metadata checks identify review work; they do not establish that a website is suitable for children or that its current content matches its catalogue description.

| Measure | Count |
| --- | ---: |
| All website records | 576 |
| Approved and active | 567 |
| Approved and active, embedding allowed | 360 |
| Approved and active, embedding unknown | 195 |
| Approved and active, embedding blocked | 12 |
| Approved and active, no `last_validated_at` | 462 |
| Approved and active, no stored thumbnail | 302 |

The 105 live records with a validation timestamp were last validated between 30 and 31 October 2026. The `last_validated_at` field is not a child-suitability decision. The most populated categories are `fun-stuff` (189 live sites), `education-learning` (163) and `other` (151); sites can have multiple categories, so these counts overlap.

## Review queue

1. Review the 12 active records whose embedding status is `blocked`. The status suggests the in-app viewer may not show the intended page. An administrator should verify each and decide whether to keep it active, update it, or deactivate it. Examples include **Encyclopedia Dramatica**, **Liveuamap UK**, **GlobalComix**, and **Bad Kids Jokes**. These names also warrant an explicit child-suitability review; a title alone cannot settle that decision.
2. Review the 195 active records with unknown embedding status. Verify that the page loads usefully in the viewer and that its current destination and redirects are expected.
3. Work through the 462 active records without a validation timestamp, prioritising newly added sites and categories with open user-generated content, current events, or external accounts. Record both technical validation and a separate suitability judgment; embedding alone is insufficient.
4. For all approved sites, document an age-appropriate catalogue standard, review frequency, who can approve changes, and a path to remove sites when content changes. The existing report and administrator controls can support this process, but no complete suitability review is recorded.

No production catalogue status was changed during this inventory. A human reviewer needs to inspect live external content and apply an agreed standard before bulk approval or removal decisions.
