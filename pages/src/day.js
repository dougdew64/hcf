// Shared by the pages that show the day (chapter 6, and The rods and the margin): its clock and its record. Needs `D`, pages/data/day.json.
const T = D.t, d = D.day, END = 24.28;
const clock = t => { const m = Math.round((t + 1.1) * 60), h = Math.floor(m / 60) % 24; return String(h).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
const date = t => t + 1.1 >= 24 ? "26 April" : "25 April";
const ticks = (...c) => c.map(([h, n]) => [h - 1.1, n]);
const dayT = ticks([3, "03:00"], [9, "09:00"], [15, "15:00"], [21, "21:00"]), nightT = ticks([23, "23:00"], [23.5, "23:30"], [24, "00:00"], [24.5, "00:30"], [25, "01:00"]);
const full = t => date(t) + ", " + clock(t), ink = "var(--ink)";
const logged = D.checks.map(c => ({x: c.t, lo: c.lo, hi: c.hi, label: c.lo === c.hi ? String(c.lo) : "6 to 8"}));
const hold = [{x: [12.9, 22.067], label: "the delay"}];
