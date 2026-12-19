// Shared by pages with a model: Rumoca, the Modelica compiler and simulator, running in a worker beside the page.
// The compiler loads once, when the first live figure comes near. Nothing leaves the reader's computer.
//
//   const sim = simulator(modelSource, "Day");
//   sim.run("lab", {"core.P_low": 700}, 24.3, run => ...)     run = {t: [...], of(name): [...], ms}
// Each figure has its own channel. While one run is going, only the newest request on a channel waits: a slider being
// dragged never builds a queue, and an old answer never replaces a newer one.
function simulator(source, model) {
  const watchers = [], channels = {}; let state = "idle", note = "", worker = null, busy = null, seq = 0;
  const tell = (s, n = "") => { state = s; note = n; watchers.forEach(f => f(s, n)); };
  const work = async () => {  // this function's text is the worker
    let source, model;
    self.onmessage = async ({data: d}) => {
      try {
        if (d.gz) {
          const raw = Uint8Array.from(atob(d.gz), c => c.charCodeAt(0));
          initSync({module: await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()});
          source = d.source; model = d.model; postMessage({ready: true}); return;
        }
        const t0 = performance.now(), p = JSON.parse(simulate_model(source, model, d.T, .05, "auto", JSON.stringify(d.set))).payload;
        postMessage({id: d.id, names: p.names, data: p.allData, ms: performance.now() - t0});
      } catch (e) { postMessage({id: d.id, error: String(e.message ?? e)}); }
    };
  };
  const next = () => {
    document.body.dataset.running = busy || Object.values(channels).some(c => c.want) ? "yes" : "no";  // for the tests
    if (state !== "ready" || busy) return;
    const c = Object.values(channels).filter(c => c.want).sort((a, b) => a.want.id - b.want.id)[0]; if (!c) return;
    busy = {c, ...c.want}; c.want = null; worker.postMessage({id: busy.id, set: busy.set, T: busy.T});
  };
  function load() {
    if (state !== "idle") return; tell("loading");
    window.hcfRumoca = pack => {
      delete window.hcfRumoca;
      worker = new Worker(URL.createObjectURL(new Blob([pack.glue, `\n;(${work})();`], {type: "text/javascript"})));
      worker.onerror = e => tell("failed", e.message);
      worker.onmessage = ({data: d}) => {
        if (d.ready) { tell("ready", pack.version); next(); return; }
        if (!busy) { tell("failed", d.error); return; }
        const b = busy; busy = null;
        // a newer request on the same channel doesn't hide this answer: while a slider moves, the plot keeps up
        if (d.error) b.fail?.(d.error); else b.done({t: d.data[0], of: n => d.data[d.names.indexOf(n) + 1], ms: d.ms, set: b.set});
        next();
      };
      worker.postMessage({gz: pack.gz, source, model});
    };
    const s = document.createElement("script"); s.src = "vendor/rumoca.js"; s.onerror = () => tell("missing"); document.head.append(s);
  }
  return {
    run(ch, set, T, done, fail) { load(); (channels[ch] ??= {}).want = {id: ++seq, set, T, done, fail}; next(); },
    watch(f) { watchers.push(f); f(state, note); },
    near(el) { new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); load(); } }, {rootMargin: "900px"}).observe(el); },
  };
}

// The line that says what the simulator is doing.
function simStatus(el, sim) {
  const say = {idle: "", loading: "Loading the simulator\u2026", ready: "", failed: "The simulator stopped: ", missing: "The simulator isn\u2019t beside this page, so the sliders do nothing. To build the simulator, run npm run vendor."};
  sim.watch((s, n) => { el.textContent = s === "failed" ? say.failed + n : say[s]; document.body.dataset.sim = s; });
}

// Sliders built from the model's own parameters: range, default and description come from the .mo file. Only a value
// that differs from the default is sent to the model. o.show[name](v) writes a value; o.change(set) runs on each move.
function controls(el, params, names, o) {
  const pick = names.map(n => params.find(p => p.name === "core." + n) ?? (() => { throw new Error("no such parameter: " + n); })());
  el.innerHTML = pick.map(p => `<div class="ctl"><label for="c-${p.name}">${esc(o.label?.[p.name.slice(5)] ?? p.label)}</label><output id="o-${p.name}"></output>
    <div class="track" style="--d:${(p.value - p.min) / (p.max - p.min)}"><input type="range" id="c-${p.name}" min="${p.min}" max="${p.max}" step="any" value="${p.value}"></div></div>`).join("");
  const inp = pick.map(p => el.querySelector(`[id="c-${p.name}"]`)), vals = pick.map(p => p.value);
  const paint = i => { const n = pick[i].name.slice(5), s = (o.show?.[n] ?? (v => String(+v.toPrecision(3))))(vals[i]); el.querySelector(`[id="o-${pick[i].name}"]`).innerHTML = s;
    inp[i].setAttribute("aria-valuetext", s.replace(/<[^>]+>/g, "")); inp[i].closest(".ctl").classList.toggle("moved", vals[i] !== pick[i].value); };
  const get = () => Object.fromEntries(pick.flatMap((p, i) => vals[i] === p.value ? [] : [[p.name, vals[i]]]));
  inp.forEach((e, i) => {
    e.addEventListener("input", () => { const p = pick[i], q = o.snap?.[p.name.slice(5)]; let v = +e.value; if (q) v = Math.round(v / q) * q;
      vals[i] = Math.abs(v - p.value) < (p.max - p.min) * .012 ? p.value : Math.max(p.min, Math.min(p.max, v)); paint(i); o.change(get()); });  // settles on the default when close
    const step = d => { const p = pick[i]; e.value = Math.max(p.min, Math.min(p.max, vals[i] + d * Math.max((p.max - p.min) / 50, o.snap?.[p.name.slice(5)] ?? 0))); e.dispatchEvent(new Event("input")); };
    e.addEventListener("keydown", k => { const d = {ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1}[k.key]; if (d) { k.preventDefault(); step(d); } });
    paint(i);
  });
  return {get, set(v) { pick.forEach((p, i) => { const n = p.name.slice(5); vals[i] = v[n] ?? p.value; inp[i].value = vals[i]; paint(i); }); }};
}
