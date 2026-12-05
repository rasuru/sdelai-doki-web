# Sdelai Doki — MVP user experience specification

## 1. Purpose and scope

«Сделай Доки» is a general-purpose document generation service for recurring paperwork. A user fills in one form and receives a package of editable Word and Excel documents in a ZIP archive. Apartment rental is the initial use case, not the product's identity.

The intended early customers are small businesses and people who do not want to configure templates, spreadsheets, field mappings or automation themselves. The product should reduce repetitive data entry and the effort of checking documents. It is not a CRM, accounting system, property management system or permanent document archive.

This specification describes behavior, information architecture and workflows, not visual appearance. Russian is the initial interface language. Use the existing AI UI design playbook when implementing individual screens; visual direction and design tokens will be established separately. Inspect existing backend contracts before implementing, and identify missing capabilities rather than pretending they exist.

Related specifications: `sdelai-doki-legal-requirements.md`, `sdelai-doki-free-corrections.md`, `sdelai-doki-business-and-marketing.md`. The later decision to use a monthly generation allowance supersedes references to a daily allowance in earlier specifications.

## 2. Product principles

- Organize the application around user tasks, not backend entities or technical concepts.
- Favor the shortest complete path from selecting a package to downloading usable documents.
- Use familiar terminology specific to each package; avoid exposing schemas, definitions, mappings and templates to ordinary users.
- Do not require setup, saved records or training before users can generate their first documents.
- Introduce convenience features progressively. Repeated use should make forms shorter and the workspace more useful.
- Make consequential choices explicit. Users must be able to inspect effective values, correct mistakes and understand generation costs before confirming.
- Preserve work during validation failures, network errors, navigation and authentication transitions wherever appropriate.
- Avoid decorative dashboard metrics, unnecessary pages, mandatory tours and empty sections that do not help users act.
- Treat personal data as sensitive throughout the workflow, including local drafts and exported form files.

## 3. Information architecture

### Public website

- Landing page: explain the service, demonstrate the benefit, present all available public packages and advertise custom automation.
- Package detail page: describe a package, list its documents, show watermarked samples and offer guest demonstration or real generation.
- Pricing: explain the single subscription and free trial plainly.
- Sign in / registration.
- Public legal documents and contact information.

The initial catalog contains only one or a few packages. No elaborate catalog categories, filtering or search are needed for the MVP. Display the available packages directly on the landing page.

### Authenticated workspace

Primary destinations:

| Label | Purpose |
|---|---|
| Главная | Start work from favorites, resume drafts, access recent submissions, import a saved form. |
| Комплекты | Browse all available packages and their details. |
| Мои данные | Manage reusable records grouped by package. |

Account settings, subscription and payments are accessible from the profile menu. Prefer a simple horizontal navigation bar over a permanent sidebar with so few destinations; adapt navigation to narrow screens. This is a structural preference, not a visual design mandate.

Contextual screens are reached through relevant actions rather than permanent navigation: form editing, review, generation result, record creation/editing and submission details. Keep navigation consistent and provide clear return paths. Package details should be shared between public and authenticated experiences rather than duplicated unnecessarily.

## 4. Public landing page and discovery

Explain the value in language a nontechnical customer understands: enter information once and receive all documents together. Show the actual rental example prominently. Its observed preparation time decreased from 20–40 minutes to 2–5 minutes; present this as a specific example rather than a universal guarantee.

Suggested content order:

1. Clear explanation of the benefit and actions to try existing packages or discuss custom automation.
2. Available packages, with apartment rental prominent at launch.
3. Simple explanation of selecting a package, filling a form and downloading documents.
4. Short real product demonstration video (roughly 60–90 seconds, recorded separately).
5. Custom automation offering and direct contact (WhatsApp, Telegram or email; exact channel to be chosen).
6. Pricing, contact and legal links.

Custom automation is important for acquiring early customers. Explain that the service can preserve their familiar document appearance, combine repeated inputs, and potentially automate calculations, information retrieval and other steps. Do not require customers to understand schema configuration or programming. No request-management subsystem is needed initially.

