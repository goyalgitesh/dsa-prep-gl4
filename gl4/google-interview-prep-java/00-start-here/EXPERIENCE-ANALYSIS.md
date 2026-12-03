# Deep Dive — Real Google Interview Experiences (leetcodeExperience.txt)

> Analysis of ~110 distinct problems pulled from real Google phone-screen / onsite
> write-ups (mostly L3–L5, India / EU, 2024–2025). Goal: find what Google asks
> **most**, see what your existing 98-problem plan already covers, and add only the
> **new** patterns — max concepts, min problems — for your final 5–6 day push.

---

## 1. Pattern frequency (what Google actually repeats)

Counts are approximate (a problem can touch two buckets). Sorted by how often the
*core trick* showed up across the experiences.

| Rank | Pattern / Tool | ~Freq | Already in your plan? |
|---|---|---|---|
| 1 | **String/expression parsing** (templates `%X%`, evaluate, simplify, remove parens, balanced) | very high (~15) | ✅ day7 (decompress, formatting) — variants below |
| 2 | **Intervals / sweep line** (meeting rooms, cars, free time, cake cut, on-call) | high (~12) | ✅ day2/day3 — *on-call coverage is new* |
| 3 | **Graph BFS/DFS/Dijkstra/UF** (reachability, routers, friends-connected, cafe min-max) | high (~12) | ✅ day3/day5/day6 — *bounded BFS is new* |
| 4 | **Array DP / subarray DP** (non-decreasing, AP subarrays, partition, jumps) | high (~10) | ⚠️ partial — *AP subarrays, odd-even jump, max-score-jump are new* |
| 5 | **Design / streaming data structure** (LRU, waitlist, iterator, logger, shuffler, MK-average) | high (~10) | ✅ day6/day12 — *song shuffler, reservoir, MK-average new* |
| 6 | **Sliding window / two pointer** (k-distinct, substitution, 3-array within D) | medium (~8) | ✅ day1/day5/day11 — *3 sorted arrays within D is new* |
| 7 | **Prefix / suffix sums** (equal endpoints, pivot, bank customers) | medium (~7) | ✅ day1 — *bank max customers is new* |
| 8 | **Trees** (merge n-ary, islands-in-tree, leaf-deletion order, inorder check, random node) | medium (~7) | ✅ day8 — *several new variants* |
| 9 | **Binary search on answer / sorted** (IP→country, prefix-count, sparse-bit query, vertical split) | medium (~6) | ✅ day10 — *prefix-count & sparse-bit-query are new* |
| 10 | **Backtracking / enumeration** (notes, expression operators, tiling, boolean-expr) | medium (~6) | ✅ day7/day14 |
| 11 | **Monotonic stack** (largest rectangle in grid, largest k-digit, histogram) | medium (~5) | ⚠️ thin — *maximal rectangle in grid is new* |
| 12 | **Topological sort** (recipes, features, guess-password, alien order) | medium (~5) | ✅ day6/day13 — *char-ordering topo is new* |
| 13 | **Heaps / top-k / k-way** (top-k freq, k-pairs, k max product) | medium (~5) | ✅ day5/day11 |
| 14 | **Math / counting / combinatorics** (lock tolerance, LCM-divisible subsets, two-squares, min-unformable) | medium (~5) | ⚠️ thin — *tolerance counting is new* |
| 15 | **Bit manipulation** (flip image in place, bitmask score) | low (~3) | ⚠️ thin — *in-place bit flip is new* |
| 16 | **Segment tree / Fenwick** (LIS with diff≤k, count-smaller) | low (~3) | ⚠️ only count-smaller — *LIS-II / segment tree is new* |
| 17 | **String matching automaton** (screenshot overlap = Z / prefix function, bad-string = Aho-Corasick) | low (~3) | ❌ not covered — *new tool* |
| 18 | **Ordered set / balanced BST over a stream** (3 floats within D) | low (~3, but repeated) | ❌ not covered — *new tool* |
| 19 | **Geometry** (segments vs line from origin, union area, polygon-rope intersect) | low (~4) | ✅ day10 partial |
| 20 | **Big-number / string arithmetic** (diff of huge a−b) | low (~2) | ❌ not covered |

