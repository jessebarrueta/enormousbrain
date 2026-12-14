# Project link previews

The canonical public project pages include Open Graph and large-image Twitter cards in their initial HTML. Crawlers do not need to run JavaScript, load audio, or sign in. All share images use public HTTPS URLs on enormousbrain.com and JPEG or PNG files under 5 MB.

`config/social-previews.json` records each page, its source repository, title, description, image dimensions, and alt text. `scripts/social-previews.py` updates only the HTML head, leaving the page body and project code intact. The Lil Bot order template and its generated page are both covered so rebuilding the order page preserves its preview.

## Refreshing a preview

1. Capture the current public interface or use current project artwork. Use a new dated/versioned filename in `img/social/` rather than replacing an image that messaging apps may have cached. Keep the important subject near the center for clients that crop images.
2. Update the manifest, including the image's actual width and height. The Organism image currently reuses its freshly updated homepage artwork in `img/projects/`.
3. With fresh sibling checkouts named `enormousbrain`, `lil-bot`, `organism`, and `singing-ai-friend`, run `python3 scripts/social-previews.py write`, then `python3 scripts/social-previews.py check`. Pass `--workspace /path/to/checkouts` if needed.
4. Review each repository's diff. Publish the root site's assets before the project metadata. Apply each small HTML change onto the latest branch head; do not overwrite another agent's work. Organism only needs `web/index.html`, never native code or build configuration.
5. Run `python3 scripts/social-previews.py check --live` after deployment. This fetches the static HTML and images using a link-preview crawler user agent and verifies canonical URLs, titles, descriptions, image dimensions, MIME types, and duplicate tags.

The December 10, 2026 images show the current browser studios, the existing amp concept artwork, the order page's Radio / 01 appearance concept, and the Studio alpha 8 plug-in screenshot. Preview images are intentional snapshots and should be refreshed when a project's appearance changes substantially.

Messaging platforms control their own caches. Previously shared links can retain an earlier preview after a deployment; changing the image filename helps once the platform fetches the page again. Links to sections of the homepage share the homepage preview; use each project's own URL for its dedicated preview.

## Publications and resources

The publication builder reads the optional `preview` object in `publications/catalog.json`. Set `image` to the root-relative path of a dated 1200 × 630 PNG, `alt` to a description of the cover, and `description` to a short introduction for sharing. The latest link and the numbered edition use the same metadata and keep the numbered canonical URL. A new article without artwork inherits the Publications cover while keeping its own title and description.

The listening lab and the three Resources pages are static HTML. Their cards use `config/social-previews.json` and the project preview workflow above.

The PNGs ship with the site. To redraw one, install DM Sans Bold locally and make `@napi-rs/canvas@0.1.100` available to Node in your authoring environment. The renderer uses the site's `icon.svg`. Add or revise a title and illustration in `scripts/render-reading-covers.cjs`, then run the command with the cover key and a new date. For example, `node scripts/render-reading-covers.cjs publications 20261214` produces `img/social/publications-20261214.png`. Update the relevant metadata and run `npm run test:publications`. Production builds and tests read the PNGs directly.
