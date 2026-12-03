# Google L4 — 7-Day Intensive Prep (Max ROI)

**98 problems** across **7 days** (~14 problems/day). Merged from the original
14-day plan + 5 new high-ROI additions (Minimum Window Substring, Kth Largest
Stream, Trie/Autocomplete, Count Smaller to Right, Clone Graph).

> **NEW: `day15-gap-fillers/` (14 problems)** + **`EXPERIENCE-ANALYSIS.md`** —
> mined from real Google write-ups in `leetcodeExperience.txt`. These cover the
> ~14 patterns this plan was thin on (segment tree, ordered-set-over-stream,
> Z-algorithm, reservoir sampling, maximal-rectangle, odd-even jump, etc.).
> Start there for the final 5–6 day push. Read `EXPERIENCE-ANALYSIS.md` first.

Each `.java` contains **only** the problem: full statement, input/output spec,
all worked examples, constraints, and one **spoiler-free NOTE** that points at
the trap/edge-case without revealing the approach. You design the interface and
solve it. **No hints, no solutions** in any file.

---

## Strategy for 7 days

- **Morning (4 problems, ~2h):** Timed practice. 25min Medium, 35min Hard.
- **Afternoon (4 problems, ~2h):** Timed practice. Review any you couldn't finish.
- **Evening (5-6 problems, ~1.5h):** Quick pass — write approach + complexity only, code only if shaky.
- **Before bed:** Review the day's patterns — write one sentence per problem: "pattern → trick."

> If you solve a problem in < 10 min, skip coding and just verify your approach mentally. Focus time on problems that stretch you.

---

## How to use

1. **Before coding**, write 2-3 lines at the top of the file: (a) which pattern
   you think it is, (b) brute force + its complexity, (c) target complexity.
2. **Design the interface yourself** — files only give `main()`. Picking
   signatures / class shape / IO representation is part of the L4 bar.
3. **Write your own tests** beyond the given examples — hit the edge cases in
   the constraints (empty input, n=0, duplicates, negatives, ties, overflow).
4. **Time-box:** ~25 min Medium, ~35-40 min Hard. Blow past it → stop, note
   where you got stuck; that names the pattern to drill.
5. **Build & run:** `./run.sh day8-trees-linkedlists/04-distance-sum-from-every-tree-node.java`

---

## The 7-Day Plan

### Day 1 — Arrays, Prefix Sums, Hashing & Sliding Window  *(14 problems)*
*Merge of original Days 1 + 2. Covers: prefix/suffix sums, running balance, in-place, hashmap counting, frequency, sliding window.*

| # | File (in folder) | Problem | Diff |
|---|---|---|---|
| 1 | day1/01 | Largest Subset Sharing a Common Digit | Easy |
| 2 | day1/02 | Split a Gold Chain Fairly (Part 1) | Medium |
| 3 | day1/03 | Split a Gold Chain — All Valid Pairs (Part 2) | Medium |
| 4 | day1/04 | Max-Sum Subarray with Equal Endpoints (Part 3) | Medium |
| 5 | day1/05 | Max-Sum Subarray with Equal Endpoints, O(1) space (Part 4) | Hard |
| 6 | day1/06 | Check Pivot After Removing One Element | Hard |
| 7 | day1/07 | Apply Range Overwrite Queries | Hard |
| 8 | day1/08 | Find Longest Increasing Contiguous Subarray | Medium |
| 9 | day2/01 | Count Contiguous Segments with a Target Sum | Medium |
| 10 | day2/02 | Online Target-Sum Subarray Counting for a Stream | Medium |
| 11 | day2/03 | Find Top-K Distinct Elements | Medium |
| 12 | day2/05 | Find Top/Bottom-K Words in List or Stream | Medium |
| 13 | day2/06 | Build a Validation String from Checksums | Easy |
| 14 | **day2/07** | **Minimum Window Substring** ⭐ NEW | **Hard** |

### Day 2 — Intervals, Sweep Line & Simulation  *(14 problems)*
*Merge of original Day 3 + simulation problems from Day 6. Covers: sort by endpoint, min-heap, +1/-1 sweep, priority queue scheduling.*

