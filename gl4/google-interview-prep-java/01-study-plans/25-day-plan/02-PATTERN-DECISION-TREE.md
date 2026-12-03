# Pattern Decision Tree — statement → family in under 2 minutes

Read the statement. Find the trigger phrase. Take the branch. Say the mapping out loud —
`"contiguous + all positive + sum target → sliding window, O(n)"` — then start phase 3 of
`01-45MIN-PROTOCOL.md`.

If two branches fit, code the simpler one and mention the other.

---

## L0 — Four questions that split 90% of the list

1. **Is the answer a contiguous stretch of the input?** → §1 window / prefix
2. **Does the answer come from comparing each element to a *nearby* one (next bigger, previous smaller, span)?** → §2 monotonic stack
3. **Is there monotone structure — sorted input, or "feasible for x ⇒ feasible for x+1"?** → §3 binary search
4. **Do sub-decisions overlap / does the count explode combinatorially?** → §6 DP vs §7 backtracking vs §8 greedy

None fit → §4 heap, §5 intervals, §9 graphs, §12 trees, §13 lists, §14 in-place, §15 design, §16 parsing.

---

## §1 Contiguous subarray / substring

| Trigger in statement | Branch | Template |
|---|---|---|
| contiguous + sum target + **all positive** | sliding window (2 ptr) | grow right, shrink while `sum > target` |
| contiguous + sum target + **negatives possible** | prefix sum + hash map | `cnt[running - k]`, seed `{0:1}` |
| **longest/shortest** window satisfying a constraint | shrinkable window | grow right; `while (!valid) shrink left`; record |
| window of **fixed size k** | fixed window | add `i`, remove `i-k`, record from `i >= k-1` |
| count subarrays with **exactly K** distinct/odd/... | `atMost(K) - atMost(K-1)` | two runs of the same helper |
| count subarrays where sum **divisible by k** | prefix **mod** → count map | normalize `((r % k) + k) % k` |
| count subarrays with sum in range `[L,R]` | `atMost(R) - atMost(L-1)` | same helper twice |
| "sum ≥ k, minimize length" | min-window | shrink *while still valid*, record inside shrink |
| number of subarrays ending at `i` that qualify | `ans += left + 1` counting trick | after fixing the leftmost valid left |
| **remove** a prefix+suffix to reach a target | invert → longest **middle** window `= total - x` | LC 1658 |
| longest window after **removing/flipping ≤ k** items | budget window | `while (bad > k) shrink` |
| min subarray sum / max subarray sum, non-contiguous allowed? | if non-contiguous → sort/greedy, not a window | — |
| 2D region sums, many queries | 2D prefix + inclusion-exclusion | `P[r2][c2]-P[r1-1][c2]-P[r2][c1-1]+P[r1-1][c1-1]` |
| **range updates**, point queries afterwards | difference array | `d[l] += v; d[r+1] -= v;` then prefix |

**Window disqualifiers — if any of these hold, go to prefix-hash, not a window:**
negatives with a sum target; the predicate is not monotone in window length; you need
*count* of subarrays with an exact sum (not longest/shortest).

---

## §2 Monotonic stack / deque

| Trigger | Branch |
|---|---|
| "next greater / next smaller / previous greater / previous smaller" | monotonic stack of **indices** |
| "how many days until warmer", "span", "visible to the right" | monotonic stack, answer on pop |
| rectangle in histogram, max area under bars | stack of increasing heights, `left`/`right` smaller bounds |
| **sum/count over all subarrays of the min/max** | contribution counting: `(i-L) * (R-i) * a[i]` — strict on one side only |
| lexicographically smallest after removing k chars | greedy stack, pop while `top > cur && budget` |
| max width ramp / pair `(i,j)` with `i<j, a[i]<=a[j]` maximizing `j-i` | decreasing stack, then **reverse scan** |
| collision / annihilation simulation | stack, resolve on push |
| **sliding-window max/min** | monotonic **deque** (not stack) |
| DP transition `max` over a moving range | monotonic deque over dp values |

Rule of thumb: monotonic stack = "each element popped once, answer written at pop time" → O(n).

---

## §3 Binary search

**On the answer** — trigger: "minimize the maximum", "maximize the minimum", "smallest k such
that…", "minimum time/speed/capacity/size to achieve X". Test: is there a boolean
`feasible(x)` that is **monotone** (false…false,true…true)?

```
lo = tightest possible answer, hi = trivially-large answer
while (lo < hi) { mid = lo + (hi-lo)/2; if (feasible(mid)) hi = mid; else lo = mid+1; }
return lo;   // smallest feasible
```
Maximizing instead: `mid = lo + (hi-lo+1)/2; if (feasible(mid)) lo = mid; else hi = mid-1;`

