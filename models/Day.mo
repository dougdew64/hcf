// How Chernobyl Failed: Chernobyl Unit 4, 25 and 26 April 1986, from 01:06 to the test.
//
// Why the operational reactivity margin, the rods' worth still in the core, fell from 31 rods to 13,
// recovered to 26, and then fell to 6 to 8. Time is in HOURS after 01:06 on 25 April:
//   t = 0      01:06  power reduction begins          t = 12.9    14:00  the grid's request
//   t = 2.68   03:47  half power                      t = 22.067  23:10  reduction resumes
//   t = 6.067  07:10  margin logged at 13.2 rods      t = 23.367  00:28  the fall to 30 MW
//                                                     t = 24.3    01:24  the test is under way
//
// The run is driven by the recorded power. At steady power the core is critical, so whatever
// reactivity the core loses the operators give back by withdrawing rods. The model adds up four losses
// and gains and converts the sum to rods. NOTHING IS FITTED TO THE MARGIN. Only the starting value, 31
// rods, is taken from the log; every later logged margin is a test of the model:
//   "at around 03:00"                      fell below 26    INSAG-7 Annex I, 1-4.7.1, p. 71
//   about 07:00                            fell to 15       the same
//   07:10                                  13.2             Annex I, Table I-I, p. 53
//   about 07:00 to 13:30                   15 or less       Annex I, 1-4.7.1, p. 71; 1-4.7.8, p. 78
//   15:20                                  16.8             Annex I, Table I-I, p. 53
//   23:10                                  26               the same
//   01:22:30                               6 to 8           Annex II, Table II-III, p. 113 (a later
//                                                           calculation from the recorded data)
//
// The four terms, each relative to 01:06:
//   rho_xe    xenon-135: the iodine and xenon equations of DOE-HDBK-1019/2-93, module 3, pp. 35-36
//   rho_void  steam in the core: less steam takes reactivity away (positive void coefficient)
//   rho_fuel  fuel temperature: cooler fuel gives reactivity back (negative coefficient)
//   rho_gr    graphite temperature: cooler graphite takes reactivity away (positive coefficient)
//
// Where the numbers come from:
//   power     INSAG-7 Annex I, Table I-I, p. 53: 3200 MW at 01:06, 1600 at 03:47, 1500 from 04:13,
//             reduction resumed 23:10, 720 at 00:05, about 500 falling to 30 at 00:28, 200 at 01:03; a
//             pause of 4 to 5 min at the bottom (Annex II, Table II-III, p. 112). Between 01:06 and
//             03:47, read by eye from Annex II Fig. II-3, p. 117, with about 2000 MW at 03:00 (Annex I,
//             p. 71). Straight lines between the points.
//   gI, gX    Fission yields 6% (iodine, as tellurium-135) and 0.3%; half-lives 6.57 h and 9.10 h:
//             DOE-HDBK-1019/2-93, module 3, p. 35.
//   burn      At full power, how fast neutrons destroy xenon, as a multiple of its decay. No source
//             gives the RBMK's flux, so it is worked out: fissions per second (3200 MW at 200 MeV) over
//             fissile atoms (190 t of uranium, NUREG-1250 Table 2.2, at 1.2% fissile) gives the fission
//             rate per atom, and the ratio of cross-sections, 2.6e6 b to 582 b (the handbook, module 3
//             p. 35 and module 2), gives xenon's. The 1.2% is an ESTIMATE, for 2.0% fuel burned to about
//             10 MWd/kg on average (INSAG-7 Annex II).
//   nu        2.42 neutrons per fission (uranium-235; the handbook, module 2). Xenon's reactivity is
//             its absorption over nu times the fission cross-section: an APPROXIMATION that leaves out
//             fast fission and resonance capture.
//   c_void    2.0e-4 per percent; alpha_f -1.2e-5 and alpha_g 6e-5 per degree: INSAG-7 Annex II,
//             Table II-I, p. 105 (at the working point).
//   x_nom     14.5% steam by mass at the core outlet; 270 C in, 284 C out: NUREG-1250 Table 2.2.
//             Inlet subcooling scales with steam made, since the feedwater makes it (INSAG-7, p. 7).
//   slip      Steam moves faster than water. Set to 1.6 so that the full-power average void is about a
//             third, between DOE/NE-0076's 25% (p. D-8) and 41%; ASSUMED.
//   flow      Six pumps at the normal rate until 01:03, then eight, 15% more (INSAG-7 Table I-I and
//             p. 64: 56,000 m3/h). Throttling at low power is not recorded, so it is left out.
//   dTf       Average fuel above coolant at full power, 600 K: ASSUMED, as in Night.mo.
//   dTg       Average graphite above coolant at full power, 341 K: 600 to 650 C (NUREG-1250, p. 3-31)
//             over 284 C. Heat made in graphite, 5.5% of core power (the same page).
//   m, cp     1700 t of graphite (NUREG-1250 Table 2.2), 1644 J/(kg K) at 800 K: Butland and Maddison
//             (1973), in the NIST Chemistry WebBook.
//   gas       At 03:45 the crew began replacing the helium-nitrogen gas in the graphite with nitrogen,
//             which insulates it. GRS-121 (Appendix, p. 161) puts the effect at 1 to 1.5 beta of
//             absorption. At 1500 MW that is about 100 K hotter graphite, so 1.6 times the thermal
//             resistance. Taken to finish in an hour: ASSUMED.
//   w_rod     One rod: 10.5% (INSAG-7 Table II-I, all control rods, p. 105) over 211 rods = 0.050%.
//
// What the model leaves out. The core is one point: no axial or radial shape, though a rod's worth
// depends on where the flux is. The coefficients are held constant, though the void coefficient grew as
// the rods came out. Steam pressure, feedwater swings and fuel burnup are left out.
// Xenon's effect is strongest where the flux is highest, which one average flux misses.

