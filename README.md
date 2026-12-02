# Pitch Theory

How the best football coaches really play. Pitch Theory animates the teams of 26 of today's best managers and 10 legends phase by phase (build-up, attack, high press, defensive block and set pieces) on a 3D match camera or a coach's whiteboard, with cover shadows, a space-control map, real goals rebuilt from match data, Manager vs Manager, side-by-side comparisons, a daily puzzle and a tactics builder that plays your team against every manager.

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

- Real moves are built offline by `python3 tools/real_moves.py [manager ...]`, which holds the list of every goal on the site (several per manager is fine; the first is the main one). Titles and notes go into `data/site.json` (`REAL`), and the frames into `data/real.json`, which the site fetches only when someone opens a Real move. Most come from [StatsBomb open data](https://github.com/statsbomb/open-data) via `tools/realmove.py`; it is free for non-commercial use with credit, and their logo (from the official open-data repo, `img/statsbomb*.png`) is shown in the footer, the method page and under every StatsBomb Real move, as their terms ask.
- Two of Klopp's goals come from [Last Row](https://github.com/Friends-of-Tracking-Data-FoTD/Last-Row) tracking data (19 Liverpool goals from 2019, collected by Ricardo Tavares for Friends of Tracking; free to use with credit), converted by `tools/lastrow.py`. Download `datasets/positional_data/liverpool_2019.csv` from that repo and point `LASTROW_CSV` at it before rebuilding those moves. The credit is shown under each tracked move, in the footer and on the method page.
- The Legends (retired or late coaches, flagged `legend: true`) and the women's-game coaches were added by `tools/batch3.py`, which holds their profiles, moves, analyst views and sources.
- All text and diagrams are original. The pitch shows roles, never player names; teams wear plain colours, with no crests, kits, photos or broadcast footage.
- Managers' jobs were checked in November and December 2026. Each of the five fully animated managers has a `stats` block and a `src` list (sources) in `data/site.json`; add the same when researching the others.

## Writing articles

The long-form text lives in `content/` as Markdown, so it can be edited without touching code:

- `content/managers/<id>.md`: the "In depth" article on a manager's profile
- `content/concepts/<id>.md`: a page in "Tactics explained" (front matter sets the name, category, summary, who uses it, related pages and the diagram)

Inline links: `[[half-spaces|half-spaces]]` links to a concept page, `[[m:klopp|Klopp]]` to a profile; `**bold**`, `*italic*`. After editing, run `python3 tools/build_articles.py` to rebuild `data/articles.json` (it also lists links to pages that don't exist yet), then `npm run pages`.

If the site moves to its own domain, change `SITE` in `js/util.js` and run `npm run pages`.

## Style fingerprint, shape label, defence shapes

- `js/style.js` measures each manager from the four shapes already authored for him (press height, defensive line,
  compactness, width in attack, build-up height), scales them against every manager and draws the five-point radar on
  cards and profiles. It also gives the movement engine each manager's defensive style (`settleStyle`).
- `settle()` in `js/engine.js` makes a defence slide toward the ball, close its lines up, step up together when the ball is
  near, and send a cover player behind the presser. Runs in `Motion` start staggered, nearest to the ball first.
- The Versus page also shows the toughest defence, the selected one and the most open one at the final ball.
- `shapeOf()` in `js/engine.js` names the shape the dots are actually in at each step (3-2-5, 4-4-2 ...) by grouping the
  outfield into the tightest lines; it shows as a text label on the pitch, with no lines drawn.
- The "Defensive line" fingerprint axis is the height of the three deepest players of the block.

## Build your tactics (`/build-your-tactics/`)

- `js/tactics.js` holds the whole model. A team is a formation, a **role for each outfield player** (`ROLES`, chosen by
  tapping a player on the board: overlapping, inverted or holding full-back; anchor, deep-lying playmaker or half-back;
  box-to-box, mezzala or holding midfielder; winger or inside forward; advanced forward, target man or false 9; and so
  on) and **15 team instructions** across build-up, attack, press, block and transitions (`INSTR`).
- Roles and instructions drive the shapes (`buildShape`, `attackShape`, `pressShape`, `blockShape`) and the moves
  (`buildSeq`, `attackSeq`, `loseSeq`, `winSeq`): who drops, who holds the width, who arrives in the box and who stays
  back all come from the roles. The press (`myPress`) screens until its trigger, then jumps from the side you chose
  while team-mates cover the pass you are forcing; the block (`myBlock`) drops off or steps up.
- Every manager is read into the same roles and instructions (`managerTactics`) from his drawn shapes, moves and
  descriptions, so both sides are judged alike.
- A match (`judge`) reduces each side to a profile (players in the first line, creators, runners arriving, rest defence,
  width per side, pace, a target, counter outlets) and plays six duels: each side's build-up against the other's press,
  each settled attack against the other's block, and each side's counter after the other's attack breaks down. Every
  rule is a counter (a press that forces play inside loses to extra men in midfield, a high line to runners in behind, a
  narrow block to crosses and switches, a thin rest defence to fast counters), and each duel gives expected goals and
  the reasons for them. Under 0.16 either way is a draw; managers get +0.10 for familiarity with their own system.
- The share code (`?t=433-<15 instruction digits>-<10 role digits>-k3.2.n4`) is the formation, the instructions, the
  roles, then any dragged players (stored as offsets per phase in `T.d`).
- `npm run check` keeps this honest: every option and every role must visibly change the board, the press triggers must
  fire in order, every manager must read into valid tactics, the defaults must land mid-table, and a hill-climb from
  each default must not find a tactic that takes 106 or more of the 108 points.