### Package details

Include the package name, purpose, included documents and file formats, watermarked samples, a brief description of required information, and a prominent start action (e.g. «Подготовить документы»). Authenticated users can favorite/unfavorite packages. Favorites bypass discovery and open a new form directly; catalog entries open details first.

## 5. Guest demonstration, registration and trial

Visitors can read about the product, inspect packages and samples, watch the demonstration, and try document generation without registering.

Guest demonstration:

- Open the normal package form with fictional sample data that can be edited.
- Encourage fictional rather than real personal data; guest data remains subject to applicable privacy rules if real data is entered.
- Allow review and generation of watermarked demonstration output.
- Rate-limit guest generation; do not provide server-side submission history or saved records for guests. Avoid persisting guest submissions server-side.
- Explain how to obtain usable documents and offer registration («Получить 5 бесплатных комплектов»).
- Preserve the current form through registration where feasible and appropriate, so users do not need to re-enter information.

Registered users receive five free real package generations without payment details. This is a one-time trial, not a recurring free tier. They can use saved records and recent submissions normally. Registration includes the required legal acceptance controls described in the legal specification.

## 6. Authenticated home / workspace

The home page is a practical starting point, not an analytics dashboard.

For returning users, surface:

- Favorite packages, with a direct action to start a new form.
- Unfinished local drafts, with resume and discard actions.
- Recent completed submissions, with relevant actions and expiration information.
- A visible action «Открыть сохранённую форму» to import an exported form file without selecting a package first.
- A clear route to all packages.

For first-time users with no favorites, records, drafts or submissions, prominently show available packages and invite them to generate their first documents. Hide irrelevant empty sections. Do not force onboarding tours, questionnaires or manual setup. Discover reusable records naturally while using the product.

## 7. Local drafts

Drafts are a browser-local MVP feature; cross-device synchronization and server-side drafts are out of scope.

- Save changes automatically and resume using the same browser and account.
- Support multiple unfinished forms, including forms for the same package.
- Associate drafts with their exact schema version and account; never expose one account's drafts to another.
- Show a discreet indication such as «Черновик сохранён на этом устройстве».
- Expire drafts after seven days of inactivity and allow manual discard.
- Remove a draft after successful generation; preserve it on failure.
- Clear local drafts on logout to reduce exposure on shared devices. Make this consequence clear where relevant.

Browser storage can be cleared by the browser/user and cannot guarantee scheduled deletion while the site is closed. Enforce expiry on access and clean up expired entries when the application runs. Do not imply that drafts are synchronized or permanently backed up.

## 8. Reusable records («Мои данные»)

Records contain named groups of reusable field values and are specific to a package schema. Cross-package record compatibility and a global field vocabulary are outside the MVP.

Users can create, inspect, rename, edit, delete and configure automatic application of records. Group them by package in the management area. Display which records apply automatically and allow configuration of their application order. Support creating records directly while filling a form; users should not need to visit the management area first.

### Record creation and suggestions

Two creation modes:

- Select a predefined record kind (a group of fields declared in the package schema).
- Manually select individual fields.

When creating from a form, initialize values from its current effective values. Users name and save the record and choose whether it should apply automatically. Defaulting automatic application to off is the proposed safe default.

Schema-defined record kinds also act as suggestions. If a predefined kind has no corresponding saved record and its suggestion has not already been resolved, offer to save it. Present suggestions after successful generation as secondary actions so they do not obstruct downloading. Accepting or declining suppresses subsequent automatic prompts for that suggestion. Declining does not remove the predefined kind from manual record creation; it must remain easy to select later.

### Applying records and precedence

- Apply compatible automatic records when starting a new form, in a predictable user-configurable order.
- Allow manually selecting additional compatible records on top of automatic records.
- Later applied records take precedence over earlier records for overlapping fields.
- Explicit user input takes precedence over record-provided values. Applying, removing or reordering a record must not overwrite explicit input.
- Users can inspect, remove and reorder applied records within the current form.
- Editing values populated by a record changes only the current form, not the original record. Updating a saved record requires an explicit action.
- Identical overlapping values are not conflicts. If records contain different values for a field, show a non-blocking notice indicating which record/value took precedence and allow inspection of conflicts.

