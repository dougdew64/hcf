import {test, expect} from "@playwright/test"; import fs from "node:fs";
const url = n => new URL(`../pages/${n}.html`, import.meta.url).href;
const INTRO = "ep1-intro", WHY = "ep1-ch01-why-built-that-way", HEAT = "ep1-ch02-how-it-makes-heat", REACT = "ep1-ch03-reactivity", VOID = "ep1-ch04-void-coefficient", ROD = "ep1-ch05-control-rods", RODS = "ep1-ch06-rods-and-margin", LOWP = "ep1-ch07-low-power", CONTRAST = "ep1-ch08-contrasts", STORY = "ep2-ch09-the-test", HOUR = "ep2-ch11-the-last-hour", MINUTE = "ep2-ch12-the-last-minute", FIRST = "ep2-ch14-the-first-hours", DAY = "ep2-ch10-xenon", SHUT = "ep2-ch13-why-the-shutdown", PAGES = [INTRO, WHY, HEAT, REACT, VOID, ROD, RODS, LOWP, CONTRAST, STORY, DAY, HOUR, MINUTE, SHUT, FIRST];
const D = JSON.parse(fs.readFileSync(new URL("../pages/data/day.json", import.meta.url)));
const open = async (page, name, errors = []) => { page.on("pageerror", e => errors.push(String(e))); await page.goto(url(name)); return errors; };
const ready = page => expect(page.locator("body")).toHaveAttribute("data-sim", "ready");
const idle = page => expect(page.locator("body")).toHaveAttribute("data-running", "no");
const drag = (page, name, v) => page.evaluate(([n, v]) => { const e = document.getElementById("lab").querySelector(`[id="c-core.${n}"]`); e.value = v; e.dispatchEvent(new Event("input")); }, [name, v]);
const margin = async page => +(await page.locator("#res b").first().textContent()).replace("\u2212", "-");

