# Sdelai Doki — Visual direction

## Purpose

This document establishes the visual identity of «Сделай Доки», a Russian-language document-generation service for small businesses in Kazakhstan. Use it alongside the MVP UX specification and the general AI UI design playbook. The UX specification determines workflows and information architecture; this document determines their visual expression.

The aesthetic direction is **retro technical meets soft futurism**: the precision and visible construction of early desktop productivity software, combined with the restrained dimensionality and cool, luminous surfaces of early-2000s futuristic interfaces. It should feel like a thoughtfully crafted instrument for getting work done, not a generic SaaS dashboard or a nostalgic operating-system replica.

## 1. Design intent

The interface should feel precise, calm, tactile, engineered, dependable and approachable. It should have a recognizable character without requiring users to understand a novel interaction language. The intended audience includes non-technical small-business users; familiar controls, clear Russian labels and predictable navigation take priority over visual experimentation.

Favor structured, clearly bounded working areas over disconnected floating cards. Favor meaningful density over excessive whitespace, and subtle material detail over flat, interchangeable components. Make the working surface quiet enough for entering and checking legally significant information.

## 2. Reference images

The four screenshots supplied by the product owner are aesthetic references, not layout specifications. The fourth is the strongest reference. If the screenshots are available to the implementing agent, inspect them directly before choosing visual treatments.

| Reference | Borrow | Do not reproduce |
| --- | --- | --- |
| 1. Personal website, grayscale framed layout | Visible boundaries, layered framing, deliberate grouping, individual character | Gothic lettering, busy repeating backgrounds, tiny text, crowded columns |
| 2. XS Engineering website | Blue and silver material palette, subtle technical texture, polished panel headers, engineered geometry | Fixed-width legacy layout, exaggerated chrome, dense miniature navigation, ornamental cutouts everywhere |
| 3. Windows desktop with sculptural media player | Soft metallic surfaces, controlled translucency, dimensional icons, luminous highlights | Wallpaper behind working content, irregular control shapes, decorative widgets, excessive gloss |
| 4. Blue/silver Enlightenment-style desktop (primary) | Atmospheric blue depth, cool silver frames, crisp fine borders, compact toolbars, layered working surfaces, purposeful alignment | Literal window-manager controls, terminal typography for ordinary content, overlapping floating windows, low contrast, tiny targets |

Extract the shared language rather than combining every visual effect. Do not copy logos, artwork, wallpapers or the exact interfaces.

## 3. Color and surfaces

Start with cool neutral silver, steel blue, muted slate, graphite and near-white. Use a deeper blue for primary actions and selected states. Maintain clear semantic colors for errors, warnings and success, accompanied by text or icons. Avoid making every surface blue or applying color merely for decoration.

A possible starting palette (exploratory, not approved tokens):

| Role | Candidate |
| --- | --- |
| Page background | `#E8EDF3` |
| Working surface | `#F8FAFC` |
| Secondary surface | `#DCE4ED` |
| Border | `#A4B2C3` |
| Main text | `#18283D` |
| Secondary text | `#46576D` |
| Primary action | `#285681` |
| Deep atmospheric blue | `#253A5B` |

Use subtle gradients on selected chrome, panel headers and primary controls. A fine grid, grain or brushed texture may appear in the page surround, header or marketing illustrations, but never reduce text readability. Keep document previews, editable fields and review values on stable, mostly opaque surfaces. Translucency should be a supporting atmospheric effect, not a universal treatment.

A light working surface with darker blue framing is the proposed starting direction; a dark theme is not required for the MVP. Validate all actual foreground/background combinations for contrast rather than assuming these candidate colors are accessible in every role.

## 4. Shape, framing and depth

- Use predominantly rectangular geometry with small corner radii; avoid ubiquitous pills and oversized rounded cards.
- Use thin, deliberate borders to define sections, inputs and interactive controls. Reserve double edges or inset highlights for selected elements where they communicate construction.
- Establish a shallow depth hierarchy: page surround, working surface, controls, and overlays. Use controlled highlights and shadows rather than large diffuse shadows on every object.
- Buttons may have a restrained raised appearance; inputs may feel slightly recessed. Hover, focus, pressed and disabled states must be distinct.
- Use panel headers and separators where they clarify grouping. Do not frame every paragraph, label or individual field.
- Avoid fake window close/minimize buttons, ornamental toolbars and other chrome that implies functionality that does not exist.

## 5. Typography and icons

Use a clear sans-serif with excellent Cyrillic coverage and readable numerals. Candidate families include Inter, IBM Plex Sans and PT Sans; choose one after inspecting actual Russian content. Use a compact, confident hierarchy, not oversized headlines on working screens. Keep body and input text comfortably readable (typically around 15–16 CSS px as a starting point). Metadata may be smaller, but important constraints must remain legible. Monospace can be used selectively for identifiers or filenames, not as the default reading font.