## 9. Form editing

Use a single continuous form divided into meaningful sections by default. Do not force a multi-step wizard for ordinary small forms. Introduce section navigation if a particular form becomes long enough to warrant it.

At entry, apply automatic records according to the rules above. Show applied records with understandable names and controls to inspect, expand, remove or add records. Collapse/hide fields already populated by records to reduce the amount of visible data entry. Populated values must remain easy to inspect and edit. Fields not covered by records remain visible for completion.

Provide inline validation, clear required-field indication and understandable messages in the package's own vocabulary. Preserve input during navigation and failures. Use one primary action to proceed to review, not directly generate.

When importing or reusing an existing form, its explicit values must not be overwritten by automatic records.

## 10. Mandatory review and generation

The editing interface prioritizes efficiency; the review interface prioritizes completeness and correctness.

Review must:

- List all effective field values, including those hidden during editing, auto-populated values and explicit overrides.
- Group values logically, consistently with the editing form.
- Allow verification of full sensitive values (masking, if used, must not prevent inspection).
- Identify relevant record sources and conflicts where useful.
- Provide a clear way to return to editing, ideally to the relevant section, without losing progress.
- Indicate the documents that will be produced.
- Show whether generation consumes the allowance or qualifies as a free correction, and the remaining allowance when relevant.
- Require explicit confirmation via «Сформировать документы».

Backend validation and quota eligibility are authoritative. Prevent accidental duplicate submissions during generation. If generation fails, explain what happened, retain the form and offer retry or correction. Do not claim success until the server confirms it.

## 11. Generation result and downloads

The result screen prioritizes «Скачать комплект ZIP». List the included documents and explain the saved form file contained in the archive. Explain that the ZIP is stored on the server for only 24 hours and users should download and retain their files.

Secondary actions include correcting the submission, creating a new form based on it, saving suggested records, and returning to the workspace. Do not let record suggestions obstruct the download.

The saved form file contains the submitted inputs and references the exact immutable package schema version. Explain that it can be opened later to reproduce or modify the paperwork, and that it contains personal data and should be kept securely.

## 12. Recent submissions and corrections

Recent work is temporary, not an archive. Completed submissions remain available for seven days; generated ZIP files for 24 hours. Communicate expiry accurately. Where a ZIP has expired but its submission remains available, allow regeneration of identical documents without another generation charge, subject to backend capabilities. Do not promise access after the submission expires.

Allow schemas to define an optional human-readable submission name based on field values, for example «Аренда квартиры — Иванов А. С.». Fall back to the package name when no pattern or insufficient data exists. Use the same mechanism for drafts. Display timestamps and remaining availability, and avoid putting unnecessarily sensitive values in names.

Actions:

| Action | Behavior |
|---|---|
| Скачать документы | Download available output, or recover identical output where supported. |
| Просмотреть данные | Inspect the submitted values. |
| Исправить | Edit using the existing correction context. |
| Создать на основе | Start a separate new form initialized from previous values. |
| Удалить | Remove the retained submission/output early, with appropriate confirmation. |

Correction eligibility follows `sdelai-doki-free-corrections.md`: normalized Levenshtein distance on canonical field strings, configurable per-field difference and changed-field proportion thresholds (proposed defaults 20% each), boolean/enum exemption from individual distance but inclusion in changed-field count, comparison against the original quota-consuming submission, 24-hour correction window and rate limiting. A new generation may consume allowance if changes exceed the policy. Do not expose the threshold algorithm to ordinary users; disclose the outcome before confirmation. Qualifying corrections remain available even if the monthly allowance is exhausted.

## 13. Importing and versioning

Published package schemas, document definitions and templates are immutable. Existing versions are not modified or forcibly migrated. Starting a new form from the catalog uses the latest published version. Existing drafts, submissions and imported files retain their original version.

