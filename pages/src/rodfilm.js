// The day's film of the control rods, for chapters 10 and 13, the night's version of chapter 6's film. With BUTTON (chapter 13) the film
// goes on past the emergency button; without it (chapter 10), the film stops when the operators are ready to start the test. Needs day.js, scram.js
// and conditions.js: the conditions named in 1983 light as the day's record shows them. A page may give its own captions for the day (RODACTS)
// and a verdict to follow the seconds after the button (VERDICT: [[title, text], ...]).
const hv = rodView($("#hcore"), {h: w => Math.max(170, Math.min(320, w * .3)), labels: true});
const LEG = [[0, 0], [1.5, 0], [8, 6.6], [14, 12.9], [19, 22.067], [23.5, 23.367], [25, 23.5], [29, END], [33, END]], PRESS = 33, SLOW = .55, SEC = BUTTON ? PRESS + 7 / SLOW + 3 : PRESS;
const VER = typeof VERDICT === "undefined" ? [] : VERDICT, VS = VER.map((_, i) => SEC + 1 + i * 1.2), DAYLEN = VER.length ? VS.at(-1) + 1 : SEC;
const cond = conditions($("#hcond"));
const dayAt = f => at(LEG.map(q => q[0]), LEG.map(q => q[1]), f);
const ACTS = typeof RODACTS !== "undefined" ? RODACTS : [[0, "The reactor is at full power. The margin is 31 rods, which means that about 100 of the 211 rods are partly inserted."],
  [1.5, "The operators lower the target of the automatic regulators, and the regulators insert rods, by an amount too small to see here, until the power falls to half. Then xenon builds up, putting negative reactivity into the core, and the operators withdraw rods to hold the power."],
  [8, "The xenon has passed its peak. Neutrons and decay now remove xenon faster than iodine supplies xenon. Reactivity rises, and the operators insert rods again."],
  [14, "The grid controller refuses to allow a further reduction, and the test must wait. For nine more hours the reactor burns away xenon, and the operators insert more rods."],
  [19, "The operators lower the regulators’ target again. The power falls, xenon builds up, the steam collapses, the graphite cools, and the operators withdraw rods a second time."],
  [23.5, "The power has fallen much too far, to 30 megawatts. The operators withdraw still more rods to raise the power, and reach only 200 megawatts."],
  [29, "The operators are ready to start the test. Of the 211 rods, 164 are not inserted at all. Look at the bottom: under each withdrawn rod stand 1.25 meters of water. At only 200 megawatts, the fuel channels hold almost no steam."]];
const hazeOf = x => Math.max(0, Math.min(.42, (x - .97) * 1.35));
const heroDraw = f => {
  const t = dayAt(f), m = t >= END - .01 ? 7 : at(T, d.m, t), q = Math.min(7, Math.max(0, (f - PRESS) * SLOW)), dz = .4 * q, pw = at(POW[0], POW[1], q), rise = Math.max(0, Math.log(pw / .0625) / Math.log(3.54 / .0625)), out = Math.min(1, dz / 1.25), X = at(T, d.X, t);
  hv.set(depths(m).map(v => v + dz), {down: dz, haze: hazeOf(X), heat: q ? .9 * rise : 0, steam: q > 2.6 ? Math.max(0, (rise - .25) / .75) : 0});
  const a = ACTS.filter(a => a[0] <= f).at(-1), v = VER.length && f >= VS[0] - 1e-9 ? VER[VS.filter(x => x <= f + 1e-9).length - 1] : null;
  cond(q > 0 ? D2 + H(1, 23, 40) + q / 3600 : t + 1.1);
  const MW = (Math.round(pw * 320) * 10).toLocaleString("en"), pushed = Math.round(Math.min(1.25, dz) * 100);
  $("#hsay").innerHTML = v ? `<b>${v[0]}</b>${v[1]}` : q > 0 ? `<b>${q.toFixed(1)} seconds after the emergency button</b>` + (q < 1.6 ? `The rods start down, and the displacers have pushed ${pushed} of the 125 centimeters of water out of the bottom of the core. At first the power dips slightly, as the absorbers enter at the top.`
    : q < 3.1 ? `The displacers have pushed out ${pushed} of the 125 centimeters of water. The insertion of the rods is now adding positive reactivity at the bottom of the core, and the power is rising.`
    : q < 4.6 ? "The water below the displacers is gone, and graphite is in its place. The power is climbing at the bottom of the core, and the hot water in the fuel channels there begins to boil."
    : q < 6.85 ? "Steam adds more reactivity, so the power climbs faster, and the added power makes more steam. The shutdown has not shut the reactor down."
    : "The reactor passes prompt criticality. The power is more than three times full power and still climbing. Soon afterward the fuel breaks apart.")
    : `<b>${date(t)}, ${clock(t)}</b>${a[1]}`;
  const P = q ? pw * 3200 : at(T, d.P, t), rho = at(RHO[0], RHO[1], q);
  $("#gP").textContent = q ? MW + " MW" : Math.round(P).toLocaleString("en") + " MW"; $("#gX").textContent = Math.round(X * 100) + "%";
  $("#gMn").textContent = q ? "Reactivity" : "Margin"; $("#gM").textContent = q ? (rho > 0 ? "+" : "") + minus(rho.toFixed(1)) + " beta" : (t >= END - .01 ? "6 to 8" : Math.round(m)) + " rods";
  $("#bP").style.setProperty("--v", Math.min(1, P / 3200)); $("#bP").style.setProperty("--c", q > 1.6 ? "var(--alarm)" : "#f2f4f4"); $("#bX").style.setProperty("--v", X / 1.4);
  $("#bM").style.setProperty("--v", q ? Math.max(0, rho) : m / 31); $("#bM").style.setProperty("--c", q && rho > 0 ? "var(--alarm)" : "#f2f4f4");
};
hv.label("The core from the side, with its control rods. Play the film to see the operators withdraw the rods, insert them, and withdraw them again" + (BUTTON ? ", and what an emergency shutdown does to the water at the bottom." : "."));
film($("#hfilm"), {name: BUTTON ? "The day, then the emergency button" : "The day, until the test", length: DAYLEN, stops: [...ACTS.map(a => a[0]), ...(BUTTON ? [.02, 1.6, 3.1, 4.6, 6.85].map(q => PRESS + q / SLOW) : []), ...VS], read: () => $("#hsay").textContent,  draw: heroDraw, auto: true, still: 31, watch: $("#hcore"), say: f => f >= (VS[0] ?? Infinity) ? "INSAG-7's verdict" : f > PRESS ? "After the emergency button" : clock(dayAt(f))});
