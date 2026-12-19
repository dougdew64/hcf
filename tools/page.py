#!/usr/bin/env python3
"""Build a chapter's web page: one self-contained file, with the prose taken from the narration script.

  python3 tools/page.py ep2-ch06-the-test      pages/src/<name>.html -> pages/<name>.html

The source file is plain HTML with these marks:
  <!--css--> <!--js--> <!--live--> <!--scram--> <!--sources-->  shared style and code, simulator, moving rods, sources table
  <!--data name=file.json-->                    pages/data/file.json as the JavaScript constant `name`
  <!--model name=Day-->                         models/Day.mo as the constant `name`, for the page to compile and run
  <!--params name=Day-->                        the model's parameters that have ranges, for its controls (npm run vendor)
  <!--modeltext Day-->                          models/Day.mo as text to read
  <!--prose from="Heading." to="Heading."-->    the script from one heading up to the next ("" is the start or the end)
  <!--cue "Paragraph starts" 6.07 "07:10"-->    a moment (hours) that a paragraph sets in the page's drawing
  <template data-after="Paragraph starts">      a figure, placed after that paragraph
Every paragraph named must match exactly one in the script, or the build stops. Recording times come from
tools/align.py; run it again after rendering.
"""
import hashlib, html, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from align import sentences, root
R = lambda *p: open(os.path.join(root, *p)).read()
slug = lambda s: re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")

def sources(md):
    out, tab = [], []
    def inline(x):
        x = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", re.sub(r"`(.+?)`", r"<code>\1</code>", html.escape(x, quote=False)))
        return re.sub(r"(?<!\w)\*(\S[^*]*?)\*(?!\w)", r"<i>\1</i>", x)
    def flush():
        if tab: out.append('<div class="tw"><table>'+"".join("<tr>"+"".join(f"<{t}>{inline(c.strip())}</{t}>" for c in r.strip("|").split("|"))+"</tr>" for i, r in enumerate(tab) if i != 1 for t in ["th" if i == 0 else "td"])+"</table></div>"); tab.clear()
    for l in md.split("\n")[1:]:
        if l.startswith("|"): tab.append(l); continue
        flush()
        if l.startswith("## "): out.append(f"<h3>{inline(l[3:])}</h3>")
        elif l.startswith("- "): out.append(f"<p>{inline(l[2:])}</p>")
        elif l.strip(): out.append(f"<p>{inline(l)}</p>")
    flush(); return "\n".join(out)

def main(name):
    src, script = R("pages/src", name+".html"), os.path.join(root, "chapters", name+".txt")
    times = json.loads(R("pages/data", name+".times.json")); paras = sentences(script)
    if sum(map(len, paras)) != len(times["starts"]): sys.exit("the recording's times are for another version of the script: run tools/align.py")
    text = [" ".join(p) for p in paras]; curl = lambda x: html.escape(x.replace("'", "\u2019"), quote=False)
    head = [i > 0 and len(p) == 1 and len(p[0].split()) <= 7 for i, p in enumerate(paras)]
    def find(start):
        m = [i for i, t in enumerate(text) if not head[i] and t.startswith(start)]
        if len(m) != 1: sys.exit(f"{len(m)} paragraphs start with: {start}")
        return m[0]
    after, cue = {}, {}
    def take(m): after.setdefault(find(html.unescape(m[1])), []).append(m[2].strip()); return ""
    src = re.sub(r'<template data-after="(.+?)">(.*?)</template>\n?', take, src, flags=re.S)
    def takecue(m): cue[find(m[1])] = (m[2], m[3]); return ""
    src = re.sub(r'<!--cue "(.+?)" ([\d.]+) "(.+?)"-->\n?', takecue, src)
    used = set()
    def prose(m):
        a = next(i for i, t in enumerate(text) if t == m[1]) if m[1] else 1
        b = next(i for i, t in enumerate(text) if t == m[2]) if m[2] else len(text)
        n = sum(len(p) for p in paras[:a]); out = []
        for i in range(a, b):
            used.add(i); t0 = times["starts"][n]
            if head[i]: out.append(f'<h2 id="{slug(text[i])}" data-h="{t0}"><span class="s" data-t="{t0}">{html.escape(text[i].rstrip("."))}</span></h2>'); n += 1; continue
            s = []
            for x in paras[i]: s.append(f'<span class="s" data-t="{times["starts"][n]}">{curl(x)}</span>'); n += 1
            c = cue.get(i)
            out.append(f'<p{f" class=cue data-cue={c[0]}" if c else ""}>'+(f'<button class="at" data-at="{c[0]}">{c[1]}</button>' if c else "")+" ".join(s)+"</p>")
            out += after.pop(i, [])
        return "\n".join(out)
    src = re.sub(r'<!--prose from="(.*?)" to="(.*?)"-->', prose, src)
    if after: sys.exit("figures left over: their paragraphs are outside the prose shown")
    missing = [text[i][:60] for i in range(1, len(text)) if i not in used]
    if missing: sys.exit(f"script text missing from the page: {missing}")
    src = re.sub(r"<!--data (\w+)=(\S+)-->", lambda m: f"const {m[1]} = {R('pages/data', m[2])};", src)
    def params(m):
        j = json.loads(R("pages/data", m[2]+".params.json"))
        if j["sha"] != hashlib.sha256(R("models", m[2]+".mo").encode()).hexdigest(): sys.exit(f"models/{m[2]}.mo has changed: run npm run vendor")
        return f"const {m[1]} = {json.dumps(j['params'])};"
    src = re.sub(r"<!--params (\w+)=(\w+)-->", params, src)
    src = re.sub(r"<!--model (\w+)=(\w+)-->", lambda m: f"const {m[1]} = {json.dumps(R('models', m[2]+'.mo')).replace('</', '<\\/')};", src)
    src = re.sub(r"<!--modeltext (\w+)-->", lambda m: html.escape(R("models", m[1]+".mo"), quote=False), src)
    md = R("chapters", re.match(r"ep\d-ch\d\d|ep1-intro", name)[0]+"-sources.md")
    for mark, f in {"<!--css-->": R("pages/src/hcf.css"), "<!--js-->": R("pages/src/hcf.js"), "<!--live-->": R("pages/src/live.js"), "<!--scram-->": R("pages/src/scram.js"), "<!--sources-->": sources(md), "<!--total-->": str(times["total"])}.items(): src = src.replace(mark, f)
    if "<!--" in src: sys.exit("unknown mark: "+src[src.index("<!--"):][:80])
    open(os.path.join(root, "pages", name+".html"), "w").write(src)
    print(f"pages/{name}.html  {len(src)//1024} KB")
main(sys.argv[1])
