# 14 — Problem → Pattern Map

> Every problem from the Google 6-month list, grouped by the pattern that solves it, with the
> insight and the trap. Use it two ways: **before** solving (skim the section, don't read the
> row) and **after** solving (find your problem, check you saw the trap).
>
> §P at the end is a **numeric index** — search the problem number to jump to its section.

**A note on the newest problems (the 3xxx series):** LeetCode renames and renumbers recent
additions, so trust the **pattern signature** in the row rather than the title. If a 3xxx
problem doesn't match its row, run it through §0 of `00-mind-framework.md` — the One Sentence
will place it, and one of these fifteen patterns will be the answer.

---

## A. Membership, frequency & signature (the 5-minute problems)

Toolkit: `01-hashing-fundamentals.md`, `07-frequency-order-toolkit.md`

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 217 Contains Duplicate | set; return on first re-insert | `insert().second` is the "was new" flag |
| 242 Valid Anagram | `array<int,26>` count, then all-zero check | Unicode follow-up needs a map |
| 349 Intersection of Two Arrays | set of one side, probe with the other | output is a **set** — dedupe |
| 350 Intersection II | count map of the **smaller** array, decrement on match | erase at zero, or you over-emit |
| 383 Ransom Note | subtract counts, check none goes negative | — |
| 771 Jewels and Stones | set of jewels, one pass over stones | — |
| 1160 Words Formed by Characters | per-word feasibility from one count array | copy the counts per word, don't mutate the source |
| 1189 Maximum Number of Balloons | `min` over needed letters, `l` and `o` need ÷2 | integer division after the min, not before |
| 387 First Unique Character | count pass, then **re-scan the string** | iterating the map loses order |
| 2351 First Letter to Appear Twice | 26-bit seen mask, return on repeat | — |
| 2215 Difference of Two Arrays | two sets, two directed differences | output order is unconstrained here |
| 2540 Minimum Common Value | set, or two pointers on the sorted input | two pointers is O(1) space — say it |
| 2956 Common Elements Between Arrays | two sets, two counts | count **elements**, not distinct values |
| 2150 Lonely Numbers | `cnt[v]==1 && !cnt[v-1] && !cnt[v+1]` | both neighbours must be absent |
| 594 Longest Harmonious Subsequence | `max(cnt[v] + cnt[v+1])` over present values | `v+1` must actually exist (no +0 answers) |
| 2784 Check if Array Is Good | must be a permutation of `[1..n-1]` plus a second `n-1` | compare counts, not sums |
| 1207 Unique Number of Occurrences | counts of counts, set-insert test | — |
| 409 Longest Palindrome | `Σ (c/2)*2`, then `+1` if any odd count exists | at most **one** centre |
| 299 Bulls and Cows | bulls in pass 1, cows from the leftover digit counts | count only non-bull positions |
| 2094 Finding 3-Digit Even Numbers | counts + enumerate 100…998 step 2 | leading zero; each digit's supply |
| 1832 Check if Sentence Is Pangram | 26-bit mask == `(1<<26)-1` | — |
| 1684 Count Consistent Strings | allowed-letters bitmask, `(word & ~allowed) == 0` | build the mask once |
| 1763 Longest Nice Substring | upper-mask == lower-mask over a substring | divide-and-conquer on a missing letter is the elegant O(n log n) |
| 1781 Sum of Beauty of All Substrings | extend each start, track `maxFreq − minFreq` over 26 | min must skip zero counts |
| 2913 Distinct Element Sum of Squares I | brute force with a per-start set (n ≤ 100) | check the constraints before optimizing |
| 2840 Strings Equal With Operations II | split by index parity; compare count signatures | two independent signatures, not one |
| 3121 Special Characters II | first-uppercase index vs last-lowercase index per letter | needs lower **before** upper |
| 3016 Min Pushes to Type Word II | counts sorted desc, `Σ cnt[i]·(i/8 + 1)` | 8 keys, not 9 |
| 3043 Longest Common Prefix (two arrays) | insert every prefix of `arr1` into a set, probe `arr2`'s prefixes | a trie is the same idea with less memory |
| 128 Longest Consecutive Sequence | set; **only start counting at run starts** (`!s.count(x-1)`) | without the guard it's O(n²); iterate the set, not the array |
| 1657 Two Strings Are Close | two invariants: same character **set**, same multiset of **counts** | one invariant alone is insufficient |
| 953 Verifying an Alien Dictionary | char → rank map, then pairwise compare | prefix case: shorter must come first |
| 1832 / 2351 / 2657 | bitmask as a 26-element set | see `01` §5 |
| 2657 Prefix Common Array | two running bitmasks, `(a & b).bit_count()` | — |

