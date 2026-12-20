// How Chernobyl Failed: was there a safe way out? For chapter 22.
//
// A COUNTERFACTUAL, and the series' own. No report analyzes a slow shutdown from the state before the test. The sequence
// tested here: don't press the emergency button; let the power go to zero; let xenon and the cooling graphite take reactivity
// away; then insert the rods a few at a time. Uses RbmkDayCore from Day.mo (its xenon and graphite components, core.xe and core.gr) and grsScram from Night.mo.
// Run, verify and vary it with: python3 tools/wayout.py
//
// What it leaves out, and it matters:
//   - The core is one point. The RBMK's core could be critical in a part only 0.7 to 2.0 m tall (INSAG-7, Annex I, p. 43), so
//     a reactor that is subcritical on average could still have a critical region at the bottom.
//   - Each rod is given an equal share of the push that GRS published for all the rods together (GRS-121, Fig. 7-4, margin 7).
//     Rods in the part of the core where the flux is highest would push harder.
//   - The steam lost as the power falls would take reactivity away too; it is counted as nothing. So is the cooling water.

model Quiet "The reactor left to shut itself down at t_stop: reactivity since then, in beta"
  parameter Real t_stop(unit = "h") = 24.283 "When the power goes to zero, hours after 01:06 on 25 April (24.283 is 01:23)";
  parameter Real beta = 0.0048 "DOE/NE-0076, App. F";
  RbmkDayCore core "the day as it happened, which goes on at 200 MW";
  Real n "this reactor's power over rated";
  Real I(start = core.xe.gI / core.xe.lI, fixed = true);
  Real X(start = core.xe.X0, fixed = true);
  Real Tg(start = core.dTg, fixed = true) "graphite above coolant, K";
  Real xenon(start = 0, fixed = true) "beta";
  Real graphite(start = 0, fixed = true) "beta";
  Real fuel "beta: the fuel gives some back as it cools";
  Real net "beta: what the rods' push must stay below";
equation
  n = if time < t_stop then core.n else 0;
  der(I) = core.xe.gI * n - core.xe.lI * I;
  der(X) = core.xe.gX * n + core.xe.lI * I - core.xe.lX * X * (1 + core.burn * n);
  core.gr.tau_g * der(Tg) = core.dTg * n - Tg / core.gr.R;
  der(xenon) = if time < t_stop then 0 else -core.xeWorth * core.burn * core.xe.lX * der(X) / core.xe.nu / beta;
  der(graphite) = if time < t_stop then 0 else core.alpha_g * der(Tg) / beta;
  fuel = if time < t_stop then 0 else -core.alpha_f * core.dTf * 200 / core.P_nom / beta;
  net = xenon + graphite + fuel;
end Quiet;

model WayOut "Left to shut down at 01:23, before the test; and at 00:28, when the power had already fallen to 30 MW"
  Quiet before_test;
  Quiet at_0028(t_stop = 23.387);
  annotation(experiment(StartTime = 0, StopTime = 48));
end WayOut;

model RodsIn "The withdrawn rods' reactivity, seconds after the first starts in: all together, or a group at a time"
  parameter Real N = 164 "rods fully withdrawn (INSAG-7 Annex II, Fig. II-6)";
  parameter Real group = 4 "rods moved together (assumed)";
  parameter Real speed(unit = "m/s") = 0.4;
  parameter Real travel(unit = "s") = 17.5 "seven meters";
  parameter Real water(unit = "s") = 1.25 / speed "to push the water out";
  Real together "every rod at once, beta";
  Real full "each group all the way in before the next starts, beta";
  Real partway "each group stopped when its water is out, beta";
  Real groups = N / group;
  Real a "groups that have finished, going all the way";
  Real b "groups that have finished, stopping at 1.25 m";
equation
  together = grsScram(time);
  a = min(groups, floor(time / travel));
  b = min(groups, floor(time / water));
  // grsScram stays at -1 after 10.2 s, though the rods go on taking reactivity away: that understates what "full" removes
  full = (a * grsScram(travel) + (if a < groups then grsScram(time - a * travel) else 0)) / groups;
  partway = (b * grsScram(water) + (if b < groups then grsScram(time - b * water) else 0)) / groups;
  annotation(experiment(StartTime = 0, StopTime = 720));
end RodsIn;

model Drift "200 MW, full flow, no regulator, rods still: does the power drift down, or up?"
  parameter Real push = 0 "a small steady reactivity, in beta; negative for the automatic regulators' rods going in";
  parameter Real ramp = -0.008 "xenon and graphite as the power falls, beta per minute (Quiet, first ten minutes, rounded down)";
  parameter Real c_void = 0.03 "Night.mo";
  parameter Real tau_v(unit = "s") = 1 "Night.mo";
  parameter Real sub(unit = "K") = 3 "inlet subcooling, Night.mo";
  parameter Real beta = 0.0048;
  parameter Real G(unit = "W/K") = 3200e6 / 600;
  Real n;
  Real c(start = 0.0625, fixed = true) "delayed neutron precursors, scaled to n";
  Real dTf(start = 200e6 / G, fixed = true) "fuel above coolant, K";
  Real v(start = v0, fixed = true) "void fraction";
  parameter Real x0 = max(0, 200e6 - 12000 * 5400 * sub) / (12000 * 1505e3) / 2;
  parameter Real v0 = x0 * 740 / (x0 * 740 + (1 - x0) * 36.5);
  Real x;
  Real rho "beta";
  Real P_MW;
equation
  P_MW = 3200 * n;
  x = max(0, n * 3200e6 - 12000 * 5400 * sub) / (12000 * 1505e3) / 2;
  tau_v * der(v) = x * 740 / (x * 740 + (1 - x) * 36.5) - v;
  215e3 * 300 * der(dTf) = n * 3200e6 - G * dTf;
  rho = push + ramp * time / 60 + (c_void * (v - v0) - 1.2e-5 * (dTf - 200e6 / G)) / beta;
  // prompt neutrons follow at once: good well below one beta, so a run stops at 1000 MW
  n = c / (1 - min(rho, 0.95));
  der(c) = if P_MW > 1000 then 0 else 0.08 * (n - c);
  annotation(experiment(StartTime = 0, StopTime = 900));
end Drift;
