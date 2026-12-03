# Extra Patterns B — seven techniques the core 25 days never teach

**These are add-ons, not a new day.** Every one of them is a *technique* the core plan
never forces you to write, but each is a single well-known LeetCode problem that a Google
interviewer can drop as a 45-min question. Bolt each onto the evening of the day whose
pattern family it belongs to — 20–30 min per problem, after the day's 5 (or 9) are logged.

| LC | Problem | Bolt onto | Budget | Why that day |
|---|---|---|---|---|
| 222 | Count Complete Tree Nodes | **Day 9 evening** (Trees I) | 20 min | You already have the (lo,hi)/spine-walking muscle from 98/230; this is the "exploit the *shape* guarantee" counterpart. |
| 622 + 641 | Design Circular Queue / Deque | **Day 23** (Design) | 30 min for the pair | Sits between 146 and 380 — the ring-buffer primitive that 362/346 are built on. Do them back-to-back; 641 is 622 plus two mutators. |
| 264 | Ugly Number II | **Day 14** (Heaps & K-way) | 20 min | Same k-way frontier as 23/373, except the frontier is 3 *pointers* instead of a heap. The contrast is the lesson. |
| 2376 | Count Special Integers | **Day 19 evening** (with the math/bits flash block) | 30 min | Digit DP is a whole family (357, 902, 1012, 233). It's the last unrepresented DP axis in the plan. |
| 155 | Min Stack | **Day 5** (Monotonic Stack) | 20 min | Warm-up before 84. Same "carry the auxiliary extremum with the stack" idea, minus the popping logic. |
| 96 | Unique Binary Search Trees | **Day 19** (Interval/Game DP) | 20 min | 312 teaches "split on the last element"; 96 teaches "split on the root". Same interval-DP skeleton, and Day 9's 105 makes the tree half free. |
| 403 | Frog Jump | **Day 16** (Linear & Sequence DP) | 25 min | The problem that proves "greedy on an array" has limits — direct foil to Day 21's 45/55. |

Total ≈ 2h 45m spread across six evenings. **Do not** stack them into one session: each one
is here because it's a *different* reflex, and the point is to attach it to the family it
belongs to so recognition transfers.

**Edge audit:** run `03-EDGE-CASE-MASTER.md` on all seven, same as any core problem.

---

## LC 222 — Count Complete Tree Nodes

**Recognize (target <2 min):**
- The words "**complete binary tree**" in the problem statement are not scenery — they are
  the entire question. The follow-up is *always* "the naive solution runs in O(n); can you
  use the completeness guarantee?" If you hand over a DFS counter you have answered a
  different, easier problem.
- Tell: a **structural guarantee** given for free (complete / perfect / BST / sorted) plus a
  request for a **count or a lookup**. That combination means the intended complexity is
  sub-linear, and the tool is spine-walking or index arithmetic, not traversal.
- Complexity target to state out loud before coding: **O(log² n)**. If you can't name the
  target complexity you can't steer toward it.

**Plan (say aloud before coding):**
- A **perfect** tree of height `h` (counting nodes on the spine, so a single node has
  `h = 1`) has exactly `2^h − 1` nodes. Detect perfect in O(log n): walk the **left spine**
  and the **right spine**; they are equal **iff** the tree is perfect. Return `(1 << h) − 1`.
- Otherwise `return 1 + count(left) + count(right)` — and here is the whole complexity
  argument: in a complete tree the last level fills left-to-right, so the "boundary" between
  filled and empty lies in **exactly one** subtree. **At most one child is imperfect.** The
  other child hits the `lh == rh` fast path and returns after two spine walks, no recursion.
- Therefore the recursion **follows a single root-to-leaf path**: O(log n) recursive frames,
  each doing O(log n) spine work. **Time O(log² n), space O(log n)** recursion stack.
- Mention the alternative with the same complexity: **binary search over the last level's
  `2^(h−1)` positions**, where "does node #i exist?" is answered by walking the bits of `i`
  down from the root in O(h). Same big-O, more index bugs — say it, code the spine version.
- Explicitly **reject the O(n) traversal**: it's 3 lines, it's correct, and it scores as a
  miss on this problem because it discards the given invariant. Offer it in one sentence as
  the baseline you're improving on, then don't write it.

**Edge cases to state:**
- `root == nullptr` → 0. First line.
- Single node → `lh == rh == 1` → `2^1 − 1 = 1`.
- A **perfect** tree → the fast path fires at the root, zero recursion, O(log n) total.
- The "left-heavy last level" shape (`[1,2,3,4,5,6]`) → the root fails the perfect test but
  the *left* child passes it. Run this one by hand; it's the case that proves only one side
  recurses.
- Height bound / shift width: `n ≤ 5·10⁴` ⇒ `h ≤ 17`, so `1 << h` is comfortably inside
  `int`. Say the number — an unqualified `1 << h` is the kind of thing that gets probed. If
  the constraint moved to 10⁹ nodes you'd need `1LL << h`.
- Off-by-one in the height convention: pick "number of nodes on the spine" or "number of
  edges" and **write the formula that matches** (`2^h − 1` vs `2^(h+1) − 1`). Mixing them is
  the standard 222 bug.
- Don't assume `left` exists when `right` does — in a complete tree that can't happen, but
  a guard is free and shows you know why it can't.

**C++ reference:**

```cpp
/**
 * Definition for a binary tree node.
 * struct TreeNode {
 *     int val;
 *     TreeNode *left;
 *     TreeNode *right;
 *     TreeNode() : val(0), left(nullptr), right(nullptr) {}
 *     TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
 *     TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}
 * };
 */
class Solution {
public:
    int countNodes(TreeNode* root) {
        if (!root) return 0;

        int leftHeight  = spineHeight(root, /*goLeft=*/true);
        int rightHeight = spineHeight(root, /*goLeft=*/false);

        // Spines equal <=> the tree is PERFECT <=> closed form, no traversal.
        // Height counts NODES, so a single node has height 1 and 2^1 - 1 == 1.
        if (leftHeight == rightHeight) return (1 << leftHeight) - 1;

        // Imperfect. In a COMPLETE tree the last level fills left-to-right, so the
        // fill boundary lies in exactly one subtree => at most ONE of these two calls
        // recurses further; the other returns via the fast path above.
        // That is why the recursion is a single path: O(log n) frames x O(log n) spine.
        return 1 + countNodes(root->left) + countNodes(root->right);
    }

private:
    // Number of nodes from `node` down the all-left (or all-right) spine.
    int spineHeight(TreeNode* node, bool goLeft) const {
        int h = 0;
        while (node) {
            ++h;
            node = goLeft ? node->left : node->right;
        }
        return h;
    }
};
```