## B. Complement & pair counting

Toolkit: `02-complement-pair-toolkit.md`

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 1 Two Sum | `value → index`; **query before insert** | inserting first lets an element pair with itself |
| 1512 Number of Good Pairs | `ans += cnt[x]++` | query and increment in that exact order |
| 2364 Count Number of Bad Pairs | reframe `j−i != nums[j]−nums[i]` as `i − nums[i]` equality; count good pairs, subtract | Python ints don't overflow for `n(n−1)/2` (C++: `long long`); key can be negative |
| 532 K-diff Pairs | count map; look **up** only (`x+k`) | `k == 0` is a separate branch (frequency ≥ 2) |
| 2007 Original Array From Doubled | sort, then greedily consume `2x` per `x` | zeros pair with zeros — `cnt[0]` must be even |
| 3026 Maximum Good Subarray Sum | complement **fused with** prefix state: `value → minimum prefix sum before it` | store the prefix **before** the occurrence; check both `v−k` and `v+k` |
| 923 3Sum With Multiplicity | enumerate the value space, four equality cases | `C(n,2)`/`C(n,3)` for repeated values; mod |
| 3583 Count Special Triplets | fix the **middle**: decrement the right count before querying, increment the left after | the middle must not count itself |
| 3020 Max Elements in a Subset | counts; walk the chain `x, x², x⁴, …`; handle 1 separately | odd-length chain requirement; `1`s form their own case |
| 421 Maximum XOR of Two Numbers | prefix set + `a^b=c ⟺ a^c=b`, bit greedy MSB→LSB | fix the bit width from the constraints |
| 653 Two Sum IV (BST) | seen-set during any traversal | inorder + two pointers is the O(h)-space version |
| 3488 Closest Equal Element Queries | `value → sorted index list`, binary search, circular distance | wrap-around distance `min(d, n−d)`; self-answer is 0 |
| 2615 Sum of Distances | group indices by value; prefix sums inside each group | no overflow in Python ints (C++: `long long`); the running-sum identity, not O(k²) |
| 3741 / 3761 (index-group family) | same shape: `value → sorted indices`, then binary search or prefix sums per group | build groups once; queries are O(log k) |

## C. Prefix state — subarray sums, divisibility, balance