model Day "The margin, 01:06 on 25 April to the test, driven by the recorded power"
  RbmkDayCore core(scenario = 1);
  annotation(experiment(StartTime = 0, StopTime = 24.3));
end Day;

model DayWhatIf "Counterfactuals: the series' own reasoning, not an account"
  RbmkDayCore logged(scenario = 1) "the recorded power; after 24.3 h, 200 MW continued, which did not happen";
  RbmkDayCore no_hold(scenario = 2) "the reduction resumes at 14:00, not 23:10";
  RbmkDayCore no_fall(scenario = 3) "the night's reduction stops at 700 MW, the planned power";
  RbmkDayCore shut(scenario = 4) "the reactor is shut down at 00:28";
  RbmkDayCore eps3(scenario = 5, orm0 = 26, helium = true) "INSAG-7 p. 77: from rated power and 26 rods, a fast cut to 250 MW; below 15 rods in about an hour";
  annotation(experiment(StartTime = 0, StopTime = 60));
end DayWhatIf;

function recordedPower "Thermal power, MW, t hours after 01:06 on 25 April 1986"
  input Real t;
  output Real p;
algorithm
  if t < 0.5 then
    p := 3200 - 400 * t / 0.5;
  elseif t < 1.2 then
    p := 2800 - 750 * (t - 0.5) / 0.7;
  elseif t < 2.1 then
    p := 2050 - 100 * (t - 1.2) / 0.9;
  elseif t < 2.68 then
    p := 1950 - 350 * (t - 2.1) / 0.58;
  elseif t < 3.12 then
    p := 1600 - 100 * (t - 2.68) / 0.44;
  elseif t < 22.067 then
    p := 1500;
  elseif t < 22.983 then
    p := 1500 - 780 * (t - 22.067) / 0.916;
  elseif t < 23.367 then
    p := 720 - 220 * (t - 22.983) / 0.384;
  elseif t < 23.387 then
    p := 500 - 470 * (t - 23.367) / 0.02;
  elseif t < 23.462 then
    p := 30;
  elseif t < 23.95 then
    p := 30 + 170 * (t - 23.462) / 0.488;
  else
    p := 200;
  end if;
end recordedPower;

