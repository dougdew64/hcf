# Chapter 23, No safe way out: sources

Renumbered 2026-12-20, when two chapters joined episode one and one joined episode two: chapter numbers in the dated notes below are the numbers of that date. File and claim numbers above them are current.

Renumbered again 2026-12-21, when a chapter on reactivity became chapter 3 and every later chapter moved up one. The title and the claim tables use the current numbers; notes below the tables keep the numbers of their dates.

Written 2026-12-18. Page numbers in INSAG-7 are printed page numbers in `sources/insag7.txt` (a bare number in the OCR text is the footer of the page before it). Annex I is the Soviet commission (SCSSINP, 1991).

- **INSAG-7**: IAEA Safety Series No. 75-INSAG-7 (1992), `sources/insag7.txt`.
- **NUREG-1251**: US NRC, *Implications of the Accident at Chernobyl for Safety Regulation of Commercial Nuclear Power Plants in the United States*, Vol. 1, April 1989, `sources/us/nureg-1251-vol1.txt`.
- **Leveson**: *Engineering a Safer World*, MIT Press 2011, open-access text at https://archive.org/details/oapen-20.500.12657-26043 (read 2026-12-18; quotations checked against the OCR text, pages from its running heads).
- **Ames et al.**: A. D. Ames, S. Coogan, M. Egerstedt, G. Notomista, K. Sreenath, P. Tabuada, "Control Barrier Functions: Theory and Applications", arXiv:1903.11199 (submitted 27 March 2019; venue not stated on the arXiv record), read 2026-12-18.
- **Bansal et al.**: S. Bansal, M. Chen, S. Herbert, C. Tomlin, "Hamilton-Jacobi Reachability: A Brief Overview and Recent Advances", arXiv:1709.07523, "presented in the proceedings of CDC 2017" (arXiv comments), read 2026-12-18.