Toolkit: `03-prefix-state-toolkit.md`

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 560 Subarray Sum Equals K | `cnt[prefix − k]`, seed `cnt[0] = 1` | missing the seed; negatives forbid a window |
| 974 Subarray Sums Divisible by K | key on `p % k` (C++/Java: `((p % k) + k) % k`) | Python `%` is already non-negative; C++ `%` goes negative |
| 523 Continuous Subarray Sum | first index per remainder; require length ≥ 2 | compare **indices**, not just existence |
| 525 Contiguous Array | 0→−1 remap, first index per balance | seed `firstIdx[0] = -1` |
| 930 Binary Subarrays With Sum | prefix count map, or `atMost(S) − atMost(S−1)` | `S = 0` needs the zero-run count |
| 1248 Count Nice Subarrays | odd→1, even→0, then "sum == k" | same as 930 once remapped |
| 1590 Make Sum Divisible by P | remove the **shortest** subarray with `prefix ≡ target` | store the **latest** index; answer must be `< n` |
| 1658 Reduce X to Zero | mirror of 1590: keep the **longest** middle with sum `total − x` | store the **first** index |
| 1124 Longest Well-Performing Interval | ±1 walk; only the immediate neighbour state `bal−1` matters | first-index map; the `bal > 0` shortcut |
| 3713 / 3714 / 3719 / 3721 (balance family) | remap the two classes to ±1, look for balance 0 (longest ⇒ first index) | identify the two classes correctly; 3-way needs `k−1` differences |
| 1915 Number of Wonderful Substrings | 10-bit parity mask; check the mask **and** each single-bit flip | seed `cnt[0] = 1`; it's O(10n), not O(2¹⁰n) |
| 3737 (majority-balance family) | ±1 balance plus a BIT over balance values to count qualifying prefixes | coordinate-shift the balance so it's a valid BIT index |
| 303 Range Sum Query Immutable | prefix array, `p[r+1] − p[l]` | 1-indexed padding removes the `l == 0` branch |
| 304 Range Sum Query 2D | 2D prefix + inclusion–exclusion | padding row/column; the sign pattern `− − +` |
| 3548 Equal Sum Grid Partition II | row/column prefix sums + a **set** of candidate cell values for the one allowed change | check both orientations; the cut must leave both parts non-empty |
| 2768 Number of Black Blocks | map each 2×2 block's top-left → count of black cells; the rest are all-white | no overflow in Python ints for the all-white count (C++: `long long`); dedupe blocks |
| 1674 Min Moves to Make Array Complementary | difference array over the target sum's range; derive the step function per pair | four segments per pair; `r+1` bound |
| 554 Brick Wall | count edge positions in a map; answer = `rows − maxEdgeCount` | never count the far right edge |
| 3-way / k-way balance | tuple of `k−1` differences, normalized | a `tuple` is hashable as-is; a `list` is not (convert it) |

## D. Sliding window

Toolkit: `04-window-counting-toolkit.md`

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 3 Longest Substring Without Repeating | shrink while a duplicate exists, or jump `l = max(l, last[c]+1)` | the `max` is mandatory — test `"abba"` |
| 904 Fruit Into Baskets | at-most-2-distinct window | erase at zero so `len(cnt)` means distinct |
| 2461 Max Sum of Distinct Subarrays Length K | fixed window + distinct check + running sum | no overflow in Python ints (C++: `long long`); remove `i−k`, not `i−k+1` |
| 1695 Maximum Erasure Value | all-distinct window with a running sum | symmetric add/remove of the sum |
| 219 Contains Duplicate II | window of size `k` as a set | erase the element leaving at `i−k−1` |
| 567 Permutation in String | fixed window + `matched` counter | un-match, change, re-match — in that order |
| 438 Find All Anagrams | same as 567, collecting every start | window completes at `i >= k−1` |
| 76 Minimum Window Substring | grow to valid, then shrink while valid | `==` when forming a match, `<` when breaking it |
| 424 Longest Repeating Char Replacement | `windowLen − maxCount <= k`; `maxCount` never decreases | that staleness is **safe** — be ready to prove it |
| 1358 Substrings Containing All Three | valid starts form a prefix ⇒ `ans += l` after shrinking | shrink while still valid, then count |
| 992 Subarrays with K Different Integers | `atMost(K) − atMost(K−1)` | writing "exactly" directly doesn't work |
| 30 Concatenation of All Words | `wordLen` stride windows; two kinds of reset (bad word vs too many) | run all `wordLen` offsets; total is O(n·wordLen) |
| 3 / 1358 / 2461 | `res += r − l + 1` counts subarrays ending at `r` | pick one counting identity and justify it |

## E. Index-as-hash & O(1) extra space

