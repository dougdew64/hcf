# Chapter 6's page: the xenon transient and the rods

**Purpose:** the thread on how chapters 6 and 7 treat xenon, and what chapter 6's web page should add.
**Status:** acted on 2026-12-19: the model, the narration changes and the first page exist. Kept for the reasoning
and for chapter 7's page. Sections below "What was found" are as first written.
**Renumbered 2026-12-20:** chapters 6 and 7 here are now 8 and 9; xenon's explanation is chapter 5, and the day's model is on chapter 9's page.
**Read when:** resuming this thread, or designing the chapter 6 or 7 page.

## What was found (2026-12-19)
- **A logged reading these notes missed: 16.8 rods at 15:20** (Annex I, Table I-I, p. 53). The log itself shows the
  recovery during the hold.
- **Xenon alone doesn't explain the margin.** Steam, fuel and graphite temperature matter as much, with
  published coefficients (INSAG-7 Table II-I). At night xenon cost about 4 rods, steam 8, graphite 12; fuel gave
  back 6 (the series' own calculation).
- **The hold helped, for xenon:** about 9 rods (7 to 12). INSAG-1 Table I says the same in direction.
- **A rod's worth:** 10.5% over 211 rods, 0.050% (Table II-I, p. 105). **Margin as a picture:** 30 rods is about 100
  rods at 1.4 m (Annex I, p. 39).
- **Still open:** the RBMK's flux (estimated from power and fuel); why the model loses margin too fast before 04:00;
  whether INSAG-7's Fig. II-4 clock is offset (its power falls about half an hour after the record's).

- **Correction: the rods' positions on the night ARE known.** INSAG-7 Annex II, Fig. II-6 (p. 119), prints the
  insertion of all 211 rods at 01:22:30: 164 at zero, 47 inserted, the deepest 260 cm. Transcribed in
  `pages/src/scram.js`. Positions earlier in the day are still unknown.
- **How the power was lowered:** the operators lowered the target of the automatic regulators, which inserted rods
  (INSAG-7, p. 71). At the recorded rates that takes under 0.05 of one rod's worth, so the large rod movements of the
  day were all compensation for lost reactivity (the series' own calculation).
- **The shutdown's physics is published too:** the flux by height at 0, 4, 6 and 7 s (Fig. II-9, p. 122), where one
  rod adds and removes reactivity (Fig. II-10, p. 123), and reactivity and power against time (Fig. II-11, p. 124).
  Chapter 9's page should use them with `models/Night.mo`.

## Doug's observation (2026-12-19)

After listening to chapter 6: it doesn't adequately describe the xenon buildup after the power
reduction, and "definitely does not adequately describe the xenon buildup during the hold" after the
grid controller's 14:00 request. Is it covered in chapter 7? And this is exactly what a page should
carry: pause the narration and read an explanation of the xenon transient and the rod withdrawals that
compensated for it, with Modelica plots and diagrams. That would give real meaning to chapter 6's
closing "setting the stage".

## What the chapters say now

- **Chapter 6** gives the margin's numbers but not their cause: 31 rods at 01:06 on 25 April; half
  power (1,600 MW) by 03:47; 13.2 rods at 07:10, below the 15-rod limit; the commission's finding that
  the margin was at or below 15 from about 07:00 to about 13:30. Xenon gets one paragraph near the end
  ("Its fission products have shifted ... xenon ... changes over hours after any change in power").
- **Chapter 7** opens with xenon: the one-sentence reminder (the DOE handbook: after a shutdown xenon
  peaks at about 10 to 11 hours; after a cut from full to half power it keeps rising for roughly 7 to 8
  hours), then three paragraphs on the day: the 13.2 rods at 07:10, INSAG-7's calculation that the
  margin fell because of the 50% reduction and had recovered almost to its starting value by 22:00, and
  GRS-121's attribution to xenon. Then the 00:28 fall to about 30 MW, the rods withdrawn to bring the
  power back, and the final core: double-peaked flux, xenon heaviest in the middle, almost every rod at
  the top.

**Assessment:** chapter 7 covers the day in outline only. Missing: the shape and timing of the
transient, why the margin recovered, and how the second, larger buildup after 00:28 differed from the
first. Those are hard to carry by ear, and easy with a plot.

## A correction to the premise: the hold was a recovery, not a buildup

INSAG-7 Annex II, §II-2.5.1 (p. 116), reports a one-dimensional simulation "which took account of
iodine-xenon kinetics and feedback on the temperatures of graphite and fuel and on the coolant
density". Its Fig. II-4 (p. 117) plots the margin through the day. **The margin was rising during the
hold:** it reached its minimum in the morning and climbed steadily through the afternoon and evening,
"restored almost to its initial value" by 22:00. "A further power reduction soon followed, and the ORM
started to fall reaching a value of no more than 6-8 manual control rods prior to the accident."

Read by eye from Figs. II-3 and II-4 (time from 01:06; roughly ±1 rod and ±half an hour):

| Time | Hours from 01:06 | Power (Fig. II-3) | Margin (Fig. II-4) | Logged |
|---|---|---|---|---|
| 01:06, 25 April | 0 | 3,200 MW | about 28 to 29 rods | 31 rods |
| about 03:45 | 2.7 | about 1,600 MW | about 16, after a steep fall | 1,600 MW at 03:47 |
| about 07:00 to 08:00 | 6 to 7 | about 1,500 MW | **minimum, about 14** | 13.2 rods at 07:10 |
| 14:00, the grid request | 13 | about 1,500 MW | about 20, **rising** | |
| about 22:00 | 21 | about 1,650 MW | **about 30, the peak** | |
| 23:10 | 22 | reduction resumes | falling | 26 rods |
| 01:22, 26 April | 24.3 | about 200 MW | **about 7 to 8** | 6 to 8 (INSAG-7) |

So there were **two buildups, not one, and the hold sat between them:**
1. **After the first reduction** (01:06 to about 08:00): xenon rose, rods came out, and the margin fell
   from about 28 to about 14 in six or seven hours.
2. **After the reduction resumed at 23:10, and above all after the fall to about 30 MW at 00:28:**
   xenon rose again, much faster at near-zero power, and the operators withdrew rods to climb back to
   200 MW. The margin fell from about 30 to 6 to 8 in about two hours.

Between them, through the hold, xenon was passing its peak and decaying toward its lower half-power
equilibrium, and the rods could go back in. **That reading is the series' own** (the report gives the
curve and attributes the first fall to the power reduction; GRS-121 p. 40 attributes the 07:10 low to
"instationary xenon poisoning"; neither explains the recovery). A common telling of the accident says
that xenon built up during the long delay; INSAG-7's calculation doesn't support that.

