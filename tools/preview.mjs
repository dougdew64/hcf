#!/usr/bin/env node
// The picture a link to a page shows (1200 by 630): the page's opening film, stopped at a moment.
//   node tools/preview.mjs ep2-ch08-the-test 40.3      -> pages/<name>.png
import {firefox} from "@playwright/test";
const [name, at] = process.argv.slice(2), file = p => new URL(`../pages/${p}`, import.meta.url);
const b = await firefox.launch(), p = await b.newPage({viewport: {width: 1200, height: 630}, colorScheme: "dark", reducedMotion: "reduce"});
await p.goto(file(name + ".html").href);
await p.evaluate(v => { const r = document.querySelector("#hero .film input"); if (r) { r.value = v; r.dispatchEvent(new Event("input")); }
  for (const e of document.querySelectorAll("body *")) if (getComputedStyle(e).position === "fixed") e.style.display = "none";
  const h = document.querySelector("#hero"); scrollTo(0, h.getBoundingClientRect().top + scrollY - 20); }, at);
await p.waitForTimeout(400); await p.screenshot({path: file(name + ".png").pathname}); await b.close();
