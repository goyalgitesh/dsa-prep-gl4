# The Hash & Design Mind Framework — Solve Any Hashing/Design Problem

> **Goal**: Given ANY problem from your list, name the KEY and the VALUE in under 30 seconds,
> pick the pattern, and know the traps BEFORE writing a line of code.

Hashing problems are not a topic — they are a **reflex**. Almost every one reduces to a single
sentence, and the whole skill is saying that sentence fast.

---

## Part 0: The One Sentence

Before any code, say this out loud and fill every blank:

> "I store **\_\_\_ → \_\_\_** so that when I reach **\_\_\_** I can answer **\_\_\_** in O(1)."

Examples (train on these until it's automatic):

| Problem | The sentence |
|---|---|
| 1 Two Sum | "I store *value → index*, so when I reach `x` I can ask for `target−x` in O(1)." |
| 560 Subarray Sum = K | "I store *prefix sum → how many times seen*, so at index i I can ask how many starts give sum k." |
| 3 Longest Substring No Repeat | "I store *char → last index*, so when I see a repeat I can jump the left edge in O(1)." |
| 49 Group Anagrams | "I store *canonical form → bucket*, so each word finds its group in O(1)." |
| 128 Longest Consecutive | "I store *value → exists*, so I can walk a run forward from its true start." |
| 146 LRU Cache | "I store *key → list node*, so I can move a node to the front in O(1)." |
| 981 Time-Based KV | "I store *key → sorted (time, value) log*, so a timestamp query is one binary search." |

If you cannot fill the blanks, you have not understood the problem yet. **Don't code.**

---

## Part 1: The 4-Step Mental Algorithm

```
STEP 1: KEY      — What is the KEY? What is the VALUE? (the sentence above)
STEP 2: ROLE     — Which of the SIX ROLES is the map playing? (Part 2)
STEP 3: MATCH    — Run the decision tree → pattern + toolkit file (Part 3 / Part 4)
STEP 4: GUARD    — Recite that pattern's traps (13-edge-case-bible.md)
```

---

## Part 2: STEP 2 — The Six Roles of a Hash Map

Every hashing problem on your list uses the map in exactly one of six ways. Naming the role
picks the toolkit for you.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ ROLE 1  MEMBERSHIP     set<K>            "have I seen this?"                 │
│         → dedupe, existence, cycle detection, reachability of a value        │
│         Problems: 217, 219, 128, 202, 349, 2956, 874, 1461, 139             │
│                                                                              │
│ ROLE 2  FREQUENCY      map<K,int>        "how many times?"                   │
│         → anagrams, majority, top-K, feasibility of a rearrangement          │
│         Problems: 242, 383, 347, 451, 621, 767, 409, 1657, 1207             │
│                                                                              │
│ ROLE 3  POSITION       Map<K, Integer|List> "WHERE did I see this?"             │
│         → window shrinking, distances between equal values, greedy cuts      │
│         Problems: 3, 219, 763, 697, 3741, 3488, 833, 1358, 3121             │
│                                                                              │
│ ROLE 4  COMPLEMENT     map queried with f(x) "has my PARTNER arrived?"       │
│         → pair/triple counting, k-diff, doubled arrays, XOR partners         │
│         Problems: 1, 653, 532, 1512, 2364, 923, 2007, 3583, 421             │
│                                                                              │
│ ROLE 5  PREFIX STATE   map<state,count|firstIdx> "was I in this state before?"│
│         → subarray sums / mods / parities / masks, balance problems          │
│         Problems: 560, 974, 523, 525, 930, 1124, 1590, 1915, 3026           │
│                                                                              │
│ ROLE 6  CANONICAL ID   map<canonicalKey,bucket> "which GROUP is this?"      │
│         → anagram groups, bijections, geometry, DSU-by-key, subtree identity │
│         Problems: 49, 205, 290, 149, 963, 721, 947, 2001, 572               │
└──────────────────────────────────────────────────────────────────────────────┘
```

**The role tells you the container:**

| Role | Container | Why |
|---|---|---|
| 1 Membership | `HashSet` / `boolean[]` / bitmask | no value needed |
| 2 Frequency | `int[26]` if letters, else `HashMap<K,Integer>` | counting only |
| 3 Position | `HashMap<K,Integer>` (last/first) or `HashMap<K,List<Integer>>` (all) | "all" version enables binary search |
| 4 Complement | `HashMap<K,Integer>` — count **or** best-so-far | query `f(x)` **before** inserting `x` |
| 5 Prefix state | `HashMap<state,Integer>` seeded with the empty prefix | seeding is the #1 bug |
| 6 Canonical id | `HashMap<String/Long, bucket>` or DSU keyed by string | key must be *identical* for equivalent things |

---

## Part 3: STEP 3 — The Master Decision Tree (Hashing)

Ask in this order. **First match wins.**

```
Q0. Is the interface a CLASS with methods, or does the problem say "design"/"implement"?
    └─ YES → jump to Part 4 (the DESIGN decision tree). Stop here.

Q1. Is the answer about a CONTIGUOUS SUBARRAY / SUBSTRING?
    ├─ constraint is "at most / exactly K distinct", "no repeats", "window of size k",
    │  "replace ≤ k chars"………………………… SLIDING WINDOW + counts        → 04
    ├─ constraint is on a SUM / COUNT / PARITY that is not monotone
    │  (negatives allowed, "divisible by k", "equal number of X and Y")
    │                                    PREFIX STATE + hash map     → 03
    ├─ "exactly K" and the at-most version is easy … atMost(K) − atMost(K−1)  → 04 §6
    └─ "count subarrays with sum == k", k may be 0/negative … prefix map (NOT window) → 03 §1

Q2. Is it "find a PAIR / TRIPLE that satisfies a relation"?
    ├─ a + b == target………………………………… complement map, ask before insert → 02 §1
    ├─ |a − b| == k, a == 2·b, a·b == c …… rearrange to b = f(a), same trick   → 02 §3
    ├─ COUNT all pairs with property……… running count: ans += cnt[f(x)]++      → 02 §2
    ├─ pairs of INDICES with i−f(i) equal … key = i − f(i), count per key       → 02 §2
    └─ maximize a XOR b……………………………… bitwise greedy + prefix set / binary trie → 02 §6

Q3. Is it "GROUP things that are equivalent"?
    └─ design a CANONICAL KEY (sorted string, count array, reduced ratio,
       normalized slope, serialized subtree). Equivalent ⇔ identical key.   → 06

Q4. Is it a BIJECTION / consistent-mapping question?
    ("isomorphic", "word pattern", "follows the same structure")
    └─ TWO maps, both directions, check on every step                        → 06 §3

Q5. Is O(1) EXTRA SPACE demanded, and values are in range [1..n] (or [0..n])?
    └─ INDEX-AS-HASH: the array IS the hash table                            → 05
       ├─ cyclic placement (put v at index v−1)……… 41, 442, 448, 645, 2965
       ├─ sign marking (negate a[|v|−1])…………………… 442, 448
       ├─ XOR / sum identities………………………………………… 268, 389, 136
       └─ matrix: use row 0 / col 0 as the flag array … 73

Q6. Does the state "walk" and possibly REVISIT a value?
    ("happy number", "does the decimal repeat", "smallest multiple of K of all 1s",
     linked-list cycle, "circular array loop")
    └─ CYCLE DETECTION: visited set (easy) or Floyd tortoise/hare (O(1) space) → 05 §5
       Bonus: the number of distinct states bounds the loop (166, 1015).

Q7. Is it about FREQUENCY ORDER — top-K, sort by count, or scheduling by count?
    ├─ top-K frequent…………………………… bucket by count (O(n)) or heap of size K   → 07 §1
    ├─ rebuild string sorted by freq… bucket / sort pairs                     → 07 §1
    ├─ "cooldown", "k apart", "idle time"… max-freq FORMULA or heap+queue     → 07 §4
    ├─ "split into groups of k consecutive"… ORDERED map + greedy from lowest  → 07 §3
    └─ "can this be rearranged into X?"… feasibility from maxFreq vs n        → 07 §4

Q8. Is the input a STRING and you need substring IDENTITY at scale?
    ("longest duplicate substring", "all binary codes of size k",
     "longest common subarray", "shortest palindrome", "repeated DNA")
    └─ ROLLING HASH (Rabin-Karp) — often wrapped in BINARY SEARCH on length    → 11

Q9. Is the hash map just the INDEX into another algorithm?
    ├─ graph whose nodes are strings/values → map name → id, then BFS/DSU     → 12 §1–2
    ├─ tree reconstruction / parent links → map value → node/index            → 12 §4
    ├─ DP whose state is a string/large value → memo as HashMap         → 12 §5
    └─ backtracking with a "used" set / digit→letters table                    → 12 §6

Q10. Small alphabet (≤ 26 / ≤ 32 distinct)?
    └─ REPLACE THE MAP WITH A BITMASK (int) or array<int,26>. Then set equality,
       "all seen", "odd counts" become one integer compare.                   → 01 §5, 12 §7
```

---

## Part 4: The DESIGN Decision Tree

Design problems are ~40 of the problems on your list and are graded differently: the
interviewer scores **your invariants and your API discipline**, not cleverness.

### The 5-step design algorithm

```
STEP D1  ENUMERATE OPS       Write every method signature + its target complexity FIRST.
STEP D2  ONE INDEX PER OP    For each op alone, name the structure that makes it O(1)/O(log n).
STEP D3  COMBINE + INVARIANT Keep them ALL. Write the invariant that ties them together as a
                             comment. Every method must restore the invariant before returning.
STEP D4  ORDERING MECHANISM  If something must be evicted/ranked, pick the mechanism (below).
STEP D5  CODE THE HELPERS    Write private helpers first (touch/evict/purge), then the public
                             methods become 3 lines each.
```

**STEP D3 is the whole game.** Say it out loud, e.g. LRU:
`// INVARIANT: pos.get(k) is a valid node in dll for every k in pos; dll front = most recent.`

### Which mechanism for which requirement

```
Requirement                                 Mechanism                          Problem
────────────────────────────────────────────────────────────────────────────────────────
O(1) get by key                             HashMap                      705,706
O(1) reorder / move-to-front / evict-oldest  hash map + DOUBLY LINKED LIST      146, 460
O(1) random element + O(1) delete            ArrayList + index map + SWAP-WITH-LAST 380
O(1) min/max alongside push/pop              stack of PAIRS (carry the min)     155
O(1) rank by an integer score                BUCKETS: score → list, + minScore  460, 347
O(1) amortized reversal of order             TWO STACKS (in / out), lazy move   232, 225
O(1) with a fixed-size time window           CIRCULAR BUFFER of W slots         362, 346
O(1) amortized "drop stale events"           QUEUE + purge front on each op     933, 359
O(1) amortized "dominated events die"        MONOTONIC STACK                    901, 496
O(log n) median / kth                        TWO HEAPS / multiset               295, 703
O(log n) point query on a version history    per-key sorted list + upperBound 981, 1146
O(log n) range/interval membership + merge   ORDERED map<start,end> (map)  715
O(log n) prefix sum with updates             BIT / segment tree                 307
O(log n) max/min with arbitrary deletion     multiset, or lazy heap + counts    2034
O(k log n) merge k sorted streams            heap of stream cursors             355
prefix queries on strings                    TRIE (+ per-node aggregate)        208, 642
serialize/reconstruct a structure             preorder + null markers            297
kth ancestor / jump pointers                  binary lifting table               1483
────────────────────────────────────────────────────────────────────────────────────────
```

### The four design "physics laws"

1. **You cannot get O(1) ordering out of one structure.** Ordering + lookup ⇒ two structures
   plus a sync invariant. Say this to the interviewer; it earns the design.
2. **Deletion is the hard op, not insertion.** Design deletion first — it dictates whether you
   need a doubly linked list (O(1) unlink), swap-with-last (O(1) ArrayList remove), or lazy
   deletion + a validity check.
3. **If the answer only moves one way, be lazy.** Stale entries that can never become the
   answer again may be purged on the *next* call instead of eagerly — that converts O(n) worst
   case into O(1) amortized (hit counters, stock span, rate limiters).
4. **Versioned reads = append-only log + binary search.** Never mutate history in place
   (981, 1146, 2034).

---

## Part 5: Keyword → Pattern Instant Lookup

Read the statement; these phrases should fire the pattern before you finish the sentence.

| Keyword / phrase | Pattern | Toolkit |
|---|---|---|
| "two numbers that add up to" | complement map | 02 |
| "count pairs such that" | running count `ans += cnt[key]++` | 02 |
| "i − j == nums[i] − nums[j]" style algebra | move to `i − nums[i]`, count per key | 02 |
| "maximum XOR of two numbers" | bit-greedy + prefix set, or binary trie | 02 |
| "subarray sum equals k" (k may be ≤ 0) | prefix sum → count map | 03 |
| "divisible by k", "sum % k" | prefix **mod** → map (fix negative mod!) | 03 |
| "equal number of 0s and 1s / X and Y" | map to ±1, prefix → **first index** map | 03 |
| "every letter appears an even number of times" | prefix **parity bitmask** → count map | 03 |
| "at most K distinct", "no repeating characters" | sliding window + count map | 04 |
| "exactly K distinct/odds" | atMost(K) − atMost(K−1) | 04 |
| "anagram of", "permutation of" as a window | fixed window + matched counter | 04 |
| "concatenation of all words" | stride-by-wordLen windows | 04 |
| "replace at most k characters" | window with non-decreasing maxCount | 04 |
| "O(1) extra space", values in [1..n] | index-as-hash / cyclic sort / sign marking | 05 |
| "find the duplicate / missing without extra space" | XOR, sum, or cyclic placement | 05 |
| "does it loop / repeat forever" | visited set or Floyd cycle | 05 |
| "group the anagrams / similar items" | canonical key | 06 |
| "isomorphic", "follows the pattern" | two-way bijection maps | 06 |
| "points on a line", "rectangles", "same slope" | normalized geometric key | 06 |
| "merge accounts / same row or column" | DSU keyed by string/row-col | 06, 12 |
| "top k frequent" | bucket by count, or heap size k | 07 |
| "sort by frequency" | bucket sort | 07 |
| "task cooldown / n units apart" | maxFreq formula, or heap + cooldown queue | 07 |
| "sets of k consecutive numbers", "straight hands" | **ordered** map + greedy from smallest | 07 |
| "can be rearranged so no two adjacent are equal" | maxFreq ≤ (n+1)/2 | 07 |
| "design", "implement", class with methods | design decision tree (Part 4) | 08–10 |
| "O(1) get and put", "cache", "evict" | hash map + doubly linked list | 08 |
| "getRandom", "remove in O(1)" | ArrayList + index map + swap-with-last | 08 |
| "hits in the last 5 minutes", "recent calls" | circular buffer / queue purge | 09 |
| "get value at time t", "snapshot" | per-key sorted log + binary search | 09 |
| "median from stream" | two heaps | 09 |
| "add/remove/query ranges" | ordered map of disjoint intervals | 10 |
| "prefix", "autocomplete", "starts with" | trie (+ aggregates at nodes) | 10 |
| "serialize / deserialize" | preorder with null markers | 10 |
| "longest duplicate substring", "all codes of length k" | rolling hash (+ binary search) | 11 |
| "words differing by one character" | wildcard-pattern buckets, then BFS | 12 |
| "clone the graph/list with pointers" | old → new map | 12 |
| "build tree from descriptions/traversals" | value → node/index map | 12 |
| "word break", "string chain" | hash set + DP over strings | 12 |

---

## Part 6: Complexity Cheat Card (say these out loud in interviews)

| Structure / op | Time | Notes to say |
|---|---|---|
| `HashMap` put/get | O(1) average, **O(n) worst** | worst case = all keys collide (Java treeifies long buckets, so O(log n) for Comparable keys); mention it, then say inputs here are adversary-free |
| `TreeMap` (red-black) put/get | O(log n) | **only** reason to use it: `floorKey`/`ceilingKey`, ordered iteration |
| `array<int,26>` counter | O(1), tiny constant | prefer over map for lowercase letters — ~5× faster |
| Bitmask over ≤32 symbols | O(1) | set equality, "all present", parity all become integer ops |
| multiset (`TreeMap<K,Integer>` counts) insert/erase | O(log n) | removing the key drops **all** copies — decrement the count and remove the key only at 0 |
| `PriorityQueue` offer/poll | O(log n) | `remove(Object)` is O(n) → lazy delete or use TreeMap counts |
| Bucket-by-count top-K | O(n) | beats heap's O(n log k); say this when asked "can you do better?" |
| DSU (path compression + union by size) | ~O(1) amortized | string keys → intern to ids first |
| Trie insert/search of length L | O(L) | space O(total chars × alphabet) |
| BIT prefix sum / update | O(log n) | 1-indexed internally |
| Rolling hash over n chars | O(n) | double hash or verify on match to kill collisions |
| Prefix-sum map subarray scan | O(n) time, O(n) space | one pass, seed the empty prefix |
| Sliding window with counts | O(n) | each index enters and leaves once |

---

## Part 7: The 60-Second Worked Classifications (from YOUR list)

**LC 560 Subarray Sum Equals K** — Q1: contiguous, constraint is a SUM, negatives allowed →
prefix state. Key = prefix sum, value = count. Seed `{0:1}`. Guard: seed, and query *before*
inserting the current prefix.

**LC 3026 Maximum Good Subarray Sum** — endpoints must differ by exactly k → Q2 complement,
but the answer is a SUM → combine roles 4 + 5: map `value → minimum prefix sum seen just
before an occurrence of that value`. For each j, look up `nums[j]±k`. Guard: `long`;
"good" requires i<j so only look at earlier entries.

**LC 424 Longest Repeating Character Replacement** — Q1 window, "replace ≤ k" → window where
`len − maxCount ≤ k`. The trick: **never decrease maxCount** — the window only ever needs to
grow, so a stale maxCount can't produce a wrong maximum. Guard: don't try to recompute the max.

**LC 947 Most Stones Removed** — Q3 grouping, but "same row OR column" is transitive → DSU.
Canonical key trick: unite `row r` with `column c + 10001` so rows and columns share one
namespace. Answer = stones − components.

**LC 41 First Missing Positive** — Q5: O(1) space, answer in [1..n+1] → index-as-hash. Place
each `v ∈ [1..n]` at index `v−1` via `while`-swapping, then scan for the first mismatch.
Guard: `while` not `if`; skip when the target already holds the right value (else infinite loop).

**LC 460 LFU Cache** — Design. D1: get/put O(1). D2: lookup → map; "evict least frequent, then
least recent within that frequency" → buckets keyed by freq, each bucket a list ordered by
recency, plus `minFreq`. D3 invariant: `node.get(k)` is a valid node in `buckets.get(freq.get(k))`,
and `minFreq` is the smallest non-empty bucket. Guard: capacity 0; erase the bucket when it
empties and bump `minFreq` only in `touch`.

**LC 715 Range Module** — Design + intervals. Ordered map `start → end` of **disjoint,
non-adjacent** intervals. addRange: find the first interval that could touch
(`floorKey(left)` then step back), absorb all overlapping, insert the union. Guard:
half-open `[left, right)`; adjacency (`end == left`) must merge too.

**LC 1044 Longest Duplicate Substring** — Q8 substring identity + "longest" is monotone →
binary search length L, and for each L push rolling hashes into a map `hash → start index`,
verifying real equality on a hit. Guard: use 2 mods or verify; `long` overflow
is fine only if intended.

---

## How to use this framework (study protocol)

1. **Before solving**: say the Part 0 sentence, then run Steps 1–4. Write the classification as
   a comment: `// key=prefix sum, value=count, role=5 prefix-state → 03 §1`.
2. **Copy the template** from the matching toolkit and adapt — never re-derive.
3. **After solving**: check `14-problem-pattern-map.md`. Misclassified? That gap is your
   weakness — reread that toolkit section.
4. **Before the interview**: reread `13-edge-case-bible.md` and Part 4's four physics laws.
   Those two pages prevent most lost points.