**Dry run:** `[1,2,3,4,5,6]` (root 1; children 2,3; 2's children 4,5; 3's left is 6)
- Root: left spine `1→2→4` = 3, right spine `1→3` = 2 (node 3 has no right child) → **not**
  perfect → `1 + count(2) + count(3)`.
- Node 2: left spine `2→4` = 2, right spine `2→5` = 2 → perfect → `2² − 1 = 3`. **No recursion
  on this side** — that's the O(log² n) in action.
- Node 3: spines 2 and 1 → imperfect → `1 + count(6) + count(nullptr)` = `1 + 1 + 0 = 2`.
  Total `1 + 3 + 2 =` **6**.

**Unlocks:**
- **LC 919 (Complete Binary Tree Inserter):** the node *count* is the array index of the next
  insertion point, so once you have `n` you bit-walk `(n+1)`'s binary representation from the
  root to find the parent — insert becomes O(log n) with no queue. 222 is its constructor.
- **LC 958 (Check Completeness of a Binary Tree):** the O(n) *verifier* of the property 222
  gets handed for free — BFS and assert that no non-null node appears after the first null.
- **LC 1104 (Path In Zigzag Labelled Binary Tree):** same reflex (perfect-tree index
  arithmetic instead of traversal), with a per-level mirror `label → rowStart + rowEnd − label`.

---

## LC 622 — Design Circular Queue  ·  LC 641 — Design Circular Deque

**Recognize (target <2 min):**
- "**Fixed size**" + "**circular**" + "reuse the freed space" → **ring buffer**: one
  `vector<int>` of exactly `k` slots plus integer bookkeeping. There is no allocation after
  the constructor, and that is the point of the problem.
- Design-round tell: the API is all O(1) and the capacity is bounded ⇒ they want the array,
  not `std::deque`. Wrapping `std::deque` "solves" it and fails the intent; say that you
  *could*, then build the buffer.
- 641 is 622 plus `insertFront` / `deleteLast`. Do not treat it as a new problem — the only
  genuinely new line is the **backwards** head move, which is where the modular guard earns
  its keep.

**Plan (say aloud before coding):**
- State: `vector<int> buf(k)`, `int cap = k`, `int head` (index of the front element),
  `int count` (number of live elements). Derived: `tail slot = idx(head + count)`,
  `last element = idx(head + count - 1)`.
- **Why `count` and not head/tail alone:** with only `head` and `tail`, `head == tail` means
  *both* empty and full — the states are indistinguishable. The classic workaround is the
  **sacrificial slot**: allocate `k+1` cells and define `full ⟺ idx(tail + 1) == head`, which
  (a) wastes a cell, (b) makes `size()` a two-step `((tail - head) + cap) % cap`, and (c)
  leaves you juggling an extra invariant in a 15-minute slot. Carrying `count` costs one
  `int`, makes `isEmpty`/`isFull`/`size` plain integer comparisons, and lets the array be
  exactly `k`. Its only obligation: **keep it in sync in every mutator** — which is easy
  because every mutator is `±1`.
- **Modular index arithmetic.** All index math goes through one helper
  `idx(i) = ((i % cap) + cap) % cap`. The double-mod is not superstition: C++ integer `%`
  truncates toward zero, so `-1 % 5 == -1`, and `buf[-1]` is undefined behaviour. `insertFront`
  computes `head - 1`, which is exactly `-1` when `head == 0`. For the forward direction
  (`head + count`, max `2·cap − 1`) a single `%` would do; for the single-step backward move
  `(head + cap - 1) % cap` also works, and is cheaper. Use the guarded helper everywhere for
  uniformity, and **say** which of the two you'd micro-optimise to.
- Every operation: **O(1) time, O(k) space**, no dynamic allocation after construction.
- Guard the read accessors: `Front`/`Rear`/`getFront`/`getRear` return **−1** when empty —
  `idx(head + count - 1)` with `count == 0` computes `head - 1`, a live-looking index into
  stale data. The `isEmpty()` check is correctness, not politeness.
- `deleteLast` is just `--count`. Don't clear the slot; the next `insertLast` overwrites it.

**Edge cases to state:**
- `k == 1` → the same slot is both front and rear; enqueue-dequeue-enqueue must work.
  Test it, it's the cheapest bug to find.
- Empty: every dequeue/delete returns `false`, every getter returns `−1`.
- Full: every insert returns `false` **and mutates nothing** — return before touching `head`.
- Wrap-around with a **non-zero head**: fill, dequeue once, enqueue once. The new element
  must land at index 0. This is the only test that actually exercises the modulus.
- `insertFront` from `head == 0` → the negative-index case the `((i % n) + n) % n` guard
  exists for.
- Interleaved front/back inserts until full on a deque of size 3 (`insertFront`,
  `insertLast`, `insertFront`) — head walks backwards past 0 twice.
- `k == 0` is excluded by constraints (`1 ≤ k ≤ 1000`), but ask: it would make `idx` divide
  by zero. A free point for naming it.
- Values may be any `int` including `−1`, so **`−1` is not a sentinel inside `buf`** — never
  test `buf[i] == -1` to infer emptiness. `count` is the single source of truth.

**C++ reference (LC 622):**

```cpp
class MyCircularQueue {
public:
    explicit MyCircularQueue(int k) : buf(k), cap(k), head(0), count(0) {}

    bool enQueue(int value) {
        if (isFull()) return false;              // reject BEFORE mutating anything
        buf[idx(head + count)] = value;          // one past the last element == tail slot
        ++count;
        return true;
    }

    bool deQueue() {
        if (isEmpty()) return false;
        head = idx(head + 1);                    // forget the front slot; no clearing needed
        --count;
        return true;
    }

    int Front() const { return isEmpty() ? -1 : buf[head]; }

    // Guard is mandatory: with count == 0 this index expression is head - 1,
    // which points at stale data (and at -1 when head == 0).
    int Rear() const { return isEmpty() ? -1 : buf[idx(head + count - 1)]; }

    bool isEmpty() const { return count == 0; }
    bool isFull()  const { return count == cap; }

private:
    vector<int> buf;
    int cap;      // exactly k -- no sacrificial slot, because `count` disambiguates
    int head;     // index of the front element
    int count;    // live element count: the ONLY source of truth for empty/full

    // C++ % truncates toward zero (-1 % 5 == -1), so normalise into [0, cap).
    int idx(int i) const { return ((i % cap) + cap) % cap; }
};
```