Toolkit: `05-index-as-hash-toolkit.md`

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 41 First Missing Positive | cyclic placement `while (1<=v<=n && nums[v-1] != v) swap` | compare **values**, not indices, or it loops forever |
| 442 Find All Duplicates | sign marking at `abs(v)-1` | check `> 0` before flipping |
| 448 Find All Disappeared Numbers | same marking; report indices still positive | use `abs()` everywhere after marking |
| 645 Set Mismatch | marking finds the dup; sum identity finds the missing | or XOR-and-split; watch overflow |
| 2965 Missing and Repeated Values | flatten `r*n + c`, then mark | grid values are `1..n²` |
| 268 Missing Number | XOR of indices and values, or Gauss | Gauss overflows for large n — XOR doesn't |
| 389 Find the Difference | XOR every character of both strings | — |
| 73 Set Matrix Zeroes | use row 0 / column 0 as the marker arrays | record whether row 0 / col 0 themselves are zero **first**; write borders **last** |
| 169 Majority Element | Boyer-Moore voting | check `count == 0` **before** comparing values |
| 229 Majority Element II | two candidates, two counters | branch order matters; a **verification pass is mandatory** |

## F. Cycle detection & modular state

Toolkit: `05-index-as-hash-toolkit.md` §7–9

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 141 Linked List Cycle | Floyd tortoise/hare | null-check between the two fast hops |
| 142 Linked List Cycle II | meet, then reset one pointer to head and step together | the `a ≡ −b (mod c)` argument is the expected proof |
| 202 Happy Number | Floyd on the digit-square function (or a seen set) | the set version is fine — say the space tradeoff |
| 457 Circular Array Loop | Floyd per start with `((i+nums[i]) % n + n) % n` | reject length-1 cycles; require a consistent direction; zero out visited runs to stay linear |
| 1015 Smallest Integer Divisible by K | remainders cycle by pigeonhole; iterate `r = (10r + 1) % K` | `K` divisible by 2 or 5 ⇒ −1; never build the number |
| 166 Fraction to Recurring Decimal | `remainder → output position` map; a repeat means a cycle | Python ints handle INT_MIN (C++: `long long`); record the position **before** emitting the digit |
| 160 Intersection of Two Linked Lists | hash set of nodes, or the two-pointer switch | the O(1)-space version is the expected follow-up |

## G. Canonical keys & grouping

Toolkit: `06-canonical-key-toolkit.md`

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 49 Group Anagrams | sorted string, or a 26-count signature with delimiters | `"1#2"` vs `"12"` — the delimiter is mandatory |
| 811 Subdomain Visit Count | emit **all** ancestor suffixes per domain | the full domain counts too |
| 205 Isomorphic Strings | **two** maps (forward and backward) | one map passes `s="ab", t="aa"` — wrong |
| 290 Word Pattern | two maps, plus a token-count check | split must produce exactly `len(pattern)` words |
| 149 Max Points on a Line | slope as a gcd-reduced, sign-normalized `(dy, dx)` pair | no doubles; reduce **and** normalize the sign; vertical lines |
| 963 Minimum Area Rectangle II | key each diagonal by `(2·midX, 2·midY, len²)` | doubling the midpoint keeps it integral |
| 2001 Interchangeable Rectangles | gcd-reduced ratio as the key, `ans += cnt[key]; cnt[key] += 1` | no overflow in Python ints for the pair count (C++: `long long`) |
| 697 Degree of an Array | one pass: first index, count, best span | ties on the max degree — keep the shortest span |
| 763 Partition Labels | last-occurrence map, extend the cut greedily | cut when `i == end`, not before |
| 1331 Rank Transform | `sorted(set(...))`, then a dict lookup (or `bisect_left`) | duplicates must be removed before ranking — the `set` does it |
| 572 Subtree of Another Tree | serialize with null markers and delimiters, then substring search | without markers, different shapes collide |
| 2196 Create Binary Tree From Descriptions | `value → node` get-or-create; the root is the node nobody claims | track claimed children in a set |
| 105 / 106 Construct Binary Tree | `value → inorder index` map makes it O(n) | postorder is the mirror: build **right** first |
| 721 Accounts Merge | **DSU**, not a canonical key — "shares an email" is transitive | intern emails to ids; the name is not a key |
| 947 Most Stones Removed | DSU over rows and columns; answer = `stones − components` | namespace-offset columns (`c + 10001`) |
| 3312 Sorted GCD Pair Queries | count pairs per gcd via divisor counting, prefix-sum, then binary search each query | Möbius-style subtraction from multiples downward; no overflow in Python ints |

