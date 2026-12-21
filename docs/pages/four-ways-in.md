# Four ways in, and the plan that follows from them

**Purpose:** the series' structure as four ways into the story, and the order of the work that follows from it.
**Status:** agreed 2026-12-21 (Doug and Claude); not yet started. Before step 1, Doug wants to discuss the story's
central theme further.
**Read when:** resuming work on the films, on chapter 3, or on a preface for the series.

## The four ways in (agreed 2026-12-21)
They differ in kind, not only in depth, so "levels" is the wrong word. "Ways in" for now.
- **The film**, at the top of each page. What happened, in order: the sequence and the causation in time.
  A reader who stops here must still come away with a correct story.
- **The account**: prose, diagrams and plots under the film. Why, and how we know: mechanisms,
  evidence, sources by page, what is disputed and what is inferred. The only way in that carries the evidence.
- **The model**: the Modelica that drives some films. The claims made exact: which effects are in and which are out,
  and every constant. Its precision isn't truth (`Day.mo` loses margin too fast in the first hours).
- **The simulation**: compiling and running the models in HRW. "What if": change an input and see whether the
  explanation holds together. A limited form already runs in the page (`pages/src/live.js`, chapters 3 and 10).

Refinements:
- Not every film is driven by a model. Model output appears on chapters 3, 9, 10 and 13 (`Day.mo`),
  7 (Push) and 12 (Night). The rest are drawn from the record and the prose. Not every chapter needs all four ways in;
  where a model drives the film, the page should say so.
- The account is the evidence and the model is the precision; neither contains the other.
- **Each way in must be correct on its own.** A reader who watches only the films must understand something
  about the disaster.
- Each should point to the next: from the film to the paragraph that explains it, then to the model component,
  then to how to run it.
- This may be the structure of the narrated accident-report tool (`docs/STUDY.html`), not only of this series.

## The plan (agreed 2026-12-21), in order
1. **Settle the vocabulary first.** Make one short list of the terms the films use (reactivity, margin, beta,
   void coefficient, feedback, and so on), each with the meaning the series commits to, checked against the sources.
   Most are defined in chapter 3. Doing this first keeps the films pass from being redone.
2. **The films pass.** Extract every film's captions in order into one document. Read it as a films-only
   reader would, and list the gaps, the terms used before they're explained, contradictions between chapters and
   jumps in time. Discuss the list, then improve the films so that together they tell the accident story. Change the
   account and the model to match wherever a film changes.
3. **All of chapter 3**: the film, the account, `Rbmk.Margin` and the simulation, so that all four say the same
   thing about what reactivity measures and predicts.
4. **The other chapters**, using chapter 3 as the framework.
5. **A preface** naming the four ways in: what each gives, what it can't, and which chapters offer which. Write it
   after the films pass, when the structure has settled.

## Open
- **Scope of the films pass.** Films exist for the introduction and chapters 1 to 14 only (to the first hours).
  Claude's recommendation: first make those fourteen tell a complete story as far as they go, with the last pointing on;
  add films for chapters 15 to 24 after the framework is settled. Doug's call.
- **The central theme of the story:** to be discussed before step 1 (Doug, 2026-12-21).
- **The name** "ways in" is provisional.
