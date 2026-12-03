# 05 — Coverage Map: the 141 list-ids the 25-day plan never names

## How to use this

1. These rows are **recognition-only**. They are not extra practice slots — the plan is already full.
2. Work a family block at a time (5 min per block, verbal): read `Title`, then say aloud **pattern → approach → complexity**, nothing else.
3. Then read the `Delta` column. If your spoken answer matches it, that id is done forever. If it doesn't, the anchor problem is the one you re-derive tomorrow morning — not this id.
4. `Taught anchor` = the problem in the plan whose template already solves this one. `D<n>` is the day file (`week*/day<n>.md`) where that template and its edge-case audit live.
5. **Only code the ⭐ rows.** 18 of them; each is a genuinely distinct solve that a Google L4 loop plausibly asks and that no anchor fully covers.
6. Rows whose Delta says "→ `06-...`/`07-...`" are taught in full in the extra-pattern files. Read them there; do not invent an approach here.
7. Deltas name **one** added edge case each. That edge case is the thing you'd lose the offer on, so state it out loud even in recognition-only mode.
8. `⚠verify` on a Delta means I matched the id from memory with moderate confidence — confirm the title on LeetCode before trusting the mapping.
9. The final section lists ids I could not identify. Open those, classify them yourself with `02-PATTERN-DECISION-TREE.md`, and append a row.
10. Target: one full pass of this file in ~90 min, then a 20-min re-skim on D25. If a row still reads as "no idea", it goes on the AGAIN pile, not into a coding slot.

---

## Sliding Window

| LC | Title | Taught anchor | Delta |
|---|---|---|---|
| 1781 | Sum of Beauty of All Substrings | 992 (D2) | Windows never shrink: fix `left`, extend `right`, keep a 26-array and read max−min freq each step — O(26n²) is intended. Edge: single-char substrings contribute **0**, not 1. |
| 1461 | Check If a String Contains All Binary Codes of Size K | 3 (D1) fixed-size window + `1044` rolling hash (D25) | Slide a **fixed** window of length `k` and insert each substring into a hash set; answer is `len(seen) == (1 << k)`. Faster form: keep a rolling `k`-bit mask, `mask = ((mask << 1) \| bit) & ((1 << k) - 1)`, and mark a `bytearray`/`[False] * (1 << k)` of size `1<<k`. Edge: if `n < k` the answer is immediately false, and `k` up to 20 means `1<<k` is a million entries so use a flat boolean list, not a set of strings. |

## Monotonic Stack / Deque

| LC | Title | Taught anchor | Delta |
|---|---|---|---|
| 239 | Sliding Window Maximum | — | → `06-EXTRA-PATTERNS-A.md` (monotonic **deque**, the one variant D5 never builds). |
| 581 | Shortest Unsorted Continuous Subarray | 739 / 84 (D5) | Same "who violates monotonicity" scan, but you want only the **outermost** two violators: left-to-right running max gives the right end, right-to-left running min gives the left end. Edge: already sorted ⇒ return **0** (both indices stay unset). |

## Binary Search (index)

| LC | Title | Taught anchor | Delta |
|---|---|---|---|
| 540 ⭐ | Single Element in a Sorted Array | 34 (D6) | Invariant is **parity of the index**, not the value: force `mid` even, then `a[mid]==a[mid+1]` means the single element is right. Edge: answer at either end (`[1,1,2]`, `[2,1,1]`) — keep `hi` on an even index so the loop lands exactly. |
| 3488 | Closest Equal Element Queries | 34 (D6) | Pre-bucket indices per value, then `bisect_left` inside the bucket; distance is **circular**: `min(d, n-d)`. Edge: a value occurring once ⇒ `-1`, not 0. |

## Binary Search (answer)

| LC | Title | Taught anchor | Delta |
|---|---|---|---|
| 3356 ⭐ | Zero Array Transformation II | 1011 (D7) + 1109 (D3) | Composite: binary-search the **query prefix length** `k`, and `check(k)` is a difference-array sweep — this is the drill for "BS-on-answer where the predicate is itself a technique". Edge: `k = 0` must be feasible when `nums` is already all zeros; return **−1** when even all queries fail. |
| 878 | Nth Magical Number | 875 (D7) | `count(x) = x//a + x//b − x//lcm(a,b)` is monotone ⇒ BS on the value. Edge: `lcm` overflows 32-bit in C++/Java (Python ints are safe) and the answer needs `% (10**9+7)` **after** the search, never inside it. |
| 2498 | Frog Jump II | 1011 (D7) | BS on answer works, but notice the closed form first: optimal pairing skips one stone, so answer = `max(stones[i+2] − stones[i])`. Edge: `n == 2` ⇒ the single span `stones[1]−stones[0]`. |
| 3464 | Maximize the Distance Between Points on a Square | 1011 (D7) | ⚠verify — BS the minimum pairwise distance, greedily walk the perimeter picking the first point ≥ `d` away, feasible iff you seat `k`. Edge: the wrap-around gap between last and first pick must also be ≥ `d`. |

