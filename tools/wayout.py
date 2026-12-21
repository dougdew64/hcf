#!/usr/bin/env python3
"""Was there a safe way out? Runs models/WayOut.mo, checks it, and varies its uncertain inputs. For chapter 22.

  python3 tools/wayout.py        (needs Rumoca's release binary; set RUMOCA to use another)

1. The quiet shutdown from 01:23 and from 00:28: what xenon, graphite and fuel add or take, against tools/day.py's separate solver.
2. 1,000 runs over day.py's ranges.
3. The rods: all together, a group at a time all the way in, a group at a time stopped when the water is out.
4. The power left to drift at 200 MW: how small a push sends it up instead of down.
"""
import json, os, random, subprocess, tempfile
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__))
D = {"__file__": os.path.join(HERE, "day.py"), "__name__": "day"}; exec(compile(open(D["__file__"]).read().replace("\nmain()\n", "\n"), "day.py", "exec"), D)
ROOT, RUMOCA, NOM, RANGE, at, power = (D[k] for k in ("ROOT", "RUMOCA", "NOM", "RANGE", "at", "power"))
BETA, STOPS = .0048, {"before_test": 24.283, "at_0028": 23.387}
def sim(model, dt, **k):
    with tempfile.TemporaryDirectory() as d:
        text = "".join(open(os.path.join(ROOT, "models", f+".mo")).read() for f in ("Rbmk", "Day", "Night", "WayOut"))
        head, tail = text.split(f"model {model} ")
        for n, v in k.items(): a = tail.index(f"parameter Real {n}"); e = tail.index("=", tail.index(")", a) if tail[a+15+len(n)] == "(" else a); z = tail.index(" \"", e); tail = tail[:e]+f"= {v}"+tail[z:]
        m, f = os.path.join(d, "m.mo"), os.path.join(d, "o.html"); open(m, "w").write(head+f"model {model} "+tail)
        p = subprocess.run([RUMOCA, "--cache-dir", os.path.join(d, "c"), "sim", m, "-m", model, "--dt", str(dt), "--rtol", "1e-8", "--atol", "1e-10", "-o", f], capture_output=True, text=True)
        if p.returncode: raise SystemExit(p.stderr[-3000:])
        s = open(f).read(); j = json.JSONDecoder().raw_decode(s[s.rindex('payload: {"version"')+9:])[0]; r = dict(zip(j["names"], j["allData"][1:])); r["t"] = j["allData"][0]; return r
def quiet(p, stop, hours=26, dt=.05):
    """The same from day.py's solver: (xenon, graphite, net) in beta, every dt hours after the stop."""
    n = round(stop/dt); o = D["solve"](p, T=stop+hours, dt=stop/n, pw=lambda t: power(t) if t < stop else 0)
    w = p["w_rod"]/BETA; b = o[n]; fuel = -p["alpha_f"]*p["dTf"]*200/3200/BETA
    return [((r[1]-b[1])*w, (r[4]-b[4])*w, (r[1]-b[1]+r[4]-b[4])*w+fuel) for r in o[n:]], stop/n
def one(p): return {k: quiet(p, s) for k, s in STOPS.items()}
def main():
    q = lambda v: [round(sorted(v)[int(f*(len(v)-1))], 2) for f in (.05, .5, .95)]
    w = sim("WayOut", .02); worst = 0
    for k, stop in STOPS.items():
        fine, h = quiet(NOM, stop, dt=.01)
        worst = max(worst, max(abs(at(w["t"], w[k+".net"], stop+i*h)-fine[i][2]) for i in range(5, 2300)))
    print(f"verification: Rumoca and the separate solver differ by at most {worst:.1e} beta over 23 hours")
    random.seed(1986); ps = [{k: random.uniform(*RANGE[k][:2]) for k in NOM} for _ in range(1000)]
    with ProcessPoolExecutor(6) as ex: R = list(ex.map(one, ps, chunksize=20))
    for k, stop in STOPS.items():
        print(k)
        for h in (1/6, .5, 1, 2, 4, 8): c = [r[k][0][round(h/r[k][1])] for r in R]; print(f"  {h*60:4.0f} min  nominal xenon {at(w['t'], w[k+'.xenon'], stop+h):+.2f} graphite {at(w['t'], w[k+'.graphite'], stop+h):+.2f} net {at(w['t'], w[k+'.net'], stop+h):+.2f}; 90%: xenon {q([x[0] for x in c])} graphite {q([x[1] for x in c])} net {q([x[2] for x in c])}")
        def wait(r, b): o, h = r[k]; return next((i*h*60 for i, x in enumerate(o) if x[2] < -b), 9e9)
        for b in (.1, .63, .94): print(f"  minutes until {b} beta is covered, 90% of runs: {q([wait(r, b) for r in R])}")
        print("  hours until it's all given back:", q([next((i*h for i, x in enumerate(o) if i*h > 3 and x[2] > 0), 26) for o, h in (r[k] for r in R)]), "; graphite took more than xenon at 1 h in", sum(r[k][0][round(1/r[k][1])][1] < r[k][0][round(1/r[k][1])][0] for r in R)/len(R))
    for g in (1, 4, 12, 24):
        r = sim("RodsIn", .05, group=g); e = r["t"]; print(f"rods, {g} at a time: highest {max(r['full']):+.3f} beta going all the way in; stopped at 1.25 m {max(r['partway']):+.3f}, ending {r['partway'][-1]:+.3f}; all rods together {max(r['together']):+.2f}; {164/g*17.5/60:.0f} min")
    def drift(**k):
        r = sim("Drift", .5, **k); P = r["P_MW"]; i = next((i for i, x in enumerate(P) if x > 900), None); return (True, r["t"][i]) if i is not None else (False, [round(at(r["t"], P, s)) for s in (60, 300, 600)])
    for x in (-.1, -.03, 0, .001, .003, .01): print("left to drift, push", x, "->", "UP past 900 MW at %.0f s" % drift(push=x)[1] if drift(push=x)[0] else f"down, MW at 1, 5, 10 min {drift(push=x)[1]}")
    def edge(v):
        lo, hi = -.02, .2
        for _ in range(8): m = (lo+hi)/2; lo, hi = (lo, m) if drift(push=m, **v)[0] else (m, hi)
        return v, round(lo, 4), round(hi, 4)
    V = [{}, dict(c_void=.02), dict(tau_v=2), dict(sub=2), dict(sub=4), dict(ramp=-.004), dict(ramp=-.016)]
    with ThreadPoolExecutor(4) as ex:
        for v, lo, hi in ex.map(edge, V): print("  smallest push that sends the power up:", v or "nominal", f"between {lo} and {hi} beta")
if __name__ == "__main__": main()