### The five meta-lessons from the write-ups

1. **Follow-ups are the real test.** Almost every round was "easy/medium base → hard
   follow-up." Practice *extending* a solution (add a constraint, change to stream,
   ask for O(1) space) more than solving fresh.
2. **Parsing shows up constantly.** Template resolution (`%X%`), expression eval,
   remove/simplify parentheses, balanced-with-uniqueness. If you can do nested-stack
   parsing cold, you cover a big slice.
3. **"On a stream / online / after each arrival"** keeps appearing — they want an
   incremental data structure, not a recompute. Ordered set, heaps, LRU, reservoir.
4. **Build-the-adjacency-list trap.** One rejection was purely about realizing
   "traverse O(N) forces an O(N²) adjacency build" — be explicit about graph
   representation cost.
5. **Code quality / structure can sink a strong solver.** Multiple "all hire but
   rejected" stories cite messiness. Modular helpers, named vars, your own tests.

---

## 2. Coverage check — already in your 98-problem plan (don't re-do)

These experience problems map directly onto problems you already have. Just be
aware of the connection during revision.

| Experience problem | Maps to your file |
|---|---|
| Max non-decreasing subarray (+1 substitution) | day1/08, plus onsite "substitution" = same idea |
| Max-sum subarray equal endpoints | day1/04, day1/05 |
| Pivot after removing one element | day1/06 |
| Subarray sum = k / equal endpoints | day2/01, day2/02 |
| Min rooms / cars / servers / jobs-cpus | day3/01–09 |
| Employee free time (all persons free) | day3 intervals |
| LRU / search-engine recent queries | day6/01 |
| Logger / dedup messages within 10s | day12/06 |
| Iterator favourites-then-photos | day12/08 |
| Time-based KV store | day12/01 |
| Waitlist APIs | day12/02 |
| Game of Life in place | day4/01 |
| Shortest relationship / word-ladder BFS | day4/02, day4/03 |
| Multi-source BFS (taxi / cafe / zombies / routers) | day4/08 |
| Clone graph | day4/09 |
| Dijkstra / shortest path / required node | day5/02, day5/03 |
| Earliest fully-connected time (friends) | day5/04 (Union-Find) |
| Russian-doll / envelope nesting | day5/05 |
| Sum of distances every node (rerooting) | day8/04 |
| LCA / cheapest ancestor | day8/01 |
| House robber / no-adjacent | day9/02 |
| Knapsack / partition equal subset | day9/03 |
| Count smaller to right | day9/04 (BIT/merge sort) |
| Minimax grid path / threshold | day10/01, day10/02 |
| Cake / area equal split (binary search) | day10/03–06 |
| Top-k freq / k-pairs / k-distinct window | day11/* |
| Kth largest in stream | day11/08 |
| Autocomplete / prefix search / remove-prefix-words | day12/10 (Trie) |
| Find all recipes / features / activation order | day13/01–03 |
| Signal propagation time | day13/04 |
| Decompress nested string / evaluate RPN | day7/01 |
| Subsequence-is-dictionary-word | day7/02, day7/03 |
| Text justification / wrapping | day7/05 |
| Template `%X%` resolution (+nested) | day7/06 |
| Find secret word (interactive) | day14/01 |
| Generate all subsets (dups) | day14/08 |
| Musical-notes / expression-add-operators (backtracking) | day14 + day7 |

**Takeaway:** ~70% of everything asked is already in your plan. Good. Don't waste
days re-grinding these — just skim the NOTE on each.

---

## 3. The GAP — new patterns worth adding (high ROI)

These are tools/patterns the experiences hit that your plan is **thin or silent**
on. I added one representative problem for each in `day15-gap-fillers/`, chosen so
each problem unlocks a *distinct* concept. This is the "max concepts, min problems"
set — 14 problems covering ~14 new tools.

| # | New problem (day15) | New tool it teaches | Times seen |
|---|---|---|---|
| 01 | Stream — triplet within distance D | **ordered multiset / balanced BST over a stream (`TreeMap`/`TreeSet`)** | 3× |
| 02 | LIS with adjacent diff ≤ K | **segment tree (range-max query DP)** | 3× |
| 03 | Merge two overlapping screenshots | **Z-algorithm / prefix-function string match** | 1× (full discussion) |
| 04 | Largest single-color rectangle in grid | **maximal rectangle via monotonic stack (2-D)** | 2× |
| 05 | Song shuffler, no repeat in last K | **cooldown streaming design** | 2× |
| 06 | Random tree node + random leaf O(1) | **reservoir sampling** | 1× |
| 07 | Knight min moves, infinite board + blocked | **bounded BFS / termination proof** | 1× |
| 08 | On-call rotation coverage | **sweep line with active-membership set** | 1× |
| 09 | Bank — maximize customers served | **prefix + greedy choice of start** | 2× |
| 10 | Sum of all ±1 arithmetic subarrays | **DP on extending runs** | 2× |
| 11 | Guess the password from tuples | **topological sort on char ordering (alien order)** | 1× |
| 12 | Odd-even jump game | **monotonic stack + reachability DP** | 1× |
| 13 | Count lock combinations within tolerance | **counting + inclusion–exclusion, wrap-around** | 2× |
| 14 | Flip bit-packed image horizontally in place | **bit manipulation, in-place** | 1× |

### Deliberately *skipped* (low ROI for a 5–6 day window)
- Spanning-tree counting (Matrix-Tree theorem), bipartite matching for switches,
  expected-steps on random graph removal — too niche / CP-flavored; appeared once
  and even strong candidates were "lean hire / reject."
- Shape normalization for islands, polygon-rope intersection, line-from-origin vs
  segments — interesting but one-off geometry; note the idea, don't grind.
- Lego-wall permutations, max-score-jump O(<n²) — hard DP optimizations; only
  attempt if you finish everything else.

---

## 4. Concept docs added (in ../../concepts)

For the genuinely new *tools* I created focused notes you can read the night before:

- `concepts/segment-tree/` — range-max query, used for LIS-II (#02) and count-smaller.
- `concepts/ordered-set-balanced-bst/` — neighbor queries over a stream (#01).
- `concepts/string-matching/` — Z-algorithm + KMP prefix function (#03).
- `concepts/reservoir-sampling/` — uniform random over unknown-size stream (#06).
- `concepts/EXPERIENCE-PATTERN-INSIGHTS.md` — this same frequency table + the
  follow-up drills, kept alongside your other concept material.

Monotonic-stack (#04, #12), intervals (#08), prefix-sum (#09), DP (#10), topo
(#11), math (#13), bits (#14) live in folders you already have — the day15 problem
files point back to them.

---

## 5. Suggested 5–6 day micro-plan (final push)

You already have the big plan. Overlay this so the **new** material gets time:

- **Day A (gaps that teach new tools):** day15/01, 02, 03, 06 — ordered set,
  segment tree, Z-algorithm, reservoir. These are the only truly new *tools*; read
  the concept doc, then solve.
- **Day B (gaps that reuse known tools in new shapes):** day15/04, 08, 09, 10, 12 —
  monotonic stack, sweep, prefix-greedy, run-DP, odd-even jump.
- **Day C (design + topo + counting + bits):** day15/05, 07, 11, 13, 14.
- **Day D–E:** Re-skim your existing must-do 30 (README priority list), focusing on
  *follow-ups* — for each, invent one harder twist and solve it.
- **Day F:** Mock-timed mix: 1 parsing + 1 graph + 1 interval + 1 design, 35 min each.

> Rule for these last days: if you can state the approach + complexity in 3 min,
> don't write full code — spend the time on the ones that stall you.
