# Chapter pages: the standard

**Purpose:** what every chapter's web page has, and how one is built. **Status:** live; chapter 6 is the
first and sets the standard, so change this file when an iteration changes the standard.
**Read when:** building or revising a page.

## What a page has
1. **One picture that states the chapter's point,** at the top, with a sentence or two.
2. **The narration's prose, word for word,** taken from the script by the builder. Never typed into a page.
3. **The recording,** with the spoken sentence marked, a click on any sentence to play from it, and a
   stop at each figure, so the listener can read the explanation and go on.
4. **Figures where the narration needs them.** Each explains the mechanism, in a title that states the
   finding. An explorable one only where moving it teaches something.
5. **"Can you trust the calculation?"** wherever there's a model: where it agrees with the record, where it
   doesn't, how it was verified, how uncertain it is, what it leaves out, what to use it for.
6. **Sources:** every claim (from the chapter's sources table) and every figure, with each image's origin.

## Rules
- Results of our own models are labeled "the series' own calculation" beside the result.
- State a result only as strongly as the uncertainty runs allow. A difference is often firm when the level isn't.
- The record is red, our model is ink, and a cause keeps its color on every page (`pages/src/hcf.css`:
  xenon violet, steam blue, graphite green, fuel orange).
- Self-contained: no libraries, no network. Light and dark, phone and desktop. A table behind every plot.
- IAEA figures are never copied; values read from them by eye say so.

## Building one
```sh
tools/render.sh chapters/<name>.txt "<title>"     # the recording
python3 tools/align.py chapters/<name>.txt        # sentence times -> pages/data/<name>.times.json
python3 tools/day.py                              # the day model -> pages/data/day.json (chapters 6, 7)
python3 tools/page.py <name>                      # pages/src/<name>.html -> pages/<name>.html
```
Edit `pages/src/`, never `pages/*.html`. `tools/page.py` documents the marks a source file uses, and stops if
a figure's paragraph has changed or the recording is older than the script's wording. Open the page from
`pages/`, so that it finds `../audio/`; without the recording it still works as text and figures.
