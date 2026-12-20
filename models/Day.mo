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

// The power history is given by five parameters whose defaults are the record, so that it can be changed. Any
// parameter with both a min and a max can be changed on chapter 9's page, which builds its controls from this
// file. A changed run is the series' own reasoning, not an account of what happened.

model Day "The margin, 01:06 on 25 April to the test, driven by the recorded power"
  RbmkDayCore core;
  annotation(experiment(StartTime = 0, StopTime = 24.3));
end Day;

model DayWhatIf "Counterfactuals: the series' own reasoning, not an account"
  RbmkDayCore no_hold(t_resume = 12.9) "the reduction resumes at 14:00, not 23:10";
  RbmkDayCore no_fall(P_low = 700) "the night's reduction stops at 700 MW, the planned power";
  RbmkDayCore shut(P_low = 0, P_test = 0) "the reactor is shut down at 00:28";
  RbmkDayCore eps3(fastCut = true, orm0 = 26, helium = true) "INSAG-7 p. 77: from rated power and 26 rods, a fast cut to 250 MW; below 15 rods in about an hour";
  annotation(experiment(StartTime = 0, StopTime = 60));
end DayWhatIf;

function firstReduction "Share of the first reduction done, t hours after 01:06, as recorded (3200 to 1500 MW)"
  input Real t;
  output Real f;
algorithm
  if t < 0.5 then
    f := 400 * t / 0.5 / 1700;
  elseif t < 1.2 then
    f := (400 + 750 * (t - 0.5) / 0.7) / 1700;
  elseif t < 2.1 then
    f := (1150 + 100 * (t - 1.2) / 0.9) / 1700;
  elseif t < 2.68 then
    f := (1250 + 350 * (t - 2.1) / 0.58) / 1700;
  elseif t < 3.12 then
    f := (1600 + 100 * (t - 2.68) / 0.44) / 1700;
  else
    f := 1;
  end if;
end firstReduction;

function secondReduction "Power as a share of the day's, s hours after the reduction resumes, up to the fall (1500 to 720 to 500 MW)"
  input Real s;
  output Real f;
algorithm
  if s < 0 then
    f := 1;
  elseif s < 0.916 then
    f := 1 - 780 * s / 0.916 / 1500;
  else
    f := (720 - 220 * (s - 0.916) / 0.384) / 1500;
  end if;
end secondReduction;

// The core is built from five components, one for each thing that changes the reactivity in the day, joined by two kinds
// of connector: the power the core runs at, and the reactivity each component puts into the core. Each component carries
// its own sources, so that a page can show one component beside the paragraph that explains it.

connector PowerPort "The core's thermal power, as a fraction of rated power (3200 MW)"
  Real n;
end PowerPort;

connector ReactivityPort "Reactivity that one effect has put into the core since 01:06, as a fraction (not in beta)"
  Real rho;
end ReactivityPort;

model Xenon "Iodine-135 and xenon-135, and the reactivity xenon puts in"
  // The iodine and xenon equations of DOE-HDBK-1019/2-93, module 3, pp. 35-36. Fission makes iodine (yield gI, 6%, as
  // tellurium-135) and some xenon directly (gX, 0.3%). Iodine decays into xenon (half-life 6.57 h). Xenon decays
  // (9.10 h), and neutrons burn xenon away, at full power `burn` times as fast as xenon decays. Xenon absorbs neutrons,
  // so more xenon is negative reactivity: its absorption over nu fission neutrons (an APPROXIMATION, see the header).
  // Amounts are in units of the full-power fission rate, so that I and X are at most a few hours' production.
  parameter Real gI = 0.06 "iodine-135 per fission";
  parameter Real gX = 0.003 "xenon-135 per fission, made directly";
  parameter Real lI(unit = "1/h") = log(2) / 6.57 "iodine's decay constant";
  parameter Real lX(unit = "1/h") = log(2) / 9.10 "xenon's decay constant";
  parameter Real burn = 3.6 "at full power, how fast neutrons burn xenon, over xenon's decay";
  parameter Real worth = 1 "xenon's strength as an absorber, against the estimate";
  parameter Real nu = 2.42 "neutrons per fission";
  parameter Real X0 = (gI + gX) / (lX * (1 + burn)) "xenon at steady full power";
  PowerPort power;
  ReactivityPort reactivity;
  Real I(start = gI / lI, fixed = true) "iodine-135";
  Real X(start = X0, fixed = true) "xenon-135";
