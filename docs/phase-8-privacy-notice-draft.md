# Flukewheel privacy policy — working draft

**Draft for review, not yet published.** Prepared 18 December 2026; lawful-basis wording updated 19 December. This document separates current behaviour from planned advertising and Premium billing. Provider details, embedded-site cookie choices and the other review notes must be settled before publication.

## The short version

Flukewheel helps you discover independent websites. You can browse without an account. If you create one, we keep the information needed for sign-in and the features you choose, such as saved interests and bookmarks. Personalisation starts **off**. When you open a website in our viewer, your browser connects to that website and it may use its own cookies. We do not currently run Google AdSense ads or sell Premium subscriptions. You can ask us about your information at **flukewheel@gmail.com**.

## Who is responsible

Shaun Schwegler operates Flukewheel personally in the United Kingdom and is responsible for the personal information Flukewheel itself uses. Contact **flukewheel@gmail.com** for privacy questions and requests. Independent websites opened through Flukewheel are operated by other people or organisations, who are responsible for their own services and privacy practices. Flukewheel still decides which sites it lists and when its viewer loads them.

## Information Flukewheel uses and why

| Information | What we use it for | Where it comes from |
| --- | --- | --- |
| Account email, sign-in identifiers and session | Sign-in, account recovery and access control | You, Supabase Auth, and Google if you choose Google sign-in |
| Username and optional avatar | Show and manage your profile | You |
| Interests, reactions, bookmarks and discovery history | Save your choices and activity; personalise discovery only when you turn that setting on | Your use of Flukewheel |
| Website suggestions and reports, including a URL and any text you submit | Review the catalogue, respond to reports and prevent abuse | You |
| Short-lived discovery counters and technical events | Keep the service working and limit misuse | Service requests |
| Browser session and local storage | Restore your sign-in and some navigation state | Your browser and Supabase Auth |

An account is optional for guest discovery. Email is needed to create an account and recover it. A username, avatar and interests are optional. Please do not put sensitive details about yourself or someone else in a suggestion or report. Flukewheel does not receive your Google password.

Personalisation is off for new and existing accounts unless the account holder enables it. While off, Flukewheel's recommendation and Wheel scoring do not use your saved interests, reactions, bookmarks or history. Your saved items still remain available for their own features. You can turn personalisation off again in Settings.

## Our lawful bases

For the current service, we rely on **legitimate interests** under UK data-protection law for the following limited purposes:

| Purpose | Interest we rely on |
| --- | --- |
| Account sign-in, recovery, sessions and profile | Providing and protecting the optional account you request. |
| Interests, reactions, bookmarks and history | Providing the saved features you choose to use. |
| Personalised recommendations and Wheel results, only while you have switched personalisation on | Providing the tailored discovery you specifically choose. You can use generic discovery with it off. This information is not used to target Flukewheel advertising. |
| Suggestions, reports, catalogue review and abuse prevention | Keeping the catalogue useful and safe, including for children. |
| Short-lived discovery limits and account security | Preventing misuse and keeping Flukewheel available. |
| Loading a catalogue site you select | Opening the independently operated page you asked to see. The site's own collection is explained separately below. |

We have weighed these interests against users' privacy, giving extra weight to children. You can browse without an account, personalisation starts off, saved information is access-controlled, and you can use the controls and rights described below. Our [assessment](phase-8-legitimate-interests-assessment.md) explains the limits of this basis. We use **legal obligation** only for information needed to handle a privacy-rights request under UK data-protection law. Neither basis replaces any separate consent required for non-essential cookies or similar storage.

## Independent websites

When you open a catalogue site, the viewer loads its page directly. Your browser then contacts that site's operator and may disclose your IP address and the fact that you came from Flukewheel. The site may set cookies, use other browser storage, collect information, or redirect you. Its own terms, privacy and cookie policies apply to its service. Flukewheel does not receive or control all the information that site collects. Four of twelve viewer routes in one browser sample set third-party cookies. This sample does not tell us every cookie's purpose or describe every site.

We do not list pornography as a Flukewheel discovery, but an independently operated site may offer 18+ material elsewhere or change after listing. Report a pornographic or concerning listing so we can review it. Site cards normally use preview images copied to Flukewheel storage by an administrator; viewing a card does not itself load that site's full page.

## Cookies and device storage

Flukewheel's current source does not include an analytics SDK, an AdSense tag or a first-party advertising tracker. Supabase Auth stores information in your browser to keep you signed in. The app also uses session storage for navigation state and limited local storage for the return from sign-in. A catalogue site loaded in the viewer can use its own cookies or storage in your browser. We provide this general explanation across the service; we do not currently show a separate prompt for each site.

If we add advertising, we will update this section to identify the advertising providers, purposes and choices before ad technology is enabled. Accepting Flukewheel's general terms is not a cookie-consent choice.

## Who receives information

GitHub Pages serves the Flukewheel application and logs visitors' IP addresses for security. Supabase provides its account, database, file storage and server functions; the linked database project is hosted in the London region. If you choose Google sign-in, Google handles that sign-in step. Your chosen catalogue website and any providers it uses receive information through your browser when its page loads. Supabase may process operational data outside the UK, so the database region does not describe every processing location. The final provider list, email delivery, international transfer arrangements and log periods still need verification before publication. See the [technical recipient inventory](phase-8-privacy-decisions.md).

