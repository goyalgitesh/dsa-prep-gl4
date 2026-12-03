# 25-Day Google L4 Mastery Plan (Aug 12 → Sep 5)

> **Resuming after a break, or in a fresh chat session?** Read
> `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-java/00-start-here/SESSION-NOTES-2026-08-12-google-l4-25-day-plan.md`
> first — it carries the full context (constraints, design rationale, what's verified, where you
> left off, and a ready-to-paste prompt for a new session).

**Goal:** For any question from the 6-month Google list — recognize the pattern in ≤5–10 min, code a clean, correct Java solution with edge cases handled, inside a 45-min interview.

**You already know the algorithms.** This plan trains three things only:
1. **Recognition speed** — map problem → pattern family → known template in minutes.
2. **Edge-case discipline** — a fixed audit you run on every problem before saying "done".
3. **Accuracy under 45-min pressure** — dry-run your own code and catch bugs before the interviewer does.

**Structure:** 152 core problems chosen so that each one "unlocks" 2–6 more from the raw list (same pattern, small delta). Core + unlocks = 95%+ concept coverage of the ~400-question list. Weekdays 5 problems, weekends 8–9.

---

## Daily Protocol (non-negotiable)

| Slot | Time | What |
|---|---|---|
| Warm-up | 10 min | Re-derive yesterday's hardest problem **from memory** (no notes). If you can't, it goes on the AGAIN pile. |
| Per problem | 5 min | **Recognition drill**: before touching the keyboard, say aloud: pattern, approach, data structures, complexity, top-3 edge cases. If you can't in 5–10 min, read the hint in the day file, then continue. |
| | 20–30 min | Implement in Java. Readable: named helpers/lambdas, no golfing. |
| | 5 min | **Edge-case audit** against `03-EDGE-CASE-MASTER.md` — empty, size 1, all-same, extremes, overflow, duplicates. |
| | 2 min | Log in `PROGRESS.md`: recognition time, bugs caught in dry run, verdict = AGAIN / OK / FAST. |
| Sim problem | 45 min | One problem per day (marked **SIM**) done as a full interview: clarify → examples → approach + complexity **before coding** → code → dry run on the example → edge sweep. Talk out loud. |

**Weekly checkpoints:** end of D5, D12, D19 — 30 min re-doing everything on the AGAIN pile. D25 = final mock day.

**Existing material to reuse:** each day references your `concepts/<topic>/` folder (esp. the `*-master-framework` edge-case bibles and problem-pattern maps) and your solved code in `practice/gl4-prep/`.

---

## Deliberately skipped from the raw list

- **SQL** (176, 177, 178, 180, 550, 570, 601, 626, 1070, 1164, 1193, 1321, 1341, 1907, 2225) — not asked in Google SWE coding rounds.
- **Shell/JS** (194, 2618, 2633) — not relevant to a Java SWE loop.
- Ultra-niche 3xxx one-offs are folded into pattern notes of their parent family (each day file names them).

---

# WEEK 1 — Array/String pattern speed

## Day 1 (Wed Aug 12) — Sliding Window I: shrinkable windows — 5
Concepts: `concepts/sliding-window/`
| LC | Problem | Why | Unlocks |
|---|---|---|---|
| 3 | Longest Substring Without Repeating | canonical shrink-on-violation | — |
| 424 | Longest Repeating Char Replacement | window valid iff `len - maxFreq ≤ k` | 1838 |
| 904 | Fruit Into Baskets | ≤2 distinct | 1695 |
| 1004 | Max Consecutive Ones III | budget-of-zeros window | 2461, 1343 |
| 209 **SIM** | Min Size Subarray Sum | min-window flavor (invert the loop) | 862 (D5 note) |

## Day 2 (Thu Aug 13) — Sliding Window II: counting maps + exactly-K — 5
| LC | Problem | Why | Unlocks |
|---|---|---|---|
| 76 **SIM** | Min Window Substring | need/have counting template | 30 |
| 567 | Permutation in String | fixed window + freq match | 438, 49 |
| 992 | Subarrays with K Distinct | **exactly(K) = atMost(K) − atMost(K−1)** | 1248, 930, 713 |
| 1358 | Substrings Containing All 3 Chars | count-left trick `ans += left+1` | 2799-type |
| 2461 | Max Sum of Distinct Subarrays Len K | fixed window + dedup map | 1423 (inverted window), 1695 |

