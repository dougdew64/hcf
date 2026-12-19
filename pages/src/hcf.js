// Shared by every chapter page: charts, the drawing of the core, and the listening bar.
// tools/page.py puts it inside each page. No libraries.
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const minus = s => String(s).replace(/(^|[\s>e+])-(?=\d)/g, "$1\u2212");  // a minus before a number, not a hyphen

// value of a series at x, by straight line between its points
function at(xs, ys, x) {
  if (x <= xs[0]) return ys[0];
  if (x >= xs.at(-1)) return ys.at(-1);
  let a = 0, b = xs.length - 1;
  while (b - a > 1) { const m = (a + b) >> 1; if (xs[m] <= x) a = m; else b = m; }
  return ys[a] + (ys[b] - ys[a]) * (x - xs[a]) / (xs[b] - xs[a] || 1);
}

const tip = document.body.appendChild(Object.assign(document.createElement("div"), {className: "tip", hidden: true}));
function showTip(html, e) {
  tip.innerHTML = html; tip.hidden = false;
  const r = tip.getBoundingClientRect();
  tip.style.left = Math.max(8, Math.min(innerWidth - r.width - 8, e.clientX + 14)) + "px";
  tip.style.top = Math.max(8, e.clientY - r.height - 14) + "px";
}

// A line chart drawn at its real width. o: {x:[lo,hi], y:[lo,hi], xt:[[x,label]], yt:[values], h, series, band, dots,
// refs:[{y,label}], title, fx, fy, cursor, pick(x)}; a series is {name, c, xs, ys, dash, label:[x,dy,anchor]}
function chart(svg, get) {
  let o, X, W;
  const draw = () => {
    o = get(); W = svg.clientWidth; if (!W) return;
    const H = o.h, l = o.left ?? 40, r = o.right ?? 8, t = o.top ?? 24, b = o.bottom ?? 24;
    X = x => l + (x - o.x[0]) / (o.x[1] - o.x[0]) * (W - l - r);
    const Y = y => t + (o.y[1] - y) / (o.y[1] - o.y[0]) * (H - t - b);
    const inX = x => x >= o.x[0] - 1e-9 && x <= o.x[1] + 1e-9;
    const path = (xs, ys) => {
      const p = []; if (xs[0] < o.x[0]) p.push([o.x[0], at(xs, ys, o.x[0])]);
      xs.forEach((x, i) => inX(x) && p.push([x, ys[i]]));
      if (xs.at(-1) > o.x[1]) p.push([o.x[1], at(xs, ys, o.x[1])]);
      return p.map(([x, y], i) => (i ? "L" : "M") + X(x).toFixed(1) + " " + Y(Math.max(o.y[0], Math.min(o.y[1], y))).toFixed(1)).join("");
    };
    let s = "";
    for (const v of o.yt) s += `<line x1="${l}" x2="${W - r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${l - 7}" y="${Y(v) + 4}" text-anchor="end">${minus((o.fy || String)(v))}</text>`;
    if (b > 10) for (const [x, n] of o.xt) if (inX(x)) s += `<line x1="${X(x)}" x2="${X(x)}" y1="${H - b}" y2="${H - b + 5}" stroke="var(--muted)"/><text x="${X(x)}" y="${H - b + 18}" text-anchor="middle">${n}</text>`;
    for (const z of o.spans || []) { const a = Math.max(o.x[0], z.x[0]), c = Math.min(o.x[1], z.x[1]); if (c > a) s += `<rect x="${X(a)}" y="${t}" width="${X(c) - X(a)}" height="${H - t - b}" fill="var(--wash)"/>` + (z.label && X(c) - X(a) > 90 ? `<text x="${(X(a) + X(c)) / 2}" y="${t + 14}" text-anchor="middle">${z.label}</text>` : ""); }
    if (o.band) {
      const k = o.band.filter(d => inX(d[0]));
      s += `<path d="${k.map((d, i) => (i ? "L" : "M") + X(d[0]).toFixed(1) + " " + Y(Math.max(o.y[0], Math.min(o.y[1], d[3]))).toFixed(1)).join("")}${k.slice().reverse().map(d => "L" + X(d[0]).toFixed(1) + " " + Y(Math.max(o.y[0], d[1])).toFixed(1)).join("")}Z" fill="${o.bandc || "var(--steam)"}" opacity=".16"/>`;
    }
    for (const f of o.refs || []) s += `<line x1="${l}" x2="${W - r}" y1="${Y(f.y)}" y2="${Y(f.y)}" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="6 4"/><text x="${f.x != null ? X(f.x) : f.left ? l + 5 : W - r}" y="${Y(f.y) + (f.dy || -6)}" text-anchor="${f.left || f.x != null ? "start" : "end"}">${f.label}</text>`;
    for (const q of o.series) {
      s += `<path d="${path(q.xs, q.ys)}" fill="none" stroke="${q.c}" stroke-width="${q.w || 2.2}" stroke-linejoin="round" stroke-linecap="round"${q.dash ? ` stroke-dasharray="${q.dash}"` : ""}/>`;
      if (q.label && inX(q.label[0])) s += `<text class="strong" x="${X(q.label[0])}" y="${Y(at(q.xs, q.ys, q.label[0])) + q.label[1]}" text-anchor="${q.label[2] || "start"}">${q.name}</text>`;
    }
    for (const d of o.dots || []) if (inX(d.x)) {
      if (d.lo !== d.hi) s += `<line x1="${X(d.x)}" x2="${X(d.x)}" y1="${Y(d.lo)}" y2="${Y(d.hi)}" stroke="var(--alarm)" stroke-width="5" stroke-linecap="round"/>`;
      else s += `<circle cx="${X(d.x)}" cy="${Y(d.lo)}" r="5" fill="var(--alarm)" stroke="var(--bg)" stroke-width="2"/>`;
      if (d.label) s += `<text class="strong" x="${X(d.x) + (d.dx ?? 9)}" y="${Y(d.lo) + (d.dy ?? 4)}" text-anchor="${d.a || "start"}">${d.label}</text>`;
    }
    if (o.title) s += `<text class="strong" x="0" y="13">${o.title}</text>`;
    if (o.value) s += `<text class="strong" x="${W - r}" y="13" text-anchor="end">${o.value}</text>`;
    if (o.cursor != null && inX(o.cursor)) {
      s += `<line x1="${X(o.cursor)}" x2="${X(o.cursor)}" y1="${t - 3}" y2="${H - b}" stroke="var(--ink)" stroke-width="1.5"/>`;
      for (const q of o.series) if (!q.dash) s += `<circle cx="${X(o.cursor)}" cy="${Y(at(q.xs, q.ys, o.cursor))}" r="4.5" fill="${q.c}" stroke="var(--bg)" stroke-width="2"/>`;
    }
    svg.setAttribute("height", H); svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.innerHTML = s;
    svg._x = e => { const q = svg.getBoundingClientRect(); return Math.max(o.x[0], Math.min(o.x[1], o.x[0] + (e.clientX - q.left - l) / (W - l - r) * (o.x[1] - o.x[0]))); };
  };
  const ro = new ResizeObserver(draw); ro.observe(svg);
  const move = e => {
    if (!svg._x) return; const x = svg._x(e);
    if (o.pick && (e.buttons || e.type === "pointerdown")) { o.pick(x); tip.hidden = true; return; }
    showTip(`<b>${o.fx(x)}</b>` + o.series.map(q => x < q.xs[0] - .05 || x > q.xs.at(-1) + .05 ? "" : `<br><i style="background:${q.c}"></i>${q.name}: ${minus((q.f || o.fv || (v => v.toFixed(1)))(at(q.xs, q.ys, x)))}`).join("")
      + (o.refs || []).map(f => `<br>${f.label}`).join(""), e);
  };
  svg.addEventListener("pointermove", move); svg.addEventListener("pointerdown", move);
  svg.addEventListener("pointerleave", () => tip.hidden = true);
  if (get().pick) svg.style.cssText = "cursor:ew-resize;touch-action:pan-y";
  return draw;
}