## H. Frequency + order: top-K, scheduling, greedy

Toolkit: `07-frequency-order-toolkit.md`

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 347 Top K Frequent Elements | bucket by count (counts ≤ n) ⇒ O(n) | bucket size `n+1`; walk descending |
| 451 Sort Characters By Frequency | same bucket, `append(f, c)` | — |
| 692 Top K Frequent Words | size-k heap with an inverted two-key comparator | write it as "is a **worse** than b"; fill the result backwards |
| 703 Kth Largest in a Stream | min-heap capped at k | the top **is** the kth largest — state the invariant |
| 1296 / 846 K Consecutive Groups | `Counter` + sorted keys (or `SortedDict`); the smallest key must start a run; consume all copies at once | `n % k != 0` ⇒ false; skip at zero |
| 621 Task Scheduler | `max((maxFreq−1)(n+1) + numMax, len(tasks))` | the `max` handles the no-idle case; count the ties |
| 767 Reorganize String | feasible iff `maxFreq <= (n+1)/2`; fill even slots first | check feasibility **before** constructing |
| 358 Rearrange String k Distance Apart | max-heap + FIFO cooldown queue | empty heap with a non-empty queue ⇒ `""`; `k <= 1` shortcut |
| 2225 Players With Zero or One Losses | sort the dict keys (or `SortedDict`) for sorted output | a player who only wins must still be inserted with 0 |
| 1048 Longest String Chain | sort by length; DP keyed by word; generate predecessors by deleting one char | O(n·L²) beats O(n²·L) — say why |
| 740 Delete and Earn | counts collapse it to house-robber over the value line | it's DP → `../dp-master-framework/` |
| 3016 / 1207 / 387 | counting variants → §A | — |

## I. Design — core containers & caches

Toolkit: `08-design-core-toolkit.md`

| Problem | Mechanism & invariant | Trap |
|---|---|---|
| 146 LRU Cache | hash map → list node + doubly linked list (or `OrderedDict.move_to_end`); move to front on use | the node must store its **key**; `get` counts as a use; capacity 0 |
| 460 LFU Cache | freq buckets + `min_freq`; map key → (value, freq) | after a touch, bump `min_freq` only if the old bucket emptied **and** it was `min_freq`; a fresh insert resets it to 1 |
| 380 Insert Delete GetRandom | list + `value → index`; swap with last | update the moved element's index **before** `pop()`; removing the last element |
| 155 Min Stack | push `(value, runningMin)` pairs | does **not** transfer to a queue — that needs a monotonic deque |
| 232 Queue using Stacks | two stacks; transfer only when the output stack is empty | eager transfer breaks the amortization (3 ops/element) |
| 225 Stack using Queues | rotate on push (or on pop) — one op must be O(n) | the asymmetry is the answer, not a bug |
| 622 Design Circular Queue | fixed array + `head` + **`count`** | full and empty look identical without `count` |
| 641 Design Circular Deque | same, plus `(head - 1 + cap) % cap` for the front insert | the `+ cap` is only needed in C++/Java (Python `%` is non-negative) |
| 705 Design HashSet | buckets + separate chaining | mention load factor / resize / prime bucket count |
| 706 Design HashMap | chaining with `put` **updating** in place | appending on a repeated key is the classic bug |
| 707 Design Linked List | dummy head + explicit `size` | `index == len` is valid for `addAtIndex`, `index > len` is not |
| 901 Online Stock Span | monotonic stack of `(price, span)`, merging on pop | "if an entry can never be the answer again, delete it" |
| 496 Next Greater Element I | monotonic stack + `value → answer` map | only sound because values are unique |
| 1603 Design Parking System | three counters | the simplest problem in the list — don't over-build |

