# Decisions

**Purpose:** the project's settled decisions, each with its reason and date. **Status:** record:
append new decisions; when one changes, mark the old entry superseded in the same commit.
**Read when:** before changing the series, its rules, the repository's layout or its plans.

"Doug" marks Doug's decisions; "Claude" marks decisions Claude made while doing the work, which
Doug can overrule.

## The project

- **The audience is Doug alone** (Doug, 2026-12-19). The project is personal education, like HRW:
  public so it can be seen, never a product. No users to serve, no features for others; don't
  propose productizing it.
- **HCF is one accident report, the first** (Doug, 2026-12-19). The larger idea is a tool that
  generates accident reports combining voice narration, diagrams, video, simulation plots and
  walks; HCF would be one of its reports. See `docs/STUDY.html`, "A possible tool".
- **Extract the tool from reports; don't design it first** (Claude, 2026-12-19). One example can't
  show what's general. Finish HCF as a report with pages, then build a deliberately different
  second report (Columbia or Challenger); the tool is what the two share.
- **A web page for each narration** (Doug, 2026-12-19): the narration's prose, with the images,
  diagrams and Modelica simulations it needs. About six chapters need simulations (3, 4, 7, 8, 9,
  19); others need diagrams (2, 4, 16, 18); the rest are prose, timelines and sources.
- **Chapter 6's page sets the standard for the others** (Doug, 2026-12-19). Iterate on it first; the
  standard is `docs/PAGES.md`.
- **Pages are built from the script, and are self-contained** (Claude, 2026-12-19): `tools/page.py` takes the
  prose from `chapters/`, so page and recording can't drift apart. Model results are computed ahead and
  embedded. *Superseded in part the same day: see the next entry.*
- **A page with a model carries the compiler, so the reader can change it and run it again** (Doug, 2026-12-19),
  as robot-risk-lab does. Rumoca runs in a web worker; the controls are built from the ranges the `.mo` file
  declares. Unlike robot-risk-lab: no framework and no server, so that a page still opens from disk
  (Claude, 2026-12-19). `tools/vendor.mjs` packs the compiler as a script the page adds when it's needed.
- **Rumoca 0.11.1 in the pages, the latest** (Doug, 2026-12-19), from npm. It replaces 0.10.4, which gave the same
  answers and is 4.8 MB smaller to download. HRW's version is separate.
- **Learn from robot-risk-lab's ideas, not its code** (Doug, 2026-12-19). What carries over: Rumoca
  run off the page's main thread (a web worker), uncertain inputs as distributions swept, and a
  credibility statement beside every result (NASA-STD-7009B there). Code is not shared, so
  Rumoca versions needn't match.
- **Brainstorming mode** (Doug, 2026-12-19). The study ideas (`docs/STUDY.html`) and related notes
  will be consolidated soon, when Doug says; until then capture ideas where he asks, and don't
  reorganize them.
- **Weapons history: only the published, declassified record** (Claude, 2026-12-19, recorded in
  `docs/STUDY.html`): the Los Alamos Primer, Rhodes, the Smyth report, the physics of criticality
  and reactors. Nothing on weapon design beyond that; nothing on defense systems.

## The series

- **One voice: Piper's en_GB-alan-medium, only** (Doug, 2026-12-17). It alone said RBMK correctly,
  and its serious tone suits the subject.
- **Every fact from a public source, cited; inference labeled in the narration** (Doug, 2026-12-17).
  The rules are in `docs/STYLE.md`.
- **Models are accounts of what happened** (Doug, 2026-12-17): "I want an account of the Chernobyl
  disaster, not a description of a hypothetical push or of a hypothetically regulated system."
  Every input of `models/Night.mo` is recorded or published, and cited in the file.
- **Nothing in `models/Day.mo` is fitted to the margin** (Claude, 2026-12-19): only the starting 31 rods come
  from the log, so every later reading tests it. Don't tune it to agree better; find what's missing.
- **The night's lost reactivity had three causes, not xenon alone** (Claude, 2026-12-19): NUREG-1250 and
  DOE/NE-0076 add the steam's collapse and the core's cooling. Chapters 6 and 7 say so; the ranking (xenon
  smallest) is the series' own calculation and is labeled.
- **Chapters 6 and 7 must make the mechanism understandable** (Doug, 2026-12-19): displacing the water adds reactivity at
  the bottom of the core, which raises the power there, which boils water there, which adds more reactivity. The
  narration says it and chapter 6's page animates it, from INSAG-7's own calculations (Annex II, Figs. II-6, II-9 to
  II-11); chapter 7's page should do the same.
- **Chernobyl is told as many failures meeting at once, not one cause** (Doug, 2026-12-19): design, operation, and the
  organizations and rules. Chapter 6 says so and shows it by taking one failure away at a time.
