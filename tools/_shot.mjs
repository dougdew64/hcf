import {chromium} from "playwright";
const [name, ...vs] = process.argv.slice(2), b = await chromium.launch(), out = "/tmp/claude-1000/s/620278022344/scratchpad/";
for (const [w, tag] of [[1280, "wide"], [390, "phone"]]) {
  const p = await b.newPage({viewport: {width: w, height: 844}, reducedMotion: "reduce"}); const errs = []; p.on("pageerror", e => errs.push(String(e)));
  await p.goto("file://" + process.cwd() + "/pages/" + name + ".html"); await p.waitForTimeout(800);
  for (const v of vs) { await p.evaluate(v => { const r = document.querySelector("#hfilm input"); r.value = v; r.dispatchEvent(new Event("input")); }, +v); await p.waitForTimeout(400);
    await p.locator("#hero").screenshot({path: `${out}${name}-${tag}-${v}.png`}); }
  console.log(tag, errs);
}
await b.close();
