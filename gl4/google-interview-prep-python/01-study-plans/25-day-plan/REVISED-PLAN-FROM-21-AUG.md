# Revised Plan — Fri 21 Aug to Sat 5 Sep (16 days)

**This file is now authoritative for dates.** The individual day files still carry their
original `Day N (date)` headers from the 12 Aug schedule. Ignore those dates and use the
theme plus the file path given here. All problem detail, code, dry runs and edge cases stay
in the files linked below — nothing was rewritten.

## Why this shape

Days 1-5 (12-16 Aug) are assumed done: sliding window x2, prefix sums, two pointers,
monotonic stack. Mon 17 - Wed 19 Aug were missed, which is binary search on index,
binary search on the answer, and linked lists. Those three are folded back in below and
marked **CATCH-UP**.

The arithmetic is tight and worth stating plainly. Days 6-25 of the old plan hold
**119 anchor problems**. From 21 Aug to 5 Sep there are **16 days**. At the original
5-weekday / 8-weekend cadence that is about 100 slots, so roughly 19 problems would have
had to be dropped. Instead of dropping them, four days carry a **10-problem single-family
load** (binary search, trees, DP foundations, design+parsing). Those are the four families
where every problem reuses one template, so 10 of them is far less work than 10 mixed
problems. If that proves too heavy, use the cut list at the bottom rather than skipping days.

Binary search is first on purpose: LC 1631 (22 Aug) and LC 1235 (31 Aug) both need it.

Order also fixes a dependency the old plan had right and this one keeps: DP foundations
(28 Aug) comes before grid/string DP (29 Aug) and game/stock DP (30 Aug).

## At a glance

| Date | Problems | Theme | SIM | Evening add-on |
|---|---|---|---|---|
| Fri 21 Aug **(catch-up)** | 10 | Binary search, both flavours | LC 153 | — |
| Sat 22 Aug | 9 | Grid BFS and DFS | LC 417 | 329 (DFS + memo on a grid) |
| Sun 23 Aug | 9 | Topological sort, union-find, weighted graphs | LC 269 | 1192 (Tarjan bridges) |
| Mon 24 Aug **(catch-up)** | 5 | Linked lists | LC 25 | 239 (monotonic deque) + 155 (min stack) |
| Tue 25 Aug | 10 | Trees: traversal, BST, paths, serialization | LC 98 | 222 (count complete-tree nodes) |
| Wed 26 Aug | 5 | BFS over redefined states | LC 815 | 332 (Hierholzer Euler path) |
| Thu 27 Aug | 5 | Heaps and k-way merging | LC 215 | 264 (ugly numbers) |
| Fri 28 Aug | 10 | DP foundations: linear, sequence, knapsack | LC 518 | 403 (frog jump) |
| Sat 29 Aug | 9 | Grid and string DP | LC 72 | — |
| Sun 30 Aug | 9 | Interval, game and stock DP | LC 312 | 96 (Catalan / unique BSTs) |
| Mon 31 Aug | 5 | Intervals and sweep line | LC 253 | 2376 (digit DP) |
| Tue 1 Sep | 5 | Backtracking | LC 40 | — |
| Wed 2 Sep | 5 | Greedy | LC 134 | — |
| Thu 3 Sep | 5 | In-place arrays and matrix tricks | LC 41 | 149 (slope hashing) |
| Fri 4 Sep | 10 | Design, parsing and stack simulation | LC 394 | 307 (Fenwick) + 622/641 (ring buffer) |
| Sat 5 Sep | 8 | MOCK DAY - two timed pairs plus gap fillers | — | — |

## Daily protocol (unchanged)

| Slot | Time | What |
|---|---|---|
| Warm-up | 10 min | Re-derive yesterday's hardest problem from memory, no notes. Fail = it goes on the AGAIN pile. |
| Per problem | 5 min | Say the pattern, approach, structures, complexity and top-3 edge cases **before** typing. |
| | 20-30 min | Write it in Python, readable. |
| | 5 min | Edge sweep against `03-EDGE-CASE-MASTER.md`. |
| | 2 min | Log it in `PROGRESS.md`: recognition time, bugs caught, AGAIN / OK / FAST. |
| SIM | 45 min | The day's SIM problem as a full timed interview, out loud. |

