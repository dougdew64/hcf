# Chapter pages: the standard

**Purpose:** what every chapter's web page has, and how one is built. **Status:** live; the pages of chapters 5, 6, 8, 9 and 12
set the standard, so change this file when an iteration changes the standard.
**Read when:** building or revising a page.

## What a page has
1. **First, a picture worth a thousand words: the page's argument in one picture** (Doug, 2026-12-20), before any text but the
   title. The summary follows the picture. Test a candidate by naming the page's argument in a sentence: the picture must
   show that sentence. Episode two may open with episode one's graphics again, set in the night's timeline: chapter 9's
   film is chapter 5's on the day, and chapter 12's goes on past the button. The repeat is the reminder (Doug, 2026-12-20).
2. **The narration's prose, word for word,** taken from the script by the builder. Never typed into a page.
3. **The recording,** with the spoken sentence marked, a click on any sentence to play from it, and a
   stop at each figure, so the listener can read the explanation and go on.
4. **Figures where the narration needs them.** Each explains the mechanism, in a title that states the
   finding. An explorable one only where moving it teaches something.
   **Motion where the subject moves** (`film()` in `pages/src/scram.js`): it plays once when first seen, holds at each new
   segment of its text for as long as the text takes to read (Doug, 2026-12-20; `stops` and `read` in `film()`), can be paused
   and scrubbed, stops out of sight, and stands still for a reader who prefers reduced motion. Say on the page which
   parts are recorded, which calculated, and which only illustrate. Show the effect as well as the cause: every
   gauge beside a film must follow what the film does (Doug, 2026-12-19).
5. **The model itself, to run** where there is one: sliders in the figures that ask a "what if", and a section
   with every input. A changed run is drawn over the recorded one, with a sentence saying what changed.
6. **"Can you trust the calculation?"** wherever there's a model: where it agrees with the record, where it
   doesn't, how it was verified, how uncertain it is, what it leaves out, what to use it for.
7. **Sources:** every claim (from the chapter's sources table) and every figure, with each image's origin.
   Link every document, and every cited page to that page. The builder does it from `pages/data/documents.json`: add a
   new document there with its public address and the difference between its printed and PDF page numbers.

## Rules
- A page's own words follow `docs/STYLE.md` too: say who acted, no vague pronouns, engineering precision, and
  mechanism rather than analogy. (Digits, symbols and punctuation are free on a page: those limits are for the voice.)
- Results of our own models are labeled "the series' own calculation" beside the result.
- State a result only as strongly as the uncertainty runs allow. A difference is often firm when the level isn't.
- The record is red, our model is ink, and a cause keeps its color on every page (`pages/src/hcf.css`:
  xenon violet, steam blue, graphite green, fuel orange).
- A slider's range, default and description come from the `.mo` file: a parameter with a `min` and a `max` can be
  changed. Plots redraw while a slider moves; the recorded result shows before the compiler has loaded.
- Opens from disk: no server, no framework, no network. Light and dark, phone and desktop. A table behind every plot.
- IAEA figures are never copied; values read from them by eye say so.

## Building one
```sh
tools/render.sh chapters/<name>.txt "<title>"     # the recording
python3 tools/align.py chapters/<name>.txt        # sentence times -> pages/data/<name>.times.json
python3 tools/day.py                              # the day model -> pages/data/day.json (chapter 9)
python3 tools/night.py                            # runs and checks models/Night.mo -> pages/data/night.json (chapter 11)
python3 tools/lowpower.py                         # the low-power results -> pages/data/lowpower.json (chapters 6 and 12)
python3 tools/push.py                             # the same push at two powers -> pages/data/push.json (chapter 6)
python3 tools/page.py <name>                      # pages/src/<name>.html -> pages/<name>.html
npm install && npm run vendor                     # Rumoca for the page, and the model's parameters
npm test                                          # the page's simulator against tools/day.py's solver
npm run test:browser                              # the page in Firefox and Chromium, opened from disk
```
Run `npm run vendor` again after changing a model; `tools/page.py` stops if it's stale.

**How a live figure works:** `pages/src/live.js`. `simulator(source, model)` adds `pages/vendor/rumoca.js` when a live
figure comes near, and starts a worker that compiles the model. `run(channel, changes, end, done)` sends a request; on
each channel only the newest one waits, so dragging never builds a queue. `controls(...)` makes the sliders.

**Shared code** goes in with `<!--code name-->`: `scram.js` (the rods), `day.js` (the day's record), `rodfilm.js` (the day's film, chapters 9 and 12).

After changing `hcf.css` or any shared `.js`, rebuild every page: the site refuses to publish a committed page that
doesn't match its source (2026-12-20).

Edit `pages/src/`, never `pages/*.html`. `tools/page.py` documents the marks a source file uses, and stops if
a figure's paragraph has changed or the recording is older than the script's wording. Open the page from
`pages/`, so that it finds `../audio/`; without the recording, or the simulator, it still works as text and figures.

## Publishing
`.github/workflows/pages.yml` publishes to `https://dougdew64.github.io/hcf/` on every push to `main`, following
robot-risk-lab. It packs Rumoca, checks that each committed page matches its source, runs every test, fetches the
recordings from the `recordings` release, and publishes what `tools/site.sh` assembles. If a step fails, the old site stays.
- **After rendering a chapter that has a page:** `tools/recordings.sh --upload`, then commit `audio/SHA256SUMS` with the page.
- **The picture a shared link shows:** `node tools/preview.mjs <name> <seconds into the opening film>`.
- **An address that moves** keeps a forwarding page in `pages/` (see `pages/ep2-ch06-the-test.html`), so links still work.
- **A new page** needs its own `og:` tags, its picture, a place in `pages/index.html`, and its name in `PAGES` in
  `tests/pages.spec.mjs`. Pages carry no row of links to other chapters (Doug, 2026-12-20); the front page lists them.
