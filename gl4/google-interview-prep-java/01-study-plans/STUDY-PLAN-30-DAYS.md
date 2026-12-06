# 30-day Google L4 coding preparation

**Language:** Java 17. Budget 2.5–4 hours/day. Days 1–25 develop the curriculum, days 26–30 focus on retrieval and mock interviews. All 110 pattern IDs are referenced; advanced variations are optional on a first pass.

Independent study content, not an official Google question list or a guarantee of selection. Stick to one language. Mastery means explaining an invariant, implementing it without notes and adapting it to a new constraint.

## Daily workflow

- **15 min recall:** reconstruct one prior invariant and template from memory.
- **30–45 min learn:** read the core pattern guide, dry-run its example, and explain the invariant. Skim additional variations; do not force mastery of every advanced topic today.
- **90–120 min solve:** work on the named anchor and repository exercise before revealing their guides. Clarify constraints, state a brute-force baseline, justify the optimization, then code. Optional problem only if time permits.
- **20–30 min review:** run normal, boundary and adversarial cases; record the cause of any failure. Reattempt weak problems after 1, 3 and 7 days.

## Priorities

Learn arrays, hashing, windows, search, stacks, trees, graphs, heaps, intervals, recursion and DP before specialized variants. On Days 26–30, do one 45-minute mock using an unfamiliar problem (substitute a listed exercise if unseen), then analyze mistakes. Review weak topics rather than trying to maximize solved count.

## Day 1 — Arrays and scan invariants