equation
  der(I) = gI * power.n - lI * I;
  der(X) = gX * power.n + lI * I - lX * X * (1 + burn * power.n);
  reactivity.rho = -worth * burn * lX * (X - X0) / nu;
end Xenon;

model Steam "The steam in the fuel channels, and the reactivity steam puts in"
  // The void coefficient c_void, 2.0e-4 per percent of steam: INSAG-7 Annex II, Table II-I, p. 105. Positive: more steam,
  // more reactivity. The steam fraction by mass at the core outlet is 14.5% at full power (NUREG-1250 Table 2.2) and
  // follows the power over the flow. The average steam fraction by volume comes from a slip model (steam moves `slip`
  // times faster than water, ASSUMED 1.6), with the inlet water's subcooling, which the returning feedwater makes,
  // scaled with the steam made (INSAG-7, p. 7). Steam follows the power at once: in the day's hours that is exact enough.
  parameter Real c_void = 2.0e-4 "void coefficient, per percent of steam";
  parameter Real x_nom = 0.145 "steam by mass at the outlet, full power";
  parameter Real slip = 1.6 "steam's speed over water's";
  parameter Real h_sub = 5400 * 14 / 1505e3 / x_nom "subcooling per unit of steam, over latent heat";
  parameter Real cs = slip * 36.5 / 740 "slip times the density of steam over that of water";
  parameter Real void0 = 100 * (1 / (1 + h_sub)) * (1 / (1 - cs) - cs / (1 - cs) ^ 2 * log((cs + (1 - cs) * x_nom) / cs) / x_nom) "average void at full power, percent";
  PowerPort power;
  ReactivityPort reactivity;
  input Real flowRel "core flow over nominal";
  Real x_out "steam by mass at the core outlet";
  Real x_b "x_out, kept above zero for the logarithm";
  Real void_pct "average void, percent";
equation
  x_out = x_nom * power.n / flowRel;
  x_b = max(x_out, 1e-4);
  void_pct = 100 * (1 / (1 + h_sub)) * (1 / (1 - cs) - cs / (1 - cs) ^ 2 * log((cs + (1 - cs) * x_b) / cs) / x_b);
  reactivity.rho = c_void * (void_pct - void0);
end Steam;

model FuelTemperature "The fuel's temperature, and the reactivity it puts in"
  // The fuel temperature coefficient alpha_f, -1.2e-5 per degree: INSAG-7 Annex II, Table II-I, p. 105. Negative: cooler
  // fuel, more reactivity. The fuel's average temperature above the coolant is dTf at full power (600 K, ASSUMED, as in
  // Night.mo) and follows the power at once: the fuel's time constant is seconds, and the day is hours.
  parameter Real alpha_f(unit = "1/K") = -1.2e-5 "fuel temperature coefficient, per degree";
  parameter Real dTf(unit = "K") = 600 "fuel above coolant at full power";
  PowerPort power;
  ReactivityPort reactivity;
equation
  reactivity.rho = alpha_f * dTf * (power.n - 1);
end FuelTemperature;

