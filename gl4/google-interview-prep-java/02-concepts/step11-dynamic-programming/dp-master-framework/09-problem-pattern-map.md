# Problem → Pattern Map (Complete DP List Coverage)

> Every problem from your list, grouped by pattern: key insight + the trap that costs it.
> Toolkit column references this framework; "graph fw" = graph-master-framework.
> **Drill**: cover the middle column, classify from the title alone, verify.

---

## A. Linear recurrences & simple 1D (Toolkit 01 §1)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 70 Climb / 509 Fib / 1137 Tribonacci | two/three-term recurrence, O(1) space | — |
| 746 Min Cost Climbing | dp from step i-1/i-2 | answer min(dp[n-1], dp[n-2]) |
| 91 Decode Ways | 1-digit + 2-digit branches | '0': alone invalid, "10"/"20" only pairs |
| 2466 Count Good Strings | climb with steps {zero, one}, sum range [low, high] | mod on accumulation |
| 118/119 Pascal | row recurrence | 119 in-place: update RIGHT to LEFT (0/1 trick!) |
| 338 Counting Bits | dp[i] = dp[i>>1] + (i&1) | — |
| 264 Ugly II | three merge pointers ×2 ×3 ×5 | advance ALL pointers on tie |
| 823 Trees With Factors | sort; dp[v] = Σ dp[a]·dp[b] over factor pairs | ll; hash value→dp |
| 396 Rotate Function | F(k) = F(k-1) + S − n·a[n−k] | derive, don't recompute |
| 799 Champagne Tower | simulate: overflow = max(0, (pour−1)/2) to both children | cap query at 1.0 |
| 418 Sentence Screen | per starting-word: words fitted in one row (memo) then loop rows | precompute fits[startWord] |
| 2571 Reduce to 0 | dp/greedy on binary: runs of 1s → ±1 at boundaries | "11" run: add 1; single 1: subtract |

## B. Robber family (Toolkit 01 §2)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 198 Robber | skip/take pair | — |
| 213 Robber II | circular → two linear runs (drop first / drop last) | n==1 |
| 740 Delete & Earn | group by value, robber over adjacent VALUES | gap > 1 → both states free |
| 3186 Spell Casting | same with gap ≤ 2 exclusion; sorted values | ll sums; binary search back |
| 2597 Beautiful Subsets | residue-mod-k chains; robber-COUNT per chain; multiply | subtract empty set; count ways not max |
| 2320 Houses on Street | fib-count squared (two sides independent) | mod square |
| 1388 Pizza 3n | circular constraint + EXACTLY n/3 picks: dp[i][k] two cases | count dimension is mandatory |
| 2560 Robber IV | binary search capability x + greedy count(a[i] ≤ x, skip next) ≥ k | it's not table DP |
| 3165 Non-adjacent + updates | segment tree of 2×2 robber matrices | merge boundary rule (graph of states) |

