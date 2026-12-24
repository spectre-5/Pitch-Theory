# Pitch Theory

A website for football fans to study how managers really play: animated tactics for 26 current managers and 10 legends, Manager vs Manager, a tactics builder, and the Tactics explained articles.

Live: https://pitch-theory.spectre-dev-9.workers.dev/ (a Cloudflare Worker, deployed automatically from `main`).

## Commands

- `npm start`: serve the site locally at http://localhost:8000
- `npm run check`: engine checks (`tests/check-engine.mjs`)
- `npm run pages`: rebuild the static pages, share images, sitemap and robots.txt (`tools/build_pages.mjs`). Run it after any change to the template, the text or the data.
- `npm test`: engine checks and site checks against the local build
- `SITE_URL=https://pitch-theory.spectre-dev-9.workers.dev node tests/site.mjs`: site checks against the live site, after a deploy
- Articles are written in `content/concepts/*.md` and `content/managers/*.md`. After editing them, run `python3 tools/build_articles.py` and then `python3 tools/split_articles.py`.

- The course lives in `content/course/`: lessons (`level1.py` to `level5.py`, `notes.py`, `slides.py`), drawings (`art*.py`), boards (`level*.json`, `moves.json`), challenge questions (`questions*.json`, written by `questions*.py`), every way the Level 5 match can go (`final.json`, written by `tools/build_final.mjs` with the rules in `js/tactics.js`), badges (`badges.js`), glossary (`terms.json`) and sources (`sources.json`). After editing, run `npm run course`, which checks the football in the challenges and writes `course/`, `css/course.css`, `js/course.js` and `js/course-links.js` (never edit those by hand), then `npm run pages`. `node tests/course.mjs` walks from the homepage into the course, opens every page and plays each challenge twice at desktop and phone width.

## How the code is laid out

- A static site of ES modules with no bundler: `js/app.js` (views and routing), `engine.js` (movement, pressing, pitch control, Manager vs Manager defence), `stage.js` (3D camera and whiteboard), `tactics.js` (builder), `style.js`, `read.js` (articles and diagrams), `teams.js`, `replay.js`, `util.js`.
- The course is a set of ordinary pages outside the app: `build.py` puts the lessons together, `build_site.py` writes the pages with the header, tab bar and footer cut from `template.html`, and `site.js` and `site.css` hold what only the website needs. Progress is kept in localStorage under `pt-learn`, and the light or dark choice is shared with the site (`pt-theme`, or the device's setting until one is picked). The look is locked (22 December 2026, in the site's greens since 23 December): notes on pale paper over a stadium seen from above, Newsreader for reading and Public Sans for labels, professional and never childish. The five badges and their descriptions are locked too. `js/board-core.js` is the scene model used by `tools/check_course.mjs`.
- `template.html` is the single page template; `tools/build_pages.mjs` bakes one static page per route from it.
- How things move: `Motion` in `engine.js` says where everyone is (`pace` is the shape of a run: speed up, hold, slow down; a new step starts at the speed the last one ended, and `next` lets a run carry on into the following step). `bodies` in `stage.js` works out strides, facing and tracks from those positions, so the engine never has to know about them. On the 3D camera, players are plain markers unless the visitor picks player models (`players` in `stage.js`, kept as `pt-players`); the shot cam always uses the models. On the managers' pages and the homepage `Live` (`js/live.js`), wrapped round `Motion`, lets everyone off the ball react to it by his role (marking, covering, holding the line, showing for a pass, looking round) within the limits in `LEASH`, and gives the ball touches of its own; the passer, the receiver and drawn runs keep to the drawn move. Manager vs Manager and the builder still use `Motion` alone. The course's boards do the same in small in `board.js`. Everything respects reduced motion. Page fades need `@view-transition` inline at the top of each head, before the stylesheets.
- `css/site.css` holds all styles. Keep the brace count balanced: a broken rule silently disables everything after it.
- `data/site.json` (managers, phases, moves), `data/articles.json` (the article source, built from `content/`), `data/concepts.json` and `data/m/*.json` (split from it), `data/real.json` (real goal moves).

## Standing rules

- Never put player names on the pitch or in pitch captions. Names are fine in body text.
- No club crests, kits, player photos or broadcast footage.
- StatsBomb open data and Last Row tracking data are used with credit; keep the credits in the footer and on How it works.
- The look is final (23 December 2026): the whole site has the course's look in the site's own greens. Pages are pale sheets over a stadium seen from above (`js/stands.js`), with Newsreader for reading, Public Sans for labels and Barlow only for the name in the header. Pitch greens, a mint pen inside the pitch screen, no yellow highlights. `css/look.css` holds it, is loaded after `site.css`, and wins where the two differ.
- The look is calm and hand-drawn, like a coach's chalkboard: little clutter, nothing that looks generic or machine-made.
- Show every change to the owner for confirmation before anything is pushed to `main`.
- Commit as `spectre-5 <spectre-5@users.noreply.github.com>`.
- Course lessons: reading first, then one task and a short check. Every lesson shows what the idea costs and lists sources that were read. No number without a source, season and competition. Feedback explains why in football terms. No typing, timers, grades, streaks or points. It is not a qualification: no UEFA, FA or licence names on it.

## Open questions

- Manager vs Manager: the defence (`vsDefender` in `engine.js`) is the zone block near goal blended with each manager's own press when the ball is deep in the other half. A ground pass is cut out when a defender stands within about a metre of its line (`cutOut` in `engine.js`). Because the attacking moves are drawn in advance and do not react, whether a defender lands in a lane is partly coincidence, and the cut-out rate does not follow how hard each team presses. Decide whether to keep cut-outs or turn them into a warning that does not end the move.
- A custom domain later: update `SITE` in `js/util.js` and add the site to Google Search Console.
