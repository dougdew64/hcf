# CLAUDE.md

**Purpose:** how Claude works in this repository, and where things are. **Status:** procedure,
read at the start of every session. **Read when:** always, first.

How Chernobyl Failed (HCF) is an audio account of the Chernobyl accident in twenty-four chapters, built
from public sources, with Modelica models of the night. It's becoming a set of web pages, one per
narration, and the first of a series of accident reports. Doug's decisions, and Claude's, are in
**[DECISIONS.md](DECISIONS.md): read it before changing anything.**

## Every session
1. Read [DECISIONS.md](DECISIONS.md) and the **State** section below.
2. Use `date` for today's date.
3. Commit each piece of work as it lands. The repository is public (github.com/dougdew64/hcf), and a push to `main`
   publishes the site, so push only when Doug asks.

## Craft
- **Verify, never recite.** Every fact in a chapter, a page or a document comes from a source read
  in this session or already cited in the chapter's sources table. Facts given from memory in
  conversation are labeled as such and checked before they're written down; on 2026-12-19 a check
  corrected three of them. Cite by section and page; give quotations exactly.
- **Inference is labeled** in the narration ("the series' own reasoning") and in the sources table.
- **Discussion is not a request to change files.** Doug thinks aloud and brainstorms; analyze, then
  change files when he asks. Ask before consolidating or reorganizing.
- **Doug learns by debating explanations:** engage on substance, concede plainly when he's right,
  push back with specifics when he's partly right, and fold the settled result into the chapter.
  Mechanism, not analogy. Answer first, then the reason.
- **Documents Doug reads are HTML** (self-contained, contents list, light and dark themes, like
  `docs/STUDY.html`); working files can be Markdown.
- **Nothing private in this repository.** It is public: no employers, no career, no personal
  details. Nothing from US Navy or naval reactor knowledge (`docs/STYLE.md`).

## The series
- **Writing rules:** `docs/STYLE.md` (no colons, semicolons, dashes or parentheses; numbers spoken;
  acronyms without periods; no length limit; say who acted; no vague pronouns; engineering precision; title line, recap, one-line pointer).
- **After editing a script:** `python3 tools/check.py chapters/<file>.txt` (hyphenated ordinals
  like twenty-fifth are flagged but acceptable), then add a dated "Revised" note to the chapter's
  sources table, then re-render. If the chapter has a page, run `tools/align.py` and `tools/page.py` too.
- **Before recording or building:** `python3 tools/pronouns.py <script or pages/src/page>`, and check each pronoun's noun.
- **After editing a model a page uses:** `npm run vendor`, `tools/day.py`, `tools/page.py`, `npm test`, `npm run test:browser`.
- **After changing a model, a chapter's sources or a page's sources table:** `python3 tools/manifest.py`, which checks
  `hrw-project.toml` (what HRW shows about each model) against the files.
- **Rendering:** `tools/render.sh chapters/<file>.txt "How Chernobyl Failed. Episode X. Chapter Y. Name"`
  (Alan voice only), then `tools/stale.sh` until it reports all recordings current. Check a doubtful
  word with Piper's `PiperVoice.phonemize` before rendering; respellings go in `~/dev/audio/pronounce.sed`.
- **Sources:** the main one is INSAG-7 (IAEA Safety Series No. 75-INSAG-7, 1992); its text is
  `sources/insag7.txt`. Page numbers: the OCR text has bare footer numbers; text after footer N is
  on page N+1. Figures can be rendered from the PDF with `pdftoppm`. The library list is in
  `sources/README.md`.