| Statement | `feasible(x)` |
|---|---|
| eat all bananas in ≤ h hours at speed x | `Σ ceil(pile/x) <= h` |
| ship in ≤ D days with capacity x | greedy packing days `<= D` |
| split into ≤ m parts with max part ≤ x | greedy count of parts `<= m` |
| m bouquets by day x | scan consecutive bloomed runs |
| path with max-edge ≤ x exists | BFS/DFS/union-find on edges `<= x` |
| k-th smallest in sorted matrix / multiplication table | `countLessEqual(x) >= k` |

**On the index** — trigger: input is sorted, rotated-sorted, or has a monotone predicate over
position.

| Statement | Branch |
|---|---|
| plain sorted search, first/last occurrence | lower-bound / upper-bound — write them, don't recall them (`Arrays.binarySearch` gives no first/last guarantee) |
| rotated sorted array | "which half is sorted?" test; duplicates → shrink `lo++/hi--` |
| min of rotated array | compare `a[mid]` vs `a[hi]` |
| find a peak, unsorted but bitonic-ish | slope following: `a[mid] < a[mid+1] → lo = mid+1` |
| median of two sorted arrays | binary search the **partition point** of the shorter one |
| 2D matrix, rows sorted and `row[i].back() < row[i+1][0]` | flatten to 1D index |
| 2D matrix, rows and cols sorted independently | staircase from top-right, O(m+n) — *not* binary search |
| weighted random pick | prefix sums + upper-bound binary search |
| longest duplicate substring | binary search on length + rolling hash |

---

## §4 Heaps / k-way

| Trigger | Branch |
|---|---|
| "k-th smallest/largest" one-shot | quickselect O(n) avg; or size-k heap O(n log k) — know both, offer both |
| "top k frequent" | freq map + size-k min-heap, or bucket sort O(n) |
| k-th smallest **across sorted lists/matrix/pairs** | heap frontier: push `k` heads, pop and push the successor(s), guard with `visited` |
| merge k sorted lists | heap of `k` current nodes |
| **running median** / balanced halves | two heaps (max-heap low, min-heap high), size invariant |
| "at each step take the currently best available" | greedy + heap |
| I regret an earlier choice — could I have used a resource later? | **retrospective greedy**: push options as passed, pop the best when you run dry (LC 871) |
| minimum rooms/CPUs/overlap count | min-heap of end times (also §5) |
| scheduling with cooldown / max frequency | max-heap + queue, or the frequency-math formula |
| trapping rain water **2D** | boundary min-heap flood fill |

Heap vs sort: heap when the set **changes** while you consume it; sort when it's static.

---

## §5 Intervals / sweep line

| Trigger | Branch |
|---|---|
| "merge overlapping" | sort by start, extend `back().end = max(...)` |
| "how many overlap at once", max concurrency | sweep: `(+1 at start, -1 at end)` sorted, or min-heap of ends |
| "min removals so none overlap" | greedy sort **by end**, keep earliest-finishing |
| "min arrows / min platforms / max non-overlapping" | same greedy-by-end |
| insert one interval into a sorted list | 3-phase scan (before / merge / after), no sort |
| free time across many people's schedules | merge k interval lists then find gaps |
| max value non-overlapping selection | sort by end + DP + binary search for the last compatible (LC 1235) |
| add/remove/query ranges online | `TreeMap<Integer,Integer>` interval store, or segment tree |
| "count of points covered", offline range counting | sweep + BIT |

Always resolve: **do touching intervals `[1,2]` and `[2,3]` overlap?** Ask. It flips a `<` to `<=`.

---

## §6 Dynamic programming

Enter DP when: *count the number of ways*, *optimal value* (min/max cost, longest, largest),
*is it achievable*, **and** the naive recursion revisits the same state.
Not DP when a locally-optimal choice is provably globally optimal → §8 greedy.

Define in this order, out loud, every time: **state → transition → base → order → answer cell**.