// The core from the side. 35 channels, each standing for five of the 175 rods that enter from the top and carry a graphite
// displacer. The number partway in scales the Soviet commission's example: 30 rods' worth is about 100 rods at 1.4 m.
const RODS = 35, rodOrder = [...Array(RODS).keys()].sort((a, b) => (a * .618034) % 1 - (b * .618034) % 1);
const partway = m => Math.max(0, Math.min(175, m / 30 * 100));
function core(svg, margin, H = 210) {
  const W = 420, top = 34, k = (H - top - 4) / 7, n = partway(margin) / 5, w = W / RODS;
  let s = `<rect x="0" y="${top}" width="${W}" height="${7 * k}" fill="var(--d-core)"/>`;
  const box = (x, a, b, c) => { a = Math.max(a, -34 / k); b = Math.min(b, 7); return b > a ? `<rect x="${x + 2}" y="${top + a * k}" width="${w - 4}" height="${(b - a) * k}" fill="var(--d-${c})"/>` : ""; };
  rodOrder.forEach((i, j) => {
    const d = 1.4 * Math.max(0, Math.min(1, n - j)), x = i * w;
    s += box(x, -2, d, "rod") + box(x, Math.max(0, d), d + 1.25, "water") + box(x, d + 1.25, d + 5.75, "gr") + box(x, d + 5.75, 7, "water");
  });
  s += `<line x1="0" x2="${W}" y1="${top}" y2="${top}" stroke="var(--ink)" stroke-width="1.5"/>`;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", `Schematic of the core from the side at a margin of ${Math.round(margin)} rods: about ${Math.round(partway(margin))} of 175 rods are partway in, and the rest are at the top with water below their graphite`);
  svg.innerHTML = s;
}

