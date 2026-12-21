// Shared: the control rods, drawn and moving. Used by chapters 6, 9, 10 and 13; meant for 4 and 11 too.
// Geometry: INSAG-7, 2.2, p. 4 and Fig. 1: core 7 m; fully withdrawn, a rod leaves 1.25 m of water, a 4.5 m graphite
// displacer and 1.25 m of water in the core. Speed 0.4 m/s: Annex II, p. 103.

// INSAG-7 Annex II, Fig. II-6, p. 119: insertion of each of the 211 rods at 01:22:30, cm, row by row. A check: 211 entries.
const DEPTHS = [[0,0,0,0],[0,0,86,0,20,0,0],[0,0,240,0,0,0,0,0],[0,0,0,110,0,0,0],[0,0,0,0,0,0,0,0,0,0],[0,0,0,30,0,140,0,0,0,0,0],[0,0,0,0,0,0,120,0,0,0],
 [0,70,160,0,0,160,30,0],[0,0,120,0,0,100,0,30,0,20,140,0],[0,0,0,0,0,20,0,80,120,0,190],[0,0,0,0,20,0,0,0,140,0,0,180],[0,0,140,20,0,20,140,0,0],[0,0,0,0,0,0,90,0,0,0,0,0],
 [180,0,0,0,0,20,20,0,100,170,0],[20,120,0,0,20,260,0,0,40,0,20,0],[0,0,160,0,0,160,0,0],[0,0,0,0,0,0,0,0,30,0,0],[0,20,0,0,0,140,0,0,0,0,0],[0,0,0,0,0,0,0,80,0,0],
 [0,0,0,20,0,0,0],[0,0,0,0,0,30,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0]].flat();
if (DEPTHS.length !== 211) throw new Error("Fig. II-6 should have 211 rods");
// Annex II, Fig. II-9, p. 122, read by eye: neutron flux (relative) by distance from the core top, cm, at 0, 4, 6 and 7 s
const FLUX = [[0, [0,15,37,88,130,172,210,257,310,350,400,440,493,545,590,625,665,685,700], [.45,.62,.8,1.18,1.38,1.47,1.43,1.26,1.07,.97,.92,.91,.95,.96,.9,.8,.58,.4,.28]],
 [4, [0,50,160,270,335,385,430,473,518,550,575,600,618,648,670,700], [.05,.08,.16,.36,.63,.96,1.42,1.79,2.14,2.38,2.49,2.42,2.28,1.89,1.42,.8]],
 [6, [0,60,120,185,245,307,358,400,430,470,512,545,576,600,625,648,667,700], [.01,.02,.06,.11,.18,.34,.68,1.1,1.43,1.9,2.24,2.5,2.67,2.6,2.45,2.18,1.79,.95]],
 [7, [0,65,160,235,293,353,400,430,470,495,540,583,610,635,655,666,680,700], [.02,.04,.05,.1,.2,.53,1.06,1.45,1.95,2.17,2.57,2.81,2.72,2.54,2.25,2.13,1.65,1]]];
// Annex II, Fig. II-11, p. 124 (Model 1), read by eye: reactivity in beta, and power as a multiple of full power
const RHO = [[0,.55,1,2,2.37,2.77,3.5,4.55,5.2,5.55,6.6,7.1], [0,-.14,-.12,.09,.3,.52,.72,.89,.88,.9,.98,1]];
// The first second can't be read closely from the figure; the small dip is the one the plant's recorder showed (Annex I, p. 66).
const POW = [[0,1,1.6,2.7,3.65,4.6,5.5,6.05,6.55,6.7,6.83,7], [.0625,.055,.07,.17,.29,.49,.8,1.23,1.78,2.22,2.9,3.54]];
const flux = (cm, t) => { let i = 0; while (i < FLUX.length - 2 && t > FLUX[i + 1][0]) i++; const [a, b] = [FLUX[i], FLUX[i + 1]], f = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))); return at(a[1], a[2], cm) * (1 - f) + at(b[1], b[2], cm) * f; };

// The core from the side: 35 columns, each six of the 211 rods. Two published states fix it: about 100 rods at 1.4 m for a margin
// of 30 (Annex I, p. 39), and Fig. II-6 for a margin of about 7. Between and beyond them the drawing interpolates.
// The rightmost column is last in the order, so it stays fully withdrawn and the labels beside it point at what they name.
const COLS = 35, colOrder = [...[...Array(COLS - 1).keys()].sort((a, b) => (a * .618034) % 1 - (b * .618034) % 1), COLS - 1];
const recorded = (() => { const s = DEPTHS.slice().sort((a, b) => b - a), o = []; for (let i = 0; i < 48; i += 6) o.push(s.slice(i, i + 6).reduce((a, b) => a + b) / 600); return o; })();  // meters
const partway = m => Math.max(0, m >= 7 ? 47 + (m - 7) * (103 - 47) / 24 : 47 * m / 7);   // rods at least partly inserted
function depths(m) { const n = partway(m) / 6, d = Array(COLS).fill(0); colOrder.forEach((c, j) => { const k = Math.max(0, Math.min(1, n - j + (m >= 7 ? 1 / 6 : 0))); d[c] = (j < 8 ? recorded[j] : 1.4) * k; }); return d; }