On 10-problem days, do the SIM first while you are fresh, then the remaining nine.

**Checkpoints** (30 min clearing the AGAIN pile): Sun 23 Aug, Thu 27 Aug, Sun 30 Aug, Fri 4 Sep.

---

# The 16 days


## Day 1 · Fri 21 Aug · Binary search, both flavours  ·  **CATCH-UP**

**10 problems.** SIM: **LC 153**.

Detail lives in: `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day06.md`, `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day07.md`

- **LC 33 — Search in Rotated Sorted Array** · _Looking up a reading in a log that wrapped around_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day06.md`
- **LC 34 — Find First and Last Position of Element in Sorted Array** · _First and last order at one price_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day06.md`
- **LC 153 — Find Minimum in Rotated Sorted Array** · _Finding where the wrapped log starts_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day06.md`  ← **SIM**
- **LC 162 — Find Peak Element** · _Any hill top on a ridge of signal strengths_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day06.md`
- **LC 4 — Median of Two Sorted Arrays** · _Median pay across two sorted payrolls_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day06.md`
- **LC 875 — Koko Eating Bananas** · _Slowest machine speed that clears the backlog in time_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day07.md`
- **LC 1011 — Capacity To Ship Packages Within D Days** · _Smallest truck that ships every order on schedule_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day07.md`
- **LC 410 — Split Array Largest Sum** · _Fairest way to split a queue among cashiers_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day07.md`
- **LC 1482 — Minimum Number of Days to Make m Bouquets** · _Earliest day the florist can fill the order_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day07.md`
- **LC 1283 — Find the Smallest Divisor Given a Threshold** · _Smallest crate size that keeps the shipment count low_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day07.md`

## Day 2 · Sat 22 Aug · Grid BFS and DFS

**9 problems.** SIM: **LC 417**. Evening add-on (20-30 min): **LC 329 (DFS + memo on a grid)**.

Detail lives in: `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day11.md`

- **LC 200 — Number of Islands** · _Counting separate islands in a satellite scan_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day11.md`
- **LC 695 — Max Area of Island** · _Largest single landmass in the same scan_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day11.md`
- **LC 130 — Surrounded Regions** · _Marking the fenced-in plots on a map_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day11.md`
- **LC 417 — Pacific Atlantic Water Flow** · _Rain that reaches both coasts_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day11.md`  ← **SIM**
- **LC 994 — Rotting Oranges** · _Spoilage spreading through a crate of fruit_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day11.md`
- **LC 542 — 01 Matrix** · _Distance to the nearest service point_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day11.md`
- **LC 1091 — Shortest Path in Binary Matrix** · _Robot crossing a warehouse floor_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day11.md`
- **LC 934 — Shortest Bridge** · _Shortest causeway between two islands_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day11.md`
- **LC 1631 — Path With Minimum Effort** · _Hiking route with the gentlest hardest climb_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day11.md`

_Evening: LC 329 (DFS + memo on a grid) — see `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/06-EXTRA-PATTERNS-A.md`_

## Day 3 · Sun 23 Aug · Topological sort, union-find, weighted graphs

**9 problems.** SIM: **LC 269**. Evening add-on (20-30 min): **LC 1192 (Tarjan bridges)**.

Detail lives in: `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day12.md`

- **LC 207 — Course Schedule** · _Can every training module be completed_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day12.md`
- **LC 210 — Course Schedule II** · _Printing a build order for the modules_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day12.md`
- **LC 269 — Alien Dictionary** · _Recovering a letter order from a sorted word list_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day12.md`  ← **SIM**
- **LC 444 — Sequence Reconstruction** · _Was the delivery route the only possible one_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day12.md`
- **LC 721 — Accounts Merge** · _Merging duplicate customer profiles_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day12.md`
- **LC 1584 — Min Cost to Connect All Points** · _Cheapest cabling plan for a sensor network_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day12.md`
- **LC 743 — Network Delay Time** · _Time for a broadcast to reach every server_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day12.md`
- **LC 787 — Cheapest Flights Within K Stops** · _Cheapest ticket within a layover limit_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day12.md`
- **LC 1514 — Path with Maximum Probability** · _Most reliable route through a lossy network_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day12.md`