## Day 3 (Fri Aug 14) — Prefix Sum + Hash State — 5
Concepts: `concepts/prefix-sum/`, `concepts/hash-design-master-framework/03-prefix-state-toolkit.md`
| LC | Problem | Why | Unlocks |
|---|---|---|---|
| 560 **SIM** | Subarray Sum Equals K | prefix→count map, the mother pattern | 930 |
| 523 | Continuous Subarray Sum | store **mod → earliest index** | 974, 1590 |
| 525 | Contiguous Array | 0→−1 state trick | 1124, 3713/3714/3721 (balanced-substring family), 3026 |
| 304 | Range Sum 2D Immutable | 2D prefix + inclusion-exclusion | 1314, 3070 |
| 1109 | Corporate Flight Bookings | difference array | 1094, 1589, 2381-type |

## Day 4 (Sat Aug 15) — Two Pointers — 9
Concepts: `concepts/two-pointers/`
| LC | Problem | Why | Unlocks |
|---|---|---|---|
| 11 | Container With Most Water | move-the-shorter proof | — |
| 15 **SIM** | 3Sum | sort + dedup discipline | 16, 18, 923 |
| 42 | Trapping Rain Water | two-pointer with side maxima | 407 (heap version D25) |
| 75 | Sort Colors | Dutch flag, 3-way partition | — |
| 167 | Two Sum II | converge pointers | 633, 653-type |
| 881 | Boats to Save People | greedy pairing extremes | 2126 |
| 80 | Remove Dups Sorted II | write-pointer (keep ≤2) | 26/27, 443 |
| 611 | Valid Triangle Number | fix largest, count pairs | 259-type |
| 1658 | Min Ops Reduce X to Zero | **invert: longest middle window = sum−x** | 325-type |

## Day 5 (Sun Aug 16) — Monotonic Stack — 9
Concepts: `concepts/monotonic-stack/` (you have full framework)
| LC | Problem | Why | Unlocks |
|---|---|---|---|
| 739 | Daily Temperatures | next-greater index template | 496-type |
| 503 | Next Greater Element II | circular = 2n sweep | 556 (D22) |
| 84 **SIM** | Largest Rectangle in Histogram | left/right smaller bounds | 85, 1727 |
| 907 | Sum of Subarray Minimums | contribution counting `(i−L)(R−i)` | 2104, 1856-type |
| 901 | Online Stock Span | stack of (price,span) | — |
| 962 | Maximum Width Ramp | decreasing stack + reverse scan | 1124 pairing |
| 1944 | Visible People in Queue | pop-count while popping | — |
| 402 | Remove K Digits | greedy lexicographic stack | 316, 1081, 321-type |
| 735 | Asteroid Collision | collision simulation stack | 853 (car fleet) |
| Bonus note | 975 Odd-Even Jump | ordered-map next-jump (read only) | covered D25 |

---

# WEEK 2 — Search, Lists, Trees, Graphs

## Day 6 (Mon Aug 17) — Binary Search on Index — 5
Concepts: `concepts/binary-search/`
| LC | Problem | Why | Unlocks |
|---|---|---|---|
| 33 | Search Rotated Array | which-half-is-sorted test | 81 (dups → shrink), 153/154 |
| 34 | First & Last Position | lower-bound/upper-bound discipline (hand-written binary search) | 658 |
| 153 **SIM** | Min in Rotated Array | compare mid vs right | 154 |
| 162 | Find Peak Element | slope-following BS | 852, 1095 |
| 4 | Median of Two Sorted Arrays | partition binary search | — |
| Note | 74/240 Search 2D Matrix I/II | flatten-index BS / staircase from corner | read templates only |

## Day 7 (Tue Aug 18) — Binary Search on Answer — 5
| LC | Problem | Why | Unlocks |
|---|---|---|---|
| 875 | Koko Eating Bananas | minimize feasible speed | 1283, 2187 |
| 1011 **SIM** | Ship Packages in D Days | capacity feasibility | 2226, 1760 |
| 410 | Split Array Largest Sum | same check, subtle greedy count | 1482-sibling, 3296 |
| 1482 | Min Days for m Bouquets | feasibility over time axis | 1095 |
| 1283 | Smallest Divisor | ceil-division check | 2187 |

