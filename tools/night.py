#!/usr/bin/env python3
"""The last fifty seconds, models/Night.mo, run with Rumoca: when each copy passes 530 MW and one beta. Writes pages/data/night.json (chapter 12).

The record has 530 MW passed at 01:23:43, three seconds after the button. Checks Rumoca against a second solver written
separately (solve, below: implicit steps for the neutrons), then repeats the run with each assumed or uncertain number changed.
"""
import json, math, os, re, subprocess, tempfile
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); RUMOCA = os.path.expanduser("~/dev/rumoca/target/release/rumoca")
B, L = .0048, .77e-3; G = ((.033, .219, .196, .395, .115, .042), (.0124, .0305, .111, .301, 1.14, 3.01))
COPIES = [(r, u) for r in ("soviet", "doe", "grs") for u in (False, True)]; name = lambda r, u: r+("_rise" if u else "")
CASES = [{}, dict(tau_v=.5), dict(tau_v=2), dict(dT_sub=2), dict(dT_sub=4), dict(kp=.01, ki=.025), dict(dT_nom=400), dict(dT_nom=800), dict(direct=.03), dict(direct=.1), dict(c_void=.025)]

def rumoca(ch, whole=False):
    s = open(os.path.join(ROOT, "models/Rbmk.mo")).read()+open(os.path.join(ROOT, "models/Night.mo")).read()
    head, s = s.split("model RbmkNightCore ")      # only the core's own parameters change; the components take theirs from it
    for k, v in ch.items(): s, c = re.subn(rf"(?m)^(  parameter Real {k}(?:\(unit = \"[^\"]*\"\))? = )[\d.e-]+", rf"\g<1>{v}", s); assert c == 1, k
    s = head+"model RbmkNightCore "+s
    with tempfile.TemporaryDirectory() as d:
        m, f = os.path.join(d, "m.mo"), os.path.join(d, "o.html"); open(m, "w").write(s)
        subprocess.run([RUMOCA, "--cache-dir", os.path.join(d, "c"), "sim", m, "-m", "Night", "--dt", "0.02", "--rtol", "1e-8", "--atol", "1e-10", "-o", f], check=True, capture_output=True)
        s = open(f).read()
    j = json.JSONDecoder().raw_decode(s[s.rindex('payload: {"version"')+9:])[0]; r = dict(zip(j["names"], j["allData"][1:])); t = j["allData"][0]
    if whole: return t, r
    def first(key, level):
        y = r[key]; i = next((i for i, q in enumerate(y) if t[i] >= 40 and q > level), None)
        return None if i is None else t[i]-40 if not i or y[i-1] > level else t[i-1]+(t[i]-t[i-1])*(level-y[i-1])/(y[i]-y[i-1])-40
    return {name(*c): (first(name(*c)+".P_MW", 530), first(name(*c)+".rho_dollars", 1), max(q for q, x in zip(r[name(*c)+".rho_dollars"], t) if x >= 40)) for c in COPIES}

def rods(kind, s):
    if kind != "grs": return 0 if s < .25 else min(1, (s-.25)/3)*(4.5e-3 if kind == "soviet" else .5e-3)
    P = ((0, 0), (.55, -.15), (1, -.15), (1.5, -.1), (2.8, .27), (3.8, .53), (5.2, .63), (6.5, .575), (7.8, .33), (9, 0), (9.7, -.5), (10.2, -1))
    return 0 if s <= 0 else B*next((y+(z-y)*(s-a)/(b-a) for (a, y), (b, z) in zip(P, P[1:]) if s < b), -1)

