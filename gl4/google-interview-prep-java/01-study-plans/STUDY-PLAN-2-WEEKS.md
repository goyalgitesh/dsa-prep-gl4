# 14-day accelerated preparation

**Language:** Java 17. Budget 3–4 hours/day. A compressed review rather than a first introduction to every algorithm.

Independent study content, not an official Google question list or a guarantee of selection. Stick to one language. Mastery means explaining an invariant, implementing it without notes and adapting it to a new constraint.

## Daily workflow

- **15 min recall:** reconstruct one prior invariant and template from memory.
- **30–45 min learn:** read the core pattern guide, dry-run its example, and explain the invariant. Skim additional variations; do not force mastery of every advanced topic today.
- **90–120 min solve:** work on the named anchor and repository exercise before revealing their guides. Clarify constraints, state a brute-force baseline, justify the optimization, then code. Optional problem only if time permits.
- **20–30 min review:** run normal, boundary and adversarial cases; record the cause of any failure. Reattempt weak problems after 1, 3 and 7 days.

## Day 1 — Arrays and scan invariants / Prefix state and hash maps

**Study:** [P001 Prefix sums & split balance](#patterns/P001) · [P006 Two pointers & sorted merge](#patterns/P006) · [P007 Read/write pointer & partition](#patterns/P007) · [P011 Kadane & running extrema](#patterns/P011) · [P093 Run-length / contiguous run counting](#patterns/P093) · [P002 Prefix state + hash map](#patterns/P002) · [P012 Prefix remainder / parity / XOR](#patterns/P012) · [P015 Keyed best prefix state](#patterns/P015) · [P097 Prefix/suffix minima & monotone feasibility](#patterns/P097) · [P102 Noncontiguous prefix/suffix inversion](#patterns/P102).

**Solve:** [LC 303 — range sum query immutable](https://leetcode.com/problems/range-sum-query-immutable/), [Longest increasing contiguous subarray](../04-practice/problems/day1-arrays-prefix-sums/08-longest-increasing-contiguous-subarray.java), [Count subarrays target sum](../04-practice/problems/day2-subarrays-hashing-topk/01-count-subarrays-target-sum.java).

**Checkpoint:** Re-solve one previous failure without notes. On the final two days, do a 45-minute unseen mock.

## Day 2 — Sliding windows / Hashing and counting

**Study:** [P003 Fixed sliding window](#patterns/P003) · [P004 Variable sliding window](#patterns/P004) · [P005 Exactly K via at-most](#patterns/P005) · [P034 Monotonic deque](#patterns/P034) · [P013 Hash membership, frequencies & signatures](#patterns/P013) · [P014 Complement lookup & pair counting](#patterns/P014) · [P094 Frequency + greedy multiset consumption](#patterns/P094) · [P100 String ordering / canonicalization](#patterns/P100).

**Solve:** [LC 3 — longest substring without repeating characters](https://leetcode.com/problems/longest-substring-without-repeating-characters/), [Shortest subarray k distinct](../04-practice/problems/day11-heaps-kway-sliding-window/03-shortest-subarray-k-distinct.java), [Reconstruct array from doubled shuffle](../04-practice/problems/day11-heaps-kway-sliding-window/07-reconstruct-array-from-doubled-shuffle.java).

**Checkpoint:** Re-solve one previous failure without notes. On the final two days, do a 45-minute unseen mock.

## Day 3 — Matrices and range updates / String matching

**Study:** [P008 Difference array & range addition](#patterns/P008) · [P009 Matrix traversal & in-place encoding](#patterns/P009) · [P010 2D prefix sums](#patterns/P010) · [P092 Reverse range painting](#patterns/P092) · [P023 KMP & prefix-function matching](#patterns/P023) · [P024 Z algorithm](#patterns/P024) · [P025 Rolling hash](#patterns/P025) · [P108 Streaming pattern matching](#patterns/P108).

**Solve:** [LC 304 — range sum query 2d immutable](https://leetcode.com/problems/range-sum-query-2d-immutable/), [Apply range overwrite queries](../04-practice/problems/day1-arrays-prefix-sums/07-apply-range-overwrite-queries.java), [Merge overlapping screenshots](../04-practice/problems/day15-gap-fillers/03-merge-overlapping-screenshots.java).

**Checkpoint:** Re-solve one previous failure without notes. On the final two days, do a 45-minute unseen mock.

## Day 4 — String parsing and matching / Linked lists and references

**Study:** [P026 Parsing & string simulation](#patterns/P026) · [P027 Wildcard matching](#patterns/P027) · [P028 Palindrome / center expansion](#patterns/P028) · [P029 Linked list rewiring](#patterns/P029) · [P030 Fast/slow pointers & cycle](#patterns/P030).

**Solve:** [LC 394 — decode string](https://leetcode.com/problems/decode-string/), [Decompress nested repeats](../04-practice/problems/day7-strings-backtracking-mixed/01-decompress-nested-repeats.java), [Linked list odd or even length](../04-practice/problems/day8-trees-linkedlists/02-linked-list-odd-or-even-length.java).

**Checkpoint:** Re-solve one previous failure without notes. On the final two days, do a 45-minute unseen mock.

## Day 5 — Stacks and boundaries / Binary search and monotone answers

**Study:** [P031 Stack & nesting / collision](#patterns/P031) · [P032 Monotonic stack](#patterns/P032) · [P033 Histogram & contribution counting](#patterns/P033) · [P101 Greedy monotone stack with budget](#patterns/P101) · [P035 Binary search on sorted order](#patterns/P035) · [P036 Binary search on answer](#patterns/P036) · [P037 Partition / rotated / peak search](#patterns/P037).

**Solve:** [LC 739 — daily temperatures](https://leetcode.com/problems/daily-temperatures/), [Largest single color rectangle](../04-practice/problems/day15-gap-fillers/04-largest-single-color-rectangle.java), [Min threshold enabling grid path](../04-practice/problems/day10-binary-search-geometry/01-min-threshold-enabling-grid-path.java).

**Checkpoint:** Re-solve one previous failure without notes. On the final two days, do a 45-minute unseen mock.

## Day 6 — Intervals and greedy scheduling / Resource scheduling and geometry

**Study:** [P038 Merge intervals & interval union](#patterns/P038) · [P039 Sweep line & active count](#patterns/P039) · [P040 Greedy earliest finish / coverage](#patterns/P040) · [P043 Greedy scan / exchange](#patterns/P043) · [P095 Weighted interval scheduling](#patterns/P095) · [P041 Resource assignment with heaps](#patterns/P041) · [P042 Geometry sweep / area partition](#patterns/P042).

**Solve:** [LC 56 — merge intervals](https://leetcode.com/problems/merge-intervals/), [Min rooms needed](../04-practice/problems/day3-intervals-sweep-line/01-min-rooms-needed.java), [Assign meetings to rooms with delays](../04-practice/problems/day3-intervals-sweep-line/08-assign-meetings-to-rooms-with-delays.java).

**Checkpoint:** Re-solve one previous failure without notes. On the final two days, do a 45-minute unseen mock.

## Day 7 — Heaps and best-first search / Sliding rank and indexed design

**Study:** [P044 Top K & bounded heap](#patterns/P044) · [P045 K-way merge / best-first frontier](#patterns/P045) · [P046 Two heaps / balanced halves](#patterns/P046) · [P048 Quickselect / bucket ranking](#patterns/P048) · [P099 Compressed sorted runs & rank merge](#patterns/P099) · [P047 Sliding rank aggregate](#patterns/P047) · [P021 Rolling time window / counter](#patterns/P021) · [P022 Ordered indexes & multi-index design](#patterns/P022).

**Solve:** [LC 215 — kth largest element in an array](https://leetcode.com/problems/kth-largest-element-in-an-array/), [K pairs smallest sums](../04-practice/problems/day11-heaps-kway-sliding-window/04-k-pairs-smallest-sums.java), [Sliding window average excluding top k](../04-practice/problems/day11-heaps-kway-sliding-window/05-sliding-window-average-excluding-top-k.java).

**Checkpoint:** Re-solve one previous failure without notes. On the final two days, do a 45-minute unseen mock.

## Day 8 — Backtracking and generation / Trees and ancestors

**Study:** [P049 Backtracking subsets / permutations](#patterns/P049) · [P050 Path-local DFS / word search](#patterns/P050) · [P105 Combinatorial generation / pruning](#patterns/P105) · [P053 Tree traversal & level BFS](#patterns/P053) · [P054 Ancestor paths / LCA](#patterns/P054) · [P060 Binary lifting / tree queries](#patterns/P060) · [P107 Tree/graph validation](#patterns/P107).

**Solve:** [LC 79 — word search](https://leetcode.com/problems/word-search/), [Generate all subsets with duplicates](../04-practice/problems/day14-interactive-game-math-misc/08-generate-all-subsets-with-duplicates.java), [Right side view binary tree](../04-practice/problems/day8-trees-linkedlists/05-right-side-view-binary-tree.java).

**Checkpoint:** Re-solve one previous failure without notes. On the final two days, do a 45-minute unseen mock.

## Day 9 — Tree DP and tries / Range queries and ordering

**Study:** [P055 Tree DP & rerooting](#patterns/P055) · [P056 Trie & prefix ranking](#patterns/P056) · [P057 Segment tree & lazy updates](#patterns/P057) · [P058 Fenwick tree / order statistics](#patterns/P058) · [P059 Balanced ordered set / multiset](#patterns/P059) · [P098 Matrix histogram reduction](#patterns/P098).

**Solve:** [LC 208 — implement trie prefix tree](https://leetcode.com/problems/implement-trie-prefix-tree/), [Distance sum from every tree node](../04-practice/problems/day8-trees-linkedlists/04-distance-sum-from-every-tree-node.java), [Count smaller elements to right](../04-practice/problems/day9-dynamic-programming/04-count-smaller-elements-to-right.java).

**Checkpoint:** Re-solve one previous failure without notes. On the final two days, do a 45-minute unseen mock.

## Day 10 — Graph traversal / Weighted and state paths

**Study:** [P061 BFS shortest hops](#patterns/P061) · [P062 DFS / flood fill / components](#patterns/P062) · [P063 Multi-source BFS](#patterns/P063) · [P076 Graph clone & identity map](#patterns/P076) · [P103 Streaming grid connectivity](#patterns/P103) · [P110 Graph edge filters & induced subgraphs](#patterns/P110) · [P064 Dijkstra & additive weighted paths](#patterns/P064) · [P065 Minimax / modified path cost](#patterns/P065) · [P066 Bellman-Ford / bounded edges](#patterns/P066) · [P067 0-1 BFS](#patterns/P067) · [P068 Floyd-Warshall](#patterns/P068) · [P075 Expanded-state search](#patterns/P075) · [P096 Constrained shortest path via decomposition](#patterns/P096).

**Solve:** [LC 200 — number of islands](https://leetcode.com/problems/number-of-islands/), [Distance to nearest taxi grid](../04-practice/problems/day4-graph-bfs-dfs/08-distance-to-nearest-taxi-grid.java), [Minimize max height grid path](../04-practice/problems/day10-binary-search-geometry/02-minimize-max-height-grid-path.java).

**Checkpoint:** Re-solve one previous failure without notes. On the final two days, do a 45-minute unseen mock.

## Day 11 — Dependencies and connectivity / Linear DP and LIS

**Study:** [P069 Topological order & dependency propagation](#patterns/P069) · [P070 Union-find / incremental connectivity](#patterns/P070) · [P071 Dynamic connectivity with deletions](#patterns/P071) · [P072 Minimum spanning tree](#patterns/P072) · [P073 Bipartite coloring & matching](#patterns/P073) · [P074 Low-link / SCC / bridges](#patterns/P074) · [P077 Linear DP / take-skip](#patterns/P077) · [P078 LIS / ordered chain](#patterns/P078) · [P086 Memoization & ordered jump DP](#patterns/P086) · [P106 DP optimization / range transitions](#patterns/P106).

**Solve:** [LC 210 — course schedule ii](https://leetcode.com/problems/course-schedule-ii/), [Find all recipes producible](../04-practice/problems/day13-topo-graph-variants/01-find-all-recipes-producible.java), [Lis adjacent diff at most k](../04-practice/problems/day15-gap-fillers/02-lis-adjacent-diff-at-most-k.java).

**Checkpoint:** Re-solve one previous failure without notes. On the final two days, do a 45-minute unseen mock.

## Day 12 — Knapsack, grid and sequence DP / Advanced DP and game states

**Study:** [P079 Knapsack / subset sum](#patterns/P079) · [P080 Grid DP](#patterns/P080) · [P081 Two-sequence DP](#patterns/P081) · [P082 Interval / partition DP](#patterns/P082) · [P083 Bitmask DP](#patterns/P083) · [P084 State machine DP](#patterns/P084) · [P085 Digit DP](#patterns/P085) · [P052 Game search / minimax](#patterns/P052).

**Solve:** [LC 322 — coin change](https://leetcode.com/problems/coin-change/), [Optimize 01 to bounded knapsack](../04-practice/problems/day9-dynamic-programming/03-optimize-01-to-bounded-knapsack.java), [Determine winner stack merging game](../04-practice/problems/day14-interactive-game-math-misc/03-determine-winner-stack-merging-game.java).

**Checkpoint:** Re-solve one previous failure without notes. On the final two days, do a 45-minute unseen mock.

## Day 13 — Design, maths and randomness / Mixed retrieval: arrays and strings

**Study:** [P016 LRU / indexed linked list](#patterns/P016) · [P017 Versioned store & ordered lookup](#patterns/P017) · [P018 Event queues & state simulation](#patterns/P018) · [P019 Undo/redo & change logs](#patterns/P019) · [P020 Sparse representation & iterator design](#patterns/P020) · [P087 Bit operations & XOR identities](#patterns/P087) · [P088 Number theory & modular arithmetic](#patterns/P088) · [P089 Reservoir sampling & random design](#patterns/P089) · [P090 Combinatorics & inclusion-exclusion](#patterns/P090) · [P091 Sorting / divide and conquer](#patterns/P091) · [P104 Weighted random selection](#patterns/P104) · [P109 Randomized order & bounded exclusion](#patterns/P109) · [P051 Interactive candidate elimination](#patterns/P051) · [P001 Prefix sums & split balance](#patterns/P001) · [P002 Prefix state + hash map](#patterns/P002) · [P004 Variable sliding window](#patterns/P004) · [P023 KMP & prefix-function matching](#patterns/P023) · [P032 Monotonic stack](#patterns/P032).

**Solve:** [LC 146 — lru cache](https://leetcode.com/problems/lru-cache/), [Batched undo redo document properties](../04-practice/problems/day12-design-II/03-batched-undo-redo-document-properties.java), [Bank maximize customers](../04-practice/problems/day15-gap-fillers/09-bank-maximize-customers.java).

**Checkpoint:** Re-solve one previous failure without notes. On the final two days, do a 45-minute unseen mock.

## Day 14 — Mixed retrieval: graphs and trees / Mixed retrieval: design and DP

**Study:** [P053 Tree traversal & level BFS](#patterns/P053) · [P055 Tree DP & rerooting](#patterns/P055) · [P063 Multi-source BFS](#patterns/P063) · [P064 Dijkstra & additive weighted paths](#patterns/P064) · [P069 Topological order & dependency propagation](#patterns/P069) · [P016 LRU / indexed linked list](#patterns/P016) · [P047 Sliding rank aggregate](#patterns/P047) · [P077 Linear DP / take-skip](#patterns/P077) · [P078 LIS / ordered chain](#patterns/P078) · [P079 Knapsack / subset sum](#patterns/P079).

**Solve:** [LC 133 — clone graph](https://leetcode.com/problems/clone-graph/), [Signal propagation time](../04-practice/problems/day13-topo-graph-variants/04-signal-propagation-time.java), [Logger top k messages](../04-practice/problems/day12-design-II/07-logger-top-k-messages.java).

**Checkpoint:** Re-solve one previous failure without notes. On the final two days, do a 45-minute unseen mock.