| Sub-branch | Trigger | State |
|---|---|---|
| **Linear / sequence** | best over prefixes; "adjacent not allowed"; running best | `dp[i]` = answer for prefix ending at/through `i` |
| Kadane flavor | max/min contiguous sum or product | `cur = max(a[i], cur + a[i])`; product needs `curMin` too |
| **LIS flavor** | "longest increasing/chain/pairs after sorting" | `dp[i]` = best ending at `i`, O(n²); or patience tails, O(n log n) |
| **0/1 knapsack** | pick each item at most once, capacity/target | `dp[target]`, iterate target **descending** |
| Unbounded knapsack | unlimited copies (coin change min) | iterate target **ascending** |
| Count combinations (order-blind) | "how many ways, sets" | **coins outer**, target inner |
| Count permutations (order matters) | "how many ordered ways" | **target outer**, coins inner |
| Subset-sum / partition | "can we split equally", "target sum with ±" | boolean `dp` or `bitset<...>`; `±` transform: `P = (S + target) / 2` |
| **Grid** | move right/down, cost per cell | `dp[r][c]`; obstacles = 0; rolling row for O(n) space |
| Reverse grid DP | requirement propagates backwards (min HP needed) | fill from bottom-right |
| Square/rectangle in matrix | "largest square of 1s" | `dp[r][c] = min(up, left, diag) + 1` |
| **Two strings** | edit distance, LCS, matching, interleaving | `dp[i][j]` over prefixes of both |
| substring vs subsequence | contiguous required → **reset to 0** on mismatch instead of carrying `max` |
| wildcard/regex matching | `*` = "use 0 chars" ∪ "consume 1 char" | careful `p[j-1]=='*'` handling |
| **Palindrome** | longest/count palindromic substrings | expand-around-center O(n²) beats DP; subsequence → LCS(s, rev s) |
| **Interval DP** | "burst/merge/remove and the cost depends on neighbours" | `dp[i][j]` over ranges, loop by length, split at `k`; think **last** operation |
| Partition DP | "cut the array into ≤ k blocks" | `dp[i][j]` = first `i` elements in `j` blocks |
| **Game / minimax** | two players alternate, both optimal | `dp[i][j]` = best score difference for the mover |
| **State machine** | states with legal transitions (hold/sold/cooldown, stock with k txns) | `dp[i][state]`, enumerate the transitions explicitly |
| **Bitmask** | `n <= ~20` and "visit all / assign all" | `dp[mask]` or `dp[mask][i]` |
| **Digit DP** | "count numbers ≤ N with property" | `dp[pos][tight][carriedProperty]` |
| Tree DP | best over subtrees | post-order return value; "return one arm, record both" for paths |
| Rerooting | answer for **every** node as root | two passes: down then up |

Constraint smell test: `n <= 20` → bitmask/backtracking. `n <= 100–500` → O(n³) interval DP fine.
`n <= 5000` → O(n²). `n <= 1e5` → O(n log n) max. `n <= 1e9` → math, binary search, or digit DP.

---

## §7 Backtracking

Trigger: **enumerate/return all** subsets, permutations, combinations, partitions, board
configurations, valid strings. Output is a list of solutions, not a number.
(If it only wants the *count*, try DP first — much faster.)

| Trigger | Shape |
|---|---|
| all subsets | `dfs(i)`: take / skip |
| all subsets **with duplicates** | sort, then `if (i > start && a[i]==a[i-1]) continue;` |
| all permutations | `used[]` array |
| permutations **with duplicates** | sort + `used[]` + skip `a[i]==a[i-1] && !used[i-1]` |
| combinations summing to target, each used once | sort, `start` index, prune `if (a[i] > remaining) break;` |
| same, unlimited reuse | recurse with `i` (not `i+1`) |
| board placement (N-Queens, sudoku) | per-row / per-cell + occupancy sets for cols and both diagonals |
| grid word search | in-place mark `'#'`, restore on unwind |
| generate valid parens / IP / partitions | build a string, prune illegal prefixes |
| k-th permutation, count-only | **factorial math**, not backtracking |

Always: choose → recurse → **undo**. Prune before recursing, not after. Sort first if dedup
or early `break` pruning is possible.

---

## §8 Greedy

Only when you can state *why* the local choice is safe. If you can't articulate the exchange
argument in one sentence, use DP.

| Trigger | Greedy |
|---|---|
| "min number of X to cover/reach" | farthest-reach per layer (jump game) |
| "max non-overlapping" | sort by end |
| pair up extremes | sort, two pointers from both ends |
| "can I complete a circuit" | single pass, reset the start on deficit; feasible iff total ≥ 0 |
| local two-sided constraint (candy, rating) | two passes, left→right then right→left |
| partition a string so each letter is in one part | last-occurrence of each char as a window end |
| lexicographically smallest/largest result | monotonic stack with a removal budget |
| "would have been better to use it later" | retrospective greedy + heap (§4) |
| scheduling by deadline/profit | sort by profit desc + union-find/heap for a free slot |
| shortest job first / fewest resources | sort by the cost dimension, prove by exchange |

---

## §9 Graphs

Model first: **what is a node?** Redefining the node is the whole trick in the hard ones.

