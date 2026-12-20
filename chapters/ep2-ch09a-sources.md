# Episode 2, explanation after chapter 9 (Why low power was dangerous): sources

**INSAG-7**: IAEA Safety Series No. 75-INSAG-7 (1992), `sources/insag7.txt`; page numbers are the report's printed page numbers. **Annex I**: the SCSSINP commission report reprinted in INSAG-7. **Annex II**: the Abagyan working group report reprinted in INSAG-7. **INSAG-1**: IAEA Safety Series No. 75-INSAG-1 (1986), downloaded 2026-12-17 from INIS, https://inis.iaea.org/records/8e700-gms57 (file 53074791.pdf). **NEA 2002**: OECD Nuclear Energy Agency, *Chernobyl: Assessment of Radiological and Health Impacts* (2002), Chapter I, https://oecd-nea.org/jcms/pl_28271 (read 2026-12-17 through a fetch tool that returned short quotations; the full PDF was blocked to direct download). **GRS-121**, **GRS-S-40**: the German reactor safety organization's reports of 1996 and 1987. **NUREG-1250**, **NUREG-1251**: US Nuclear Regulatory Commission, 1987 and 1989. **DOE/NE-0076**: US Department of Energy, 1986. All are listed in `sources/README.md`.

Split from chapter 6 on 2026-12-20. The claims moved with their text, so the dates and the claim numbers below are chapter 6's.

| # | Claim | Source |
|---|---|---|
| 4 | About three quarters (75%) of the fuel assemblies from the first core charge | Annex II, II-1, p. 107 |
| 33 | When the prescribed test power could not be restored, staff "did not stop and think" and modified test conditions on the spot | INSAG-7, 5.2.2, p. 19 |
| 34 | Power reduction on 25 April and continued reduction after 00:00 on 26 April "did not play an initiating role in the accident" | Annex I, 1-4.6.1, p. 63 |

## Revised 2026-12-19

| # | Claim | Source |
|---|---|---|
| 39 | Steam adds reactivity; hot graphite adds it; cooler fuel gives it back | Annex II, Table II-I, p. 105: void +2.0e-4 per %, graphite +6e-5 per degree, fuel -1.2e-5 per degree |
| 44 | ORM 6 to 8 rods at 01:22:30 | Annex II, Table II-III, p. 113; Annex I, p. 65 (8 rods) |
| 47 | The designers "did not inform the operating personnel" of the danger of a low ORM | Annex I, 1-4.8, p. 81 |

## Revised 2026-12-19, third time

| # | Claim | Source |
|---|---|---|
| 52 | A new core starts with about 240 extra absorbers; one was left in Unit 4; three quarters of the fuel at 10 to 15 MWd/kg | Annex II, II-1, pp. 106-107 |
| 53 | Removing the absorbers shifted the void coefficient "significantly in the positive direction and also made [it] crucially sensitive to the extent of insertion of the control and protection rods" | INSAG-7, 4.2, p. 14 |
| 58 | Power coefficient positive under the conditions of the accident | INSAG-7, 4.2, p. 14 |
| 59 | The designers had "realized the full extent of the danger of reducing the ORM in terms of the ability of the EPS to perform its functions" and did not inform the staff | Annex I, 1-4.8, p. 81. The same report (p. 50) says the designers did not understand that the deficiencies could lead to a disaster. |

## Added 2026-12-19: the water below the displacers, and the excursion

| Claim | Source |
|---|---|
| Every rod's position at 01:22:30; 164 of 211 marked zero | Annex II, Fig. II-6, p. 119 (transcribed by eye; the count of entries, 211, checks) |
| Reactivity dips in the first second, then rises; the flux maximum shifts to the bottom | Annex II, II-2.5.3, pp. 119-121 (all three models); Fig. II-11, p. 124 |
| At 4 s the flux peaks about 1.25 m above the bottom, and is near zero at the top | Annex II, Fig. II-9, p. 122 (read by eye: 575 cm from the top) |
| Water about 3 degrees below boiling; a small power rise could make much more steam in the lower core than in the upper | Annex I, 1-4.6.1, p. 64 |
| The void coefficient "significantly enhanced" the power rise, because the inlet water was so near boiling | Annex II, II-2.5.3, p. 121 |
| That none of the three models reproduced the real excursion | Annex II, II-2.5.3, p. 121 (on the page, not in the narration) |

