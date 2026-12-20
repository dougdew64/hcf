# Episode 2, explanation after chapter 7 (The rods and the margin): sources

**INSAG-7**: IAEA Safety Series No. 75-INSAG-7 (1992), `sources/insag7.txt`; page numbers are the report's printed page numbers. **Annex I**: the SCSSINP commission report reprinted in INSAG-7. **Annex II**: the Abagyan working group report reprinted in INSAG-7. **INSAG-1**: IAEA Safety Series No. 75-INSAG-1 (1986), downloaded 2026-12-17 from INIS, https://inis.iaea.org/records/8e700-gms57 (file 53074791.pdf). **NEA 2002**: OECD Nuclear Energy Agency, *Chernobyl: Assessment of Radiological and Health Impacts* (2002), Chapter I, https://oecd-nea.org/jcms/pl_28271 (read 2026-12-17 through a fetch tool that returned short quotations; the full PDF was blocked to direct download). **GRS-121**, **GRS-S-40**: the German reactor safety organization's reports of 1996 and 1987. **NUREG-1250**, **NUREG-1251**: US Nuclear Regulatory Commission, 1987 and 1989. **DOE/NE-0076**: US Department of Energy, 1986. All are listed in `sources/README.md`.

Split from chapter 6 on 2026-12-20. The claims moved with their text, so the dates and the claim numbers below are chapter 6's.

| # | Claim | Source |
|---|---|---|
| 17 | 01:06 on 25 April: power reduction begins; ORM 31 manual control rods | Annex I, Table I-I, p. 53 |
| 21 | 07:10: ORM 13.2 rods | Annex I, Table I-I, p. 53 |
| 22 | At ORM of 15 rods the reactor should be shut down immediately | Annex I, 1-4.8, p. 79; 1-4.7.1, p. 71 |

## Revised 2026-12-19

The chapter now explains why the margin fell and recovered, and what "setting the stage" means for the rods. A sentence that repeated the one before it (on the emergency cooling) was removed. Claim 32 is replaced by 38.

The old text said the delay left a reactor "whose neutron absorbers were still moving". The margin record says otherwise: it was recovering through the delay.

| # | Claim | Source |
|---|---|---|
| 36 | Xenon as the cause of the 07:10 margin | GRS-121, p. 40 ("because of instationary xenon poisoning") and Appendix, p. 161 |
| 37 | At steady power, reactivity lost must be given back by withdrawing rods | GRS-121, "Operational Reactivity Margin" (rods withdrawn "upon changes of the load, e.g. for compensating xenon poisoning") |
| 38 | Iodine-135 decays into xenon-135; about 95% of xenon comes that way; after a power cut xenon rises, then falls | DOE-HDBK-1019/2-93, module 3, pp. 35-36, 40-41 |
| 39 | Steam adds reactivity; hot graphite adds it; cooler fuel gives it back | Annex II, Table II-I, p. 105: void +2.0e-4 per %, graphite +6e-5 per degree, fuel -1.2e-5 per degree |
| 40 | Three causes, not one; xenon peaked in the morning and decayed through the delay | **The series' own calculation**, `models/Day.mo`, checked by `tools/day.py`; labeled so in the narration |
| 41 | ORM 16.8 rods at 15:20; 26 at 23:10 | Annex I, Table I-I, p. 53 |
| 42 | ORM restored almost to its initial value by 22:00 | Annex II, II-2.5.1, p. 116; Fig. II-4, p. 117 |
| 43 | In the second reduction xenon rose, steam almost vanished, graphite cooled | Annex I, 1-4.6.1, pp. 63-64 (xenon); INSAG-1 Table I ("Calculated core average void is now zero", 01:19:30); NUREG-1250 section 5 (steam collapse); DOE/NE-0076, p. 3-2 ("cooling of the reactor core"). That the graphite was what cooled is **the series' own reasoning**. |
| 44 | ORM 6 to 8 rods at 01:22:30 | Annex II, Table II-III, p. 113; Annex I, p. 65 (8 rods) |
| 45 | 30 rods is about 100 rods each lowered to 1.4 m; the scram at 30, 15 and 7 rods | Annex I, 1-3.3, p. 39 |
| 46 | Water column under the displacer of a withdrawn rod | INSAG-7, 2.2, p. 4 |
| 47 | The designers "did not inform the operating personnel" of the danger of a low ORM | Annex I, 1-4.8, p. 81 |

## Revised 2026-12-19, second time

| # | Claim | Source |
|---|---|---|
| 50 | The operators put rods back through the delay | Follows from the logged margins (claim 41), since the margin counts the rods' worth in the core |
| 51 | Xenon still building at the test, and many hours from decaying | DOE-HDBK-1019/2-93, module 3, p. 38 (the peak comes about 10 to 11 hours after a shutdown); the series' own calculation agrees |

## Revised 2026-12-19, third time

| # | Claim | Source |
|---|---|---|
| 55 | In the calculation the fuel gave back about a quarter of what the other three took | **The series' own calculation**, `tools/day.py`: +8 against -30 rods' worth by 07:10 |
| 57 | Positions of absorber, displacer and water; graphite absorbs less than water; the rise at the bottom of the core | INSAG-7, 2.2, p. 4 and Fig. 1; chapter 4's sources |

## Restored 2026-12-19

| Claim | Source |
|---|---|
| Neutrons, and then decay, remove xenon; at half power neutrons still remove more | DOE-HDBK-1019/2-93, module 3, pp. 36, 40-41, for the two removal terms; **the series' own calculation** for the ratio: burnup over decay about 3.7 at full power, 1.7 at 1500 MW, 0.2 at 200 MW (`models/Day.mo`) |
| The delay let the reactor burn away the extra xenon | The same calculation; INSAG-1, Table I, says the hold reduced xenon's buildup at test power |