| # | File | Problem | Diff |
|---|---|---|---|
| 1 | day3/01 | Compute Minimum Number of Rooms Needed | Medium |
| 2 | day3/02 | Minimum Cars for Rental Requests | Medium |
| 3 | day3/03 | Assign Rental Requests to Specific Cars | Medium |
| 4 | day3/04 | Minimum Servers for Cyclic Tasks | Medium |
| 5 | day3/05 | Min Boards to Cover Roof Holes (König/matching) | Hard |
| 6 | day3/06 | Min Deletions to Avoid Overlap in First K | Medium |
| 7 | day3/07 | Simulate Room Assignments for Scheduled Meetings | Medium |
| 8 | day3/08 | Assign Meetings to Rooms with Delays | Medium |
| 9 | day3/09 | Compute Servers Needed for Daily Recurring Jobs | Medium |
| 10 | day6/01 | Implement an LRU Cache | Hard |
| 11 | day6/02 | Detect & Remove Matched Words in a Char Stream | Medium/Hard |
| 12 | day6/03 | Compute Turnstile Crossing Times | Medium/Hard |
| 13 | day2/04 | Build a Next-Word Frequency Predictor | Easy |
| 14 | day12/06 | Design a Rolling Hit Counter API | Medium |

### Day 3 — Graphs: BFS, DFS & Grid Traversal  *(14 problems)*
*Merge of original Days 4 + 5. Covers: BFS layers, DFS+backtrack, components, Dijkstra, Union-Find, multi-source BFS.*

| # | File | Problem | Diff |
|---|---|---|---|
| 1 | day4/01 | Simulate In-Place Cellular State Updates (Game of Life) | Medium |
| 2 | day4/02 | Shortest Relationship Path Using BFS | Medium |
| 3 | day4/03 | Determine Whether a Word Exists in a Graph (DFS) | Medium |
| 4 | day4/04 | Recommend Top-K Movies from Similarity Graph | Medium |
| 5 | day4/06 | Count Independent Building Communities in Grid | Medium |
| 6 | day4/07 | Count Communities in Huge Grid Streamed Row by Row | Hard |
| 7 | day4/08 | Compute Distance to Nearest Taxi in Grid (multi-source BFS) | Medium |
| 8 | **day4/09** | **Clone Graph** ⭐ NEW | **Medium** |
| 9 | day5/01 | Reachability in a Weighted Graph | Easy |
| 10 | day5/02 | Shortest Distance Source→Target | Medium |
| 11 | day5/03 | Shortest Path Through a Required Node | Medium |
| 12 | day5/04 | Find Earliest Fully Connected Time (DSU) | Hard |
| 13 | day5/05 | Find Maximum Envelope Nesting (sort + LIS) | Hard |
| 14 | day5/06 | Determine Reporting Relationships | Medium |

### Day 4 — Trees, Linked Lists & DP  *(13 problems)*
*Merge of original Days 8 + 9. Covers: tree traversal, rerooting, ancestry, DP (1-D, knapsack), BIT/merge sort.*

| # | File | Problem | Diff |
|---|---|---|---|
| 1 | day8/01 | Find Cheapest Common Ancestor in a Tree | Medium |
| 2 | day8/02 | Singly Linked List: Odd or Even Length | Easy |
| 3 | day8/03 | Validate Parent Array Forms a Tree | Medium |
| 4 | day8/04 | Compute Distance-Sum from Every Tree Node (rerooting) | Hard |
| 5 | day8/05 | Find Right-Side View of Binary Tree | Medium |
| 6 | day8/06 | Determine Whether Two Nodes Are Related | Medium |
| 7 | day9/01 | Maximize Coins Collected by Tokens Jumping +3 | Medium |
| 8 | day9/02 | Maximize Sum Without Choosing Adjacent Elements | Medium |
| 9 | day9/03 | Optimize 0/1 to Bounded Knapsack DP | Medium |
| 10 | **day9/04** | **Count Smaller Elements to the Right** ⭐ NEW | **Hard** |
| 11 | day4/05 | Find Shortest Queue with Few Calls (restricted API) | Medium |
| 12 | day13/05 | Compute Decayed Power Levels in a Graph | Medium |
| 13 | day13/06 | Minimize Travel Time with Optional Meeting Point | Medium |

### Day 5 — Binary Search, Geometry & Heaps  *(15 problems)*
*Merge of original Days 10 + 11. Covers: parametric search, area/partition, top-k, k-smallest, sliding window, k-way merge.*

