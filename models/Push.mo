// How Chernobyl Failed: the same small push of reactivity, at 200 MW and at full power.
//
// Two copies of one reactor, alike in everything but the starting power. Each gets the same push of reactivity, added in
// one second and then held. No rod moves and no protection acts, so only the steam and the fuel respond. The series' own
// demonstration, not an account of the night.
//
// Why a separate core from Night.mo's: that one is an account of the night, with its flow, its rods and the void coefficient
// of that night. Two things matter here, and both cores have them:
//   - Heat path. Most of the heat is made in the fuel and "must be conducted to the coolant from the fuel"
//     (DOE/NE-0076, p. C-9), so steam follows the heat leaving the fuel, about 12 s behind the chain reaction. If
//     steam followed the chain reaction itself, about 1 s behind, even full power would run away.
//   - Delayed neutrons. Six groups, not one: one group gives growth about half as fast as six at half a beta.
//
// Where the numbers come from:
//   beta, Lambda     0.0048 and 0.77 ms: DOE/NE-0076 Appendix F (PDF page 165).
//   share, lam       Six groups: DOE/NE-0076 Table 8, p. 6-39 (PDF page 82).
//   c_void, alpha_f  2.0e-4 per percent of steam, -1.2e-5 per degree: INSAG-7 Annex II, Table II-I, p. 105, as in Day.mo.
//                    With as few rods inserted as that night, c_void was larger.
//   steam            Day.mo's formula, its slip of 1.6 (ASSUMED), 14.5% outlet steam at full power (NUREG-1250 Table 2.2).
//   subcooling       14 K at full power, in proportion to the starting power. Held there: the feedwater takes far longer
//                    than these seconds to change it. Flow held at the full-power normal rate for both.
//   dT_nom           Fuel 600 K above coolant at full power: ASSUMED, as in Night.mo and Day.mo.
//   direct           Share of the heat made in the water itself: 5%, ASSUMED; varied from 3 to 10% in tools/push.py.
//   tau_v            Steam follows heat within 1 s: ASSUMED, as in Night.mo; varied from 0.3 to 2 s.
//   m_fuel, cp       215 t (DOE/NE-0076 Table 3); IAEA-TECDOC-1496, p. 25, equation 2.
//
// One point: no shape. Read which reactor settles and which runs away, not the sizes. Uses nothing from another file.

model Push "The same push of reactivity at 200 MW and at 3200 MW"
  parameter Real push = 0.1 "the push, in beta; one rod's worth is about 0.1";
  PushCore low(P0 = 200, push = push);
  PushCore full(P0 = 3200, push = push);
  annotation(experiment(StartTime = 0, StopTime = 60));
end Push;

model PushCore "One-point RBMK core with heat passing through the fuel, and six groups of delayed neutrons"
  parameter Real P0(unit = "MW") = 200 "starting power";
  parameter Real push = 0.1 "reactivity added, in beta";
  parameter Real t_push(unit = "s") = 1 "time taken to add it";
  parameter Real P_nom(unit = "MW") = 3200;
  parameter Real beta = 0.0048;
  parameter Real Lambda(unit = "s") = 0.77e-3;
  parameter Real share[6] = {0.033, 0.219, 0.196, 0.395, 0.115, 0.042};
  parameter Real lam[6] = {0.0124, 0.0305, 0.111, 0.301, 1.14, 3.01};
  parameter Real c_void = 2.0e-4 "per percent of steam";
  parameter Real alpha_f(unit = "1/K") = -1.2e-5;
  parameter Real dT_nom(unit = "K") = 600;
  parameter Real T_c(unit = "K") = 558;
  parameter Real m_fuel(unit = "kg") = 215e3;
  parameter Real direct = 0.05 "share of the heat made in the water";
  parameter Real tau_v(unit = "s") = 1;
  parameter Real slip = 1.6;
  parameter Real cs = slip * 36.5 / 740;
  parameter Real mdot(unit = "kg/s") = 3200e6 / (5400 * 14 + 0.145 * 1505e3);
  parameter Real sub(unit = "J/kg") = 5400 * 14 * P0 / P_nom "heat to bring the inlet water to boiling";
  parameter Real x0 = (P0 * 1e6 / mdot - sub) / 1505e3;
  parameter Real void0 = 100 / (1 + sub / 1505e3 / x0) * (1 / (1 - cs) - cs / (1 - cs) ^ 2 * log((cs + (1 - cs) * x0) / cs) / x0);
  parameter Real T_f0(unit = "K") = T_c + dT_nom * P0 / P_nom;
  Real n(start = P0 / P_nom, fixed = true) "power, fraction of rated";
  Real c[6](start = {share[i] * beta * P0 / P_nom / (Lambda * lam[i]) for i in 1:6}, each fixed = true) "precursors";
  Real T_f(unit = "K", start = T_f0, fixed = true) "average fuel temperature";
  Real v(start = void0, fixed = true) "steam, percent of the channels";
  Real P "power, MW";
  Real Q "heat reaching the water, MW";
  Real x "steam by mass at the outlet";
  Real push_b "the push so far, beta";
  Real steam_b "reactivity from steam, beta";
  Real fuel_b "reactivity from hotter fuel, beta";
  Real rho_b "total, beta";
equation
  P = n * P_nom;
  Q = direct * P + (1 - direct) * P_nom * (T_f - T_c) / dT_nom;
  x = max(1e-6, (Q * 1e6 / mdot - sub) / 1505e3);
  tau_v * der(v) = 100 / (1 + sub / 1505e3 / x) * (1 / (1 - cs) - cs / (1 - cs) ^ 2 * log((cs + (1 - cs) * x) / cs) / x) - v;
  push_b = push * min(1, time / t_push);
  steam_b = c_void * (v - void0) / beta;
  fuel_b = alpha_f * (T_f - T_f0) / beta;
  rho_b = push_b + steam_b + fuel_b;
  der(n) = (rho_b - 1) * beta / Lambda * n + lam * c;
  for i in 1:6 loop
    der(c[i]) = share[i] * beta / Lambda * n - lam[i] * c[i];
  end for;
  m_fuel / 0.27003 * (81.613 * 548.68 ^ 2 * exp(548.68 / T_f) / (T_f ^ 2 * (exp(548.68 / T_f) - 1) ^ 2) + 2 * 2.285e-3 * T_f + 2.360e7 * 18531.7 * exp(-18531.7 / T_f) / T_f ^ 2) * der(T_f) = 1e6 * (1 - direct) * (P - P_nom * (T_f - T_c) / dT_nom);
end PushCore;