## Added 2026-12-19: the water below the displacers, and the excursion

| Claim | Source |
|---|---|
| Every rod's position at 01:22:30; 164 of 211 marked zero | Annex II, Fig. II-6, p. 119 (transcribed by eye; the count of entries, 211, checks) |
| Displacer 4.5 m, core 7 m, 1.25 m of water at either end | INSAG-7, 2.2, p. 4; Fig. 1(a), p. 5 |
| Rods move at 0.4 m/s, so 1.25 m takes about three seconds | Annex II, II-1, p. 103; arithmetic |
| "Well over one hundred channels": 164 rods at zero, less at most 24 that enter from below and 12 without displacers, leaves at least 128 | The figure above; INSAG-7, 2.2, p. 4 |

## Added 2026-12-19: how the power was lowered

| Claim | Source |
|---|---|
| The operators lower the regulators' target; the regulators insert rods | Annex I, 1-4.7.1, p. 71, quoting section 12 of the Operating Procedures ("using the set point adjusters of the automatic regulators"); Annex II, II-1, p. 103 (the control system "automatically maintains the preset power level"); NUREG-1250, section 2.4 (the automatic regulating rods hold the power) |
| Less than a tenth of one rod's worth | **The series' own calculation:** a steady fall with period T needs about beta / (lambda T) of negative reactivity. With beta 0.0048 and a mean lambda of 0.08 per second (DOE-HDBK-1019/2-93, module 4), and one rod 0.050%: 0.009 rod for the whole first reduction, 0.03 for the second, 0.04 for a 10% step in five minutes. The fall at 00:28 is excluded. |

## Revised 2026-12-20: why the procedures required a shutdown at fifteen rods

Added because the chapter stated the rule and gave no reason for it.

| Claim | Source |
|---|---|
| The procedures treated the margin as a way of controlling the power distribution, and not as an indicator of whether the emergency protection could do its job | Annex I, 1-4.8, pp. 80-81 ("unambiguously treat the ORM as a way of controlling the power density field") |
| Core 7 m high, 11.8 m across; controlled "almost as if there were several independent reactors within the core volume" | INSAG-7, 2.6, p. 6 |
| The tendency to xenon instability in a large, loosely coupled core, as the reason operators knew for the margin | INSAG-7, 4.2, p. 14 |
| The personnel had not been told that the margin determined whether the emergency protection worked | Annex I, 1-4.8, pp. 81-82 |
| Why too few rods should mean a shutdown: both corrections need rods that can be withdrawn, and without them a region's fuel could overheat at a normal total power | **Conjecture, the series' own reasoning. Not documented** in any source read. The narration says so. |
| Why the limit was fifteen and not another number | **Not found** in any source read. The narration says so. |
| Rods as brakes: the margin counts the brakes already applied, which can still be released | **The series' own analogy**, labeled as one in the narration. That the margin is the reactivity that would arise if all the rods were withdrawn: INSAG-7, 2.5, p. 6 |

## Revised 2026-12-20: which rods, not how many

Doug pointed out that a fully withdrawn rod adds reactivity near its own channel at any margin, and that the rules limited only the total. The chapter had said the margin "decided" whether the shutdown worked; that was too strong.

| Claim | Source |
|---|---|
| "local introduction of positive reactivity in the lower part of the core"; "could cause the formation of a local critical mass" at "a particular core composition and power density field profile" | Annex I, 1-3.8, p. 43 |
| A rod at 1.4 m has no water left below its displacer | Geometry: INSAG-7, 2.2, p. 4 (1.25 m) |
| A partly inserted rod can offset some of what a withdrawn neighbor adds | **The series' own reasoning** |
| A margin of 30 as about 100 rods at 1.4 m; the results at 30, 15 and 7 | Annex I, 1-3.3, p. 39 |
| The margin is counted in "equivalent fully inserted RCPS rods" | Annex II, p. 105 |
| 30 rods fully in and 181 fully withdrawn | **The series' own example**, from that definition; the shutdown is not calculated |
| The staff apparently believed 15 rods was enough "no matter what the actual rod configuration was"; "This is far from true"; "No policy for proper rod positioning seemed to have applied during the test" | INSAG-7, 4.2, pp. 14-15 |
| The margin's definition "is inappropriate for complete assurance that the control rod configuration secures fully adequate reactor protection" | INSAG-7, section 5, p. 17 |
| A low margin makes a bad arrangement almost certain; a high margin doesn't guarantee a good one | **The series' own reasoning** |
| A low margin makes the void coefficient more positive | INSAG-7, 4.2, p. 14; Annex I, p. 48 |
| Full withdrawal "is not prohibited in other reactors", and "was unacceptable for the RBMK reactor, owing to the design of the manual control rods" | Annex I, 1-4.7.1, p. 72 |
| No limit in force other than the total | Not stated outright by a source. Supported by INSAG-7, pp. 14-15 (no policy; restrictions "never imposed") and by the procedures as quoted in Annex I, 1-4.8, pp. 79-80. The procedures themselves have not been read, so the narration says "in the sources we have read" |
| At most 150 rods fully withdrawn, the rest at least 0.5 m in; the commission's objection; a margin of 3 to 5 would have been possible | Annex I, 1-3.8, p. 44; also 1-4.8, p. 81 |
| 164 rods at zero at 01:22:30 | Annex II, Fig. II-6, p. 119 |
| Afterward: minimum margin 30, and all rods but the shortened ones at least 1.2 m in | Annex I, 1-3.12, p. 49 |
