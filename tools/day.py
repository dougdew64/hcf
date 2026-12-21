#!/usr/bin/env python3
"""Run models/Day.mo, check it, and write pages/data/day.json for the web pages.

  python3 tools/day.py        (needs Rumoca's release binary; set RUMOCA to use another)

1. Runs Day and DayWhatIf with Rumoca.
2. Verification: solves the same equations again here (exact steps between small intervals of
   constant power, no shared code) and reports the largest difference in the margin. Also halves the step.
3. Uncertainty: 2,000 runs, every uncertain input drawn evenly from the range below, and how strongly
   each input moves the margin at 07:10 and 01:22. The ranges are judgments, stated with their reasons.
"""
import json, math, os, random, subprocess, sys, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RUMOCA = os.environ.get("RUMOCA", os.path.expanduser("~/dev/rumoca/target/release/rumoca"))

NOM = dict(fissile=.012, xe=1.0, c_void=2e-4, alpha_f=-1.2e-5, alpha_g=6e-5, slip=1.6, dTf=600, dTg=341,
           resist=1.6, gasTime=1.0, w_rod=.105/211, cp=1644)
RANGE = {  # input: (low, high, label, why)
 "fissile": (.009, .016, "Fissile fraction, which sets xenon's burnup", "2.0% fuel burned to about 10 MWd/kg; our estimate"),
 "xe":      (.85, 1.15, "Xenon's reactivity per atom", "leaves out fast fission, resonance capture and flux shape"),
 "c_void":  (1.5e-4, 3e-4, "Void coefficient", "INSAG-7 gives 2.0e-4; 3e-4 was quoted for the night (DOE/NE-0076, App. F)"),
 "alpha_f": (-1.4e-5, -1.0e-5, "Fuel temperature coefficient", "NUREG-1250 Table 2.4: -1.0 to -1.2e-5"),
 "alpha_g": (4.5e-5, 6.5e-5, "Graphite temperature coefficient", "NUREG-1250 Table 2.4: 3.2 to 6.0e-5, rising with burnup"),
 "slip":    (1.0, 2.5, "Steam speed over water speed", "sets full-power void between about 25% and 41% (DOE/NE-0076)"),
 "dTf":     (450, 750, "Fuel above coolant at full power, K", "assumed"),
 "dTg":     (316, 366, "Graphite above coolant at full power, K", "600 to 650 C (NUREG-1250, p. 3-31)"),
 "resist":  (1.3, 1.8, "Nitrogen's insulation of the graphite", "GRS-121: 1 to 1.5 beta of reactivity"),
 "gasTime": (.5, 4, "Time to change the gas, h", "assumed"),
 "w_rod":   (.00040, .00055, "One rod's worth", "0.050% from INSAG-7 Table II-I, spread for rod position"),
 "cp":      (1560, 1730, "Graphite heat capacity", "plus or minus 5%"),
}
PTS = [(0,3200),(.5,2800),(1.2,2050),(2.1,1950),(2.68,1600),(3.12,1500),(22.067,1500),(22.983,720),(23.367,500),(23.387,30),(23.462,30),(23.95,200),(99,200)]
def power(t):
    for (a,p),(b,q) in zip(PTS, PTS[1:]):
        if t < b: return p + (q-p)*(t-a)/(b-a)

def history(T_first=3.12, P_half=1500, t_resume=22.067, P_low=30, P_test=200):
    """The power with the operators' choices changed, written again here rather than read from the model."""
    top = max(P_low, P_test); r = P_half/1500
    def p(t):
        s = t-t_resume
        if s < 0: return 3200-(3200-power(min(t*3.12/T_first, 10)))*(3200-P_half)/1700
        if s < 1.3: return max(P_low, power(22.067+s)*r)
        for a, b, x, y in ((1.3, 1.32, max(P_low, 500*r), P_low), (1.32, 1.395, P_low, P_low), (1.395, 1.883, P_low, top)):
            if s < b: return x+(y-x)*(s-a)/(b-a)
        return top
    return p

