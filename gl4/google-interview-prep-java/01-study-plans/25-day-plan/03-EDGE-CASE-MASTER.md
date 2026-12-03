# Edge Case Master — the audit you run on EVERY problem

Run the 60-second scan before you say "done". Then run the trap table for the pattern you used.
Out loud, in an interview: *"Let me sweep edge cases."* Say what the **code** does for each,
not what you intended.

---

## The 60-second scan

| # | Case | Ask yourself | Typical failure |
|---|---|---|---|
| 1 | **Empty input** `[]` / `""` | does anything index `[0]` or `.back()` before a size check? | UB / crash / wrong sentinel |
| 2 | **Size 1** | do loops that start at `i = 1` ever run? does a two-pointer with `l < r` execute? | returns the initialized garbage, off-by-one |
| 3 | **All elements same** | infinite loop? does dedup skip everything? does a "strictly increasing" check ever fire? | window never shrinks, hangs |
| 4 | **Already sorted** | worst case for quicksort/quickselect pivot; does a greedy degenerate? | O(n²) blowup, TLE |
| 5 | **Reverse sorted** | the other degenerate direction; does the monotonic stack hold all n? | stack of size n (fine, but confirm), wrong bound |
| 6 | **Duplicates** | need `<` or `<=`? does the answer double-count? multiset vs set? | double counting, dedup skipped |
| 7 | **Negatives and zero** | window monotonicity broken? `x / 0`? `log`? does `max` init at `0` hide an all-negative answer? | wrong answer on all-negative input |
| 8 | **`Integer.MIN_VALUE` / `Integer.MAX_VALUE` present** | `Math.abs(Integer.MIN_VALUE)` stays negative; `-Integer.MIN_VALUE` overflows; `Integer.MAX_VALUE + 1` wraps | silent wrong answer |
| 9 | **Overflow in `mid`** | `(lo + hi) / 2` with large bounds | negative mid → crash |
| 10 | **Overflow in sum/product** | `n * maxVal`, `mid * mid`, prefix sums, `dp` accumulation | silent wrong answer |
| 11 | **`k > n`** | early return or clamp? | out-of-bounds, empty heap pop |
| 12 | **`k == 0`** (or `k == 1`) | is the loop `i - k` valid? does "at most 0" mean an empty window? | index `-1`, divide by zero |
| 13 | **Single-char / single-node** | string of length 1, tree with only a root, list with one node | `head.next` on null, no-op reversal wrong |
| 14 | **Init value of the answer** | `Integer.MIN_VALUE` vs `0` vs `nums[0]` | wrong on all-negative / empty |
| 15 | **Last element flushed** | is the final window/group/interval recorded after the loop ends? | drops the last answer |

Anything you cannot answer from the code in 5 seconds is a bug you have not found yet.

---

## Sliding window

| Trap | Symptom | Guard |
|---|---|---|
| Window is **never valid** | returns the init value (0 / `Integer.MAX_VALUE`) | for min-window, return `best == Integer.MAX_VALUE ? 0 : best`; state it explicitly |
| Recording `best` on the wrong side of the shrink | max-window: too small; min-window: too large | **max**-window → record *after* the window becomes valid; **min**-window → record *inside* the shrink loop, before/after `left++` deliberately |
| Shrink is `if` instead of `while` | fails when one step doesn't restore validity | use `while` unless the window shrinks by exactly one per step (fixed-size) |
| Fixed size: removing the wrong index | off-by-one in the frequency map | remove `i - k`, start recording at `i >= k - 1` |
| Map entries never erased | "distinct count" is permanently inflated | `if (cnt.merge(c, -1, Integer::sum) == 0) cnt.remove(c);` — or compare `cnt.size()` only when you erase zeros |
| `maxFreq` never decreased (LC 424) | technically correct, but you must be able to *justify* it | be ready to explain why a stale `maxFreq` is safe |
| `left` allowed to pass `right` | negative length | assert/ensure `left <= right + 1` |
| Sum target with negatives | window logic silently wrong | switch to prefix + hash; say why |
| `atMost(K)` with `K = 0` | must return 0, not the whole array | early return |
| Length arithmetic | `right - left + 1` goes negative when `right < left`; Java ints are signed, so the unsigned-underflow trap does not apply, but the wrong sign still breaks comparisons | `int n = s.length();` once, and check `right >= left` |

---

## Binary search

