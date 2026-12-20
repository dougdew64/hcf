// How Chernobyl Failed: the same emergency shutdown, started from four powers.
//
// The Soviet commission wrote that at 700 MW "the accident might not have happened. However, this theory needs to be
// tested by studies which have not yet been carried out" (INSAG-7, Annex I, 1-4.7.9, p. 79). This is the series' own
// small test of one part of that: how much the starting power alone matters. It is a counterfactual, not an account.
//
// Uses RbmkNightCore from Night.mo, unchanged, with the GRS curve for the rods at a margin of 7. Only the starting
// power changes, and with it the water's subcooling at the inlet: 3 K as recorded at 200 MW; otherwise in proportion to
// the power, from 14 K at full power and normal flow (INSAG-7, 2.9, p. 7). Flow: all eight pumps, as that night.
//
// What that leaves out matters. At a higher power the operators would have had more rods inserted (models/Day.mo: about 13
// rods at 700 MW, not 7), so the rods would have added less reactivity. The void coefficient is held at its value for the
// night. And the core is one point. So read the order of the results, not their sizes.

model NightPowers "The shutdown of 01:23:40 from 200, 700, 1600 and 3200 MW, the rods' reactivity held the same"
  parameter Real tau_v(unit = "s") = 1 "steam response time";
  parameter Real c_void = 0.03 "void coefficient";
  parameter Real direct = 0.05 "share of heat made in the water";
  parameter Integer scram = 3 "3: GRS; 1: the Soviet curve as the DOE read it";
  RbmkNightCore p200(scram = scram, tau_v = tau_v, c_void = c_void, direct = direct);
  RbmkNightCore p700(scram = scram, tau_v = tau_v, c_void = c_void, direct = direct, P0 = 700e6, dT_sub = 3);
  RbmkNightCore p1600(scram = scram, tau_v = tau_v, c_void = c_void, direct = direct, P0 = 1600e6, dT_sub = 6.1);
  RbmkNightCore p3200(scram = scram, tau_v = tau_v, c_void = c_void, direct = direct, P0 = 3200e6, dT_sub = 12.2);
  annotation(experiment(StartTime = 0, StopTime = 50));
end NightPowers;

// One failure taken away at a time. The excursion needed both the rods that added reactivity and the steam that added more.
// scram = 4 stands for rods with no water below their displacers: the shutdown only removes reactivity, half a beta in
// the first 6 s. That number is ASSUMED, and modest: the Soviet commission gives "less than beta" in 6 s for the real
// rods at a margin of 15 (INSAG-7, Annex I, p. 39). Counterfactuals, like everything in this file.
model OneLess "The shutdown as that night, without the steam's reactivity, and with rods that only remove reactivity"
  RbmkNightCore night(scram = 3);
  RbmkNightCore no_steam(scram = 3, c_void = 0);
  RbmkNightCore good_rods(scram = 4);
  annotation(experiment(StartTime = 0, StopTime = 50));
end OneLess;