**C++ reference (LC 641)** — identical state, two extra mutators:

```cpp
class MyCircularDeque {
public:
    explicit MyCircularDeque(int k) : buf(k), cap(k), head(0), count(0) {}

    bool insertFront(int value) {
        if (isFull()) return false;
        head = idx(head - 1);                    // THE negative step: head == 0 gives -1,
        buf[head] = value;                       // which is why idx() double-mods.
        ++count;
        return true;
    }

    bool insertLast(int value) {
        if (isFull()) return false;
        buf[idx(head + count)] = value;
        ++count;
        return true;
    }

    bool deleteFront() {
        if (isEmpty()) return false;
        head = idx(head + 1);
        --count;
        return true;
    }

    bool deleteLast() {
        if (isEmpty()) return false;
        --count;                                 // the tail slot is simply forgotten
        return true;
    }

    int getFront() const { return isEmpty() ? -1 : buf[head]; }
    int getRear()  const { return isEmpty() ? -1 : buf[idx(head + count - 1)]; }

    bool isEmpty() const { return count == 0; }
    bool isFull()  const { return count == cap; }

private:
    vector<int> buf;
    int cap, head, count;
    int idx(int i) const { return ((i % cap) + cap) % cap; }
};
```

**Dry run:** `MyCircularQueue(3)` → `enQueue 1,2,3` → `head=0, count=3`, `buf=[1,2,3]`.
- `enQueue(4)` → `isFull()` (`count == cap`) → **false**, nothing mutated. `Rear()` = `buf[idx(2)]` = **3**.
- `deQueue()` → `head=1, count=2`. Now `enQueue(4)` → `buf[idx(1+2)] = buf[0] = 4` — **the wrap**.
- `Front()` = `buf[1]` = **2**; `Rear()` = `buf[idx(1+3-1)]` = `buf[0]` = **4**. Buffer is `[4,2,3]` with a logical order of 2,3,4.

**Unlocks:**
- **LC 346 (Moving Average from Data Stream):** literally this class with a running `sum`
  maintained alongside `count`; the window is the buffer, so no eviction bookkeeping at all.
- **LC 362 (Design Hit Counter):** the modular-index idea with **time as the index** —
  `buckets[t % 300]` plus a parallel `stamp[t % 300]` so you can tell a stale bucket from a
  live one. Same guard, different key.
- **LC 933 (Number of Recent Calls):** the degenerate case — monotone timestamps mean a plain
  `queue<int>` with front-eviction suffices; recognising when you *don't* need the ring buffer
  is worth as much as building one.
- **LC 353 (Design Snake Game):** deque of body cells **plus** a hash set for O(1) self-collision;
  the ring-buffer discipline generalises to "front/back mutation with an auxiliary index".

---

## LC 264 — Ugly Number II

**Recognize (target <2 min):**
- "The **n-th** smallest value in a set closed under multiplication by a fixed factor list"
  → generate in sorted order by **merging one sorted stream per factor**. Every ugly number
  is `2×`, `3×` or `5×` an *earlier* ugly number, so the answer array is its own input.
- This is the same **k-way frontier** shape as Day 14's 23 and 373, with the frontier held in
  `k` integer pointers instead of a heap. Recognise the swap by *bounded k* and
  *monotone streams*.
- Anti-tell: "check each integer for uglyness" is exponentially wasteful — the 1690th ugly
  number is 2,123,366,400, so trial division scans two billion candidates. Say the number.

**Plan (say aloud before coding):**
- `ugly[0] = 1`. Three cursors `i2, i3, i5` into `ugly`, each meaning "the next ugly number I
  will multiply by my factor". Candidates `2*ugly[i2]`, `3*ugly[i3]`, `5*ugly[i5]`; the next
  ugly number is their minimum.
- **The critical detail: advance _every_ cursor whose candidate equals the chosen minimum,
  not just one.** Two cursors can tie — `6 = 2×3 = 3×2` — and advancing only the first
  leaves the other cursor still pointing at a product of 6, which then gets emitted a second
  time, shifting every subsequent answer. Three separate `if`s, no `else if`, no `switch`.
  This is the only line in the problem, and it's the line people get wrong.
- **Time O(n)** (three multiplications and three comparisons per element), **space O(n)** for
  the table. Contrast the heap version aloud: min-heap seeded with 1, pop the min, push
  `2x/3x/5x`, plus a `unordered_set<long long>` **for dedup** — O(n log n) time, and without
  the visited set the heap grows 3× per pop and blows up. Same answer, strictly worse, and
  needs an extra data structure to handle the exact duplicate problem the tie rule solves for
  free.
- **Overflow:** the *answer* fits in `int` but only just — `n ≤ 1690` ⇒
  `ugly[1690] = 2,123,366,400` against `INT_MAX = 2,147,483,647`, about 1% of headroom. The
  **candidates do not**: `5 * ugly[i5]` is evaluated on values already near 2·10⁹ and
  overflows `int` outright. Compute candidates in `long long`, cast on store. State this
  before coding, not after a wrong answer.

**Edge cases to state:**
- `n = 1` → 1. `1` is ugly by convention (empty product), and it seeds the whole table.
- `n = 7` → 8, i.e. the sequence 1,2,3,4,5,6,8 — **7 is not ugly**. Use this as your dry run
  because it contains the 6 tie.
- The tie step itself (`k = 5` below): with a single `else if` you emit 6 twice and every
  later answer is wrong by one position. Assert it in the dry run.
- `int` overflow on the candidate multiply (above). `long long` candidates, cast on store.
- The three cursors are all indices into the **same** growing array — never read `ugly[k]`
  before it's written; each cursor is strictly `< k` by construction, so it can't happen, but
  say why.