Import workflow:

1. Select «Открыть сохранённую форму» from the workspace.
2. Choose the exported form file; no package selection is required beforehand.
3. Validate the file and resolve its exact schema version.
4. Restore its values and open the normal editing interface.
5. Review and generate normally.

If a newer package version exists, a discreet informational notice may explain that the imported form uses the original version. Do not force migration. Invalid or unsupported files should produce a useful error without destroying existing work.

For the MVP, imported forms follow the normal generation allowance; no special correction eligibility or historical matching is required for imports. Importing/editing itself is free.

## 14. Subscription and account

One paid tier for the MVP: provisional price 5,000 ₸ per month, 300 package generations per monthly subscription period, standard packages, unlimited reusable records and qualifying free corrections. Custom automation is quoted separately. Additional tiers are deferred. Pricing remains provisional until validated with customers.

Account area should show subscription status, remaining allowance, expiration/reset date, purchase or renewal action, payment history where supported, and personal/account settings. Avoid complicated credit terminology; e.g. «Осталось 247 из 300 комплектов до 6 января». Do not make quota statistics the dominant element on the workspace home page.

When the allowance is exhausted, users can still edit and prepare forms, manage records, access retained documents and make eligible free corrections. Explain the restriction before submission and provide a route to purchase/renew when appropriate, without losing form progress. Payment failure, cancellation and pending confirmation need explicit recoverable states. Do not assume recurring billing or mid-period quota resets until their behavior is defined.

## 15. Custom packages and future extensibility

Standard and private/custom packages should use the same customer-facing workflow. Only authorized customers should see private packages if/when supported. Custom transformations may execute arbitrary business logic, calculations or external API calls. Keep technical complexity behind the familiar form/review/result flow.

Future integration-dependent packages may need to show resolved values in review, handle external failures, and temporarily preserve resolved generation data for reproducibility. Do not implement speculative integrations or additional tiers now.

## 16. Interface states and verification

For every implemented flow, support applicable loading/pending, first use, empty data, validation failure, service failure, success, unavailable/expired data and restricted/quota-exhausted states. Use plain Russian messages, preserve editable inputs, and offer an actual next action. Ensure keyboard access, accessible labels, visible focus, sufficient contrast, and narrow-screen reflow. Avoid hidden or inert controls.

Verify with realistic Russian data:

- A first-time guest discovers a package, generates a demo and registers without unnecessary re-entry.
- A new registered user can start real generation without configuring records.
- A returning user starts from favorites, leaves a draft and resumes it in the same browser.
- Automatic and manual records overlap; the later record wins, explicit edits survive and the conflict is understandable.
- A dismissed record suggestion remains available through manual preset selection.
- All effective values are visible in review and edits survive returning from review.
- Generation failure preserves work; success makes download immediately discoverable.
- A recent submission can be identified, corrected, reused and deleted; cost and expiry are clear.
- An exported form opens its exact historical version without overwriting its values.
- Exhausted allowance does not block non-generation work or qualifying corrections.
- Layout remains usable on a narrow phone, with long Russian strings and keyboard navigation.

Inspect running screens when possible. Fix workflow blockers and accessibility issues before visual polish. Report verification performed, missing backend support and checks that could not be run.

## 17. Decisions still open

- Exact visual direction, typography, colors, component styles and responsive layout details.
- Exact contact channels and final marketing copy.
- Subscription payment/renewal mechanics, monthly reset semantics and payment edge cases.
- Guest rate-limit policy and legally appropriate guest data handling; legal review remains necessary.
- Precise identity/lifecycle of record suggestions and how saved records behave when a new schema version is published; records are schema-specific, and no automatic migration is assumed.
- Correction threshold edge cases and exact backend implementation, as detailed in the corrections specification.
- Exact import file format and validation, and how deterministic regeneration is supported after ZIP expiration.

These are unresolved details, not permission to invent new product requirements. Keep the MVP focused and surface implementation assumptions explicitly.
