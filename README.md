# anychat-landing

Landing page for **SetChat** (formerly AnyChat), MacPaw's native Mac chat for every AI backend (Setapp AI · your own API keys · local MLX models · Apple Intelligence).

## Stack

Same as [KeyComposerWeb](https://github.com/lybenska/KeyComposerWeb) and [BeeRollWeb](https://github.com/lybenska/BeeRollWeb): **Astro** (static output), no framework, no build step beyond Astro. Copy, claims and the section data live in `src/data.ts`; links in `src/consts.ts`; inline icons in `src/icons.ts`; styles in `public/styles.css`; behaviour in `public/main.js`.

## Design

One page (`src/pages/index.astro`), after the precision-instrument look of [metic.studio](https://metic.studio/en): warm paper with a dotted ground, near-black ink, the app's Delight magenta as the one signal colour, Bricolage Grotesque display, Geist text, Geist Mono captions with coordinates, a ruler down the left edge, a section indicator down the right and a cursor readout (desktop only). The first screen says what it is in plain words (eyebrow *AI chat app for Mac*, headline *Every AI model, in one Mac chat.*, the three ways to reach a model as a short list), next to a SetChat window that shows only controls the app really has, so nobody looks for something that is not there: the model pill in the composer, its popover (*Current*, *Pinned*, *Explore models…*, after `ModelPickerView.swift`) and *Regenerate*. Picking a model presses *Regenerate* and the reply is answered again in that model's words. Until someone touches it, the picker plays one lap **by itself**, step by step as a person would do it; the first hover, click or key press hands control over for good, and with reduced motion there is no autoplay. Arrow keys move through the list, Escape closes it. Where the chosen model runs is a caption under the window, outside its frame, because the app has no such readout. The window wears the app's dark Delight palette, copied from `ThemeCatalog.swift`; update it here when the theme changes. *How it works* is **the build**: a pinned stage that assembles one SetChat exchange on scroll (a question, a model, a route, an answer, a second opinion, stays here) with a progress readout and a skip link. Then four principles, a statement line, big numerals, where models run, the real captures shown large ("Inside the app"), a spec-sheet feature list (rows open on hover with a mouse, on tap or Enter otherwise; all open without JS), a privacy ledger with a giant "0 B", Setapp, FAQ, and the Try Free button under construction guides that measure the real button. With a mouse (or keyboard focus), that button grows into a banner, after metic's *Start a project*: the banner unfolds out of the button's own pill and previews what Try Free leads to (the three steps, the app icon, *100+ models · 0 B to us · macOS 15+*); touch goes straight to the link. The Setapp steps on this page are drawn schematics (sign-up card, the Setapp window installing, SetChat in the library with *Open*), not screenshots: SetChat has no Setapp listing yet (`setapp.com/apps/anychat` and the `get-free` sign-up URL both return 404 on 2026-10-23), and the KeyComposer stand-ins showed another app. Section heads sit on the same three-column grid as the content under them; the cursor readout only shows over the build. The five model replies (`dial` in `src/data.ts`) are written for the demo, not captured from the models.

Two earlier designs (Transcript, Switchboard) and the working boards were removed; they are in the git history before the rename to SetChat. `/blueprint`, this design's old address, redirects to `/`.

The page uses the app's own labels where they show the product: *Ask another model the same thing*, *Same question, two models*, *On your Mac · free · private · works offline*, *Cloud · included with Setapp*. It never carries the Setapp brand in a theme or feature name.

**Real captures** in `public/assets/shots/`: `chat-agent.png` and `compare.png` are the Debug build on 2026-10-23 (window capture via `screencapture -l`, downscaled to 2000 px). They were retouched on 2026-12-22: demo chats replace the test data (Fake provider, smoke-test run, simulated error), the sidebar list is redrawn after the current single-line rows, and the name reads SetChat. The compare panel in `compare.png` is redrawn from the current `ComparisonPanel.swift` (model names as column heads, Keep current / Use <model>), not captured. The window chrome, composer and icons are the original pixels, so they still show the October UI. Retake from the renamed app before launch.

## Develop

```sh
npm install
npm run dev       # http://localhost:4323
npm run build     # static site in ./dist
npm run preview   # serves ./dist
```

## Review builds

Every push to `main` deploys to GitHub Pages via `.github/workflows/pages.yml`. The workflow runs
`scripts/review-build.mjs` on the build output: it rewrites root-relative URLs to relative ones (the Pages site sits
under a sub-path) and marks the site `noindex` with a `robots.txt` that disallows crawling, so the review build never
appears in search engines. The source keeps root-relative paths and stays indexable for the production domain.

## Ad landing helpers

- `?v=keys`, `?v=local`, `?v=compare` swap the hero copy for message-matched ad groups (see `heroVariants` in `src/data.ts`).
- `utm_*` parameters on the landing URL are appended to every Setapp link.

## Before launch

- Set the public origin in `src/consts.ts` (`SITE_URL`) and `site` in `astro.config.mjs`.
- Confirm the Setapp slug in `TRY_URL` and `APP_PAGE_URL` once the listing exists.
- Retake the two app captures from the renamed app (the current ones are retouched October captures).
- Add `public/assets/og/landing.png` (1200×630 Open Graph image).
- Review builds: GitHub Pages is not enabled (the repo is private); the `deploy` job fails until it is.

## Keeping claims true

Every product claim on the page is checked against the any-chat repo. Recheck these before changing them:

- **Where models run:** `ModelSource.swift` (setapp · apiKey · local · appleFoundation). Provider presets and their names: `SettingsView.swift` (OpenAI, Anthropic (Claude), Google Gemini, Ollama (local), OpenRouter, Custom OpenAI-compatible). Onboarding wording: `Modules/AnyChatUI/Resources/AppContent.json`.
- **100+ models:** the Setapp AI catalog listed 109 models on the author's Mac (`docs/plans/2026-08-17-model-pins-design.md`). Model families and makers shown in the on-device card: `ModelBrowserSimpleMode.swift`; the curated MLX catalog ships Llama 3.2 1B/3B and Qwen 2.5 0.5B.
- **7 personas, 3 skills:** `Personas.swift` built-ins (Default, Helpful Assistant, Code Reviewer, Brainstorm Partner, Concise Editor, Socratic Tutor, Feedback & Conversation Coach); `Skills.swift` built-ins (MacPaw Tone of Voice, SCARF Feedback Framework, Meeting Recap).
- **Compare, with the cost shown first:** `ComparisonPanel.swift` (`CompareChip` asks once when comparing would bill the user's own key).
- **Privacy table:** `docs/legal/AnyChat-Data-Processing-Audit.md` §1–§5: no first-party server, no analytics, conversations in Application Support, keys in the Keychain, embeddings on-device by default (OpenAI embeddings only if configured).
- **Usage dashboard and budget:** `Views/Dashboard/` and the Usage section of `SettingsView.swift` ("Tokens and cost count only your own API keys — Setapp and on-device models are free").
- **Requirements:** macOS 15.0 deployment target (`Configs`); Apple Foundation Models gated on macOS 26 (`AppleFMAvailability.swift`); MLX needs Apple silicon.
- **Setapp AI credits** (the app says "credits" in the dashboard and sidebar, "AI coins" in two older strings) are "shared with other Setapp apps and renew with your subscription" (Settings › Usage). No pricing or credit numbers are stated on the page.
- No testimonials until there are real, attributable ones.
