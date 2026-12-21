// How Chernobyl Failed: the components the series' models of the RBMK are built from.
//
// Each component is one thing that changes the reactor's reactivity or carries its heat, with its own sources, so that a
// page can show one component beside the paragraph that explains it. The models join them:
//   Day.mo       the hours from 01:06 on 25 April to the test: Xenon, Steam, FuelTemperature, Graphite and Margin
//   WayOut.mo    chapter 22's slow shutdown: Day.mo's core, and Xenon and Graphite again for the reactor left to itself
//   Night.mo     the last fifty seconds: Neutrons, Fuel and Boiling, with the night's rods and stand-in (in Night.mo)
//   Push.mo      the same push at 200 MW and at full power: Neutrons, Fuel and ChannelBoiling
//
// They are joined by three kinds of connector: the core's power, the reactivity one effect puts into the core, and the
// heat that reaches the water. In the hours the fuel and the steam follow the power at once (FuelTemperature, Steam). In
// the seconds they cannot: heat made in the fuel takes about 12 s to reach the water, so the night's components carry the
// fuel's temperature and the steam as states (Fuel, Boiling, ChannelBoiling).
//
// The night's steam and the push's steam are worked out differently, as they were before the models shared components:
// Boiling takes the void at the channel's average steam fraction, with no slip and DOE/NE-0076's void coefficient per unit
// void; ChannelBoiling averages the void along the channel with steam moving faster than water, as Day.mo's Steam does,
// with INSAG-7's coefficient per percent. Making them one would change the night's results, and the chapters with them.
//
// To run a model, give Rumoca this file as well:
//   rumoca sim models/Night.mo -m Night --source-root models/Rbmk.mo
// or set MODELICAPATH to this folder. The tools do this themselves.

