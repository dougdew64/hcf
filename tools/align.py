#!/usr/bin/env python3
"""Time every sentence of a recording, so a page can follow the voice.

  python3 tools/align.py chapters/ep2-ch08-the-test.txt   -> pages/data/ep2-ch08-the-test.times.json

Piper puts a silence of 0.45 s after each sentence. This finds the silences and matches them to the
script's sentences; it stops if the counts differ, or if the lengths don't follow the text.
"""
import json, math, os, re, subprocess, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def sentences(path):
    """[[sentence, ...] for each line of the script]"""
    return [re.findall(r".+?[.?!](?=\s|$)", l.strip()) for l in open(path) if l.strip()]
def main(script):
    name = os.path.basename(script)[:-4]
    audio = f"{root}/audio/{name}-en_GB-alan-medium.m4b"
    err = subprocess.run(["ffmpeg", "-hide_banner", "-i", audio, "-af", "silencedetect=noise=-60dB:d=0.35", "-f", "null", "-"], capture_output=True, text=True).stderr
    h, m, s = re.search(r"Duration: (\d+):(\d+):([\d.]+)", err).groups(); total = int(h)*3600+int(m)*60+float(s)
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]; starts = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", err)]
    flat = [x for p in sentences(script) for x in p]
    begin = [0.0]+[e for e in ends if e < total-.3]
    if len(begin) != len(flat): sys.exit(f"{len(flat)} sentences but {len(begin)} stretches of speech")
    stop = [next((s for s in starts if s > b), total) for b in begin]
    x = [len(t) for t in flat]; y = [b-a for a, b in zip(begin, stop)]; n = len(x); mx, my = sum(x)/n, sum(y)/n
    r = sum((a-mx)*(b-my) for a, b in zip(x, y))/math.sqrt(sum((a-mx)**2 for a in x)*sum((b-my)**2 for b in y))
    if r < .95: sys.exit(f"lengths don't follow the text (r = {r:.3f})")
    json.dump(dict(total=round(total, 2), starts=[round(b, 2) for b in begin]), open(f"{root}/pages/data/{name}.times.json", "w"), separators=(",", ":"))
    print(f"{name}: {n} sentences, length correlation {r:.3f}")
if __name__ == "__main__": main(sys.argv[1])