- **The models:** `models/Night.mo` (01:23:00 to 01:23:50; six copies of one point-kinetics core
  for the disputed inputs); `models/README.txt` says what it shows and how to open it in HRW
  (`cd ~/dev/rumoca/hrw/gpui && cargo run -- ~/dev/hcf/models/Night.mo`). HRW is in `~/dev/rumoca`,
  branch `hrw-rebase-0.11.1`. HRW reads `hrw-project.toml`, at this repository's root, to know which chapters and
  films use which model; keep it true when a model, chapter or film changes (see that file's header).

## State (2026-12-21)
- **All 25 recordings are current** (the introduction and chapters 1 to 24).
- **Chapter 3 is new (2026-12-21): reactivity**, from the DOE handbook (DOE-HDBK-1019/2-93, modules 3 and 4), GRS-121 1.4.1
  and INSAG-7's design table; its page opens with the day's balance from `models/Day.mo` and shows `Rbmk.Margin`. Every later
  chapter moved up one, as on 2026-12-20 (when episode one gained two chapters and episode two one). Old addresses forward.
- **Episodes one and two are complete as pages (2026-12-21):** the introduction and chapters 1 to 14, each opening with its
  picture, to the standard in [docs/PAGES.md](docs/PAGES.md). Chapter 10 carries Rumoca and the day's model; chapter 12 shows
  `Night.mo`'s six cores (`tools/night.py` writes `pages/data/night.json`).
- **`models/Day.mo`** gives the margin, xenon, steam, fuel and graphite from 01:06 on 25 April to the test,
  from the recorded power. `tools/day.py` runs it, verifies it and does the uncertainty runs. Known weakness:
  it loses margin too fast in the first hours (21 rods at 03:00; the record says just under 26).
- **`models/WayOut.mo`** (2026-12-19) is chapter 23's way out, one-point: no button, let xenon and cooling graphite shut the
  reactor down, then insert rods a group at a time, all the way. `tools/wayout.py` runs and verifies it.
- **`Night.mo` was corrected on 2026-12-20:** heat now reaches the steam through the fuel, and there are six
  delayed-neutron groups. Chapters 12, 13 and 16 use it; `tools/night.py` runs and checks it.
- **The models are built from components (2026-12-20):** `models/Rbmk.mo` is one Modelica package that every model loads
  (tools pass `--source-root`, pages join the two files). Day, Night, NightPowers, Push and WayOut give the same numbers
  as before; WayOut's Drift was rebuilt on the corrected night physics (chapter 23's sources updated). Chapter 10 explains the
  xenon component; chapter 12 explains the night's five parts. Open: the night's steam and Push's steam are worked out
  differently (`Rbmk.Boiling`, `Rbmk.ChannelBoiling`); making them one would change the night's results, Doug's call.
- **The plan (2026-12-21): four ways in** (film, account, model, simulation), each correct on its own. Next come the vocabulary,
  then the films pass, then all of chapter 3, then the other chapters, then a preface: [docs/pages/four-ways-in.md](docs/pages/four-ways-in.md).
  The theme and how the films carry it (the conditions that "would never occur") are in the same file.
  Steps 1 and 2 done (2026-12-21): every film now carries the conditions (`pages/src/conditions.js`); notes in `docs/pages/films-pass.md`. Next, step 3: all of chapter 3.
- **Next pages, when Doug chooses:** episode three. A two-axial-zone model with each rod's water column tracked would
  sharpen chapters 5 and 12 and make chapter 23's question computable. Page design notes go in `docs/pages/`.
- **The study ideas are in `docs/STUDY.html`:** learning through the Manhattan Project and Chernobyl,
  *VVUQ in Context*, the narrated accident-report tool (learning first from the US Chemical Safety
  Board's videos), and closing a VVUQ experience gap. Doug will consolidate them soon.
- **Open: the mechanism of the rods' effect on the void coefficient.** No public source states it.
  Chan and Dastur (AECL), "The Physical Basis for the Void Reactivity Effect and Its Dependence on
  Absorber Rod Configuration in the RBMK-1000", Nucl. Sci. Eng. 103(3):283–288 (1989),
  doi:10.13182/NSE89-A23679, is paywalled. If Doug supplies it, write the mechanism into chapter 4,
  cited. Until then the chapters give the effect (GRS-121's 1980 study: a smaller margin shifts all
  reactivity coefficients positive except the fuel temperature coefficient), not the mechanism.

## Where things are
| What | Where |
|---|---|
| Decisions | [DECISIONS.md](DECISIONS.md) |
| Chapter list | [docs/CONTENTS.md](docs/CONTENTS.md) |
| Writing rules | [docs/STYLE.md](docs/STYLE.md) |
| Study ideas | [docs/STUDY.html](docs/STUDY.html) |
| Scripts and sources tables | `chapters/` |
| Recordings (not in git) | `audio/` |
| Web pages (edit `pages/src/`), and their standard | `pages/`, [docs/PAGES.md](docs/PAGES.md) |
| Models | `models/` |
| What HRW knows about the models | [hrw-project.toml](hrw-project.toml), checked by `tools/manifest.py` |
| Tools | `tools/` |
| Reference library (not in git) | `sources/` |