| Trigger | Branch |
|---|---|
| grid, "count regions / islands / area / enclosed" | flood fill DFS or BFS |
| enclosed regions, "not touching the border" | **border-first** flood fill, then invert |
| "cells reachable from *both* sides" | multi-source reverse flow from each border set, intersect |
| shortest path, **unweighted / all edges cost 1** | BFS, level counting |
| shortest path with **many valid starts** ("nearest 0", "rotting oranges", "gates") | **multi-source BFS** — push all sources at level 0 |
| shortest path, **weighted non-negative** | Dijkstra (`PriorityQueue`, skip stale pops) |
| max-probability / multiplicative path | Dijkstra with a max-heap on products |
| shortest path with **≤ k edges/stops** | **Bellman-Ford, k+1 rounds** on a snapshot of dist — Dijkstra is wrong here (cheaper-but-longer prefixes get pruned) |
| negative edges | Bellman-Ford; negative cycle if round `n` still relaxes |
| 0/1 edge weights | 0-1 BFS with a `deque` |
| minimize the max edge on a path | binary search on answer + connectivity, or Prim/Kruskal |
| connect all nodes at min cost | MST — Kruskal + union-find, or Prim + heap |
| "order that respects prerequisites" | topological sort (Kahn) |
| "is the ordering **unique**" | Kahn where the queue size must always be 1 |
| detect a cycle in a directed graph | Kahn (count) or DFS 3-color |
| detect a cycle in an undirected graph | union-find, or DFS with a parent guard |
| "peel the outer layers" / find tree centroids | topo peel on degree ≤ 1 |
| **dynamic** connectivity, merging groups, "are these the same account/person" | union-find with path compression + union by size |
| equations/ratios `a/b = k` | weighted union-find, or DFS with an accumulated product |
| bipartite / 2-coloring / "split into two teams" | BFS coloring |
| clone a graph | hash map old→new + DFS |
| edges must be reoriented / count reversals | DFS with edges stored in both directions, weight 1/0 |
| **non-trivial state** — "state is (position, keys, remaining fuel, mask, parity, transfers)" | **BFS over the redefined state**; `visited` is keyed on the *whole* state |
| word transformations one letter at a time | BFS with wildcard-bucket adjacency (`h*t`) to avoid O(n²) comparisons |
| "minimum bus transfers" | BFS over **routes**, not stops |
| jump to equal values | BFS + **clear the value→indices bucket after first use** or it's O(n²) |
| visit all nodes, `n <= 12–20` | BFS/DP over `(node, visitedMask)` |
| strongly connected components | Tarjan / Kosaraju (rare at L4) |

---

## §10 Trees

| Trigger | Branch |
|---|---|
| per-level output, zigzag, right-side view, level width | BFS with a level-size loop; zigzag = reverse or `deque`; width = **index arithmetic** `2*i (+1)` with an offset to avoid overflow |
| validate BST | recurse with `(lo, hi)` bounds — *not* a local parent comparison |
| k-th smallest, "is it a valid BST", "recover a swapped pair" | **inorder** + a `prev` pointer, early exit |
| build a tree from two traversals | index map for O(1) lookup + recursive range split |
| lowest common ancestor, general binary tree | bubble up: `if (left != null && right != null) return root;` |
| LCA in a **BST** | walk down comparing values |
| max path sum / diameter / longest univalue | "return one arm, record both arms" |
| path sums equal to a target, any node to any descendant | **prefix sum on the path** + hash map (LC 560 on a root-to-node path), undo on unwind |
| serialize / deserialize | preorder with explicit null markers |
| "all nodes at distance k" | build a parent map → the tree is now a graph → BFS |
| vertical / diagonal order | collect `(col, row, val)`, sort with a total order |
| answer for every node as root | rerooting: down pass + up pass |
| k-th ancestor, many queries | binary lifting |

---

## §11 Linked lists

| Trigger | Branch |
|---|---|
| the head may change | **dummy node**, always |
| reverse in groups of k | dummy + `groupPrev`, check for k nodes before reversing |
| middle, palindrome, reorder | slow/fast, then reverse the second half, then merge |
| cycle exists | Floyd slow/fast |
| cycle **entry** | Floyd, then reset one pointer to head, advance both by 1 |
| "find the duplicate in an array without modifying it, O(1) space" | **Floyd on the array as a function** `i → a[i]` |
| n-th from end, in one pass | two pointers, `n` apart |
| clone with extra pointers | interleave clone in place, split, O(1) extra |
| merge / add numbers | dummy + carry, don't forget the final carry |
| partition / odd-even split | two separate dummy chains, then join |
| sort a list | merge sort (split with slow/fast) |