test("the compiler loads only when a live figure is near, then the page's run matches the stored one", async ({page}) => {
  const errors = await open(page, DAY);
  expect(await page.locator("body").getAttribute("data-sim")).toBe("idle");
  await page.locator("#lab").scrollIntoViewIfNeeded(); await ready(page);
  await page.click("#reset"); await expect(page.locator("#sL")).toContainText("Simulated in");
  expect(await margin(page)).toBe(Math.round(D.day.m.at(-1)));
  expect(errors).toEqual([]);
});
test("a question re-runs the model and redraws the plots", async ({page}) => {
  const errors = await open(page, DAY); await page.locator("#lab").scrollIntoViewIfNeeded(); await ready(page);
  const before = await page.locator("#lM").innerHTML();
  await page.click("text=No call from the grid"); await expect(page.locator("#res")).toContainText("fewer than");
  expect(await margin(page)).toBe(Math.round(D.nohold.m.at(-1)));
  expect(await page.locator("#lM").innerHTML()).not.toBe(before);
  await page.click("text=Stop at 700 MW"); await expect(page.locator("#res")).toContainText("more than"); expect(await margin(page)).toBeGreaterThan(11);
  await page.click("#reset"); await expect(page.locator("#res")).toContainText("as it happened. At the test");
  expect(errors).toEqual([]);
});
test("dragging fast ends on the last value", async ({page}) => {
  const errors = await open(page, DAY); await page.locator("#lab").scrollIntoViewIfNeeded(); await ready(page);
  for (let i = 0; i < 25; i++) await drag(page, "t_resume", 14 + i * .8);
  await idle(page);
  const fast = await page.locator("#res").innerHTML();
  await drag(page, "t_resume", 20); await idle(page); expect(await page.locator("#res").innerHTML()).not.toBe(fast);
  await drag(page, "t_resume", 14 + 24 * .8); await idle(page);
  expect(await page.locator("#res").innerHTML()).toBe(fast); expect(errors).toEqual([]);
});
test("the uncertain constants reach the model, and keep the record on the plot", async ({page}) => {
  await open(page, DAY); await page.locator("#lab").scrollIntoViewIfNeeded(); await ready(page);
  await page.click("#more summary"); await drag(page, "c_void", 3e-4);
  await expect(page.locator("#res")).toContainText("largest error"); expect(await margin(page)).toBe(1);  // 0.9 in Node and in tools/day.py
  await expect(page.locator("#dotkey")).toBeVisible(); await drag(page, "P_low", 300); await expect(page.locator("#dotkey")).toBeHidden();
});
test("the figures in the narration run too, by keyboard", async ({page}) => {
  const errors = await open(page, DAY); await page.locator("#hold").scrollIntoViewIfNeeded(); await ready(page);
  const h = page.locator('#cH input'), before = await page.locator("#fH").innerHTML(); await h.focus(); for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight");
  await expect(page.locator("#fH")).not.toContainText("From 14:00"); expect(await page.locator("#fH").innerHTML()).not.toBe(before);
  const x = page.locator("#cX input"); await x.focus(); await page.keyboard.press("ArrowRight"); await expect(page.locator("#fX path")).toHaveCount(4); expect(errors).toEqual([]);
});
test("without the simulator the page still reads, and says so", async ({page}, testInfo) => {
  const alone = testInfo.outputPath("alone.html"); fs.copyFileSync(new URL(url(DAY)), alone);
  const errors = []; page.on("pageerror", e => errors.push(String(e))); await page.goto("file://" + alone);
  await page.locator("#lab").scrollIntoViewIfNeeded(); await expect(page.locator("#sL")).toContainText("npm run vendor"); await expect(page.locator("#lM path")).toHaveCount(1); expect(errors).toEqual([]);
});
for (const n of PAGES) for (const [w, h] of [[390, 800], [820, 1000], [1280, 860]]) test(`nothing widens ${n} at ${w}`, async ({page}) => {
  await page.setViewportSize({width: w, height: h}); await open(page, n); await page.evaluate(() => document.querySelectorAll("details").forEach(d => d.open = true));
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
const scrub = (page, id, v) => page.evaluate(([id, v]) => { const r = document.querySelector(id + " input"); r.value = v; r.dispatchEvent(new Event("input")); }, [id, v]);
test("the rods' film passes through the recorded rod positions", async ({page}) => {
  const errors = await open(page, DAY);
  expect(await page.evaluate("[DEPTHS.length, DEPTHS.filter(d => d === 0).length, Math.round(depths(7).reduce((a, b) => a + b) * 600), DEPTHS.reduce((a, b) => a + b)]")).toEqual([211, 164, 4346, 4346]);
  const low = () => page.locator('#hcore rect[fill="var(--d-low)"]').evaluateAll(r => r.reduce((a, b) => a + +b.getAttribute("height"), 0));
  await scrub(page, "#hfilm", 0); const full = await low(); await expect(page.locator("#gM")).toHaveText("31 rods");
  await scrub(page, "#hfilm", 33); expect(await low()).toBeGreaterThan(full * 1.3); await expect(page.locator("#hsay")).toContainText("164 are not inserted"); await expect(page.locator("#gP")).toHaveText("200 MW"); await expect(page.locator("#gM")).toHaveText("6 to 8 rods"); expect(errors).toEqual([]);
});
test("every page begins with its picture, before any text, and the night repeats chapter 6's film", async ({page}) => {
  const first = []; for (const n of PAGES) { await open(page, n); expect(await page.evaluate(() => document.querySelector("h1").nextElementSibling.id)).toBe("hero"); await expect(page.locator("#hero svg, #hero table").first()).toBeVisible(); first.push(await page.evaluate(() => document.querySelector("#hero svg")?.id ?? "")); }
  expect(first).toEqual(["hpow", undefined, "hloop", "hbal", "hchan", "hrod", "hcore", "upow", undefined, "hday", "hcore", "hloop", "hlast", "hcore", "hweeks"].map(x => x ?? ""));
});
test("the channel follows its clock", async ({page}) => {
  const errors = await open(page, RODS); await page.locator("#channel").scrollIntoViewIfNeeded();
  await scrub(page, "#cfilm", 1.5); await expect(page.locator("#csay")).toContainText("60 centimeters"); await scrub(page, "#cfilm", 4); await expect(page.locator("#csay")).toContainText("No water is left"); expect(errors).toEqual([]);
});
test("the excursion follows its clock", async ({page}) => {
  const errors = await open(page, SHUT);
  await page.locator("#excursion").scrollIntoViewIfNeeded(); await scrub(page, "#efilm", 7); await expect(page.locator("#esteps li.on")).toHaveCount(5); await expect(page.locator("#epow")).toContainText("3.54");
  await expect(page.locator("#ecore")).toHaveAttribute("aria-label", /peak is 1\.[12] meters above the bottom/); expect(errors).toEqual([]);
});
test("films play by themselves once, and stand still for a reader who prefers that", async ({page, browser}) => {
  await open(page, DAY); await page.locator("#hfilm").scrollIntoViewIfNeeded(); await expect(page.locator("#hfilm")).toHaveAttribute("data-on", "yes", {timeout: 6000});
  const c = await browser.newContext({reducedMotion: "reduce"}), p = await c.newPage(); await p.goto(url(DAY)); await p.waitForTimeout(1600);
  await expect(p.locator("#hfilm")).toHaveAttribute("data-on", "no"); await expect(p.locator("#hsay")).toContainText("164 are not inserted"); await c.close();
});
test("low power: the balance turns over as the power falls, and the four runs are in order", async ({page}) => {
  const errors = await open(page, LOWP), L = JSON.parse(fs.readFileSync(new URL("../pages/data/lowpower.json", import.meta.url)));
  expect(L.order).toEqual([true, true]);
  await page.locator("#lowpower").scrollIntoViewIfNeeded(); await scrub(page, "#pfilm", 0); await expect(page.locator("#psay")).toContainText("dies out");
  await scrub(page, "#pfilm", 3000); await expect(page.locator("#psay")).toContainText("the rise grows"); await expect(page.locator("#psay")).toContainText("200 megawatts, when the test began");
  // the page's steam is the model's: Day.mo at 1,500 MW
  await scrub(page, "#pfilm", 1700); await expect(page.locator("#pchan")).toHaveAttribute("aria-label", new RegExp(`1500 megawatts, ${Math.round(D.day.v[D.t.indexOf(12)])} percent steam`)); expect(errors).toEqual([]);
});
test("one failure fewer: only the two together pass prompt criticality", async ({page}) => {
  const errors = await open(page, SHUT), L = JSON.parse(fs.readFileSync(new URL("../pages/data/lowpower.json", import.meta.url))).less;
  expect(L.night.peak).toBeGreaterThan(1); expect(L.no_steam.peak).toBeLessThan(.9); expect(L.good_rods.peak).toBeLessThanOrEqual(0); expect(L.no_steam.peakP / 200).toBeCloseTo(4.7, 1);
  await page.locator("#oneless").scrollIntoViewIfNeeded(); await expect(page.locator("#fO path")).toHaveCount(3); await expect(page.locator("#oneless .lanes li")).toHaveCount(11);
  await page.click(".close a"); await expect(page.locator("#many-failures-at-once")).toBeInViewport(); expect(errors).toEqual([]);
});
test("the clock in the film doesn't shift as it runs", async ({page}) => {
  await open(page, DAY); const at = async f => { await scrub(page, "#hfilm", f); return page.evaluate(() => { const b = document.querySelector("#hsay b"), n = b.firstChild, r = document.createRange(); r.setStart(n, n.length - 5); r.setEnd(n, n.length); const q = r.getBoundingClientRect(); return [b.textContent, Math.round(q.left * 10), Math.round(q.width * 10)]; }); };
  const A = []; for (let f = 2; f < 18.8; f += .37) A.push(await at(f));
  expect(A[0][0]).toMatch(/^25 April, \d\d:\d\d$/); expect(new Set(A.map(a => a[1])).size).toBe(1); expect(new Set(A.map(a => a[2])).size).toBe(1);
});
for (const n of PAGES) test(`every source of ${n} is linked, and cited pages open at the right page`, async ({page}) => {
  await open(page, n); const docs = JSON.parse(fs.readFileSync(new URL("../pages/data/documents.json", import.meta.url)));
  const hrefs = await page.locator("#sources a").evaluateAll(a => a.map(x => [x.textContent, x.getAttribute("href"), x.target])), listed = await page.locator("#sources .docs a").allTextContents();
  expect(listed.length).toBeGreaterThan(1); for (const t of listed) expect(docs.some(d => d.title === t)).toBe(true);
  // every document linked anywhere in the section is in the page's list
  const used = new Set(hrefs.map(([, h]) => docs.find(d => h.startsWith(d.url))?.title).filter(Boolean)); for (const t of used) expect(listed).toContain(t);
  expect(hrefs.every(([, h, t]) => /^https:/.test(h) && t === "_blank")).toBe(true);
  const unlinked = await page.locator("#sources td").evaluateAll(c => c.flatMap(x => { const y = x.cloneNode(true); y.querySelectorAll("a").forEach(a => a.remove()); return y.textContent.match(/\bpp?\. \d+/g) ?? []; }));
  expect(unlinked).toEqual([]);
  // Table I-I is on the report's page 53, the PDF's page 63
  if ([STORY, DAY].includes(n)) expect(hrefs.some(([t, h]) => t === "53" && h.endsWith("Pub913e_web.pdf#page=63"))).toBe(true);
});
test("prompt criticality: the page's times match tools/push.py, and the rod stops mattering past one beta", async ({page}) => {
  const errors = await open(page, LOWP), P = JSON.parse(fs.readFileSync(new URL("../pages/data/push.json", import.meta.url)));
  await page.locator("#prompt").scrollIntoViewIfNeeded();
  const set = v => page.locator("#nset").evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event("input")); }, v);
  await set(.5); await expect(page.locator("#nsay")).toContainText("every 15 seconds"); await expect(page.locator("#nsay")).toContainText("6.0 meters"); await expect(page.locator("#nsay")).toContainText("still waits");
  await set(1.5); await expect(page.locator("#nsay")).toContainText("every 0.63 seconds"); await expect(page.locator("#nsay")).toContainText("25 centimeters"); await expect(page.locator("#nsay")).toContainText("no longer waits"); await expect(page.locator("#nsay")).toContainText("100 times full power");
  const rows = await page.locator("#nT tr").evaluateAll(r => r.slice(1).map(x => [...x.children].map(c => c.textContent)));
  expect(rows.length).toBe(Object.keys(P.tenfold).length);
  for (const [b, s] of rows) expect(Math.abs(+s / P.tenfold[b] - 1)).toBeLessThan(.006);
  expect(errors).toEqual([]);
});
test("the same push: full power settles and 200 megawatts runs away, at every size offered", async ({page}) => {
  const errors = await open(page, LOWP), P = JSON.parse(fs.readFileSync(new URL("../pages/data/push.json", import.meta.url)));
  for (const r of P.runs) { expect(r.full.off).toBe(false); expect(r.full.P.at(-1)).toBeLessThan(5500); expect(r.low.P.at(-1) / 200).toBeGreaterThan(r.full.P.at(-1) / 3200); }
  await page.locator("#hero").scrollIntoViewIfNeeded(); await scrub(page, "#ufilm", 60);
  await expect(page.locator("#usay")).toContainText("From 200 MW: past twice full power after 47 seconds"); await expect(page.locator("#usay")).toContainText("From 3,200 MW: 4,270 megawatts, 1.3 times the start");
  await page.locator("#uset button").last().click(); await expect(page.locator("#usay")).toContainText("after 17 seconds"); await expect(page.locator("#uset button").last()).toHaveAttribute("aria-pressed", "true");
  expect(errors).toEqual([]);
});
test("low power lets the reactivity build: the narration's numbers are the model's", async ({page}) => {
  const errors = await open(page, SHUT), L = JSON.parse(fs.readFileSync(new URL("../pages/data/lowpower.json", import.meta.url))), a = L.build[200], b = L.build[3200];
  expect(L.passes).toEqual([8, 7, 3, 0]);
  expect(b.fuel[50] / b.added[50]).toBeGreaterThan(.3); expect(b.fuel[50] / b.added[50]).toBeLessThan(.37); expect(a.fuel[50] / a.added[50]).toBeLessThan(.04);
  expect(a.P[50]).toBeLessThan(1000); expect(Math.round(a.P[60] / 100)).toBe(29); expect(Math.round(a.P[70] / 3200)).toBe(19); expect(a.P[74] / 3200).toBeGreaterThan(70);
  await page.locator("#build").scrollIntoViewIfNeeded(); await scrub(page, "#gfilm", 7); await expect(page.locator("#gsay")).toContainText("From 200 megawatts: 2.34 beta added"); await expect(page.locator("#gsay strong")).toHaveCount(1);
  await page.locator("#seconds").scrollIntoViewIfNeeded(); await scrub(page, "#sfilm", 7.4); await expect(page.locator("#sT tr").last()).toHaveText(/233,000\s*73/);
  await expect(page.locator("#qn")).toContainText("all eight from 200 megawatts, in seven from 700, in three from 1,600, and in none from 3,200"); expect(errors).toEqual([]);
});
test("the same margin, two arrangements: the rods drawn add up to what the captions say", async ({page}) => {
  const errors = await open(page, RODS); await page.locator("#arrange").scrollIntoViewIfNeeded();
  const inserted = id => page.locator(`${id} rect[fill="var(--d-rod)"]`).evaluateAll(r => { const h = r.map(e => +e.getAttribute("height")), up = Math.min(...h); return h.filter(v => v > up + 1).length * 6; });
  expect(await inserted("#a1")).toBe(102); expect(await inserted("#a2")).toBe(30); expect(errors).toEqual([]);
});
test("the story's film names each event, stops at midnight, and never shows the accident", async ({page}) => {
  const errors = await open(page, STORY), say = page.locator("#hsay");
  await scrub(page, "#hfilm", 5); await expect(say).toContainText("25 April, 03:47"); await expect(page.locator("#gT7")).toHaveText("on");
  await scrub(page, "#hfilm", 15); await expect(say).toContainText("25 April, 14:00"); await expect(say).toContainText("asks the plant to wait"); await expect(page.locator("#gT7")).toHaveText("off"); await expect(page.locator("#gE")).toHaveText("cut off");
  await scrub(page, "#hfilm", 22); await expect(say).toContainText("23:10"); await scrub(page, "#hfilm", 31); await expect(say).toContainText("26 April, 00:00");
  const mw = +(await page.locator("#gP").textContent()).replace(/[^\d]/g, ""); expect(mw).toBeGreaterThan(690); expect(mw).toBeLessThan(1000); expect(errors).toEqual([]);
});
test("no row of chapter links at the top, and every link inside the site leads somewhere", async ({page}) => {
  const ids = {}; for (const n of PAGES) { await open(page, n); ids[n] = await page.evaluate(() => [...document.querySelectorAll("[id]")].map(e => e.id)); }
  for (const n of PAGES) { await open(page, n); const own = await page.locator('a:not([target="_blank"])').evaluateAll(a => a.map(x => x.getAttribute("href")));
    expect(await page.locator("nav.pages").count()).toBe(0);
    for (const h of own) { const [f, id] = h.split("#"), to = f ? f.replace(".html", "") : n; expect(PAGES).toContain(to); if (id) expect(ids[to]).toContain(id); } }
});
test("the voice stops at every figure, and each figure follows the words it explains", async ({page}) => {
  for (const [n, want] of [[INTRO, 0], [WHY, 1], [HEAT, 1], [VOID, 1], [ROD, 0], [RODS, 3], [LOWP, 3], [CONTRAST, 2], [STORY, 1], [DAY, 5], [HOUR, 4], [MINUTE, 8], [SHUT, 5], [FIRST, 3]]) { await open(page, n); expect(await page.locator("main p + figure, main figure + figure").count()).toBe(want); }
});
test("the contents are a vertical list with nothing to scroll sideways", async ({page}) => {
  for (const n of PAGES) for (const w of [390, 1280]) { await page.setViewportSize({width: w, height: 900}); await open(page, n);
    const r = await page.locator("nav.toc li").evaluateAll(l => l.map(e => { const q = e.getBoundingClientRect(); return [q.left, q.top]; })); expect(await page.locator("nav.toc li a").evaluateAll(a => a.map(e => e.getAttribute("href").slice(1)))).toEqual(await page.evaluate(() => [...document.querySelectorAll("h2[id], section[id]")].map(e => e.id)));
    r.slice(1).forEach(([x, y], i) => { expect(x).toBe(r[i][0]); expect(y).toBeGreaterThan(r[i][1]); });
    expect(await page.locator("nav.toc .in").evaluate(e => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0); }
});
test("chapter 6's film is the machine at any time: no clock and no button, only the margin falling", async ({page}) => {
  const errors = await open(page, RODS), say = page.locator("#hsay");
  await scrub(page, "#hfilm", 0); await expect(page.locator("#gM")).toHaveText("30 rods"); await expect(say).toContainText("26 to 30");
  await scrub(page, "#hfilm", 999); await expect(page.locator("#gM")).toHaveText("7 rods"); await expect(page.locator("#gW")).toHaveText("164");
  const wet = +(await page.locator("#gL").textContent()); expect(wet).toBeGreaterThan(150);
  for (const f of [0, 5, 10, 16]) { await scrub(page, "#hfilm", f); await expect(say).not.toContainText(/April|seconds|after the/); }
  expect(await page.locator("#hfilm input").getAttribute("max")).toBe("16"); expect(errors).toEqual([]);
});
test("chapter 13's film: the conditions meet, the button, prompt criticality, then INSAG-7's verdict", async ({page}) => {
  const errors = await open(page, SHUT), say = page.locator("#hsay"), lit = () => page.locator("#hcond li[data-on=yes]").count();
  await scrub(page, "#hfilm", 0); expect(await lit()).toBe(0); await scrub(page, "#hfilm", 29); await expect(say).toContainText("Five of the six conditions"); expect(await lit()).toBe(5);
  await scrub(page, "#hfilm", 33 + 6.9 / .55); await expect(say).toContainText("passes prompt criticality"); await expect(page.locator("#gM")).toHaveText("+1.0 beta"); expect(await lit()).toBe(6);
  await scrub(page, "#hfilm", 999); await expect(say).toContainText("almost every detail"); expect(await lit()).toBe(6); expect(errors).toEqual([]);
});
test("chapters 9 and 10 light the margin's condition at 07:00 and put it out at 13:30, as the commission has it", async ({page}) => {
  let errors = await open(page, STORY), m = () => page.locator("#hcond li[data-id=margin]");
  await scrub(page, "#hfilm", 8); await expect(page.locator("#hsay")).toContainText("13.2 rods"); await expect(m()).toHaveAttribute("data-on", "yes");
  await scrub(page, "#hfilm", 13); await expect(page.locator("#hsay")).toContainText("back above 15 by 13:30"); await expect(m()).toHaveAttribute("data-on", "no"); expect(errors).toEqual([]);
  errors = await open(page, DAY); await scrub(page, "#hfilm", 8); await expect(m()).toHaveAttribute("data-on", "yes"); await scrub(page, "#hfilm", 29); expect(await page.locator("#hcond li[data-on=yes]").count()).toBe(5); expect(errors).toEqual([]);
});
test("the old addresses forward to the new pages, keeping the place", async ({page}) => {
  for (const [o, n] of [["ep2-ch06-the-test", STORY], ["ep2-ch07a-rods-and-margin", RODS], ["ep2-ch09a-low-power", LOWP],
    ...["ep1-ch03-void-coefficient", "ep1-ch04-control-rods", "ep1-ch05-rods-and-margin", "ep1-ch06-low-power", "ep1-ch07-contrasts", "ep2-ch08-the-test", "ep2-ch09-xenon",
      "ep2-ch10-the-last-hour", "ep2-ch11-the-last-minute", "ep2-ch12-why-the-shutdown", "ep2-ch13-the-first-hours"].map(o => [o, o.replace(/ch(\d\d)/, (_, n) => "ch" + String(+n + 1).padStart(2, "0"))])]) { await page.goto(url(o) + "#sources"); await expect(page).toHaveURL(new RegExp(n + "\\.html#sources$")); }
});
test("the rightmost column, beside the labels, is a fully withdrawn rod at every margin drawn", async ({page}) => {
  for (const n of [RODS, DAY, SHUT]) { await open(page, n);
    expect(await page.evaluate(() => [0, 7, 15, 30, 31].every(m => depths(m)[COLS - 1] === 0))).toBe(true);
    for (const f of [0, 8, 16, 31]) { await scrub(page, "#hfilm", f); const h = await page.locator("#hcore rect[fill='var(--d-rod)']").evaluateAll(r => r.map(e => [+e.getAttribute("x"), +e.getAttribute("height")]).sort((a, b) => a[0] - b[0]).at(-1)[1]);
      const top = await page.locator("#hcore rect[fill='var(--d-rod)']").evaluateAll(r => Math.min(...r.map(e => +e.getAttribute("height")))); expect(h).toBeLessThanOrEqual(top + .5); } }
});
// One class of a model file, as the page shows it: the lines from "model Name" to "end Name;", indentation inside a package taken off.
const component = (file, name) => { const mo = fs.readFileSync(new URL(`../models/${file}.mo`, import.meta.url), "utf8"), m = mo.match(new RegExp(`^( *)(model|block|connector|function) ${name}\\b[\\s\\S]*?^\\1end ${name};`, "m"));
  return m[0].split("\n").map(l => l.startsWith(m[1]) ? l.slice(m[1].length) : l).join("\n"); };
test("chapter 10 shows the xenon component exactly as models/Rbmk.mo has it, beside the paragraph about xenon", async ({page}) => {
  const errors = await open(page, DAY);
  const shown = await page.locator("#xenonmodel .code").textContent(), want = component("Rbmk", "Xenon");
  expect(shown).toBe(want);
  for (const line of ["der(I) = gI * power.n - lI * I;", "der(X) = gX * power.n + lI * I - lX * X * (1 + burn * power.n);", "reactivity.rho = -worth * burn * lX * (X - X0) / nu;"]) { expect(want).toContain(line); await expect(page.locator("#xenonmodel .lines")).toContainText(line); }
  expect(await page.evaluate(() => document.querySelector("#xenonmodel").previousElementSibling.id)).toBe("xenon"); expect(errors).toEqual([]);
});
test("the introduction's film: the power the shutdown should give, and the power it gave, with the recorded signals", async ({page}) => {
  const errors = await open(page, INTRO), say = page.locator("#hsay");
  await scrub(page, "#hfilm", 0); await expect(say).toContainText("01:23:40"); await expect(page.locator("#gP")).toHaveText("200 MW");
  await scrub(page, "#hfilm", 3); await expect(say).toContainText("01:23:43"); await scrub(page, "#hfilm", 9); await expect(say).toContainText("01:23:49"); await expect(say).toContainText("rupturing");
  await expect(page.locator("#hpow")).toContainText("01:23:43, power rising too fast"); await expect(page.locator("#hpow")).toContainText("A shutdown that works"); expect(errors).toEqual([]);
});
test("the introduction's film goes back to the 1983 warning, and lights each condition when the record shows it arising", async ({page}) => {
  const errors = await open(page, INTRO), say = page.locator("#hsay"), lit = () => page.locator("#hcond li[data-on=yes]").count(), on = id => page.locator(`#hcond li[data-id=${id}]`);
  await scrub(page, "#hfilm", 9.5); await expect(say).toContainText("Ignalina"); expect(await lit()).toBe(0); expect(await page.locator("#hcond li").count()).toBe(6);
  await scrub(page, "#hfilm", 11.6); await expect(say).toContainText("13.2 rods"); await expect(on("margin")).toHaveAttribute("data-on", "yes"); await expect(on("half")).toHaveAttribute("data-on", "yes"); expect(await lit()).toBe(2);
  await scrub(page, "#hfilm", 12.4); await expect(on("margin")).toHaveAttribute("data-on", "no"); await expect(on("margin")).toContainText("13:30");
  await scrub(page, "#hfilm", 14.8); await expect(say).toContainText("Every condition"); expect(await lit()).toBe(6); await expect(page.locator("#hcond .clk")).toHaveText("26 April, 01:23");
  await scrub(page, "#hfilm", 15.7); await expect(say).toContainText("would never occur"); expect(await lit()).toBe(6); expect(errors).toEqual([]);
});
test("chapter 5's film follows one rod's stroke, then the warning of 1983 to the control room, where it never arrived", async ({page}) => {
  const errors = await open(page, ROD), say = page.locator("#hsay"), on = () => page.locator("#hpath li[data-on=yes]").count();
  await scrub(page, "#hfilm", 3.13); await expect(say).toContainText("the water below is gone"); expect(await on()).toBe(0); await expect(page.locator("#hover")).toHaveAttribute("data-on", "no");
  await scrub(page, "#hfilm", 18.2); await expect(say).toContainText("Ignalina"); expect(await on()).toBe(1); await expect(page.locator("#hover")).toHaveAttribute("data-on", "yes");
  await scrub(page, "#hfilm", 21.1); await expect(say).toContainText("never imposed"); expect(await on()).toBe(5);
  await scrub(page, "#hfilm", 22.4); await expect(say).toContainText("would never occur"); expect(await on()).toBe(6); expect(await page.locator("#hcond li[data-on=yes]").count()).toBe(0); expect(errors).toEqual([]);
});
test("chapter 6's film passes the rule of 15 rods and the 150 rods proposed, and lights those two conditions", async ({page}) => {
  const errors = await open(page, RODS), lit = id => page.locator(`#hcond li[data-id=${id}]`);
  await scrub(page, "#hfilm", 2); await expect(lit("margin")).toHaveAttribute("data-on", "no");
  await scrub(page, "#hfilm", 10); await expect(page.locator("#hsay")).toContainText("shut down immediately"); await expect(lit("margin")).toHaveAttribute("data-on", "yes"); await expect(lit("margin")).toContainText("the rule of 15");
  await scrub(page, "#hfilm", 14); await expect(page.locator("#hsay")).toContainText("never imposed"); await expect(lit("rods")).toHaveAttribute("data-on", "yes"); await expect(lit("rods")).toContainText("164 rods fully withdrawn");
  expect(await page.locator("#hcond li[data-on=yes]").count()).toBe(2); expect(errors).toEqual([]);
});
test("chapter 1 opens with the two lanes, from the decree of 1966 to 1986", async ({page}) => {
  const errors = await open(page, WHY), y = await page.locator("#hero .lanes2 td.yr").allTextContents();
  expect(y[0]).toBe("1966"); expect(y.at(-1)).toBe("1986"); expect(y).toContain("1984"); await expect(page.locator("#choice")).toContainText("Chosen, 19 June 1969"); expect(errors).toEqual([]);
});
test("chapter 8 opens with the four reactors: the RBMK shares every feature and has none of the defences", async ({page}) => {
  const errors = await open(page, CONTRAST), t = page.locator("#hcompare");
  for (const r of await t.locator("tr").all()) { const c = r.locator("td"); if (await c.count() < 5) continue; expect(await c.nth(1).getAttribute("class")).not.toBe("df"); }
  expect(await t.locator("td.rf").count()).toBeGreaterThan(5); expect(await t.locator("td.df").count()).toBeGreaterThan(5);
  await page.locator("#speed").scrollIntoViewIfNeeded(); await expect(page.locator("#speedsvg")).toContainText("1.5 s"); await expect(page.locator("#speedsvg")).toContainText("18 s");
  await page.locator("#enclosure").scrollIntoViewIfNeeded(); await expect(page.locator("#encsvg")).toContainText("The cover plate lifts"); expect(errors).toEqual([]);
});
test("chapter 11's film runs the last hour on chapter 2's circuit, and ends with the margin the control room did not have", async ({page}) => {
  const errors = await open(page, HOUR); await scrub(page, "#hfilm", 0); await expect(page.locator("#hsay")).toContainText("00:28"); await expect(page.locator("#gN")).toHaveText("6 of 8");
  await scrub(page, "#hfilm", 6); await expect(page.locator("#gN")).toHaveText("8 of 8"); await expect(page.locator("#hloop")).toContainText("two-turbine trip: blocked");
  await scrub(page, "#hfilm", 9); await expect(page.locator("#hsay")).toContainText("01:23:04"); await expect(page.locator("#hloop")).toContainText("8 rods. Limit: 15"); await expect(page.locator("#gM")).toHaveText("none");
  await page.locator("#margin").scrollIntoViewIfNeeded(); await expect(page.locator("#marginsvg")).toContainText("1.9"); expect(errors).toEqual([]);
});
test("chapter 12's film follows the record to 01:24, and its table matches tools/night.py", async ({page}) => {
  const errors = await open(page, MINUTE), N = JSON.parse(fs.readFileSync(new URL("../pages/data/night.json", import.meta.url)));
  await scrub(page, "#hfilm", 0); await expect(page.locator("#hsay")).toContainText("01:23:00"); await expect(page.locator("#gD")).toHaveText("0.0 of 7 m");
  await scrub(page, "#hfilm", 6 + 15.1 * 24 / 22); await expect(page.locator("#hsay")).toContainText("01:23:43"); await expect(page.locator("#gP")).toHaveText("> 530 MW"); await expect(page.locator("#gD")).toHaveText("1.2 of 7 m");
  await scrub(page, "#hfilm", 30); await expect(page.locator("#hsay")).toContainText("01:24"); await expect(page.locator("#gD")).toHaveText("3.6 of 7 m");
  const rows = await page.locator("#betaT tr").evaluateAll(r => r.slice(1).map(x => [...x.children].map(c => c.textContent)));
  expect(rows.length).toBe(7); expect(rows[1][2]).toContain(N.copies.grs_rise.t530.toFixed(1)); expect(rows[4][2]).toBe("never"); expect(errors).toEqual([]);
});
test("chapter 14's timeline: the roof fires out at 05:00, Pripyat evacuated on 27 April, the reactor burning until 9 May", async ({page}) => {
  const errors = await open(page, FIRST), u = h => Math.log10(h) - Math.log10(.25);
  await scrub(page, "#hfilm", u(2)); await expect(page.locator("#gR")).toHaveText("burning"); await expect(page.locator("#gC")).toHaveText("–");
  await scrub(page, "#hfilm", u(30)); await expect(page.locator("#hsay")).toContainText("07:00, 27 April"); await expect(page.locator("#gR")).toHaveText("out"); await expect(page.locator("#gC")).toHaveText("burning"); await expect(page.locator("#gP")).toHaveText("180–600");
  await scrub(page, "#hfilm", u(320)); await expect(page.locator("#hsay")).toContainText("9 May"); await expect(page.locator("#gC")).toHaveText("out"); await expect(page.locator("#gP")).toHaveText("evacuated"); expect(errors).toEqual([]);
});
test("a film holds at each new segment long enough to read the segment's text, then goes on", async ({page}) => {
  const errors = await open(page, INTRO); await page.locator("#hfilm").scrollIntoViewIfNeeded();
  await page.evaluate(() => document.querySelector("#hfilm button").click());
  await expect(page.locator("#hfilm")).toHaveAttribute("data-reading", "yes", {timeout: 3000});
  const v1 = await page.locator("#hfilm input").inputValue(); await page.waitForTimeout(1500); expect(await page.locator("#hfilm input").inputValue()).toBe(v1);
  await expect(page.locator("#hfilm")).toHaveAttribute("data-reading", "no", {timeout: 15000}); await page.waitForTimeout(400);
  expect(+(await page.locator("#hfilm input").inputValue())).toBeGreaterThan(+v1); expect(errors).toEqual([]);
});
test("chapters 2, 4 and 5 open with their films: the water's circuit, steam in two cores, and one rod's stroke", async ({page}) => {
  let errors = await open(page, HEAT); await scrub(page, "#hfilm", 2); await expect(page.locator("#hsay")).toContainText("About a third of the way up"); await scrub(page, "#hfilm", 7.5); await expect(page.locator("#hsay")).toContainText("At low power"); expect(errors).toEqual([]);
  errors = await open(page, VOID); await scrub(page, "#hfilm", 100); await expect(page.locator("#gR")).toHaveText("+4.5 beta"); await expect(page.locator("#gF")).toHaveText("−2.0 beta"); expect(errors).toEqual([]);
  errors = await open(page, ROD); await scrub(page, "#hfilm", 2); await expect(page.locator("#gBot")).toHaveText("adds"); await scrub(page, "#hfilm", 4); await expect(page.locator("#gBot")).toHaveText("removes"); await scrub(page, "#hfilm", 17.5); await expect(page.locator("#gD")).toHaveText("7.0 of 7 m"); expect(errors).toEqual([]);
});
test("chapter 12 shows the night model's five parts exactly as models/Rbmk.mo and models/Night.mo have them, each beside its paragraph", async ({page}) => {
  const errors = await open(page, MINUTE);
  for (const [id, file, name, after] of [["nightmodel", "Rbmk", "Boiling", "Less flow means more steam"], ["holdmodel", "Night", "Hold", "The other reports of the time"], ["rodsmodel", "Night", "EmergencyRods", "The Soviet commission reports a calculation"], ["kinmodel", "Rbmk", "Neutrons", "In those seconds"], ["fuelmodel", "Rbmk", "Fuel", "What carried the reactor"]]) {
    expect(await page.locator(`#${id} .code`).textContent()).toBe(component(file, name));
    for (const line of await page.locator(`#${id} .lines li > code:first-child`).allTextContents()) expect(component(file, name)).toContain(line);
    expect(await page.evaluate(i => document.getElementById(i).previousElementSibling.textContent, id)).toContain(after);
  }
  expect(errors).toEqual([]);
});
test("chapter 3's film: the shares add to zero at every moment, the rods' bar is the change in the margin, and the margin part is models/Rbmk.mo's", async ({page}) => {
  const errors = await open(page, REACT);
  for (const t of [0, 2.68, 6.6, 21, 23.44, 24.28]) {
    await scrub(page, "#hfilm", t);
    const v = (await page.locator("#hbal text.strong").allTextContents()).filter(s => /^[+\u2212-]?\d/.test(s)).map(s => +s.replace("\u2212", "-"));
    expect(v.length).toBe(5); expect(Math.abs(v.reduce((a, b) => a + b, 0))).toBeLessThan(.3);
    const m = +(await page.locator("#gM").textContent()).replace(" rods", "").replace("\u2212", "-"); expect(Math.abs(31 - v[4] - m)).toBeLessThan(.15);
  }
  await expect(page.locator("#hsay")).toContainText("The reactivity is still zero");
  expect(await page.locator("#marginmodel .code").textContent()).toBe(component("Rbmk", "Margin"));
  for (const [id, after] of [["fates", "So the multiplication factor is a property"], ["whomoves", "An American government report"], ["states", "The handbook adds a caution."], ["scale", "Some amounts on one scale."], ["onebeta", "In beta, those numbers"], ["marginmodel", "The negative reactivity that the rods"], ["loop", "There is a loop"]])
    expect((await page.evaluate(i => document.getElementById(i).previousElementSibling.textContent, id)).replace("\u2019", "'")).toContain(after);
  expect(errors).toEqual([]);
});
test("a film's narration keeps one height, so nothing below it moves as the film plays", async ({page}) => {
  for (const w of [390, 1280]) { await page.setViewportSize({width: w, height: 900});
    for (const n of PAGES) { const errors = await open(page, n); await page.waitForTimeout(150);
      for (const f of await page.locator(".film").evaluateAll(a => a.map(e => "#" + e.id))) {
        const tops = new Set();
        for (let i = 0; i <= 40; i++) tops.add(await page.evaluate(([f, i]) => { const r = document.querySelector(f + " input"); r.value = r.max * i / 40; r.dispatchEvent(new Event("input"));
          return [...document.querySelectorAll(".film")].map(e => Math.round(e.getBoundingClientRect().top + scrollY)).join(","); }, [f, i]));
        expect.soft([...tops], `${n} ${f} at ${w}`).toHaveLength(1);
      }
      expect(errors).toEqual([]); } }
});