_Evening: LC 1192 (Tarjan bridges) — see `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/06-EXTRA-PATTERNS-A.md`_

## Day 4 · Mon 24 Aug · Linked lists  ·  **CATCH-UP**

**5 problems.** SIM: **LC 25**. Evening add-on (20-30 min): **LC 239 (monotonic deque) + 155 (min stack)**.

Detail lives in: `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day08.md`

- **LC 25 — Reverse Nodes in k-Group** · _Reverse each full batch on the packing line_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day08.md`  ← **SIM**
- **LC 138 — Copy List with Random Pointer** · _Duplicate a playlist that has shortcut links_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day08.md`
- **LC 142 — Linked List Cycle II** · _Find where a delivery route starts looping_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day08.md`
- **LC 143 — Reorder List** · _Pair the first customer with the last_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day08.md`
- **LC 2 — Add Two Numbers** · _Add two meter readings stored digit by digit_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day08.md`

_Evening: LC 239 (monotonic deque) + 155 (min stack) — see `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/06-EXTRA-PATTERNS-A.md`_

## Day 5 · Tue 25 Aug · Trees: traversal, BST, paths, serialization

**10 problems.** SIM: **LC 98**. Evening add-on (20-30 min): **LC 222 (count complete-tree nodes)**.

Detail lives in: `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day09.md`, `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day10.md`

- **LC 102 — Binary Tree Level Order Traversal** · _Reading an org chart one management layer at a time_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day09.md`
- **LC 98 — Validate Binary Search Tree** · _Auditing a price index after a migration_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day09.md`  ← **SIM**
- **LC 105 — Construct Binary Tree from Preorder and Inorder Traversal** · _Rebuilding a folder tree from two backup logs_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day09.md`
- **LC 236 — Lowest Common Ancestor of a Binary Tree** · _Finding the closest shared manager_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day09.md`
- **LC 230 — Kth Smallest Element in a BST** · _The k-th cheapest price in a sorted index_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day09.md`
- **LC 124 — Binary Tree Maximum Path Sum** · _The best-scoring walk through a trail network_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day10.md`
- **LC 297 — Serialize and Deserialize Binary Tree** · _Saving a tree to a file and loading it back_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day10.md`
- **LC 437 — Path Sum III** · _Counting downward routes that hit a target total_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day10.md`
- **LC 863 — All Nodes Distance K in Binary Tree** · _Who is exactly k hops away_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day10.md`
- **LC 987 — Vertical Order Traversal of a Binary Tree** · _Printing a tree in vertical columns_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week2/day10.md`

_Evening: LC 222 (count complete-tree nodes) — see `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/07-EXTRA-PATTERNS-B.md`_

## Day 6 · Wed 26 Aug · BFS over redefined states

**5 problems.** SIM: **LC 815**. Evening add-on (20-30 min): **LC 332 (Hierholzer Euler path)**.

Detail lives in: `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day13.md`

- **LC 127 — Word Ladder** · _Relabelling a product code one letter at a time_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day13.md`
- **LC 815 — Bus Routes** · _Fewest buses to reach the depot_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day13.md`  ← **SIM**
- **LC 1345 — Jump Game IV** · _Hopping between bins with matching labels_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day13.md`
- **LC 847 — Shortest Path Visiting All Nodes** · _Visiting every server room in the fewest moves_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day13.md`
- **LC 399 — Evaluate Division** · _Answering unit-conversion questions from known rates_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day13.md`

_Evening: LC 332 (Hierholzer Euler path) — see `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/06-EXTRA-PATTERNS-A.md`_

## Day 7 · Thu 27 Aug · Heaps and k-way merging

**5 problems.** SIM: **LC 215**. Evening add-on (20-30 min): **LC 264 (ugly numbers)**.

Detail lives in: `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day14.md`