## Day 8 (Wed Aug 19) — Linked Lists — 5
Concepts: `concepts/linked-lists/`
| LC | Problem | Why | Unlocks |
|---|---|---|---|
| 25 **SIM** | Reverse Nodes in k-Group | dummy + group reversal; master this and 24/92/61 are free | 24, 92, 61, 2074 |
| 138 | Copy List with Random Pointer | interleave-clone O(1) space | 133 (graph clone) |
| 142 | Linked List Cycle II | Floyd + entry math | **287** (cycle on array!) |
| 143 | Reorder List | middle + reverse + merge composite | 234-type, 148, 2095 |
| 2 | Add Two Numbers | carry discipline | 445, 66-type, 43 (D24) |
| Note | 19, 82, 86, 328, 147, 707, 237 | one-pass two-pointer / partition variants | 15-min read of your `annotated-solutions.md` |

## Day 9 (Thu Aug 20) — Trees I: traversal + BST — 5
Concepts: `concepts/trees/`
| LC | Problem | Why | Unlocks |
|---|---|---|---|
| 102 | Level Order | BFS template | 103 (zigzag=deque), 107, 199, 1161, 662 (index trick!), 116 |
| 98 **SIM** | Validate BST | (lo,hi) bounds recursion | 99 (inorder prev), 230 |
| 105 | Build from Pre+In | index-map recursion | 106, 1008, 889-type, 2196 |
| 236 | LCA Binary Tree | bubble-up null/node | 235 (BST walk), 2096, 1644-type |
| 230 | Kth Smallest in BST | inorder early-stop | 450 (delete), 701 (insert), 99 |

## Day 10 (Fri Aug 21) — Trees II: paths + serialization — 5
| LC | Problem | Why | Unlocks |
|---|---|---|---|
| 124 **SIM** | Max Path Sum | return-one-arm, record-both | 543-type, 687-type |
| 297 | Serialize/Deserialize | preorder + null markers | 105-link, 428-type |
| 437 | Path Sum III | **prefix-sum on tree** (560 on a path) | 129, 1448, 988-type |
| 863 | Nodes Distance K | parent map → BFS (tree→graph) | 2096 (step directions), 1110 |
| 987 | Vertical Order Traversal | (col,row,val) sort discipline | 314-type, 662 |
| Note | 834 (rerooting), 1483 (binary lifting), 3559 | read 20-min briefs in day file — low frequency, high leverage | — |

---

## Day 11 (Sat Aug 22) — Grid BFS/DFS — 9
Concepts: `concepts/graphs/`, `concepts/graph-master-framework/`
| LC | Problem | Why | Unlocks |
|---|---|---|---|
| 200 | Number of Islands | flood fill template | 695, 1254, 305 (UF version), 130 |
| 695 | Max Area of Island | DFS with return value | 827-type |
| 130 | Surrounded Regions | **border-first inversion** | 1254, 1020-type |
| 417 **SIM** | Pacific Atlantic | multi-source reverse flow | 934-prep |
| 994 | Rotting Oranges | multi-source BFS + levels | 286 (walls&gates), 542 (01-matrix) |
| 542 | 01 Matrix | BFS from all zeros | 1765-type, 2812 |
| 1091 | Shortest Path Binary Matrix | 8-dir BFS | 1926-type |
| 934 | Shortest Bridge | DFS island 1 → BFS expand | 1568-type |
| 1631 | Path With Min Effort | binary-search-on-answer + BFS (or Dijkstra) | 778 (swim), 2812, 3286 |

## Day 12 (Sun Aug 23) — Topo Sort + Union-Find + Weighted — 9
| LC | Problem | Why | Unlocks |
|---|---|---|---|
| 207 | Course Schedule | Kahn's cycle detection | 2115-type |
| 210 | Course Schedule II | order output | — |
| 269 **SIM** | Alien Dictionary | build graph from constraints + edge cases (prefix bug!) | 444-sibling |
| 444 | Sequence Reconstruction | **unique** topo = queue size 1 | — |
| 721 | Accounts Merge | UF with string mapping | 547, 1101, 947, 2492 |
| 1584 | Min Cost Connect Points | Kruskal + UF (or Prim) | 1489, 3600 |
| 743 | Network Delay Time | Dijkstra template | 1514 (max-prob = flip), 2045 |
| 787 | Cheapest Flights K Stops | **Bellman-Ford K rounds** (why Dijkstra fails) | — |
| 1514 | Path with Max Probability | Dijkstra on products | 1631-link |
| Note | 310 (topo peeling), 1376 (DFS time), 1466 (orientation) | briefs in day file | — |

