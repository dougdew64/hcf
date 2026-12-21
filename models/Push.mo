// How Chernobyl Failed: the same small push of reactivity, at 200 MW and at full power.
//
// Two copies of one reactor, alike in everything but the starting power. Each gets the same push of reactivity, added in
// one second and then held. No rod moves and no protection acts, so only the steam and the fuel respond. The series' own
// demonstration, not an account of the night.
//
// Why not Night.mo's core: that one is an account of the night, with its flow, its rods, its stand-in and the void coefficient
// of that night. This core shares the night's chain reaction and fuel (Rbmk.Neutrons and Rbmk.Fuel), and so the two things
// that matter here:
//   - Heat path. Most of the heat is made in the fuel and "must be conducted to the coolant from the fuel"
//     (DOE/NE-0076, p. C-9), so steam follows the heat leaving the fuel, about 12 s behind the chain reaction. If
//     steam followed the chain reaction itself, about 1 s behind, even full power would run away.
//   - Delayed neutrons. Six groups, not one: one group gives growth about half as fast as six at half a beta.
// Its steam is worked out as Day.mo's is (Rbmk.ChannelBoiling), with the full-power flow, not as the night's is.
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
// One point: no shape. Read which reactor settles and which runs away, not the sizes. Built from models/Rbmk.mo's Neutrons,
// Fuel and ChannelBoiling; run with: rumoca sim models/Push.mo --source-root models/Rbmk.mo

model Push "The same push of reactivity at 200 MW and at 3200 MW"
  parameter Real push = 0.1 "the push, in beta; one rod's worth is about 0.1";
  PushCore low(P0 = 200, push = push);
  PushCore full(P0 = 3200, push = push);
  annotation(experiment(StartTime = 0, StopTime = 60));
end Push;

model PushCore "One-point RBMK core, built from Rbmk.mo's components for the seconds: the chain reaction, the fuel and the steam"
  parameter Real P0(unit = "MW") = 200 "starting power";
  parameter Real push = 0.1 "reactivity added, in beta";
  parameter Real t_push(unit = "s") = 1 "time taken to add it";
  parameter Real P_nom(unit = "MW") = 3200;
  parameter Real beta = 0.0048;
  parameter Real Lambda(unit = "s") = 0.77e-3;
  parameter Real c_void = 2.0e-4 "per percent of steam";
  parameter Real alpha_f(unit = "1/K") = -1.2e-5;
  parameter Real dT_nom(unit = "K") = 600;
  parameter Real direct = 0.05 "share of the heat made in the water";
  parameter Real tau_v(unit = "s") = 1;
  parameter Real slip = 1.6;
  Rbmk.Neutrons kin(n0 = P0 / P_nom, beta = beta, Lambda = Lambda) "the chain reaction";
  Rbmk.Fuel fuel(P_nom = P_nom * 1e6, n0 = P0 / P_nom, alpha_f = alpha_f, dT_nom = dT_nom, direct = direct) "the fuel";
  Rbmk.ChannelBoiling steam(P_nom = P_nom * 1e6, n0 = P0 / P_nom, c_void = c_void, tau_v = tau_v, slip = slip) "the steam";
  // The names tools/push.py reads.
  Real P "power, MW";
  Real Q "heat reaching the water, MW";
  Real T_f(unit = "K") "average fuel temperature";
  Real v "steam, percent of the channels";
  Real push_b "the push so far, beta";
  Real steam_b "reactivity from steam, beta";
  Real fuel_b "reactivity from hotter fuel, beta";
  Real rho_b "total, beta";
equation
  connect(kin.power, fuel.power);
  connect(fuel.heat, steam.heat);
  push_b = push * min(1, time / t_push);
  kin.reactivity.rho = push_b * beta + steam.reactivity.rho + fuel.reactivity.rho;
  P = kin.n * P_nom;
  Q = fuel.heat.Q / 1e6;
  T_f = fuel.T_f;
  v = steam.v;
  steam_b = steam.reactivity.rho / beta;
  fuel_b = fuel.reactivity.rho / beta;
  rho_b = kin.reactivity.rho / beta;
end PushCore;
