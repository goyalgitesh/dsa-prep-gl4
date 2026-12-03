# Session Notes — Google L4 25-Day Prep Plan

**Session date:** 2026-08-11 22:07 → 2026-08-12 05:52 UTC (IST evening → early morning)
**Purpose of this file:** complete handoff so a fresh session (or a different agent, or future-you)
can continue with zero context loss. Written to survive deletion of the chat session.

---

## 1. Situation — who this is for and the hard constraints

| Fact | Value |
|---|---|
| Target role | **Google L4** (SWE) |
| Rounds already cleared | **Screening (coding) + Googliness** |
| Rounds remaining | Technical loop — pattern recognition, edge cases, accuracy, complexity |
| Interview length | **45 minutes** (this drives everything) |
| Time available | **25 days**, Day 1 = **2026-08-12**, target loop ≈ **2026-09-05** |
| Language | **Python only** — all code in the plan is Python |
| Daily capacity agreed | **5 problems weekdays, 8–9 weekends** |
| Self-assessment | Already knows all important algorithms and patterns; needs *dedicated practice*, not teaching |
| Explicit goal | Reach a working approach in **5–10 minutes**; readable/writable/understandable code |
| Stated priorities | **edge case detection, accuracy, time complexity** — "what matters most for L4" |

The input was a list of ~400 Google-tagged LeetCode problems from the previous 6 months, pasted
into the chat with easy problems already removed by the user. **That raw list exists only in the
deleted chat.** It has been fully absorbed into the plan (see §4 coverage audit), so it does not
need to be re-pasted — but if you ever need to re-derive it, `05-COVERAGE-MAP.md` plus the day
files together name every id.

---

## 2. Where everything lives

```
/Users/goyalgit/personal-workspace/gl4/                  ← pre-existing prep repo (NOT created this session)
├── concepts/                    ← user's older per-topic notes + 3 "master framework" folders
│   ├── dp-master-framework/         (edge-case bible + problem-pattern map)
│   ├── graph-master-framework/
│   ├── hash-design-master-framework/
│   └── <20 more topic folders: sliding-window, monotonic-stack, intervals, trees, ...>
├── practice/
│   ├── gl4-prep/                ← user's own solved C++ from a previous 15-day cycle (day1..day15)
│   ├── google-interview-problems/
│   ├── learnings.md
│   ├── leetcodeExperience.txt   (155 KB of scraped interview experiences)
│   └── allProblems.txt          (282 KB)
├── plan-25-day/                 ← ★ EVERYTHING BUILT THIS SESSION
└── SESSION-NOTES-2026-08-12-google-l4-25-day-plan.md   ← this file
```

> Note: the user first said the directory was `personal_workspace/gl4`; the real path uses a
> **hyphen**: `/Users/goyalgit/personal-workspace/gl4`. Found via `mdfind`, not a home-dir walk.

### The deliverable — `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/`

34 files · 18,589 lines · 1.1 MB · 242 Python code blocks.

| File | Lines | What it is |
|---|---|---|
| `00-MASTER-PLAN.md` | 380 | The 25-day schedule. Day-by-day tables: problem, why it was chosen, what it unlocks. Daily protocol, weekly checkpoints, skipped-problem list, measured coverage table. **Start here.** |
| `01-45MIN-PROTOCOL.md` | 371 | Minute-by-minute interview script: clarify 2–3 min → examples 3 min → approach+complexity *before coding* 5 min → code 20 min → dry run 5 min → edge sweep 5 min. Includes what L4 interviewers score, top time-sinks, and a recovery script for being stuck at minute 15. |
| `02-PATTERN-DECISION-TREE.md` | 383 | Statement trigger → pattern family in <2 min. The recognition-speed tool. |
| `03-EDGE-CASE-MASTER.md` | 200 | The 60-second audit to run on **every** problem. General block + per-pattern trap tables. |
| `04-MATH-BITS-FLASH.md` | 562 | 17 flashcards (LC 7, 8, 29, 50, 137, 260, 172, 204, 233, 319, 371, 400, 1922, 2396, 1404, 166, 396). Flash, not practice slots. |
| `05-COVERAGE-MAP.md` | 286 | The 141 ids that no day file mentions → mapped to family + one-line delta. Recognition-only, ~15–20 rows starred as worth a real solve. |
| `06-EXTRA-PATTERNS-A.md` | 732 | 6 patterns the core plan missed: **239** monotonic deque · **329** DFS+memo grid DAG · **1192** Tarjan bridges · **307** Fenwick/BIT · **149** slope hashing · **332** Hierholzer Euler path |
| `07-EXTRA-PATTERNS-B.md` | 911 | 7 more: **222** binary search on tree height · **622/641** ring buffer · **264** k-pointer merge · **2376** digit DP · **155** min stack · **96** Catalan · **403** frog jump |
| `PROGRESS.md` | 39 | Tracking template. **Currently EMPTY — no problems logged yet.** |
| `week1/day01..05.md` | 501–648 | Days 1–5 |
| `week2/day06..12.md` | 408–750 | Days 6–12 |
| `week3/day13..19.md` | 386–638 | Days 13–19 |
| `week4/day20..25.md` | 544–995 | Days 20–25 |

