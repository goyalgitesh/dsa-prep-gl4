# 13 — Edge-Case Bible (Hashing & Design)

> Every bug this topic produces, organized so you can check the relevant list in 60 seconds
> before you say "I'm done". Read the Universal Ten every time; then the section for your
> pattern.

---

## The Universal Ten — check these on every hashing problem

| # | Check | Why it bites | Where |
|---|---|---|---|
| 1 | **Empty input** — `n == 0`, `""`, empty list | loops don't run, but `nums[0]` / `q.front()` / `*ms.begin()` still get called | everywhere |
| 2 | **Single element** — `n == 1` | pair problems must not pair an element with itself; windows of size 1 | 1, 219, 3 |
| 3 | **All duplicates** — `[7,7,7,7]` | frequency logic, "distinct" counts, value-class expansion | 1345, 128, 992 |
| 4 | **Negatives and zero** | modulo goes negative; `cnt[0]` collides with "absent"; index-as-hash breaks | 974, 560, 41 |
| 5 | **`defaultdict[key]` default-inserts** | reading `d[k]` on a `defaultdict` silently inserts the key (and a plain `dict` raises `KeyError`); use `k in d` / `d.get(k)` | all |
| 6 | **Overflow** — sums, products, packed keys | Python ints never overflow (C++/Java need `long` for prefix sums of 10⁵ × 10⁹); `(a+b)//2` on two ints is safe too | 560, 295, 2364 |
| 7 | **Ask-before-insert** | inserting the current element first lets it pair with itself | 1, 219, 3026 |
| 8 | **Seed the empty state** | `cnt[0] = 1`, `firstIdx[0] = -1`, `dp[0] = true` — the prefix ending nowhere | 560, 525, 139 |
| 9 | **Output order** | `dict` iterates in insertion order and `set` order is arbitrary — neither is sorted; re-scan the input when order matters | 387, 2225, 49 |
| 10 | **Duplicate keys in the input** | "unique values" is an assumption — check the constraints before keying by value | 496, 1110 |

**The one-line habit that prevents half of these:** before writing the loop, say out loud
*"I store `<key>` → `<value>`; I query **before** I insert; the empty state is `<seed>`."*

---

## A. Complement / pair counting (toolkit 02)

- **Query before insert.** With `target = 6, nums = [3,2,4]`, inserting first makes index 0 pair
  with itself.
- **Count vs indices.** Returning indices → store `value → index`. Counting pairs → store
  `value → count` and use `ans += cnt[key]++` (query and insert in one expression, in that
  order).
- **Duplicates:** `ans += cnt[c]` before `cnt[x]++`, never after.
- **k == 0** in k-diff problems (532) is a *different* branch: count values with frequency ≥ 2,
  not `cnt[x+0]`.
- **Only look one way.** For unordered pairs, query only `x + k` (not also `x − k`), or you
  double-count.
- **Sorting requirement.** 2007 (double array) and 1657-style problems need sorted order —
  and 2007 must handle zeros specially (`cnt[0]` must be even, pair zeros with zeros).
- **Python ints don't overflow** — packed keys and sums of values are safe (2364's `i − nums[i]` invariant); in C++/Java use `long`.
- **Fix-the-middle triples** (3583): decrement the right-side count **before** querying, and
  increment the left-side count **after** — otherwise the middle element counts itself.

## B. Prefix state (toolkit 03)

- **`cnt[0] = 1`** — a subarray starting at index 0 has no earlier prefix to subtract. Missing
  this is the #1 bug in 560/974/930.
- **Negative modulo:** Python's `x % k` is already non-negative for `k > 0`; in C++/Java write `((x % k) + k) % k` (their `%` yields negatives; 974 fails without this).
- **First index for LONGEST, last index for SHORTEST.** Insert only if absent when you want the
  longest (525, 1124); overwrite every time when you want the shortest (1590, 1658).
- **`firstIdx[0] = -1`** so a prefix of the whole array from index 0 yields length `j - (-1)`.
- **Length ≥ 2 constraints** (523): compare indices, don't just check existence.
- **Off-by-one in the identity.** `prefix[j] − prefix[i] == target` covers the range
  `(i, j]` — the left endpoint is *excluded*. Write `[i+1 .. j]` in a comment before coding.
