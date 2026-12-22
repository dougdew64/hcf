# Four ways in, and the plan that follows from them

**Purpose:** the series' structure as four ways into the story, and the order of the work that follows from it.
**Status:** agreed 2026-12-21 (Doug and Claude); the theme agreed the same day; work began the same day.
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

## The theme (agreed 2026-12-21)
**The hook:** "The button meant to stop the reactor helped to destroy it" (the introduction). It's the hook, not the whole
theme: it blames only the design.

**The theme:** the design left safety to the operators, through a margin and procedures. But nobody told them what the
margin guarded against, nobody made the 1983 Ignalina warning a rule, and the margin was not in the protection system.
Every party acted as if the dangerous conditions would never occur. INSAG-7 §4.1, p. 13: "Apparently, there was a
widespread view that the conditions under which the positive scram effect would be important would never occur.
However, they did appear in almost every detail in the course of the actions leading to the accident."
It is a sharper, sourced form of chapter 24's theme (four controllers, each acting on a wrong model; "the two models
never met"), and must be reconciled with it, not added beside it.

Facts checked for it (INSAG-7), from Doug's points:
- Three causes together (§6, conclusion 2, p. 23): the physics; the rods' design; "the reactor was brought to a state not
  specified by procedures or investigated by an independent safety body".
- The operators: some "violations" in INSAG-1 "were in fact not violations"; yet "operating rules were violated", and
  "most reprehensibly, unapproved changes in the test procedure were deliberately made on the spot" (conclusion 6, p. 24).
  The margin was "not conveniently available to the operator, nor ... incorporated into the reactor's protection system"
  (§4.2, p. 14).
- Ignalina 1983 was communicated, not acted on: the Chief Design Engineer "promulgated this information to other RBMK
  plants" but made no changes, and the procedural measures "were not adopted" (§4.1, p. 13); restrictions "were never
  imposed and apparently the matter was forgotten" (§4.2, p. 15). Leningrad 1975 is the one that never reached
  Chernobyl's staff (conclusion 3, p. 23).
- The grid: the test was a safety test, of the turbine rundown powering the emergency core cooling feedwater pumps
  (Annex I, §1-4.1, p. 51); the grid enters through the Kiev grid controller's postponement at 14:00 on 25 April. INSAG-7's
  wider phrase: "a regulatory regime that was unable to counter pressures for production" (conclusion 8, p. 25). Whether
  the RBMK's design itself put production before safety is unchecked.

**In the prose:**
1. The introduction states the theme right after the hook, in two or three sentences, then quotes INSAG-7's two sentences.
2. Chapter 13 states it as the night's verdict, with INSAG-7's three causes meeting.
3. Chapter 24 argues it in full; its wording brought into line with the introduction's.
4. Other chapters show it without restating it, a sentence where the chapter is the theme at work: 4 (the margin the
   control room couldn't see), 5 (Ignalina), 6 (the margin limit read as a control limit), 9 to 12 (the conditions arising).

**In the films** (so a films-only viewer is convinced by what is shown, not told):
1. **The conditions that "would never occur", a checklist recurring across films.** Chapter 5's film introduces the list,
   each condition unlit, with INSAG-7's sentence. In episode two's films each lights when it arises, with its time and logged
   value (for example 13.2 rods at 07:10 on 25 April, Annex I's timeline). By chapter 12's film all are lit, then the button.
   The conditions must first be established from the sources (Annex I's commission account, chapter 5's sources), not
   from memory: INSAG-7 names them only as "the conditions".
2. **What the control room saw, beside what the core was doing:** a recurring pair of gauges. The margin was not displayed,
   and INSAG-7 judges it likely the operator did not know its value. The day's model gives the second gauge.
3. **The warning's path**, in chapter 5's film: Ignalina, the designer, the plants as an intention, then stopped: never
   imposed, forgotten. It brings the organizations into the films.
4. Chapter 13's film carries the verdict; chapter 14's points on to the investigation.

## The plan (agreed 2026-12-21), in order
1. **Settle the vocabulary first.** Make one short list of the terms the films use (reactivity, margin, beta,
   void coefficient, feedback, and so on), each with the meaning the series commits to, checked against the sources.
   Most are defined in chapter 3. Doing this first keeps the films pass from being redone.
2. **The films pass**, building the theme's devices above. Extract every film's captions in order into one document. Read it as a films-only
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
- **The name** "ways in" is provisional.
