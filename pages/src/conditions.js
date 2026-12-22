// Shared by the films that show the conditions "that would never occur" (INSAG-7, 4.1, p. 13). The list is the series' own
// assembly: the Scientific Manager's warning of 1983 (Annex I, 1-3.8, p. 44), the proposal of the same year to limit the
// rods fully withdrawn, and INSAG-7's own account (5.1, p. 16). Each condition lights when the day's record shows it arising.
// The margin's times are the commission's (Annex I, p. 78; its "13:00 on 26 April" can only be 01:00, as INSAG-7, 3 (5), p. 11 has it).
// Times are hours from 00:00 on 25 April 1986, so 26 April 01:23:40 is 25.394. Sources: docs/pages/films-pass.md, part 2.
//
//   const c = conditions($("#hcond"));   c(t) draws the list as it stood at time t; c(t, "margin") also marks one row
const H = (h, m, s = 0) => h + m / 60 + s / 3600, D2 = 24;
const CONDITIONS = [
  {id: "half", name: "The power lowered to half, a turbine off", short: "Half power, a turbine off", by: "Warning, 1983",
    on: [[H(3, 47), Infinity]], notes: [[H(3, 47), "03:47, half power"], [H(13, 5), "03:47, half power. 13:05, turbine 7 off"],
      [D2 + H(0, 28), "00:28, the power falls to 30 MW. Turbine 7 off since 13:05"]]},
  {id: "margin", name: "The margin cut by xenon to 15 rods or less", short: "Margin 15 rods or less", by: "Warning, 1983",
    on: [[H(7, 0), H(13, 30)], [D2 + H(1, 0), Infinity]], notes: [[H(7, 0), "From 07:00, 15 rods or less, the commission says"], [H(7, 10), "07:10, 13.2 rods in the log"],
      [H(13, 30), "13:30, back above 15, the commission says. Out, for now"], [H(15, 20), "15:20, 16.8 rods in the log. Out, for now"],
      [D2 + H(1, 0), "15 or less again by 01:00"], [D2 + H(1, 22, 30), "01:22:30, 8 rods, worked out after the accident"]]},
  {id: "axial", name: "The power distorted along the core’s height", short: "Power peaked high in the core", by: "Warning, 1983",
    on: [[D2 + H(1, 22, 30), Infinity]], notes: [[D2 + H(1, 22, 30), "01:22:30, two peaks, the larger at the top"]]},
  {id: "rods", name: "More rods fully withdrawn than the 150 proposed", short: "Over 150 rods fully out", by: "Proposal, 1983",
    on: [[D2 + H(1, 22, 30), Infinity]], notes: [[D2 + H(1, 22, 30), "01:22:30, 164 of 211 rods out of the core"]]},
  {id: "boil", name: "Low power, the water near boiling", short: "Low power, water near boiling", by: "INSAG-7, 1992",
    on: [[D2 + H(0, 28), Infinity]], notes: [[D2 + H(0, 28), "00:28, 30 MW"], [D2 + H(1, 3), "01:03, 200 MW"], [D2 + H(1, 7), "01:07, eight pumps, the water nearer boiling"],
      [D2 + H(1, 23, 4), "01:23:04, the water 3 °C below boiling"]]},
  {id: "button", name: "The emergency protection triggered", short: "Emergency protection triggered", by: "Warning, 1983",
    on: [[D2 + H(1, 23, 40), Infinity]], notes: [[D2 + H(1, 23, 40), "01:23:40, the button"]]}];
const clockOf = t => { const d = t >= D2 ? 26 : 25, h = t % D2, hh = Math.floor(h), mm = Math.floor((h - hh) * 60 + 1e-6);
  return `${d} April, ${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`; };
