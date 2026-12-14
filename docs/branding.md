# Enormous Brain project identity

The public projects share the homepage identity: the cream, charcoal and orange robot mark adopted from Vocal Studio, **enormous
brain**, and **Jesse Barrueta** beneath it. The entire identity links to
`https://enormousbrain.com/`. The project name and its own controls sit alongside
that identity. The Projects menu lists sibling projects, with an All projects
link back to the homepage.

## Public routes

| Experience | URL |
| --- | --- |
| Amp Playground | `/amp-playground/` |
| Amp plug-in downloads | `/amp-playground/downloads/` |
| Vocal Playground | `/vocal-playground/` |
| QUAD and amp hardware concepts | `/amps/` |
| Lil Bot | `/lil-bot/` |
| Lil Bot order requests | `/lil-bot/order/` |
| Rover / Singing Friend | `/singing-friend` |
| Organism | `/organism/` |

Amp and Vocal are peer Enormous Brain projects. Their public hierarchy does not
follow the historical repository or asset paths. QUAD is the hardware concept;
the Amp browser playground and plug-in downloads link to it as a related project.

## Shared implementation

`scripts/project-header.mjs` renders the static header. `css/eb-brand.css` and
`js/eb-brand.js` are the authoritative shared assets. The CSS uses only scoped
selectors and does not affect the Janine page. The menu uses native `details`
and links; JavaScript adds Escape, outside-click, and link dismissal.

Static project pages in `jessebarrueta/lil-bot` ship matching copies in
`dist/shared/`; Organism ships them in `web/shared/`. Rover uses the equivalent
React `ProjectHeader` component and a copy of the same CSS. The canonical vector is `icon.svg` and the original Vocal Studio icon is `icon.png`. Keep these CSS copies
byte-identical when changing the shared visual identity. Keep project-specific
layout adjustments in each project's own stylesheet.

## Hosting and compatibility

Organism is served at `/organism/` through an external rewrite to its existing
standalone deployment. `/organism` redirects only to the trailing-slash URL on
Enormous Brain. The slash preserves relative URLs for CSS, JavaScript modules,
audio worklets, the pronunciation dictionary, and the physical engine WASM.
The `/organism/:path*` rewrite serves those resources from the same public origin.

The main website proxies the new Amp, Vocal, and hardware routes to the existing
`lil-bot` deployment. Its existing project-level proxy rules stay intact. The
origin's `vercel.json` maps canonical audio routes to their existing static files
and redirects legacy Amp/Vocal document routes to the new public URLs.

Audio document resource URLs deliberately retain `/lil-bot/…` paths, and the
origin supports this prefix for previews. Stylesheets, ES module imports, audio
worklets, workers, recordings, and the QUAD interest endpoint therefore retain
their original module-relative paths. Hash links stay on the current document.
Existing plug-in release downloads are unchanged. Local storage remains on the
same origin, so saved sounds do not need migration.

The standalone `amp-playground` and `vocal-playground` repositories also contain
native builds and newer features. They are not the currently deployed website
source. When moving web hosting to those repositories, adopt this header while
preserving their current features and any native bundle-relative resource paths.

Before publishing, check the homepage, each project entry, a phone-width menu,
the logo home link, legacy redirects (including query/hash navigation), audio
workers and demo assets, plug-in downloads, and the existing Janine page. Do not
submit an interest-list or order form as part of a navigation check.

### Organism canonical brand assets

The public `/organism/` proxy serves `shared/eb-brand.css`, `shared/eb-logo.svg`, and the favicon fallback from this site's authoritative assets before forwarding other paths to the Organism deployment. This keeps the masthead and favicon consistent even if the standalone Organism release is behind. Legacy four-dot markup is hidden by the shared CSS; synthesizer modules and all other Organism resources remain on the existing upstream. Keep these narrow rewrites before `/organism/:path*`.