## Added 2026-12-19: why low power was dangerous

| Claim | Source |
|---|---|
| "No matter how paradoxical it may seem, low power levels proved to be the most dangerous ones" | Annex I, 1-4.7.9, p. 79 |
| Holding 700 MW would have left about six more rods' worth | **The series' own calculation**, `models/Day.mo` (DayWhatIf.no_fall): 13.2 rods against 7.1 |
| Steam fills about a third of the channels at full power and almost none at 200 MW; each added megawatt makes about three times as much new steam at 200 MW | **The series' own calculation**, `tools/lowpower.py`: 33% against 3.5% settled (about 0 as that night, with eight pumps and water 3 degrees below boiling); ratio 3.4, 90% of runs 2.5 to 4.9 |
| Below about 700 MW small power changes lead to large steam volume changes | INSAG-1, p. 23 ("highly non-linear") |
| Power coefficient negative at full power, positive below about 20% | INSAG-1, pp. 3 and 23 |
| Total loss of coolant adds 4 to 5 beta in the steady refueling regime | INSAG-7, 2.1, p. 3 |
| At 700 MW "the accident might not have happened. However, this theory needs to be tested by studies which have not yet been carried out" | Annex I, 1-4.7.9, p. 79 |
| The same shutdown from four powers: lower start, higher reactivity and more energy in the fuel; several times full power from all four | **The series' own calculation**, `models/NightPowers.mo`. The order holds in all eight variations tried, and the peak passes three times full power in every one. The model passes one beta from 200 MW in all eight, and from 3200 MW in none. Corrected 2026-12-20 with the model. |

## Added 2026-12-19: from the hot inlet water to prompt criticality

| Claim | Source |
|---|---|
| Steam condensed after the turbines returns as cooler feedwater; with less power there is less feedwater and the core inlet is hotter | INSAG-7, 2.9, p. 7 |
| Delayed neutrons make control possible; above one beta the prompt neutrons alone sustain the chain reaction | GRS-121, section 1.4, pp. 23-25 (the table of reactor states, and the text on "prompt-overcritical"); DOE-HDBK-1019/2-93, module 4 |
| "The continuous reactivity addition by void formation led to a super-prompt critical excursion" | INSAG-1, p. 3 |
| "The accident ended with a prompt neutron runaway" | INSAG-7, Annex I, 1-4.5, p. 63 (quoting its Ref. [36]), which names the low margin, the slightly subcooled inlet water, the void coefficient and the rod design as the conditions |
| Not known for certain what started the excursion; the rod insertion "probably a decisive contributory factor" | INSAG-7, section 6 (4), p. 23 |
| In the Soviet experts' calculation the reactivity reaches one beta at about 7 s (on the page) | Annex II, Fig. II-11, p. 124 |

## Added 2026-12-19: the cooled graphite, and many failures at once

| Claim | Source |
|---|---|
| Steam and hotter graphite add reactivity; the fuel temperature coefficient is the only negative one | INSAG-7, Annex II, Table II-I, p. 105; NUREG-1250, 2.3.2.3 ("the only coefficient that is negative") |
| A smaller margin shifts all the coefficients in the positive direction except the fuel's | Annex I, 1-3.12, p. 48 (the 1980 study) |
| The graphite acts over hours | **The series' own calculation**: time constant about 1.6 h, longer in nitrogen (`models/Day.mo`) |
| The conditions of the final excursion, and "All of these conditions prevailed at the same time" | INSAG-7, 5.1, p. 16 |
| Rods 18 s; no display or trip on the margin | INSAG-7, 2.3, p. 4; Annex I, 1-3.3, p. 38 |
| Rod effect found in 1983, not corrected, its significance not passed on | INSAG-7, section 6 (4), p. 23; Annex I, 1-3.8, pp. 43-44; 1-4.8, p. 81 |
| No rule against low power; designers not required to review the test | INSAG-7, 5.2.1, p. 18; Annex I, 1-4.1, p. 52 |
| One failure fewer: without steam's reactivity the peak is 0.6 beta and the power 4.7 times the start; with sound rods the power only falls; with both faults the reactor passes prompt criticality | **The series' own calculation**, `models/NightPowers.mo`, OneLess. The sound rods' curve is assumed. |
| Factors "in the safety features of the design, the actions of the operators, and the general safety and regulatory framework" | INSAG-7, 5.8, p. 22 |
| The clearest case of a whole system failing | **The series' own view**, labeled so |

