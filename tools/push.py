#!/usr/bin/env python3
"""The same push at 200 MW and at full power: models/Push.mo, run with Rumoca -> pages/data/push.json, for chapter 7.

Checks each run against a second solver written separately (implicit steps for the neutrons, below), then repeats the
0.1 beta push with the uncertain inputs drawn at random, to see how often one settles and the other runs away.
"""
import bisect, json, math, os, random, re, subprocess, tempfile
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); RUMOCA = os.path.expanduser("~/dev/rumoca/target/release/rumoca")
PUSHES, T, STOP = (.05, .1, .15, .2, .3), 60, 6400   # a line stops at twice full power: the fuel and the rest would no longer behave so
B, L = .0048, .77e-3; G = ((.033, .219, .196, .395, .115, .042), (.0124, .0305, .111, .301, 1.14, 3.01))

def rumoca(push):
    with tempfile.TemporaryDirectory() as d:
        s = open(os.path.join(ROOT, "models/Rbmk.mo")).read()+open(os.path.join(ROOT, "models/Push.mo")).read(); s, c = re.subn(r"(model Push \"[^\"]*\"\s+parameter Real push = )[\d.]+", rf"\g<1>{push}", s); assert c == 1
        m, f = os.path.join(d, "m.mo"), os.path.join(d, "o.html"); open(m, "w").write(s)
        subprocess.run([RUMOCA, "--cache-dir", os.path.join(d, "c"), "sim", m, "-m", "Push", "--dt", "0.02", "--rtol", "1e-8", "--atol", "1e-10", "-o", f], check=True, capture_output=True)
        s = open(f).read()
    j = json.JSONDecoder().raw_decode(s[s.rindex('payload: {"version"')+9:])[0]; r = dict(zip(j["names"], j["allData"][1:])); r["t"] = j["allData"][0]; return r

def solve(P0, push, T=T, dt=.001, c_void=2e-4, alpha=-1.2e-5, tau=1., slip=1.6, dTf=600, direct=.05):
    """Power every 0.1 s, until it passes twice full power."""
    a, l = G; n = P0/3200; m = 3200e6/(5400*14+.145*1505e3); sub = 14*P0/3200; cs = slip*36.5/740
    def void(Q):
        x = max(1e-6, (Q*1e6/m-5400*sub)/1505e3); z = 5400*sub/1505e3/x
        return 100/(1+z)*(1/(1-cs)-cs/(1-cs)**2*math.log((cs+(1-cs)*x)/cs)/x)
    C = [q*B*n/(L*k) for q, k in zip(a, l)]; v = v0 = void(P0); F = F0 = 558+dTf*n; out = []; e = 1/(1+dt/tau)
    sb = sum(q*B/L*k*dt/(1+k*dt) for q, k in zip(a, l))
    for i in range(round(T/dt)+1):
        if i % round(.1/dt) == 0: out.append(n*3200)
        if n*3200 > STOP: break
        rho = push*B*min(1, i*dt)+c_void*(v-v0)+alpha*(F-F0)
        n = (n+dt*sum(k*q/(1+k*dt) for k, q in zip(l, C)))/(1-dt*((rho-B)/L+sb)); C = [(c+dt*q*B/L*n)/(1+k*dt) for q, k, c in zip(a, l, C)]
        v = (v+dt/tau*void(direct*n*3200+(1-direct)*3200*(F-558)/dTf))*e
        th = 548.68/F; cp = (81.613*th*th*math.exp(th)/(math.exp(th)-1)**2+2*2.285e-3*F+2.36e7*18531.7*math.exp(-18531.7/F)/F**2)/.27003
        F += dt*(1-direct)*(n*3200e6-3200e6/dTf*(F-558))/(215e3*cp)
    return out

def tenfold(d):
    """Seconds for the power to grow tenfold, once the growth is steady, at a constant d beta with no feedback."""
    lo, hi = 1e-9, 1e5
    for _ in range(200):
        w = math.sqrt(lo*hi); lo, hi = (w, hi) if w*L/B+sum(q*w/(w+k) for q, k in zip(*G)) < d else (lo, w)
    return math.log(10)/w

def draw(i):
    r = random.Random(1986+i); k = dict(c_void=r.uniform(1.5e-4, 3e-4), alpha=r.uniform(-1.4e-5, -1e-5), tau=r.uniform(.3, 2), slip=r.uniform(1, 2.5), dTf=r.uniform(450, 750), direct=r.uniform(.03, .1))
    a, b = (solve(P, .1, dt=.004, **k) for P in (200, 3200))
    return k, a[-1], a[-1] > 3200, b[-1] < STOP and abs(b[-1]-b[-50]) < .02*b[-1], b[-1]

def main():
    with ThreadPoolExecutor(3) as ex: R = dict(zip(PUSHES, ex.map(rumoca, PUSHES)))
    ten = {d: round(tenfold(d), 3) for d in (.1, .25, .5, .75, .9, 1, 1.1, 1.25, 1.5, 2)}; print("seconds to grow tenfold, by beta:", ten)
    runs, worst = [], 0
    for p in PUSHES:
        r, q = R[p], dict(push=p)
        for name, P0 in (("low", 200), ("full", 3200)):
            P = r[name+".P"]; end = next((i for i, y in enumerate(P) if y > STOP), len(P)-1); tend = r["t"][end]; ts = [k*.5 if tend > 12 else k*.1 for k in range(int(tend/(.5 if tend > 12 else .1))+1)]+[tend]
            at = lambda key: (lambda y: [y[min(bisect.bisect_left(r["t"], t), len(y)-1)] for t in ts])(r[f"{name}.{key}"])
            mine = solve(P0, p); other = [P[min(bisect.bisect_left(r["t"], k*.1-1e-9), len(P)-1)] for k in range(len(mine))]
            worst = max([worst]+[abs(math.log(x/y)) for x, y in zip(mine, other) if max(x, y) < 3200 or name == "full" and y < STOP])
            q[name] = dict(t=[round(t, 2) for t in ts], P=[round(x) for x in at("P")], rho=[round(x, 3) for x in at("rho_b")], steam=[round(x, 3) for x in at("steam_b")], fuel=[round(x, 3) for x in at("fuel_b")], off=tend < T-.1)
            print(f"push {p} from {P0}: ends at {tend:.1f} s, {P[end]:.0f} MW, {r[name+'.rho_b'][end]:.2f} beta, highest {max(r[name+'.rho_b'][:end+1]):.2f}, fuel +{r[name+'.T_f'][end]-r[name+'.T_f'][0]:.0f} K" + (f"; passes full power at {next(t for t, y in zip(r['t'], P) if y > 3200):.1f} s" if name == "low" and P[end] > 3200 else ""))
        runs.append(q)
    print(f"largest difference between the two solvers: {100*(math.exp(worst)-1):.2f}% in power")
    with ProcessPoolExecutor(6) as ex: D = list(ex.map(draw, range(240), chunksize=4))
    s = [sum(d[2] for d in D), sum(d[3] for d in D), sum(d[2] and d[3] for d in D), len(D)]
    print(f"of {s[3]} draws: 200 MW passes full power within a minute in {s[0]}, 3200 MW settles in {s[1]}, both in {s[2]}")
    print("every draw: 200 MW grows by a larger factor than 3200 MW:", all(d[1]/200 > d[4]/3200 for d in D))
    json.dump(dict(tenfold=ten, runs=runs, draws=s, share=G[0], lam=G[1], beta=B, Lambda=L), open(os.path.join(ROOT, "pages/data/push.json"), "w"), separators=(",", ":"))
if __name__ == "__main__": main()
