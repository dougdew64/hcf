// How Chernobyl Failed, Episode 1, chapter 4: the void coefficient.
//
// Two copies of the same lumped RBMK core, one at full power and one at seven percent, each under
// the same automatic power regulator, as the real reactor was: INSAG-7 Annex II says the control
// system "automatically maintains the preset power level", and on the night the global automatic
// power regulators were in service at low power (INSAG-7 Annex I, operating log, 00:28).
//
//   t = 10 s  Five cents of reactivity for two seconds. The regulator holds both cores.
//   t = 30 s  The regulator's rods stop moving (regulating turns false). From here each core
//             has only its own physics.
//   t = 40 s  The same push again. At full power the power swings for minutes, slowly, a
//             swing a regulator or an operator has time to catch. At seven percent, with the
//             coolant barely boiling, the steam's feedback wins: the power creeps up for most
//             of a minute, then the reactor goes prompt critical (low.prompt_critical) at about
//             95 s and the power jumps to about 95 times rated in a third of a second, before
//             fuel-temperature feedback turns it around.
//
// Neither core is stable on its own. INSAG-7 (Annex I, p. 37) concludes the RBMK-1000 "was a
// dynamically unstable system with regard to power and steam quality perturbations", and that
// a local automatic control system was installed from 1976 "to improve reactor stability". The
// difference the model shows is the speed: minutes at full power, seconds at low power.
//
// AFTER THE SPIKE THE MODEL IS NO LONGER TRUE. It has no way to fail: at Chernobyl the fuel
// fragmented and the channels ruptured, while this model goes on as if the core were intact.
// It has one fuel temperature, the average, so it cannot show the hottest fuel, which is what
// breaks first (INSAG-7 Annex I, p. 66: a peaking factor of 5.8; fuel disintegrates at 220 cal/g).
// Run it to 120 s.
//
// A teaching model, not a reconstruction. The whole core is one point (no top and bottom), one
// group of delayed neutrons, one fuel temperature, one core-average void fraction. The night's
// actual initiating event, the emergency rods' positive scram, is chapter 5's.
//
// Where the numbers come from:
//   c_void   INSAG-7, section 2.1: +2.0 to +2.5 x 10^-4 per percent void for the steady-state
//            refuelling regime; 2.25 x 10^-4 per percent = 0.0225 per unit void fraction. Total
//            voiding then adds 0.0225 / beta = 4.1 beta, inside INSAG-7's +4 to 5 beta.
//   P_nom    3200 MW thermal: INSAG-7 Annex II, Table II-I (p. 105).
//   dT_sub   3 K of inlet subcooling: INSAG-7's figure for the night of the accident.
//   rho_l, rho_g, h_fg, cp_l: saturated water and steam at 7 MPa, from the steam tables.
//   alpha_D  INSAG-7 Annex II, Table II-I (p. 105): fuel temperature coefficient -1.2 x 10^-5
//            per degree C.
//   tau_f    The fuel's heat capacity times dT_fuel_nom, over P_nom. Heat capacity: about 214 t
//            of uranium dioxide (189 t of uranium, GAO/RCED-86-213BR p. 18) at 312 J/(kg K), the
//            IAEA's recommended equation at 1000 K (IAEA-TECDOC-1496, 2006, p. 25): 6.7 x 10^7
//            J/K. Times 600 K over 3200 MW gives 12.5 s.
//   beta     DOE Fundamentals Handbook, Nuclear Physics and Reactor Theory (DOE-HDBK-1019/2-93),
//            module 4, page 12: for low-enriched fuel the average delayed neutron fraction falls
//            from 0.0070 to 0.0055 as uranium-235 burns and plutonium builds up. The RBMK's fuel
//            was low-enriched (2%, INSAG-7) and well burned, so the low end, 0.0055.
//   lambda   The same handbook, module 4, page 13: about 0.08 per second at steady state.
//   Lambda   DOE-HDBK-1019/1-93, module 2, page 30: thermal reactors 10^-4 to 10^-5 s, from the
//            water-moderated case. A graphite reactor's is longer; no source in hand gives it, so
//            the handbook's upper end. It matters only near prompt critical.
//   kp, ki   The regulator's gains: assumed. Halving or tripling them changes nothing above.
//   x_exit_nom, tau_v, dT_fuel_nom: assumed, not RBMK data. Changing them changes the timing,
//            not the story. dT_fuel_nom also sets tau_f, and with it how fast the full-power
//            core swings.

model VoidFeedback "Under the regulator both hold; without it, full power swings and seven percent runs away"
  RbmkLumpedCore full(p0 = 1.0);
  RbmkLumpedCore low(p0 = 0.07);
end VoidFeedback;