## Day 13 (Mon Aug 24) — BFS on State Spaces — 5
| LC | Problem | Why | Unlocks |
|---|---|---|---|
| 127 | Word Ladder | wildcard-bucket adjacency | 433, 126 (path reconstruction brief) |
| 815 **SIM** | Bus Routes | BFS on **routes not stops** (state redefinition) | — |
| 1345 | Jump Game IV | BFS + **clear value-group after use** | 2059-type |
| 847 | Shortest Path Visiting All Nodes | (node, visited-mask) state | 864 (keys mask brief) |
| 399 | Evaluate Division | weighted UF / DFS ratios | 3481 (Apply Substitutions) |

## Day 14 (Tue Aug 25) — Heaps & K-way — 5
Concepts: `concepts/two-heaps/`
| LC | Problem | Why | Unlocks |
|---|---|---|---|
| 23 | Merge k Sorted Lists | k-way frontier heap | 373, 378-type |
| 215 **SIM** | Kth Largest | quickselect (write it!) + heap contrast | 347, 692, 451, 973-type |
| 295 | Median from Stream | two-heap balance invariant | 480-type, 703 |
| 373 | K Pairs Smallest Sums | frontier expansion + visited | 786-type, 2040-type |
| 621 | Task Scheduler | max-freq math + heap sim | 767, 358, 1054-type |
| Note | 407 Trapping Rain Water II | boundary min-heap flood | 20-min brief; full solve D25 |

## Day 15 (Wed Aug 26) — Intervals & Sweep — 5
Concepts: `concepts/intervals/` (strong existing material)
| LC | Problem | Why | Unlocks |
|---|---|---|---|
| 56 | Merge Intervals | sort + extend | 57 (insert w/o sort), 1288 |
| 253 **SIM** | Meeting Rooms II | sweep line / min-heap of ends | 2402 (heap+heap), 1229, 1094 |
| 435 | Non-overlapping Intervals | greedy by end | 452, 646-type, 1288 |
| 1235 | Max Profit Job Scheduling | **sort + DP + binary search** hybrid | 2054-type, 1353-contrast |
| 759 | Employee Free Time | merge k interval lists | 986-type |
| Note | 715 Range Module | ordered-map interval store | brief; design-day cousin |

---

# WEEK 3 — DP, Backtracking, Greedy

## Day 16 (Thu Aug 27) — Linear & Sequence DP — 5
Concepts: `concepts/dp-master-framework/` (use `01-linear-toolkit.md` + edge-case bible)
| LC | Problem | Why | Unlocks |
|---|---|---|---|
| 53 | Maximum Subarray | Kadane + why it works | 152 (track min too), 918 (circular = total−minSub), 1749, 2140-contrast |
| 198 **SIM** | House Robber | take/skip state | 213 (circular = two runs), 740 (delete&earn = robber on values), 2140 |
| 300 | LIS | O(n log n) patience — **write both versions** | 354 (sort trick), 1048, 673 (count), 368, 2407-note |
| 139 | Word Break | dp[i] over cut points | 140 (reconstruct brief), 91-link |
| 91 | Decode Ways | counting DP with '0' traps | 639-type |

## Day 17 (Fri Aug 28) — Knapsack Family — 5
Concepts: `dp-master-framework/03-knapsack-toolkit.md`
| LC | Problem | Why | Unlocks |
|---|---|---|---|
| 322 | Coin Change (min) | unbounded, order-free | 3592 |
| 518 **SIM** | Coin Change II (count) | **loop order: coins outer = combinations** | 377 (target outer = permutations) |
| 416 | Partition Equal Subset | 0/1 bitset trick | 494 (sum transform!), 1049 (same!), 2035-brief |
| 377 | Combination Sum IV | permutation counting contrast | 2400-type |
| 983 | Min Cost Tickets | knapsack on time axis | 2140-link |

## Day 18 (Sat Aug 29) — Grid + String DP — 9
| LC | Problem | Why | Unlocks |
|---|---|---|---|
| 62 | Unique Paths | count paths (+math) | 63 (obstacles) |
| 64 | Min Path Sum | grid min DP | 120, 931, 1594-type |
| 174 | Dungeon Game | **reverse DP** (need-based) | — |
| 221 | Maximal Square | min(3 neighbors)+1 | 1277 (identical!), 85-link |
| 72 **SIM** | Edit Distance | 2-string table, ops meaning | 583, 712-type, 1092-brief |
| 1143 | Longest Common Subsequence | LCS core | 718 (substring→reset!), 1092 |
| 5 | Longest Palindromic Substring | expand-around-center | 647 (count), 516 (subseq → LCS w/ reverse), 214-link |
| 10 | Regex Matching | 2D match with `*` cases | 44 (wildcard, simpler) |
| 97 | Interleaving String | 2-pointer-state DP | — |