- **±1 remapping:** map the two classes to `+1 / −1` and look for balance 0. For three or more
  classes you need a tuple of `k−1` differences (normalize by subtracting the first).
- **Parity masks** (1915): the state is a bitmask; check the mask itself plus each single-bit
  flip — `O(10n)`, not `O(2^10 n)`.
- **Difference arrays** (1674, 370, 1109): `d[l] += v; d[r+1] -= v;` — guard `r+1 == n`, and
  remember the answer is the *prefix sum* of `d`, so one final pass is mandatory.
- **2D prefix sums:** inclusion–exclusion `S[r2][c2] − S[r1-1][c2] − S[r2][c1-1] + S[r1-1][c1-1]`,
  with a 1-indexed padding row/column so the `-1`s are safe.

## C. Sliding window (toolkit 04)

- **Shrink `while`, not `if`.** One shrink is rarely enough.
- **Symmetric add/remove.** Every state update on entry needs its exact inverse on exit —
  write them as a mirrored pair.
- **Erase at zero** (`cnt[x] -= 1`, then `if cnt[x] == 0: del cnt[x]`) whenever you use `len(cnt)` as
  "number of distinct".
- **`matched` bookkeeping** (76, 567, 438): increment only when the count reaches the target
  exactly (`==`), decrement only when it drops below (`<`). Using `>=` / `<=` double-counts.
- **Fixed windows:** the window is complete when `i >= k-1`; remove element `i-k`, not `i-k+1`.
  Verify with `k = 1` and `k = n`.
- **Jump vs shrink** for 3: with the jump form, `l = max(l, last[c] + 1)` — the `max` is
  mandatory (test `"abba"`, which fails without it).
- **`exactly K = atMost(K) − atMost(K−1)`** (992, 930) — writing an "exactly" window directly
  almost never works.
- **Counting identities:** `res += r − l + 1` counts subarrays *ending* at `r`; `ans += l`
  counts those *starting* before `l`. Pick one and justify it.
- **Stale max** (424): `maxCount` is never decreased. That's correct — the answer only improves
  when `maxCount` grows — but you must be able to say why.
- **Non-contiguous is not a window.** If elements can be skipped, or the "window" can shrink
  from both ends, it's DP or a monotonic deque instead.

## D. Index-as-hash / O(1) space (toolkit 05)

- **`while`, not `if`,** in cyclic placement (41, 442) — one swap can bring in another
  misplaced value.
- **Compare values, not indices,** in the swap guard: `nums[i] != nums[nums[i]-1]`. Comparing
  indices loops forever on duplicates.
- **Bounds first:** `1 <= nums[i] <= n` before using it as an index.
- **Sign marking:** always index with `abs(nums[i]) - 1`, and check `> 0` before flipping so a
  value isn't negated twice.
- **Restore the input** if the caller may reuse it — or state that you're mutating it. An
  interviewer treating the input as read-only makes this approach invalid; ask.
- **XOR/sum identities** (268, 389, 2965): sums can overflow `int` for large n — prefer XOR, or
  cast.
- **Boyer-Moore** (169, 229): check `count == 0` **before** the value comparison, and for 229
  a verification pass is mandatory (a candidate is not guaranteed to qualify).
- **Floyd cycle** (141, 142, 202, 457): advance `fast` twice with a null check between hops;
  for 457, normalize the step with `((i + nums[i]) % n + n) % n`, reject one-element cycles
  (self-loops), require a consistent direction, and zero out visited runs to stay linear.
- **166 Fraction to Recurring Decimal:** Python ints handle the negation (`INT_MIN`), record the
  remainder's position **before** emitting its digit, and handle the sign once up front.

## E. Canonical keys (toolkit 06)

- **Delimiters are mandatory** in string keys: `"1,2"` vs `"12"`. Use `'#'` or `','` between
  every field, including after the last.
- **Fractions/slopes:** reduce by `gcd` **and** normalize the sign (force `dy > 0`, or
  `dx > 0` with `dy == 0`); never use `double`.
- **Sorted-signature keys** (49): `sort` the copy, not the original.
- **Two maps for bijections** (205, 290): one map only proves a function, not an injection —
  `s = "ab", t = "aa"` passes with one map and is wrong.