model Graphite "The graphite's temperature, and the reactivity it puts in"
  // The graphite temperature coefficient alpha_g, 6e-5 per degree: INSAG-7 Annex II, Table II-I, p. 105. Positive: cooler
  // graphite, less reactivity. 1700 t of graphite (NUREG-1250 Table 2.2), heat capacity 1644 J/(kg K) at 800 K (Butland
  // and Maddison, 1973), 5.5% of the core's heat made in the graphite and 600 to 650 C at full power (NUREG-1250, p. 3-31),
  // so the graphite warms and cools over hours. From 03:45 (t = 2.65) the crew replaced the helium-nitrogen gas around
  // the graphite with nitrogen, which insulates it (GRS-121, Appendix, p. 161): R rises to `resist`, over gasTime, ASSUMED.
  parameter Real alpha_g(unit = "1/K") = 6e-5 "graphite temperature coefficient, per degree";
  parameter Real dTg(unit = "K") = 341 "graphite above coolant at full power";
  parameter Real cpg(unit = "J/(kg.K)") = 1644 "graphite's heat capacity";
  parameter Real P_nom = 3200 "MW";
  parameter Real tau_g(unit = "h") = 1.7e6 * cpg * dTg / (0.055 * P_nom * 1e6) / 3600 "time constant in helium-nitrogen";
  parameter Real resist = 1.6 "how well nitrogen insulates the graphite";
  parameter Real gasTime(unit = "h") = 1.0 "time to change the gas";
  parameter Boolean helium = false "keep the helium-nitrogen gas";
  PowerPort power;
  ReactivityPort reactivity;
  Real Tg(start = dTg, fixed = true) "graphite above coolant, K";
  Real R "thermal resistance, over its helium-nitrogen value";
equation
  R = if helium or time < 2.65 then 1 else if time < 2.65 + gasTime then 1 + (resist - 1) * (time - 2.65) / gasTime else resist;
  tau_g * der(Tg) = dTg * power.n - Tg / R;
  reactivity.rho = alpha_g * (Tg - dTg);
end Graphite;

model Margin "The operational reactivity margin: the rods' worth that balances the other four"
  // At steady power the core is critical, so the rods put in whatever the other effects do not: every reactivity that xenon,
  // steam, fuel and graphite put in since 01:06 is balanced by the rods, and changes the margin by that amount over one
  // rod's worth. One rod is 10.5% (all the control rods, INSAG-7 Table II-I, p. 105) over 211 rods: 0.050%.
  parameter Real orm0 = 31 "margin at the start, rods";
  parameter Real w_rod = 0.105 / 211 "one rod's worth of reactivity";
  ReactivityPort xenon, steam, fuel, graphite;
  Real rods_xe "rods' worth that xenon gave or took since 01:06";
  Real rods_void "the same, steam";
  Real rods_fuel "the same, fuel temperature";
  Real rods_graphite "the same, graphite temperature";
  Real margin "operational reactivity margin, rods";
equation
  rods_xe = xenon.rho / w_rod;
  rods_void = steam.rho / w_rod;
  rods_fuel = fuel.rho / w_rod;
  rods_graphite = graphite.rho / w_rod;
  margin = orm0 + rods_xe + rods_void + rods_fuel + rods_graphite;
end Margin;