// Horizontal bars about zero, with a range. rows: [{name, c, v:[lo, mid, hi]}]
function bars(svg, rows, [lo, hi], ticks) {
  const draw = () => {
    const W = svg.clientWidth, l = 78, r = 12, rh = 38, H = rows.length * rh + 26, X = v => l + (v - lo) / (hi - lo) * (W - l - r);
    let s = ticks.map(v => `<line x1="${X(v)}" x2="${X(v)}" y1="0" y2="${H - 24}" stroke="${v ? "var(--line)" : "var(--ink)"}"/><text x="${X(v)}" y="${H - 7}" text-anchor="middle">${v > 0 ? "+" + v : minus(v)}</text>`).join("");
    rows.forEach((q, i) => {
      const y = i * rh + 9, [a, m, b] = q.v, x0 = X(Math.min(0, m));
      s += `<text class="strong" x="0" y="${y + 14}">${q.name}</text><rect x="${x0}" y="${y}" width="${Math.abs(X(m) - X(0))}" height="20" rx="3" fill="${q.c}"/><line x1="${X(a)}" x2="${X(b)}" y1="${y + 10}" y2="${y + 10}" stroke="var(--ink)" stroke-width="1.5"/>`
        + [a, b].map(v => `<line x1="${X(v)}" x2="${X(v)}" y1="${y + 5}" y2="${y + 15}" stroke="var(--ink)" stroke-width="1.5"/>`).join("")
        + `<text class="strong" x="${m < 0 ? X(0) + 7 : X(0) - 7}" y="${y + 14}" text-anchor="${m < 0 ? "start" : "end"}">${m > 0 ? "+" : ""}${minus(m.toFixed(0))}</text>`;
    });
    svg.setAttribute("height", H); svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.innerHTML = s;
  };
  const ro = new ResizeObserver(draw); ro.observe(svg);
  svg.addEventListener("pointermove", e => { const i = Math.floor((e.clientY - svg.getBoundingClientRect().top) / 38), q = rows[i]; if (q) showTip(`<b>${q.name}</b><br>${minus(q.v[1].toFixed(1))} rods<br>90% of runs: ${minus(q.v[0].toFixed(1))} to ${minus(q.v[2].toFixed(1))}`, e); else tip.hidden = true; });
  svg.addEventListener("pointerleave", () => tip.hidden = true);
}