function conditions(el, o = {}) {
  el.classList.add("conds");
  el.innerHTML = `<p class="ch"><b>${o.title ?? "The conditions named in 1983"}</b><span class="clk">${clockOf(D2 + H(1, 23, 40))}</span></p><ol>${CONDITIONS.map(c =>
    `<li data-id="${c.id}"><i aria-hidden="true"></i><span class="nm"><span class="long">${c.name}</span><span class="short">${c.short}</span></span><span class="when"><span class="by">${c.by}</span><span class="at"></span></span></li>`).join("")}</ol>`;
  const rows = [...el.querySelectorAll("li")], clk = el.querySelector(".clk");
  // each row keeps the height of its tallest note at the present width, so nothing below the list moves as the film plays
  let w = 0; const fit = () => { const W = el.getBoundingClientRect().width; if (!W || Math.abs(W - w) < .5) return; w = W;
    rows.forEach((r, i) => { const at = r.querySelector(".at"), was = at.textContent; r.style.minHeight = "0"; let h = 0;
      for (const [, x] of [[0, ""], ...CONDITIONS[i].notes, ...(o.extra?.[CONDITIONS[i].id] ?? []).map(q => [0, q])]) { at.textContent = x; h = Math.max(h, r.getBoundingClientRect().height); }
      at.textContent = was; r.style.minHeight = Math.ceil(h) + "px"; }); };
  fit(); new ResizeObserver(fit).observe(el); document.fonts?.ready.then(() => { w = 0; fit(); });
  // a film that isn't on the day's clock lights the conditions it shows: c.only(["margin"], {margin: "Margin 13"}, "margin")
  const only = (ids, notes = {}, mark) => { clk.style.visibility = "hidden"; CONDITIONS.forEach((c, i) => { rows[i].dataset.on = ids.includes(c.id) ? "yes" : "no";
    rows[i].dataset.mark = mark === c.id ? "yes" : "no"; rows[i].querySelector(".at").textContent = notes[c.id] ?? ""; }); };
  return Object.assign((t, mark) => {
    // the clock always holds a time, hidden when there is none, so the heading never changes its height
    clk.textContent = clockOf(t ?? D2 + H(1, 23, 40)); clk.style.visibility = t == null ? "hidden" : "";
    CONDITIONS.forEach((c, i) => { const lit = t != null && c.on.some(([a, b]) => t >= a - 1e-9 && t < b), n = t == null ? null : c.notes.filter(q => q[0] <= t + 1e-9).at(-1);
      rows[i].dataset.on = lit ? "yes" : "no"; rows[i].dataset.mark = mark === c.id ? "yes" : "no";
      rows[i].querySelector(".at").textContent = n ? n[1] : ""; });
    return CONDITIONS.filter(c => t != null && c.on.some(([a, b]) => t >= a - 1e-9 && t < b)).length;
  }, {only});
}

// The warning's path, from its discovery in 1983 to the control room in 1986: each step lights in turn, and the path stops
// short of the control room. Annex I, 1-3.8, pp. 43-44; INSAG-7, 4.2, p. 15; Annex II, Fig. II-6, p. 119.
const PATH = [["November and December 1983", "Found at the startup of Ignalina Unit 1 and of Chernobyl Unit 4"],
  ["The Scientific Manager", "Warns of the effect’s “extremely dangerous nature”, and names the conditions"],
  ["The Chief Design Engineer", "Proposes to limit the rods fully withdrawn to 150, the rest at least half a meter in"],
  ["Every RBMK plant", "Told that the restriction is intended"],
  ["Never imposed", "“Apparently the matter was forgotten.” The rods are not changed"],
  ["26 April 1986, Unit 4", "No limit on rods fully withdrawn. At 01:22:30, 164 of 211 are out of the core"]];
function warningPath(el) {
  el.classList.add("wpath");
  el.innerHTML = `<ol>${PATH.map(([a, b], i) => `<li${i === 4 ? ' class="stop"' : ""}><b>${a}</b><span>${b}</span></li>`).join("")}</ol>`;
  const li = [...el.querySelectorAll("li")];
  return k => li.forEach((x, i) => x.dataset.on = i <= k ? "yes" : "no");
}

// A stage keeps the height of the taller of its drawing and the layer laid over it, at the present width
function stage(el) { const fit = () => { el.style.minHeight = "0"; el.style.minHeight = Math.ceil(Math.max(...[...el.children].map(c => c.getBoundingClientRect().height))) + "px"; };
  fit(); new ResizeObserver(fit).observe(el); document.fonts?.ready.then(fit); return fit; }