## Day 19 (Sun Aug 30) — Interval, Game, Stock DP — 9
| LC | Problem | Why | Unlocks |
|---|---|---|---|
| 312 **SIM** | Burst Balloons | interval DP, "last balloon" insight | 546-brief, 1240-brief, 1039-type |
| 1043 | Partition Array for Max Sum | partition DP over last block | 813-type, 1335-type |
| 131 | Palindrome Partitioning | precompute pal table + backtrack | 132 (min cuts DP) |
| 122 | Buy/Sell Stock II | greedy sum of rises | 714 (fee = state machine) |
| 309 | Stock with Cooldown | 3-state machine | 3573 |
| 123 | Buy/Sell Stock III | k=2 states | 188 (general k) |
| 877 | Stone Game | game DP / parity insight | 486, 1140 (Stone II), 1406 (Stone III), 1510, 2029-type |
| 790 | Domino & Tromino Tiling | recurrence discovery drill | 3699/3700-type |
| 1463 | Cherry Pickup II | 2-agent simultaneous DP | 741 |

## Day 20 (Mon Aug 31) — Backtracking — 5
Concepts: `concepts/backtracking/` (do the "II" versions — dup handling is the interview)
| LC | Problem | Why | Unlocks |
|---|---|---|---|
| 90 | Subsets II | sorted + skip-dup-at-depth | 78, 77 |
| 47 | Permutations II | used[] + same-value-ordering prune | 46, 60 (kth = factorial math, brief) |
| 40 **SIM** | Combination Sum II | dedup + prune sorted sum | 39, 17, 22 |
| 51 | N-Queens | cols/diags sets, row-by-row | 37 (sudoku = cell-by-cell) |
| 79 | Word Search | in-place visited + prune order | 212 (trie prune, brief), 1723-brief, 679-brief |

## Day 21 (Tue Sep 1) — Greedy — 5
Concepts: `concepts/greedy/`
| LC | Problem | Why | Unlocks |
|---|---|---|---|
| 45 | Jump Game II | BFS-layers-on-array view | 55, 1306, 1340/3660-type |
| 134 **SIM** | Gas Station | single-pass reset proof | — |
| 135 | Candy | two-pass local constraint | 1846, 406 (insert by height) |
| 763 | Partition Labels | last-occurrence window | 56-link |
| 871 | Min Refueling Stops | **retrospective greedy heap** | 502, 1833, 2126, 2895, 1353, 1665 |

---

# WEEK 4 — In-place, Design, Parsing, Mocks

## Day 22 (Wed Sep 2) — Arrays In-Place + Matrix — 5
Concepts: `concepts/matrix/`, `hash-design-master-framework/05-index-as-hash-toolkit.md`
| LC | Problem | Why | Unlocks |
|---|---|---|---|
| 41 **SIM** | First Missing Positive | cyclic sort / index-as-hash | 442, 448-type, 287-link |
| 31 | Next Permutation | pivot→swap→reverse | 556, 1053-type |
| 48 | Rotate Image | transpose+reverse | 54 (spiral bounds), 1914, 1861 |
| 73 | Set Matrix Zeroes | first-row/col as flags | 289-type |
| 238 | Product Except Self | prefix×suffix O(1) space | 189 (3 reversals), 128 (hash chain start), 396 |

## Day 23 (Thu Sep 3) — Design — 5
Concepts: `concepts/hash-design-master-framework/08-design-core-toolkit.md`, your LRU/trie code in `practice/gl4-prep/revise-codes/`
| LC | Problem | Why | Unlocks |
|---|---|---|---|
| 146 **SIM** | LRU Cache | list+map, write bug-free in 15 min | — |
| 460 | LFU Cache | freq buckets of LRU lists | — |
| 380 | Insert/Delete/GetRandom O(1) | swap-with-last delete | 381-type |
| 981 | Time-Based KV Store | HashMap<key, List<(t,v)>> + upper-bound binary search (or TreeMap.floorEntry) | 1146 (snapshot), 2034, 362, 715-brief |
| 642 | Search Autocomplete | trie + top-k per node | 208, 588-brief, 1268-type, 355-brief |