Icons should have consistent geometry, weight and perspective. Familiar functional icons may use the existing icon library. Consider a small set of original, subtly dimensional document, folder and package illustrations for prominent objects; avoid mixing unrelated icon packs or decorating every label. Text labels remain primary for unfamiliar actions.

## 6. Layout and density

Follow the agreed information architecture rather than recreating reference layouts. Use a clear horizontal navigation system for the three main authenticated destinations, a stable content width, aligned rows and predictable placement of primary actions. On narrow screens, reflow into a single reading column and keep controls comfortably tappable. No horizontal scrolling for ordinary forms.

Use lists or aligned rows for comparable records and recent work. Use panels when there is a real grouping or change of task. Avoid a dashboard made of a grid of equally weighted cards, metrics, promotional tiles or repeated decorative headings. The product is a working tool, not an analytics dashboard.

## 7. Applying the style across the product

| Surface | Treatment |
| --- | --- |
| Public landing page | More expressive atmospheric blue/silver identity, a prominent real product demonstration and clear custom-automation offering. Keep marketing claims qualified to the rental example. |
| Workspace | A compact, framed working environment with favorites, drafts and recent documents; hide irrelevant empty sections for new users. |
| Package details | Clear document list, sample access and one primary action; document imagery can establish identity without taking over the page. |
| Form editor | Quiet, readable surface, strong section hierarchy, visible applied records and easy access to collapsed values. Use ornament only outside the editing area. |
| Review | Dense but legible label/value alignment, complete effective values, clear edit routes and generation cost. Correctness takes precedence over decoration. |
| Generation result | Make the ZIP download unmistakable, show included files and explain the portable saved-form file and temporary retention. |
| Records and account | Consistent rows, familiar controls and restrained status indicators; no visual reinvention for routine settings. |

## 8. Avoid

- Generic SaaS styling: oversized rounded cards, excessive blank space, pill-shaped navigation everywhere, interchangeable gradient blobs and gratuitous badges.
- Retro caricature: pixel fonts, scanlines over text, heavy bevels, aggressive chrome, tiny controls, nostalgic desktop imitation and dense decorative borders.
- Uncontrolled glassmorphism: transparent form backgrounds, blurred text surroundings or low-contrast controls.
- Decorative effects that compete with legal data, validation feedback or primary actions.
- Novel interaction conventions introduced solely to make the design look distinctive.

## 9. Implementation approach

Use the existing frontend components and adapt their variants and tokens instead of replacing familiar accessible interaction behavior. Prefer reusable CSS surface, border, gradient, typography and state treatments over one-off decorative markup. Use CSS or lightweight original assets for textures; ensure they remain optional and do not affect functionality. Respect reduced motion, keyboard navigation, visible focus and responsive reflow.

Do not treat this document as a finalized design system. The exact palette, font family, corner radii, texture strength, shadows and icon treatment are provisional until a rendered screen is approved.

## 10. First visual exploration

Use the authenticated workspace as the first test screen. Implement or prototype two genuinely different visual treatments with the same agreed content and workflows:

- **Retro technical emphasis:** crisp silver framing, fine borders, compact rows, restrained blue panel headers and an engineered feel.
- **Soft futurist emphasis:** slightly more luminous blue surfaces, gentler highlights and dimensional document iconography, while keeping the same clear working structure.

Include a realistic populated workspace (favorite rental package, draft, recent submission, open saved form action) and a first-use empty workspace. Inspect desktop and mobile rendering. Compare the treatments for readability, discoverability, visual coherence and fidelity to the references. Select and refine one direction before propagating tokens and component variants across the app.

## 11. Acceptance criteria

A successful design should be recognizable as this product even without its logo, borrow the visual character of the references without looking like a literal old desktop, and allow a non-technical user to complete the primary workflow without learning unfamiliar controls. It should retain its character in dense forms, empty states, error states and narrow layouts, not only on the landing page.

Review actual rendered screens, not just implementation code. Check keyboard focus, contrast, long Russian strings, mobile reflow, loading and failure states. Fix usability problems before refining surface detail. Report decisions, deviations from this direction and checks that could not be performed.

## Status

Agreed: retro technical and soft futurism as the visual inspiration; the fourth supplied screenshot is especially important; preserve modern usability and reproduce the vibe rather than exact interfaces.

Proposed for exploration: light working surfaces with darker blue framing, the candidate palette and typography, restrained dimensional icons, and the workspace as the first visual test. These are not final decisions. No rendered design has yet been approved.

Page headings, back links and supporting copy share the left edge and maximum width of their working surface unless the composition deliberately calls for a different alignment.
