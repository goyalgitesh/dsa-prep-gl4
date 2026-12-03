# EXECUTION PREP — 7-Day Google L4 DSA Screen

> **You are not missing knowledge.** Your repo already has the templates, the bug
> patterns, the complexity tables, and the 300-problem map. This week is about
> **execution under pressure** — turning recognition into confident reconstruction.
>
> Companion docs: `ULTIMATE-REVISION.md` (templates), `INTERVIEW-DAY-PLAN.md`
> (7 bug patterns + pre-submit checklist), `PROBLEM-MAPPING.md` (problem→pattern),
> `STUDY-PLAN-2-WEEKS.md` (topic plan). This file does NOT repeat those — it adds
> the missing layer: the *process* that makes existing knowledge fire on the day.

---

## The diagnosis (read once)

Every symptom you reported is the same root cause wearing different costumes:

**Your study method built *recognition*, not *reconstruction*** — and under interview
stress the deliberate steps get evicted from working memory.

- **"2nd solve feels half-hearted"** → fluency illusion (Bjork). Re-reading *feels*
  like mastery but only builds recognition. Confidence comes from re-deriving cold.
- **"Can't do edge cases/pseudocode first"** → under stress, attention narrows and
  your brain fires its most over-learned action: *typing*. Willpower can't beat it.
- **"One map or two? Big statements overwhelm"** → working memory holds ~4 chunks
  (Cowan). Nothing written down = deciding by gut against a moving target.
- **"Can't trace manually"** → hand-tracing is running a CPU in a 4-slot buffer. It
  overflows, so you guess. Fix = put the simulation on paper.
- **"45 minutes"** → one vague threat competing with the problem for working memory.

The fixes below are **mechanical, not heroic**. They offload the work onto the page
and onto over-learned cues, so panic has nowhere to live.

---

## FIX 1 — "2nd solve feels half-hearted" → Blank-page recall + justify-the-invariant

**Stop reviewing. Start retrieving.**

- **Never re-read a solution to "refresh."** Cover it. Re-solve cold, on a timer, no
  peeking until genuinely stuck. The difficulty IS the mechanism (retrieval practice).
- **Before coding any seen problem, state the loop/recursion INVARIANT + one sentence
  of WHY it's correct — out loud, without looking.** Example:
  > *"Invariant: everything in `[0, write)` is valid; `read` scans ahead. Correct
  > because each element is examined once and only valid ones advance `write`."*

  If you can say *why*, the solve becomes reconstruction, not recital — and the
  hollow feeling disappears.
- **Insight Log:** one sentence per problem capturing the *aha*, never the code.
  > *"subarray-sum-k → prefix[i]=prefix[j]−k, so count earlier prefixes; seed count[0]=1."*

  You memorize the *lever*, not the lines.
- **Predict-then-check:** before each re-solve, predict "clean / shaky / fail." After,
  compare. Trains accurate self-assessment so confidence becomes evidence, not a feeling.

> **Red-flag rule:** if a problem *feels too easy* on review, that's the fluency
> illusion — re-solve it cold and timed. Easy-feeling is a warning, not a green light.

---

## FIX 2 — "Can't plan before coding" → The hands-off launch ritual

**The cue (the whole trick):** the instant the interviewer stops talking, **your hands
leave the keyboard and stay in your lap until you've said the green-light sentence.**
The physical hands-off move beats the type-first reflex.

**Run this OUT LOUD, every problem** (it doubles as communication credit):

| Step | Say / do |
|---|---|
| **R** estate | "Let me confirm: I'm given ___, I return ___. Right?" |
| **E** xample | Write one concrete input→output, then one tricky one |
| **C** ontract | Signature + each structure: *"a map keyed on X storing Y, because I need ___"* |
| **A** pproach + O() | "Brute force is ___ at O(_). Better: ___, O(time)/O(space). Sound right before I code?" |
| **P** seudocode | 5–9 **numbered comment lines** in the editor |
| **E** dge cases | Walk the taxonomy below aloud; write `// EDGE:` for live ones |
| **S** tart | "I'm going to start coding now — stop me if the approach looks wrong." |

Then **code underneath each numbered comment** — the pseudocode scaffolds the
solution, so you never re-derive the plan.

**Edge-case taxonomy — recall it, don't invent it.** Walk all 9 every time; most
problems light up only 3–4:

