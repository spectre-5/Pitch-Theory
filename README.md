# Pitch Theory

How the best football coaches really play. Pitch Theory animates 24 elite managers' teams phase by phase (build-up, attack, high press, defensive block and set pieces) on a 3D match camera or a coach's whiteboard, with cover shadows, a space-control map, real goals rebuilt from match data, Manager vs Manager, side-by-side comparisons and a daily puzzle.

It is a static site: plain HTML, CSS and JavaScript modules, with no build step and no server.

## Run it locally

```sh
npm start            # serves the site at http://localhost:8000
```

Any static file server works. Opening `index.html` straight from disk does not, because browsers block modules and data loading from `file://`.

## Project layout

```
index.html          page structure and all views (home, profile, versus, compare, puzzle, method)
css/site.css        design: dark broadcast studio, yellow telestrator pen, whiteboard view
js/util.js          small helpers (geometry, parsing, escaping)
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

The live site runs on Cloudflare Workers at https://pitch-theory.spectre-dev-9.workers.dev/ and redeploys on every push to `main`. Cloudflare Pages, Netlify and GitHub Pages also work with no configuration:

- **Cloudflare Pages:** connect this repository, leave the build command empty and set the output directory to `/`.
- **GitHub Pages:** Settings → Pages → deploy from the `main` branch, root folder.

## Data and credits

- Real moves are built offline with `python3 tools/realmove.py [manager ...]` (list in `MOVES` at the bottom of the file); the site only plays the frames back. They use [StatsBomb open data](https://github.com/statsbomb/open-data), which is free for non-commercial use with credit. **Before launch, add the StatsBomb logo** as their terms ask.
- All text and diagrams are original. The pitch shows roles, never player names; teams wear plain colours, with no crests, kits, photos or broadcast footage.
- Managers' jobs were checked in November and December 2026. Each of the five fully animated managers has a `stats` block and a `src` list (sources) in `data/site.json`; add the same when researching the others.

## Writing articles

The long-form text lives in `content/` as Markdown, so it can be edited without touching code:

- `content/managers/<id>.md`: the "In depth" article on a manager's profile
- `content/concepts/<id>.md`: a page in "Tactics explained" (front matter sets the name, category, summary, who uses it, related pages and the diagram)

Inline links: `[[half-spaces|half-spaces]]` links to a concept page, `[[m:klopp|Klopp]]` to a profile; `**bold**`, `*italic*`. After editing, run `python3 tools/build_articles.py` to rebuild `data/articles.json` (it also lists links to pages that don't exist yet).
