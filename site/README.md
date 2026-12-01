# AgentKit landing page V2.1

A buildless, static landing page with three locale-linked themes. Open `index.html` or serve this directory over HTTP. All assets are local. English and the American Liberty theme are the HTML fallback when scripting is disabled.

The locale catalog lives in `docs/landing-v2/translations.json`. Keep its static copy in `site/i18n.js` and the English HTML fallback in sync. The original commands, skill identifiers and historical CI evidence have stable meanings across languages.

Run `node --test tests/site-i18n.test.mjs` from the repository root for the fast regression checks. The [V2.1 audit](../docs/landing-v2/audit-v2.1.md) includes browser reproduction steps, screenshots, CI evidence and pending manual checks.