| Trap | Symptom | Guard |
|---|---|---|
| `lo < hi` vs `lo <= hi` mismatch | off-by-one or infinite loop | pick **one** template and never mix. `while (lo < hi)` + `hi = mid` + `lo = mid + 1` → returns `lo`, no `-1` sentinel needed |
| `(lo + hi) / 2` overflow | negative `mid`, crash | always `lo + (hi - lo) / 2` |
| Infinite loop when `lo == mid` | hangs on the 2-element case | if the update is `lo = mid` you **must** use the upper mid: `lo + (hi - lo + 1) / 2` |
| Wrong answer bounds | the true answer sits outside `[lo, hi]` | `lo` = smallest conceivable (often `1`, or `max(element)` for capacity), `hi` = trivially sufficient (`sum`, `1e9`, `max*n`) — and justify both out loud |
| `hi = n` vs `hi = n - 1` | out-of-bounds read, or a missed "insert at end" answer | insertion-point searches need `hi = n` |
| Feasibility not monotone | binary search is simply invalid | verify: `feasible(x) ⇒ feasible(x+1)`; say it out loud |
| Rotated array with duplicates | the which-half test is ambiguous | when `a[lo] == a[mid] == a[hi]`, shrink both ends (`lo++, hi--`) → O(n) worst case; mention it |
| `mid * mid` in the predicate | overflow | `long`, or compare via division |
| First vs last occurrence | returns any match | write lower-bound/upper-bound semantics explicitly; don't "search then linear-scan" |
| Found-nothing case | returns a valid-looking index | after the loop, verify `lo < n && a[lo] == target` |
| Answer search on a `double` | infinite loop | fixed iteration count (100) or an epsilon, and say which |

---

## Dynamic programming

| Trap | Symptom | Guard |
|---|---|---|
| Row/col 0 not initialized | garbage propagates through the whole table | write the base row/col before the main loops; state what `dp[0][j]` *means* |
| Off-by-one between `dp` index and array index | classic `s[i-1]` vs `s[i]` confusion | fix a convention: `dp` is size `n+1`, `dp[i]` = first `i` chars, so the char is `s[i-1]`. Say it aloud once, then never deviate |
| Zero items / zero capacity | wrong base case | `dp[0] = 1` for counting (one empty way), `dp[0] = 0` for min-cost |
| `Integer.MAX_VALUE` sentinel + addition | `Integer.MAX_VALUE + cost` overflows to negative → looks optimal | guard `if (dp[j] != Integer.MAX_VALUE)` before adding, or use `Integer.MAX_VALUE / 2`, or `long` |
| 0/1 knapsack iterated ascending | items reused → unbounded answer | iterate capacity **descending** for 0/1 |
| Combination vs permutation loop order | count is wrong by a large factor | coins outer = combinations; target outer = permutations |
| Unreachable states counted | includes impossible answers | keep a separate "reachable" flag or a sentinel you check |
| Substring vs subsequence | LCS logic returns too-large answers | substring must **reset to 0** on mismatch, and the answer is a global max, not `dp[n][m]` |
| Interval DP loop order | reads uncomputed cells | loop by increasing **length**, not by `i` |
| Rolling array not cleared | stale values from the previous row | either clear it, or verify every cell is unconditionally overwritten |
| Answer read from the wrong cell | plausible but wrong number | for "ending at i" DP the answer is `max(dp[i])`, not `dp[n-1]` |
| Modulo forgotten / applied late | overflow before the mod | `(a + b) % MOD` at every accumulation; subtraction needs `(a - b + MOD) % MOD` |
| Empty string / `n = 0` | table loops never execute | make sure the answer cell is still valid |
| Memo initialized with a reachable value | `-1` sentinel collides with a real answer of `-1` | use a separate `visited` array or `Integer.MIN_VALUE` |

---

## Graphs