| # | Claim | Source |
|---|---|---|
| 1 | Margin reminder (partly inserted rods summed, counted in rods' worth) | INSAG-7 §2.5, p. 6; §4.2, p. 14 (as chapter 4) |
| 2 | 01:22:30 record; margin from it computed after the accident; 8 rods or fewer | Annex I chronology; Annex II §II-2.5 (as chapter 11) |
| 3 | Xenon in the middle of the core; inlet about 3 °C below boiling; rods at the top with displacers mid-core | INSAG-7 §2.6, p. 6; Annex I (as chapters 5, 10, 11) |
| 4 | At 15 rods, shut down immediately | Annex II §II-1, pp. 105–106 (Operating Procedures, Units 3 and 4), as chapter 4 |
| 5 | Margin ~30: strong negative; ~15: under one beta negative in 6 s; 7: positive for 8 s | Annex I §I-3.4, p. 39 (research ref. [20]) |
| 6 | "could no longer guarantee the termination of the nuclear reaction" | Annex I §I-4.6.1, p. 64 |
| 7 | "not only did not function, but itself initiated a reactor runaway" (for a number of operating modes) | Annex I §I-3.4, p. 39 |
| 8 | No report analyzes a safe shutdown path from that state; the path is the series' own reasoning and calculation, labeled so in the narration (revised 2026-12-19, below) | Search of INSAG-7, INSAG-1, NUREG-1250/1251, GRS-121 texts for shutdown-path analysis: none found |
| 9 | A rod already partly in has no water column below the displacer; the positive effect comes from rods leaving the top stop | INSAG-7 §2.2, p. 4; §2.6, p. 6 (as chapter 5); the post-accident 1.2 m stop and the 1983 recommendation are the designers' own use of this |
| 10 | 1983: no more than 150 rods fully withdrawn, the rest at least 0.5 m in | Annex I §I-3.8, p. 44 (ref. [22]) |
| 11 | After the accident: all rods except the shortened ones inserted 1.2 m (upper stop readjusted); minimum ORM 15 → 30; extra absorbers (30, later 80); ORM recalculated every 5 min instead of 15 | Annex I §I-3.12, p. 49 |
| 12 | Steam reactivity during the rundown negligible; could be offset by EPS rods up to 1.4 m | Annex I §I-4.6.2, p. 65 |
| 13 | ORM computer about 50 m from the console; 10–15 min cycle | INSAG-7 §2.5, p. 6 |
| 14 | ORM not conveniently available to the operator, not incorporated into the protection system | INSAG-7 §4.2, p. 14 |
| 15 | No alarm or trip on the ORM | Annex I §I-3.3, p. 38 (as chapter 4) |
| 16 | Low-power detectors all at mid height; core divided into upper and lower halves | INSAG-7 Annex I (as chapter 10); INSAG-7 §2.6, p. 6 |
| 17 | Positive scram found at Ignalina 1983, never reached operators in a form that changed practice | INSAG-7 §4.1, p. 13; Annex I §I-3.8 (as chapters 5, 17) |
| 18 | Most of a day at half power, more than nine hours waiting at the grid controller's request; rods withdrawn for xenon; eight pumps per the test program | Chapters 9, 10, 11 and their sources (Annex I §1-4; INSAG-7 §4) |
| 19 | Test attempted since 1982 | Chapter 9 (Annex I) |
| 20 | "Systems will tend to migrate toward states of higher risk. Such migration is predictable and can be prevented by appropriate system design" | Leveson §2.6, p. 52 (New Assumption 6) |
| 21 | Rasmussen: "a systematic migration of organizational behavior to the boundaries of safe behavior under pressure toward cost-effectiveness" | Leveson §2.6, p. 52, citing Rasmussen |
| 22 | "safety can be framed in the context of enforcing invariance of a set, i.e., not leaving a safe set" | Ames et al., §II-B; Definition 1 (forward invariance) |
| 23 | "A state is safe only if some available control can keep the system from leaving the safe set": plain restatement of controlled invariance, the series' explanation | Ames et al. §II-B (framing); series' wording |
| 24 | Backward reachable set: "the set of states ... from which the system can be driven into some set"; used for safety against unsafe states | Bansal et al. §II; §V-B (backward reachable tube for safety) |
| 25 | "an important formal verification method"; main challenge exponential complexity in the number of state variables | Bansal et al., abstract |
| 26 | NRC 1989: accident sequences beginning at low power and under shutdown conditions should be reviewed | NUREG-1251 Vol. 1, summary item (3), p. 4 |
| 27 | No calculations or measurements of the void coefficient below 50% power | Annex I (as chapter 4, item 17 there) |
| 28 | "grounds to think that the reactor designers did not assess the effectiveness of the EPS in the possible operating modes" | Annex I §I-3.4, p. 39 |
| 29 | Numerical display of the margin in the control room after the accident | As chapter 19 (INSAG-7 measures at all RBMKs) |
| 30 | INSAG-1: automatic safety systems must act as soon as safety is seriously threatened; fast positive power coefficient depended on quick operator action, "in unacceptable conflict with this fundamental design tenet" | INSAG-7 §5.1, p. 16 |

## Less than fully confident
- Item 8 and the "a path probably existed" passage: inference and our own calculation, said so in the narration.
- Item 23 restates controlled invariance in plain words; Ames et al.'s definition is forward invariance of the closed-loop system.
- Item 2: the margin figures differ by source (1.9 rods with an assumed power shape, 6–8 or 8 with the measured one); "eight rods or fewer" follows chapter 10.
- Length about 2,000 words, above the style guide's 1,800: kept, at Doug's direction that this chapter carries the most lessons.

## Revised 2026-12-19: the way out, worked through
The sequence is Doug's: don't press the button, let the reactor shut itself down, insert the rods, then press the button. The old text had rods inserted slowly while the reactor was still running, and said a rod's push would be taken away once it was past its first meter. The GRS curve says otherwise (claim 40), so each group now goes all the way in. Also corrected: the rods were withdrawn for the xenon, the lost steam and the cooling graphite, not for the xenon alone (chapter 8).

| # | Claim | Source |
|---|---|---|
| 31 | From 00:30 "it would have been impossible to use the emergency protection system ... either in response to emergency signals or manually after completion of the tests, without damaging the core. This will have to be confirmed by further studies" | INSAG-7, Annex I, 1-4.6.1, p. 65 |
| 32 | At 00:28 the regulators dropped out and, the commission presumes, "as a result of the continued 'poisoning', the reactor power started to fall"; 30 MW; zero neutron power for about 5 min | Annex I, 1-4.7.3, pp. 73-74 |
| 33 | The operators withdrew rods to bring the power back | Chapter 10 and its sources |
| 34 | Twelve automatic rods have no displacers | INSAG-7, 2.2, p. 4 |
| 35 | The "fast power reduction" button lowers the regulators' set points | Annex I, 1-4.7.3, p. 73 |
| 36 | Waiting at 200 MW: a steady push of about 0.001 to 0.005 beta sends the power up | **The series' own calculation**, `models/WayOut.mo`, Drift, with no regulator. The size depends heavily on the inlet water: with 4 degrees of subcooling instead of 3 it takes about 0.05 beta. The narration says "most of our runs". |
| 37 | Xenon and graphite after the power goes to zero at 01:23: net -0.8 beta at 1 h (90% of runs -0.6 to -1.0), -2.1 at 4 h (-1.4 to -2.5), given back after about 18 to 26 h; graphite takes more than xenon at 1 h in every run | **The series' own calculation**, `models/WayOut.mo`, Quiet; `tools/wayout.py`, 1,000 runs, agrees with a separate solver to 0.0001 beta. Net includes the fuel's +0.09. Steam lost is counted as nothing, which understates the effect. |
| 38 | Power at zero from 00:28 instead: net about -1.2 beta at 1 h (-0.9 to -1.3) | The same (not in the narration) |
| 39 | Cooler graphite means less reactivity | Annex II, Table II-I, p. 105 (as chapter 9) |
| 40 | All rods together: still rising at 1.25 m (+0.35 beta), highest near 2 m (+0.63), zero at about 3.6 m | GRS-121, Fig. 7-4, margin 7, read by eye (`models/Night.mo`, grsScram), with rods at 0.4 m/s (Annex II, II-1, p. 103). The Soviet curve as the US Department of Energy read it is higher, 0.94 beta. |
| 41 | Groups of four, all the way in: largest push 0.015 beta, about 12 min. Stopped at 1.25 m: the pushes add to 0.35 beta | **The series' own calculation**, `models/WayOut.mo`, RodsIn. Assumes each rod has an equal share; that four rods can move together is assumed too. |
| 42 | 164 rods fully withdrawn | Annex II, Fig. II-6, p. 119 (as chapter 9) |
| 43 | A part of the core 0.7 to 2.0 m tall could be critical | Annex I, 1-3.8, p. 43 |
| 44 | "The experiment should have been terminated under these conditions" | INSAG-1, p. 29, on the power falling below 700 MW. The same page says the disabled trips would have shut the reactor down "regardless of all other circumstances"; INSAG-7 no longer holds that, and claim 31 contradicts it. |
| 45 | Operating "blindly", relying "more on experience and intuition"; "risk of large field distortions" when a non-uniformly poisoned reactor is being shut down | Annex I, 1-3.4, p. 40 |
| 46 | The procedures allowed power to be restored after a partial reduction; no clear definitions of "minimum controllable power level" and "shutdown reactor" | Annex I, 1-4.7.3, p. 74 |

Left out now: the commission's statement that the steam's reactivity in the test could have been offset by emergency rods inserted up to 1.4 m (claim 12). It answers a different question, and doesn't fit the GRS curve, on which rods starting from the top are still adding reactivity at 1.4 m.


Revised 2026-12-20: every pronoun whose noun was not in the same sentence, or that could mean two things, now repeats its noun (Doug: prefer the clearer sentence, even when it is longer). No fact changed.

Revised 2026-12-20: `models/WayOut.mo`'s Drift was rebuilt on the night's corrected components (`models/Rbmk.mo`): the steam now follows the heat leaving the fuel, with six groups of delayed neutrons. The smallest push that sends the power up grew from 0.001 to 0.003 beta to 0.001 to 0.005 beta in six of the seven runs (nominal 0.0015 to 0.0023), and 0.05 beta with 4 degrees of subcooling, as before. A push of 0.003 beta now passes 900 MW after 85 s, not 32 s. The narration's "a few thousandths of one beta" in "most of our runs" still holds, so the script is unchanged.
