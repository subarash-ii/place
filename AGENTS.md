# AGENTS.md

Single-page static personal site (GitHub Pages, no build step, no package manager, no tests).

## Layout

- `index.html` — hero (`#home`) plus a scrollable second screen (`#more`: stack, GitHub stats, music player, footer). `#more` has no card/README chrome and no background of its own: it continues over the same fixed Vegas slides and the single fixed `.overlay`, with centered terminal-style `❯` headings matching the hero.
- `css/style.css` — theme, hero, second screen, responsive rules. `css/snow.css` — falling particle layers.
- `js/custom.js` — all behavior: preloader, Vegas slideshow, tilt, GitHub stats, music player.
- `css/` and `js/` also hold vendored Bootstrap 3 / jQuery 2 / Vegas / tilt (`*.min.*`, `jquery.js`, FontAwesome fonts) — edit only the files above, not the vendor files.
- `images/bg/` — the 12 desktop slides Vegas uses, already baked as 1920×1080 black/gold duotone; `images/bg/mobile/` — matching 1080×1920 portrait variants used on portrait/square screens.
- `images/candidates/` — gitignored reference library (full-res originals, styled previews, `_sources.md`). Never reference it from site code. `images/slides/` is old and unused.
- `music/` — audio drop folder (kept in git via `.gitkeep`); playlist lives in `js/custom.js`.
- `CNAME` is the deploy domain (currently `subarashiki.moe`, also shown in footer); `README.md` still says the old `yoru.moe` — trust `CNAME`, don't edit it.

## Style constraints (from the user)

- Black/gold palette, JetBrains Mono, Yashiro Nene duotone backgrounds. Keep the centered hero layout.
- No glow/halo shadows, no framed or circled avatars/icons — the user removed the avatar in favor of the `❯` prompt + blinking block cursor in `.prompt`; icons are plain glyphs.
- Role line (`C++, Java Developer, DevOps`) must stay large (~1.8rem desktop, 1.1rem mobile) and regular case.
- Background must stay visibly separated from text: dark overlay in `.overlay`; content is not a single golden blur.

## How things are wired

- Vegas is attached to `body`, so it adds `body.vegas-container { overflow:hidden }` and fixed `z-index:-1` slides. Page scrolling works only because `style.css` overrides `overflow-x/y` with `!important`. Never put `perspective`, `transform`, or `filter` on `body`/`html`: that makes the "fixed" Vegas slides size to the full document height instead of the viewport, which zooms/crops the artwork and makes the background scroll/misalign (there was a legacy `-webkit-perspective: 1000` on `body` that caused exactly this).
- `.overlay` is `position:fixed; z-index:0` with a soft radial vignette over the whole viewport for both screens; `#more` must stay transparent with `position:relative; z-index:1`, and readability over the bright background comes from subtle black `text-shadow` on text. Keep the vignette light/soft (the user wants the Nene backgrounds visible), and don't give `#more` its own gradient/scrim or opaque background — both were tried and either looked like a dark band/shadow or split the site into two disconnected screens.
- Mobile/portrait backgrounds are separate pre-baked 1080×1920 duotone images in `images/bg/mobile/` (vertical slices from the originals in `images/candidates/original/`, each with a chosen focal point). `js/custom.js` picks that folder when `matchMedia('(max-aspect-ratio: 1/1)')` matches and `images/bg/` otherwise, so phones get full-bleed portrait art via normal `cover` with no CSS letterboxing/blur hacks. When adding/replacing a slide, bake both the 1920×1080 desktop file and the 1080×1920 mobile file with the same name.
- Gold-dust snow is a full-page fixed layer: `#snow-container` in `css/snow.css` is `position:fixed; inset` over the full viewport (height `100%`, `z-index:50`, `pointer-events:none`) so it falls over both `#home` and `#more` at every scroll position; don't confine it to the hero again (no `1000px` or `100vh` absolute height).
- To change slides, bake the duotone JPEGs (luminance × `(0.62, 0.47, 0.24)`) into both `images/bg/` (1920×1080) and `images/bg/mobile/` (1080×1920, trim black letterbox bars from originals first) and add the filename to `slideFiles` in `js/custom.js`; don't point Vegas at raw colored originals or `images/candidates/`.
- GitHub stats (`js/custom.js`, user `subarash-ii`) are fetched live from the unauthenticated GitHub API (user + repos + search issues/commits), cached in `sessionStorage` for 10 minutes; dashes are the fallback on rate limit/error. Don't hardcode numbers.
- Music player: fill the `tracks` array (`{ title, src }`) at the top of the `MUSIC PLAYER` IIFE in `js/custom.js`; while empty it stays disabled showing "no tracks yet / playlist is empty". Audio files go in `music/` and are referenced relative to `index.html`.
- Stack icons are inline SVGs (Simple Icons) embedded in `index.html`; brand icons (socials, stats, player) come from the remote Font Awesome kit — don't replace inline SVGs with the kit.

## Verifying changes

No test suite or linter. Open the page in a browser or take headless Chrome screenshots. On Windows, `--window-size` clamps to 500px minimum and plain `--screenshot` misrenders scrolled pages with the fixed Vegas background — use Chrome DevTools Protocol with `Emulation.setDeviceMetricsOverride` for mobile widths and `Page.captureScreenshot` after scrolling.