| Trap | Symptom | Guard |
|---|---|---|
| **Disconnected** graph | only one component processed | loop all nodes as potential DFS/BFS starts; the answer may be a count of components |
| Single node, zero edges | wrong for "is connected"/"is a tree" | `n == 1` → connected, 0 edges required for a tree |
| Self-loop `u == u` | undirected cycle detection breaks; degree counting off | decide and state whether self-loops exist |
| Multi-edges | union-find "redundant edge" logic, degree counts | ask |
| **Cycle** in a supposedly-acyclic graph | infinite recursion / topo output shorter than `n` | topo: `if (order.size() != n) return new int[0];` |
| `visited` marked at pop, not push (BFS) | the same node queued many times → TLE/near-infinite | mark visited **when pushing** |
| Dijkstra with a stale heap entry | wrong distances or extra work | `if (d > dist[u]) continue;` after popping |
| Dijkstra with negative weights | silently wrong | Bellman-Ford instead |
| Dijkstra for "≤ k edges" | wrong: it prunes cheap-but-long prefixes | Bellman-Ford over exactly `k+1` rounds |
| Bellman-Ford in-place relaxation | one round leaks into the next → too many edges used | relax from a **snapshot copy** of `dist` each round |
| **Unreachable target** | returns garbage or `Integer.MAX_VALUE` | explicit `dist[t] == INF → return -1` |
| Grid bounds | out-of-range access | one `inBounds(r, c)` lambda, used everywhere |
| Grid mutation as `visited` | you destroyed the input the caller needed | ask if in-place is allowed; otherwise a separate `visited` |
| Multi-source BFS with one source pushed | wrong distances | push **all** sources at level 0 before the loop |
| Level counting | off-by-one in path length | fix a convention: number of **nodes** vs number of **edges**, and say which |
| Recursion depth | stack overflow at `n = 1e5` (a path graph) | iterative BFS/DFS with an explicit stack, or say you'd raise the limit |
| `visited` keyed on position when the state is richer | revisits/wrong answer in keys/fuel/mask problems | key `visited` on the **entire** state tuple |
| Topo with a prefix violation (Alien Dictionary) | `"abc"` after `"ab"` is invalid ordering | detect: longer word before its own prefix → return `""` |
| Union-find without path compression + by size | O(n) per op → TLE | both, always |
| Union-find on strings | wrong grouping | map string → int id first |

---

## Linked lists

| Trap | Symptom | Guard |
|---|---|---|
| The head changes | lost list, or the caller keeps a stale head | **dummy node** whenever the head can move; return `dummy.next` |
| Single node | `head.next->...` null deref | check `!head || !head.next` up front |
| Even vs odd length | slow/fast lands on a different "middle" | pick a convention (`while (fast && fast.next)` = second middle) and verify on `[1,2]` and `[1,2,3]` |
| `len % k != 0` in k-group reverse | the tail gets reversed when it shouldn't | count `k` nodes ahead first; if fewer, leave the remainder as-is |
| Dangling `next` after rewiring | cycle in the output → infinite loop when printing | explicitly null-terminate the tail |
| Cycle created accidentally | tests hang | after reordering/partitioning, set `tail.next = null` |
| Two-pointer `n` from the end where `n == len` | removing the head | dummy node makes this uniform |
| Not advancing before comparing (dedup) | skips or keeps the wrong node | `while (cur.next && cur.next.val == ...)` on `prev`, not `cur` |
| Final carry (add two numbers) | drops the leading digit | after the loop, `if (carry) append(carry)` |
| Reusing a node in a clone | aliasing bugs | map old→new, or interleave |
| Modifying while iterating | lost pointers | always cache `ListNode* nxt = cur.next;` before rewiring |

---

## Strings

| Trap | Symptom | Guard |
|---|---|---|
| **Empty pattern** / empty string | matcher returns wrong, or crashes | `""` matches `""`; `""` vs `"a*"` is true — check your regex/wildcard base row |
| **Leading zeros** | `"0"`, `"012"`, `"00"` accepted or rejected wrongly | ask; usually `"0"` alone is valid, `"01"` isn't (Decode Ways, Restore IP) |
| `'0'` in Decode-Ways-style problems | `"10"`, `"100"`, `"06"` | a single `'0'` is never decodable alone; `"X0"` only valid for `X ∈ {1,2}` |
| **Sign handling** | `"-"`, `"+"`, `"+-2"`, sign after digits | exactly one optional sign, only at the front (atoi) |
| Whitespace | leading spaces, interior spaces, tabs | strip leading only, stop at the first invalid char |
| All-same characters | window never shrinks, palindrome expansion is O(n²) | verify `"aaaa"` explicitly |
| `char` arithmetic with non-lowercase | negative or out-of-range index into `int[26]` (`ArrayIndexOutOfBoundsException`) | verify the charset assumption; use `HashMap` if unsure |
| `char` outside `'a'..'z'` | `s.charAt(i) - 'a'` is negative or too large for non-lowercase input | bounds-check the index or use a map |
| Empty string with `length() - 1` | `s.length() - 1` is `-1` on an empty string (Java ints are signed, so no wraparound), and `s.charAt(-1)` throws | guard `n == 0` first; `int n = s.length();` once |
| `substring` cost | O(n) copy inside a loop → O(n²) | pass indices, not substrings |
| Case sensitivity / punctuation | palindrome checks | ask, then filter explicitly |
| Unicode / multibyte | naive index math wrong | ask; assume ASCII only if confirmed |
| Building a result with `+=` in reverse | reversed output | build then `reverse(s.begin(), s.end())` |

