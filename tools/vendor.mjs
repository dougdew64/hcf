#!/usr/bin/env node
// Pack Rumoca for the pages, and read a model's parameters for their controls.
//
//   npm run vendor        -> pages/vendor/rumoca.js      (about 21 MB, not in git)
//                         -> pages/data/Day.params.json  (names, defaults, ranges, descriptions)
//
// A page opened from disk may not fetch a .wasm file or start a module worker, so the compiler is packed as an ordinary
// script: the WebAssembly, compressed and written as text, and its loader with the module syntax removed. The page
// adds the script when a live figure comes near, and runs both in a worker (pages/src/live.js).
import fs from "node:fs"; import crypto from "node:crypto"; import zlib from "node:zlib";
const root = new URL("../", import.meta.url), pkg = new URL("node_modules/@cognipilot/rumoca/", root);
const version = JSON.parse(fs.readFileSync(new URL("package.json", pkg))).version;
const wasm = fs.readFileSync(new URL("rumoca_bind_wasm_bg.wasm", pkg));
let glue = fs.readFileSync(new URL("rumoca_bind_wasm.js", pkg), "utf8")
  .replace(/^export \{[^}]*\};?\s*$/gm, "").replace(/^export (?=(async )?function|class|const|let)/gm, "").replaceAll("import.meta.url", '""');
if (/^\s*(import|export)\b/m.test(glue)) throw new Error("the loader has module syntax this doesn't handle");
fs.mkdirSync(new URL("pages/vendor/", root), {recursive: true});
fs.writeFileSync(new URL("pages/vendor/rumoca.js", root),
  `// Rumoca ${version}, https://github.com/CogniPilot/rumoca, Apache License 2.0 (rumoca-LICENSE). Made by tools/vendor.mjs.\n`
  + `window.hcfRumoca(${JSON.stringify({version, glue, gz: zlib.gzipSync(wasm, {level: 9}).toString("base64")})});\n`);
fs.copyFileSync(new URL("LICENSE", pkg), new URL("pages/vendor/rumoca-LICENSE", root));

const rumoca = await import(new URL("rumoca_bind_wasm.js", pkg)); rumoca.initSync({module: wasm});
for (const model of ["Day"]) {
  const source = ["Rbmk", model].map(f => fs.readFileSync(new URL(`models/${f}.mo`, root), "utf8")).join("");
  const params = JSON.parse(rumoca.model_parameter_metadata(source, model)).filter(p => p.min != null && p.max != null)
    .map(p => ({name: p.name, value: p.defaultValue, min: +p.min, max: +p.max, unit: p.unit, label: p.description}));
  fs.writeFileSync(new URL(`pages/data/${model}.params.json`, root), JSON.stringify({sha: crypto.createHash("sha256").update(source).digest("hex"), version, params}));
  console.log(`${model}: ${params.length} parameters with ranges`);
}
console.log(`pages/vendor/rumoca.js  Rumoca ${version}, ${(fs.statSync(new URL("pages/vendor/rumoca.js", root)).size / 1e6).toFixed(1)} MB`);