- **The accident had two halves, the withdrawn rods and the low power** (Doug, 2026-12-19): chapters 6 and 7 account for
  both. Our model doesn't show that 700 MW would have been safe, and the page must not suggest it
  (`models/NightPowers.mo`, Claude).
- **Titles: "How Chernobyl Failed. Episode X. Chapter Y. Name"** (Doug, 2026-12-18); the
  introduction is "How Chernobyl Failed. Episode one. Introduction". `tools/render.sh` adds the
  voice name to the title tag.
- **No length limit on chapters** (Doug, 2026-12-19). The 1,500 to 1,800 words in `docs/STYLE.md` was never Doug's
  rule. What chapters 1, 6, 7, 8, 9, 12, 14, 15 and 20 lost to it, in this repository and when the series was first
  written, was restored the same day. Edits that a fact-check made were kept.
- **Chapter 19's way out follows Doug's sequence** (Doug, 2026-12-19): no emergency button, let the reactor shut itself down,
  then insert the rods, then press the button. From the calculation (Claude): start down with the regulators' own rods, and
  take each group all the way in, because stopping when the water is out adds the pushes together.
- **Chapter 19, "No safe way out", is over the 1,800-word limit (about 2,000)** (Doug, 2026-12-18;
  *the limit is gone, see above*):
  it carries the most lessons for a safety engineer. The old chapter 19 became chapter 20.
- **"Margin" means only the operational reactivity margin** (Claude, approved by Doug, 2026-12-18).
  Defined in chapter 3 as the negative reactivity all the rods in the core put in, counted in rods'
  worth. The words "hold back" and "reserve" were removed from chapters 3, 6, 11, 16, 19 and 20,
  because they suggest shutdown capacity; INSAG-1's word "reserve" is quoted once in chapter 11 as
  its word. Subcooling is never called a margin ("barely below boiling").
- **Chapter 4 gives the 1.25 m figure** (Doug, 2026-12-18): only the first 1.25 m of a rod's travel
  (about three seconds) adds reactivity, from INSAG-7 Fig. 1 and Annex II Fig. II-13.
- **Prompt criticality is explained in full, not as a reminder** (Doug, 2026-12-20), and so is why the same reactivity is
  more dangerous at low power: chapter 9 and two figures on chapter 6's page. `models/Push.mo` is for the second.
- **Heat reaches the steam through the fuel, in every model of the excursion** (Claude, approved by Doug, 2026-12-20).
  `Night.mo` had let steam follow the power directly. Corrected, it no longer singles out the GRS curve, and chapter 12
  says so: the answer depends on whether the power rose before the button.
- **The margin is a total, not an arrangement** (Doug, 2026-12-20). A fully withdrawn rod adds reactivity near its own
  channel at any margin, and the rules in our sources limited only the total. Say a low margin "strongly affected" the
  shutdown, never that it "decided" whether the shutdown would work. *The rods and the margin*, "Which rods, not how many".