> **empty (size 0) · single element · duplicates/all-same · overflow/negatives ·
> sorted/reverse/unsorted · cycles/self-reference · boundaries (first/last, lo==hi,
> target at min/max) · no valid answer (return −1/{}/"") · one huge value at the limit**

> **Pitfall:** doing the ritual on *hard* problems only. The cue over-learns only if
> it fires **every** time — easy ones included.

---

## FIX 3 — "One map or two? Big statements overwhelm" → Shrink, then derive state

**Move 1 — Shrink the statement (~90s, write as comments):**
```
// E (Entities):    the nouns — player, score, tweet, key
// O (Operations):  every method + EXACT signature + required complexity, one per line
// Q (the Question): the ONE core thing, in a single sentence
// C (Constraints):  sizes, ranges, duplicates? ordering? ties?
```
Then **hand-trace one tiny 3–4 step example** — surfaces hidden requirements (ties,
recency, "largest timestamp ≤") the prose buried.

**Move 2 — Derive structures from the queries.** For each op write *"given X, I need Y
in <time>"*, then apply:

> ### The Different-Key Rule (your "one map or two" answer)
> Add a **second** structure *exactly when* an operation looks something up **by a
> different key** than your first map, **OR** needs an ordering/aggregate
> (min/max/top-K/range/recency) the first map can't answer in time.
> Same key, no ordering → **one map. Full stop.**

**Resolve by NAMING, never by gut:** write `map1: id → score` and `sorted: score → ids`.
*"Two maps only because two different keys."* The confusion dissolves the moment each
map's key+payload is on paper.

| Problem | Answer | Why |
|---|---|---|
| LC 380 RandomizedSet | array + 1 map (value→index) | same key, one extra for O(1) random |
| LC 146 LRU | map + doubly-linked list | *recency* forces the second structure |
| LC 981 TimeMap | **ONE** map (key→sorted vector) | the trap is thinking it's two |
| LC 1244 / LC 355 | + ordered/heap structure | score/time is a *second key* |

> **Pitfall:** two maps "to be safe" = a sync bug surface. Write the invariant once:
> *"on remove, update BOTH."*

---

## FIX 4 — "Can't trace manually" → The trace table

1. **Pick the smallest adversarial input** that still hits the tricky branch — usually
   3–5 elements (`[2,2,3]` for a dup bug, `[5]` for single-element, `[]` for empty).
2. **Draw a grid:** one column per *mutable* variable (+ loop index + the condition),
   one row per step.
3. **Be the CPU:** execute one line at a time, write each value as it changes. Working
   memory now handles **one transition at a time**.
4. **Assert at each branch:** "I expect `left=2` here — does the table agree?"
   Mismatch = bug found.

**Where bugs hide (check hardest):** loop bounds (`<` vs `<=`), off-by-one, **stale
state** (updated one structure, forgot the other), **wrong update order** (read before write).

> This is a **rehearsed habit**, not interview-day improvisation. Trace something every
> day — including code you wrote *yesterday*, read cold. Cross-check against the "7 bug
> patterns" in `INTERVIEW-DAY-PLAN.md`: the table finds *where*, that doc says *what* to suspect.

---

## FIX 5 — "45 minutes" → Fixed clock with hard exit gates

Budget ~36 min of solving (greeting/wrap-up eats the rest). **Write 6 absolute clock
times at minute 0:**
```
// 0:05 clarify+examples | 0:09 approach+O() agreed | 0:12 pseudocode
// 0:30 code complete    | 0:38 trace+test          | 0:40 optimize/buffer
```

**Two non-negotiable gates:**
- **0:09 — commit.** No approach by min 9–10? Say the brute force out loud and start
  there. *"Let me lock in the brute force — O(n²) — and optimize from there."* A coded
  brute force earns partial credit; an empty editor at 0:15 does not.
- **0:30 — stop coding, even mid-line, and trace.** Testing is *reserved*, not leftover.
  **At Google, untested code reads as unfinished.** A clean traced solution beats a
  rushed untested one.

Glance at the clock **only at checkpoints** — continuous watching is itself a load.

> **Two-problem case:** the screen is sometimes two ~20-min problems. Rehearse a faster
> cadence so you're never caught flat: **`2-3-2-9-3`** (clarify 2 / approach 2 /
> pseudocode 1 / code 9 / trace 3). Run a known-cold problem on this clock 2–3 times.

---

## Three additions that target your previous rejection