## Day 24 (Fri Sep 4) — Parsing, Stack Sim, String Ops — 5
Concepts: `concepts/stack/03-expression-evaluation.md`, `concepts/strings/`
| LC | Problem | Why | Unlocks |
|---|---|---|---|
| 227 | Basic Calculator II | token + last-term stack | 224 (parens = sign stack), 772-type, 150 |
| 394 **SIM** | Decode String | nested (count,str) stack | 726-type, 1087-type |
| 636 | Exclusive Time of Functions | interval accounting on a stack | — |
| 8 | String to Integer (atoi) | overflow-check discipline (Integer.MAX_VALUE/10 test) | 7, 29 (same guard), 165, 468 |
| 68 | Text Justification | greedy pack + space distribution | 443, 151, 6, 12, 38, 43 |
| Note | 166 Fraction→Recurring Decimal | long division + remainder→pos map | 30-min brief — classic Google trap |

## Day 25 (Sat Sep 5) — Mock Day + Advanced Gaps — 8
**Morning: two 45-min mock pairs (strict timer, no notes).**
| Mock | LC | Problem | Pattern |
|---|---|---|---|
| A1 | 843 | Guess the Word | interactive minimax elimination (Google classic) |
| A2 | 407 | Trapping Rain Water II | boundary min-heap flood |
| B1 | 315 | Count Smaller After Self | merge-sort count / BIT |
| B2 | 214 | Shortest Palindrome | KMP failure function on `s#rev(s)` |

**Afternoon: gap fillers + rapid recognition.**
| LC | Problem | Pattern |
|---|---|---|
| 528 | Random Pick with Weight | prefix sums + binary search |
| 421 | Max XOR of Two Numbers | bitwise trie |
| 975 | Odd Even Jump | ordered map next-jump + DP |
| 1044 | Longest Duplicate Substring | binary search + rolling hash |

**Then:** 20-problem rapid recognition drill (2 min each, verbal only — pattern + complexity + edge cases; list in `day25.md`), and final AGAIN-pile clearance.

---

## Math/Bits flash block (do as 60-min blocks on D12 + D19 evenings, no full solves)
Cheat-sheet in `04-MATH-BITS-FLASH.md`: 7/8/29 (overflow guards), 50 (fast pow), 137/260 (bit counting / xor split), 172, 204 (sieve), 233 (digit counting), 319, 371, 400, 1922 (fast pow mod), 2396, 1404. These are "know the trick" — flashcards, not practice slots.

## Coverage — measured, not estimated

Your list has **521 distinct problems** once the 18 SQL/shell/JS entries are removed. A script
checked every one of those 521 ids against the text of this plan:

| | count |
|---|---|
| Ids appearing somewhere in the plan | **521 / 521 (100%)** |
| Solved in full as a core problem | 152 |
| Mapped as a one-line delta off a core problem (recognition-only) | ~355 |
| Extra patterns needing their own treatment (see `06-` / `07-`) | 13 |
| Math/bits flashcards | 17 |

The honest reading: **100% of the list is *reachable*, 152 problems get *solved*.** The other
~355 you should be able to name the pattern and complexity for in under two minutes without
writing code — that is what `05-COVERAGE-MAP.md` is for. Nothing on your list is unmapped.

Every delta is one line: what changes vs the anchor problem, and the one edge case it adds.

## Files in this plan
```
plan-25-day/
├── 00-MASTER-PLAN.md            ← this file: the 25-day schedule
├── 01-45MIN-PROTOCOL.md         ← minute-by-minute interview script + timeboxes
├── 02-PATTERN-DECISION-TREE.md  ← problem statement → pattern in <2 min
├── 03-EDGE-CASE-MASTER.md       ← the audit checklist (run on EVERY problem)
├── 04-MATH-BITS-FLASH.md        ← 17 flashcards (overflow, fast pow, sieve, bit tricks)
├── 05-COVERAGE-MAP.md           ← all 141 otherwise-unmentioned ids → family + delta
├── 06-EXTRA-PATTERNS-A.md       ← 239 deque · 329 DFS+memo · 1192 Tarjan · 307 BIT · 149 slope · 332 Euler
├── 07-EXTRA-PATTERNS-B.md       ← 222 · 622/641 ring buffer · 264 · 2376 digit DP · 155 · 96 · 403
├── PROGRESS.md                  ← tracking template (AGAIN / OK / FAST)
└── week{1..4}/dayNN.md          ← per-day: recognition triggers, plans, edge cases, full C++, unlock deltas
```

### Where the extra patterns slot in (20–30 min evening add-ons, NOT new days)
`239` → D5 · `155` → D5 · `222` → D9 · `329` → D11 · `1192` → D12 · `332` → D13 · `264` → D14 ·
`403` → D16 · `96` + `2376` → D19 · `149` → D22 · `307` + `622/641` → D23