model RbmkLumpedCore "Point kinetics with void and fuel-temperature feedback"
  parameter Real p0 = 1.0 "initial power, fraction of nominal";
  parameter Real P_nom(unit = "W") = 3200e6 "rated thermal power";
  // Neutronics
  parameter Real beta = 0.0055 "delayed neutron fraction (DOE handbook)";
  parameter Real Lambda(unit = "s") = 1e-4 "prompt neutron generation time (DOE handbook, upper end)";
  parameter Real lambda(unit = "1/s") = 0.08 "one-group precursor decay constant (DOE handbook)";
  // Feedback
  parameter Real c_void = 0.0225 "reactivity per unit core-average void fraction (INSAG-7)";
  parameter Real alpha_D(unit = "1/K") = -1.2e-5 "fuel temperature coefficient (INSAG-7 Annex II)";
  parameter Real dT_fuel_nom(unit = "K") = 600 "fuel above coolant at full power (assumed)";
  parameter Real tau_f(unit = "s") = 12.5 "fuel thermal time constant: heat capacity (IAEA) x dT_fuel_nom / P_nom";
  parameter Real tau_v(unit = "s") = 1 "void response time constant (assumed)";
  // Coolant at 7 MPa
  parameter Real rho_l(unit = "kg/m3") = 740 "saturated water density";
  parameter Real rho_g(unit = "kg/m3") = 36.5 "saturated steam density";
  parameter Real h_fg(unit = "J/kg") = 1505e3 "latent heat";
  parameter Real cp_l(unit = "J/(kg.K)") = 5400 "water specific heat near saturation";
  parameter Real dT_sub(unit = "K") = 3 "inlet subcooling (INSAG-7, the night)";
  parameter Real x_exit_nom = 0.15 "exit steam quality at full power (assumed); sets the flow";
  parameter Real mdot(unit = "kg/s") = P_nom / (x_exit_nom * h_fg + cp_l * dT_sub) "core flow, held constant";
  // Initial steady state
  parameter Real x0 = max(0, (p0 * P_nom - mdot * cp_l * dT_sub) / (mdot * h_fg)) / 2 "core-average quality";
  parameter Real a0 = x0 * rho_l / (x0 * rho_l + (1 - x0) * rho_g) "core-average void fraction";
  parameter Real T0(unit = "K") = p0 * dT_fuel_nom;
  // The push
  parameter Real rho_push = 0.05 * beta "five cents of reactivity";
  parameter Real t_push(unit = "s") = 10;
  parameter Real d_push(unit = "s") = 2;
  parameter Real t_push2(unit = "s") = 40 "the same push again, after the regulator stops";
  // The automatic power regulator
  parameter Real t_off(unit = "s") = 30 "the regulator's rods stop moving";
  parameter Real kp = 0.01 "reactivity per unit relative power error (assumed)";
  parameter Real ki(unit = "1/s") = 0.02 "reactivity per second per unit relative power error (assumed)";

  Real n(start = p0, fixed = true) "power, fraction of nominal";
  Real c(start = beta * p0 / (Lambda * lambda), fixed = true) "precursors, same units as n";
  Real dT_fuel(unit = "K", start = T0, fixed = true) "fuel above coolant";
  Real a(start = a0, fixed = true) "core-average void fraction";
  Real x_eq "core-average quality the present power would produce";
  Real a_eq "void fraction that quality would produce";
  Real rho_ext "the push";
  Real rho_void "reactivity from steam";
  Real rho_fuel "reactivity from fuel temperature";
  Real rho_ctrl(start = 0, fixed = true) "reactivity from the regulator's rods";
  Real rho "total reactivity";
  Real rho_dollars "total reactivity in units of beta";
  Boolean regulating = time < t_off "the regulator is moving its rods";
  Boolean prompt_critical = rho >= beta "critical on prompt neutrons alone: power limited only by the generation time";
equation
  rho_ext = if (time >= t_push and time < t_push + d_push) or (time >= t_push2 and time < t_push2 + d_push) then rho_push else 0;
  der(rho_ctrl) = if regulating then -kp * der(n) / p0 + ki * (p0 - n) / p0 else 0;
  rho_void = c_void * (a - a0);
  rho_fuel = alpha_D * (dT_fuel - T0);
  rho = rho_ext + rho_ctrl + rho_void + rho_fuel;
  rho_dollars = rho / beta;
  der(n) = (rho - beta) / Lambda * n + lambda * c;
  der(c) = beta / Lambda * n - lambda * c;
  tau_f * der(dT_fuel) = n * dT_fuel_nom - dT_fuel;
  x_eq = max(0, (n * P_nom - mdot * cp_l * dT_sub) / (mdot * h_fg)) / 2;
  a_eq = x_eq * rho_l / (x_eq * rho_l + (1 - x_eq) * rho_g);
  tau_v * der(a) = a_eq - a;
end RbmkLumpedCore;