## Linked List

| LC | Title | Taught anchor | Delta |
|---|---|---|---|
| 2058 | Min and Max Distance Between Critical Points | 143 (D8) | No pointer surgery at all — one pass with `prev/cur/next`, remembering only `firstCritical` and `lastCritical`. Edge: fewer than **two** critical points ⇒ `[-1,-1]`; heads/tails are never critical. |
| 457 | Circular Array Loop | 142 (D8) → 287 | Floyd on `i → (i + a[i]) mod n`, run from every start. Edge: a **length-1 cycle** (`a[i] % n == 0`) is not a valid loop, and direction must not flip mid-cycle — mark visited-and-dead with 0 to keep it O(n). |

## Trees

| LC | Title | Taught anchor | Delta |
|---|---|---|---|
| 427 ⭐ | Construct Quad Tree | 105 (D9) | Same divide-and-conquer build, but the split is **spatial into 4** and the merge rule is "if all four children are leaves with equal `val`, collapse into one leaf". Edge: `n == 1` returns a leaf directly; grid side is a power of two so no ragged quadrant. |
| 3203 | Find Min Diameter After Merging Two Trees | 124 (D10) | Diameter per tree via the return-one-arm DFS, then answer = `max(d1, d2, ceil(d1/2) + ceil(d2/2) + 1)` — joining at the two centres. Edge: a single-node tree has diameter **0**, so the `+1` edge still counts. |
| 222 | Count Complete Tree Nodes | — | → `07-EXTRA-PATTERNS-B.md` (left/right-height trick, O(log²n)). |

## BST

| LC | Title | Taught anchor | Delta |
|---|---|---|---|
| 109 ⭐ | Convert Sorted List to BST | 105 (D9) + 230 (D9) | Don't copy to an array: run an **inorder build** that advances a single global list pointer, driven by the count `n` — build left(n/2), consume node, build right. Edge: empty list ⇒ `None`; the pointer must be consumed *between* the two recursive calls, not before. |
| 96 | Unique BSTs | — | → `07-EXTRA-PATTERNS-B.md` (Catalan recurrence). |

## Grid BFS/DFS

| LC | Title | Taught anchor | Delta |
|---|---|---|---|
| 841 | Keys and Rooms | 200 (D11) | Same flood fill, adjacency list instead of 4 directions; answer is "visited count == n". Edge: room 0 is open by default — mark it visited **before** the loop or you can revisit through a self-key. |
| 329 | Longest Increasing Path in a Matrix | — | → `06-EXTRA-PATTERNS-A.md` (DFS + memo on a DAG). |

## Topo / Union-Find / Weighted Graph

| LC | Title | Taught anchor | Delta |
|---|---|---|---|
| 1722 ⭐ | Minimize Hamming Distance After Swaps | 721 (D12) | Swaps are transitive ⇒ each UF component can be permuted freely; per component compare **multisets** of source and target values, distance = size − matches. Edge: build the `Counter` per component (not globally) or duplicates leak across components. |
| 2421 ⭐ | Number of Good Paths | 721 (D12) | Process nodes in **increasing value** and union only edges whose both endpoints are ≤ current value; while unioning, `ans += cntA * cntB` for the two components' counts of that max value. Edge: every single node is a good path ⇒ start `ans = n`. |
| 3310 | Remove Methods From Project | 207 (D12) | Reachability, not ordering: DFS from the suspicious node to get the removal set, then any node **outside** the set that invokes a node inside it cancels the whole removal. Edge: graph may be disconnected — the answer keeps all unreachable nodes. |
| 3532 | Path Existence Queries in a Graph I | 721 (D12) | ⚠verify — sorted values mean edges exist only between adjacent elements within `maxDiff`, so components are contiguous runs: one pass assigning group ids, query = `group[u] == group[v]`. Edge: `maxDiff == 0` ⇒ only equal values connect. |
| 3534 | Path Existence Queries in a Graph II | 1584 (D12) | ⚠verify — same runs, but now you need the **minimum hop count**, so precompute the farthest reachable index per node and answer with binary lifting / jump pointers. Edge: `u == v` ⇒ 0 hops; unreachable ⇒ −1. |
| 1192 | Critical Connections | — | → `06-EXTRA-PATTERNS-A.md` (Tarjan bridges, `low`/`disc`). |
| 332 | Reconstruct Itinerary | — | → `06-EXTRA-PATTERNS-A.md` (Hierholzer / Euler path). |