// Listening: the sentence being spoken is marked, a click on a sentence plays from it, and the voice can stop at each figure.
// onCue(paragraph) runs when the voice or the reader reaches a paragraph that has a moment attached (data-cue).
function listen(total, onCue) {
  const a = $("audio"), S = $$(".s"), T = S.map(s => +s.dataset.t), play = $("#play"), pos = $("#pos"), sec = $("#sec"), stop = $("#stopfig");
  const heads = $$("[data-h]"), mmss = t => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
  let cur = -1, wait = null;
  try { stop.checked = localStorage.hcfStop !== "0"; } catch {}
  stop.onchange = () => { try { localStorage.hcfStop = stop.checked ? "1" : "0"; } catch {} };
  a.addEventListener("error", () => { $(".bar .in").innerHTML = '<p class="none" style="margin:0">The recording can\u2019t be played here. If its file is missing, tools/render.sh rebuilds it. The text and figures work without it.</p>'; document.body.dataset.silent = 1; }, true);
  const idx = t => { let i = T.length - 1; while (i > 0 && T[i] > t + .05) i--; return i; };
  const label = t => { const h = heads.filter(h => +h.dataset.h <= t + .05).at(-1); sec.innerHTML = `${h ? esc(h.textContent) : "Opening"} <span>${mmss(t)} of ${mmss(total)}</span>`; };
  const seek = (t, go) => { a.currentTime = t + .01; cur = -1; tick(); if (go) a.play().catch(() => {}); };
  function tick() {
    const t = a.currentTime, i = idx(t); pos.value = t; label(t);
    if (i === cur) return;
    const was = cur; cur = i;
    S.forEach((s, k) => s.classList.toggle("on", k === i && (t > 0 || !a.paused)));
    const p = S[i].closest("p,h2"), before = was >= 0 && S[was].closest("p,h2");
    if (!a.paused && before && before !== p && i === was + 1 && stop.checked) {
      const f = before.nextElementSibling;
      if (f && f.matches("figure")) { a.pause(); cur = was; wait = T[i]; a.currentTime = T[i] - .2; f.scrollIntoView({behavior: "smooth", block: "center"}); f.classList.remove("hit"); void f.offsetWidth; f.classList.add("hit"); sec.innerHTML = "Stopped at a figure. <span>Press Play to go on.</span>"; return; }
    }
    if (!a.paused && before !== p) { const r = p.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight - 100) p.scrollIntoView({behavior: "smooth", block: "center"}); }
    if (p.dataset.cue) onCue(p);
  }
  a.addEventListener("timeupdate", () => { if (wait == null) tick(); });
  a.addEventListener("play", () => { if (wait != null) { const w = wait; wait = null; a.currentTime = w + .01; cur = -1; } play.textContent = "Pause"; });
  a.addEventListener("pause", () => play.textContent = "Play");
  play.onclick = () => a.paused ? a.play().catch(() => {}) : a.pause();
  $("#back").onclick = () => { wait = null; seek(Math.max(0, a.currentTime - 15)); };
  pos.max = total; pos.oninput = () => { wait = null; seek(+pos.value); };
  S.forEach((s, i) => s.addEventListener("click", () => { if (document.body.dataset.silent || String(getSelection())) return; wait = null; seek(T[i], true); }));
  label(0);
  // reading without listening: the paragraph nearest the middle of the window sets the moment
  const cues = $$("p[data-cue]"); let last = null, q = 0;
  addEventListener("scroll", () => { if (!a.paused || q) return; q = requestAnimationFrame(() => { q = 0; const mid = innerHeight * .48; let best = null, d = 1e9;
    for (const p of cues) { const r = p.getBoundingClientRect(), e = Math.abs((r.top + r.bottom) / 2 - mid); if (e < d) { d = e; best = p; } }
    if (best && best !== last && d < innerHeight * .4) { last = best; onCue(best); } }); }, {passive: true});
}
