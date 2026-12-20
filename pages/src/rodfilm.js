// The day's film of the control rods, for The rods and the margin: it stops when the operators are ready to start the test.
// Needs day.js and scram.js.
const hv = rodView($("#hcore"), {h: w => Math.max(170, Math.min(320, w * .3)), labels: true});
const LEG = [[0, 0], [1.5, 0], [8, 6.6], [14, 12.9], [19, 22.067], [23.5, 23.367], [25, 23.5], [29, END], [33, END]];
const dayAt = f => at(LEG.map(q => q[0]), LEG.map(q => q[1]), f);
const ACTS = [[0, "The reactor is at full power. The margin is 31 rods, which means that about 100 of the 211 rods are partly inserted."],
  [1.5, "The operators lower the target of the automatic regulators, and the regulators insert rods, by an amount too small to see here, until the power falls to half. Then xenon builds up, the core loses reactivity, and the operators withdraw rods to hold the power."],
  [8, "The xenon has passed its peak. Neutrons and decay now remove xenon faster than iodine supplies xenon. Reactivity rises, and the operators insert rods again."],
  [14, "The grid controller refuses to allow a further reduction, and the test must wait. For nine more hours the reactor burns away xenon, and the operators insert more rods."],
  [19, "The operators lower the regulators’ target again. The power falls, xenon builds up, the steam collapses, the graphite cools, and the operators withdraw rods a second time."],
  [23.5, "The power has fallen much too far, to 30 megawatts. The operators withdraw still more rods to raise the power, and reach only 200 megawatts."],
  [29, "The operators are ready to start the test. Of the 211 rods, 164 are not inserted at all. Look at the bottom: under each withdrawn rod stand 1.25 meters of water. At only 200 megawatts, the fuel channels hold almost no steam."]];
const hazeOf = x => Math.max(0, Math.min(.42, (x - .97) * 1.35));
const heroDraw = f => {
  const t = dayAt(f), ready = t >= END - .01, m = ready ? 7 : at(T, d.m, t), X = at(T, d.X, t), P = at(T, d.P, t);
  hv.set(depths(m), {haze: hazeOf(X)});
  $("#hsay").innerHTML = `<b>${date(t)}, ${clock(t)}</b>${ACTS.filter(a => a[0] <= f).at(-1)[1]}`;
  $("#gP").textContent = Math.round(P).toLocaleString("en") + " MW"; $("#gX").textContent = Math.round(X * 100) + "%"; $("#gM").textContent = (ready ? "6 to 8" : Math.round(m)) + " rods";
  $("#bP").style.setProperty("--v", P / 3200); $("#bX").style.setProperty("--v", X / 1.4); $("#bM").style.setProperty("--v", m / 31);
};
hv.label("The core from the side, with its control rods. Play the film to see the operators withdraw the rods, insert them, and withdraw them again.");
film($("#hfilm"), {name: "The day, until the test", length: 33, draw: heroDraw, auto: true, still: 33, watch: $("#hcore"), say: f => clock(dayAt(f))});
