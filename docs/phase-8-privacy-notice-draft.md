# Flukewheel privacy notice — working draft, not for publication

Prepared 6 December 2026. This draft records verified product behavior. It must be completed and reviewed before it appears on the public site. See [the child privacy and safety assessment](phase-8-children-dpia.md).

## Who is responsible

Shaun Schwegler decides how Flukewheel uses personal data. Privacy questions and requests can be sent to **flukewheel@gmail.com**. The owner supplied this publishable name and address on 6 December 2026.

## What Flukewheel uses

- **Account and sign-in:** Email address, authentication credentials or Google sign-in identifiers, session information, optional username and avatar. Supabase provides the account backend. Google participates if you choose Google sign-in. Flukewheel does not receive your Google password.
- **Your choices and activity:** Interests, reactions, bookmarks and discovery history support the features you use. Personalisation of Wheel and recommendation order starts **off** for every account. You can turn it on or off in Profile and interests. When off, the recommendation and Wheel scoring functions do not use those account signals.
- **Suggestions and safety:** A website suggestion includes its URL, optional categories and optional description. Logged-in suggestions are linked to the account; guest suggestions are not linked to a Flukewheel account. Administrators review suggestions, reports and catalogue changes. The description box asks people to avoid personal details.
- **Service protection:** Short-lived quota counters limit discovery requests. Some backend and hosting providers may also keep operational logs. Their actual fields and retention need verification before this notice can be published.
- **External websites:** Opening a website in the Flukewheel viewer loads that independent site's iframe directly. The site receives your browser connection and may use cookies or other storage. Opening it in a new tab also connects your browser to it. Flukewheel cannot control that site's content or privacy practices. Site cards use preview images copied to Flukewheel's storage when an administrator approves them.

Flukewheel's source does not include an analytics SDK or a first-party advertising tracker. This does not mean no external provider receives data: Supabase, Google sign-in and sites opened in the viewer have separate roles in the service.

## Your controls

Members can export their profile, interests, reactions, bookmarks, discovery history and linked suggestions as JSON. They can clear discovery history, turn personalisation off and delete their account. Account deletion removes the account and its linked activity; an already issued token may remain usable until it expires. Questions about access, correction, deletion or other privacy rights can be sent to the contact above.

## Required decisions before publication

1. The owner now allows under-13 account creation and has removed the 13+ self-declaration. The owner prefers to leave age assurance to external sites, while Flukewheel itself has no age check. Assess the all-users Children's Code approach for Flukewheel's own account data, choose the lawful basis for each account purpose, and determine whether parent or guardian authorisation is required. No such authorisation flow is currently implemented.
2. Choose and document a lawful basis for each purpose: account operation, saved activity, optional personalisation, suggestions/moderation and service security. Do not assume that a child's click on the personalisation setting settles every legal requirement.
3. Set justified retention periods or criteria for active and inactive accounts, guest/member suggestions, moderation records, quota counters, provider logs and backups. Implement deletions where required and verify provider settings. The quota cleanup currently removes counters more than two days old; other periods have not been set.
4. Verify processor/recipient and international-transfer details for Supabase, Google sign-in and any other production provider. The owner prefers to leave cookie compliance to external sites, but Flukewheel directly embeds them and the sample found third-party cookies. Assess Flukewheel's own information and consent obligations before treating that decision as sufficient.
5. Add rights details, any complaint route required by applicable law, an effective date and a child-readable summary. Review the finished notice before publication.

The [ICO guidance on privacy information](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/the-right-to-be-informed/what-privacy-information-should-we-provide/) describes these required elements. This file deliberately leaves unverified claims unpublished.
