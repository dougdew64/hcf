#!/usr/bin/env python3
"""Why low power was dangerous, in numbers: pages/data/lowpower.json, for chapters 6 and 12.

1. The steam in the core against power, and what 1% more of full power adds: steam's reactivity against the fuel's. The
   steam formula and constants are models/Day.mo's. Steady state: power, flow and inlet water settled.
2. The same shutdown from four powers: models/NightPowers.mo, run with Rumoca; and again with its uncertain inputs changed, to
   see whether the order of the results survives.
"""
import json, math, os, random, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "day.py")).read().replace("\nmain()\n", "\n"); D = {"__file__": os.path.join(os.path.dirname(os.path.abspath(__file__)), "day.py"), "__name__": "day"}; exec(compile(src, "day.py", "exec"), D)
ROOT, RUMOCA, NOM, RANGE, at = D["ROOT"], D["RUMOCA"], D["NOM"], D["RANGE"], D["at"]
BETA, STEP = .0048, 32   # beta: DOE/NE-0076; 1% of full power, MW
def void(P, slip):
    cs = slip*36.5/740; x = max(.145*P/3200, 1e-6); hs = 5400*14/1505e3/.145
    return 100/(1+hs)*(1/(1-cs)-cs/(1-cs)**2*math.log((cs+(1-cs)*x)/cs)/x)
def step(P, p): return (p["c_void"]*(void(P+STEP, p["slip"])-void(P, p["slip"]))/BETA, p["alpha_f"]*p["dTf"]*STEP/3200/BETA)
def cross(p):
    lo, hi = 20, 3200
    if sum(step(lo, p)) < 0: return 0
    if sum(step(hi, p)) > 0: return 3200
    for _ in range(40): mid = (lo+hi)/2; lo, hi = (mid, hi) if sum(step(mid, p)) > 0 else (lo, mid)
    return lo
def run(model="NightPowers", **k):
    with tempfile.TemporaryDirectory() as d:
        text = open(os.path.join(ROOT, "models/Rbmk.mo")).read()+open(os.path.join(ROOT, "models/Night.mo")).read()+open(os.path.join(ROOT, "models/NightPowers.mo")).read()
        for n, v in k.items(): text, c = re.subn(rf"(parameter \w+ {n}(?:\(unit = \"s\"\))? = )[\d.]+( \"(?:steam response time|void coefficient|share of heat|3: GRS))", rf"\g<1>{v}\2", text); assert c == 1, n
        m, f = os.path.join(d, "m.mo"), os.path.join(d, "o.html"); open(m, "w").write(text)
        subprocess.run([RUMOCA, "--cache-dir", os.path.join(d, "c"), "sim", m, "-m", model, "--dt", "0.02", "--rtol", "1e-8", "--atol", "1e-10", "-o", f], check=True, capture_output=True)
        s = open(f).read(); j = json.JSONDecoder().raw_decode(s[s.rindex('payload: {"version"')+9:])[0]; r = dict(zip(j["names"], j["allData"][1:])); r["t"] = j["allData"][0]; return r