- **LC 23 — Merge k Sorted Lists** · _Merging sorted log files from many servers_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day14.md`
- **LC 215 — Kth Largest Element in an Array** · _The k-th highest score in one pass_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day14.md`  ← **SIM**
- **LC 295 — Find Median from Data Stream** · _Median response time on a live stream_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day14.md`
- **LC 373 — Find K Pairs with Smallest Sums** · _Cheapest pairings of flights and hotels_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day14.md`
- **LC 621 — Task Scheduler** · _Scheduling machine jobs with a cooldown_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day14.md`

_Evening: LC 264 (ugly numbers) — see `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/07-EXTRA-PATTERNS-B.md`_

## Day 8 · Fri 28 Aug · DP foundations: linear, sequence, knapsack

**10 problems.** SIM: **LC 518**. Evening add-on (20-30 min): **LC 403 (frog jump)**.

Detail lives in: `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day16.md`, `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day17.md`

- **LC 53 — Maximum Subarray** · _Best stretch of business days_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day16.md`
- **LC 198 — House Robber** · _Lease the most valuable non-neighbouring sites_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day16.md`
- **LC 300 — Longest Increasing Subsequence** · _Longest rising streak that may skip readings_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day16.md`
- **LC 139 — Word Break** · _Split a run-together label into known words_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day16.md`
- **LC 91 — Decode Ways** · _Count the possible original messages_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day16.md`
- **LC 322 — Coin Change** · _Fewest coins that make an exact amount_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day17.md`
- **LC 518 — Coin Change II** · _Count the different coin bundles that make an amount_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day17.md`  ← **SIM**
- **LC 416 — Partition Equal Subset Sum** · _Split the load between two trucks_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day17.md`
- **LC 377 — Combination Sum IV** · _Count the ordered ways to climb to a total_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day17.md`
- **LC 983 — Minimum Cost For Tickets** · _Buy the cheapest set of transit passes_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day17.md`

_Evening: LC 403 (frog jump) — see `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/07-EXTRA-PATTERNS-B.md`_

## Day 9 · Sat 29 Aug · Grid and string DP

**9 problems.** SIM: **LC 72**.

Detail lives in: `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day18.md`

- **LC 62 — Unique Paths** · _Counting routes a warehouse robot can take_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day18.md`
- **LC 64 — Minimum Path Sum** · _Cheapest route through a grid of tolls_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day18.md`
- **LC 174 — Dungeon Game** · _Least health a courier needs to cross a hazard grid_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day18.md`
- **LC 221 — Maximal Square** · _Largest square of clear floor in a storage map_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day18.md`
- **LC 72 — Edit Distance** · _Fewest single-character fixes to correct a typed word_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day18.md`  ← **SIM**
- **LC 1143 — Longest Common Subsequence** · _Longest shared order of events in two logs_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day18.md`
- **LC 5 — Longest Palindromic Substring** · _Longest mirror-image stretch in a serial code_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day18.md`
- **LC 10 — Regular Expression Matching** · _Matching a filename against a simple pattern_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day18.md`
- **LC 97 — Interleaving String** · _Checking whether two streams were merged into one_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day18.md`

## Day 10 · Sun 30 Aug · Interval, game and stock DP

**9 problems.** SIM: **LC 312**. Evening add-on (20-30 min): **LC 96 (Catalan / unique BSTs)**.

Detail lives in: `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day19.md`