## Corrected 2026-12-19

The GRS-121 passage on reactor states and prompt criticality is in section 1.4, pp. 23-25; this file had said section 2.

## Revised 2026-12-19: how strong the evidence about the rods is

Revised 2026-12-20: `models/Night.mo` was corrected (heat reaches the steam through the fuel, and six groups of delayed neutrons), so two results in the narration changed. Without the steam's reactivity the power reaches almost five times its start, not about three; and from all four starting powers the power climbs to several times full power, where the text had said that it "runs away".

## Added 2026-12-20: how low power let the reactivity build, and why nobody could simply brake

| Claim | Source |
|---|---|
| The losses of the second reduction: graphite, steam, xenon; steam returns in seconds, graphite and xenon over hours | **The series' own calculation**, `models/Day.mo`. The response times are those in the models |
| If the power doubles, the fuel warms by about 45 degrees and 3 degrees per second, taking away about 0.1 and 0.007 beta per second; seventeen times | **The series' own arithmetic**: 3,200 or 200 MW of added heat, 215 t of fuel (DOE/NE-0076) at about 310 J/(kg K), and the fuel coefficient of INSAG-7, Annex II, Table II-I, p. 105. An added 3,200 MW on top of 200 MW is seventeen times 200 MW |
| Five seconds after the button the fuel has cancelled 0.34 of 1.00 beta from full power, and 0.02 of 0.79 beta from 200 MW | **The series' own calculation**, `models/NightPowers.mo`, best values |
| American boiling water reactors "have a strongly negative void coefficient throughout the power range", because the water is also the moderator | NUREG-1251, p. 2-2. The same page notes exceptions outside the range of normal power |
| The withdrawn rods made the steam's effect stronger | INSAG-7, 4.2, p. 14; Annex I, 1-3.12, p. 48 |
| One beta passed in 8, 7, 3 and 0 of eight runs, from 200, 700, 1,600 and 3,200 MW | **The series' own calculation**, `tools/lowpower.py`. The eight runs change the steam's response time, the void coefficient, the share of heat made in the water and the rods' curve |
| Power after the button: 967 MW at 5 s, 2,932 at 6 s, 61,800 at 7 s (19 times full power), 233,000 at 7.4 s (73 times) | **The series' own calculation**, `models/Night.mo`, the grs copy. Rod travel: 1.4 s at 0.4 m/s |
| Steam's reactivity still rising after the peak | The same run: 3.2 beta at 7.4 s, 4.4 beta at 8 s |
| The car | An analogy, labeled as one, used for where it fails |
| The alarms were already on | INSAG-7, Annex I, Table I-I, p. 55: signals for the rate of rise and for excessive power at 01:23:43 |

## Revised 2026-12-20: why low power, why two reductions, the second programme, and the blocked shutdown

| Claim | Source |
|---|---|
| No source read gives a reason for choosing 700-1000 MW | **Not found** in INSAG-1, INSAG-7, GRS-121, GRS-S-40, NUREG-1250 or DOE/NE-0076 |
| The level was chosen to be above the minimum allowable power, about 700 MW | INSAG-1, Table I, entry for 23:10:00 |
| No such minimum was written down | INSAG-7, section 3 (2), pp. 10-11; Annex I, 1-4.7.6, pp. 76-77 |
| "The reactor power operation was needed only to provide steam for initial turbine operation" | DOE/NE-0076, p. C-2 |
| In the planned range one turbine runs and the other is off | GRS-121, 2.1, p. 39 |
| Low power was chosen for convenience; nobody asked what it would do to the reactor | **The series' own inference** |

## Moved from chapter 9, 2026-12-20: the same push, at two powers

| Claim | Source |
|---|---|
| The same push at 200 megawatts and at full power | **The series' own calculation**, `models/Push.mo` and `tools/push.py`, checked against a second solver (within 0.2% in power). 240 random draws of the uncertain inputs: 200 MW passed full power within a minute in 199, and 3,200 MW settled in 202; the power grew by the larger factor at 200 MW in all 240 |
| One rod's worth is about a tenth of a beta | INSAG-7, Annex II, Table II-I, p. 105: all the rods, 10.5 percent, over 211 rods, divided by beta |