---

## 3. The design — why the plan is shaped this way

### Anchor + delta
The core idea, and the thing that makes 400 problems fit in 25 days: **152 problems are solved in
full** ("anchors"), each deliberately chosen because it unlocks 2–6 others that differ by one line
of reasoning. The remaining ~355 are **recognition-only** — read the delta, say the pattern and
complexity aloud, move on without coding.

### Every problem in a day file follows one fixed structure
```
## LC XXX — Title
**Recognize (target <2 min):**   ← literal trigger phrases from the statement
**Plan (say aloud before coding):**  ← 3–5 bullets + time/space complexity
**Edge cases to state:**         ← 4–6 bullets
**C++ reference:**               ← full solution, real LeetCode signature, commented invariants
**Dry run:**                     ← 2–3 lines tracing the example
**Unlocks:**                     ← one line per unlocked problem: the exact delta
```
Each day file opens with **the one invariant** that day's problems deform, and closes with a
**60-second recap** box. Every day has exactly one problem marked `### 45-min SIM` to be done as a
full timed interview simulation (verified: all 25 day files contain a SIM banner).

### The highest-leverage content is the deliberate contrasts
This was the main insight that emerged while building it — recognition speed comes from pairings,
not volume:
- **518 vs 377** — loop order *is* the combinations-vs-permutations distinction
- **1143 vs 718** — LCS carries the max; longest common *substring* resets to 0
- **142 → 287** — Floyd cycle detection is literally the same algorithm on an array-as-functional-graph
- **84 → 85, 1727** — histogram bounds come free
- **209 vs 3/424** — min-window shrinks *while valid* and records *inside* the loop; max-window is the mirror
- **992** — `exactly(K) = atMost(K) − atMost(K−1)`
- **312** — interval DP works on "last balloon in the interval", never "first balloon"
- **174** — reverse DP (bottom-right → top-left) because you need *required health*
- **787** — Bellman-Ford K rounds, and *why plain Dijkstra fails* under a stop-count constraint

### Deliberately excluded (18 problems)
All SQL (176, 177, 178, 180, 550, 570, 601, 626, 1070, 1164, 1193, 1321, 1341, 1907, 2225), shell
(194), and JS (2618, 2633). These do not appear in a Google Python SWE loop. Documented in the master plan.

---

## 4. The coverage correction — important, do not lose this

I initially wrote **"95%+ coverage"** into the master plan **without measuring it**. When I scripted
the check against the real list, actual coverage was **72%** (380 of 521 non-SQL ids). 141 ids
appeared nowhere.

Worse than missing problems, the gap contained missing **patterns** — techniques nothing else in the
plan taught: monotonic *deque* (239, genuinely different from the Day-5 stack because elements leave
from the front), DFS+memo on a grid DAG (329), Tarjan bridges (1192), Fenwick tree (307), slope
hashing (149), Hierholzer Euler path (332), digit DP (2376), binary search on tree height (222).

**Fixed and re-measured: 521/521 (100%) reachable.**

| | count |
|---|---|
| Ids appearing in the plan | 521 / 521 |
| Solved in full (anchors) | 152 |
| Recognition-only deltas | ~355 |
| Extra patterns (files 06/07) | 13 |
| Math/bits flashcards | 17 |

The 13 extra patterns are pinned to specific **evenings as 20–30 min add-ons**, so the daily load is
unchanged: `239`→D5 · `155`→D5 · `222`→D9 · `329`→D11 · `1192`→D12 · `332`→D13 · `264`→D14 ·
`403`→D16 · `96`+`2376`→D19 · `149`→D22 · `307`+`622/641`→D23.

**Lesson to carry forward: measure coverage claims with a script, never assert a percentage.**

---

## 5. Verification actually performed (and its limits)

Done, not claimed:
- Extracted all **242 Python blocks** and syntax-checked each with `ast.parse` (Python 3.10+).
  **201 full solutions compile clean.** The other 41 are intentional fragments (the `feasible(x)`
  skeleton with a placeholder, delta one-liners, the overflow-safe `mid` idiom) — each individually
  confirmed to be a fragment rather than a bug.