def solve(copy, dt=.0005, tau_v=1., dT_sub=3., kp=.02, ki=.05, dT_nom=600., direct=.05, c_void=.03):
    kind, up = copy; a, l = G; n = n0 = 1/16; m = 12000; k = math.log(336/200)/9; C = [q*B*n/(L*w) for q, w in zip(a, l)]
    def steam(Q, f): x = max(0, (Q-f*m*5400*dT_sub)/(f*m*1505e3))/2; return x*740/(x*740+(1-x)*36.5)
    v = v0 = steam(2e8, 1); F = F0 = 558+dT_nom*n; hold = 0; t530 = tb = None; sb = sum(q*B/L*w*dt/(1+w*dt) for q, w in zip(a, l))
    for i in range(round(50/dt)):
        t = i*dt; f = 1 if t < 4 else 1-.02*(t-4)/18 if t < 22 else .98-.105*(t-22)/17
        rho = rods(kind, t-40)+hold+c_void*(v-v0)-1.2e-5*(F-F0)
        if t >= 40: t530 = t-40 if t530 is None and n*3200 > 530 else t530; tb = t-40 if tb is None and rho > B else tb
        if t530 is not None and tb is not None: break
        new = (n+dt*sum(w*q/(1+w*dt) for w, q in zip(l, C)))/(1-dt*((rho-B)/L+sb)); C = [(q+dt*s*B/L*new)/(1+w*dt) for s, w, q in zip(a, l, C)]
        if t < 40: on = up and t > 31; want = n0*math.exp(k*(t-31)) if on else n0; hold += kp*((k*want*dt if on else 0)-(new-n))/n0+ki*dt*(want-n)/n0
        v += dt/tau_v*(steam(direct*new*3.2e9+(1-direct)*3.2e9*(F-558)/dT_nom, f)-v)
        th = 548.68/F; cp = (81.613*th*th*math.exp(th)/(math.exp(th)-1)**2+2*2.285e-3*F+2.36e7*18531.7*math.exp(-18531.7/F)/F**2)/.27003
        F += dt*(1-direct)*(new*3.2e9-3.2e9/dT_nom*(F-558))/(215e3*cp); n = new
    return t530, tb

def main():
    with ThreadPoolExecutor(3) as ex: R = list(ex.map(rumoca, CASES))
    with ProcessPoolExecutor(6) as ex: S = list(ex.map(solve, COPIES))
    f = lambda x: "never" if x is None else f"{x:.2f}"; worst = 0
    print("seconds after the button; the record has 530 MW at 3"); print("copy           530 MW (range)            one beta (range)         highest beta   second solver")
    for c, s in zip(COPIES, S):
        n = name(*c); A = [[r[n][k] for r in R] for k in (0, 1)]
        rng = lambda y: f"{f(y[0])} ({f(min((q for q in y if q is not None), default=None))} to {'never' if None in y else f(max(y))})"
        print(f"{n:14} {rng(A[0]):25} {rng(A[1]):25} {R[0][n][2]:6.2f}         {f(s[0])}, {f(s[1])}")
        for x, y in zip(s, R[0][n]): assert (x is None) == (y is None), n; worst = max(worst, abs(x-y) if x is not None else 0)
    print(f"largest difference between the two solvers: {worst:.3f} s")
    for c, r in zip(CASES, R): print(f"{str(c or 'nominal'):28}", "  ".join(f"{k} {f(v[0])}/{f(v[1])}" for k, v in r.items()))
    write(R)

def write(R):
    """pages/data/night.json for chapter 12: each copy's power until its average fuel reaches the DOE's failure energy."""
    t, r = rumoca({}, whole=True); keep = [i for i, x in enumerate(t) if (x < 38 and abs(x*2-round(x*2)) < 1e-6) or (x >= 38 and abs(x*20-round(x*20)) < 1e-6)]
    out = {"t": [round(t[i], 3) for i in keep], "flow": [round(r["soviet.flow_frac"][i], 4) for i in keep], "copies": {}}
    for c in COPIES:
        n = name(*c); failed = r[n+".fuel_failed"]
        out["copies"][n] = {"P": [None if failed[i] else round(r[n+".P_MW"][i], 1) for i in keep], "rho": [round(r[n+".rho_dollars"][i], 3) for i in keep], "rods": [round(r[n+".rho_rods_dollars"][i], 3) for i in keep],
          "t530": R[0][n][0], "tbeta": R[0][n][1], "top": round(R[0][n][2], 2), "range530": [min((x[n][0] for x in R if x[n][0] is not None), default=None), None if any(x[n][0] is None for x in R) else max(x[n][0] for x in R)],
          "rangebeta": [min((x[n][1] for x in R if x[n][1] is not None), default=None), None if any(x[n][1] is None for x in R) else max(x[n][1] for x in R)],
          "fail": next((round(t[i] - 40, 2) for i in range(len(t)) if failed[i]), None)}
    json.dump(out, open(os.path.join(ROOT, "pages/data/night.json"), "w"), separators=(",", ":")); print("pages/data/night.json")
if __name__ == "__main__": main()
