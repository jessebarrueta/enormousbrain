# Enormous Brain website

Active source repository: https://github.com/jessebarrueta/enormousbrain.

This repository contains the main portfolio, its shared styles, the Janine page,
and their existing assets and downloads.

See [project identity and navigation](docs/branding.md) for the shared header and
canonical public project URLs.

## Related projects

| Project | Repository and branch |
| --- | --- |
| Main website and Janine page | `jessebarrueta/enormousbrain`, `main` |
| Lil-Bot and Robot Studio | `jessebarrueta/lil-bot`, `main` |
| Amp Playground, Vocal Studio, QUAD interest form, and plug-in download pages | `jessebarrueta/lil-bot`, `main` |
| Native Amp plugins | `jessebarrueta/lil-bot`, `feat/amp-native-plugin` |
| Native Vocal Studio plugins | `jessebarrueta/lil-bot`, `feat/vocal-playground-studio` |
| Vocal Studio for iPhone | `jessebarrueta/lil-bot`, `feat/vocal-iphone` |
| Rover / Singing Friend | `jessebarrueta/singing-ai-friend`, `main` |
| Rover / Singing Friend backend | `jessebarrueta/talking-box`, `main` |
| Animation Studio | `jessebarrueta/animation-studio`, `studio/song-first` |

## Source recovery, December 6, 2026

The 198 source files recovered from `EnormousBrain_Vocal_Launch_Source_2026-12-06.zip`
were checked against production deployment `dpl_2A1KSQNajtdgJAF3ZGyPMUzVWdxu`.
Every file matched its deployment SHA-1. The source includes the December website
styling, Janine page, Amp feature, and Vocal feature immediately below Amp.
Earlier portfolio commits remain in this Git history, and source/build files
absent from the deployment snapshot have been retained.

The production website was published from static source. Its Vercel project-level
proxy routes are managed separately from `vercel.json`; in particular,
`/lil-bot/(.*)` points to `https://lil-bot.vercel.app/$1`. Do not replace those
routes or deploy a historical homepage while restoring this repository.

## Build and deploy

Run `npm run build` to copy the browser-ready website source into `dist/`. This
build uses only Node.js and requires no dependency installation. It includes the
shared `js/studio.js`, sitemap, Janine page, and nested static assets without
rebundling the recovered production JavaScript.

`vercel.json` selects this build and `dist/` as its output. Use the existing
`enormousbrain` Vercel project with this repository's `main` branch so its domains
and project-level proxy routes stay attached to the same project.

The historical webpack build remains available as `npm run build:webpack`.

The homepage plug-in preview is stored locally at
`img/projects/amp-playground-live-alpha5.png` so a separate Lil-Bot deployment
cannot remove the image. Plug-in downloads and the QUAD interest form still use
the `/lil-bot/` project routes.

## Personal repository copy

This repository was copied from `enormousbrain/enormousbrain` into Jesse's personal
account so the existing GitHub connector can write to it. The organization repository
remains intact as the upstream. The recovered changes were replayed in their original
order with identical Git trees; commit messages retain their original commit IDs.
The exact original history is also retained in the verified bundle at
https://github.com/jessebarrueta/lil-bot/tree/sync/enormousbrain-website-2026-12-06/deployment/enormousbrain/recovery.

Creating this personal copy does not change the existing Vercel deployment, domains,
or project-level proxy routes.
