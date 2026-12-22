// Shared by the films that show the conditions "that would never occur" (INSAG-7, 4.1, p. 13). The list is the series' own
// assembly: the Scientific Manager's warning of 1983 (Annex I, 1-3.8, p. 44), the proposal of the same year to limit the
// rods fully withdrawn, and INSAG-7's own account (5.1, p. 16). Each condition lights when the day's record shows it arising.
// Times are hours from 00:00 on 25 April 1986, so 26 April 01:23:40 is 25.394. Sources: docs/pages/films-pass.md, part 2.
//
//   const c = conditions($("#hcond"));   c(t) draws the list as it stood at time t; c(t, "margin") also marks one row
const H = (h, m, s = 0) => h + m / 60 + s / 3600, D2 = 24;
const CONDITIONS = [
  {id: "half", name: "The power lowered to half, a turbine off", short: "Half power, a turbine off", by: "Warning, 1983",
    on: [[H(3, 47), Infinity]], notes: [[H(3, 47), "03:47, half power"], [H(13, 5), "03:47, half power. 13:05, turbine 7 off"],
      [D2 + H(0, 28), "00:28, the power falls to 30 MW. Turbine 7 off since 13:05"]]},
  {id: "margin", name: "The margin cut by xenon, below the rule of 15 rods", short: "Margin below 15 rods", by: "Warning, 1983",
    on: [[H(7, 10), H(15, 20)], [D2 + H(1, 0), Infinity]], notes: [[H(7, 10), "07:10, 13.2 rods in the log"], [H(15, 20), "15:20, back to 16.8 rods. Out, for now"],
      [D2 + H(1, 0), "Below 15 again by 01:00"], [D2 + H(1, 22, 30), "01:22:30, 8 rods, worked out after the accident"]]},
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
  el.innerHTML = `<p class="ch"><b>${o.title ?? "The conditions named in 1983"}</b><span class="clk"></span></p><ol>${CONDITIONS.map(c =>
    `<li data-id="${c.id}"><i aria-hidden="true"></i><span class="nm"><span class="long">${c.name}</span><span class="short">${c.short}</span></span><span class="when"><span class="by">${c.by}</span><span class="at"></span></span></li>`).join("")}</ol>`;
  const rows = [...el.querySelectorAll("li")], clk = el.querySelector(".clk");
  // each row keeps the height of its tallest note at the present width, so nothing below the list moves as the film plays
  let w = 0; const fit = () => { const W = el.getBoundingClientRect().width; if (!W || Math.abs(W - w) < .5) return; w = W;
    rows.forEach((r, i) => { const at = r.querySelector(".at"), was = at.textContent; r.style.minHeight = "0"; let h = 0;
      for (const [, x] of [[0, ""], ...CONDITIONS[i].notes]) { at.textContent = x; h = Math.max(h, r.getBoundingClientRect().height); }
      at.textContent = was; r.style.minHeight = Math.ceil(h) + "px"; }); };
  fit(); new ResizeObserver(fit).observe(el); document.fonts?.ready.then(() => { w = 0; fit(); });
  return (t, mark) => {
    clk.textContent = t == null ? "" : clockOf(t);
    CONDITIONS.forEach((c, i) => { const lit = t != null && c.on.some(([a, b]) => t >= a - 1e-9 && t < b), n = t == null ? null : c.notes.filter(q => q[0] <= t + 1e-9).at(-1);
      rows[i].dataset.on = lit ? "yes" : "no"; rows[i].dataset.mark = mark === c.id ? "yes" : "no";
      rows[i].querySelector(".at").textContent = n ? n[1] : ""; });
    return CONDITIONS.filter(c => t != null && c.on.some(([a, b]) => t >= a - 1e-9 && t < b)).length;
  };
}