The hold mattered in other ways, as chapter 6 says: the emergency core cooling system was disconnected
for about eleven hours, and the test moved to the night. Whether the hold made the night's xenon worse
or better is an open question below.

**Fig. II-5** (p. 118) shows the axial flux shape at 00:00, 07:00, 22:00 and 24:30 (before the
accident). By 24:30 the shape is double-peaked with a large upper maximum: xenon heaviest in the
middle, as chapter 7 says.

## What chapter 6's page could carry

Placed at "setting the stage", for pausing the narration:

- **An explanation:** why xenon rises after a power cut (iodine made at the old power keeps decaying
  into xenon, while fewer neutrons burn it away), why it peaks and then falls to a new equilibrium, why
  the operator answers by withdrawing rods, and why that spends the margin. Then the two buildups and
  the recovery between them.
- **Plots:**
  1. Power, 01:06 on 25 April to 01:23 on 26 April (the record, from Fig. II-3 and the chronology).
  2. Iodine-135 and xenon-135, and xenon's negative reactivity, from a model driven by that power history.
  3. The margin: the model's implied rod withdrawal against Fig. II-4's curve and the logged values
     (31, 13.2, 26, 6 to 8). This is the validation plot.
  4. The axial flux shapes of Fig. II-5, redrawn (IAEA figures are copyrighted; the data can be redrawn).
- **Diagrams:** the core in elevation at a few moments (01:06, 07:10, 22:00, 01:22), rods drawn by
  how far in they are. No per-rod positions are known before 01:22, so these are schematic and say so.
- Chapter 7's page shares the model and plots, and zooms into 23:10 to 01:23. **The point to show
  there** (discussed 2026-12-19): the first reduction was full to half, and its xenon had all morning to
  rise, peak and begin decaying before the hold. The second was nearly a shutdown (about 30 MW at
  00:28), so its peak would have come many hours later (the DOE handbook: about 10 to 11 hours after a
  shutdown); the accident came less than an hour after the fall, while xenon was still in the early,
  steep part of its rise. A plot: the xenon the operators were fighting, with its continuation had the
  reactor been shut down at 00:28 (the series' own model, labeled).

## The model (proposed): `models/Day.mo`

An account, like `Night.mo`: the iodine-xenon equations driven by the recorded power history, from
01:06 on 25 April to 01:23 on 26 April.

- **Inputs to source:** the power steps (INSAG-7 Annex I chronology, Fig. II-3); iodine and xenon yields
  and half-lives and xenon's absorption cross-section (the DOE handbook); the RBMK's thermal flux at full
  power, and a conversion from xenon reactivity to rods' worth (not yet found).
- **VVUQ, honestly:** if the conversion to rods has to be fitted, fit it on the first buildup only
  (01:06 to 08:00), then test it on the recovery and the night's fall, which it wasn't fitted to. State
  what the model leaves out (the 1-D report also included temperature and coolant feedback, and
  burnup) and the uncertainty in each input.
- It answers the open question below directly.

## Open questions

- Did the hold make the night worse or better, for xenon? Compare `Day.mo` with the hold against a
  counterfactual run that resumes the reduction at 14:00. (The series' own analysis, labeled as such.)
- Does any source give a rod's worth in reactivity, to convert xenon's reactivity into rods?
- Should chapter 7's narration add a sentence that the margin was recovering during the hold? Doug
  to decide after seeing the plots.
- Chapter 7 quotes the DOE handbook's 7 to 8 hours of rising xenon after a full-to-half cut, but
  Fig. II-4's minimum came about 3 to 4 hours after half power was reached. The handbook's figure is for
  a generic reactor; the model should show whether the difference matters.

## Sources

- INSAG-7, Annex II, §II-2.5.1, p. 116; Figs. II-3 and II-4, p. 117; Fig. II-5, p. 118 (PDF pages 127
  and 128). Read 2026-12-19 in `sources/insag7.pdf`.
- Chapter 6 and 7 sources tables, for the logged values: Annex I Table I-I p. 53 (13.2 rods at 07:10);
  GRS-121 p. 40; DOE-HDBK-1019/2-93 pp. 38 to 40.
