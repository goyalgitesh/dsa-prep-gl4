# Google L4 Interview Prep in Java

Everything in this folder uses **Java** (Java 17+): the concept guides, templates, worked
solutions, revision notes and practice files. The `google-interview-prep-{cpp,java,python}` folders
have the same structure, so you can switch to C++ or Python and find the same file
in the same place.

## Roadmap: follow the steps in order

### Step 0: Orientation (1 hour): [`00-start-here/`](00-start-here/)
1. `EXPERIENCE-ANALYSIS.md`: what Google actually asks, mined from real interview write-ups.
2. `EXPERIENCE-PATTERN-INSIGHTS.md`: the pattern frequency summary.
3. `INTERVIEW-DAY-PLAN.md`: the 45-minute script and day-of checklist (re-read it the night before).
4. `GOOGLINESS-ANSWERS.md`: behavioural / Googleyness answers.
5. `SESSION-NOTES-...md`: context and rationale for the 25-day plan.

### Step 1: Language fluency (1–2 days): [`03-language-guide/`](03-language-guide/)
1. `01-language-guide.md`: every Java feature the solutions rely on, step by step, with
   notes on how C++/Java/Python differ.
2. `02-cross-language-comparison.md`: the same operation side by side in all three languages
   (lower_bound vs bisect vs TreeSet, heaps, sorting stability, modulo with negatives, overflow, and more).
3. `03-library-functions-and-complexities.md`: the library functions you'll use, with time complexities.

### Step 2: Pick a schedule: [`01-study-plans/`](01-study-plans/)
| Plan | Use when |
|---|---|
| [`25-day-plan/`](01-study-plans/25-day-plan/) (start at `00-MASTER-PLAN.md`) | You have about 4 weeks. Use the main plan: 152 core problems, daily protocol, edge-case audit. |
| `STUDY-PLAN-2-WEEKS.md` | You have about 2 weeks. |
| `EXECUTION-PREP-7-DAY.md` | You're in the final week. |

The 25-day plan's support docs (`01-45MIN-PROTOCOL`, `02-PATTERN-DECISION-TREE`, `03-EDGE-CASE-MASTER`,
`04-MATH-BITS-FLASH`, ...) are worth reading even if you follow a shorter plan.

### Step 3: Concepts, one topic at a time: [`02-concepts/`](02-concepts/)
| Step | Folder | Covers |
|---|---|---|
| 1 | [`step01-arrays-two-pointers-windows`](02-concepts/step01-arrays-two-pointers-windows/) | Arrays: prefix sum, two pointers, sliding window, matrix |
| 2 | [`step02-hashing-and-design`](02-concepts/step02-hashing-and-design/) | Hash maps/sets, counting, canonical keys, design data structures |
| 3 | [`step03-strings`](02-concepts/step03-strings/) | String manipulation, parsing, pattern matching (KMP/Z/rolling hash) |
| 4 | [`step04-linked-lists-stacks`](02-concepts/step04-linked-lists-stacks/) | Linked lists, stack, monotonic stack |
| 5 | [`step05-binary-search`](02-concepts/step05-binary-search/) | Binary search on index and on answer |
| 6 | [`step06-intervals-greedy`](02-concepts/step06-intervals-greedy/) | Intervals, sweep line, greedy |
| 7 | [`step07-heaps`](02-concepts/step07-heaps/) | Heaps / priority queues, two heaps, top-K, k-way merge |
| 8 | [`step08-recursion-backtracking`](02-concepts/step08-recursion-backtracking/) | Recursion, backtracking, pruning |
| 9 | [`step09-trees-tries-range-structures`](02-concepts/step09-trees-tries-range-structures/) | Trees, BST, tries, ordered set, segment tree |
| 10 | [`step10-graphs`](02-concepts/step10-graphs/) | BFS/DFS, shortest paths, topo sort, union-find, MST, advanced |
| 11 | [`step11-dynamic-programming`](02-concepts/step11-dynamic-programming/) | DP: linear, grid, knapsack, strings, interval, tree, bitmask, digit |
| 12 | [`step12-math-bits-randomization`](02-concepts/step12-math-bits-randomization/) | Math, bit manipulation, combinatorics, reservoir sampling |

Inside each topic folder: `README.md`, then `01-fundamentals` (templates), then problems by difficulty,
then `problem-solving-framework`, `visual-walkthroughs`, `common-tricks`. The `*-master-framework`
folders (hash, graph, dp) are the condensed "toolkit + edge-case bible + pattern map" versions. Read
them after the detailed folder.

### Step 4: Practice under time pressure: [`04-practice/`](04-practice/)
- `PRACTICE-PLAN.md`: how to use the practice set (time boxes, daily rhythm).
- `problems/dayN-*/`: 118 real Google-style problems. Each `.java` file has the full statement,
  examples and constraints. You design the interface and solve it. Run with:
  `cd 04-practice/problems && ./run.sh day1-arrays-prefix-sums/01-largest-subset-common-digit.java` (`java File.java` (single-file source launch, JDK 11+)).
- `problem-bank/`: the raw problem list (`allProblems.txt`), interview experiences
  (`leetcodeExperience.txt`) and `google-interview-problems-solved-java/` (worked solutions by pattern).

### Step 5: Revise: [`05-revision/`](05-revision/)
`ULTIMATE-REVISION.md` (everything on one page), `PROBLEM-MAPPING.md` (problem → pattern),
`GOOGLE-PROBLEMS-QUICK-REVIEW.md`, `learnings.md` (mistakes and lessons), and
`java-revise-codes/` (templates you should be able to write from memory: LRU, trie, prefix sum, ...).

## How this material was checked
Translated from the C++ originals. All ~1,100 complete Java class blocks were compiled with `javac`. The only failures are deliberate fragments that depend on helpers defined in an earlier block (e.g. `DisjointSet`, `Interval`) or on LeetCode-provided APIs. The translated code was not run against tests; the C++ originals were. `03-language-guide/` programs run with `-ea` assertions passing.

## Folder map
```
google-interview-prep-java/
├── 00-start-here/         orientation, interview day, behavioural
├── 01-study-plans/        25-day plan (+ week1..week4), 2-week, 7-day
├── 02-concepts/           step01..step12 topic guides (theory + Java code)
├── 03-language-guide/     Java guide, cross-language comparison, library + complexity reference
├── 04-practice/           problems/dayN-*  +  problem-bank/
└── 05-revision/           one-page revision, problem mapping, learnings, java-revise-codes/
```
