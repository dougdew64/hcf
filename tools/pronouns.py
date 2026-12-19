#!/usr/bin/env python3
"""List every sentence with a pronoun, so that each pronoun's noun can be checked (docs/STYLE.md).

  python3 tools/pronouns.py chapters/ep2-ch06-the-test.txt pages/src/ep2-ch06-the-test.html

It prints the end of the sentence before, then the sentence. It judges nothing: "the rod and its absorber" is
clear, "Water below it" on a drawing is not. For a page it reads the text, the captions and the strings in the code.
"""
import html, re, sys
PRO = re.compile(r"\b(it|its|they|them|their|this|that|these|those)\b", re.I)
split = lambda t: [x.strip() for x in re.split(r"(?<=[.?!])\s+", t) if x.strip()]
def blocks(p):
    s = open(p).read()
    if not p.endswith(".html"): yield from s.split("\n"); return
    cut = s.index("<script>") if "<script>" in s else len(s); body = re.sub(r"<style.*?</style>|<!--.*?-->", " ", s[:cut], flags=re.S)
    for b in re.split(r"</(?:p|h\d|li|td|th|dt|text|figcaption|summary|button|a|div)>", body): yield html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", b)))
    for q in re.findall(r'"((?:[^"\\]|\\.){12,})"|`([^`]{12,})`', s[cut:]): yield re.sub(r"<[^>]+>|\$\{[^}]*\}", " ", max(q, key=len))
for p in sys.argv[1:]:
    n = 0
    for b in blocks(p):
        S = split(b)
        for i, x in enumerate(S):
            if PRO.search(x): n += 1; print(("\u2026" + S[i-1][-60:] + "  " if i else "") + "\u00bb " + x)
    print(f"== {p}: {n} sentences\n")
