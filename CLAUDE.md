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

- The course lives in `content/course/`. `outline.json` lists levels, modules and lessons. Each lesson is a Markdown file for the reading and a JSON file beside it for the boards, task and questions (`content/course/1a/` is the model to copy). Fun facts sit in the lesson's JSON with a drawing in `art/`, and each must support the lesson's own idea. `terms.json` is the glossary and `sources.json` the sources. After editing, run `npm run course`, which checks the football in every scene (offside, blocked passes, overlaps, distances quoted in the text) and writes `data/course.json` and `js/course-links.js`, then `npm run pages`. `node tests/course.mjs` works through every lesson by mouse, touch, keyboard and with reduced motion; add `phone`, `desktop`, `keyboard` or `reduced motion` to run one.

## How the code is laid out

- A static site of ES modules with no bundler: `js/app.js` (views and routing), `engine.js` (movement, pressing, pitch control, Manager vs Manager defence), `stage.js` (3D camera and whiteboard), `tactics.js` (builder), `style.js`, `read.js` (articles and diagrams), `teams.js`, `replay.js`, `util.js`.
- The course: `js/course.js` (pages, lessons, glossary, saved progress; loaded only on course pages), `js/board.js` (the one interactive board) and `js/board-core.js` (the scene model, shared with the build check). Progress is kept in localStorage under `pt-learn`. Lesson pages show one topic per page (CSS under LESSON PAGES). The look is modern and professional, never childish (the owner turned down a bright pitch background, a ball as the progress bar and full-page colours): a plain full-height page with the contents beside it, a thin progress bar, and new words explained where they first appear. The artwork behind is `js/field-art.js`: football places seen from above (stands, mosaic, plan, streets, park), a different version per lesson, with clear space in the middle. The owner chose the stone colours and The stands' look; five artworks are on trial (`js/looks.js`, `css/looks.css`, a strip above the lesson). Once one is picked, delete the switcher and the other artworks. Lessons use Newsreader for headings and Public Sans for everything else. Buttons are ink, not mint; mint stays on the boards. Pictures are `::pic name | description` after a paragraph, drawn as `art/name.svg` with only `--pa` (your team), `--pw` (opponents), `--pr` (pressing), `--pb` and `--ps`.
- `template.html` is the single page template; `tools/build_pages.mjs` bakes one static page per route from it.
- `css/site.css` holds all styles. Keep the brace count balanced: a broken rule silently disables everything after it.
- `data/site.json` (managers, phases, moves), `data/articles.json` (the article source, built from `content/`), `data/concepts.json` and `data/m/*.json` (split from it), `data/real.json` (real goal moves).

## Standing rules

- Never put player names on the pitch or in pitch captions. Names are fine in body text.
- No club crests, kits, player photos or broadcast footage.
- StatsBomb open data and Last Row tracking data are used with credit; keep the credits in the footer and on How it works.
- The green theme is final: pitch greens, a mint pen inside the pitch screen, no yellow highlights. The Barlow font is final.
- The look is calm and hand-drawn, like a coach's chalkboard: little clutter, nothing that looks generic or machine-made.
- Show every change to the owner for confirmation before anything is pushed to `main`.
- Commit as `spectre-5 <spectre-5@users.noreply.github.com>`.
- Course lessons: reading first, then one task and a short check. Every lesson shows what the idea costs and lists sources that were read. No number without a source, season and competition. Feedback explains why in football terms. No typing, timers, grades, streaks or points. It is not a qualification: no UEFA, FA or licence names on it.

## Open questions

- Manager vs Manager: the defence (`vsDefender` in `engine.js`) is the zone block near goal blended with each manager's own press when the ball is deep in the other half. A ground pass is cut out when a defender stands within about a metre of its line (`cutOut` in `engine.js`). Because the attacking moves are drawn in advance and do not react, whether a defender lands in a lane is partly coincidence, and the cut-out rate does not follow how hard each team presses. Decide whether to keep cut-outs or turn them into a warning that does not end the move.
- A custom domain later: update `SITE` in `js/util.js` and add the site to Google Search Console.