- Duplicates in the heap variant: no `visited` set ⇒ memory blowup and repeated pops.
- Only the last value is asked for, but you need the whole prefix — the table is not
  optional, and `O(n)` space is the accepted answer (there's no O(1)-space form).

**C++ reference:**

```cpp
class Solution {
public:
    int nthUglyNumber(int n) {
        vector<int> ugly(n);
        ugly[0] = 1;                      // 1 is ugly by convention and seeds the merge

        // Each cursor = "the next already-generated ugly number I will scale".
        int i2 = 0, i3 = 0, i5 = 0;

        for (int k = 1; k < n; ++k) {
            // long long: ugly[] reaches ~2.1e9, so 5 * ugly[i5] overflows int.
            long long c2 = 2LL * ugly[i2];
            long long c3 = 3LL * ugly[i3];
            long long c5 = 5LL * ugly[i5];

            long long next = min({c2, c3, c5});
            ugly[k] = static_cast<int>(next);

            // CRITICAL: advance EVERY tying cursor. 6 == 2*3 == 3*2, so with an
            // `else if` the 3-cursor would still point at a product of 6 and emit it
            // a second time. Three independent ifs -- this IS the dedup.
            if (c2 == next) ++i2;
            if (c3 == next) ++i3;
            if (c5 == next) ++i5;
        }
        return ugly[n - 1];
    }
};
```

**Dry run:** `n = 7`, expecting 8.
- `k=1`: candidates 2,3,5 → `next=2`, `i2→1`. `k=2`: 4,3,5 → 3, `i3→1`. `k=3`: 4,6,5 → 4, `i2→2`.
- `k=4`: 6,6,5 → 5, `i5→1`. **`k=5`: `c2 = 2·3 = 6`, `c3 = 3·2 = 6`, `c5 = 10` → `next = 6`,
  and _both_ `i2→3` and `i3→2`.** This is the tie.
- `k=6`: `c2 = 2·4 = 8`, `c3 = 3·3 = 9`, `c5 = 10` → **8**. Table `1,2,3,4,5,6,8` ✓. With a
  single-cursor advance, `k=6` would have produced `c3 = 3·2 = 6` again → duplicate, and the
  answer would be 6.

**Unlocks:**
- **LC 313 (Super Ugly Number):** the k-factor generalisation — replace three cursors with
  `vector<int> idx(k)` and the same "advance all ties" sweep. **O(nk)** with cursors vs
  **O(nk log k)** with a heap of frontier entries; for `k ≤ 100` the cursor sweep wins and is
  shorter. The tie rule is unchanged and now matters more (many more collisions).
- **LC 1201 (Ugly Number III):** looks like a sibling, is not — "divisible by a, b, or c"
  is *not* a multiplicative closure, so generation is hopeless. It's
  **binary search on the answer + inclusion–exclusion with LCMs**. Recognising that the
  generation trick does *not* apply is the actual test.
- **LC 23 / 373 (Day 14 cores):** same k-way frontier; the pointer form works only when each
  stream is generated from the output itself. When streams are external, you need the heap.

---

## LC 2376 — Count Special Integers

**Recognize (target <2 min):**
- "**How many integers in `[1, n]`** satisfy a **per-digit** property" → **digit DP**. Two
  signals together: the bound is a *number* (not a length), and the predicate reads the
  decimal representation. `n ≤ 2·10⁹` rules out iteration; there is no closed form once the
  bound is arbitrary.
- "All digits are **distinct**" → the per-digit state is a **10-bit used-digit mask**.
  Other problems in the family swap the mask for a remainder, the previous digit, or a
  running count — the skeleton doesn't change.
- Contrast to place: **LC 357** is this problem with `n = 10^k − 1`, i.e. a bound that's
  *all nines* — no `tight` needed, so it collapses to the product `9 · 9 · 8 · 7 · …`.
  The `tight` flag is exactly the machinery that generalises 357 to an arbitrary bound.
  **LC 233** is the same skeleton with the state being "how many 1s have I placed" instead of
  a mask. Say both — it shows you see the family, not the instance.

**Plan (say aloud before coding):**
- Digits of `n` as a string `s`, length `L ≤ 10`. Recurse over positions with state
  `(pos, mask, tight, started)`:
  - `pos` — index into `s`, most significant first.
  - `mask` — bit `d` set if digit `d` is already used (this problem's payload).
  - `tight` — the prefix built so far *equals* `n`'s prefix, so this position is capped at
    `s[pos]`; once you place anything smaller, `tight` is false forever after.
  - `started` — at least one non-zero digit placed. Suppresses leading zeros, which matters
    for **two** reasons here: a leading zero must not mark `0` as used in the mask, and the
    number `0` itself must not be counted (the range starts at 1).
- Transition: if `!started`, one branch keeps skipping (and **drops `tight`**, because a
  shorter number is automatically below `n`); otherwise loop `d` from `started ? 0 : 1` up to
  `tight ? s[pos]-'0' : 9`, skip `d` already in `mask`, recurse with
  `tight && d == hi`, `started = true`.
- Base case `pos == L` → `started ? 1 : 0`.
- **Memoise only `(!tight && started)` states**, keyed `[pos][mask]`. Justify it: `tight`
  states form a single chain of length ≤ L, and `!started` states likewise ≤ L, so they're
  visited O(L) times total and caching them would need them in the key for no gain.
- **Time O(L · 2¹⁰ · 10) ≈ 10⁵**, **space O(L · 2¹⁰)** ≈ 40 KB. Trivial — the cost of digit
  DP is *thinking*, never running.
- Prefer a **member function over `std::function`**: no type-erasure overhead, and the memo
  lives as a member instead of a captured reference. Worth one sentence in the interview.

**The reusable skeleton (this is the actual deliverable — the family is large):**

```cpp
// go(pos, <payload>, tight, started)
//   pos      : index into to_string(n), 0 = most significant
//   payload  : the problem-specific accumulator --
//                LC 2376 -> 10-bit used-digit mask
//                LC 902  -> nothing (an allowed-digit set filters the loop instead)
//                LC 233  -> running count of the digit you're tallying
//                "divisible by k" -> running remainder
//                "no two adjacent equal" -> the previous digit
//   tight    : prefix == n's prefix, so this digit is capped at s[pos]
//   started  : a non-zero digit has been placed (leading-zero suppression).
//              Needed whenever the answer depends on the LENGTH or on the digit SET.
//
// base    : pos == L -> 1 if the number is non-empty/valid, else 0
// memo    : ONLY for (!tight && started) -- the other states are O(L)-visited
// answer  : go(0, initial, /*tight=*/true, /*started=*/false)
```

**Edge cases to state:**
- `n < 10` → answer is `n` (every 1-digit number is special). Check `n = 1` → 1.
- `n = 20` → **19**: everything in 1..20 except 11. Small enough to verify by hand; do it.
- Without `started`, leading zeros set bit 0 in the mask and every multi-digit number loses
  the digit `0` — and `0` itself gets counted. It's the state people drop first.
- The skip branch must pass `tight = false`. Keeping `tight` there over-restricts shorter
  numbers and silently undercounts.
- `tight && d == hi` — not `d == hi` alone. Propagating `tight` when you were already free
  cuts off valid numbers.
- No integer > 10 digits can be special (pigeonhole on 10 distinct digits); `n ≤ 2·10⁹` keeps
  `L ≤ 10` so it never bites, but naming it shows you know the bound is structural.
- Overflow: the answer for `n = 2·10⁹` is 5,974,650, and the family-wide maximum (every
  distinct-digit integer, i.e. up to 9,876,543,210) is only 8,877,690 — comfortably `int`. Say
  it rather than reflexively reaching for `long long`.
- Off-by-one on the range: the problem is `[1, n]` **inclusive** of `n`. The `tight` chain
  ending with all digits matched is what includes `n` itself; verify with `n = 20` → 20 counts.

**C++ reference:**

```cpp
class Solution {
public:
    int countSpecialNumbers(int n) {
        digits = to_string(n);
        // memo[pos][mask], valid ONLY for states with (!tight && started).
        memo.assign(digits.size(), vector<int>(1 << 10, -1));
        return go(0, /*mask=*/0, /*tight=*/true, /*started=*/false);
    }

private:
    string digits;
    vector<vector<int>> memo;

    int go(int pos, int mask, bool tight, bool started) {
        if (pos == (int)digits.size())
            return started ? 1 : 0;             // reject the all-skipped number (0)

        // Tight states form one chain of length <= L, and !started states likewise,
        // so caching them would need them in the key for no benefit.
        if (!tight && started && memo[pos][mask] != -1) return memo[pos][mask];

        int total = 0;

        // Branch A: still suppressing leading zeros -> the number ends up SHORTER
        // than n, hence strictly below it, hence tight must drop unconditionally.
        if (!started) total += go(pos + 1, mask, /*tight=*/false, /*started=*/false);

        int hi = tight ? digits[pos] - '0' : 9;
        int lo = started ? 0 : 1;               // no leading zero on the first real digit

        for (int d = lo; d <= hi; ++d) {
            if (mask >> d & 1) continue;        // digit reused -> not "special"
            total += go(pos + 1, mask | (1 << d), tight && d == hi, /*started=*/true);
        }

        if (!tight && started) memo[pos][mask] = total;
        return total;
    }
};
```

**Dry run:** `n = 20`, `digits = "20"`, expecting 19.
- Skip branch at `pos 0` → `go(1, 0, false, false)`: skip again → 0 (never started); or place
  `d = 1..9` → each finishes → **9** (the numbers 1–9).
- `d = 1` at `pos 0` (`hi = 2`, so `tight` drops): `go(1, {1}, false, true)` loops `d = 0..9`
  minus `1` → **9** (10, 12, 13, …, 19).
- `d = 2` at `pos 0` (`d == hi`, `tight` stays): `hi = 0`, so only `d = 0`, not in mask →
  **1** (the number 20 itself, which is why the inclusive bound works).
- Total `9 + 9 + 1 =` **19** ✓ (1..20 minus 11).

**Unlocks:**
- **LC 357 (Count Numbers with Unique Digits):** the bound is `10^k`, so `tight` is dead code
  and the whole thing is `1 + Σ 9·9·8·…`. Solve it in closed form and *say* it's 2376 with the
  bound relaxed.
- **LC 1012 (Numbers With Repeated Digits):** the exact complement — `n − countSpecialNumbers(n)`.
  One line once you have this function. Recognising the complement is the entire problem.
- **LC 902 (Numbers At Most N Given Digit Set):** identical `(pos, tight, started)` skeleton;
  drop the mask and filter the digit loop by the allowed set instead. The cleanest proof that
  the skeleton is reusable.
- **LC 233 (Count Digits One, in the Day 19 flash block):** same recursion with a running
  tally as the payload instead of a mask — or the O(L) per-place closed form. Do both once and
  digit DP stops being scary.

---

## LC 155 — Min Stack

**Recognize (target <2 min):**
- "Push / pop / top / **retrieve the minimum**, all in **constant time**" → carry the
  auxiliary extremum *alongside the stack*, not recomputed from it. The insight is that a
  stack's minimum is a **function of the prefix**, and pop restores an earlier prefix — so the
  old minimum was already known and just needs to be recoverable.
- Design-round tell: an O(1) accessor for an aggregate over a LIFO container. The same reflex
  handles max, or `(min, max)`, or any aggregate with a cheap "value at the time of push".
- This is the 5-minute warm-up before Day 5's 84/907, where the stack itself carries the
  invariant rather than a piggybacked scalar.

**Plan (say aloud before coding):**
- **Primary — pair per entry.** Each entry stores `{value, min of the whole stack up to and
  including this entry}`. Push computes `min(val, st.back().second)`; pop is a plain
  `pop_back`; `getMin()` is `st.back().second`. **O(1) everything, O(n) space with a 2×
  constant.** This is the version to write: five lines, nothing to get wrong, and it survives
  every follow-up.
- **Variant — single stack of encoded deltas.** Keep one `int minVal` and push
  `val − minVal` instead of `val`. The delta is **negative iff `val` is a new minimum**, which
  makes it self-describing: `top()` returns `minVal` when the delta is negative (that entry
  *is* the min) and `minVal + delta` otherwise; `pop()` restores `minVal − delta` when the
  delta is negative. Same O(1), one scalar of overhead instead of a parallel column.
- **The overflow warning, stated before you write it:** `val − minVal` with both endpoints in
  `[−2³¹, 2³¹−1]` ranges up to ~2³², so the delta **does not fit in `int`**. Store deltas as
  `long long`. The commonly-posted `2*val − minVal` encoding is worse — it overflows for
  ordinary inputs. Pushing `INT_MIN` after `INT_MAX` is the concrete killer, and LeetCode's
  constraints (`−2³¹ ≤ val ≤ 2³¹−1`) permit exactly that. If you can't say the range out loud,
  write the pair version and move on.
- **Also mention the two-stack form** (a main stack plus a min-stack that only pushes when
  `val <= getMin()`): it looks cleaner and has a real trap — the comparison must be `<=`, not
  `<`, or duplicate minima get popped once and lost. That trap is why the pair version is the
  safer default.

**Edge cases to state:**
- **Duplicate minima**: `push(1), push(1), pop(), getMin()` must still be 1. Kills the
  two-stack version written with `<`.
- Popping the current minimum → `getMin()` must reveal the *previous* minimum, not `INT_MAX`.
  `push(-2), push(0), push(-3), getMin() = -3, pop(), getMin() = -2`.
- Single element: `getMin() == top()`.
- First push has no previous min — seed `minVal = val` (delta version) or read the empty check
  (pair version). Don't initialise `minVal = INT_MAX` and then compute a delta against it;
  that's the overflow case, immediately.
- `INT_MIN` / `INT_MAX` values: fine in the pair version, **requires `long long`** in the
  delta version.
- Empty-stack `top()` / `getMin()` / `pop()` are UB per the problem's contract ("methods are
  always called on a non-empty stack"). **Ask about it**, then say you'd either assert or
  return an `optional` in production code.
- Monotone input (strictly increasing) → the delta version stores all non-negative deltas and
  `minVal` never moves; strictly decreasing → all deltas negative. Trace both directions once.

**C++ reference (primary — pair per entry):**

```cpp
class MinStack {
public:
    MinStack() = default;

    void push(int val) {
        // Second field = minimum over the ENTIRE stack up to and including this entry.
        // Because pop() restores an earlier prefix, the earlier minimum is already stored.
        int runningMin = st.empty() ? val : min(val, st.back().second);
        st.push_back({val, runningMin});
    }

    void pop()        { st.pop_back(); }
    int  top()  const { return st.back().first;  }
    int  getMin() const { return st.back().second; }

private:
    vector<pair<int, int>> st;   // {value, min of stack[0..i]}
};
```

**Variant — single stack of encoded deltas** (O(1) extra space beyond the values):

```cpp
class MinStack {
public:
    void push(int val) {
        if (st.empty()) {
            minVal = val;
            st.push_back(0);                     // delta against itself
            return;
        }
        // long long is REQUIRED: val - minVal spans ~2^32 for int endpoints
        // (push(INT_MAX) then push(INT_MIN) is legal per constraints).
        // The popular `2*val - minVal` encoding overflows even sooner -- avoid it.
        st.push_back(static_cast<long long>(val) - minVal);
        if (val < minVal) minVal = val;          // delta < 0  <=>  new minimum
    }

    void pop() {
        long long delta = st.back();
        st.pop_back();
        // A negative delta means THIS entry was the minimum, so undo it:
        // previous min = current min - delta.
        if (delta < 0) minVal = static_cast<int>(minVal - delta);
    }

    int top() const {
        long long delta = st.back();
        // delta < 0  =>  this entry IS the current minimum.
        // delta >= 0 =>  minVal is unchanged since the push, so val = minVal + delta.
        return delta < 0 ? minVal : static_cast<int>(minVal + delta);
    }

    int getMin() const { return minVal; }

private:
    vector<long long> st;   // encoded deltas, NOT raw values
    int minVal = 0;         // minimum of the live stack
};
```

**Dry run (delta version):** `push(-2), push(0), push(-3)`
- `push(-2)`: empty → `st = [0]`, `minVal = -2`.
- `push(0)`: delta `0 − (−2) = 2 ≥ 0` → `st = [0, 2]`, `minVal` unchanged.
- `push(-3)`: delta `−3 − (−2) = −1 < 0` → `st = [0, 2, −1]`, `minVal = −3`. `getMin()` = **−3**.
- `pop()`: delta `−1 < 0` → `minVal = −3 − (−1) =` **−2**. `top()`: delta `2 ≥ 0` →
  `−2 + 2 =` **0** ✓.

**Unlocks:**
- **LC 716 (Max Stack):** the same class **until** `popMax()`, which is not O(1) with a
  piggybacked scalar — you need a `map<int, vector<node*>>` plus a doubly-linked list (or two
  heaps with lazy deletion) for O(log n). The delta trick dies here; knowing *why* is the point.
- **LC 895 (Maximum Frequency Stack):** same "carry the aggregate with the container" idea, but
  the aggregate is a frequency, stored as `stack`-per-frequency plus a `maxFreq` counter.
- **LC 232 (Implement Queue using Stacks):** compose it — a **min-queue** is two min-stacks
  with amortised O(1) transfer, since each min-stack answers its own half.
- **LC 239 (Sliding Window Maximum):** the sibling for a *window* instead of a stack; the
  scalar no longer suffices because eviction happens at the far end, so you need a monotone
  deque. Recognising "which end do elements leave from" picks between the two.

---

## LC 96 — Unique Binary Search Trees

**Recognize (target <2 min):**
- "**How many** structurally unique BSTs store values `1..n`" → count, not construct → DP.
  Fix the **root**: if the root is `i`, the left subtree holds `1..i−1` and the right holds
  `i+1..n`, and the two choices are independent, so the count **multiplies**. Sum over roots.
- **The collapse that makes it O(n²) and not exponential:** the count depends only on the
  **size** of the value interval, never on which values it contains — any `k` distinct
  sortable values admit the same set of BST shapes. So the natural interval DP `dp[i][j]`
  degenerates to a 1-D `g[len]`. **Say this out loud**; it's the insight the interviewer is
  listening for, and it's exactly what LC 95 *cannot* do because it needs the real values.
- The sequence is the **Catalan numbers** (1, 1, 2, 5, 14, 42, …). Naming it is free credit;
  deriving the recurrence is the actual answer. Don't lead with the closed form.
- Same interval-DP skeleton as Day 19's 312, with "which element is the root" playing the role
  of "which balloon is burst last".

**Plan (say aloud before coding):**
- `g[0] = 1` — the **empty tree is one shape**, not zero. Getting this wrong zeroes every
  product; it's the entire base case.
- `g[len] = Σ_{root=1..len} g[root−1] · g[len−root]`. Left subtree gets `root−1` values, right
  gets `len−root`. The two sizes always sum to `len−1`.
- **Time O(n²), space O(n)**. Mention the closed form `C(2n,n)/(n+1)` as an O(n) alternative
  and then say why you're not using it: it needs exact big-integer or careful ordered division
  to avoid overflow, and it doesn't generalise to the constrained variants an interviewer will
  ask next ("what if the tree must be full?", "what if height ≤ h?"). The DP does.
- Point at **LC 95 (Unique BSTs II)**, which the plan covers via Day 9's construction work, as
  the **constructive** twin: recurse on `(lo, hi)`, pick each root, take the **cross product**
  of the left and right lists. Its output size *is* `g[n]`, which is why 95's constraint is
  `n ≤ 8` while 96's is `n ≤ 19`. Note the pointer-sharing subtlety: LeetCode accepts subtrees
  shared between different results, but you must not mutate them afterwards.

**Edge cases to state:**
- `n = 0` → 1 (the empty tree). Not 0. Out of LeetCode's constraints (`n ≥ 1`) but it's the
  base case you're relying on, so justify it.
- `n = 1` → 1; `n = 2` → 2; `n = 3` → 5. Memorise these three as your correctness smoke test.
- Overflow: `g[19] = 1,767,263,190`, which fits in `int` — **barely** (2³¹−1 is 2,147,483,647).
  `g[20]` does not. Accumulate in `long long` and cast on return; the intermediate products are
  what actually overflow.
- The inner loop bounds: `root` runs `1..len` inclusive, so `g[root−1]` reaches `g[0]` and
  `g[len−root]` reaches `g[0]`. Both ends must hit the base case — an inner loop of `1..len-1`
  is the classic off-by-one and drops the two skew trees.
- Symmetry `g[root−1]·g[len−root]` is a palindrome over `root`; you *can* halve the work, but
  the odd-`len` middle term makes it a bug magnet for zero asymptotic gain. Mention, skip.
- "Structurally unique" means **shape**, not labelling — for a BST over fixed values the shape
  determines the labelling, which is precisely why counting shapes suffices. If the problem
  dropped the BST condition, you'd be counting labelled binary trees and the answer would be
  `g[n] · n!`.

**C++ reference:**

```cpp
class Solution {
public:
    int numTrees(int n) {
        // g[len] = number of BST shapes over ANY len distinct sortable values.
        // The count depends only on len, never on which values -- that is what
        // collapses the O(n^2) interval DP dp[i][j] into this 1-D array.
        vector<long long> g(n + 1, 0);
        g[0] = 1;                       // the EMPTY tree is one shape, not zero

        for (int len = 1; len <= n; ++len) {
            for (int root = 1; root <= len; ++root) {
                // Root is the root-th smallest value: left subtree gets the
                // (root - 1) smaller values, right subtree the (len - root) larger.
                // Independent choices => multiply; disjoint root choices => sum.
                g[len] += g[root - 1] * g[len - root];
            }
        }
        return static_cast<int>(g[n]);  // g[19] = 1'767'263'190 fits int; g[20] does not
    }
};
```

**Dry run:** `n = 3`
- `g[0] = 1`. `g[1] = g[0]·g[0] = 1`.
- `g[2] = g[0]·g[1] + g[1]·g[0] = 1 + 1 = 2` (root 1 leaning right, root 2 leaning left).
- `g[3] = g[0]·g[2] + g[1]·g[1] + g[2]·g[0] = 2 + 1 + 2 =` **5** ✓ — and note the middle term
  is the balanced tree (root 2), the two outer terms are the skew families.

**Unlocks:**
- **LC 95 (Unique Binary Search Trees II):** the constructive version — same root-split
  recursion, but return `vector<TreeNode*>` and cross-product the left and right lists.
  Memoise on `(lo, hi)`; output count is `g[n]`, hence `n ≤ 8`.
- **LC 241 (Different Ways to Add Parentheses):** identical "split at each position, combine
  the two sides' result lists" interval recursion, with operators as the split points and
  *values* rather than shapes coming back. Same skeleton, different payload.
- **LC 22 (Generate Parentheses, Day 20's 40-family):** the count of valid strings is
  `Catalan(n)` — same numbers, different bijection. Worth knowing so you can sanity-check
  your backtracking output size.
- **LC 894 (All Possible Full Binary Trees):** the same recursion restricted to odd subtree
  sizes; the "empty is one shape" base case becomes "a single node is one shape".
- **LC 312 (Day 19 SIM):** the general interval-DP relative — "which element is handled last"
  instead of "which element is the root". If 96 feels like 312, you've internalised the family.

---

## LC 403 — Frog Jump

**Recognize (target <2 min):**
- The legal jump sizes from a stone are `k−1, k, k+1` where `k` is **the jump you arrived
  with**. That means the jump size is part of the **state**, not a resource — so the state is
  `(stone, arrivingJumpSize)`, and the question is plain reachability over that state space.
- Tell for "greedy is a trap": the set of moves available at a position **depends on how you
  got there**. Contrast Day 21's 45/55, where the reachable range depends only on where you
  are, which is exactly what licenses the greedy sweep. One sentence of difference, completely
  different algorithm.
- "Return whether it's possible" + a state you can enumerate → DP/BFS over states, and the
  natural container is `stone → set of arriving jump sizes`.

**Plan (say aloud before coding):**
- `unordered_map<int, unordered_set<int>> jumps`, where `jumps[pos]` is the set of jump sizes
  with which `pos` can be reached. Seed `jumps[0] = {0}` so the first hop's options are
  `{−1, 0, 1}` filtered to positives — which forces exactly a jump of **1**. That's the
  problem's "first jump must be 1 unit" falling out of the recurrence instead of being
  special-cased. (Keep the explicit `stones[1] != 1 → false` early exit anyway; it's a free
  O(1) prune and it documents the rule.)
- Sweep stones **in increasing position order** (the input is already sorted, and that's what
  makes a single forward pass valid — every transition strictly increases the position, so a
  state is finalised before it's read).
- For each `k` in `jumps[pos]`, try `step ∈ {k−1, k, k+1}`, skip `step ≤ 0` (no zero or
  backward jumps), and if `pos + step` is a stone, record the step there. Return true as soon
  as you touch the last stone.
- **Time and space O(n²)**: a stone at index `i` can be reached with at most `i` distinct jump
  sizes (the jump grows by at most 1 per hop), so states total O(n²) with 3 transitions each.
  `n ≤ 2000` ⇒ ~4·10⁶ states, fine. Mention the **`bitset<2001>` per stone index** refinement:
  jump sizes are bounded by `n`, so a bitset cuts memory ~64× and makes the union operations
  word-parallel — the right answer if `n` grew.
- **Why greedy fails — give a concrete counterexample, don't hand-wave.** Always taking the
  **largest** legal jump: `[0,1,3,6,10,15,19,20,21,24]` walks 0→1→3→6→10→15→**21**, and from 21
  with `k=6` the options 26/27/28 are all water — dead — while 15→19 (`k=4`) → 24 succeeds.
  Always taking the **smallest**: `[0,1,2,3,6,10,15]` walks 0→1→2→3 with `k` pinned at 1, and
  from 3 the options 4/5 are water — dead — while the max-jump path 0→1→3→6→10→15 works.
  **Both greedy directions fail on solvable inputs**, in opposite ways: the jump size is a
  resource you must *grow*, and growing it costs reach you may need. Hence: state, not greed.

**Edge cases to state:**
- `n == 1` → the frog is already on the last stone → **true**.
- `stones[1] != 1` → **false** immediately; the first jump can only be 1 (from `k = 0`, the
  only positive option is `k+1 = 1`).
- `step <= 0` must be filtered — `k−1` is 0 on the very first hop and would mean "stay put",
  an infinite loop if `pos + 0` were accepted as a transition.
- Strictly increasing, distinct positions are guaranteed; a duplicate would create a
  `pos + 0` self-edge. Say you're relying on the guarantee.
- Positions go up to `2³¹−1` and `pos + step` can exceed the last stone — that's harmless
  because you only ever record into stones that exist, but **don't** index an array with the
  position. Map the position, or binary-search the index.
- **Container-invalidation trap:** you iterate `jumps[pos]` while inserting into
  `jumps[pos + step]`. Because `step > 0`, the target is never the set you're iterating — but
  a *new map key* could rehash the whole `unordered_map` and invalidate the iterator. Fix:
  **pre-create every stone's bucket in the constructor loop** so the sweep only mutates
  existing values, never the key set. This is real UB, not pedantry.
- A stone reachable but with no viable outgoing jump (a dead end) must not poison the sweep —
  it just contributes nothing; no special handling needed.
- Unreachable middle stones simply keep an empty set, so the inner loop skips them.

**C++ reference:**

```cpp
class Solution {
public:
    bool canCross(vector<int>& stones) {
        const int n = stones.size();
        if (n == 1) return true;                  // already standing on the last stone
        if (stones[1] != 1) return false;         // first jump can only ever be 1

        // jumps[pos] = the set of jump sizes with which `pos` can be reached.
        // Pre-create every bucket so the sweep below never inserts a NEW KEY --
        // a rehash would invalidate the iterator we're looping over.
        unordered_map<int, unordered_set<int>> jumps;
        jumps.reserve(n * 2);
        for (int pos : stones) jumps[pos];
        jumps[0].insert(0);                       // seed: arriving jump 0 => only step +1 is legal

        const int last = stones[n - 1];

        for (int i = 0; i < n; ++i) {             // stones are sorted, so positions finalise in order
            const int pos = stones[i];
            for (int k : jumps[pos]) {
                for (int step : {k - 1, k, k + 1}) {
                    if (step <= 0) continue;      // no standing still, no jumping backwards
                    const int next = pos + step;  // strictly > pos, so never the set we're iterating
                    if (next == last) return true;
                    auto it = jumps.find(next);
                    if (it != jumps.end()) it->second.insert(step);
                }
            }
        }
        return false;
    }
};
```

**Dry run:** `stones = [0,1,3,6,10,15]` (the "must always take the max jump" case)
- `jumps[0] = {0}` → steps `{−1,0,1}` → only `+1` survives → `jumps[1] = {1}`.
- `pos=1, k=1` → steps `{1,2}` → `2` is water; `3` is a stone → `jumps[3] = {2}`.
- `pos=3, k=2` → steps `{1,2,3}` → `6` is a stone → `jumps[6] = {3}`; then `pos=6, k=3` →
  `10` → `jumps[10] = {4}`; then `pos=10, k=4` → `15 == last` → **true**. The greedy-min walker
  dies at 3 (options 4 and 5 are both water) even though this input is solvable.

**Unlocks:**
- **LC 55 / 45 (Jump Game I & II, Day 21):** the *foil*. There the move set depends only on the
  current index, so reachability is an interval and greedy/BFS-layers is provably optimal. The
  one-line diagnostic to run on any jump problem: **"do my options depend on how I arrived?"**
  Yes → state DP (403). No → greedy (55/45).
- **LC 1306 (Jump Game III):** fixed ± offsets, no jump-size state → plain BFS/DFS over
  indices. Shows that the expensive part of 403 is specifically the second state dimension.
- **LC 975 (Odd-Even Jump, Day 25):** state is `(index, parity)` — the same "position isn't
  enough, add a dimension" move, with an ordered-map next-greater lookup for the transition.
- **LC 1425 (Constrained Subsequence Sum):** the value-carrying cousin — reachability becomes a
  max over a sliding window of states, which is where the monotone deque re-enters.

---

## 60-second recap

| # | Problem | One-line takeaway |
|---|---|---|
| 222 | Count Complete Tree Nodes | Left spine == right spine ⇒ perfect ⇒ `2^h − 1`. **At most one child is imperfect**, so the recursion is a single path: **O(log² n)**. An O(n) DFS answers a different question. |
| 622/641 | Circular Queue / Deque | `head + count`, array of **exactly `k`**. `count` kills the empty-vs-full ambiguity that forces the sacrificial slot. `insertFront` goes to `−1`, so every index goes through `((i % n) + n) % n`. |
| 264 | Ugly Number II | Three cursors merging three sorted streams; **advance every cursor that ties the minimum** (`6 = 2·3 = 3·2`) — three `if`s, never `else if`. Candidates in `long long`. |
| 2376 | Count Special Integers | Digit DP over `(pos, mask, tight, started)`; memoise **only** `(!tight && started)`. The skip branch **drops `tight`**. 357 = same with an all-nines bound; 1012 = `n −` this. |
| 155 | Min Stack | Store `{val, minSoFar}` per entry — 5 lines, no traps. The single-stack delta trick needs **`long long`** (`val − min` spans 2³²; `2·val − min` is worse). Two-stack form needs `<=`, not `<`. |
| 96 | Unique BSTs | `g[len] = Σ g[root−1]·g[len−root]`, `g[0] = 1`. The count depends only on interval **size**, which is what collapses 2-D → 1-D; LC 95 needs the real values, so it can't collapse. |
| 403 | Frog Jump | Options depend on **how you arrived** ⇒ state is `(stone, jumpSize)`. Greedy-max dies on `[0,1,3,6,10,15,19,20,21,24]`, greedy-min on `[0,1,2,3,6,10,15]`. Pre-create map buckets or the sweep is UB. |

**Where these show up as follow-ups:** 222 after any tree question that hands you a structural
guarantee; 622/641 as the O(1)-memory rewrite of a queue answer; 264 right after 23/373
("now without a heap"); 2376 after any counting question with a numeric bound; 155 as the
5-minute opener before a monotonic-stack problem; 96 as "and how many are there?" after 95;
403 as "and now the jump size changes" after 55. **Each one is a second question in a 45-minute
slot, so the 20-minute budget is the realistic one — practise them at that speed.**