| # | File | Problem | Diff |
|---|---|---|---|
| 1 | day10/01 | Find Minimum Threshold Enabling Grid Path | Medium |
| 2 | day10/02 | Minimize Maximum Height Along a Grid Path | Medium |
| 3 | day10/03 | Find Where to Cut Cake into Equal Areas | Medium |
| 4 | day10/04 | Balanced Horizontal Cut — Non-Overlapping Squares | Medium |
| 5 | day10/05 | Balanced Horizontal Cut — Overlapping (Union Area) | Hard |
| 6 | day10/06 | Balanced Horizontal Cut — Non-Overlapping Rectangles | Medium |
| 7 | day10/07 | Smallest Valid 3x3 Block in a Matrix | Easy |
| 8 | day11/01 | Top-K Points by Frequency with Distance Tie-Break | Medium |
| 9 | day11/02 | Return Top-K Subset Sums in Descending Order | Hard |
| 10 | day11/03 | Find Shortest Subarray With At Least K Distinct | Medium |
| 11 | day11/04 | Find K Pairs with Smallest Sums | Easy/Medium |
| 12 | day11/05 | Compute Sliding-Window Average Excluding Top K | Medium |
| 13 | day11/06 | Find Median of Merged RLE Arrays | Hard |
| 14 | day11/07 | Reconstruct Original Array from Doubled Shuffle | Medium |
| 15 | **day11/08** | **Kth Largest Element in a Stream** ⭐ NEW | **Easy/Medium** |

### Day 6 — Design, Topo Sort & Advanced Graphs  *(16 problems)*
*Merge of original Days 12 + 13. Covers: versioned stores, iterators, range queries, dependency resolution, Kahn's, weighted BFS/Dijkstra.*

| # | File | Problem | Diff |
|---|---|---|---|
| 1 | day12/01 | Time-Based Key-Value Store with Closest Timestamp | Medium |
| 2 | day12/02 | Waitlist APIs — join / delete / earliest match | Hard |
| 3 | day12/03 | Batched Undo/Redo for Document Properties | Medium |
| 4 | day12/04 | Compact a Batch into Memory-Efficient Change Records | Medium |
| 5 | day12/05 | Design Compressed Vector and Compute Dot Product | Medium |
| 6 | day12/07 | Design a Logger that Returns Top-K Messages | Medium |
| 7 | day12/08 | Implement Iterator Merging Lists with Filtering | Medium |
| 8 | day12/09 | Answer Parity-Alternation Range Queries | Medium |
| 9 | **day12/10** | **Autocomplete Trie with Top-K** ⭐ NEW | **Hard** |
| 10 | day13/01 | Find All Recipes That Can Be Produced | Medium |
| 11 | day13/02 | Can Inventory Produce the Target Recipe? | Medium |
| 12 | day13/03 | Find Feature Activation Order | Medium |
| 13 | day13/04 | Signal Propagation Time in a Directed Weighted Graph | Medium |
| 14 | day13/07 | Compute Shortest Paths with Blocked Nodes | Medium |

### Day 7 — Strings, Backtracking, Interactive & Game Theory  *(14 problems)*
*Merge of original Days 7 + 14. Covers: stack parsing, subset enumeration, query-budget interactive, game theory, math.*

| # | File | Problem | Diff |
|---|---|---|---|
| 1 | day7/01 | Decompress Encoded String with Nested Repeats | Medium |
| 2 | day7/02 | Every Subsequence (len≥3) Is a Dictionary Word | Medium |
| 3 | day7/03 | Every Subsequence (len≥3) Rearranges to a Dict Word | Medium |
| 4 | day7/04 | Determine Which Requested Features Can Be Enabled | Medium |
| 5 | day7/05 | Text Wrapping — Count Rendered Lines | Medium |
| 6 | day7/06 | Implement String Formatting and Request Tracking | Medium |
| 7 | day14/01 | Find Secret Word with Match-Count Feedback | Hard |
| 8 | day14/02 | Find Conflicting Pair Using Black-Box run() | Hard |
| 9 | day14/03 | Determine Winner in Stack-Merging Game | Hard |
| 10 | day14/04 | Find Best-Matching Binary Pattern with Wildcards | Hard |
| 11 | day14/05 | Find Numbers with Exactly Two Sum-of-Squares Forms | Hard |
| 12 | day14/06 | Solve Order-Statistics and XOR-Triplet Problems | Hard |
| 13 | day14/07 | Find Fair Split of a Two-Color Necklace | Medium |
| 14 | day14/08 | Generate All Subsets (Handle Duplicates) | Medium |

---

## New Problems Added (⭐ High ROI for Google L4)

| Problem | Why it's highest ROI |
|---|---|
| **Minimum Window Substring** | #1 sliding window question at Google. Tests two-pointer + hashmap mastery. |
| **Kth Largest in Stream** | Classic heap design question. Tests online/streaming data structure intuition. |
| **Autocomplete Trie + Top-K** | Combines Trie + Heap — the #1 design-coding hybrid at Google. |
| **Count Smaller Elements to Right** | Tests BIT/Fenwick tree or merge sort — advanced pattern Google loves. |
| **Clone Graph** | BFS/DFS fundamentals + hashmap for cycle handling. Appears in 30%+ of Google graph rounds. |

---

## Pattern cheat-map (trigger → tool)

