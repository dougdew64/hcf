# Episode 1, chapter 7 (Why low power is dangerous): sources

Renumbered again 2026-12-21, when a chapter on reactivity became chapter 3 and every later chapter moved up one. The title and the claim tables use the current numbers; notes below the tables keep the numbers of their dates.

**INSAG-7**: IAEA Safety Series No. 75-INSAG-7 (1992), `sources/insag7.txt`; page numbers are the report's printed page numbers. **Annex I**: the SCSSINP commission report reprinted in INSAG-7. **Annex II**: the Abagyan working group report reprinted in INSAG-7. **INSAG-1**: IAEA Safety Series No. 75-INSAG-1 (1986), downloaded 2026-12-17 from INIS, https://inis.iaea.org/records/8e700-gms57 (file 53074791.pdf). **NEA 2002**: OECD Nuclear Energy Agency, *Chernobyl: Assessment of Radiological and Health Impacts* (2002), Chapter I, https://oecd-nea.org/jcms/pl_28271 (read 2026-12-17 through a fetch tool that returned short quotations; the full PDF was blocked to direct download). **GRS-121**, **GRS-S-40**: the German reactor safety organization's reports of 1996 and 1987. **NUREG-1250**, **NUREG-1251**: US Nuclear Regulatory Commission, 1987 and 1989. **DOE/NE-0076**: US Department of Energy, 1986. All are listed in `sources/README.md`.

Made on 2026-12-20 from an explanation that had been split from chapter 8 (then chapter 6) the same day; the night's half went to chapter 12. Dates and claim numbers below are that chapter's.

| # | Claim | Source |
|---|---|---|

## Revised 2026-12-19

| # | Claim | Source |
|---|---|---|
| 39 | Steam adds reactivity; hot graphite adds it; cooler fuel gives it back | Annex II, Table II-I, p. 105: void +2.0e-4 per %, graphite +6e-5 per degree, fuel -1.2e-5 per degree |

## Added 2026-12-19: why low power was dangerous

| Claim | Source |
|---|---|
| Steam fills about a third of the channels at full power and almost none at 200 MW; each added megawatt makes about three times as much new steam at 200 MW | **The series' own calculation**, `tools/lowpower.py`: 33% against 3.5% settled (about 0 as that night, with eight pumps and water 3 degrees below boiling); ratio 3.4, 90% of runs 2.5 to 4.9 |
| Below about 700 MW small power changes lead to large steam volume changes | INSAG-1, p. 23 ("highly non-linear") |
| Power coefficient negative at full power, positive below about 20% | INSAG-1, pp. 3 and 23 |
| Total loss of coolant adds 4 to 5 beta in the steady refueling regime | INSAG-7, 2.1, p. 3 |

## Added 2026-12-19: from the hot inlet water to prompt criticality

| Claim | Source |
|---|---|
| Delayed neutrons make control possible; above one beta the prompt neutrons alone sustain the chain reaction | GRS-121, section 1.4, pp. 23-25 (the table of reactor states, and the text on "prompt-overcritical"); DOE-HDBK-1019/2-93, module 4 |

## Added 2026-12-19: the cooled graphite, and many failures at once

| Claim | Source |
|---|---|
| Steam and hotter graphite add reactivity; the fuel temperature coefficient is the only negative one | INSAG-7, Annex II, Table II-I, p. 105; NUREG-1250, 2.3.2.3 ("the only coefficient that is negative") |
| A smaller margin shifts all the coefficients in the positive direction except the fuel's | Annex I, 1-3.12, p. 48 (the 1980 study) |
| The graphite acts over hours | **The series' own calculation**: time constant about 1.6 h, longer in nitrogen (`models/Day.mo`) |
| Rods 18 s; no display or trip on the margin | INSAG-7, 2.3, p. 4; Annex I, 1-3.3, p. 38 |

## Added 2026-12-20: how low power let the reactivity build, and why nobody could simply brake