P4 = (200, 700, 1600, 3200)
def summary(r): i = next(i for i, t in enumerate(r["t"]) if t >= 40); return {p: (max(r[f"p{p}.rho_dollars"][i:]), max(r[f"p{p}.h_fuel"][i:])-r[f"p{p}.h_fuel"][i]) for p in P4}   # peak reactivity; energy added to the fuel, J/g
def main():
    random.seed(1986); ps = [{k: random.uniform(*RANGE[k][:2]) for k in NOM} for _ in range(2000)]; q = lambda v, f: sorted(v)[int(f*(len(v)-1))]
    X = [cross(p) for p in ps]; ratio = [step(200, p)[0]/step(3168, p)[0] for p in ps]; night = cross({**NOM, "c_void": 3e-4})
    print(f"net effect of more power turns positive below {cross(NOM):.0f} MW (90%: {q(X,.05):.0f} to {q(X,.95):.0f}); with the night's void coefficient, {night:.0f}")
    print(f"new steam per MW at 200 over full power: {step(200, NOM)[0]/step(3168, NOM)[0]:.1f} (90%: {q(ratio,.05):.1f} to {q(ratio,.95):.1f})")
    full = sum(step(3168, NOM))*BETA/STEP; print(f"check: power coefficient at full power {full:.1e} per MW; INSAG-7 Table II-I gives -0.5e-6")
    V = [dict(), dict(tau_v=.5), dict(tau_v=2), dict(c_void=.02), dict(c_void=.025), dict(direct=.03), dict(direct=.1), dict(scram=1)]
    with ThreadPoolExecutor(3) as ex: R = list(ex.map(lambda v: run(**v), V))
    ok = []
    for v, r in zip(V, R):
        s = summary(r); e = [s[p][1] for p in P4]; rho = [s[p][0] for p in P4]; ok.append((all(a >= b-1 for a, b in zip(e, e[1:])), all(a >= b-.01 for a, b in zip(rho, rho[1:]))))
        print(v or "nominal", "energy added to the fuel, J/g", [round(x) for x in e], "peak reactivity, beta", [round(x, 2) for x in rho], "in order" if all(ok[-1]) else "ORDER DIFFERS")
    L = run("OneLess"); i = next(i for i, t in enumerate(L["t"]) if t >= 40); less = {}
    for n in ("night", "no_steam", "good_rods"):
        less[n] = dict(rho=[round(at(L["t"], L[n+".rho_dollars"], 40+.1*j), 3) for j in range(71)], peakP=round(max(L[n+".P_MW"][i:])), peak=round(max(L[n+".rho_dollars"][i:]), 2)); print("one less:", n, less[n]["peak"], "beta,", less[n]["peakP"], "MW")
    r, s = R[0], summary(R[0]); grid = list(range(50, 3201, 50))
    build = {}
    for p in (200, 3200):
        g = lambda k, t: at(r["t"], r[f"p{p}.{k}"], 40+t); ts = [round(.1*j, 1) for j in range(81)]; fuel = [g("rho_fuel", t)/BETA for t in ts]
        build[p] = dict(P=[round(g("P_MW", t)) for t in ts], fuel=[round(-x, 3) for x in fuel], net=[round(g("rho_dollars", t), 3) for t in ts], added=[round(g("rho_dollars", t)-x, 3) for t, x in zip(ts, fuel)])
        print("added, cancelled and net at 5 s, from", p, [build[p][k][50] for k in ("added", "fuel", "net")], "MW at 5, 6, 7, 7.4 s", [build[p]["P"][j] for j in (50, 60, 70, 74)])
    passes = [sum(summary(x)[p][0] > 1 for x in R) for p in P4]; print("runs that pass one beta, by starting power:", dict(zip(P4, passes)), "of", len(R))
    json.dump(dict(build=build, passes=passes, P=grid, void=[round(void(p, NOM["slip"]), 2) for p in grid], steam=[round(step(p, NOM)[0], 4) for p in grid], fuel=round(step(200, NOM)[1], 4), cross=round(cross(NOM)), crossBand=[round(q(X, .05)), round(q(X, .95))], crossNight=round(night),
        ratio=[round(q(ratio, f), 1) for f in (.05, .5, .95)], runs=[dict(P=p, rho=round(s[p][0], 2), h=round(s[p][1]), frac=round(100*at(r["t"], r[f"p{p}.a"], 39.9), 1)) for p in P4],
        less=less, order=[all(o[0] for o in ok), all(o[1] for o in ok)], spread=[[round(summary(x)[p][1]) for x in R] for p in P4], spreadRho=[[round(summary(x)[p][0], 2) for x in R] for p in P4]), open(os.path.join(ROOT, "pages/data/lowpower.json"), "w"), separators=(",", ":"))
main()