| If the problem says… | Reach for… |
|---|---|
| "subarray sum equals k", "count contiguous" | prefix sum + hashmap of prefixes |
| "shortest/minimum window containing all chars" | sliding window + frequency map |
| "remove one / cut once", "balance left vs right" | prefix + suffix sums, scan the split |
| "minimum rooms / servers / cars", overlaps | sort endpoints, +1/−1 sweep, or min-heap |
| "k most/least frequent", "top-k", "k smallest pairs" | hashmap + heap (or bucket / k-way merge) |
| "kth largest in stream / online" | min-heap of size k |
| "autocomplete / prefix search" | Trie + DFS/heap at query time |
| "count inversions / smaller to right" | merge sort counting or BIT + coordinate compression |
| "shortest hops / unweighted distance" | BFS by layers |
| "shortest distance, weights ≥ 0" | Dijkstra (binary heap) |
| "must pass through node mid" | split source→mid + mid→target |
| "nearest X in grid from many sources" | multi-source BFS |
| "clone / deep copy a graph" | BFS/DFS + hashmap (old→new) |
| "earliest time graph connects", merge-only | Union-Find, process events in order |
| "fits inside, strictly smaller 2D", longest chain | sort cleverly + LIS (patience) |
| "dependencies / build order / prerequisites" | topological sort (Kahn or DFS) |
| "O(1) get/put", "most recently used" | hashmap + doubly linked list |
| "value at time t", "closest timestamp" | sorted array per key + binary search |
| "stream / online / after each arrival" | maintain incremental state, never recompute |
| "min/max feasible value", monotonic check | binary search on the answer |
| "split area / load into equal halves" | binary search + area/prefix accounting |
| "nested groups (...)/k[...]" | stack or recursion |
| "len(s) ≤ ~18/20", "every subset/subsequence" | bitmask / backtracking enumeration |
| "in place, O(1) extra space" on a grid | encode 2 states per cell (bit tricks) |
| "cover all rows/cols", bipartite cover | König: min vertex cover = max matching |
| "tree, answer for every node" | rerooting DP (two DFS passes) |
| "guess with feedback / black-box calls" | interactive: prune candidates per response |
| "RLE / runs / compressed" | operate on runs, not expanded elements |
| "sum of distances / decay over graph" | DFS aggregate up + push down |

---

## Priority guide (if short on time)

If you can't do all 98, prioritize these **30 must-do** problems (covers every
critical pattern Google tests):

1. day1/06 — Check Pivot (prefix/suffix)
2. **day2/07 — Minimum Window Substring** (sliding window)
3. day2/01 — Count Subarrays Target Sum (prefix+hashmap)
4. day3/01 — Min Rooms (sweep line)
5. day3/05 — Min Boards (bipartite matching)
6. day6/01 — LRU Cache (O(1) design)
7. day6/03 — Turnstile (simulation)
8. day4/01 — Game of Life (in-place grid)
9. day4/08 — Distance to Nearest Taxi (multi-source BFS)
10. **day4/09 — Clone Graph** (BFS+hashmap)
11. day5/02 — Shortest Distance (Dijkstra)
12. day5/03 — Shortest Path Through Required Node
13. day5/04 — Earliest Connected Time (Union-Find)
14. day5/05 — Max Envelope Nesting (sort+LIS)
15. day8/04 — Distance-Sum Every Node (rerooting DP)
16. day8/01 — LCA (tree fundamentals)
17. day9/02 — Max Sum No Adjacent (1-D DP)
18. day9/03 — Knapsack (DP)
19. **day9/04 — Count Smaller to Right** (BIT/merge sort)
20. day10/02 — Minimax Grid Path (binary search on answer)
21. day11/02 — Top-K Subset Sums (heap)
22. day11/03 — Shortest Subarray K Distinct (sliding window variant)
23. **day11/08 — Kth Largest Stream** (stream design)
24. day12/01 — Time-Based KV Store (binary search)
25. day12/02 — Waitlist APIs (multi-index design)
26. **day12/10 — Autocomplete Trie** (Trie+heap)
27. day13/01 — Find All Recipes (topo sort)
28. day13/04 — Signal Propagation (Dijkstra variant)
29. day14/01 — Find Secret Word (interactive)
30. day7/01 — Decompress Nested (stack parsing)

---

## Build & Run

```bash
./run.sh day8-trees-linkedlists/04-distance-sum-from-every-tree-node.java
```

macOS note: make sure `java -version` reports JDK 17 or newer (e.g. `brew install openjdk@17`).
`run.sh` runs the JDK on your PATH (single-file source launch, `java File.java`). Manual:
```bash
java File.java
```
