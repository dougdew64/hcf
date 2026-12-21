# How Chernobyl Failed — the writing rules for every chapter

The series is heard, not read: a commute, about an hour per episode, a British male text-to-speech
voice (Piper, en_GB-alan-medium). The listener is Doug: a former naval nuclear propulsion plant
operator (so general reactor physics can move quickly: fission, neutrons, moderation and decay heat need only a
one-sentence reminder; reactivity and delayed neutrons have their own chapter, chapter 3, because every later chapter
rests on them, Doug, 2026-12-21), and an engineer who is studying how
controlled systems fail. What must be explained fully is everything specific to the RBMK, to the
night, and to the organizations. The model for tone and form is `ep1-intro.txt`.

## Facts
- **Every fact comes from a public source, cited in the chapter's sources file.** No fact from
  memory. If a source can't be found, leave the fact out.
- **Nothing from US Navy or naval reactor knowledge.** Comparisons with pressurized-water reactors
  use only public, general facts about commercial plants (Three Mile Island, the Kemeny report).
- **Where sources disagree, or the fact is uncertain, say so in the narration** ("the report says",
  "estimates differ"). INSAG-7 itself says it is not known for certain what started the excursion.
- **INSAG-7** (IAEA Safety Series No. 75-INSAG-7, 1992) is the main source: its text is
  `sources/insag7.txt` (from `sources/insag7.pdf`). Cite it by section or page.

## Writing for the ear
- Plain sentences, mostly short. One idea per sentence. No parentheses, no footnotes, no lists read
  aloud as lists unless they are short and introduced ("three things happened").
- **No colons, no semicolons, no dashes.** Use a period. Fragments after a period are fine.
- **No abbreviations with periods.** Write RBMK, INSAG, IAEA as plain capitals; spell out anything
  the listener might not know the first time ("the International Atomic Energy Agency, the IAEA").
- **Numbers as a speaker says them**: "one thousand six hundred and sixty-one channels", "twenty-three
  minutes and forty seconds past one", "seven percent". Units spelled out ("megawatts", "meters").
- Define every term the first time it appears. Repeat key ideas; the listener can't scroll back.
- Each chapter opens with its title line, like `How Chernobyl Failed. Episode one. Chapter one. Why it was built that way.`,
  then a sentence or two linking to what came before; it closes with a short recap and a one-line
  pointer to the next chapter.
- **No length limit** (Doug, 2026-12-19). A chapter is as long as its content needs. Cut what is dull or repeated,
  never something essential to make a number.
- **Episode one explains the machine; the later episodes tell the night** (Doug, 2026-12-20). What the machine does
  at any time belongs in episode one, even when the night is what makes it matter. A chapter of the night moves forward in
  time; when an event needs a reason, it gives a sentence or two and names the chapter of episode one that has the rest.
- **Say who acted.** Operators withdraw rods and lower the power; rods don't "come out" and power doesn't "come
  down" on their own. Give the purpose (what it prepared for) and the order of events, and don't write that someone
  had to do a thing the sources say they chose (Doug, 2026-12-19).
- **Say why a fact matters, where it's stated.** Not "the reactor ran at half power for most of a day" but "the delay
  gave the reactor time to burn away the extra xenon, which let the operators insert rods again" (Doug,
  2026-12-19).
- **Prefer the clearer sentence, even when it is longer** (Doug, 2026-12-20). Repeat a noun rather than risk a reader
  wondering what a word refers to. Say what happens in the order it happens, with the actor first: the operators lower the
  power; at the lower power, xenon builds up and puts negative reactivity into the core; the operators withdraw rods to
  balance that negative reactivity. Reactivity is not a stock, so nothing "loses" or "replaces" it.
- **Make every pronoun's noun unmistakable.** If "they" or "it" could mean two things, or its noun is a sentence
  back, repeat the noun: the operators, the rods, the xenon (Doug, 2026-12-19). A label on a drawing has no
  pronouns at all. `python3 tools/pronouns.py <chapter or page>` lists every sentence to check.
- **Give each actor only the powers that actor had, and name the means** (Doug, 2026-12-19). The grid controller can
  refuse a reduction; the operators hold the power; the regulators move the rods. Not "the operators lowered the
  power" alone, the first time, but how.
- **Engineering precision.** Say what quantity changes, in which direction, by how much and for how long, and by
  what mechanism. Not "a shutdown would first push the wrong way" but "an emergency shutdown would make the
  reactivity higher, not lower, for about its first eight seconds" (Doug, 2026-12-19). Then check the precise
  sentence against the source again: precision makes a small error plain.
- No analogies unless labeled as one. Mechanism, plainly.
- Name no employer of Doug's and say nothing about his career. The series is about Chernobyl.

## Files
- Chapter script: `chapters/epN-chNN-short-name.txt` (plain text, the words to be spoken only).
- Sources: `chapters/epN-chNN-sources.md`: each factual claim in the chapter, in order, with its
  source and section, page or URL. Note anything stated with less than full confidence.