- **LC 312 — Burst Balloons** · _Popping balloons for the biggest score_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day19.md`  ← **SIM**
- **LC 1043 — Partition Array for Maximum Sum** · _Splitting a shift roster into blocks_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day19.md`
- **LC 131 — Palindrome Partitioning** · _Every way to cut a code into mirror pieces_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day19.md`
- **LC 122 — Best Time to Buy and Sell Stock II** · _Trading a stock with no limit on trades_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day19.md`
- **LC 309 — Best Time to Buy and Sell With Cooldown** · _Trading with a one-day rest after each sale_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day19.md`
- **LC 123 — Best Time to Buy and Sell Stock III** · _Trading with at most two round trips_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day19.md`
- **LC 877 — Stone Game** · _Two players taking crates from either end_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day19.md`
- **LC 790 — Domino and Tromino Tiling** · _Counting ways to tile a two-row strip_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day19.md`
- **LC 1463 — Cherry Pickup II** · _Two harvesters walking down a field together_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day19.md`

_Evening: LC 96 (Catalan / unique BSTs) — see `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/07-EXTRA-PATTERNS-B.md`_

## Day 11 · Mon 31 Aug · Intervals and sweep line

**5 problems.** SIM: **LC 253**. Evening add-on (20-30 min): **LC 2376 (digit DP)**.

Detail lives in: `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day15.md`

- **LC 56 — Merge Intervals** · _Merging overlapping maintenance windows_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day15.md`
- **LC 253 — Meeting Rooms II** · _How many rooms the day's schedule needs_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day15.md`  ← **SIM**
- **LC 435 — Non-overlapping Intervals** · _Dropping the fewest bookings to clear all clashes_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day15.md`
- **LC 1235 — Maximum Profit in Job Scheduling** · _Picking the most profitable set of jobs_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day15.md`
- **LC 759 — Employee Free Time** · _Finding a slot when the whole team is free_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week3/day15.md`

_Evening: LC 2376 (digit DP) — see `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/07-EXTRA-PATTERNS-B.md`_

## Day 12 · Tue 1 Sep · Backtracking

**5 problems.** SIM: **LC 40**.

Detail lives in: `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day20.md`

- **LC 90 — Subsets II** · _List every distinct discount bundle_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day20.md`
- **LC 47 — Permutations II** · _Every distinct playlist order_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day20.md`
- **LC 40 — Combination Sum II** · _Settle an invoice with each note used once_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day20.md`  ← **SIM**
- **LC 51 — N-Queens** · _Seat guards with no shared line of sight_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day20.md`
- **LC 79 — Word Search** · _Trace a code word across a letter grid_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day20.md`

## Day 13 · Wed 2 Sep · Greedy

**5 problems.** SIM: **LC 134**.

Detail lives in: `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day21.md`

- **LC 45 — Jump Game II** · _Fewest hops across a row of stepping stones_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day21.md`
- **LC 134 — Gas Station** · _Which depot can the van start from_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day21.md`  ← **SIM**
- **LC 135 — Candy** · _Bonuses along a row of ranked staff_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day21.md`
- **LC 763 — Partition Labels** · _Split a label so no letter spans two pieces_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day21.md`
- **LC 871 — Minimum Number of Refueling Stops** · _Fewest charging stops on a long drive_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day21.md`

## Day 14 · Thu 3 Sep · In-place arrays and matrix tricks

**5 problems.** SIM: **LC 41**. Evening add-on (20-30 min): **LC 149 (slope hashing)**.

Detail lives in: `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day22.md`

- **LC 41 — First Missing Positive** · _Smallest unused ticket number_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day22.md`  ← **SIM**
- **LC 31 — Next Permutation** · _Advance a dial to its next larger reading_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day22.md`
- **LC 48 — Rotate Image** · _Turn a scanned photo a quarter turn_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day22.md`
- **LC 73 — Set Matrix Zeroes** · _Blank out rows and columns of a sheet_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day22.md`
- **LC 238 — Product of Array Except Self** · _Every other stall's takings_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day22.md`

_Evening: LC 149 (slope hashing) — see `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/06-EXTRA-PATTERNS-A.md`_

## Day 15 · Fri 4 Sep · Design, parsing and stack simulation

**10 problems.** SIM: **LC 394**. Evening add-on (20-30 min): **LC 307 (Fenwick) + 622/641 (ring buffer)**.

Detail lives in: `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day23.md`, `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day24.md`