## C. Kadane & run family (Toolkit 01 §3, §5)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 53 Max Subarray | extend or restart | init with a[0] (all negative) |
| 152 Max Product | track max AND min ending here | swap on negative; ll |
| 918 Circular | max(kadane, total − minSubarray) | all-negative → plain kadane |
| 1749 Max Abs Sum | max prefix − min prefix | prefix includes 0 |
| 1186 One Deletion | 2-state kadane (deleted? yes/no) | must be non-empty |
| 1191 K-Concat | kadane(2 copies) + (k−2)·total if total>0 | k==1; mod; ll |
| 978 Turbulent | two states (last cmp up/down) | equal resets to 1 |
| 1911 Alternating Subseq Sum | two states (next op +/−) over SUBSEQUENCE | greedy = sum of rises also works |
| 3640 Trionic II | phase kadane: up→down→up strict | phase transitions need length ≥ 1 each |
| 2771 Two-Array Non-decreasing | dp1/dp2 ending with a1[i]/a2[i] | 4 cross comparisons |
| 3738 Replace One Element | run DP with "replacement used" state | replacement bridges two runs |
| 487 / 1493 Ones with flip/delete | sliding window (≤1 zero) | 1493 must delete: answer window−1 |
| 845 Longest Mountain | up[i]/down[i] runs, join at peaks | both sides ≥ 1 |
| 413 Arithmetic Slices | run length r adds r slices | contribution not enumeration |
| 2110 Smooth Descent | descent run length adds r | ll |
| 1524 Odd-Sum Subarrays | prefix parity counts (odd·even pairs) | count both parities incl. empty prefix |
| 898 Bitwise ORs | set of distinct ORs ending at i (≤ 30) | set collapses duplicates — that's the bound |
| 3147 Mystic Dungeon | suffix sums stepping k | answer max over all starts |
| 2100 Good Days to Rob | non-increasing / non-decreasing run arrays | day needs BOTH sides |
| 1014 Sightseeing Pair | running best of a[i]+i vs a[j]−j | one pass |
| 689 Three Subarrays | window sums + best-left[i], best-right[i] argmax tables | lexicographic tie: take smallest index |
| 1537 Max Score | two pointers; segment sums between COMMON values | duplicates within one array |
| 2163 Min Diff After Removals | prefix min-sum (heap of n smallest), suffix max-sum; scan split | remove exactly n; ll |
| 3434 Max Frequency After Op | for each v: kadane on (+1 if a[i]==v, −1 if a[i]==k) | answer adds count(k); v==k case |
| 3410 Remove One Value's Occurrences | kadane variant per removable value (segment-tree assisted) | removal removes ALL occurrences |
| 1526 Min Increments to Target | Σ max(0, a[i] − a[i−1]) + a[0] | pure contribution, no table |
| 3229 Min Ops to Target | same rises idea on (target − nums) with sign split | positive and negative parts separate |
| 2263 Non-decreasing or Non-increasing | dp over previous kept value (compress values) or slope trick | try both directions |

## D. Jump / reach (Toolkit 01 §4, §8)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 55 Can Jump | greedy farthest | gap check i > reach |
| 45 Jump II | layered greedy (BFS layers) | loop to n−2 only |
| 1871 Jump VII | window count of reachable in [i−maxJ, i−minJ] | prefix counts, s[0]=='0' given |
| 1340 Jump V | memoized DAG (only to lower values within d) | visibility blocked by ≥ heights |
| 403 Frog Jump | dp[stone] = set of jump sizes | first jump must be 1 |
| 975 Odd Even Jump | process from END; TreeMap for next-≥ / next-≤ (ceilingKey / floorKey); two boolean arrays | odd jumps use ceilingKey(≥), even use floorKey(≤) |
| 1696 Jump VI | dp + deque window max | negative values: cannot greedy |
| 1425 Constrained Subseq Sum | dp[i] = a[i] + max(0, window max) | max(0,·) allows restart; answer anywhere |

## E. Stock state machines (Toolkit 01 §7)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 121 Stock I | min price so far | one pass |
| 122 Stock II | sum positive deltas | — |
| 123 / 188 Stock III/IV | buy[j]/sell[j] per transaction count | k ≥ n/2 → unlimited shortcut |
| 309 Cooldown | 3 states: hold / justSold / free | use previous-day values (temp vars) |
| 714 Fee | 2 states, fee on sell | — |
| 3573 Stock V | 3 states {flat, long, short} × k transactions | short: sell first buy later; ll |

## F. Grid DP (Toolkit 02)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 62 / 63 Unique Paths | count with obstacles | start/end blocked → 0 |
| CSES Grid Paths I | same + mod | — |
| 64 Min Path Sum / 120 Triangle / 931 Falling | min over parents | triangle: bottom-up row |
| 1289 Falling II | top-2 of previous row | best vs second by column |
| 174 Dungeon | REVERSE dp + clamp at 1 | surplus doesn't carry |
| 2435 Sum Divisible by K | mod dimension | negative mod fix |
| 2510 Path Equal 0/1 | feasibility with count dimension (or parity prune) | path length fixed m+n−1 |
| 741 Cherry Pickup | two walkers forward, (r1,c1,r2) derive c2 | same cell once; result < 0 → 0 |
| 1463 Cherry II | (row, c1, c2), 9 moves | skip unreachable states |
| 3363 Max Fruits | 3 walkers; diagonal fixed; two mirrored side walkers with region bounds | symmetry halves work |
| 2684 Max Moves | column-by-column reachability, strictly increasing | start from any row of col 0 |
| 3418 Robot Earning | min/max grid with sign values | ll |
| 3651 Teleportations | grid + cost-budget layer (or Dijkstra) | teleport = 0-cost to smaller values |
| 221 Maximal Square | min-of-3 + 1 | answer side² |
| 1277 Count Squares | same dp; SUM the table | two problems one recurrence |
| 85 Maximal Rectangle / 1504 Count Submatrices | histogram heights per row + monotonic stack | heights reset on 0 |
| 1937 Points With Cost | per row: left/right sweeps carrying best ± column distance | no inner O(n) max |
| 3459 V-Shaped Diagonal | memo (cell, diag dir, turned?, expected char) | one clockwise turn only |
| 1444 Cutting Pizza | dp[r][c][cuts] + 2D suffix-count of apples | piece must have ≥1 apple both sides |
| 3599 Partition Min XOR | dp[i][k] = min over j of max(dp[j][k−1], xor(j..i]) | prefix xor; minimize the MAX |
| CSES Minimal Grid Path | layer-by-layer greedy: keep only min-char cells per anti-diagonal | not DP-table; frontier prune |
| 2050/1857/329/542/1162/2556 | routed to graph framework | see section U |