## J. Design — streaming & time

Toolkit: `09-design-streaming-toolkit.md`

| Problem | Mechanism & invariant | Trap |
|---|---|---|
| 933 Number of Recent Calls | queue, purge from the front with `while` | relies on monotonic `t` — say so |
| 359 Logger Rate Limiter | map `message → next allowed time` | `<` not `<=`; the map grows forever — state the fix |
| 362 Design Hit Counter | 300 slots, recycled by `t % 300` | a slot whose stored second is stale counts as empty |
| 346 Moving Average | circular buffer + **running sum** | divide by `count` while filling, not `size` |
| 295 Find Median from Data Stream | max-heap `lo` (negated in `heapq`) + min-heap `hi`, push through `lo` then rebalance | use `/ 2` (true division) when averaging the tops; sliding-window median needs sorted multisets |
| 981 Time Based Key-Value Store | per-key append-only log + "last ≤ t" binary search | `lo == 0` is not-found; the increasing-timestamp guarantee is load-bearing |
| 1146 Snapshot Array | per-index `(snapId, value)` log; `snap()` is a **counter** | overwrite within the same snapId; plant a `(-1, 0)` baseline |
| 2034 Stock Price Fluctuation | `SortedList` of current prices + `timestamp → price` | `ms.remove(v)` removes exactly one copy; track `latest` separately |
| 355 Design Twitter | k-way merge of sorted tweet tails, global clock | exclude self-follow; skip users with no tweets; cap at 10 |
| 703 Kth Largest | → §H | — |

## K. Design — trees, tries, intervals, index structures

Toolkit: `10-design-structures-toolkit.md`

| Problem | Mechanism & invariant | Trap |
|---|---|---|
| 208 Implement Trie | 26-child nodes + `terminal` flag | the flag is what stops `"app"` matching inside `"apple"` |
| 642 Search Autocomplete System | trie with a **per-node top-3** aggregate, computed at write time | dead prefixes stay dead; tie-break count DESC then lexicographic ASC; `'#'` resets everything |
| 715 Range Module | sorted lists (or `SortedDict`) of disjoint, non-adjacent half-open intervals | `bisect_right` then `- 1`; merge on `<=`; removal **splits** — keep both remainders |
| 421 Maximum XOR (trie form) | binary trie, greedy MSB→LSB toward the opposite bit | fix `BITS` from the constraints |
| 307 Range Sum Query Mutable | Fenwick tree; `i & -i` | 1-indexed internally; push the **delta**; keep the raw array |
| 1483 Kth Ancestor | binary lifting, `up[j][v] = up[j-1][up[j-1][v]]` | guard `-1` in both build and query |
| 297 Serialize/Deserialize Binary Tree | preorder + a marker for **every** null | delimiters for multi-digit and negative values; the reader must mirror the writer |
| 138 Copy List with Random Pointer | `old → new` get-or-create map | the O(1)-space weave is the expected follow-up |
| 3043 / 208 relatives | trie as a prefix index | a hash set can't answer prefix queries |

## L. Rolling hash & substring identity

Toolkit: `11-rolling-hash-toolkit.md`

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 1044 Longest Duplicate Substring | **binary search the length** + rolling hash into a map | state the monotonicity; verify on hash match; `hi = n−1` |
| 718 Max Length of Repeated Subarray | DP is expected at these constraints; hash + binary search is the O((n+m)log) upgrade | know both and say which you'd pick |
| 1461 All Binary Codes of Size K | the window **is** its own key: shift in, mask off | pigeonhole early exit when `n−k+1 < 2^k` |
| 214 Shortest Palindrome | forward vs reverse prefix hash in one loop; or KMP on `s + '#' + rev(s)` | unsigned underflow; the `'#'` separator in the KMP form |