1. **30-second arousal reset.** Before the hands-off cue: one slow exhale-biased breath
   + reframe *"this is readiness, not danger."* Stress is what evicts the ritual — this
   is the cheapest counter.
2. **Wrong-approach pivot.** Likely silent killer last time: you committed, the
   interviewer pushed back, you didn't pivot cleanly. In mocks, have your partner reject
   your first approach. Practice: *"Good point — that breaks on ___. Let me reconsider..."*
   Taking hints gracefully is scored; defensiveness is a red flag.
3. **Solo communication self-rubric.** Record yourself; score 4 yes/no items: *Did I
   confirm the restate? State WHY before each block? Name each structure's purpose? State
   complexity?* Silent coding is a top single-cause rejection at Google.

---

## The 7-Day Schedule (~1–1.5h weekday, more on weekend)

> Trimmed to ONE focused block + daily ritual. **Protect 7–8h sleep every night** —
> the entire strategy depends on rested retrieval. Do not cram new problems in the
> last 48h.

### Daily ritual (every day, ~10 min)
- **Warm-up (5 min):** read the cue card aloud — ritual steps, edge-9 taxonomy,
  Different-Key Rule, the six clock times. Reloading cues, NOT relearning content.
- **Hands-off rep (1 min):** read a one-line prompt, drop hands to lap, say the
  green-light sentence ×3.
- **Mini-log (3 min, BEFORE peeking at any solution):** the one step you were tempted
  to skip + any missed edge case + your "first checkpoint missed" time.

| Day | Focus | The one block |
|---|---|---|
| **1 (today)** | Install hands-off cue (Fix 2) | Make the cue card. 5 launch-ritual-only reps (no code) — all 7 steps aloud, stop at pseudocode+edges. **Fix 1:** re-solve 1 "known" problem cold, state its invariant + why. |
| **2** | Big statements + structure choice (Fix 3) | 3 EOQS shrink reps (no code) on LRU / RandomizedSet / TimeMap, then derive structures by the Different-Key Rule. Confirm TimeMap is *one* map. |
| **3** | Install the clock — relaxed mock (Fix 5) | One **recorded** 50-min mock (generous clock) on a graph problem. Write the 6 checkpoints, solve aloud, log first checkpoint missed. |
| **4** | Decisiveness + design under clock (Fix 3+5) | Approach-gate sprint: 4 problems, run *only* to the 0:09 commit; force brute-force-out-loud if stuck. |
| **5** | Tracing + reserved testing (Fix 4+5) | **Trace-table drill:** code one bug-trap problem to 30:00, *stop*, then trace a tiny adversarial input for 8:00. Log every bug the trace caught. |
| **6** | Full dress rehearsal | One **strict 45-min recorded mock**, full ritual + clock + trace. Have a partner reject your first approach once (pivot rehearsal). Then taper. |
| **7** | Rest + prime | **No new problems.** 10-min cue-card read + one familiar warm-up rep. Visualize the opening 90 seconds. Sleep. |

**Mechanics fixes:**
- **Interleave, don't coast.** `PROBLEM-MAPPING.md` is grouped *by pattern*, so picking
  from it tells you the answer. Use a **shuffled, pattern-blind deck** so you must
  *identify* the pattern cold (that's what trains your weak spots).
- **No mock partner?** Record against a webcam; enforce the green-light gate by review
  (zero typing before the green-light sentence). Collapse Days 5–6 mocks into one if short.

---

## Interview-day cue card (glance at this, nothing else)

```
BREATHE (1 slow exhale) → "readiness, not danger"
HANDS IN LAP until green light.

R-E-C-A-P-E-S, out loud:
  Restate · Example · Contract(keyed-on/stores/because)
  Approach+O() · Pseudocode(numbered //) · Edge cases(walk the 9) · "Starting now"

CLOCK:  0:05 clarify · 0:09 COMMIT(brute force if stuck) · 0:12 pseudocode
        0:30 STOP CODING, TRACE · 0:38 test · 0:40 buffer

EDGE-9: empty·one·dups·overflow·sorted·cycle·boundary·no-answer·huge
ONE MAP OR TWO? second only if different key OR ordering needed.
STUCK? say brute force.  WRONG? "good point, let me reconsider."
TRACE: smallest adversarial input · table · assert at each branch.
NEVER go silent >10s.
```

---

**The single highest-leverage change:** stop re-reading solutions; re-solve cold and
say *why* it's correct. That one habit attacks your #1 symptom (confidence) and feeds
everything else.