model RbmkDayCore "Iodine, xenon, steam, fuel and graphite, and the rods' worth that balances them"
  parameter Integer scenario = 1;
  parameter Boolean helium = false "keep the helium-nitrogen gas";
  parameter Real orm0 = 31 "margin at the start, rods";
  parameter Real P_nom = 3200 "MW";
  parameter Real gI = 0.06;
  parameter Real gX = 0.003;
  parameter Real lI(unit = "1/h") = log(2) / 6.57;
  parameter Real lX(unit = "1/h") = log(2) / 9.10;
  parameter Real fissile = 0.012 "fissile fraction of the uranium (estimate)";
  parameter Real perAtom = P_nom * 1e6 / 3.204e-11 / (190e6 / 238 * 6.022e23 * fissile) "fissions per second per fissile atom";
  parameter Real burn = perAtom * 2.6e6 / 582 * 3600 / lX "xenon burnup over decay, at full power";
  parameter Real nu = 2.42;
  parameter Real c_void = 2.0e-4 "per percent void";
  parameter Real alpha_f = -1.2e-5;
  parameter Real alpha_g = 6e-5;
  parameter Real x_nom = 0.145;
  parameter Real h_sub = 5400 * 14 / 1505e3 / x_nom "subcooling per unit of steam, over latent heat";
  parameter Real slip = 1.6;
  parameter Real cs = slip * 36.5 / 740;
  parameter Real dTf = 600;
  parameter Real dTg = 341;
  parameter Real resist = 1.6 "thermal resistance of the graphite in nitrogen, over helium-nitrogen";
  parameter Real gasTime(unit = "h") = 1.0 "time to change the gas (assumed)";
  parameter Real tau_g(unit = "h") = 1.7e6 * 1644 * dTg / (0.055 * P_nom * 1e6) / 3600 "graphite time constant in helium-nitrogen";
  parameter Real w_rod = 0.105 / 211 "one rod's reactivity";
  parameter Real X0 = (gI + gX) / (lX * (1 + burn)) "equilibrium xenon at full power";
  parameter Real void0 = 100 * (1 / (1 + h_sub)) * (1 / (1 - cs) - cs / (1 - cs) ^ 2 * log((cs + (1 - cs) * x_nom) / cs) / x_nom);

  Real I(start = gI / lI, fixed = true) "iodine-135, per unit of full-power fission rate";
  Real X(start = X0, fixed = true) "xenon-135, the same units";
  Real Tg(start = dTg, fixed = true) "graphite above coolant, K";
  Real P_MW "thermal power";
  Real n "power over rated";
  Real flowRel "core flow over nominal";
  Real x_out "steam by mass at the core outlet";
  Real x_b "x_out, kept above zero for the logarithm";
  Real void_pct "average void, percent";
  Real R "graphite's thermal resistance, over its helium-nitrogen value";
  Real I_rel "iodine over its value at 01:06";
  Real X_rel "xenon over its value at 01:06";
  Real T_graphite_C "average graphite temperature, C";
  Real rods_xe "rods' worth that xenon gave or took since 01:06";
  Real rods_void "the same, steam";
  Real rods_fuel "the same, fuel temperature";
  Real rods_graphite "the same, graphite temperature";
  Real margin "operational reactivity margin, rods";
equation
  P_MW = if scenario == 1 then recordedPower(time)
    else if scenario == 2 then (if time < 12.9 then recordedPower(time) else recordedPower(time + 9.167))
    else if scenario == 3 then max(700, recordedPower(time))
    else if scenario == 4 then (if time < 23.367 then recordedPower(time) else 0)
    else (if time < 0.02 then P_nom - (P_nom - 250) * time / 0.02 else 250);
  n = P_MW / P_nom;
  der(I) = gI * n - lI * I;
  der(X) = gX * n + lI * I - lX * X * (1 + burn * n);
  I_rel = I * lI / gI;
  X_rel = X / X0;
  flowRel = if (scenario == 1 or scenario == 3) and time > 23.95 then 1.15 else if scenario == 2 and time > 14.783 then 1.15 else 1.0;
  x_out = x_nom * n / flowRel;
  x_b = max(x_out, 1e-4);
  void_pct = 100 * (1 / (1 + h_sub)) * (1 / (1 - cs) - cs / (1 - cs) ^ 2 * log((cs + (1 - cs) * x_b) / cs) / x_b);
  R = if helium or time < 2.65 then 1 else if time < 2.65 + gasTime then 1 + (resist - 1) * (time - 2.65) / gasTime else resist;
  tau_g * der(Tg) = dTg * n - Tg / R;
  T_graphite_C = 284 + Tg;
  rods_xe = -burn * lX * (X - X0) / nu / w_rod;
  rods_void = c_void * (void_pct - void0) / w_rod;
  rods_fuel = alpha_f * dTf * (n - 1) / w_rod;
  rods_graphite = alpha_g * (Tg - dTg) / w_rod;
  margin = orm0 + rods_xe + rods_void + rods_fuel + rods_graphite;
end RbmkDayCore;