## State-Space BFS

| LC | Title | Taught anchor | Delta |
|---|---|---|---|
| 1129 ⭐ | Shortest Path with Alternating Colors | 847 (D13) | State is `(node, lastEdgeColor)` — the exact "redefine the vertex" move from 815/847, at its cheapest. Edge: `dist[0] = 0` for **both** colors, and unreachable nodes stay −1 (not `inf`). |

## Heaps

| LC | Title | Taught anchor | Delta |
|---|---|---|---|
| 264 | Ugly Number II | — | → `07-EXTRA-PATTERNS-B.md` (three-pointer merge vs. min-heap + dedup). |

## Linear DP

| LC | Title | Taught anchor | Delta |
|---|---|---|---|
| 343 | Integer Break | 139 (D16) | Same "loop the last cut" shape as Word Break, but maximize a **product**: `dp[i] = max over j of max(j, dp[j]) * (i-j)`. Edge: `n = 2,3` must return `1,2` — the greedy "all 3s" shortcut is wrong below 4. |
| 413 | Arithmetic Slices | 53 (D16) | Kadane skeleton on a run length: `cur = (diff equal ? cur+1 : 0)`, `ans += cur`. Edge: `n < 3` ⇒ 0; the counter adds **cur, not 1**, because every longer run contains shorter slices. |
| 3129 | Find All Possible Stable Binary Arrays I | 790 (D19) | Recurrence discovery again: state `(zerosLeft, onesLeft, lastPlaced)`, and the "no run longer than `limit`" constraint becomes a subtraction of the over-long placement. Edge: mod every add, and `limit ≥ max(zero,one)` must degenerate to plain C(n,k). |
| 3336 | Number of Subsequences With Equal GCD | 300 (D16) | ⚠verify — DP over `(index, gcdA, gcdB)` with "skip / put in A / put in B"; gcd values collapse to divisors of the first element so the state space is small. Edge: subsequences must both be **non-empty** — subtract the states where one side never received an element. |
| 403 | Frog Jump | — | → `07-EXTRA-PATTERNS-B.md` (reachable-jump-set DP). |

## Knapsack

| LC | Title | Taught anchor | Delta |
|---|---|---|---|
| 879 ⭐ | Profitable Schemes | 416 (D17) + 518 (D17) | 0/1 knapsack with **two** capacities: `dp[people][profit]`, and profit is *clamped* at `minProfit` instead of exact-matched. Edge: iterate people **descending** (0/1, not unbounded) and seed `dp[0][0] = 1` — the empty crew counts when `minProfit == 0`. |
| 638 | Shopping Offers | 377 (D17) | Unbounded "combination" recursion, but each item is a list and offers may **overshoot** — no overshoot is allowed, so prune instead of memoizing on a scalar. Edge: buying items individually is always a candidate; needs may already be all zero. |

## Grid + String DP

| LC | Title | Taught anchor | Delta |
|---|---|---|---|
| 1320 ⭐ | Min Distance to Type a Word with Two Fingers | 1463 (D18) | Two-agent DP like Cherry Pickup II, but the agents are **asynchronous**: state `(i, otherFinger)` where one finger is implicitly at `word[i-1]`; a free finger is a sentinel with cost 0. Edge: the first two characters cost nothing (both fingers start unplaced). |
| 799 | Champagne Tower | 64 (D18) / 120 | Row-by-row forward flow instead of a min/sum: overflow `max(0, cur-1)/2` splits to both children. Edge: cap the answer at **1.0**, and use `double` — integer glasses lose the fractional pour. |
| 1301 | Number of Paths with Max Score | 64 (D18) | Carry **two** values per cell (best sum, count of ways) and combine: equal sums add counts, larger sum resets. Edge: unreachable cells must be `-1`-flagged so they never contribute a count; if start/end unreachable return `{0,0}`. |

## Interval / Game / Stock DP

| LC | Title | Taught anchor | Delta |
|---|---|---|---|
| 1884 | Egg Drop With 2 Eggs and N Floors | 877 (D19) | Minimax DP, not adversarial play: `dp[e][f] = 1 + min over x of max(dp[e-1][x-1], dp[e][f-x])`. Edge: with 1 egg the answer is `f` (linear scan) — that base case is the whole problem; the closed form is the smallest `k` with `k(k+1)/2 ≥ n`. |

## Digit / Counting DP

