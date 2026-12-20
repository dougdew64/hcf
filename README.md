# How Chernobyl Failed

**[▶ Open the site](https://dougdew64.github.io/hcf/)**: chapter 6, *The test*, and two explanations, *The rods and the margin* and
*Why low power was dangerous*. Read them or listen to them, watch the control rods move, then change the inputs and run the
day again in your browser. Nothing to install.

An account of the Chernobyl accident of 26 April 1986: how the RBMK reactor was designed, what
happened that night, how the investigations explained it, and what it teaches about how
controlled systems fail. Every fact comes from a public source and is cited; where the sources
disagree, or where the account reasons beyond them, it says so.

It exists for its author's own education. It is public so it can be seen, not as a product.

## What's here

| Folder | What it holds |
|---|---|
| `chapters/` | The twenty narration scripts, the introduction and two explanations, each with its sources table (`*-sources.md`) |
| `audio/` | The recordings, one per script (not in the repository; rebuilt with `tools/render.sh`) |
| `models/` | Modelica models of the night, with what they show (`models/README.txt`) |
| `pages/` | Web pages, one per chapter: the narration's prose with its figures (chapter 6 and two explanations so far) |
| `docs/` | The contents (`CONTENTS.md`), the writing rules (`STYLE.md`), the page standard (`PAGES.md`), and the study ideas (`STUDY.html`) |
| `tools/` | Checking scripts, rendering recordings, building pages and the site |
| `sources/` | The local reference library (not in the repository; see `sources/README.md`) |
| `DECISIONS.md`, `CLAUDE.md` | The settled decisions, and how Claude works here |

## What comes next

A web page for each narration, chapter 6 first: the narration's prose, with the images, diagrams and Modelica
simulations it needs. About six chapters need simulations (the void coefficient, the control rods,
xenon, the last hour, the last minute, and whether a safe way out existed); others need diagrams;
the rest are prose, timelines and sources.

**Images:** only ones the repository may hold. US government works are generally in the public
domain; IAEA figures, including INSAG-7's, are copyrighted, so those diagrams are redrawn. Each
page's sources table records every image's origin and license.

## Working on it

Every push to `main` runs `.github/workflows/pages.yml`, which tests the pages and publishes them to GitHub Pages. If a
test fails, nothing is published.

The pages open straight from `pages/`. Their live figures need the simulator, made once with
`npm install && npm run vendor`; `docs/PAGES.md` says how a page is built and tested.

```sh
python3 tools/check.py chapters/ep1-ch03-void-coefficient.txt    # writing rules a voice can trip on
tools/render.sh chapters/ep1-ch03-void-coefficient.txt \
  "How Chernobyl Failed. Episode one. Chapter three. The void coefficient"
tools/stale.sh                                                   # recordings older than their scripts
```

Rendering uses Piper with the en_GB-alan-medium voice, set up in `~/dev/audio`.