---

## Intervals

| Trap | Symptom | Guard |
|---|---|---|
| **Do `[1,2]` and `[2,3]` overlap?** | merges too much or too little | **ask.** Merge-intervals usually yes (touching merges → `start <= back().end`); meeting-rooms usually no (a room frees at the end time → `start >= end` is fine) |
| Sorting by start vs by end | greedy gives a suboptimal count | max-non-overlapping → sort by **end**; merging → sort by **start** |
| Sweep-line tie between a start and an end at the same coordinate | over- or under-counts concurrency | process ends before starts when touching is allowed; state the choice |
| Zero-length interval `[5,5]` | division/greedy edge | ask if allowed |
| Empty input | `list.get(list.size() - 1)` on empty list → `IndexOutOfBoundsException` | guard |
| Single interval | loop from `i = 1` never runs | make sure it's already in the result |
| Unsorted input assumed sorted | wrong merges | sort unless the problem guarantees order (Insert Interval doesn't need it) |
| Modifying while merging | index invalidation | build a fresh output list |
| `end` inclusive vs exclusive | off-by-one everywhere | fix it once, in the clarify phase |

---

## Math

| Trap | Symptom | Guard |
|---|---|---|
| **Divide by zero** | crash / UB | explicit guard; for `x / 0` in a calculator, ask what's expected |
| `Integer.MIN_VALUE / -1` | overflows (wraps back to `Integer.MIN_VALUE`) | special-case it: return `Integer.MAX_VALUE` (LC 29's specified behavior) |
| `Math.abs(Integer.MIN_VALUE)` / `-Integer.MIN_VALUE` | stays `Integer.MIN_VALUE` (negative) | cast to `long` first: `long a = Math.abs((long) x);` |
| **Negative modulo in Java** | `-7 % 3 == -1`, not `2` (use `Math.floorMod(x, m)`) | normalize: `((x % m) + m) % m` — every prefix-mod problem needs this |
| Integer division truncates toward zero | `-7 / 2 == -3`, not `-4` | for floor division on negatives, adjust manually |
| Ceiling division | wrong by one | `(a + b - 1) / b` for positive `a, b`; never `ceil(a * 1.0 / b)` with big ints |
| Overflow before the check | `x * 10 + d` wraps | check **before** multiplying: `if (res > Integer.MAX_VALUE / 10 \|\| (res == Integer.MAX_VALUE / 10 && d > 7)) overflow;` |
| `Math.pow` on ints | floating error → `999` instead of `1000` | write fast exponentiation with `long` |
| Fast pow with a negative exponent | infinite loop / wrong | `x^-n = 1 / x^n`, and `n = -Integer.MIN_VALUE` needs `long` |
| Floating comparison | `==` on doubles | epsilon, or avoid floats entirely |
| `Math.sqrt` precision | off-by-one on perfect squares | verify `r*r <= n < (r+1)*(r+1)` with `long` |
| Signed overflow wraps silently in Java (no exception) | "impossible" values, wrong answers | `long`, or `Math.addExact`/`multiplyExact` to fail loudly; `>>>` / `Integer.toUnsignedLong` when you *want* unsigned behavior (bit tricks) |
| Left shift of a signed int by ≥ 31 | UB | `1LL << k` |
| `n = 0` in bit counting / digit counting | loop never runs, or answers 1 instead of 0 | verify `0` explicitly |
| Reversing digits overflows | `1534236469` | overflow check per step, or accumulate in `long` then bound-check |

---

## Signed-off checklist

Before "I'm done", you should be able to say all five:

1. Empty and size-1 both return the right thing — I traced them.
2. Every accumulator that can exceed `2^31` is `long`.
3. Every loop bound and every array index is provably in range.
4. The example produces the hand-computed answer under a real trace.
5. The three pattern-specific traps above are handled in code, not just mentioned.