## M. Hybrids — the map as the index into another algorithm

Toolkit: `12-hash-as-index-toolkit.md`

| Problem | Hidden algorithm + the map's job | Trap |
|---|---|---|
| 127 Word Ladder | level BFS; neighbours by mutating each position | check `endWord` is in the dict; **erase on enqueue**; bidirectional BFS is the upgrade |
| 126 Word Ladder II | BFS builds a parent DAG, then DFS enumerates paths | erase a level only **after** processing it, or parallel paths vanish |
| 433 Minimum Genetic Mutation | identical to 127 with the alphabet `ACGT` | — |
| 815 Bus Routes | BFS over **routes**; map `stop → routes` | dedupe both routes and stops |
| 1345 Jump Game IV | BFS; map `value → indices`, **erased after first expansion** | without the erase it's O(n²) |
| 3629 Prime Teleportation | same: class buckets, expand each class once | the linear bound depends on the erase |
| 3532 Path Existence Queries | sort the values ⇒ components are contiguous runs | no BFS needed; the gap test is `> maxDiff` |
| 305 Number of Islands II | incremental DSU over `r*n + c` | a repeated position must not increment the count |
| 2421 Number of Good Paths | DSU processed in **value order**; per-root count of maxima | unions must keep the max-valued node as root |
| 863 All Nodes Distance K | map `node → parent`, then plain BFS | the visited set stops the walk back down |
| 1110 Delete Nodes And Return Forest | delete-set + `parentDeleted` flag, post-order | return `None` to sever the link upward |
| 987 Vertical Order Traversal | nested `dict[col][row] -> list` — sort the keys and values to get the order | an unsorted dict gives arbitrary order; sort at the end |
| 133 Clone Graph | `old → new` get-or-create + DFS/BFS | → `../graph-master-framework/01-traversal-toolkit.md` |
| 139 Word Break | reachability DP + dictionary set; seed `dp[0] = true` | cap the inner loop by the longest word |
| 140 Word Break II | memoize by suffix; DFS enumerates | memoization removes repeated work, not the exponential output |
| 3481 Apply Substitutions | memoized recursive expansion + an in-progress marker for cycles | each key expanded once — cache the **expanded** value |
| 36 Valid Sudoku | row/col/box bitmasks in one pass | the box index is `(r/3)*3 + c/3` |
| 37 Sudoku Solver | same masks, undone on backtrack | every set needs a mirrored unset; most-constrained-cell ordering is the speedup |
| 17 Letter Combinations | hardcoded digit→letters table + backtracking | empty input returns `{}`, not `{""}`; 7 and 9 have four letters |
| 496 / 901 | monotonic stack + map → §I | — |

## N. Simulation, parsing & table-driven

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 12 Integer to Roman | descending `(value, symbol)` table including 900/400/90/40/9/4 | subtractive pairs must be **in** the table, not special-cased |
| 13 Roman to Integer | add, but subtract when a symbol precedes a larger one | compare with the **next** character |
| 833 Find And Replace in String | map `index → (source, target)`; build left to right | check the source actually matches; never mutate in place |
| 874 Walking Robot Simulation | hash set of obstacles keyed by an `(x, y)` tuple; direction array | tuples hash directly, no packing needed; stop **before** the obstacle |
| 3518 Smallest Palindromic Rearrangement II | counts → build half the string; rank the k-th arrangement combinatorially | odd counts (at most one centre); cap the combinatorics to avoid overflow |
| 2094 / 299 / 953 | counting simulations → §A | — |

## O. Where else to look

Some of these problems live at the boundary. If the hashing view feels forced, it is:

| Problem | Really belongs to |
|---|---|
| 127 / 126 / 433 / 815 / 1345 / 3629 | BFS → `../graph-master-framework/01-traversal-toolkit.md` |
| 133 Clone Graph | graph traversal + clone map |
| 305 / 721 / 947 / 2421 | Union-Find → `../graph-master-framework/04-union-find-toolkit.md` |
| 863 / 1110 / 987 / 105 / 106 / 297 / 1483 | trees → `../graph-master-framework/05-tree-toolkit.md` |
| 139 / 140 / 718 / 740 / 1048 | DP → `../dp-master-framework/` |
| 496 / 901 / 316 / 402 | monotonic stack → `12` §7 and `08` §8 |
| 214 / 1044 / 718 | string matching (KMP, Z-function) as the exact alternative |

---

## P. Numeric index — every problem on the list

Format `number→section`. Search the number to find its section above.

```
1→B      3→D      12→N     13→N     17→M     30→D     36→M     37→M
41→E     49→G     73→E     76→D     105→G    106→G    126→M    127→M
128→A    133→M    138→K    139→M    140→M    141→F    142→F    146→I
149→G    155→I    160→F    166→F    169→E    202→F    205→G    208→K
214→L    217→A    219→D    225→I    229→E    232→I    242→A    268→E
290→G    295→J    297→K    299→A    303→C    304→C    305→M    307→K
346→J    347→H    349→A    350→A    355→J    358→H    359→J    362→J
380→I    383→A    387→A    389→E    409→A    421→B/K  424→D    433→M
438→D    442→E    448→E    451→H    457→F    460→I    496→I    523→C
525→C    532→B    554→C    560→C    567→D    572→G    594→A    621→H
622→I    641→I    642→K    645→E    653→B    692→H    697→G    703→H/J
705→I    706→I    707→I    715→K    718→L    721→G    740→H    763→G
767→H    771→A    811→G    815→M    833→N    846→H    863→M    874→N
901→I    904→D    923→B    930→C    933→J    947→G    953→A    963→G
974→C    981→J    987→M    992→D    1015→F   1044→L   1048→H   1110→M
1124→C   1146→J   1160→A   1189→A   1207→A   1248→C   1296→H   1331→G
1345→M   1358→D   1461→L   1483→K   1512→B   1590→C   1603→I   1657→A
1658→C   1674→C   1684→A   1695→D   1763→A   1781→A   1832→A   1915→C
2001→G   2007→B   2034→J   2094→N   2150→A   2196→G   2215→A   2225→H
2351→A   2364→B   2421→M   2461→D   2540→A   2615→B   2657→A/B 2768→C
2784→A   2840→A   2913→A   2956→A   2965→E   3016→H   3020→B   3026→B/C
3043→A/K 3121→A   3312→G   3481→M   3488→B   3518→N   3532→M   3548→C
3583→B   3629→M   3713→C   3714→C   3719→C   3721→C   3731→C   3737→C
3741→B   3761→B
```

**Section → toolkit:**

```
A → 01, 07     B → 02          C → 03          D → 04          E → 05
F → 05 §7–9    G → 06          H → 07          I → 08          J → 09
K → 10         L → 11          M → 12          N → 01, 12      O → elsewhere
```

---

## The 29 problems to do first

If you only have time for a subset, these cover every pattern in the framework exactly once:

**Core hashing (8):** 1, 560, 974, 525, 49, 205, 149, 128
**Windows (4):** 3, 76, 424, 992
**O(1) space (3):** 41, 73, 169
**Cycles (2):** 142, 457
**Frequency/greedy (3):** 347, 621, 846
**Design (5):** 146, 380, 295, 981, 715
**Hybrids (3):** 127, 139, 37
**Rolling hash (1):** 1044

Everything else on the list is one of these with a different surface. Once you can classify in
60 seconds using `00-mind-framework.md` and you know these 29 templates, the list is closed.
