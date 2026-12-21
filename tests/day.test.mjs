// The simulator the pages carry, run here in Node, against answers it had no part in: the separate solver in
// tools/day.py. Half the cases change the operators' choices, most change every uncertain constant, so a change that
// failed to reach a derived parameter would show.
import {test} from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
const at = process.env.RUMOCA_WASM ?? new URL("../node_modules/@cognipilot/rumoca/", import.meta.url).pathname;
const rumoca = await import(at + "rumoca_bind_wasm.js");
rumoca.initSync({module: fs.readFileSync(at + "rumoca_bind_wasm_bg.wasm")});
const read = f => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8"), source = read("models/Rbmk.mo") + read("models/Day.mo");
const run = (set, T) => { const p = JSON.parse(rumoca.simulate_model(source, "Day", T, .05, "auto", JSON.stringify(set))).payload; return n => n === "time" ? p.allData[0] : p.allData[p.names.indexOf("core." + n) + 1]; };
const at_ = (x, y, t) => { let i = x.findIndex(v => v >= t - 1e-9); if (i < 1) return y[0]; return y[i - 1] + (y[i] - y[i - 1]) * (t - x[i - 1]) / (x[i] - x[i - 1] || 1); };

for (const [i, c] of JSON.parse(read("tests/day.cases.json")).entries())
  test(`case ${i}: ${Object.keys(c.set).length} parameters changed`, () => {
    const t0 = performance.now(), v = run(c.set, c.T), x = v("time"), m = v("margin"), xe = v("X_rel");
    let dm = 0, dx = 0; c.t.forEach((t, k) => { dm = Math.max(dm, Math.abs(at_(x, m, t) - c.margin[k])); dx = Math.max(dx, Math.abs(at_(x, xe, t) - c.xenon[k])); });
    if (process.env.SHOW) console.log(i, dm.toFixed(3), dx.toFixed(5), (performance.now() - t0).toFixed(0) + " ms");
    assert.ok(dm < .1, `margin differs by ${dm} rods`); assert.ok(dx < .002, `xenon differs by ${dx}`);
  });
test("every control the page offers has a range around its default", () => {
  const m = JSON.parse(rumoca.model_parameter_metadata(source, "Day")).filter(p => p.minValue != null || p.min != null);
  assert.equal(m.length, 17, m.map(p => p.name).join());
  for (const p of m) assert.ok(+p.min <= p.defaultValue && p.defaultValue <= +p.max, JSON.stringify(p));
});