package Rbmk "Components of the series' RBMK models"

  connector PowerPort "The core's thermal power, as a fraction of rated power (3200 MW)"
    Real n;
  end PowerPort;

  connector ReactivityPort "Reactivity that one effect has put into the core since the start, as a fraction (not in beta)"
    Real rho;
  end ReactivityPort;

  connector HeatPort "Heat reaching the water in the channels"
    Real Q(unit = "W");
  end HeatPort;

  function uo2Cp "Heat capacity of solid UO2, J/(mol K): IAEA-TECDOC-1496 eq. 2"
    input Real T "K";
    output Real cp;
  protected
    Real C1 = 81.613;
    Real th = 548.68;
    Real C2 = 2.285e-3;
    Real C3 = 2.360e7;
    Real Ea = 18531.7;
  algorithm
    cp := C1 * th ^ 2 * exp(th / T) / (T ^ 2 * (exp(th / T) - 1) ^ 2) + 2 * C2 * T + C3 * Ea * exp(-Ea / T) / T ^ 2;
  end uo2Cp;

  function uo2H "Enthalpy of solid UO2 above 298.15 K, J/mol: IAEA-TECDOC-1496 eq. 1"
    input Real T "K";
    output Real H;
  protected
    Real C1 = 81.613;
    Real th = 548.68;
    Real C2 = 2.285e-3;
    Real C3 = 2.360e7;
    Real Ea = 18531.7;
  algorithm
    H := C1 * th * (1 / (exp(th / T) - 1) - 1 / (exp(th / 298.15) - 1)) + C2 * (T ^ 2 - 298.15 ^ 2) + C3 * exp(-Ea / T);
  end uo2H;

  function channelVoid "Average void along a heated channel, percent, with steam moving faster than water"
    // Uniform heating: the water first heats to boiling over a share of the channel, then boils with its steam fraction rising
    // in a straight line to x at the outlet. z is the heat to bring the water to boiling over the heat that makes the steam,
    // so the boiling part is 1/(1+z) of the channel. Along the boiling part the void at steam fraction q is
    // q / (q + cs (1 - q)), where cs is the slip times steam's density over water's; this is its average, worked out exactly.
    input Real x "steam by mass at the outlet, above zero";
    input Real z "heat to reach boiling over heat to make the steam";
    input Real cs "slip times the density of steam over that of water";
    output Real v "average void, percent";
  algorithm
    v := 100 / (1 + z) * (1 / (1 - cs) - cs / (1 - cs) ^ 2 * log((cs + (1 - cs) * x) / cs) / x);
  end channelVoid;

  // The hours: Day.mo and WayOut.mo.

  model Xenon "Iodine-135 and xenon-135, and the reactivity xenon puts in"
    // The iodine and xenon equations of DOE-HDBK-1019/2-93, module 3, pp. 35-36. Fission makes iodine (yield gI, 6%, as
    // tellurium-135) and some xenon directly (gX, 0.3%). Iodine decays into xenon (half-life 6.57 h). Xenon decays
    // (9.10 h), and neutrons burn xenon away, at full power `burn` times as fast as xenon decays. Xenon absorbs neutrons,
    // so more xenon is negative reactivity: its absorption over nu fission neutrons (an APPROXIMATION, see Day.mo's header).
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

  model Steam "The steam in the fuel channels, following the power at once, and the reactivity steam puts in"
    // The void coefficient c_void, 2.0e-4 per percent of steam: INSAG-7 Annex II, Table II-I, p. 105. Positive: more steam,
    // more reactivity. The steam fraction by mass at the core outlet is 14.5% at full power (NUREG-1250 Table 2.2) and
    // follows the power over the flow. The average steam fraction by volume comes from channelVoid (steam moves `slip`
    // times faster than water, ASSUMED 1.6), with the inlet water's subcooling, which the returning feedwater makes,
    // scaled with the steam made (INSAG-7, p. 7). Steam follows the power at once: in the day's hours that is exact enough.
    parameter Real c_void = 2.0e-4 "void coefficient, per percent of steam";
    parameter Real x_nom = 0.145 "steam by mass at the outlet, full power";
    parameter Real slip = 1.6 "steam's speed over water's";
    parameter Real h_sub = 5400 * 14 / 1505e3 / x_nom "subcooling per unit of steam, over latent heat";
    parameter Real cs = slip * 36.5 / 740 "slip times the density of steam over that of water";
    parameter Real void0 = channelVoid(x_nom, h_sub, cs) "average void at full power, percent";
    PowerPort power;
    ReactivityPort reactivity;
    input Real flowRel "core flow over nominal";
    Real x_out "steam by mass at the core outlet";
    Real x_b "x_out, kept above zero for the logarithm";
    Real void_pct "average void, percent";
  equation
    x_out = x_nom * power.n / flowRel;
    x_b = max(x_out, 1e-4);
    void_pct = channelVoid(x_b, h_sub, cs);
    reactivity.rho = c_void * (void_pct - void0);
  end Steam;

  model FuelTemperature "The fuel's temperature, following the power at once, and the reactivity it puts in"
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

  // The seconds: Night.mo, NightPowers.mo, Push.mo.

  model Neutrons "The chain reaction: the power, from the total reactivity, with six groups of delayed neutrons"
    // Point kinetics: the whole core is one point. Each fission's prompt neutrons cause the next generation of fissions
    // within Lambda, 0.77 ms. A share beta, 0.0048, of the neutrons comes later, from fission products that decay, in six
    // groups with their own half-lives: DOE/NE-0076, Appendix F (PDF page 165) for beta and Lambda, from a WIMS calculation,
    // and Table 8, p. 6-39 (PDF page 82) for the groups; NUREG-1250 gives the same beta and Lambda. Below one beta of
    // reactivity the delayed neutrons pace the chain reaction, and the power can grow only as fast as they arrive; at one
    // beta the prompt neutrons alone keep it going, and the power grows on the scale of Lambda.
    parameter Real n0 = 1 / 16 "power at the start, fraction of rated";
    parameter Real beta = 0.0048 "delayed neutron fraction";
    parameter Real Lambda(unit = "s") = 0.77e-3 "prompt neutron generation time";
    parameter Real share[6] = {0.033, 0.219, 0.196, 0.395, 0.115, 0.042} "the delayed neutrons' groups, shares of beta";
    parameter Real lam[6] = {0.0124, 0.0305, 0.111, 0.301, 1.14, 3.01} "their decay constants, 1/s";
    ReactivityPort reactivity "the total, every effect added";
    PowerPort power;
    Real n(start = n0, fixed = true) "power, fraction of rated";
    Real c[6](start = {share[i] * beta * n0 / (Lambda * lam[i]) for i in 1:6}, each fixed = true) "the delayed neutrons' sources, in the units of n";
  equation
    der(n) = (reactivity.rho - beta) / Lambda * n + lam * c;
    for i in 1:6 loop
      der(c[i]) = share[i] * beta / Lambda * n - lam[i] * c[i];
    end for;
    power.n = n;
  end Neutrons;

  model Fuel "The fuel: its temperature, the heat it passes to the water, and the reactivity its temperature puts in"
    // Heat is made in the fuel, and "must be conducted to the coolant from the fuel" (DOE/NE-0076, p. C-9): the fuel warms
    // until it passes on what it makes. It passes heat in proportion to how far it is above the coolant: dT_nom, 600 K at
    // full power, ASSUMED, which makes the heat reach the water about 12 s late. A small share, direct (5%, ASSUMED), is made
    // in the water itself and reaches it at once. 215 t of uranium dioxide (DOE/NE-0076 Table 3, PDF page 46), whose heat
    // capacity and stored energy are IAEA-TECDOC-1496 (2006), p. 25, equations 1 and 2. The fuel temperature coefficient,
    // -1.2e-5 per degree: INSAG-7 Annex II, Table II-I; NUREG-1250 Table 2.4. Negative: hotter fuel, less reactivity.
    // The stored energy is checked against two thresholds: 920 J/g (220 cal/g), where INSAG-7 (Annex I, 1-4.6.3, p. 67)
    // says fuel begins to break up, which applies to the hottest fuel, not the average; and 1242 J/g, where the DOE team
    // estimated the fuel failed (DOE/NE-0076 Table 3, PDF page 46). After `failed`, the numbers are not an account of anything.
    parameter Real P_nom(unit = "W") = 3200e6 "rated thermal power";
    parameter Real n0 = 1 / 16 "power at the start, fraction of rated";
    parameter Real alpha_f(unit = "1/K") = -1.2e-5 "fuel temperature coefficient";
    parameter Real m_fuel(unit = "kg") = 215e3 "uranium dioxide in the core";
    parameter Real M_UO2(unit = "kg/mol") = 0.27003 "molar mass of UO2";
    parameter Real T_c(unit = "K") = 558 "coolant at saturation";
    parameter Real dT_nom(unit = "K") = 600 "average fuel above coolant at full power (assumed)";
    parameter Real G(unit = "W/K") = P_nom / dT_nom "heat flow from fuel to coolant per degree";
    parameter Real direct = 0.05 "share of the heat made in the water (assumed)";
    parameter Real h_breaking = 920 "J/g: INSAG-7's onset of fuel disintegration (220 cal/g)";
    parameter Real h_fail = 1242 "J/g: DOE's estimated fuel energy at failure";
    parameter Real T_f0(unit = "K") = T_c + dT_nom * n0 "average fuel temperature at the start";
    PowerPort power;
    ReactivityPort reactivity;
    HeatPort heat "the heat reaching the water";
    Real T_f(unit = "K", start = T_f0, fixed = true) "average fuel temperature";
    Real h "average energy stored in the fuel above 298 K, J/g";
    Boolean breaking = h >= h_breaking "average fuel at INSAG-7's onset of disintegration";
    Boolean failed = h >= h_fail "average fuel at the DOE's failure estimate: after this, not an account";
  equation
    m_fuel / M_UO2 * uo2Cp(T_f) * der(T_f) = (1 - direct) * (power.n * P_nom - G * (T_f - T_c));
    heat.Q = direct * power.n * P_nom + (1 - direct) * G * (T_f - T_c);
    reactivity.rho = alpha_f * (T_f - T_f0);
    h = uo2H(T_f) / (M_UO2 * 1000);
  end Fuel;

  model Boiling "The night's steam: the void follows the heat reaching the water, and puts in reactivity"
    // The heat reaching the water first brings the inlet water to boiling, dT_sub below it (3 K: INSAG-7 Annex I, p. 64),
    // then makes steam. The steam fraction by mass at the outlet is what is left over the latent heat; the channel's average
    // is taken as half of it, and its void as that of steam and water mixed at that fraction, at 7 MPa (the steam tables;
    // the drums were at 6.3 MPa, DOE/NE-0076 Table 2). The void reaches its new value within tau_v (1 s, ASSUMED). Less flow,
    // the same heat: more steam. The void coefficient, 0.03 per unit void "at the start of the Chernobyl-4 accident
    // sequence": DOE/NE-0076, PDF page 23 (NUREG-1250: 2 to 3 x 10^-4 per percent at test conditions). Positive.
    parameter Real Q0(unit = "W") = 200e6 "heat reaching the water at the start";
    parameter Real mdot0(unit = "kg/s") = 12000 "core flow at the start";
    parameter Real cp_l(unit = "J/(kg.K)") = 5400 "water specific heat near saturation";
    parameter Real dT_sub(unit = "K") = 3 "inlet subcooling";
    parameter Real h_fg(unit = "J/kg") = 1505e3 "latent heat";
    parameter Real rho_l(unit = "kg/m3") = 740 "saturated water density";
    parameter Real rho_g(unit = "kg/m3") = 36.5 "saturated steam density";
    parameter Real tau_v(unit = "s") = 1 "steam fraction response time (assumed)";
    parameter Real c_void = 0.03 "reactivity per unit core-average void fraction";
    parameter Real x0 = max(0, (Q0 - mdot0 * cp_l * dT_sub) / (mdot0 * h_fg)) / 2 "core-average quality at the start";
    parameter Real a0 = x0 * rho_l / (x0 * rho_l + (1 - x0) * rho_g) "core-average void fraction at the start";
    HeatPort heat;
    ReactivityPort reactivity;
    input Real flow_frac "core flow, fraction of the flow at the start";
    Real a(start = a0, fixed = true) "core-average void fraction";
    Real x_eq "core-average quality the present heat and flow would produce";
    Real a_eq "void fraction that quality would produce";
  equation
    x_eq = max(0, (heat.Q - flow_frac * mdot0 * cp_l * dT_sub) / (flow_frac * mdot0 * h_fg)) / 2;
    a_eq = x_eq * rho_l / (x_eq * rho_l + (1 - x_eq) * rho_g);
    tau_v * der(a) = a_eq - a;
    reactivity.rho = c_void * (a - a0);
  end Boiling;

  model ChannelBoiling "Push.mo's steam: Day.mo's steam, following the heat reaching the water instead of the power"
    // Day.mo's Steam, with two changes for seconds: the steam follows the heat reaching the water, through the fuel, and
    // reaches its new value within tau_v (1 s, ASSUMED). The flow is the full-power normal rate. The inlet water's margin below
    // boiling is 14 K at full power, in proportion to the starting power, and held there: the feedwater takes far longer
    // than these seconds to change it. 14.5% outlet steam at full power (NUREG-1250 Table 2.2); slip 1.6 (ASSUMED); the
    // void coefficient 2.0e-4 per percent of steam: INSAG-7 Annex II, Table II-I, p. 105.
    parameter Real P_nom(unit = "W") = 3200e6 "rated thermal power";
    parameter Real n0 = 1 / 16 "power at the start, fraction of rated";
    parameter Real c_void = 2.0e-4 "void coefficient, per percent of steam";
    parameter Real tau_v(unit = "s") = 1 "steam fraction response time (assumed)";
    parameter Real slip = 1.6 "steam's speed over water's";
    parameter Real x_nom = 0.145 "steam by mass at the outlet, full power";
    parameter Real dT_full(unit = "K") = 14 "inlet subcooling at full power";
    parameter Real cp_l(unit = "J/(kg.K)") = 5400 "water specific heat near saturation";
    parameter Real h_fg(unit = "J/kg") = 1505e3 "latent heat";
    parameter Real cs = slip * 36.5 / 740 "slip times the density of steam over that of water";
    parameter Real mdot(unit = "kg/s") = P_nom / (cp_l * dT_full + x_nom * h_fg) "core flow";
    parameter Real sub(unit = "J/kg") = cp_l * dT_full * n0 "heat to bring the inlet water to boiling";
    parameter Real x0 = (n0 * P_nom / mdot - sub) / h_fg "steam by mass at the outlet, at the start";
    parameter Real void0 = channelVoid(x0, sub / h_fg / x0, cs) "average void at the start, percent";
    HeatPort heat;
    ReactivityPort reactivity;
    Real v(start = void0, fixed = true) "steam, percent of the channels";
    Real x "steam by mass at the outlet";
  equation
    x = max(1e-6, (heat.Q / mdot - sub) / h_fg);
    tau_v * der(v) = channelVoid(x, sub / h_fg / x, cs) - v;
    reactivity.rho = c_void * (v - void0);
  end ChannelBoiling;

end Rbmk;