## Your choices and rights

You can browse without an account, leave optional profile fields blank, enable or disable personalisation, clear discovery history, export the account data available in Settings and delete your account. The export includes your profile, interests, reactions, bookmarks, history and linked suggestions. Account deletion removes your Auth account and linked app data from the live service; previously issued access tokens may remain valid until expiry, and provider backups may have a separate retention period.

You can ask us to access, correct or delete information, restrict or object to certain uses, or discuss portability by emailing **flukewheel@gmail.com**. Which rights apply depends on the processing and its lawful basis. You can complain to the [UK Information Commissioner's Office](https://ico.org.uk/make-a-complaint/) if you are unhappy with how your information is handled.

## Children

Flukewheel is not designed specifically for children, but it does not restrict under-13 accounts and does not list pornography as a Flukewheel discovery. It does not currently check a visitor's age. Personalisation is off by default for everyone. Children and their parents or guardians can contact us at **flukewheel@gmail.com** about a site or any information held by Flukewheel. Independent sites may set their own age rules; Flukewheel does not verify those rules for the visitor.

## Advertising and Premium — planned, not active

We plan to use Google AdSense on a Flukewheel transition screen that does not frame external websites. The current intention is to show a Google ad alongside a Flukewheel Premium promotion after about five to seven Wheel spins, subject to a format that meets Google's policies. AdSense may use cookies, device identifiers, IP addresses and information about visits to serve and measure ads. We will describe the exact format, providers and choices before launch. No AdSense ads currently load from Flukewheel's source.

We also plan a £2.99 per month Premium plan that removes Flukewheel ads and adds features described at purchase. Premium cannot currently be purchased. When it launches, we will update this policy with the payment provider, billing data used, retention, recipients and controls. Premium would not remove ads served by independent catalogue websites.

## How long information is kept

Account information and saved activity stay in the live service until the member deletes the account, subject to specific controls such as clearing history. The database runs a daily cleanup: guest website suggestions are deleted after 180 days; reviewed member suggestions after 12 months or earlier if the member deletes the account; moderation events after 12 months unless a time-limited case hold applies; finished validation jobs for decided submissions after 90 days; report-throttle and discovery quota records after two days. Old report-review notes and reviewer IDs are removed after 12 months while a minimal review marker stays so handled reports do not reappear. Pending member suggestions and members' own reaction/report records remain until review, change or account deletion as applicable. The linked Supabase Free plan has no automatic daily database backups; this does not rule out other provider copies or logs. Provider log periods and any manually created backups still need verification.

## Changes to this policy

We will update the policy when Flukewheel's data use changes, including before advertising or Premium launches. The published version will show an effective date. Material changes will be brought to users' attention.

---

## Publication review notes (not part of the public policy)

1. **Lawful bases:** The current-purpose bases are recorded in the [legitimate interests assessment](phase-8-legitimate-interests-assessment.md) and the notice above. This choice does not settle PECR storage/access consent or future ads and billing. Review the child-specific balance and catalogue safeguards before publication. [ICO guidance](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/annex-c-lawful-basis-for-processing/) distinguishes legitimate interests from consent requiring parental authorisation for under-13s.
2. **Retention verification:** The database rules are implemented in the [retention schedule](phase-8-retention-schedule.md). The owner chose to keep inactive accounts until their holder deletes them; document why the account and saved data are still needed and review that need periodically. Confirm provider backup and log periods and whether every chosen period meets a real operational need. The [ICO requires justified retention periods or criteria](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/data-protection-principles/a-guide-to-the-data-protection-principles/storage-limitation/).
3. **Embeds:** A general notice can cover the overall model, but the cookie sample has not established which third-party technologies are exempt or require consent. The [ICO discusses feature-led consent and information for embedded content](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/how-do-we-manage-consent-in-practice/). Review the catalogue and consent approach before claiming the external operators alone discharge every requirement.
4. **AdSense:** Check the final ad format. Google's [programme policy](https://support.google.com/adsense/answer/48182?hl=en-GB) restricts ads on framed-content pages and pages published primarily to show ads. Adding a Flukewheel Premium promotion may not resolve the latter restriction. Its [vignette format](https://support.google.com/adsense/answer/16531962?hl=en) is skippable and frequency-controlled by time. [Google requires specified advertising disclosures](https://support.google.com/adsense/answer/1348695?hl=en) and, for personalised ads to UK users, a [Google-certified CMP](https://support.google.com/adsense/answer/13554116?hl=en-GB). The [ICO says advertising storage technologies require consent](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/how-do-the-rules-apply-to-online-advertising). Assess child audience and avoid personalised advertising to users known to be under 13 under [Google Publisher Policies](https://support.google.com/adsense/answer/10502938?hl=en).
5. **Premium:** Choose a payment provider, confirm tax treatment, invoices, account holder eligibility, cancellation and refunds; then add actual billing data flows. Check the [UK subscription rules applying from 1 January 2027](https://assets.publishing.service.gov.uk/media/6b198c6032c9f5eec411ecb6/subscription-contracts-rules-guidance.pdf).
6. **Other verification:** Confirm all processors and transfer arrangements, the exact hosting and email log periods, a privacy contact that is monitored, and an effective date. Make the public text prominent and understandable to children who may use the site, even though the service is not specifically aimed at them. [ICO Children's Code transparency guidance](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/4-transparency/).