| Claim | Source |
|---|---|
| If the power doubles, the fuel warms by about 45 degrees and 3 degrees per second, taking away about 0.1 and 0.007 beta per second; seventeen times | **The series' own arithmetic**: 3,200 or 200 MW of added heat, 215 t of fuel (DOE/NE-0076) at about 310 J/(kg K), and the fuel coefficient of INSAG-7, Annex II, Table II-I, p. 105. An added 3,200 MW on top of 200 MW is seventeen times 200 MW |
| American boiling water reactors "have a strongly negative void coefficient throughout the power range", because the water is also the moderator | NUREG-1251, p. 2-2. The same page notes exceptions outside the range of normal power |
| The withdrawn rods made the steam's effect stronger | INSAG-7, 4.2, p. 14; Annex I, 1-3.12, p. 48 |
| Steam's reactivity still rising after the peak | The same run: 3.2 beta at 7.4 s, 4.4 beta at 8 s |
| The car | An analogy, labeled as one, used for where it fails |

## Moved from chapter 9, 2026-12-20: the same push, at two powers

| Claim | Source |
|---|---|
| The same push at 200 megawatts and at full power | **The series' own calculation**, `models/Push.mo` and `tools/push.py`, checked against a second solver (within 0.2% in power). 240 random draws of the uncertain inputs: 200 MW passed full power within a minute in 199, and 3,200 MW settled in 202; the power grew by the larger factor at 200 MW in all 240 |
| One rod's worth is about a tenth of a beta | INSAG-7, Annex II, Table II-I, p. 105: all the rods, 10.5 percent, over 211 rods, divided by beta |

## Added 2026-12-20, when this became chapter 6

Prompt criticality, explained here in full, moved from chapter 11, which keeps a reminder.

| Claim | Source |
|---|---|
| Delayed neutrons come from the decay of fission fragments; half-lives from 0.23 to 55.6 seconds | DOE-HDBK-1019/2-93, module 4, Table 1, p. 12 |
| Beta about half of one percent (0.0048); a neutron generation in 0.77 thousandths of a second | DOE/NE-0076, Appendix F, p. F-3 (PDF page 165) |
| Below one beta growth can be controlled; above one beta it "cannot be controlled by active countermeasures, like the insertion of control rods"; the size depends on the reactivity and on the fast-acting feedback | GRS-121, section 1.4, pp. 24-25 |
| Tenfold growth in 15, 1.9, 0.63 and 0.35 seconds at 0.5, 1, 1.5 and 2 beta | **The series' own calculation**, `tools/push.py`: constant reactivity, no feedback, the six delayed groups of DOE/NE-0076, Table 8, p. 6-39 (PDF page 82) |
| Rods at 0.4 meters per second | INSAG-7, Annex I, 1-3.6, p. 41. The distances are arithmetic: 0.4 times 15 and 0.63 seconds |
| Faster instruments would not have helped | **The series' own reasoning** from those distances |
| Low power: the operators withdraw rods to hold the power | Annex I, 1-4.6.1, pp. 63-64; `ep1-ch06-sources.md` |
| A tenth of a beta, and an emergency shutdown with most rods withdrawn can add far more | Annex I, 1-3.3, p. 39 (positive for eight seconds at a margin of 7) |


Revised 2026-12-20: every pronoun whose noun was not in the same sentence, or that could mean two things, now repeats its noun (Doug: prefer the clearer sentence, even when it is longer). No fact changed. The sentences that spoke of reactivity being lost or replaced now say what puts negative reactivity into the core and what balances it.

Revised 2026-12-21: the section on one beta now starts from chapter 3's units, and says, with the DOE handbook (module 4, p. 16), that nothing sudden happens to the neutrons at one beta; one beta marks where the time scale changes. "A line that changes everything" was too strong for that source. The explanation of prompt and delayed neutrons is kept as a reminder.