- **A chapter tells the story; a long explanation is its own piece** (Doug, 2026-12-20, after reading chapter 6: "so many
  explanations that it's difficult to remember the narrative of the test"). Chapter 6 was split three ways: the story, up to
  midnight; *The rods and the margin*, after chapter 7; *Why low power was dangerous*, after chapter 9. Nothing was cut.
  The explanations are unnumbered, so chapters keep their numbers and file names (Claude). "Why low power made the danger
  greater" moved from chapter 9 into the second one, and the tests of other explanations moved into chapter 9 (Claude).
- **Every page, chapter or explanation, begins with a picture worth a thousand words: its argument in one picture** (Doug,
  2026-12-20). The thousand words follow it. So Why low power was dangerous opens with the same push at two powers, and the
  film of the rods is only on The rods and the margin.
- **Episode one explains the machine; every page is a chapter** (Doug, 2026-12-20). The explanations described the machine,
  which would be true with no test and no accident, so they moved to episode one as chapters 5 and 6; what was the night's
  became chapter 12 and parts of chapters 8, 9 and 11. Every later chapter moved up. *Supersedes the unnumbered
  explanations above.* Episode two's films repeat episode one's graphics on the night's timeline, as reminders (Doug).
- **The models become components, and each page explains the component it uses** (Doug, 2026-12-20). Plan: split
  `models/Day.mo` into Xenon, Steam, Fuel, Graphite and Margin components joined by connectors, accepted only when every
  result is unchanged (`tools/day.py`, `npm test`, chapter 9's checks); then the page builder shows one component beside
  the paragraph it explains, starting with xenon on chapter 9; then Night, Push and WayOut use the same components. Checked
  the same day (Claude): the browser's Rumoca 0.11.1 compiles components with connectors, gives identical numbers to a
  single-block model, sets a parameter inside a component, and lists those parameters for the sliders.
- **The components are one Modelica package, `models/Rbmk.mo`, that every model loads** (Claude, 2026-12-20). Day, Night,
  NightPowers, Push and WayOut's quiet shutdown were rebuilt on it and give the same numbers, to the last digit printed.
  Two steam components stay, because the night's model and Push.mo work out the steam differently, and making them one
  would change the night's results and the chapters with them: Doug's call if wanted. WayOut's Drift still had the physics
  corrected in Night.mo on 2026-12-20 (steam following the chain reaction, one delayed group); rebuilt on the components,
  the push that sends the power up grew from about 0.001 to 0.002 beta, which chapter 22's narration still covers.
- **Reactivity gets its own chapter, chapter 3** (Doug, 2026-12-21): reading chapter 3, as it then was, Doug saw that reactivity
  was never defined or explained, though every chapter rests on it. The new chapter 3 counts neutrons by generations, defines
  reactivity and its units (percent, beta, rods), says where it comes from and what a coefficient is, shows the balance the rods
  make up, and the feedback loop; its page opens with the day's balance from `models/Day.mo`. Every later chapter moved up one
  (Doug chose that over adding it to chapter 2), old addresses forward, and chapters 1, 2, 4, 6 and 7 now point to it. Chapter
  7 no longer calls one beta "a line that changes everything": the DOE handbook says nothing sudden happens at one beta, only
  that the time scale changes there (Claude). Chapter numbers in the entries above are the numbers of their dates.
- **Reactivity is taught as a measure of the core's condition that predicts what the power will do** (Doug, 2026-12-21). Not
  as "the fractional change in the number of neutrons per generation": that is a mathematical convenience, true only of an
  idealized chain, and it makes reactivity look like an after-the-fact record of what the power did. Chapter 3 reasons from
  the core's physical condition (materials, their temperatures and densities, the rods' positions) to the odds of each
  neutron's end, the multiplication factor and reactivity; keeps parts, their properties and the rods' configuration
  distinct; states the balance against the core with every rod withdrawn; and says throughout that the regulators and the
  operators move the rods. Chapter 3 was rewritten the same day.
- **Run the day yourself is on chapter 9's page** (Claude, 2026-12-20; first on The rods and the margin), because the model
  is the day's xenon and margin.

- **Four ways in: the film, the account, the model, the simulation** (Doug, 2026-12-21). They differ in kind, not only
  in depth. Each must be correct on its own; the films alone must tell the accident story. The work goes in this order:
  the vocabulary, the films pass, all of chapter 3, the other chapters, then a preface. Plan and reasons:
  `docs/pages/four-ways-in.md`.

- **HCF stays its own repository, and HRW reads it in place through `hrw-project.toml`** (Doug, 2026-12-23). HRW, in
  `~/dev/rumoca`, finds the file by walking up from a model's folder and shows the model's chapters, the films and
  figures its runs draw, and the curves that are not the model's. Nothing is decided by name; a copied model loses the
  link on purpose. Each figure's label is its row in the page's sources table, so HRW shows HCF's words, and
  `tools/manifest.py` checks that (Claude). HMS, if it comes, gets a manifest of its own (Doug).

## The repository

- **Moved from `~/dev/audio/hcf` to `~/dev/hcf` and made a git repository** (Doug, 2026-12-19).
  Local only at first; on GitHub the same day (next entry).
- **Published on GitHub, with the page on GitHub Pages** (Doug, 2026-12-19), the way robot-risk-lab is: a workflow
  tests and deploys on every push. The recordings come from a GitHub release, so that git doesn't keep every
  version of a large file (Claude, 2026-12-19). `docs/PAGES.md`, Publishing. Public since 2026-12-19:
  github.com/dougdew64/hcf. No license for now (Doug, 2026-12-19).
- **Recordings stay out of git** (Claude, 2026-12-19): about 350 MB, rebuilt from the scripts with
  `tools/render.sh`.
- **The reference library stays out of git** (Claude, 2026-12-19): mostly copyrighted (IAEA,
  UNSCEAR, GRS). Each document is cited with its URL in the chapters' sources tables, so the
  library can be rebuilt.
- **Piper stays in `~/dev/audio`** (Claude, 2026-12-19): it's shared; `tools/render.sh` calls
  `~/dev/audio/render.sh` and moves the result into `audio/`.
- **Images: only ones the repository may hold** (Claude, 2026-12-19). US government works are
  generally public domain; IAEA figures, INSAG-7's included, are copyrighted and get redrawn. Each
  page's sources table records every image's origin and license.
- **Before going public, rework `docs/STYLE.md`** (Claude, 2026-12-19): it describes the listener
  personally. Public documents describe the project, not its author.
