# Phase 8 privacy decisions for final notice

Technical findings and proposed legal questions as of 19 December 2026. This sheet is for review; it does not choose a lawful basis on the controller's behalf or establish that an external site complies with its own law.

## Current recipient and data-flow inventory

| Service | Verified role in Flukewheel | What remains to verify |
| --- | --- | --- |
| GitHub Pages | Serves the static public application at `flukewheel.github.io` | Hosting logs, retention and transfer details for a final notice. No application database is hosted there. |
| Supabase | Linked project `flukewheel-dev` in `eu-west-2` provides Auth, Postgres, Storage and Edge Functions. The organisation is on the Free plan. | Confirm the signed or applicable DPA, subprocessor list, operational transfers and whether hosted Auth uses default or custom email delivery. Database region alone does not establish that all processing stays in the UK. Supabase's [data residency FAQ](https://supabase.com/legal/privacy-resources/data-residency-and-transfers-faq) describes operational processing by its Singapore and US entities. |
| Google sign-in | Optional OAuth route; Flukewheel does not receive a Google password. | Confirm exactly which identifiers Google shares through the configured OAuth consent screen and link Google's own privacy information. |
| Catalogue website and its providers | Opening its viewer route mounts the external iframe immediately. The browser sends a request to the site, and the site may redirect or set cookies. Card previews are stored on Flukewheel's Supabase Storage instead. | Assess actual third-party storage purposes before claiming an exemption or that the external site alone satisfies disclosure/consent duties. The existing 12-route sample found cookies on four routes. |
| Advertising and payment providers | None integrated yet. Google AdSense and a paid Premium subscription are planned. | Add these flows only when selected and configured. Ad tags must not load before the appropriate advertising choices are implemented. |

## Purpose and lawful-basis review

The [ICO requires a lawful basis for each purpose in privacy information](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/the-right-to-be-informed/what-privacy-information-should-we-provide/). Candidate bases below need a UK legal review, particularly because under-13 accounts are allowed and no age check exists. A settings toggle is a product choice and does not by itself settle the legal basis.

| Purpose and current data | Candidate to assess | Specific decision needed |
| --- | --- | --- |
| Account sign-in, recovery and owner-scoped profile: email, Auth identifiers, session, username and optional avatar | Performance of a service agreement or legitimate interests | If relying on contract, assess whether an under-13 user can enter the relevant agreement. If relying on legitimate interests, document the interest, necessity and child-sensitive balance. |
| Saved interests, reactions, bookmarks and visit history | Same core-service basis as the account, if necessary for the requested saved features | Distinguish saved features from optional scoring; account data remains until user deletion. |
| Optional recommendation and Wheel personalisation using those saved signals | Consent or a carefully assessed legitimate-interests basis | If consent is chosen for an online service offered to an under-13, assess parental authorisation. If another basis is chosen, document why optional profiling is necessary and fair for children. Personalisation currently defaults off for everyone. |
| Suggestions, reports, catalogue moderation and abuse records | Legitimate interests in catalogue quality, safety and abuse prevention | Document the balancing assessment, including the possibility that a child's submission contains personal information. The new retention schedule bounds most operational records. |
| Security, rate limits and account protection | Legitimate interests or another applicable basis | Record which signals are actually used; the app does not store a guest IP for discovery quotas. Supabase and hosts may keep their own logs. |
| External iframe request and any external-site cookies | Core discovery purpose for Flukewheel's action; separate PECR assessment for storage/access | The user chooses the site, but direct iframe loading can set third-party storage before an in-viewer choice. Decide what site-wide information and any separate consent control must do. Terms alone cannot obtain cookie consent. |
| Planned AdSense and Premium billing | Advertising consent/other bases as appropriate; service agreement and legal obligations for billing | Not part of the live notice until implemented. Review UK advertising cookie consent, Google publisher policy and future payment-provider flows. |

The [ICO's Children's Code lawful-basis guidance](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/annex-c-lawful-basis-for-processing/) explains both the contract-capacity issue and when parental authorisation applies if consent is relied on for under-13s. Its [legitimate-interests guidance](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/lawful-basis/legitimate-interests/when-can-we-rely-on-legitimate-interests/) requires stronger consideration of children's interests. These are alternatives to assess, not interchangeable labels.

## Decisions before publishing the current-service notice

1. Select and record a lawful basis for each current purpose, with a child-sensitive assessment for optional personalisation and moderation. Obtain legal advice where the under-13 account basis or external embed treatment is uncertain.
2. Check the actual Supabase agreement/subprocessors, Google OAuth disclosure and GitHub Pages hosting details. The database's London region is verified; complete processing locations are not.
3. Decide whether the current site-wide external-site explanation plus the deliberate click into a viewer is sufficient for any strictly necessary storage, and identify how non-essential third-party storage would be handled. Do not label every observed cookie necessary based on its name alone. See the [technical cookie sample](phase-8-privacy-review.md) and [ICO feature-led consent guidance](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/how-do-we-manage-consent-in-practice/).
4. Review and publish the [terms draft](terms-and-conditions-draft.md) and [privacy draft](phase-8-privacy-notice-draft.md) with an effective date after the above claims are settled. Ads and Premium are future changes and need their own launch review.