model RbmkDayCore "The day's core: the recorded power drives the five components"
  // What the operators and the grid did. The defaults are the record.
  parameter Real T_first(unit = "h", min = 0.5, max = 12) = 3.12 "How long the first reduction takes";
  parameter Real P_half(unit = "MW", min = 800, max = 2400) = 1500 "Power through the day";
  parameter Real t_resume(unit = "h", min = 12.9, max = 36) = 22.067 "When the second reduction starts";
  parameter Real P_low(unit = "MW", min = 0, max = 700) = 30 "Lowest power in the night";
  parameter Real P_test(unit = "MW", min = 0, max = 1000) = 200 "Power the test is run at";
  parameter Boolean fastCut = false "a fast cut from full power to 250 MW at the start, instead of all the above";
  parameter Boolean helium = false "keep the helium-nitrogen gas";
  parameter Real orm0 = 31 "margin at the start, rods";
  // The reactor. Ranges are the uncertainty in each, explained in tools/day.py. They are set here and passed to the components.
  parameter Real P_nom = 3200 "MW";
  parameter Real fissile(min = 0.009, max = 0.016) = 0.012 "Fissile share of the uranium, which sets how fast xenon burns";
  parameter Real perAtom = P_nom * 1e6 / 3.204e-11 / (190e6 / 238 * 6.022e23 * fissile) "fissions per second per fissile atom";
  parameter Real burn = perAtom * 2.6e6 / 582 * 3600 / (log(2) / 9.10) "xenon burnup over decay, at full power";
  parameter Real xeWorth(min = 0.85, max = 1.15) = 1 "Xenon's strength as an absorber, against our estimate";
  parameter Real c_void(min = 1.5e-4, max = 3e-4) = 2.0e-4 "Void coefficient, per percent of steam";
  parameter Real alpha_f(unit = "1/K", min = -1.4e-5, max = -1.0e-5) = -1.2e-5 "Fuel temperature coefficient, per degree";
  parameter Real alpha_g(unit = "1/K", min = 4.5e-5, max = 6.5e-5) = 6e-5 "Graphite temperature coefficient, per degree";
  parameter Real slip(min = 1, max = 2.5) = 1.6 "Steam's speed over water's";
  parameter Real dTf(unit = "K", min = 450, max = 750) = 600 "Fuel above coolant at full power";
  parameter Real dTg(unit = "K", min = 316, max = 366) = 341 "Graphite above coolant at full power";
  parameter Real resist(min = 1, max = 1.8) = 1.6 "How well nitrogen insulates the graphite (1 means the gas is never changed)";
  parameter Real gasTime(unit = "h", min = 0.5, max = 4) = 1.0 "Time to change the gas";
  parameter Real cpg(unit = "J/(kg.K)", min = 1560, max = 1730) = 1644 "Graphite's heat capacity";
  parameter Real w_rod(min = 0.0004, max = 0.00055) = 0.105 / 211 "One rod's worth of reactivity";
  parameter Real P_fall = max(P_low, P_half * secondReduction(1.3)) "power just before the fall, MW";

  Xenon xe(burn = burn, worth = xeWorth);
  Steam steam(c_void = c_void, slip = slip);
  FuelTemperature fuel(alpha_f = alpha_f, dTf = dTf);
  Graphite gr(alpha_g = alpha_g, dTg = dTg, cpg = cpg, P_nom = P_nom, resist = resist, gasTime = gasTime, helium = helium);
  Margin rods(orm0 = orm0, w_rod = w_rod);
  PowerPort power;

  Real s "hours after the second reduction starts";
  Real P_MW "thermal power";
  Real n "power over rated";
  Real flowRel "core flow over nominal";
  // The names the pages and tools/day.py read, kept from the model before it was split.
  Real I_rel "iodine over its value at 01:06";
  Real X_rel "xenon over its value at 01:06";
  Real T_graphite_C "average graphite temperature, C";
  Real void_pct "average void, percent";
  Real rods_xe, rods_void, rods_fuel, rods_graphite, margin;
equation
  s = time - t_resume;
  P_MW = if fastCut then (if time < 0.02 then P_nom - (P_nom - 250) * time / 0.02 else 250)
    elseif s < 0 then P_nom - (P_nom - P_half) * firstReduction(time * 3.12 / T_first)
    elseif s < 1.3 then max(P_low, P_half * secondReduction(s))
    elseif s < 1.32 then P_fall - (P_fall - P_low) * (s - 1.3) / 0.02
    elseif s < 1.395 then P_low
    elseif s < 1.883 then P_low + (max(P_low, P_test) - P_low) * (s - 1.395) / 0.488
    else max(P_low, P_test);
  n = P_MW / P_nom;
  power.n = n;
  flowRel = if not fastCut and s > 1.883 then 1.15 else 1.0;
  steam.flowRel = flowRel;
  connect(power, xe.power);
  connect(power, steam.power);
  connect(power, fuel.power);
  connect(power, gr.power);
  connect(xe.reactivity, rods.xenon);
  connect(steam.reactivity, rods.steam);
  connect(fuel.reactivity, rods.fuel);
  connect(gr.reactivity, rods.graphite);
  I_rel = xe.I * xe.lI / xe.gI;
  X_rel = xe.X / xe.X0;
  T_graphite_C = 284 + gr.Tg;
  void_pct = steam.void_pct;
  rods_xe = rods.rods_xe;
  rods_void = rods.rods_void;
  rods_fuel = rods.rods_fuel;
  rods_graphite = rods.rods_graphite;
  margin = rods.margin;
end RbmkDayCore;