- **Proved the harness rejects deliberately broken code** before trusting any pass.
- Runtime-tested **24 solutions** against known LeetCode answers, all passing: median of two sorted
  arrays, sum of subarray minimums, Bellman-Ford K-stops, burst balloons, trapping rain water (1D
  and 2D), LIS, first missing positive, coin change II vs combination sum IV, min window, K-distinct
  subarrays, char replacement, dungeon game, regex matching, meeting rooms II, job scheduling, LCS,
  count-smaller, shortest palindrome, max XOR, longest duplicate substring, reconstruct itinerary,
  ugly number II, unique BSTs, frog jump, count special integers, and the monotonic deque on its
  duplicate-values trap.
- One apparent MISMATCH (LC 239) was **my test expectation being wrong**, not the code — re-verified
  with 5 independent cases including all-duplicates.

**Not verified (be honest about these):**
1. Correctness testing was **spot-checks on high-risk solutions, not all 201**.
2. The **3xxx/4xxx contest problems were not checked against live LeetCode** — a handful of mappings
   in `05-COVERAGE-MAP.md` rest on model knowledge and are flagged uncertain there. This is the
   single biggest remaining soft spot in the deliverable.

Verification scratch was in `/tmp/gl4chk` and has been deleted.

---

## 6. Current status — exactly where to resume

- **Plan: COMPLETE.** No known outstanding work items on the content.
- **Practice: NOT STARTED.** `PROGRESS.md` has zero logged verdicts as of 2026-08-12 05:52 UTC.
- **Day 1 (Wed 2026-08-12) is due:** sliding window I — **LC 3, 424, 904, 1004**, with **209 as the
  45-min sim**. File: `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week1/day01.md`.
  Optional evening add-ons for D5 are 239 + 155, not today.

### The daily protocol (from `00-MASTER-PLAN.md`)
| Slot | Time | What |
|---|---|---|
| Warm-up | 10 min | Re-derive yesterday's hardest problem **from memory**, no notes. Failure → AGAIN pile. |
| Per problem | 5 min | Recognition drill: say pattern, approach, structures, complexity, top-3 edge cases *before touching the keyboard* |
| | 20–30 min | Implement in Python, readable |
| | 5 min | Edge-case audit against `03-EDGE-CASE-MASTER.md` |
| | 2 min | Log in `PROGRESS.md`: recognition time, bugs caught in dry run, verdict AGAIN/OK/FAST |
| Sim | 45 min | The day's SIM problem as a full interview, out loud |

**Weekly checkpoints: D5, D12, D19** — 30 min clearing the AGAIN pile. **D25 = final mock day.**

### Coaching rule agreed
If the AGAIN pile exceeds **~8 items by D12**, cut weekend problems rather than skip checkpoints.
Consolidation beats volume with this little time remaining.

---

## 7. How this was built (relevant if regenerating anything)

14 sub-agents across two waves via `spawn_run`:
- **Wave 1 (11 agents):** 1 wrote the four support files `01`–`04`; the other 10 split the 25 day
  files (2–6 files each, grouped by topic so each agent held one coherent family).
- **Wave 2 (3 agents):** spawned *after* the coverage audit failed — two wrote `06`/`07`
  extra-pattern files, one wrote `05-COVERAGE-MAP.md`.
- `00-MASTER-PLAN.md` and `PROGRESS.md` were written directly by the parent, not delegated.

Each agent was given the exact per-problem structure and told the audience already knows the
algorithms ("no basics, no filler"). That instruction is why the tone is consistent across 34 files
written by 14 different agents — **reuse it verbatim if you regenerate a file.**

---

## 8. Open decisions the user was offered and has not answered

These were presented as options at the end of the session; none chosen yet:
1. **Walk through Day 1** interactively
2. **Verify the 3xxx mappings** in `05-COVERAGE-MAP.md` against live LeetCode ← highest value, closes §5 limit 2
3. **Spot-check more solutions** against LeetCode (extend the 24 to the full 201)
4. **Make the weekend days lighter** (currently 8–9 problems)

---

## 9. Prompt to paste into a fresh session

> I'm prepping for a Google L4 loop in ~25 days (started 2026-08-12, target ~2026-09-05). I cleared
> screening and googliness. 45-min interviews, Python only. My full plan is already built at
> `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/` — read
> `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/00-start-here/SESSION-NOTES-2026-08-12-google-l4-25-day-plan.md`
> first for complete context, then `00-MASTER-PLAN.md`. Check `PROGRESS.md` to see which day I'm on
> and what's in my AGAIN pile. I already know the algorithms — I need recognition speed, edge-case
> discipline, and accuracy under time pressure, not teaching.