// A drawing that can be redrawn many times a second. o.labels: name the parts at the side when there's room.
function rodView(svg, o = {}) {
  const N = "http://www.w3.org/2000/svg", make = (n, a, p = svg) => { const e = document.createElementNS(N, n); for (const k in a) e.setAttribute(k, a[k]); p.append(e); return e; };
  let parts = null, last = null;
  function build() {
    const W = svg.clientWidth || 420, H = typeof o.h === "function" ? o.h(W) : o.h ?? 150, gut = o.labels && W > 720 ? 206 : 0, cw = W - gut, top = Math.round(H * .13), k = (H - top) / 7, w = cw / COLS, pad = w * .17;
    svg.textContent = ""; svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("height", H);
    make("rect", {x: 0, y: top, width: cw, height: 7 * k, fill: "var(--d-core)"});
    const haze = make("rect", {x: 0, y: top, width: cw, height: 7 * k, fill: "var(--xenon)", opacity: 0});
    const cols = Array.from({length: COLS}, (_, i) => ["water", "gr", "low", "rod"].map(c => make("rect", {x: i * w + pad, width: w - 2 * pad, y: 0, height: 0, fill: `var(--d-${c})`})));
    // after the button: heat where the calculated flux peaks, and steam in the gaps between the rods, which stand for the fuel channels
    const gid = "heat" + (rodView.n = (rodView.n ?? 0) + 1), def = make("linearGradient", {id: gid, x1: 0, x2: 0, y1: 0, y2: 1}, make("defs", {}));
    for (const [o2, a] of [[0, 0], [.45, 0], [.62, .45], [.82, 1], [1, .75]]) make("stop", {offset: o2, style: `stop-color:var(--d-heat);stop-opacity:${a}`}, def);
    const heat = make("rect", {x: 0, y: top, width: cw, height: 7 * k, fill: `url(#${gid})`, opacity: 0});
    const steam = o.labels ? Array.from({length: 190}, (_, i) => { const z = 1 - .55 * ((i * .7548777) % 1) ** 1.3, c = i % (COLS - 1); return make("circle", {cx: (c + 1) * w + ((i * .5698403) % 1 - .5) * w * .2, cy: top + z * 7 * k - 3, r: Math.max(1, w * (.07 + .09 * ((i * .618034) % 1))), fill: "#fff", class: "bub", opacity: 0}); }) : [];
    make("line", {x1: 0, x2: cw, y1: top, y2: top, stroke: "var(--ink)", "stroke-width": 1.5});
    const tags = []; if (gut) for (const [y, a, b] of [[.0, "Absorber", "above the core when withdrawn"], [.63, "Water above the displacer"], [3.4, "Graphite displacer", "4.5 meters long"], [6.2, "Water below the displacer", "pushed out by a shutdown"]]) {
      const yy = y ? top + y * k : top * .45, g = make("g", {}); tags.push(g); make("line", {x1: cw + 2, x2: cw + 16, y1: yy, y2: yy, stroke: "var(--ink)"}, g);
      const t = make("text", {x: cw + 22, y: yy + 4, class: "strong"}, g); t.textContent = a; if (b) { const u = make("text", {x: cw + 22, y: yy + 21}, g); u.textContent = b; }
    }
    parts = {top, k, cols, haze, heat, steam, tags}; if (last) set(...last);
  }
  function set(d, x = {}) {
    last = [d, x]; if (!parts) return; const {top, k, cols} = parts;
    const put = (e, a, b) => { a = Math.max(a, -top / k); b = Math.min(b, 7); e.setAttribute("y", top + a * k); e.setAttribute("height", Math.max(0, (b - a) * k)); };
    cols.forEach(([w, g, l, r], i) => { const v = d[i]; put(r, -2, v); put(w, Math.max(0, v), v + 1.25); put(g, v + 1.25, v + 5.75); put(l, v + 5.75, 7); });
    // the labels of the moving parts move with a rod that began fully withdrawn; the last one says what is at the bottom now
    const z = x.down ?? 0, g = parts.tags; if (g.length) { for (const i of [1, 2]) g[i].setAttribute("transform", `translate(0 ${Math.min(z, i === 1 ? 2.8 : 1.6) * k})`);
      const [a, b] = z >= 1.25 ? ["The power peaks here", "where the water was"] : ["Water below the displacer", z > 0 ? "being pushed out" : "pushed out by a shutdown"], t = g[3].querySelectorAll("text"); t[0].textContent = a; t[1].textContent = b; }
    parts.haze.setAttribute("opacity", x.haze ?? 0); parts.heat.setAttribute("opacity", x.heat ?? 0); parts.steam.forEach((b, i) => b.setAttribute("opacity", i < (x.steam ?? 0) * parts.steam.length ? .9 : 0));
  }
  svg.setAttribute("role", "img"); new ResizeObserver(build).observe(svg); build();
  return {set, label: s => svg.setAttribute("aria-label", s)};
}
const views = new WeakMap();
function core(svg, m, H = 150) {   // a still of the core at a margin
  if (!views.has(svg)) views.set(svg, rodView(svg, {h: H}));
  const v = views.get(svg), n = Math.round(partway(m)); v.set(depths(m)); v.label(`Schematic of the core from the side at a margin of ${Math.round(m)} rods: about ${n} of 211 rods are at least partly inserted, and the rest are fully withdrawn, with water below their graphite`);
}

