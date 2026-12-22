#!/usr/bin/env python3
"""Build a chapter's web page: one self-contained file, with the prose taken from the narration script.

  python3 tools/page.py ep2-ch09-the-test      pages/src/<name>.html -> pages/<name>.html

The source file is plain HTML with these marks:
  <!--css--> <!--js--> <!--live--> <!--sources-->  shared style and code, simulator, sources table
  <!--code name-->                              pages/src/name.js: scram (moving rods), day (the day's record), rodfilm (the day's film), conditions (the conditions named in 1983)
  <!--documents INSAG-7, INSAG-1-->             links to those documents, from pages/data/documents.json; auto: every one the page cites
  <!--contents-->                               a list item linking to each heading of the prose
  <!--cite--> ... <!--/cite-->                  a table whose cited pages become links, as they do in the sources table
  <!--data name=file.json-->                    pages/data/file.json as the JavaScript constant `name`
  <!--model name=Day-->                         models/Rbmk.mo and models/Day.mo as the constant `name`, for the page to compile and run
  <!--params name=Day-->                        the model's parameters that have ranges, for its controls (npm run vendor)
  <!--modeltext Day-->                          models/Day.mo as text to read
  <!--modeltext Rbmk.Xenon-->                   one class of models/Rbmk.mo (or any model file), its comments set apart, to read beside the text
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
model = lambda m: R("models", "Rbmk.mo")+R("models", m+".mo")    # a model as Rumoca compiles it: the components package, then the model
slug = lambda s: re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")

DOCS = json.loads(R("pages/data/documents.json")); BY = {n: d for d in DOCS for n in d["names"]}
PAGES = r"\bpp?\. (?P<list>(?:[A-Z]-)?\d+(?:-\d+)?(?:(?:, | and )\d+(?:-\d+)?(?![\d-]*\.?\d))*)"
MARK = re.compile(r"(?P<skip><(a|code)\b.*?</\2>|<[^>]+>)|(?P<url>https?://[^\s<>)]*[^\s<>).,;])|(?P<doc>"+"|".join(re.escape(n)+r"(?![\w-])" for n in sorted(BY, key=len, reverse=True))+r")|(?P<pages>"+PAGES+r")|(?P<sec>\bsection (?P<num>\d+(?:\.\d+)*))", re.S)
def link(x):
    """Link citations in HTML: a page to that page of the document last named, and a document with no page to its start."""
    A = lambda u, t, tip="": f'<a href="{u}" target="_blank" rel="noopener"{tip}>{t}</a>'
    out, at, doc, named = [], 0, None, None      # named: where the current document's name is in `out`, until a page is linked
    def end():
        if named is not None: out[named] = A(doc["url"], out[named])
    def page(m):
        if "pages" in doc and m[0] in doc["pages"]: return A(f'{doc["url"]}#page={doc["pages"][m[0]]}', m[0])
        if doc.get("whole"): return A(doc["url"], m[0], f' title="Opens the document: go to page {m[0]}"')
        if "offset" not in doc: return m[0]
        n = int(m[0].split("-")[0])+doc["offset"]
        return A(doc["url"], m[0], f' title="Page {n} of the PDF"') if doc.get("download") else A(f'{doc["url"]}#page={n}', m[0])
    for m in MARK.finditer(x):
        out.append(x[at:m.start()]); at = m.end(); t = m[0]
        if m["url"]: t = A(t, t)
        elif m["doc"]:
            if BY[t] is not doc: end(); doc = BY[t]; named = len(out)
        elif m["pages"] and doc:
            new = t[:m.start("list")-m.start()]+re.sub(r"(?:[A-Z]-)?\d+(?:-\d+)?", page, m["list"])
            if new != t: t = new; named = None
        elif m["sec"] and doc and m["num"] in doc.get("sections", {}): t = A(f'{doc["url"]}#page={doc["sections"][m["num"]]}', t); named = None
        out.append(t)
    end(); return "".join(out)+x[at:]
def documents(names):
    return "<ul class=docs>"+"".join(f'<li><a href="{d["url"]}" target="_blank" rel="noopener">{d["title"]}</a>. {d["by"]}.'+(f' {d["note"]}' if "note" in d else "")+"</li>" for d in map(BY.get, names))+"</ul>"

def sources(md):
    out, tab = [], []
    def inline(x):
        x = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", re.sub(r"`(.+?)`", r"<code>\1</code>", html.escape(x, quote=False)))
        return re.sub(r"(?<!\w)\*(\S[^*]*?)\*(?!\w)", r"<i>\1</i>", x)
    def flush():
        if tab: out.append('<div class="tw"><table>'+"".join("<tr>"+"".join(f"<{t}>{link(inline(c.strip()))}</{t}>" for c in r.strip("|").split("|"))+"</tr>" for i, r in enumerate(tab) if i != 1 for t in ["th" if i == 0 else "td"])+"</table></div>"); tab.clear()
    for l in md.split("\n")[1:]:
        if l.startswith("|"): tab.append(l); continue
        flush()
        if l.startswith("## "): out.append(f"<h3>{inline(l[3:])}</h3>")
        elif l.startswith("- "): out.append(f"<p>{link(inline(l[2:]))}</p>")
        elif l.strip(): out.append(f"<p>{link(inline(l))}</p>")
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
    src = re.sub(r"<!--code (\w+)-->", lambda m: R("pages/src", m[1]+".js").rstrip(), src)
    src = re.sub(r"<!--data (\w+)=(\S+)-->", lambda m: f"const {m[1]} = {R('pages/data', m[2])};", src)
    def params(m):
        j = json.loads(R("pages/data", m[2]+".params.json"))
        if j["sha"] != hashlib.sha256(model(m[2]).encode()).hexdigest(): sys.exit(f"models/{m[2]}.mo has changed: run npm run vendor")
        return f"const {m[1]} = {json.dumps(j['params'])};"
    src = re.sub(r"<!--params (\w+)=(\w+)-->", params, src)
    src = re.sub(r"<!--model (\w+)=(\w+)-->", lambda m: f"const {m[1]} = {json.dumps(model(m[2])).replace('</', '<\\/')};", src)
    def one_class(m):
        text = R("models", m[1]+".mo"); c = re.search(rf"^( *)(model|block|connector|function) {m[2]}\b.*?^\1end {m[2]};", text, re.S | re.M)
        if not c: sys.exit(f"no class {m[2]} in models/{m[1]}.mo")
        lines = [l[len(c[1]):] if l.startswith(c[1]) else l for l in c[0].split("\n")]; lines[0] = lines[0].lstrip()
        return "\n".join(f'<span class="c">{html.escape(l, quote=False)}</span>' if l.strip().startswith("//") else html.escape(l, quote=False) for l in lines)
    src = re.sub(r"<!--modeltext (\w+)\.(\w+)-->", one_class, src)
    src = re.sub(r"<!--modeltext (\w+)-->", lambda m: html.escape(R("models", m[1]+".mo"), quote=False), src)
    heads = re.findall(r'<h2 id="([^"]+)" data-h="[^"]+"><span class="s" data-t="[^"]+">(.*?)</span></h2>', src)
    src = src.replace("<!--contents-->", "\n".join(f'<li><a href="#{a}">{b}</a></li>' for a, b in heads))
    md = R("chapters", re.match(r"ep\d-ch\d\d[a-z]?|ep1-intro", name)[0]+"-sources.md")
    def docs(m):
        if m[1] != "auto": return documents(m[1].split(", "))
        cited = md + "".join(re.findall(r"<!--cite-->.*?<!--/cite-->", src, re.S))
        return documents(list(dict.fromkeys(d["names"][0] for d in DOCS if any(re.search(re.escape(n)+r"(?![\w-])", cited) for n in d["names"]))))
    src = re.sub(r"<!--documents (.+?)-->", docs, src)
    src = re.sub(r"<!--cite-->(.*?)<!--/cite-->", lambda m: re.sub(r"<td>.*?</td>", lambda c: link(c[0]), m[1], flags=re.S), src, flags=re.S)
    for mark, f in {"<!--css-->": R("pages/src/hcf.css"), "<!--js-->": R("pages/src/hcf.js"), "<!--live-->": R("pages/src/live.js"), "<!--sources-->": sources(md), "<!--total-->": str(times["total"])}.items(): src = src.replace(mark, f)
    if "<!--" in src: sys.exit("unknown mark: "+src[src.index("<!--"):][:80])
    open(os.path.join(root, "pages", name+".html"), "w").write(src)
    print(f"pages/{name}.html  {len(src)//1024} KB")
main(sys.argv[1])