| LC | Title | Taught anchor | Delta |
|---|---|---|---|
| 440 ⭐ | K-th Smallest in Lexicographical Order | 233 (flash) + 386 | Walk a 10-ary trie counting subtree sizes by **level widths clamped to n**: if the subtree holds ≥ k, descend (`cur *= 10`); else skip it (`cur += 1`, `k -= size`). Edge: the width computation `min(n+1, next) - first` overflows 32-bit `int` in C++/Java (Python ints are safe). |
| 788 | Rotated Digits | 233 (flash) | Count-good-numbers-up-to-N: per digit classify {0,1,8 same}, {2,5,6,9 rotates}, {3,4,7 invalid}, and require **at least one** rotating digit. Edge: numbers whose digits are all self-same (e.g. 1818) are *not* good. |
| 3518 | Smallest Palindromic Rearrangement II | 47 (D20) | ⚠verify — k-th ranking rather than enumeration: build half the multiset, then at each position count permutations of the remainder (capped, to avoid huge factorials) and pick the digit whose block contains k. Edge: cap the combinatorial count at k+1 (Python ints won't overflow but get huge and slow); return `""` when k exceeds the total. |
| 2376 | Count Special Integers | — | → `07-EXTRA-PATTERNS-B.md` (digit DP with `tight`/`mask`). |

## Backtracking

| LC | Title | Taught anchor | Delta |
|---|---|---|---|
| 1415 | k-th Lexicographical Happy String | 47 (D20) | Generate in lexicographic order and stop at the k-th, or skip whole subtrees using the count `3·2^(n-1)`. Edge: total < k ⇒ `""`; the only constraint is "differ from previous char", so the branching factor is 2 after the first pick. |
| 784 | Letter Case Permutation | 90 (D20) | Subsets over **letter positions only**; digits are fixed. Edge: an all-digit string yields exactly one result — don't emit duplicates by toggling non-letters. |
| 386 | Lexicographical Numbers | 90 (D20) | Pre-order DFS on the digit trie (`for d in 0..9: dfs(cur*10+d)`), pruned by `> n`. Edge: iterative form must handle the `cur % 10 == 9` carry-up loop; children come before siblings. |

## Greedy

| LC | Title | Taught anchor | Delta |
|---|---|---|---|
| 678 ⭐ | Valid Parenthesis String | 134 (D21) | Track an **interval** `[lo, hi]` of possible open counts instead of one counter: `*` widens it, `lo` clamps at 0. Edge: fail the moment `hi < 0`; success requires `lo == 0` at the end, not `hi == 0`. |
| 179 | Largest Number | 402 (D5) | Same lexicographic greed, expressed as a comparator: `a+b > b+a`. Edge: all zeros ⇒ `"0"`, not `"000"`; comparator must be strict-weak (string concat, never numeric). |
| 921 | Min Add to Make Parentheses Valid | 394 (D24) | The stack collapses to two counters: unmatched `)` seen so far plus leftover `(`. Edge: answer is the **sum** of both deficits, and a `)` at index 0 counts immediately. |
| 1689 | Min Deci-Binary Numbers | 135 (D21) | Answer is just `max digit` — each deci-binary number can shave 1 off every position simultaneously. Edge: single digit input; state the proof (lower bound = max digit, and it's achievable). |
| 846 | Hand of Straights | 621 (D14) | Consume from the **smallest remaining** key: `Counter` + `SortedDict`/sorted keys, for each key take its count as the number of groups starting there. Edge: `n % k != 0` ⇒ false immediately; delete zero counts or the iteration stalls. |
| 1296 | Divide Array in Sets of K Consecutive | 621 (D14) | Identical to 846 — the only delta is the signature. Edge: duplicates are fine (they just start parallel runs); values can be negative. |
| 2007 | Find Original Array From Doubled | 881 (D4) | Sort, then greedily pair each smallest unused `x` with `2x` from a count map. Edge: handle **zeros first and in pairs** (`cnt[0]` must be even), and odd total length ⇒ `{}`. |
| 3016 | Min Pushes to Type Word II | 763 (D21) | Sort letter frequencies descending, assign in blocks of 8 keys ⇒ cost `(rank/8 + 1)`. Edge: ≤ 8 distinct letters ⇒ answer is just the length. |
| 3302 | Lexicographically Smallest Valid Sequence | 45 (D21) | ⚠verify — precompute a suffix-match array (how much of `word2`'s tail matches from each index of `word1`), then greedily take the earliest index at each step, spending the single mismatch only when forced. Edge: exactly **one** mismatch is allowed total — return `{}` if the suffix array says even that isn't enough. |
| 3348 | Smallest Divisible Digit Product II | 402 (D5) | ⚠verify — factor the target into 2/3/5/7 powers, then construct the smallest number greedily from largest digits (9,8,7…) placed right-to-left. Edge: a prime factor outside {2,3,5,7} ⇒ `"-1"`; the result must be ≥ the given number, so pad with leading 1s. |
| 3517 | Smallest Palindromic Rearrangement I | 179 / 402 | ⚠verify — sort half the multiset ascending, mirror it, place the odd-count char (if any) in the middle. Edge: more than one odd-count character ⇒ no palindrome exists at all. |

## In-Place / Index Tricks

| LC | Title | Taught anchor | Delta |
|---|---|---|---|
| 36 | Valid Sudoku | 73 (D22) | Three index-as-hash tables at once: `row[9][9]`, `col[9][9]`, `box[9][9]` with `box = (r/3)*3 + c/3`. Edge: `'.'` cells are skipped, and a single scan suffices — don't validate solvability. |
| 229 | Majority Element II | 41 (D22) | Boyer–Moore with **two** candidates and two counts, then a verification pass. Edge: fewer than two distinct majorities exist — the second pass is mandatory, because the candidates survive even when nothing qualifies. |
| 274 | H-Index | 41 (D22) | Counting array indexed by citation count clamped at `n`, then a descending suffix sum. Edge: all zeros ⇒ 0; a paper with citations > n contributes to bucket `n`. |
| 164 | Maximum Gap | 41 (D22) | Pigeonhole buckets of width `(max-min)/(n-1)`: the max gap must span bucket boundaries, so only per-bucket min/max matter. Edge: `n < 2` ⇒ 0, and `max == min` ⇒ 0 (bucket width 0 — guard the division). |
| 3121 | Count the Number of Special Characters II | 41 (D22) | Per-letter index bookkeeping: a letter counts iff `lastLower[c] < firstUpper[c]`, both from one pass. Edge: a letter missing either case never counts; "last lower **before** first upper" is strict. |
| 2840 | Strings Made Equal With Operations II | 75 (D4) | ⚠verify — swaps preserve index **parity**, so the invariant is: sorted even-index chars equal and sorted odd-index chars equal. Edge: compare as multisets (counts), not as substrings; unequal lengths ⇒ false. |

## Design

| LC | Title | Taught anchor | Delta |
|---|---|---|---|
| 1233 ⭐ | Remove Sub-Folders from the Filesystem | 642 (D23) | Trie of path components, or sort lexicographically and keep a folder only if the last kept one isn't a prefix ending at `'/'`. Edge: the prefix test must require the **separator** — `/a/bc` is not inside `/a/b`. |
| 3043 | Longest Common Prefix (two arrays) | 642 (D23) | Insert every prefix of every number in arr1 into a hash set / trie, then walk arr2's prefixes. Edge: answer 0 when nothing matches; compare as strings so 1 vs 10 isn't a "prefix" by numeric accident. |
| 155 | Min Stack | — | → `07-EXTRA-PATTERNS-B.md` (paired-min stack, O(1) space variant). |
| 622 | Design Circular Queue | — | → `07-EXTRA-PATTERNS-B.md` (head/count ring, no wasted slot). |
| 641 | Design Circular Deque | — | → `07-EXTRA-PATTERNS-B.md` (same ring, both ends). |
| 307 | Range Sum Query Mutable | — | → `06-EXTRA-PATTERNS-A.md` (BIT / segment tree). |

## Parsing / Simulation

| LC | Title | Taught anchor | Delta |
|---|---|---|---|
| 833 ⭐ | Find And Replace in String | 68 (D24) | Replacements are keyed by **original** indices, so bucket them by index (or sort) and rebuild left-to-right; never mutate in place. Edge: a source that runs past the end of `s`, and guaranteed-non-overlapping means you can jump `i += len(src)`. |
| 761 ⭐ | Special Binary String | 394 (D24) | Balance-counter split into top-level "special" chunks, recurse into each chunk's interior, then **sort chunks descending** and concatenate. Edge: recursion must strip the outer `1...0` before recursing, and the sort is on the fully-normalized child strings. |
| 1441 | Build an Array With Stack Operations | 227 (D24) | Emit `Push` for every value, plus `Pop` for values not in the target; stop at the last target element. Edge: stop **early** — trailing values up to `n` must not be pushed. |
| 1583 | Count Unhappy Friends | 636 (D24) | Rank matrix `rank[x][y]` for O(1) preference lookup, then check each pair against every other pair. Edge: unhappiness is one-directional per person but both conditions must hold simultaneously; count people, not pairs. |
| 874 | Walking Robot Simulation | 636 (D24) | Direction table `dx/dy` + obstacle hash set of encoded `x*K+y`; step one unit at a time. Edge: stop at the obstacle (don't skip past it), and track max distance **during** the walk, not at the end. |
| 2452 | Words Within Two Edits of Dictionary | 68 (D24) | Equal lengths mean a plain position-wise mismatch count, no DP needed. Edge: early-break at 3 mismatches; ≤ 2 includes exact matches. |
| 2332 | The Latest Time to Catch a Bus | 68 (D24) | Sort both arrays, sweep buses boarding passengers under capacity, then walk **backwards** from the last feasible slot skipping occupied times. Edge: if the last bus leaves with a free seat, the answer is its departure time; decrement past every taken time. |
| 1291 | Sequential Digits | 68 (D24) | Slide a window over `"123456789"` for every length, collect what falls in range, sort. Edge: `high` can be up to 10 digits — the generated set is tiny, and Python ints parse without overflow (in C++/Java keep it `long`-safe). |
| 299 | Bulls and Cows | 68 (D24) | One pass for exact positions, digit-count arrays for the rest: `cows = sum(min(cntS[d], cntG[d])) - bulls`. Edge: duplicates in either string — hence the `min`, not a boolean. |
| 1657 | Determine if Two Strings Are Close | 68 (D24) | Two invariants: identical **character sets**, and identical multiset of frequency values. Edge: same letters but a missing letter in one string ⇒ false even if the sorted counts match. |

## Prefix Sum + Hash

| LC | Title | Taught anchor | Delta |
|---|---|---|---|
| 1878 | Biggest Three Rhombus Sums in a Grid | 304 (D3) | Prefix sums along the two **diagonals** instead of rows/cols, then enumerate centre + half-length. Edge: every single cell is a valid rhombus of size 0; dedupe before taking the top 3 and pad with fewer than 3 results. |
| 2615 | Sum of Distances | 560 (D3) | Group indices by value, then for each group use a prefix sum of positions so `sum|i-j|` is O(size). Edge: answers overflow 32-bit `int` in C++/Java (Python ints are safe); singleton groups are 0. |
| 1674 | Min Moves to Make Array Complementary | 1109 (D3) | Difference array over the **target-sum axis**: each pair contributes cost 0/1/2 over three ranges of `T`. Edge: `T` ranges over `2..2*limit` — offset your array and derive the three interval boundaries carefully (that's the whole problem). |
| 798 | Smallest Rotation with Highest Score | 1109 (D3) | Difference array over **rotation offsets**: each element scores for a contiguous range of rotations. Edge: the range wraps modulo n — split it into two intervals; ties resolve to the smallest rotation index. |
| 554 | Brick Wall | 560 (D3) | Hash the prefix width of every internal edge; answer = `rows − maxEdgeCount`. Edge: never count the wall's right border, or the answer collapses to 0. |
| 2364 | Count Number of Bad Pairs | 560 (D3) | Rewrite the condition as `j - i != nums[j] - nums[i]` ⇒ key `i - nums[i]`; count good pairs and subtract from `n(n-1)/2`. Edge: total pairs overflow `int`; the key can be negative (use a hash map, not an array). |
| 2768 | Number of Black Blocks | 560 (D3) | Hash each 2×2 block by its top-left coordinate and increment for the ≤4 blocks a black cell touches. Edge: blocks fully white are `(m-1)(n-1) − sum(others)`; clamp coordinates at the grid border. |
| 2657 | Prefix Common Array | 525 (D3) | Maintain a seen-count array; a value seen twice adds 1 to the running common count. Edge: it's a running total — `ans[i]` builds on `ans[i-1]`, never recomputed. |
| 2150 | Find All Lonely Numbers | 560 (D3) | Frequency map, keep `x` iff `cnt[x]==1 && !cnt[x-1] && !cnt[x+1]`. Edge: duplicates disqualify `x` even without neighbours. |
| 2484 | Count Palindromic Subsequences | 560 (D3) | Length-5 palindromes are determined by the outer two chars: for each of the 100 `(a,b)` prefix/suffix pair-count tables, sum middles. Edge: mod `1e9+7`; the middle char is free but the two pairs must be strictly nested. |
| 249 | Group Shifted Strings | 567 (D2) → 49 | Canonical key = the sequence of **adjacent differences mod 26**. Edge: single-character strings all share one group; the mod is what makes `"az"` and `"ba"` equivalent. |
| 2001 | Interchangeable Rectangles | 560 (D3) | Hash the ratio reduced by `gcd` (never a `float`), then `sum C(cnt,2)`. Edge: pair counts are big (Python ints are safe; `long` in C++/Java); equal ratios with different scales must collide. |
| 811 | Subdomain Visit Count | 560 (D3) | Split on `'.'` from the right, accumulate counts for every suffix domain. Edge: the full domain counts too; parse the leading visit count as an integer before the first space. |
| 3546 | Equal Sum Grid Partition I | 304 (D3) | ⚠verify — row prefix sums and column prefix sums; a horizontal or vertical cut works iff some prefix equals half the total. Edge: odd total ⇒ immediately false; cuts must leave both parts non-empty. |
| 3548 | Equal Sum Grid Partition II | 304 (D3) | ⚠verify — same cut scan, but one cell may be removed, so track which prefix values are achievable ± a single cell value (per row/column band). Edge: the removed cell must lie in the part that is too large, and each part must still be non-empty. |
| 532 | K-diff Pairs in an Array | 560 (D3) / 167 (D4) | Count map: for `k > 0` count keys with `x+k` present; for `k == 0` count keys with `cnt ≥ 2`. Edge: **`k == 0` is the whole problem**; `k < 0` ⇒ 0. |

## Two Pointers

| LC | Title | Taught anchor | Delta |
|---|---|---|---|
| 777 ⭐ | Swap Adjacent in LR String | 75 (D4) | Ignore `X` and compare the subsequences of `L`/`R`: same order required, plus `L` may only move **left** (`iStart ≥ jStart`) and `R` only right. Edge: unequal counts of L/R ⇒ false; both pointers must exhaust together. |
| 2337 | Move Pieces to Obtain a String | 75 (D4) | Identical invariant with `L`/`R` renamed and `_` as the blank. Edge: same-order check first, then the directional inequality per matched pair — one of the two is not enough. |
| 1163 ⭐ | Last Substring in Lexicographical Order | 167 (D4) | Candidate duel: pointers `i` (best) and `j` (challenger) with offset `k`; on a tie advance `k`, on a win jump `j`, on a loss move `i` to `max(i+k+1, j)`. Edge: all-equal characters (`"aaaa"`) must stay O(n) — that's exactly what the `k` reset prevents. |

## Math / Bits

| LC | Title | Taught anchor | Delta |
|---|---|---|---|
| 372 | Super Pow | 50 (flash) | Fast pow with the exponent given as a digit array: `pow(base, b[0..n-1]) = pow(prev,10) * pow(base, b[n-1])`. Edge: reduce `a % 1337` up front and use 64-bit intermediates. |
| 1318 | Min Flips to Make a OR b Equal c | 371 (flash) | Per bit: if `c` bit is 0, flip both set bits in a and b; else flip 1 if neither is set. Edge: iterate a fixed 32 bits (don't stop at the first zero); count is additive per bit. |
| 2344 | Min Deletions to Make Array Divisible | 1404 (flash) | Compute `g = gcd(numsDivide)`, sort `nums`, and drop elements until one divides `g`. Edge: no element divides `g` ⇒ **−1**; gcd of a single element is itself. |
| 866 | Prime Palindrome | 204 (flash) | Generate palindromes by mirroring a half (ascending by length) and primality-test each, rather than scanning integers. Edge: every even-length palindrome is divisible by 11, so skip 8-digit lengths entirely; 11 is the one even-length answer. |
| 754 | Reach a Number | 233 (flash) | Take steps until `sum ≥ target`; then flipping a step changes the sum by an even `2k`, so keep stepping while `(sum - target)` is odd. Edge: use `abs(target)` by symmetry; `target == 0` ⇒ 0. |
| 1680 | Concatenation of Consecutive Binary Numbers | 1922 (flash) | Running `ans = (ans << i.bit_length()) + i` under mod — no string building. Edge: `bit_length` increments exactly at powers of two; the shift must be done modulo (Python ints won't overflow but grow huge, so reduce each step). |
| 1545 | Find Kth Bit in Nth Binary String | 400 (flash) | Self-similar recursion: `len = 2^n − 1`; if `k` is the middle it's `1`, if past the middle recurse on the mirrored-and-inverted position. Edge: 1-indexed `k`; the inversion flips only when you cross the midpoint. |
| 3020 | Max Elements in Subset (x, x², x⁴ …) | 137/260 (flash) | Frequency map, then for each base walk the squaring chain while `cnt ≥ 2`, ending with a single peak ⇒ length `2t+1`. Edge: `x == 1` is its own chain (answer is its count made odd); squares overflow — cap at 1e9. |
| 3513 | Number of Unique XOR Triplets I | 421 (D25) | ⚠verify — with a permutation of `1..n`, the reachable XOR set is every value below the next power of two, so the answer is a closed form on `bit_width(n)`. Edge: `n ≤ 2` is special-cased (only `n` distinct values). |

## Geometry

| LC | Title | Taught anchor | Delta |
|---|---|---|---|
| 963 | Minimum Area Rectangle II | 149 (→ file A) | Hash every point **pair** by `(centre, diagonal length)`; two pairs sharing both form a rectangle. Edge: store centre doubled (integers, no floats); area needs `double` only at the very end, and 0 when none found. |
| 223 | Rectangle Area | 304 (D3) | Inclusion–exclusion in 2D: `A + B − overlap`, with `overlap = max(0, minRight − maxLeft) * max(0, minTop − maxBottom)`. Edge: non-overlapping rectangles must clamp to 0 (negative widths), and the sum overflows `int`. |
| 789 | Escape The Ghosts | — (Math flash block) | The whole problem is one inequality: you escape iff your Manhattan distance to target is ≤ every ghost's. Edge: ties go to the ghost ⇒ strict `<`, and a ghost starting on the target means false. |
| 1344 | Angle Between Hands of a Clock | — (Math flash block) | Hour hand also moves with minutes: `|30h + 0.5m − 6m|`, then `min(a, 360−a)`. Edge: `hour == 12` ⇒ 0; the reflex-angle fold is what most people miss. |

## Advanced (BIT / segment tree / Tarjan / Euler / rolling hash)

| LC | Title | Taught anchor | Delta |
|---|---|---|---|
| 3165 ⭐ | Max Sum of Subsequence With Non-adjacent Elements | 198 (D16) + 307 (→ file A) | House Robber **inside a segment tree**: each node stores the 4 combinations of (take/skip leftmost, take/skip rightmost) and merges children by forbidding the adjacent pair. Edge: negatives mean the empty subsequence is allowed — clamp the final answer at 0 and mod at the end. |
| 3479 | Fruits Into Baskets III | 307 (→ file A) | Segment tree over basket capacities supporting "leftmost index with value ≥ x", then set that leaf to −1. Edge: no such basket ⇒ count the fruit as unplaced; descend the tree in O(log n) rather than scanning. |
| 3161 | Block Placement Queries | 307 (→ file A) | ⚠verify — segment tree keyed on positions storing the **max gap between consecutive obstacles**, with obstacles in an ordered set to find neighbours on insert. Edge: the gap before the first obstacle and after the last must both be considered; a query is "max gap ≥ size" up to `x`. |
| 3312 | Sorted GCD Pair Queries | 204 (flash) + 528 (D25) | ⚠verify — count multiples per divisor to get "pairs whose gcd is divisible by d", Möbius-style subtract downward for exact gcd counts, then prefix-sum and binary-search each query. Edge: pair counts are large (Python ints are safe); queries are 0-indexed into the sorted gcd list. |
| 686 | Repeated String Match | 214 (D25) | Same KMP failure-function search, but you only need to test `a` repeated `ceil(len(b)/len(a)) + 1` times. Edge: the `+1` is mandatory (b can straddle a boundary); return −1 if `b` has a character `a` lacks. |
| 149 | Max Points on a Line | — | → `06-EXTRA-PATTERNS-A.md` (normalized slope hashing with gcd). |

---

## Unidentified — verify on LeetCode

I could not confidently identify these ids (recent contest problems). Do **not** trust a guessed mapping: open each, spend 60 seconds with `02-PATTERN-DECISION-TREE.md`, and append a row to the matching family table above. They are all recent-contest mediums/hards, so each will resolve to a family already taught.

`3225` `3474` `3499` `3501` `3567` `3583` `3629` `3635` `3689` `3691` `3737` `3738` `3741` `3742` `3743` `3751` `3753` `3761` `3850` `3867` `3896` `3932` `3962` `3976` `4002`

---

## Tally

| | Count |
|---|---|
| Ids mapped to a taught family | 116 |
| — of which point to `06-EXTRA-PATTERNS-A.md` | 6 (239, 329, 1192, 307, 149, 332) |
| — of which point to `07-EXTRA-PATTERNS-B.md` | 8 (222, 622, 641, 264, 2376, 155, 96, 403) |
| — of which flagged ⚠verify (title matched from memory) | 12 |
| ⭐ worth a full solve | 18 |
| Unidentified | 25 |
| **Total** | **141** |

Families that absorbed no unmapped id: **Intervals & Sweep**, **Binary Search on Index** (only 2), **Heaps** (only the 264 pointer). If a new id lands in Intervals, its anchor is 253/1235 (D15).