// Play, pause and scrub. el gets a button and a slider; draw(s) paints second s of the film. With auto, it plays once when
// first seen, unless the reader prefers reduced motion; then it stands at o.still. o.stops are the moments where the film's
// text moves to a new segment: playing, the film holds there for as long as o.read() takes to read, at about 200 words a
// minute (Doug, 2026-12-20: "pause to permit reading of a segment's text before moving on").
function film(el, o) {
  el.innerHTML = `<button class="btn" type="button">Play</button><input type="range" min="0" max="${o.length}" step="0.01" value="0" aria-label="${o.name}">`;
  const b = el.firstChild, r = el.lastChild, calm = matchMedia("(prefers-reduced-motion: reduce)").matches; let s = 0, t0 = 0, on = false, hold = 0;
  const stops = (o.stops ?? []).slice().sort((a, b) => a - b), words = () => String(o.read?.() ?? "").split(/\s+/).filter(Boolean).length;
  const wait = now => { hold = now + 1000 * Math.min(14, Math.max(2.5, words() / 3.3)); el.dataset.reading = "yes"; };
  const show = v => { s = Math.max(0, Math.min(o.length, v)); r.value = s; r.setAttribute("aria-valuetext", o.say?.(s) ?? s.toFixed(1)); o.draw(s); };
  const step = now => { if (!on) return;
    if (hold) { if (now < hold) { requestAnimationFrame(step); return; } hold = 0; el.dataset.reading = "no"; t0 = now; }
    const dt = Math.min(.1, (now - t0) / 1000), next = s + dt * (o.rate ?? 1), at = stops.find(x => x > s + 1e-9 && x <= next); t0 = now;
    if (at != null) { show(at); wait(now); requestAnimationFrame(step); return; }
    show(next); if (s >= o.length) stop(); else requestAnimationFrame(step); };
  const stop = () => { on = false; hold = 0; el.dataset.reading = "no"; b.textContent = s >= o.length ? "Play again" : "Play"; el.dataset.on = "no"; };
  const play = () => { if (s >= o.length) show(0); on = true; b.textContent = "Pause"; el.dataset.on = "yes"; t0 = performance.now(); if (stops.some(x => Math.abs(x - s) < 1e-6)) wait(t0); requestAnimationFrame(step); };
  b.onclick = () => on ? stop() : play(); r.oninput = () => { stop(); show(+r.value); };
  // The narration beside a film keeps the height of its longest text at the present width, so nothing below it moves as the
  // film plays: every text the film will show is collected once, by drawing the stops and points between them, then measured.
  const say = o.text ?? el.closest("figure, #hero")?.querySelector(".say");
  if (say) {
    const seen = new Set(); let w = 0;
    for (const v of [...stops, ...Array.from({length: 41}, (_, i) => o.length * i / 40)]) { o.draw(v); seen.add(say.innerHTML); }
    const fit = () => { const W = say.getBoundingClientRect().width; if (!W || Math.abs(W - w) < .5) return; w = W;
      const m = say.cloneNode(false); m.removeAttribute("id"); m.setAttribute("aria-hidden", "true");
      Object.assign(m.style, {position: "absolute", visibility: "hidden", left: "0", top: "0", width: W + "px", minHeight: "0", boxSizing: "border-box"});
      say.parentNode.appendChild(m); let h = 0; for (const x of seen) { m.innerHTML = x; h = Math.max(h, m.getBoundingClientRect().height); } m.remove();
      say.style.boxSizing = "border-box"; say.style.minHeight = Math.ceil(h) + "px"; };
    fit(); new ResizeObserver(fit).observe(say); document.fonts?.ready.then(() => { w = 0; fit(); });
  }
  show(calm && o.still != null ? o.still : 0); stop();
  if (o.auto && !calm) new IntersectionObserver((e, w) => { if (e.some(x => x.isIntersecting)) { w.disconnect(); setTimeout(() => { if (s === 0 && !on) play(); }, 900); } }, {threshold: .35}).observe(o.watch ?? el);
  // out of sight, a film waits
  new IntersectionObserver(e => { if (on && !e.at(-1).isIntersecting) stop(); }, {rootMargin: "400px"}).observe(el);
  return {show, play, stop, stops};
}