**Study:** [P001 Prefix sums & split balance](#patterns/P001) · [P006 Two pointers & sorted merge](#patterns/P006) · [P007 Read/write pointer & partition](#patterns/P007) · [P011 Kadane & running extrema](#patterns/P011) · [P093 Run-length / contiguous run counting](#patterns/P093).

**Solve:**
- [LC 303 — range sum query immutable](https://leetcode.com/problems/range-sum-query-immutable/) — derive the invariant and code it cold.
- [Longest increasing contiguous subarray](../04-practice/problems/day1-arrays-prefix-sums/08-longest-increasing-contiguous-subarray.java) — apply a related pattern to a different statement.

**Optional transfer:** [Split gold chain fairly](../04-practice/problems/day1-arrays-prefix-sums/02-split-gold-chain-fairly.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Day 2 — Prefix state and hash maps

**Study:** [P002 Prefix state + hash map](#patterns/P002) · [P012 Prefix remainder / parity / XOR](#patterns/P012) · [P015 Keyed best prefix state](#patterns/P015) · [P097 Prefix/suffix minima & monotone feasibility](#patterns/P097) · [P102 Noncontiguous prefix/suffix inversion](#patterns/P102).

**Solve:**
- [LC 560 — subarray sum equals k](https://leetcode.com/problems/subarray-sum-equals-k/) — derive the invariant and code it cold.
- [Count subarrays target sum](../04-practice/problems/day2-subarrays-hashing-topk/01-count-subarrays-target-sum.java) — apply a related pattern to a different statement.

**Optional transfer:** [Max sum subarray equal endpoints](../04-practice/problems/day1-arrays-prefix-sums/04-max-sum-subarray-equal-endpoints.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Day 3 — Sliding windows

**Study:** [P003 Fixed sliding window](#patterns/P003) · [P004 Variable sliding window](#patterns/P004) · [P005 Exactly K via at-most](#patterns/P005) · [P034 Monotonic deque](#patterns/P034).

**Solve:**
- [LC 3 — longest substring without repeating characters](https://leetcode.com/problems/longest-substring-without-repeating-characters/) — derive the invariant and code it cold.
- [Shortest subarray k distinct](../04-practice/problems/day11-heaps-kway-sliding-window/03-shortest-subarray-k-distinct.java) — apply a related pattern to a different statement.

**Optional transfer:** [Minimum window substring](../04-practice/problems/day2-subarrays-hashing-topk/07-minimum-window-substring.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Day 4 — Hashing and counting

**Study:** [P013 Hash membership, frequencies & signatures](#patterns/P013) · [P014 Complement lookup & pair counting](#patterns/P014) · [P094 Frequency + greedy multiset consumption](#patterns/P094) · [P100 String ordering / canonicalization](#patterns/P100).

**Solve:**
- [LC 49 — group anagrams](https://leetcode.com/problems/group-anagrams/) — derive the invariant and code it cold.
- [Reconstruct array from doubled shuffle](../04-practice/problems/day11-heaps-kway-sliding-window/07-reconstruct-array-from-doubled-shuffle.java) — apply a related pattern to a different statement.

**Optional transfer:** [Largest subset common digit](../04-practice/problems/day1-arrays-prefix-sums/01-largest-subset-common-digit.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Day 5 — Matrices and range updates

**Study:** [P008 Difference array & range addition](#patterns/P008) · [P009 Matrix traversal & in-place encoding](#patterns/P009) · [P010 2D prefix sums](#patterns/P010) · [P092 Reverse range painting](#patterns/P092).

**Solve:**
- [LC 304 — range sum query 2d immutable](https://leetcode.com/problems/range-sum-query-2d-immutable/) — derive the invariant and code it cold.
- [Apply range overwrite queries](../04-practice/problems/day1-arrays-prefix-sums/07-apply-range-overwrite-queries.java) — apply a related pattern to a different statement.

**Optional transfer:** [Simulate inplace cellular state](../04-practice/problems/day4-graph-bfs-dfs/01-simulate-inplace-cellular-state.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Day 6 — String matching

**Study:** [P023 KMP & prefix-function matching](#patterns/P023) · [P024 Z algorithm](#patterns/P024) · [P025 Rolling hash](#patterns/P025) · [P108 Streaming pattern matching](#patterns/P108).

**Solve:**
- [LC 28 — find the index of the first occurrence in a string](https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/) — derive the invariant and code it cold.
- [Merge overlapping screenshots](../04-practice/problems/day15-gap-fillers/03-merge-overlapping-screenshots.java) — apply a related pattern to a different statement.

**Optional transfer:** [Detect remove matched words stream](../04-practice/problems/day6-design-data-structures/02-detect-remove-matched-words-stream.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Day 7 — String parsing and matching

**Study:** [P026 Parsing & string simulation](#patterns/P026) · [P027 Wildcard matching](#patterns/P027) · [P028 Palindrome / center expansion](#patterns/P028).

**Solve:**
- [LC 394 — decode string](https://leetcode.com/problems/decode-string/) — derive the invariant and code it cold.
- [Decompress nested repeats](../04-practice/problems/day7-strings-backtracking-mixed/01-decompress-nested-repeats.java) — apply a related pattern to a different statement.

**Optional transfer:** [Best matching binary pattern wildcards](../04-practice/problems/day14-interactive-game-math-misc/04-best-matching-binary-pattern-wildcards.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Day 8 — Linked lists and references

**Study:** [P029 Linked list rewiring](#patterns/P029) · [P030 Fast/slow pointers & cycle](#patterns/P030).

**Solve:**
- [LC 206 — reverse linked list](https://leetcode.com/problems/reverse-linked-list/) — derive the invariant and code it cold.
- [Linked list odd or even length](../04-practice/problems/day8-trees-linkedlists/02-linked-list-odd-or-even-length.java) — apply a related pattern to a different statement.

**Optional transfer:** [Implement lru cache](../04-practice/problems/day6-design-data-structures/01-implement-lru-cache.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Day 9 — Stacks and boundaries

**Study:** [P031 Stack & nesting / collision](#patterns/P031) · [P032 Monotonic stack](#patterns/P032) · [P033 Histogram & contribution counting](#patterns/P033) · [P101 Greedy monotone stack with budget](#patterns/P101).

**Solve:**
- [LC 739 — daily temperatures](https://leetcode.com/problems/daily-temperatures/) — derive the invariant and code it cold.
- [Largest single color rectangle](../04-practice/problems/day15-gap-fillers/04-largest-single-color-rectangle.java) — apply a related pattern to a different statement.

**Optional transfer:** [Decompress nested repeats](../04-practice/problems/day7-strings-backtracking-mixed/01-decompress-nested-repeats.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Day 10 — Binary search and monotone answers

**Study:** [P035 Binary search on sorted order](#patterns/P035) · [P036 Binary search on answer](#patterns/P036) · [P037 Partition / rotated / peak search](#patterns/P037).

**Solve:**
- [LC 704 — binary search](https://leetcode.com/problems/binary-search/) — derive the invariant and code it cold.
- [Min threshold enabling grid path](../04-practice/problems/day10-binary-search-geometry/01-min-threshold-enabling-grid-path.java) — apply a related pattern to a different statement.

**Optional transfer:** [Median of merged rle arrays](../04-practice/problems/day11-heaps-kway-sliding-window/06-median-of-merged-rle-arrays.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Day 11 — Intervals and greedy scheduling

**Study:** [P038 Merge intervals & interval union](#patterns/P038) · [P039 Sweep line & active count](#patterns/P039) · [P040 Greedy earliest finish / coverage](#patterns/P040) · [P043 Greedy scan / exchange](#patterns/P043) · [P095 Weighted interval scheduling](#patterns/P095).

**Solve:**
- [LC 56 — merge intervals](https://leetcode.com/problems/merge-intervals/) — derive the invariant and code it cold.
- [Min rooms needed](../04-practice/problems/day3-intervals-sweep-line/01-min-rooms-needed.java) — apply a related pattern to a different statement.

**Optional transfer:** [Oncall rotation coverage](../04-practice/problems/day15-gap-fillers/08-oncall-rotation-coverage.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Day 12 — Resource scheduling and geometry

**Study:** [P041 Resource assignment with heaps](#patterns/P041) · [P042 Geometry sweep / area partition](#patterns/P042).

**Solve:**
- [LC 1094 — car pooling](https://leetcode.com/problems/car-pooling/) — derive the invariant and code it cold.
- [Assign meetings to rooms with delays](../04-practice/problems/day3-intervals-sweep-line/08-assign-meetings-to-rooms-with-delays.java) — apply a related pattern to a different statement.

**Optional transfer:** [Balanced cut overlap squares union area](../04-practice/problems/day10-binary-search-geometry/05-balanced-cut-overlap-squares-union-area.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Day 13 — Heaps and best-first search

**Study:** [P044 Top K & bounded heap](#patterns/P044) · [P045 K-way merge / best-first frontier](#patterns/P045) · [P046 Two heaps / balanced halves](#patterns/P046) · [P048 Quickselect / bucket ranking](#patterns/P048) · [P099 Compressed sorted runs & rank merge](#patterns/P099).

**Solve:**
- [LC 215 — kth largest element in an array](https://leetcode.com/problems/kth-largest-element-in-an-array/) — derive the invariant and code it cold.
- [K pairs smallest sums](../04-practice/problems/day11-heaps-kway-sliding-window/04-k-pairs-smallest-sums.java) — apply a related pattern to a different statement.

**Optional transfer:** [Top k subset sums descending](../04-practice/problems/day11-heaps-kway-sliding-window/02-top-k-subset-sums-descending.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Day 14 — Sliding rank and indexed design

**Study:** [P047 Sliding rank aggregate](#patterns/P047) · [P021 Rolling time window / counter](#patterns/P021) · [P022 Ordered indexes & multi-index design](#patterns/P022).

**Solve:**
- [LC 295 — find median from data stream](https://leetcode.com/problems/find-median-from-data-stream/) — derive the invariant and code it cold.
- [Sliding window average excluding top k](../04-practice/problems/day11-heaps-kway-sliding-window/05-sliding-window-average-excluding-top-k.java) — apply a related pattern to a different statement.

**Optional transfer:** [Waitlist apis](../04-practice/problems/day12-design-II/02-waitlist-apis.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Day 15 — Backtracking and generation

**Study:** [P049 Backtracking subsets / permutations](#patterns/P049) · [P050 Path-local DFS / word search](#patterns/P050) · [P105 Combinatorial generation / pruning](#patterns/P105).

**Solve:**
- [LC 79 — word search](https://leetcode.com/problems/word-search/) — derive the invariant and code it cold.
- [Generate all subsets with duplicates](../04-practice/problems/day14-interactive-game-math-misc/08-generate-all-subsets-with-duplicates.java) — apply a related pattern to a different statement.

**Optional transfer:** [Next closest time](../04-practice/problems/day7-strings-backtracking-mixed/07-next-closest-time.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Day 16 — Trees and ancestors

**Study:** [P053 Tree traversal & level BFS](#patterns/P053) · [P054 Ancestor paths / LCA](#patterns/P054) · [P060 Binary lifting / tree queries](#patterns/P060) · [P107 Tree/graph validation](#patterns/P107).

**Solve:**
- [LC 102 — binary tree level order traversal](https://leetcode.com/problems/binary-tree-level-order-traversal/) — derive the invariant and code it cold.
- [Right side view binary tree](../04-practice/problems/day8-trees-linkedlists/05-right-side-view-binary-tree.java) — apply a related pattern to a different statement.

**Optional transfer:** [Cheapest common ancestor](../04-practice/problems/day8-trees-linkedlists/01-cheapest-common-ancestor.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Day 17 — Tree DP and tries

**Study:** [P055 Tree DP & rerooting](#patterns/P055) · [P056 Trie & prefix ranking](#patterns/P056).

**Solve:**
- [LC 208 — implement trie prefix tree](https://leetcode.com/problems/implement-trie-prefix-tree/) — derive the invariant and code it cold.
- [Distance sum from every tree node](../04-practice/problems/day8-trees-linkedlists/04-distance-sum-from-every-tree-node.java) — apply a related pattern to a different statement.

**Optional transfer:** [Autocomplete trie topk](../04-practice/problems/day12-design-II/10-autocomplete-trie-topk.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Day 18 — Range queries and ordering

**Study:** [P057 Segment tree & lazy updates](#patterns/P057) · [P058 Fenwick tree / order statistics](#patterns/P058) · [P059 Balanced ordered set / multiset](#patterns/P059) · [P098 Matrix histogram reduction](#patterns/P098).

**Solve:**
- [LC 307 — range sum query mutable](https://leetcode.com/problems/range-sum-query-mutable/) — derive the invariant and code it cold.
- [Count smaller elements to right](../04-practice/problems/day9-dynamic-programming/04-count-smaller-elements-to-right.java) — apply a related pattern to a different statement.

**Optional transfer:** [Stream triplet within distance](../04-practice/problems/day15-gap-fillers/01-stream-triplet-within-distance.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Day 19 — Graph traversal

**Study:** [P061 BFS shortest hops](#patterns/P061) · [P062 DFS / flood fill / components](#patterns/P062) · [P063 Multi-source BFS](#patterns/P063) · [P076 Graph clone & identity map](#patterns/P076) · [P103 Streaming grid connectivity](#patterns/P103) · [P110 Graph edge filters & induced subgraphs](#patterns/P110).

**Solve:**
- [LC 200 — number of islands](https://leetcode.com/problems/number-of-islands/) — derive the invariant and code it cold.
- [Distance to nearest taxi grid](../04-practice/problems/day4-graph-bfs-dfs/08-distance-to-nearest-taxi-grid.java) — apply a related pattern to a different statement.

**Optional transfer:** [Clone graph](../04-practice/problems/day4-graph-bfs-dfs/09-clone-graph.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Day 20 — Weighted and state paths

**Study:** [P064 Dijkstra & additive weighted paths](#patterns/P064) · [P065 Minimax / modified path cost](#patterns/P065) · [P066 Bellman-Ford / bounded edges](#patterns/P066) · [P067 0-1 BFS](#patterns/P067) · [P068 Floyd-Warshall](#patterns/P068) · [P075 Expanded-state search](#patterns/P075) · [P096 Constrained shortest path via decomposition](#patterns/P096).

**Solve:**
- [LC 743 — network delay time](https://leetcode.com/problems/network-delay-time/) — derive the invariant and code it cold.
- [Minimize max height grid path](../04-practice/problems/day10-binary-search-geometry/02-minimize-max-height-grid-path.java) — apply a related pattern to a different statement.

**Optional transfer:** [Shortest path through required node](../04-practice/problems/day5-graph-shortestpath-unionfind/03-shortest-path-through-required-node.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Day 21 — Dependencies and connectivity

**Study:** [P069 Topological order & dependency propagation](#patterns/P069) · [P070 Union-find / incremental connectivity](#patterns/P070) · [P071 Dynamic connectivity with deletions](#patterns/P071) · [P072 Minimum spanning tree](#patterns/P072) · [P073 Bipartite coloring & matching](#patterns/P073) · [P074 Low-link / SCC / bridges](#patterns/P074).

**Solve:**
- [LC 210 — course schedule ii](https://leetcode.com/problems/course-schedule-ii/) — derive the invariant and code it cold.
- [Find all recipes producible](../04-practice/problems/day13-topo-graph-variants/01-find-all-recipes-producible.java) — apply a related pattern to a different statement.

**Optional transfer:** [Earliest fully connected time](../04-practice/problems/day5-graph-shortestpath-unionfind/04-earliest-fully-connected-time.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Day 22 — Linear DP and LIS

**Study:** [P077 Linear DP / take-skip](#patterns/P077) · [P078 LIS / ordered chain](#patterns/P078) · [P086 Memoization & ordered jump DP](#patterns/P086) · [P106 DP optimization / range transitions](#patterns/P106).

**Solve:**
- [LC 198 — house robber](https://leetcode.com/problems/house-robber/) — derive the invariant and code it cold.
- [Lis adjacent diff at most k](../04-practice/problems/day15-gap-fillers/02-lis-adjacent-diff-at-most-k.java) — apply a related pattern to a different statement.

**Optional transfer:** [Odd even jump](../04-practice/problems/day15-gap-fillers/12-odd-even-jump.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Day 23 — Knapsack, grid and sequence DP

**Study:** [P079 Knapsack / subset sum](#patterns/P079) · [P080 Grid DP](#patterns/P080) · [P081 Two-sequence DP](#patterns/P081).

**Solve:**
- [LC 322 — coin change](https://leetcode.com/problems/coin-change/) — derive the invariant and code it cold.
- [Optimize 01 to bounded knapsack](../04-practice/problems/day9-dynamic-programming/03-optimize-01-to-bounded-knapsack.java) — apply a related pattern to a different statement.

**Optional transfer:** [Maximize coins tokens jumping](../04-practice/problems/day9-dynamic-programming/01-maximize-coins-tokens-jumping.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Day 24 — Advanced DP and game states

**Study:** [P082 Interval / partition DP](#patterns/P082) · [P083 Bitmask DP](#patterns/P083) · [P084 State machine DP](#patterns/P084) · [P085 Digit DP](#patterns/P085) · [P052 Game search / minimax](#patterns/P052).

**Solve:**
- [LC 312 — burst balloons](https://leetcode.com/problems/burst-balloons/) — derive the invariant and code it cold.
- [Determine winner stack merging game](../04-practice/problems/day14-interactive-game-math-misc/03-determine-winner-stack-merging-game.java) — apply a related pattern to a different statement.

**Optional transfer:** [Odd even jump](../04-practice/problems/day15-gap-fillers/12-odd-even-jump.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Day 25 — Design, maths and randomness

**Study:** [P016 LRU / indexed linked list](#patterns/P016) · [P017 Versioned store & ordered lookup](#patterns/P017) · [P018 Event queues & state simulation](#patterns/P018) · [P019 Undo/redo & change logs](#patterns/P019) · [P020 Sparse representation & iterator design](#patterns/P020) · [P087 Bit operations & XOR identities](#patterns/P087) · [P088 Number theory & modular arithmetic](#patterns/P088) · [P089 Reservoir sampling & random design](#patterns/P089) · [P090 Combinatorics & inclusion-exclusion](#patterns/P090) · [P091 Sorting / divide and conquer](#patterns/P091) · [P104 Weighted random selection](#patterns/P104) · [P109 Randomized order & bounded exclusion](#patterns/P109) · [P051 Interactive candidate elimination](#patterns/P051).

**Solve:**
- [LC 146 — lru cache](https://leetcode.com/problems/lru-cache/) — derive the invariant and code it cold.
- [Batched undo redo document properties](../04-practice/problems/day12-design-II/03-batched-undo-redo-document-properties.java) — apply a related pattern to a different statement.

**Optional transfer:** [Random tree node and leaf](../04-practice/problems/day15-gap-fillers/06-random-tree-node-and-leaf.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Day 26 — Mixed retrieval: arrays and strings

**Study:** [P001 Prefix sums & split balance](#patterns/P001) · [P002 Prefix state + hash map](#patterns/P002) · [P004 Variable sliding window](#patterns/P004) · [P023 KMP & prefix-function matching](#patterns/P023) · [P032 Monotonic stack](#patterns/P032).

**Solve:**
- [LC 239 — sliding window maximum](https://leetcode.com/problems/sliding-window-maximum/) — derive the invariant and code it cold.
- [Bank maximize customers](../04-practice/problems/day15-gap-fillers/09-bank-maximize-customers.java) — apply a related pattern to a different statement.

**Optional transfer:** [Merge overlapping screenshots](../04-practice/problems/day15-gap-fillers/03-merge-overlapping-screenshots.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Day 27 — Mixed retrieval: graphs and trees

**Study:** [P053 Tree traversal & level BFS](#patterns/P053) · [P055 Tree DP & rerooting](#patterns/P055) · [P063 Multi-source BFS](#patterns/P063) · [P064 Dijkstra & additive weighted paths](#patterns/P064) · [P069 Topological order & dependency propagation](#patterns/P069).

**Solve:**
- [LC 133 — clone graph](https://leetcode.com/problems/clone-graph/) — derive the invariant and code it cold.
- [Signal propagation time](../04-practice/problems/day13-topo-graph-variants/04-signal-propagation-time.java) — apply a related pattern to a different statement.

**Optional transfer:** [Determine reporting relationships](../04-practice/problems/day5-graph-shortestpath-unionfind/06-determine-reporting-relationships.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Day 28 — Mixed retrieval: design and DP

**Study:** [P016 LRU / indexed linked list](#patterns/P016) · [P047 Sliding rank aggregate](#patterns/P047) · [P077 Linear DP / take-skip](#patterns/P077) · [P078 LIS / ordered chain](#patterns/P078) · [P079 Knapsack / subset sum](#patterns/P079).

**Solve:**
- [LC 416 — partition equal subset sum](https://leetcode.com/problems/partition-equal-subset-sum/) — derive the invariant and code it cold.
- [Logger top k messages](../04-practice/problems/day12-design-II/07-logger-top-k-messages.java) — apply a related pattern to a different statement.

**Optional transfer:** [Kth largest element in stream](../04-practice/problems/day11-heaps-kway-sliding-window/08-kth-largest-element-in-stream.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Day 29 — Mock interview and repair

**Study:** [P036 Binary search on answer](#patterns/P036) · [P039 Sweep line & active count](#patterns/P039) · [P065 Minimax / modified path cost](#patterns/P065) · [P071 Dynamic connectivity with deletions](#patterns/P071).

**Solve:**
- [LC 33 — search in rotated sorted array](https://leetcode.com/problems/search-in-rotated-sorted-array/) — derive the invariant and code it cold.
- [Balanced cut nonoverlap squares](../04-practice/problems/day10-binary-search-geometry/04-balanced-cut-nonoverlap-squares.java) — apply a related pattern to a different statement.

**Optional transfer:** [Min travel time optional meeting point](../04-practice/problems/day13-topo-graph-variants/06-min-travel-time-optional-meeting-point.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Day 30 — Final readiness and transfer

**Study:** [P004 Variable sliding window](#patterns/P004) · [P044 Top K & bounded heap](#patterns/P044) · [P054 Ancestor paths / LCA](#patterns/P054) · [P069 Topological order & dependency propagation](#patterns/P069) · [P077 Linear DP / take-skip](#patterns/P077).

**Solve:**
- [LC 20 — valid parentheses](https://leetcode.com/problems/valid-parentheses/) — derive the invariant and code it cold.
- [Parity alternation range queries](../04-practice/problems/day12-design-II/09-parity-alternation-range-queries.java) — apply a related pattern to a different statement.

**Optional transfer:** [Find feature activation order](../04-practice/problems/day13-topo-graph-variants/03-find-feature-activation-order.java).

**Exit check:** Explain which cue distinguishes the patterns from their alternatives. State complexity, dry-run an example and test a boundary case.

## Readiness checkpoint

On two separate days, solve unfamiliar medium-level tasks within 45 minutes with a clear invariant, complexity and tested implementation. Identify recurring weaknesses and repair them.