- **Namespace collisions** when two kinds of thing share an id space (947 rows vs columns):
  offset one by a constant larger than the other's range.
- **Transitive grouping is DSU, not a key** (721): "shares an email" isn't an equivalence
  relation you can hash — you must union.
- **Serialization as a key** (572, 652): null markers *and* delimiters, or `"1,2"` and
  `"12"` collide and different shapes hash equal.
- **Coordinate compression:** `sort` + `unique` + `erase` (the `erase` is required —
  `unique` doesn't shrink the vector in C++; in Python use `sorted(set(...))`), then `bisect_left` for the id.
- **Hash of a `list`** isn't allowed (unhashable) — convert it to a `tuple` (tuples of ints hash fine),
  or build a string key.

## F. Frequency and order (toolkit 07)

- **Bucket size `n + 1`** — a count can equal `n`.
- **Heap comparator direction (C++ `priority_queue` vs Python `heapq`):** the C++ comparator means "a comes before b", so
  **top is last**. For a min-heap, pass `greater`. When mixing keys with opposite directions
  (692), write the lambda as *"is a worse than b"* and trace one example.
- **Popping a size-k heap yields worst → best** — fill the result backwards or reverse it.
- **Tie-break rules must be explicit** (692: count DESC then lexicographic ASC). Read the
  statement; don't assume.
- **Ordered greedy** (846, 1296) needs sorted keys (`sorted(cnt)` / `SortedDict`) and skip-at-zero; consume all `need` copies
  of the start value at once or it's O(n·k).
- **621:** `max((maxFreq−1)(n+1) + numMax, len(tasks))`. The `max` handles the
  no-idle-needed case.
- **767:** check feasibility `maxFreq <= (n+1)/2` **before** constructing.
- **358:** an empty heap with a non-empty cooldown queue means impossible — return `""`.
- **Zero-event entities must still be inserted** (2225: a player who never lost).
- **Re-scan the input for order-sensitive answers** (387) — never rely on `set` iteration order.

## G. Design — universal (toolkits 08–10)

| Check | Bites in |
|---|---|
| **capacity == 0** | 146, 460 — a put must be a no-op, not a crash |
| **get on a missing key** returns the sentinel (−1), doesn't insert | 146, 706, 981 |
| **put on an existing key must UPDATE, not append** | 706, 707, 146 |
| **Removing the last element** / emptying the structure | 380, 622, 155 |
| **Removing a non-existent element** is a no-op returning false | 380, 355 |
| **Mutating a dict/list while iterating it** — iterate a copy (`list(d)`) or collect deletions first | 715, 460 |
| **Full and empty look identical** in a circular buffer — store `count`, not two pointers | 622, 641 |
| **A sorted multiset must remove ONE copy** — `SortedList.remove(v)`, not a filter that drops every copy | 2034, 480 |
| **State the INVARIANT before coding** and re-read it after | all |
| **Unbounded memory** if the stream never ends — name the purge or the cap | 359, 981, 355 |
| **Every structure updated by every op** — a `put` that touches the map but not the list is the classic LRU bug | 146, 460 |
| **Self-reference** — `follow(a, a)`, adding an edge to itself | 355 |

### Design, per-mechanism

- **LRU (146):** the node must store its **key** as well as its value, so eviction can erase the
  map entry. `get` counts as a use. Unlinking and re-linking a node moves it without invalidating the map's reference — that's why
  a hand-rolled doubly linked list works here and a plain `list` doesn't.
- **LFU (460):** on eviction take the **front** of `bucket[minFreq]`; after a touch, if the old
  bucket is empty **and** it was `minFreq`, increment `minFreq`. A fresh insert resets
  `minFreq = 1`.
- **380 Insert/Delete/GetRandom:** swap-with-last, then update the moved element's index
  **before** popping — and handle "the removed element *is* the last one" (the index update
  must not resurrect a deleted key).
- **155 MinStack:** push the running min alongside every value. This does **not** transfer to a
  queue (you can't undo the min when popping from the front) — that needs a monotonic deque.
- **232/225:** stack↔queue conversion is asymmetric. Two stacks give O(1) amortized queue
  (transfer only when the output stack is empty — never transfer eagerly); a queue-backed stack
  is O(n) on one of the two operations.
- **707 Linked List:** dummy head; `index > len` is invalid for `addAtIndex` but `index == len`
  is valid (append); maintain `size` explicitly.
- **Hash table from scratch (705/706):** `put` must scan the bucket and update in place;
  mention load factor, resizing, prime bucket counts, and chaining vs open addressing.
- **Circular queue (622/641):** `(head - 1 + cap) % cap` for the front insert — the `+ cap`
  is only needed in C++/Java; Python's `%` is already non-negative.
- **Trie (208):** the `terminal` flag distinguishes a word from a prefix; a dead prefix must
  stay dead (don't restart from the root).
- **Range Module (715):** state the half-open `[l, r)` convention first; `bisect_right`, then step back one index
  (`i -= 1`); merge on `<=` to absorb adjacency; a removal can **split** — insert the right
  remainder before truncating the left.
- **BIT (307):** 1-indexed internally (`i & -i` is 0 at `i = 0` → infinite loop); push the
  **delta**; keep the raw array to compute it.
- **Binary lifting (1483):** guard `-1` in both the build and the query.
- **Two heaps (295):** push through `lo`, then rebalance; cast to `double` before averaging the
  two tops.
- **Versioned reads (981, 1146):** "last ≤ x" is `bisect_right − 1`; handle `lo == 0`, or plant a
  baseline entry so the branch disappears. `snap()` is a counter, never a copy.
- **Iterators:** prepare the next value inside `next()`; skip empty containers with `while`,
  not `if`.

## H. Rolling hash (toolkit 11)

- Precompute `B^L` once; roll with `h·B − out·B^L + in`.
- Unsigned subtraction underflows — add the modulus (or `MOD*MOD`) before subtracting.
- **Verify on match**, or use two mods. Say which you chose.
- Binary search on length: state the monotonicity argument, set `hi = n-1`, and handle `L = 0`.
- Bit-code windows (1461): mask off the outgoing bit; use the pigeonhole early exit.

## I. Hybrids (toolkit 12)

- **Mark visited on enqueue**, never on pop — otherwise a node enters the queue once per parent.
- Check the target is reachable/present **before** the BFS (127: is `endWord` in the dict?).
- `source == target` → 0 steps (815).
- Erase a value class after its first expansion (1345, 3629) — that's what makes it O(n).
- 126: erase a whole level only **after** processing it, or parallel shortest paths vanish.
- 305: a repeated position must not increment the island count.
- Backtracking masks (37, 51): every set on the way down needs a mirrored unset on the way up.
- 17: empty input → `{}`, not `{""}`.
- 128: iterate the **set**, and only start counting at run starts.

---

## The 60-second pre-submit ritual

Run these seven in order. It is faster than one failed submission.

```
1. EMPTY & SINGLE  — run the code mentally on []  and [x]. Does anything index blindly?
2. SEED            — did I need cnt[0]=1 / firstIdx[0]=-1 / dp[0]=true? Is it there?
3. ORDER           — do I query before I insert? (Say the sentence.)
4. SYMMETRY        — every state add has an exact matching remove?
5. OVERFLOW        — any sum, product, or packed key that can exceed 2^31? long long?
6. TYPES & MOD     — negative %? unsigned underflow? double where I need exact?
7. INVARIANT       — restate it, then point at each line that could violate it.
```

For a **design** problem, replace step 2 with:

```
2'. OPS × STRUCTURES — draw the grid: every operation × every structure it must update.
                       A blank cell that should be filled is the bug.
```

---

## The five bugs that fail the most interviews

1. **Missing `cnt[0] = 1`.** The solution is otherwise perfect and returns the wrong answer on
   `[1,1,1], k=2`. Seed the empty prefix.
2. **Insert before query.** Self-pairing in Two Sum variants, `[1,1]` with `k = 0` in 219.
3. **Forgetting one structure in a design update.** The LRU map is updated, the list isn't;
   everything passes until an eviction happens.
4. **Comparator backwards.** The heap silently returns the k *least* frequent.
5. **`set` iteration order.** Passes locally, fails on the judge, and you can't
   reproduce it. Re-scan the input whenever order matters.
