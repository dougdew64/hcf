# CLAUDE.md

**Purpose:** how Claude works in this repository, and where things are. **Status:** procedure,
read at the start of every session. **Read when:** always, first.

How Chernobyl Failed (HCF) is an audio account of the Chernobyl accident in twenty chapters, built
from public sources, with Modelica models of the night. It's becoming a set of web pages, one per
narration, and the first of a series of accident reports. Doug's decisions, and Claude's, are in
**[DECISIONS.md](DECISIONS.md): read it before changing anything.**

## Every session
1. Read [DECISIONS.md](DECISIONS.md) and the **State** section below.
2. Use `date` for today's date.
3. Commit each piece of work as it lands. No remote yet: don't create one unless Doug asks.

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
- **Nothing private in this repository.** It may become public: no employers, no career, no personal
  details. Nothing from US Navy or naval reactor knowledge (`docs/STYLE.md`).

## The series
- **Writing rules:** `docs/STYLE.md` (no colons, semicolons, dashes or parentheses; numbers spoken;
  acronyms without periods; 1,500 to 1,800 words; title line, recap, one-line pointer).
- **After editing a script:** `python3 tools/check.py chapters/<file>.txt` (hyphenated ordinals
  like twenty-fifth are flagged but acceptable), then add a dated "Revised" note to the chapter's
  sources table, then re-render.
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
  branch `hrw-rebase-0.11.0`; Doug edits it in parallel, so don't build or change it without asking.

## State (2026-12-19)
- **All 21 recordings are current** (the introduction and chapters 1 to 20).
- **Next, when Doug chooses:** the first narration web pages. Suggested start: one diagram chapter
  and one simulation chapter. Chapter 9 (the last minute) has its model already; chapter 4 (the
  positive scram) is the strongest demonstration but needs a two-axial-zone model with each rod's
  water column tracked, which would also make chapter 19's question computable.
- **Open thread: xenon in chapters 6 and 7, and chapter 6's page** ([docs/pages/ep2-ch06-xenon.md](docs/pages/ep2-ch06-xenon.md)).
  INSAG-7 Fig. II-4 shows the margin recovering during the hold, not falling; a proposed `models/Day.mo`
  would drive the iodine-xenon equations with the day's power history and validate against Fig. II-4.
  Page design notes for other chapters go in `docs/pages/` too.
- **The study ideas are in `docs/STUDY.html`:** learning through the Manhattan Project and Chernobyl,
  *VVUQ in Context*, the narrated accident-report tool (learning first from the US Chemical Safety
  Board's videos), and closing a VVUQ experience gap. Doug will consolidate them soon.
- **Open: the mechanism of the rods' effect on the void coefficient.** No public source states it.
  Chan and Dastur (AECL), "The Physical Basis for the Void Reactivity Effect and Its Dependence on
  Absorber Rod Configuration in the RBMK-1000", Nucl. Sci. Eng. 103(3):283–288 (1989),
  doi:10.13182/NSE89-A23679, is paywalled. If Doug supplies it, write the mechanism into chapter 3,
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
| Models | `models/` |
| Tools | `tools/` |
| Reference library (not in git) | `sources/` |