- **LC 146 — LRU Cache** · _Thumbnail cache that forgets the least recently viewed_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day23.md`
- **LC 460 — LFU Cache** · _Cache that keeps the popular objects_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day23.md`
- **LC 380 — Insert Delete GetRandom O(1)** · _Pick a random active experiment user_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day23.md`
- **LC 981 — Time Based Key-Value Store** · _Read the config value that was live at a time_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day23.md`
- **LC 642 — Design Search Autocomplete System** · _Search box that suggests your past queries_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day23.md`
- **LC 227 — Basic Calculator II** · _Evaluate a spreadsheet formula bar_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day24.md`
- **LC 394 — Decode String** · _Expand a compressed template string_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day24.md`  ← **SIM**
- **LC 636 — Exclusive Time of Functions** · _Profiler that charges CPU to the right function_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day24.md`
- **LC 8 — String to Integer (atoi)** · _Parse a numeric field from a messy export_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day24.md`
- **LC 68 — Text Justification** · _Lay out a justified newspaper column_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day24.md`

_Evening: LC 307 (Fenwick) + 622/641 (ring buffer) — see `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/06-EXTRA-PATTERNS-A.md`_

## Day 16 · Sat 5 Sep · MOCK DAY - two timed pairs plus gap fillers

**8 problems.**

Detail lives in: `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day25.md`

- **LC 843 — Guess the Word** · _Guess a password from match counts alone_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day25.md`
- **LC 407 — Trapping Rain Water II** · _How much rain a 3-D terrain holds_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day25.md`
- **LC 315 — Count of Smaller Numbers After Self** · _How many later readings undercut each one_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day25.md`
- **LC 214 — Shortest Palindrome** · _Cheapest prefix that makes a palindrome_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day25.md`
- **LC 528 — Random Pick with Weight** · _Serve an ad in proportion to its budget_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day25.md`
- **LC 421 — Maximum XOR of Two Numbers in an Array** · _Most dissimilar pair of device ids_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day25.md`
- **LC 975 — Odd Even Jump** · _Which starting steps escape the array_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day25.md`
- **LC 1044 — Longest Duplicate Substring** · _Longest repeated block in a log line_ · `/Users/goyalgit/personal-workspace/gl4/google-interview-prep-python/01-study-plans/25-day-plan/week4/day25.md`

---

## If you fall behind again: cut these first

These 20 are the lowest-value anchors, either a restatement of a problem you will already
have solved or genuinely rare. Dropping all 20 brings the plan back to roughly the original
5-weekday / 8-weekend load. Read each one's recognition section and skip the coding.

| LC | Title | Why it is safe to cut |
|---|---|---|
| 1283 | Find the Smallest Divisor Given a Threshold | same feasibility shape as 875 |
| 1482 | Minimum Number of Days to Make m Bouquets | same feasibility shape as 1011 |
| 143 | Reorder List | pure composite of 876 + 206 + merge, no new idea |
| 987 | Vertical Order Traversal of a Binary Tree | rare, fiddly ordering only |
| 444 | Sequence Reconstruction | rare; the queue-size-1 rule is one line off 210 |
| 1514 | Path with Maximum Probability | 743 with products instead of sums |
| 373 | Find K Pairs with Smallest Sums | frontier idea already covered by 23 |
| 759 | Employee Free Time | rare; k-list merge already in 56/253 |
| 983 | Minimum Cost For Tickets | third knapsack restatement |
| 97 | Interleaving String | rare, mechanical 2-D reachability |
| 790 | Domino and Tromino Tiling | rare recurrence-discovery drill |
| 1463 | Cherry Pickup II | rare 2-agent variant |
| 123 | Best Time to Buy and Sell Stock III | subsumed by the k-generalisation noted under 188 |
| 877 | Stone Game | parity trick, low transfer |
| 636 | Exclusive Time of Functions | rare accounting problem |
| 68 | Text Justification | tedious formatting, low signal |
| 460 | LFU Cache | rare next to 146 |
| 642 | Design Search Autocomplete System | heavy build, low frequency |
| 975 | Odd Even Jump | rare |
| 1044 | Longest Duplicate Substring | rare; rolling hash already noted in the coverage map |

Do **not** cut: 4, 25, 41, 42, 56, 72, 76, 84, 98, 105, 124, 146, 200, 207, 215, 227, 236,
253, 269, 300, 312, 322, 394, 417, 518, 560, 787, 875, 1143. Those carry a template the rest lean on.