def solve(p, T=24.3, dt=.02, hold=True, pw=None, t8=23.95):
    """Independent solution: exact linear steps with power and gas frozen at mid-step."""
    lI, lX = math.log(2)/6.57, math.log(2)/9.10
    burn = 3.2e9/3.204e-11/(190e6/238*6.022e23*p["fissile"])*2.6e6/582*3600/lX
    I, X = .06/lI, .063/(lX*(1+burn)); X0 = X
    cs = p["slip"]*36.5/740; hs = 5400*14/1505e3/.145
    def void(x):
        x = max(x, 1e-4)
        # average of the local void over the boiling length, by Simpson's rule (the model uses the formula)
        f = lambda s: s*x/(s*x + cs*(1-s*x)); m = 24
        return 100/(1+hs)*sum((1 if i in (0,m) else 4 if i%2 else 2)*f(i/m) for i in range(m+1))/(3*m)
    v0 = void(.145); Tg = p["dTg"]; tau = 1.7e6*p["cp"]*Tg/(.055*3.2e9)/3600
    if pw: pass
    elif hold: pw = power
    else: pw, t8 = (lambda t: power(t if t < 12.9 else t+9.167)), 14.783
    out = []; n = round(T/dt); w = p["w_rod"]
    for k in range(n+1):
        t = k*dt; P = pw(t)/3200
        xe = -p["xe"]*burn*lX*(X-X0)/2.42/w
        vo = p["c_void"]*(void(.145*P/(1.15 if t > t8 else 1))-v0)/w
        fu = p["alpha_f"]*p["dTf"]*(P-1)/w; gr = p["alpha_g"]*(Tg-p["dTg"])/w
        out.append((31+xe+vo+fu+gr, xe, vo, fu, gr, X/X0))
        P = pw(t+dt/2)/3200; g = p["gasTime"]
        R = 1+(p["resist"]-1)*min(1, max(0, (t+dt/2-2.65)/g))
        Ie = .06*P/lI; Im = Ie+(I-Ie)*math.exp(-lI*dt/2); I = Ie+(I-Ie)*math.exp(-lI*dt)
        L = lX*(1+burn*P); Xe = (.003*P+lI*Im)/L; X = Xe+(X-Xe)*math.exp(-L*dt)
        Te = p["dTg"]*P*R; Tg = Te+(Tg-Te)*math.exp(-dt/(tau*R))
    return out

def rumoca(model, dt=.02):
    with tempfile.TemporaryDirectory() as d:
        f = os.path.join(d, "o.html")
        subprocess.run([RUMOCA, "--cache-dir", os.path.join(d, "c"), "sim", os.path.join(ROOT, "models/Day.mo"), "--source-root", os.path.join(ROOT, "models/Rbmk.mo"), "-m", model,
                        "--dt", str(dt), "--rtol", "1e-8", "--atol", "1e-10", "-o", f], check=True, capture_output=True)
        s = open(f).read()
    j = json.JSONDecoder().raw_decode(s[s.rindex('payload: {"version"')+9:])[0]
    r = dict(zip(j["names"], j["allData"][1:])); r["t"] = j["allData"][0]; return r

def at(ts, ys, t):
    import bisect
    i = min(max(bisect.bisect_left(ts, t), 1), len(ts)-1); a, b = ts[i-1], ts[i]
    return ys[i] if b == a else ys[i-1]+(ys[i]-ys[i-1])*(t-a)/(b-a)

def cases():
    """Runs with changed parameters, for tests/day.test.mjs to compare with Rumoca in WebAssembly."""
    rnd = random.Random(26); out = []
    ops = dict(T_first=(.5, 12), P_half=(800, 2400), t_resume=(12.9, 36), P_low=(0, 700), P_test=(0, 1000))
    names = dict(xe="xeWorth", cp="cpg")
    for i in range(14):
        o = {k: round(rnd.uniform(*v), 3) for k, v in ops.items()} if i % 2 else {}
        c = {k: rnd.uniform(*RANGE[k][:2]) for k in RANGE} if i > 1 else {}
        if i == 0: o = {}
        T = o.get("t_resume", 22.067)+2.2
        y = solve({**NOM, **c}, T=T, dt=.01, pw=history(**o), t8=o.get("t_resume", 22.067)+1.883)
        out.append(dict(set={f"core.{names.get(k, k)}": v for k, v in {**o, **c}.items()}, T=T, t=[k*.5 for k in range(int(T/.5)+1)],
                        margin=[round(y[k*50][0], 3) for k in range(int(T/.5)+1)], xenon=[round(y[k*50][5], 4) for k in range(int(T/.5)+1)]))
    json.dump(out, open(os.path.join(ROOT, "tests/day.cases.json"), "w"), separators=(",", ":"))

