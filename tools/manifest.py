#!/usr/bin/env python3
"""Check hrw-project.toml against the repository: every file it names exists, every chapter a model
lists is declared, and every figure's "what" is the label of a row in that page's sources table.

  python3 tools/manifest.py

HRW shows this file's words beside the models, so a stale entry would show a reader something false.
Run it after changing a model, a chapter's sources or a page's sources table.
"""
import os, sys, tomllib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
problems = []

def need(ok, what):
    if not ok:
        problems.append(what)

with open(os.path.join(ROOT, "hrw-project.toml"), "rb") as f:
    m = tomllib.load(f)

p = m["project"]
for key in ("contents", "sources"):
    need(os.path.exists(os.path.join(ROOT, p[key])), f"project.{key}: {p[key]} does not exist")

ids = set()
for c in m.get("chapter", []):
    ids.add(c["id"])
    need(os.path.exists(os.path.join(ROOT, "chapters", c["id"] + ".txt")), f"chapter {c['id']}: no chapters/{c['id']}.txt")

def page_source(page):
    path = os.path.join(ROOT, "pages", "src", page + ".html")
    return open(path, encoding="utf-8").read() if os.path.exists(path) else None

for model in m.get("model", []):
    f = model["file"]
    need(os.path.exists(os.path.join(ROOT, f)), f"model {f} does not exist")
    for c in model.get("chapters", []) + model.get("live", []):
        need(c in ids, f"model {f}: chapter {c} is not declared")
    for page in model.get("live", []):
        src = page_source(page)
        need(src is not None and "<!--live-->" in src, f"model {f}: {page} does not run the model live")
    for d in model.get("drives", []):
        need(d["page"] in ids, f"model {f}: page {d['page']} is not a declared chapter")
        for key in ("data", "written_by"):
            need(os.path.exists(os.path.join(ROOT, d[key])), f"model {f}: {d[key]} does not exist")
        src = page_source(d["page"])
        need(src is not None and f"<tr><td>{d['what']}</td>" in src,
             f"model {f}: \"{d['what']}\" is not a row of {d['page']}'s sources table")

for n in m.get("not_from_model", []):
    need(os.path.exists(os.path.join(ROOT, n["file"])), f"not_from_model: {n['file']} does not exist")
    for page in n["pages"]:
        need(page in ids, f"not_from_model: page {page} is not a declared chapter")

if problems:
    print("\n".join(problems))
    sys.exit(1)
print(f"hrw-project.toml: {len(m.get('model', []))} models, {len(ids)} chapters, all true")
