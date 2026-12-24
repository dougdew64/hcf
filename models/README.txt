Companion models for How Chernobyl Failed. Rbmk.mo: the components every model is built from, a Modelica package
(xenon, steam, fuel and graphite for the hours; the chain reaction, the fuel and the steam for the seconds), each with its
sources. Day.mo: 01:06 on 25 April to the test, in hours; why the margin fell, recovered and fell again. Night.mo: the last
fifty seconds. NightPowers.mo: the same shutdown from four starting powers (a counterfactual; it uses Night.mo's core).
Push.mo and WayOut.mo: below.

Every model needs Rbmk.mo. Rumoca finds it with --source-root, or with MODELICAPATH set to this folder:

  ~/dev/rumoca/target/release/rumoca sim ~/dev/hcf/models/Night.mo -m Night --source-root ~/dev/hcf/models/Rbmk.mo

HRW needs nothing set: like rumoca, it compiles a model with the other .mo files in its folder, so it finds Rbmk.mo.

  cd ~/dev/rumoca/hrw/gpui
  cargo run -- ~/dev/hcf/models/Night.mo

HRW runs to the stop time the model declares, 50 seconds here (annotation(experiment(StopTime = 50))). Checked
2026-12-23 with HRW on Rumoca 0.11.1: Day, Night, NightPowers, Push and WayOut's Quiet compile and run in HRW.
What HRW knows about this project (which chapters use which model) is in ../hrw-project.toml.

Split into components on 2026-12-20: Day.mo, Night.mo, NightPowers.mo, Push.mo and WayOut's quiet shutdown give the same
numbers, to the last digit printed, as before. WayOut's Drift was rebuilt on the corrected night components and changed
(below).

Night.mo: Chernobyl Unit 4 from 01:23:00 to 01:23:50 on 26 April 1986. Time zero is 01:23:00, so
t = 43 is 01:23:43. Every input is recorded or published, and cited at the top of the file. Two
things are disputed in the sources, so the run carries six copies of the same core:
  - the reactivity the emergency rods added in their first seconds: soviet (the Soviet curve as
    the US DOE team read it), doe (the DOE team's own estimate), grs (the GRS curve of 1996);
  - whether the power rose before the button: the plain copies stay at 200 MW (INSAG-7's Soviet
    commission); the _rise copies rise from 200 MW at 01:23:31 to 336 MW at 01:23:40 (INSAG-1,
    GRS-S-40).
Each copy can be checked against the record, which says the power passed 530 MW at 01:23:43.

  Plot the six P_MW (a log scale helps); the three rho_rods_dollars; and each copy's above_530MW,
  prompt_critical and fuel_failed.

When each copy passes 530 MW (the range is over the sensitivity runs; tools/night.py prints them all):

  rods     power flat to the button     power rising to the button
  soviet   42.2 s (42.2 to 42.3)        41.2 s (41.2 to 41.2)
  doe      never                        42.7 s (42.5 to 42.9)
  grs      44.1 s (44.1 to 44.4)        42.7 s (42.6 to 42.7)
  record   01:23:43                     01:23:43

What this says. It depends on whether the power rose before the button, which the sources dispute. If it was flat, the
DOE team's small value is ruled out, and the record falls between the Soviet curve (0.8 s early) and the GRS curve (1.1 s
late). If it was rising, the GRS curve and the DOE value both fit, and the Soviet curve is 1.8 s early. Only the GRS curve
is close under both. The peaks, 70 to 110 times rated power, come from a model that cannot fail and are not estimates.

Corrected 2026-12-20. Before that, all the heat reached the water about 1 s after it was made, though most of it must first
pass through the fuel (about 12 s), and the delayed neutrons were one group. The old results had only the GRS curve
fitting, and the DOE value running away late from a flat start. Chapters 7 and 13 (now 12 and 15) were corrected with the model.

Sensitivity runs, each changing one assumed or uncertain number: steam response time 0.5 s and
2 s (assumed 1 s); inlet subcooling 2 K and 4 K (INSAG-7: 3 K); the stand-in's gains halved; the
fuel's full-power temperature rise 400 K and 800 K (assumed 600 K); the share of heat made in the water 3% and 10%
(assumed 5%); void coefficient 0.025 (DOE: 0.03). Run, check and vary it with: python3 tools/night.py

What the model cannot do: it is one point, so it cannot show the power moving to the bottom of the
core, or the hottest fuel, which fails first. Drum pressure is held constant. Until the button, a
stand-in holds the power on its recorded or published course, because the model lacks what held it (rising
pressure and the regulator's rods); without the stand-in the falling flow alone raises the power all through the rundown,
which INSAG-7's recordings rule out. After a copy's fuel_failed turns true, its numbers are not an account of
anything.

Checked 2026-12-20: Rumoca runs it, and a separate solver agrees to 0.001 s. Opened in HRW on 2026-12-23: it compiles and runs. The sources are in ../sources/
(INSAG-7, and in sources/us the DOE team's report DOE/NE-0076, NUREG-1250, NUREG-1251, GRS-121,
GRS-S-40) and ../sources/iaea (IAEA-TECDOC-1496).

retired/VoidFeedback.mo: the earlier teaching model, a hypothetical push and regulator rather than
an account. Kept for reference only.

Push.mo: the same small push of reactivity at 200 MW and at full power, the rods held still. Full power settles; 200 MW
runs away. Run, check and vary it with: python3 tools/push.py

Day.mo: the model Day is the account; DayWhatIf holds counterfactuals. Plot core.margin, core.X_rel, and the four
core.rods_ terms (what each cause gave or took, in rods). The inputs and their sources are at the top of the
file. Nothing is fitted to the margin after 01:06. Run, verify and vary it with: python3 tools/day.py

  time    logged margin   model   nine of ten uncertainty runs
  07:10   13.2            10.8    0.9 to 15.2
  15:20   16.8            17.5    9.5 to 22.5
  23:10   26              24.3    17.5 to 29.2
  01:22   6 to 8          7.2     -4.5 to 15.9

It loses margin too fast in the first hours: 21 rods at 03:00, where the record says just under 26.
Checked 2026-12-19: Rumoca runs it, and a separate solver agrees to 0.01 rod. Opened in HRW on 2026-12-23: it compiles and runs.

WayOut.mo: a counterfactual for chapter 23, needing Rbmk.mo, Day.mo and Night.mo beside it. WayOut: what xenon and the cooling
graphite take away if the power goes to zero at 01:23, or at 00:28. RodsIn: the withdrawn rods inserted all together, or a
group at a time. Drift: 200 MW with no regulator, to see whether the power goes down or up; on the night's components since
2026-12-20, when the smallest push that sends the power up grew from about 0.001 to about 0.002 beta. Run, verify and vary it with:
python3 tools/wayout.py
