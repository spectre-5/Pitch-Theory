# Pitch Theory

How the best football coaches really play. Pitch Theory animates 24 elite managers' teams phase by phase (build-up, attack, high press, defensive block and set pieces) on a 3D match camera or a coach's whiteboard, with cover shadows, a space-control map, real goals rebuilt from match data, Manager vs Manager, side-by-side comparisons and a daily puzzle.

It is a static site: plain HTML, CSS and JavaScript modules, with no server. Every page has its own address (`/managers/guardiola/`, `/tactics/half-spaces/`), and the HTML file at each address is generated from `template.html` by `npm run pages`, so search engines and link previews see each page's own title, text and image.

## Run it locally

```sh
npm start            # serves the site at http://localhost:8000
```

Any static file server works. Opening `index.html` straight from disk does not, because browsers block modules and data loading from `file://`.

**After changing `template.html`, the JavaScript, CSS or data, run `npm run pages`** (about 30 seconds). It opens every address in a headless browser, saves the rendered page as `<address>/index.html`, and rewrites `sitemap.xml`, `robots.txt` and the 1200 × 630 share images in `img/og/`. Old `#m-guardiola` style links still work: the app forwards them to the new address.

## Project layout

```
template.html       page structure and all views (home, profile, versus, compare, puzzle, tactics, method): edit this,
                    not the generated index.html files
index.html, managers/, tactics/, versus/, compare/, puzzle/, how-it-works/
                    generated pages (npm run pages)
sitemap.xml, robots.txt, img/og/   generated too
tools/build_pages.mjs   the page generator
css/site.css        design: pitch-green light and dark themes, mint telestrator pen, whiteboard view, phone tab bar
js/util.js          small helpers (geometry, parsing, escaping) and the page addresses (SITE, pathOf, keyOf)
js/teams.js         phase names, team colours and abbreviations
js/engine.js        movement engine: shapes, shifting blocks, defensive line, pressing, curved runs, pitch control
js/replay.js        real moves: StatsBomb ball path and on-ball players, with off-ball players modelled
js/stage.js         the stage: 3D broadcast camera (canvas) and 2D whiteboard (SVG), playback controls
js/app.js           the site: routing, home, profiles, Manager vs Manager, compare, puzzle
data/site.json      managers, schools, move sequences, opponent shapes and real-move frames
tests/              engine checks and browser checks
```

## Checks

```sh
npm install
npx playwright install chromium   # once
npm run check   # engine: no defender behind his keeper, players on the pitch, rest defence follows play, replay speeds
npm test        # engine checks plus a browser run through every manager, phase, version and view at desktop and phone width
SITE_URL=https://pitch-theory.spectre-dev-9.workers.dev/ npm run test:live   # the same browser run against the live site
```

## Deploying (free)

The live site runs on Cloudflare Workers at https://pitch-theory.spectre-dev-9.workers.dev/ and redeploys on every push to `main`. Files that are only for building (template, tools, tests, content) are kept off the live site by `.assetsignore`. Cloudflare Pages, Netlify and GitHub Pages also work with no configuration:

- **Cloudflare Pages:** connect this repository, leave the build command empty and set the output directory to `/`.
- **GitHub Pages:** Settings → Pages → deploy from the `main` branch, root folder.

## Data and credits

- Real moves are built offline with `python3 tools/realmove.py [manager ...]` (list in `MOVES` at the bottom of the file); the site only plays the frames back. They use [StatsBomb open data](https://github.com/statsbomb/open-data), which is free for non-commercial use with credit. Their logo (from the official open-data repo, `img/statsbomb*.png`) is shown in the footer, the method page and under every Real move, as their terms ask.
- All text and diagrams are original. The pitch shows roles, never player names; teams wear plain colours, with no crests, kits, photos or broadcast footage.
- Managers' jobs were checked in November and December 2026. Each of the five fully animated managers has a `stats` block and a `src` list (sources) in `data/site.json`; add the same when researching the others.

## Writing articles

The long-form text lives in `content/` as Markdown, so it can be edited without touching code:

- `content/managers/<id>.md`: the "In depth" article on a manager's profile
- `content/concepts/<id>.md`: a page in "Tactics explained" (front matter sets the name, category, summary, who uses it, related pages and the diagram)

Inline links: `[[half-spaces|half-spaces]]` links to a concept page, `[[m:klopp|Klopp]]` to a profile; `**bold**`, `*italic*`. After editing, run `python3 tools/build_articles.py` to rebuild `data/articles.json` (it also lists links to pages that don't exist yet), then `npm run pages`.

If the site moves to its own domain, change `SITE` in `js/util.js` and run `npm run pages`.
