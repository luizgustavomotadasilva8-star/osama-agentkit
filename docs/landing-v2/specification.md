# Landing Page V2 — Technical specification
Status: V2.1 implemented and browser-tested. See the [audit, evidence and remaining release gates](audit-v2.1.md). Baseline: commit d502e22110b566c0a48c5b632fe0d9d0b2dfe4ad.
## Product decision
One independent developer site, three language/theme experiences. Portuguese (Brazil), English (US) and Spanish (Spain). Flags are visual shortcuts paired with language names, not nationality detection. Preserve brand, anchors, URLs, skill IDs, terminal commands, evidence and scope disclaimers. Do not create claims of adoption, model quality or affiliation. Keep source links pointing to the review branch until release.
## Design system
Use the nine semantic tokens per locale in themes.json. Black remains the foundation; Brazil uses emerald and gold, US uses blue with red accents and white, Spain uses red and warm gold. Use accent for primary action and links, secondary for small signals and highlights, focus for keyboard outlines, onAccent for filled button labels. Borders may be decorative only; ensure essential component boundaries and state indicators have sufficient contrast using accent/focus as needed. Use native system font stack and monospace for commands. No remote assets; implement flags as small local SVGs with hidden decorative semantics and visible labels.
## Localization
translations.json is the full proposed copy catalog (59 keys per locale). Bind text leaves with data-i18n and textContent; separate hero lines and inline links into separate spans. Bind metadata and aria-label attributes explicitly. Keep literal commands, numerals, GitHub and skill identifiers unchanged. Locale switch updates document.documentElement.lang and data-theme synchronously, as well as title and description. No HTML injection from translations. Preserve DOM structure, current anchor, scroll and focus. Visible controls: 🇧🇷 PT-BR, 🇺🇸 EN, 🇪🇸 ES; accessible names use native language names. Use buttons in a labelled group with aria-pressed, Tab/Enter/Space support, visible focus and a single polite status region. Do not rely on flag or color alone. Use min 44px target size; wrap on narrow screens.
## State contract
Allowlist en-US, pt-BR, es-ES. First visit: select valid saved preference (key osama-agentkit.locale.v2), otherwise first supported navigator.languages entry mapped by primary language (pt→pt-BR, en→en-US, es→es-ES), otherwise en-US. No location collection. On explicit selection persist preference inside try/catch; if storage is denied, continue for this session. Invalid stored data ignored. English HTML and US theme are fallback without JS. Hide inert locale controls until initialized. Missing translation during development is a failing test; runtime fallback to English for that key. Reset clipboard status on locale change; asynchronous copy feedback uses current locale. No page reload. Animate only background, border and text color, 300ms; disable motion when prefers-reduced-motion.
## Proposed source layout
site/index.html — semantic English fallback and data bindings.
site/styles.css — shared layout and theme CSS variables.
site/i18n.js — static locale catalog (generate from translation JSON or load using a local static server; if file:// support retained, use a classic deferred JS bundle rather than fetch).
site/site.js — locale resolution, rendering, selector, clipboard.
site/assets/flags/ — local decorative assets.
tests/site-i18n.test.mjs — catalog parity, locale fallback, invariant checks.
Use no paid services. Browser checks can use a local static server; don't claim file:// support unless tested.
## Acceptance matrix
- 3 locales × 4 viewports (320, 390, 768, 1440 CSS pixels): no horizontal page overflow, clipping, overlapping or inaccessible navigation. Check all 12 combinations in a browser.
- All three locale selections update every text/attribute binding, theme and selected state; all six directed transitions work without reload or focus loss.
- Reload persists valid preference; blocked storage and invalid preference fall back safely.
- Keyboard navigation, 200% text zoom, screen-reader names and reduced-motion behavior; verify WCAG 2.2 AA targets (4.5:1 normal text, 3:1 large text and relevant non-text components). Palette ratios are calculated proposals, not browser compliance evidence.
- Copy button preserves commands byte-for-byte, reports success or failure in active language; URLs, CI evidence numbers, skill IDs and disclaimers remain unchanged.
- No JS console errors, broken internal anchors or missing local assets; English fallback usable without JavaScript.
- Test locally and on hosted preview before production.
## Agent evaluation
Use identical baseline commit, brief, acceptance matrix, time/tool budget and model version in fresh sessions. Control gets the brief and acceptance matrix; treatment also receives relevant AgentKit skills (project-architect, visual-direction, responsive-audit, accessibility-audit, code-review, release-audit). Alternate order across at least three paired runs for exploratory evidence. Score each acceptance criterion from recorded outputs/screenshots/test logs, including failures. Blind review where feasible. Track tokens only if provider reports comparable counts. Distinguish a skill-assisted workflow test from independent agent execution. No measured result yet. Keep private data out of artifacts.
## Release gates
1. Review copy and palette. 2. Implement and test. 3. Review actual browser screenshots. 4. Publish only after maintainer approval. No hosting or runtime model benchmark in this specification commit.