def main():
    cases()
    day, wi = rumoca("Day"), rumoca("DayWhatIf")
    mine, fine = solve(NOM), solve(NOM, dt=.01)
    diff = max(abs(at(day["t"], day["core.margin"], k*.02)-mine[k][0]) for k in range(len(mine)))
    half = max(abs(mine[k][0]-fine[2*k][0]) for k in range(len(mine)))
    print(f"verification: Rumoca and the independent solver differ by at most {diff:.3f} rods; halving the step, {half:.3f}")
    random.seed(1986); N = 2000; runs = []; ins = []
    for _ in range(N):
        p = {k: random.uniform(*RANGE[k][:2]) for k in NOM}; ins.append(p); runs.append(solve(p, dt=.05))
    q = lambda v, f: sorted(v)[int(f*(len(v)-1))]
    band = [[round(k*.05, 2)]+[round(q([r[k][0] for r in runs], f), 2) for f in (.05, .5, .95)] for k in range(0, len(runs[0]), 4)]
    def stat(t, i=0): 
        v = [r[round(t/.05)][i] for r in runs]; return [round(q(v, f), 1) for f in (.05, .5, .95)]
    obs = [(6.067, "07:10", 13.2, 13.2), (14.233, "15:20", 16.8, 16.8), (22.05, "23:10", 26, 26), (24.275, "01:22", 6, 8)]
    checks = []
    for t, c, lo, hi in obs:
        m = at(day["t"], day["core.margin"], t); s = stat(t); checks.append(dict(t=t, clock=c, lo=lo, hi=hi, model=round(m, 1), band=s))
        print(c, "logged", lo, hi, "model", round(m, 1), "90% of runs", s)
    print("03:00 model", round(at(day["t"], day["core.margin"], 1.9), 1), stat(1.9), "record: just under 26")
    a, b = round(22.05/.05), round(24.3/.05)
    night = {n: [round(q([r[b][i]-r[a][i] for r in runs], f), 1) for f in (.05, .5, .95)] for i, n in enumerate(["margin", "xe", "void", "fuel", "graphite"])}
    c = round(6.05/.05); morn = {n: [round(q([r[c][i]-(31 if i == 0 else 0) for r in runs], f), 1) for f in (.05, .5, .95)] for i, n in enumerate(["margin", "xe", "void", "fuel", "graphite"])}
    share = sum((r[b][1]-r[a][1]) > (r[c][1]) for r in runs)/N; big = sum(abs(r[b][1]-r[a][1]) < abs(r[b][4]-r[a][4]) for r in runs)/N
    print("night change", night, "\nmorning change", morn, f"\nnight xenon smaller than morning xenon in {share:.1%} of runs; smaller than graphite at night in {big:.1%}")
    nh0 = [solve(p, T=15.15, dt=.05, hold=False)[303][0] for p in ins]; print('no hold: margin below zero at the test in', sum(v < 0 for v in nh0)/N)
    gain = [r[b][0]-v for v, r in zip(nh0, runs)]; gain = [round(q(gain, f), 1) for f in (.05, .5, .95)]
    print('rods the hold gave back, at the test', gain)
    def corr(x, y):
        mx, my = sum(x)/N, sum(y)/N; return sum((u-mx)*(v-my) for u, v in zip(x, y))/math.sqrt(sum((u-mx)**2 for u in x)*sum((v-my)**2 for v in y))
    sens = [dict(label=RANGE[k][2], why=RANGE[k][3], lo=RANGE[k][0], hi=RANGE[k][1], nom=NOM[k], am=round(corr([p[k] for p in ins], [r[c][0] for r in runs]), 2),
                 night=round(corr([p[k] for p in ins], [r[b][0] for r in runs]), 2)) for k in NOM]
    sens.sort(key=lambda s: -abs(s["night"]))
    for s in sens: print(f"  {s['label']:48s} 07:10 {s['am']:+.2f}  01:22 {s['night']:+.2f}")
    grid = sorted({round(i*.1, 2) for i in range(243)} | {round(21.9+i*.02, 2) for i in range(121)})
    ser = lambda r, pre, g: {n: [round(at(r["t"], r[pre+"."+v], t), 3 if n in ("X", "I") else 1 if n in ("P", "Tg") else 2) for t in g]
          for n, v in dict(P="P_MW", X="X_rel", I="I_rel", m="margin", xe="rods_xe", vo="rods_void", fu="rods_fuel", gr="rods_graphite", Tg="T_graphite_C", v="void_pct").items()}
    long = [round(i*.2, 1) for i in range(301)]
    nh = sorted({round(i*.1, 2) for i in range(152)} | {round(12.8+i*.02, 2) for i in range(116)})
    eps_t = [i*.02 for i in range(101)]; e15 = next(t for t in eps_t if at(wi["t"], wi["eps3.margin"], t) < 15 and t > .03)
    print("eps3 crosses 15 rods at", round(e15, 2), "h; at 1 h", round(at(wi["t"], wi["eps3.margin"], 1), 1))
    json.dump(dict(t=grid, day=ser(day, "core", grid), band=band, checks=checks, night=night, morning=morn, sens=sens,
                   nohold=dict(t=nh, **ser(wi, "no_hold", nh)), nofall=dict(t=grid, **ser(wi, "no_fall", grid)),
                   shut=dict(t=long, X=ser(wi, "shut", long)["X"], P=ser(wi, "shut", long)["P"]), eps3=round(e15, 2),
                   verify=round(diff, 3), xsmall=share, xlessgr=big, at3=stat(1.9), gain=gain), open(os.path.join(ROOT, "pages/data/day.json"), "w"), separators=(",", ":"))
main()