## G. Knapsack & subsets (Toolkit 03)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 322 Coin Change / CSES Minimizing Coins | unbounded min, forwards | INF/2; −1 conversion |
| 518 Coin Change II / CSES Coin Combinations II | combinations: COINS OUTER | loop order! |
| 377 Comb Sum IV / CSES Coin Combinations I / CSES Dice Combinations | permutations: AMOUNT OUTER | ll (377 overflow) |
| 279 Perfect Squares | unbounded coins {1,4,9…} | BFS also fine |
| 343 Integer Break | unbounded product (or math: all 3s) | n=2,3 specials |
| CSES Removing Digits | dp[n] via digit subtraction | greedy max digit also works |
| 650 Two Keys | sum of prime factors | factorize |
| 2787 Sum of Powers | 0/1 count over x-th powers | backwards; mod |
| 416 Partition Equal | subset-sum total/2 | odd total early out |
| 494 Target Sum | P = (S+T)/2 count | parity + |T|>S guards |
| 1049 Last Stone II | S − 2·bestSum(≤S/2) | subset feasibility scan |
| 1262 Divisible by Three | dp[mod3] max sum | init {0, −INF, −INF} |
| 474 Ones and Zeroes | two capacities, both backwards | count 0s/1s once per string |
| 2742 Painting Walls | capacity = walls covered, clamp at n | covered = 1 + time[i] |
| 956 Tallest Billboard | dp on DIFFERENCE → taller-side height | map states; skip copies |
| 1155 Dice Rolls | bounded counting (k faces per die) | dp[d][target]; mod |
| CSES Book Shop | 0/1, budget backwards | classic |
| CSES Money Sums | bitset shift-OR | collect set bits |
| CSES Two Sets II | count subsets to n(n+1)/4 over values 1..n−1 (fix n's side) | parity check; fixing one element avoids /2 |
| 805 Same Average | (count, sum) feasibility: k·S % n == 0 and subset (k, k·S/n) | bitset per count |
| 2035 Min Sum Difference | meet-in-middle, per-count sorted half-sums | binary search complement |
| 1755 Closest Subsequence | meet-in-middle | both neighbors of the lower-bound index |
| 871 Refueling | dp[stops] = farthest distance (value/index swap) | or max-heap greedy |
| 2188 Race | best[x] one-tire consecutive laps (≤ ~18), then unbounded + changeTime | lap costs multiply; ll |
| 3366 Min Array Sum | dp[i][ops1][ops2] with min | halve rounds down; op order on same element |
| 3489 Zero Array IV | per index: earliest k with subset of applicable query values == nums[i] | answer = max over indices |
| 3685 Capped Subsequence Sums | subset sums with values min(x, k), incremental per k | reuse smaller-k tables |
| 3592 Inverse Coin Change | reconstruct denominations: scan s ascending; count[s]>expected → s is a coin, fold | it's knapsack deconvolution |
| 1723 Min Time Jobs | binary search + pruned DFS, or dp[mask] over submask buckets | submask enumeration 3^n |
| 2850 Spread Stones | min-cost assignment surplus→zero cells (≤9 cells: permutation/bitmask) | Manhattan distance |
| CSES Elevator Rides | dp[mask] = {rides, lastWeight} lexicographic pair | pair min is the trick |

## H. LIS family (Toolkit 04 §1)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 300 LIS / CSES Increasing Subsequence | patience lower bound (binary search) | strict vs non-strict |
| 673 Number of LIS | (len, cnt) pairs O(n²) | reset vs accumulate |
| CSES Increasing Subsequence II | count via BIT over compressed values | mod; prefix sums |
| 354 Envelopes | sort (w asc, h DESC), LIS on h | the DESC tie-breaker |
| 1691 Cuboids | sort dims within cuboid, sort all, LIS 3-condition | can rotate → sort dims |
| 368 Divisible Subset | sort; divisibility LIS + parents | reconstruct |
| 1048 String Chain | dp by length; delete-one predecessor hash | words up to 16 chars |
| 2501 Square Streak | chain dp x → x² via hash | streak ≥ 2 |
| 1626 Best Team | sort (age, score); max-sum LIS | equal ages any order |
| 960 Delete Columns III | dp[j] over column pairs all-rows non-decreasing | answer = n − best kept |
| 1671 Mountain Removals | LIS ending[i] + LDS starting[i], both ≥ 2 | n − max(l+r−1) |
| 2407 LIS II | segment tree range-max over values [v−k, v−1] | value compression |
| 1218 Fixed Difference | dp[x] = dp[x−d] + 1 hash | O(n) |
| 1027 Any Difference | dp[i][diff] (offset array 1001) | diff range ±500 |
| 446 Arithmetic Slices II | cnt[i][d] sums (cnt[j][d] + 1); answer sums cnt[j][d] | ll diffs; count "weak" then subtract pairs |
| 873 Fibonacci Subseq | dp[{j,i}] = dp[{k,j}] + 1, k by value hash | len ≥ 3 else 0 |
| 3409 Decreasing Adjacent Diff | dp[value][diff] with suffix maxima | diff monotonicity |
| 2311 Binary Subseq ≤ K | take ALL zeros + greedy ones from the right | leading-zero freedom |
| 1395 Count Teams | per middle: smaller-left × greater-right + inverse | O(n²) fine; BIT for large |
| CSES Mountain Range | sort by height; dp = 1 + best over visible peaks (range max segment tree) | visibility interval per peak |
| CSES Projects | weighted scheduling → section M | — |

## I. LCS / alignment / matching (Toolkit 04 §2–4)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 1143 LCS / CSES LCS | classic grid | CSES: reconstruct string |
| 72 Edit / CSES Edit Distance | 3-op grid | base rows i/j |
| 583 Delete to Equal | n + m − 2·LCS | — |
| 712 ASCII Delete | weighted LCS | sum codes not counts |
| 1035 Uncrossed | LCS on ints | — |
| 1092 Shortest Common Supersequence | n + m − LCS, walk table to build | emit non-LCS chars while walking |
| 718 Repeated Subarray | CONTIGUOUS: mismatch resets 0 | answer = max cell |
| 1062 Longest Repeating Substring | dp[i][j] reset-style over i<j (or binsearch+hash) | O(n²) memory |
| 1458 Max Dot Product | LCS-style, must take ≥1 pair | init −INF; single best pair |
| 115 Distinct Subsequences | count embeddings, j backwards | ull/ll overflow |
| 1639 Form Target | per-column char counts × dp[j−1] | columns outer, j backwards |
| 3316 Max Removals | dp[i][j] max deletions keeping pattern match | removable-set membership |
| 97 Interleaving | 2D bool | length sum check first |
| 392 Is Subsequence | two pointers | — |
| 727 Min Window Subsequence | forward match then backward shrink (or dp of start indices) | leftmost shortest |
| 792 Matching Subsequences | buckets of iterators by next-needed char | advance buckets per char |
| 10 Regex | '*' looks back 2 | empty-s base row |
| 44 Wildcard | '*' = empty or absorb | leading '*'s base |
| 1668 Max Repeating | dp[i] = dp[i−len] + 1 on match | overlap by word length |
| 466 Count Repetitions | per-start next-state + counts; cycle detection | loop structure, not per-char sim |
| 2573 String With LCP | letter groups from lcp>0; verify lcp[i][j] = lcp[i+1][j+1]+1 | must fully verify; ≤26 letters |
| 3333 Original Typed II | run-length groups; count with ≥k constraint via complement + prefix sums | subtract <k instead of counting ≥k |

## J. Palindromes & string structure (Toolkit 04 §5, §7)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 5 Longest Pal Substring | expand 2n−1 centers | even centers |
| 647 Count Pal Substrings | expand and count | — |
| 516 LPS | interval dp | i descending, j ascending |
| 1312 Min Insertions | n − LPS | — |
| 3472 LPS ≤ k ops | interval + k dimension, pair cost | cost = min cyclic distance if defined so |
| 132 Pal Partition II | pal table + cut dp | pal[i][j] first, O(1) checks |
| 131 Pal Partition (list) | backtracking over pal table | output, not count |
| 730 Distinct Pal Subseq | interval with duplicate-end 3-case | count DISTINCT, mod |
| 2484 Count Pal Subseq (len 5) | per middle: prefix×suffix 2-char pattern counts | 26² patterns; suffix update order |
| 2002 Two Pal Subsequences | bitmask (n ≤ 12): LPS per mask, max product of disjoint | enumerate mask + submask/complement |
| 3503/3504 Pal After Concat | expand across boundary over (i, j) pairs | I small (brute ok), II needs O(n·m) |
| 940 Distinct Subseq II | doubling − last-occurrence | subtract before mod |
| 1987 Unique Good Subseq | ends0/ends1 counts, "0" handled once | no leading zeros except "0" |
| 3351 Sum of Good Subseq | hash dp: cnt[v], sum[v] from v±1 | sum transition = sum±1·cnt |
| 467 Wraparound | per-letter longest run ending with that letter | take MAX per letter then sum |
| 1531 String Compression II | dp[i][k] delete/keep runs; run-length digit jumps 1→2→10→100 | group equal chars |
| 3686 Stable Subsequences | counting with last-two-parity state | dp[last][run] |
| 32 Longest Valid Parens | stack of indices (or dp[i] looking back) | base −1 in stack |
| 678 Valid Paren String | greedy lo/hi open-count range | clamp lo at 0 |
| 2645 Min Additions "abc" | count pattern breaks (greedy) | not a table |
| 926 / 1653 Monotone / Balanced | ones-so-far vs flip/delete counter | one pass |
| 1888 Min Flips Alternating | double the string, window mismatches vs "0101…" | compare both targets |
| 3389 Frequencies Equal | dp over 26 letters, states (deleted / kept-at-f) with adjacent op sharing | ops can serve two letters |
| 3747 Distinct After Removing Zeros | combinatorial distinct-string counting | dedupe by structure not enumeration |

## K. Word break & partition-cost (Toolkit 05 §3; 04 §6)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 139 Word Break | dp[i] over dict suffixes | cap lookback at maxWordLen |
| 140 Word Break II | memo DFS + bool-dp prune | exponential output ok |
| 2707 Extra Characters | dp[i] = dp[i−1]+1 or dict jump | substring cost — use hashing/trie if big |
| 2369 Valid Partition | dp with 3 segment rules (==2, ==3 equal, consec 3) | exact rules only |
| 1043 Partition Max Sum | window ≤ k, cost len·max | running max inside |
| 1416 Restore Array | segments forming numbers ≤ k | leading zeros; ll parse cutoff |
| 1105 Bookcase Shelves | shelf = segment ≤ width, cost = max height | dp over books |
| 1335 Job Difficulty | EXACTLY d segments, cost = max | n < d → −1 |
| 410 Split Largest Sum | binary search + greedy count (or dp[i][k]) | know both |
| 2616 Minimize Max Diff Pairs | binary search + greedy adjacent pairs on sorted | pairs skip next index |
| 1478 Mailboxes | cost[l][r] = median deviation; partition into k | precompute costs |
| 2463 Robots & Factories | sort both; dp robot i → factory j intervals | suffix/limit dimension |
| 3578 Partitions maxmin ≤ k | dp[i] = Σ dp[j] over valid last-segment starts; window via deques | count, mod; monotonic window of starts |
| 3538 Merge Travel Time | dp[pos][sign-posts kept][merges] carrying speed | speed determined by kept posts |
| 3469 Min Cost Remove Elements | dp over suffix with pinned smallest front elements | first-3 choice structure |
| 1525 Good Splits | prefix/suffix distinct counts | not a table — two sweeps |
| CSES Rectangle Cutting | dp[w][h] min cuts over all splits | w==h → 0 |

## L. Interval DP & construction (Toolkit 05 §1–2)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 312 Burst Balloons | LAST balloon in (l, r) | virtual 1s at ends |
| 1039 Triangulation | last triangle on edge (l, r) | — |
| 1130 Leaf Values | interval merge max-leaf product (or greedy stack) | know the O(n) stack too |
| 1547 Cut Stick | dp over cut indices + segment length | add 0 and n |
| 1000 Merge Stones | stride k−1 splits; fuse when (len−1)%(k−1)==0 | feasibility gate first |
| 546 Remove Boxes | dp[l][r][k] carried same-color count | defer-the-run transition |
| 664 Strange Printer | merge stroke when s[k]==s[r] | dedupe adjacent equal chars first helps |
| 87 Scramble | memo (i, j, len), split + swap/no-swap | 3D, top-down skips states |
| 96 Unique BSTs | Catalan product | — |
| 95 Unique BSTs II / 894 Full Binary Trees / 241 Ways to Parenthesize | construct per interval, cross product | memo intervals; 894 odd n only |
| 1563 Stone Game V | interval + prefix sums, best-split | see game section for scoring |
| 3593* (tree) | routed to graph fw | — |
| CSES Removal Game | game interval diff | reconstruct score from diff |

## M. Scheduling: sort + binary search DP (Toolkit 05 §4)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 1235 Job Scheduling / CSES Projects | sort by end; dp + upper bound (binary search) | touching allowed? bound choice |
| 2054 Two Events | suffix max of dp + binary search | plus-one on end times |
| 1751 Events II | ≤ k dimension | dp[i][k] |
| 983 Min Cost Tickets | dp over days, 3 lookbacks | non-travel days copy dp[d−1] |
| 1024 Video Stitching / 1326 Taps / 45 | interval covering GREEDY layers | it's not knapsack |
| 435 Non-overlapping | greedy by end time | unweighted → never DP |
| 2140 Brainpower | suffix take/skip with jump | clamp jump |
| 2327 Secret | window sums over share-days | delay/forget boundaries |

## N. Counting & state machines & profile (Toolkit 06 §1, §3, §6)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 276 Paint Fence | same/diff pair states | n==1 |
| 256 Paint House | 3-state min per row | — |
| 1473 Paint House III | dp[house][color][groups] | pre-painted skip; INF filter |
| 552 Attendance II | 6 states (A count × trailing L) | matrix power for huge n |
| 790 Domino Tromino | dp[i]=2dp[i−1]+dp[i−3] | derive via partial states |
| 935 Knight Dialer | digit move graph counting | 5 has no moves |
| 1641 Sorted Vowels | dp[len][last] or C(n+4,4) | — |
| 357 Unique Digits | 9·9·8·… permutations | n>10 caps |
| 1359 Pickup/Delivery | multiply (2i−1)·i | pure formula |
| 629 K Inverse Pairs | windowed sum dp[n][k] | subtract dp[n−1][k−n] guard |
| 1420 Build Array (K comparisons) | place-new-max split; prefix sums over value dim | cost+1 on new max |
| 3250 Monotonic Pairs I | dp[i][v] with prefix sums | arr constraint v ≤ a[i] |
| 3193 Count Inversions | dp[i][inv] window sums + requirement checkpoints | reset to exact at checkpoints |
| 3320 Winning Sequences | dp[i][diff clamped][last] | clamp diff to ±n window |
| 3343 Balanced Permutations | digit-count knapsack (sum split) × multinomials | divide by duplicate factorials via inverse |
| 3129 Stable Binary I | dp[z][o][last] with run-limit jumps | prefix-sum the limit window |
| 1787 XOR Segments Zero | groups mod k; per group best-freq keep; dp over 2^10 values or freq shortcut | "change whole group" fallback transition |
| 2572 Square-Free Subsets | primes ≤ 19 mask counting; 1s separate ×2^cnt | value 1 multiplicity |
| 996 Squareful Arrays | bitmask dp[mask][last] with square-pair edges | dedupe equal values (sort + skip) |
| 2338 Ideal Arrays | divisor chains: Π C(n−1+e, e) per prime exponent | combinatorics not table |
| 1931 Painting Grid | profile: valid column patterns + compatibility | pattern count ≤ 3·2^(m−1) |
| 2184 Sturdy Wall | row patterns (joint masks) DFS + no shared joints | width−1 joints only |
| 1349 Max Students | dp[row][mask] submask enumeration | broken seats + diagonal rule |
| CSES Counting Towers | 2-state column recurrence | derive the 2×2 coefficients |
| CSES Counting Tilings | broken-profile fill | out-mask semantics |
| CSES Array Description | dp[i][v] neighbors ±1 | sentinel borders |
| 3287 Max Sequence Value | prefix dp[i][j] = set of ORs using j picks; combine with suffix at split | bitset-of-ORs per (i, j) |
| 465 Account Balancing | net balances; max zero-sum groups via submask dp; ans = cnt − groups | drop zero balances first |
| 351 Android Unlock | DFS with visited mask + skip-over rules; ×4 symmetry | middle-cross pairs table |

## O. Digit DP (Toolkit 06 §4)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| CSES Counting Numbers | no equal adjacent digits | f(b) − f(a−1); a=0 edge |
| 233 Digit One | carry count of 1s in state/return | position-math alternative |
| 600 No Consecutive Ones | bits, last-bit state | answer includes n itself check |
| 788 Rotated Digits | state: has {2,5,6,9}; reject {3,4,7} | count good ≤ n |
| 1012 Repeated Digits | total − distinct-digit count (mask perm math) | leading-zero handling in mask |
| 2999 Powerful Integers | fixed suffix + digit-limited prefix | limit digit cap; f(finish)−f(start−1) |
| 3007 Prices ≤ K | binary search answer + count set-bit prices via bit-position math/digit dp | 1-indexed bit positions mod x |
| 3448 Divisible by Last Digit | per last-digit d: mod-d transition counting over positions | mod 10^? per digit; reuse per-digit dp |
| 3260 Largest Pal Divisible K | build half greedily 9s + mod feasibility of completion | palindrome mirroring mod math |
| 3751 / 3753 Waviness I/II | digit dp with alternation direction state | strict alternation; range form |

## P. Probability & expected (Toolkit 06 §5)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 688 Knight Probability | mass rollforward ÷8, off-board evaporates | k layers, doubles |
| 808 Soup Servings | memo 25ml units | n > ~5000 → return 1 |
| 837 New 21 Game | window probability sum ÷ W | stop at ≥ K; window slide |
| 1900 Earliest/Latest Rounds | memo (l, r, n) enumerate winners | mirror positions; not probability |
| 1884 Egg Drop 2 Eggs | dp[moves] coverage: 1 + dp1 + dp2 (or m(m+1)/2 ≥ n) | moves not floors |
| 458 Poor Pigs | (tests+1)^pigs ≥ buckets | information theory, no table |

## Q. Bitmask DP (Toolkit 07 §1)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 698 K Equal Subsets / 473 Matchsticks | dp[mask] = current bucket remainder | sort desc; target divisibility |
| 943 Superstring | TSP dp[mask][last] with overlaps + parent reconstruct | overlap precompute O(n²L) |
| 3149 Min Cost Permutation | dp[mask][last]; lexicographic reconstruction | tie-break by walking dp |
| 691 Stickers | dp[coveredMask] min stickers | greedy per-sticker application |
| 1255 Max Score Words | enumerate word subsets, letter budget check | 2^14 × count |
| 1494 Parallel Courses II | routed to graph fw (submask semesters) | greedy fails |
| 2002 Two Pal Subseq | LPS per mask; disjoint mask pairs | submask of complement |
| 464 Can I Win | memo[usedMask]: any move wins or forces loss | total < target → false first |
| 488 Zuma | memo (board, hand) with collapse | prune duplicate hand orders; may be -1 |
| CSES Elevator Rides | dp[mask] = (rides, weight) pair | lexicographic pair min |
| 2850 Spread Stones | assignment of extras→holes over ≤9 positions | permutation dp / next_permutation |

## R. Game DP (Toolkit 07 §2)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 877 Stone Game | diff trick (or: first player ALWAYS wins — parity argument) | say the closed form too |
| 486 Predict Winner | diff on interval | ties → true |
| CSES Removal Game | diff + score = (total + diff)/2 | ll |
| 1406 Stone III | suffix diff, take 1–3 | tie/lose thresholds |
| 1140 Stone II | (i, M) state, take 1..2M, suffix sums | M grows as max(M, x) |
| 1690 Stone VII | interval diff with remaining-sum scoring | prefix sums |
| 1563 Stone V | interval; thrown-away half rule; optimize with best-split tracking | equal halves: choose either |
| 1025 Divisor Game | even wins | one-liner |
| 913 / 1728 Cat & Mouse | routed to graph fw (retrograde) | cycles → draws |

## S. Contribution & stack hybrids (Toolkit 07 §5)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 907 Subarray Minimums | span left-strict × right-nonstrict | tie handling asymmetry |
| 2262 Total Appeal | first-occurrence contribution (i − last[c])·(n − i) | running accumulation |
| 42 Trapping Rain Water | per-cell min(maxL, maxR) − h | two-pointer O(1) space version |
| 838 Push Dominoes | net forces from two sweeps | distance decay comparison |

## T. Memo-on-integers & specials (Toolkit 07 §4)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 1553 Eat Oranges | n → n/2, n/3 with remainder cost | map memo, O(log²) |
| 397 Integer Replacement | n odd: ±1 branches | n+1 overflow at Integer.MAX_VALUE → long |
| 1387 Sort by Power | memo Collatz lengths + sort | k-th after stable sort |
| 818 Race Car | dp/BFS on (pos, speed ± powers of 2) | overshoot-and-reverse cases |
| 1611 One Bit Operations | Gray code inverse: XOR-fold n | closed form, no table |
| 3068 Max Node Values | XOR gain per node; parity of positive gains; adjust by min |gain| | tree structure irrelevant! |

## U. Routed to the graph framework (hybrids on your DP list)

| Problem | Where & why |
|---|---|
| 329 Longest Increasing Path | DAG memo on grid — graph fw 01 §9 |
| 542 / 1162 | multi-source BFS — graph fw 01 §3 |
| 787 Cheapest K Stops | Bellman-Ford k rounds — graph fw 02 §3 |
| 847 / 773 | BFS over (state, mask/board) — graph fw 01/06 |
| 1334 | Floyd-Warshall — graph fw 02 §4 |
| 1786 / 1976 | Dijkstra + DAG counting — graph fw 02 §6 |
| 1928 / 2977 / 514* | Dijkstra with state (514 also pure dp[i][j]) — graph fw 02 |
| 1857 / 2050 / 1494 | topo-order DP — graph fw 03 §3–4 |
| 2127 | functional graph cycles + tails — graph fw 06 §7 |
| 913 / 1728 | retrograde game BFS — graph fw 06 §10 |
| 124 / 337 / 968 / 1373 / 3562 / 3593 | tree DP — graph fw 05 §5 |
| 834 / 3585 / 1483 | rerooting / binary lifting — graph fw 05 §8–10 |
| 2556 | grid cut argument — graph fw map |
| 3534 | offline DSU ordering — graph fw 04 |
| 465 partial | (kept here, section N) |

## V. Greedy/other lookalikes on the list (know why NOT DP)

| Problem | Actual technique |
|---|---|
| 55 / 45 / 1024 / 1326 | greedy coverage layers |
| 435 | greedy by end time |
| 122 | positive deltas |
| 678 / 2645 | greedy counters |
| 1402 Reducing Dishes | sort desc, add while suffix sum > 0 |
| 2311 | greedy zeros + low-bit ones |
| 392 | two pointers |
| 1525 | prefix/suffix distinct sweeps |
| 2560 | binary search + greedy |
| 2616 | binary search + greedy pairing |
| 3007 | binary search + counting |
| 22 | backtracking (Catalan-counted) |
| 351 | backtracking with symmetry |
| 1888 | sliding window on doubled string |

---

**Coverage notes**: problems listed in two places (410, 514, 877, 465) genuinely have two
canonical solutions — learn both. Anything new: run `00-mind-framework.md` Part 3; it lands
in one of these buckets.