---

## §12 In-place index tricks

| Trigger | Branch |
|---|---|
| "values are in `[1, n]`", find missing/duplicate, O(1) space | **value-as-index**: cyclic sort (`swap` to position) or negate-as-visited |
| first missing positive | cyclic sort, then the first `i` with `a[i] != i+1` |
| next lexicographic permutation | find the pivot from the right, swap with the successor, reverse the suffix |
| rotate a matrix 90° | transpose + reverse each row |
| spiral traversal | four moving bounds, `while (top <= bottom && left <= right)` |
| set matrix rows/cols to zero, O(1) space | use row 0 / col 0 as flag storage, handle col 0 separately |
| product of all except self | prefix pass then suffix pass into the same output array |
| rotate an array by k | three reversals |
| remove/dedupe in place | write pointer |
| longest consecutive sequence | hash set, expand only from `x` where `x-1 ∉ set` |
| partition into 3 groups in one pass | Dutch national flag (`low`, `mid`, `high`) |

---

## §13 Design / API

Trigger: a class with methods and stated complexity requirements ("O(1) get and put").

| Requirement | Composition |
|---|---|
| O(1) get + O(1) put + eviction by recency | `HashMap<K, Node>` + hand-rolled doubly linked list (or `LinkedHashMap` with `accessOrder=true`) |
| eviction by frequency | freq → LRU list bucket (`LinkedHashSet`), plus `minFreq`; map key → (node, freq) |
| O(1) insert / delete / **getRandom** | `ArrayList` + `HashMap<val, index>`; delete = swap with last, remove last |
| value at a timestamp | `HashMap<key, List<int[]{time,val}>>` + upper-bound binary search (append-only ⇒ sorted), or `TreeMap.floorEntry` |
| prefix search / autocomplete | trie; cache top-k at each node, or the sentence set per node |
| stream median / top-k | heaps (§4) |
| "recent counter", sliding time window | `queue` of timestamps, pop expired from the front |
| rate limiter / hit counter | ring buffer of buckets |
| iterator / flatten nested | explicit `ArrayDeque` stack, lazily advance in `hasNext()` |
| add/remove/query ranges | `TreeMap<Integer,Integer>` interval store |
| snapshot arrays | per-index `List<int[]{snapId, val}>` + binary search |

State the invariant out loud before coding — for LRU: *"front = most recent; the map always
holds a direct reference to the list node; both operations touch exactly one node."*

---

## §14 Parsing / stack simulation

| Trigger | Branch |
|---|---|
| arithmetic expression, `+ - * /` no parens | keep the **last term** on a stack; `*`/`/` fold into it immediately |
| parentheses in an expression | stack of `(result, sign)` at `(`, or recurse on the substring |
| RPN / postfix | stack, pop two per operator |
| `3[a2[c]]` nested repetition | stack of `(count, prefixString)` |
| nested lists / nested weights | stack or DFS with depth |
| function call logs, exclusive time | stack of active calls + a `prevTime` cursor |
| valid parentheses / min removals | stack or a running counter |
| string → integer | whitespace, sign, digits, then the `Integer.MAX_VALUE/10` overflow guard |
| justify / wrap text | greedy pack per line, then distribute spaces left-heavy; last line left-aligned |
| tokenize versions, paths, IPs | split on the delimiter, compare component-wise, pad the shorter |
| recurring decimal | long division + `remainder → position` map |

---

## Fast triage table

| You read this | You say this |
|---|---|
| "contiguous", all positive | sliding window |
| "contiguous", negatives, exact sum | prefix + hash |
| "exactly K distinct" | atMost(K) − atMost(K−1) |
| "next greater", "span", "warmer" | monotonic stack |
| "sliding window maximum" | monotonic deque |
| "minimize the maximum" | binary search on answer |
| "sorted array", "rotated" | binary search on index |
| "k-th" across sorted structures | heap frontier / binary search on value |
| "median of a stream" | two heaps |
| "merge overlapping", "min rooms" | intervals / sweep |
| "how many ways" | DP (counting) |
| "return all ..." | backtracking |
| "min steps", unweighted | BFS |
| "min cost", weighted | Dijkstra |
| "at most k stops" | Bellman-Ford rounds |
| "prerequisites", "ordering" | topo sort |
| "are these connected / merge groups" | union-find |
| "values in `[1,n]`, O(1) space" | cyclic sort / index-as-hash |
| "design a cache" | hash map + list |
| "evaluate this string" | stack simulation |
| `n <= 20` | bitmask DP or backtracking |
| `n <= 1e9`, answer is a count | math / digit DP / binary search |
