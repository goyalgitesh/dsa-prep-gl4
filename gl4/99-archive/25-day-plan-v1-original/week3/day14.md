# Day 14 (Tue Aug 25) — Heaps & K-way — 5 problems

**Skill of the day: THE HEAP IS A MOVING FRONTIER.**

A heap is never "the data structure for sorting" — sorting is cheaper. You reach
for a heap when you must repeatedly answer *"what is the smallest/largest thing
on the current boundary?"* while the boundary itself keeps changing. Today's five
are the five shapes that boundary takes:

| Shape | Problem | The frontier is… |
|---|---|---|
| k-way merge | 23 | one candidate per list |
| selection | 215 | (heap of size k) vs (no heap at all — quickselect) |
| running order statistic | 295 | the two halves' facing edges |
| grid / lattice expansion | 373 | cells whose predecessor was already popped |
| scheduling simulation | 621 | tasks off cooldown (and the closed-form shortcut) |

Two habits to burn in today:
1. **Write the comparator out loud before typing it.** `priority_queue`'s third
   parameter is a *less-than*; the heap surfaces the **greatest** element under
   that ordering. So a **min**-heap needs `greater<>` / `a > b`. Getting this
   backwards is the single most common heap bug in an interview.
2. **Bound the heap.** `O(n log n)` and `O(n log k)` differ by exactly one design
   decision: whether you pop as you push.

Concepts folder: `concepts/two-heaps/`.

---

## LC 23 — Merge k Sorted Lists

**Recognize (target <2 min):**
`k` sorted sequences, output one sorted sequence. The next output element is
always the minimum of the `k` list heads — a frontier of exactly `k` candidates
that advances one slot at a time. That is the definition of a k-way merge heap.
Alternative with the same complexity and no heap: **divide and conquer**, pair up
lists and merge two at a time, `log k` rounds × `O(N)` per round. Mention both;
code the heap.

**Plan (say aloud before coding):**
- Min-heap of `ListNode*` keyed on `val`. Push every **non-null** head — skipping nulls is the guard that makes the rest of the loop safe.
- Dummy head + `tail` pointer so you never special-case the first node.
- Loop: pop the min, splice it onto `tail`, and if it has a `next`, push that. The heap size stays ≤ `k` forever.
- `tail->next = nullptr` at the end — the last spliced node still points into its original list, and leaving that stale pointer creates a corrupted (sometimes cyclic-looking) tail.
- Complexity: O(N log k) time where `N` = total nodes, O(k) extra space (we relink, not copy).
- Comparator, said aloud: *"I want the smallest on top, so I write `a->val > b->val`, because `priority_queue` puts the greatest-by-my-comparator on top."*

**Edge cases to state:**
- `lists` empty → `nullptr`.
- Every list null (`[[],[]]`) → `nullptr`; the heap is empty and the loop body never runs — **an empty-heap pop must be impossible by construction**, never guarded after the fact.
- Some lists null, some not — the null-skip on seeding handles it.
- One list only → returns it unchanged.
- Duplicate values across lists → stable-enough output; equality order is unspecified and that is fine.
- Single-element lists, `k = 10⁴` lists of length 0 or 1.
- Do not sort by collecting all values into a vector unless asked — it is O(N log N) and loses the "streaming" property the interviewer is probing.

**C++ reference:**
```cpp
/**
 * struct ListNode {
 *     int val;
 *     ListNode *next;
 *     ListNode() : val(0), next(nullptr) {}
 *     ListNode(int x) : val(x), next(nullptr) {}
 *     ListNode(int x, ListNode *next) : val(x), next(next) {}
 * };
 */
class Solution {
public:
    ListNode* mergeKLists(vector<ListNode*>& lists) {
        // priority_queue's Compare is a "less than"; the TOP is the greatest
        // under it. So for a MIN-heap we invert: a is "less important" if bigger.
        auto cmp = [](const ListNode* a, const ListNode* b) {
            return a->val > b->val;
        };
        priority_queue<ListNode*, vector<ListNode*>, decltype(cmp)> pq(cmp);

        for (ListNode* head : lists)
            if (head) pq.push(head);          // skip empty lists: no null in the heap

        ListNode dummy(0);                    // avoids the "first node" special case
        ListNode* tail = &dummy;

        while (!pq.empty()) {                 // never pops an empty heap
            ListNode* node = pq.top();
            pq.pop();
            tail->next = node;                // splice, don't copy
            tail = node;
            if (node->next) pq.push(node->next);   // frontier advances one slot
        }

        tail->next = nullptr;                 // cut the stale tail of the last list
        return dummy.next;
    }
};
```

**Dry run:**
`lists = [[1,4,5],[1,3,4],[2,6]]`.
Heap after seeding: `{1a, 1b, 2}` (min on top).
- pop `1a` → out `1`; push `4a`. Heap `{1b,2,4a}`.
- pop `1b` → out `1,1`; push `3b`. Heap `{2,3b,4a}`.
- pop `2` → out `1,1,2`; push `6`. Heap `{3b,4a,6}`.
- pop `3b` → `…,3`; push `4b`. Heap `{4a,4b,6}`.
- pop `4a` → `…,4`; push `5a`. Heap `{4b,5a,6}`.
- pop `4b` → `…,4`; list b exhausted, nothing pushed. Heap `{5a,6}`.
- pop `5a` → `…,5`; nothing pushed. pop `6` → `…,6`. Heap empty.
Output `1→1→2→3→4→4→5→6`, `tail->next = nullptr`. ✓

**Unlocks:**
373 (same frontier idea on a lattice) · 378 Kth Smallest in Sorted Matrix (k-way
merge over rows, or binary-search-on-value) · 632 Smallest Range Covering K Lists
(k-way frontier + track max) · 21 (the 2-list base case) · 148 (merge sort on a
list — the divide-and-conquer half of this problem).

---

### 45-min SIM

> ⏱ **SIM problem — run this one as a full interview.**
> Clarify → 2 examples → approach + complexity **before** typing → code → dry run
> → edge sweep. Talk continuously. Timer at 45:00.
> **Non-negotiable for this SIM: write quickselect in full, from memory, with a
> random pivot.** "I'd use `nth_element`" is not an answer. Then contrast it with
> the size-k heap and say when each one wins.

## LC 215 — Kth Largest Element in an Array

**Recognize (target <2 min):**
A single order statistic, offline, whole array in memory, and you are allowed to
mutate it. That is quickselect territory: expected **O(n)**, beating the O(n log n)
sort and the O(n log k) heap. The heap version wins in a different world — when
the data is a *stream*, when `n` is huge and `k` tiny, or when the input must not
be mutated. State both, pick quickselect, and say why.

**Plan (say aloud before coding):**
- Index translation first, out loud: sorted ascending, the k-th **largest** sits at index `target = n - k`. Write that line before anything else; off-by-one here is the classic failure.
- Iterative partition loop over `[lo, hi]` (iterative, not recursive — no stack-overflow story to defend):
  - **Random pivot**: pick `p` uniformly in `[lo, hi]`, swap it to `hi`. Randomisation is what converts the adversarial O(n²) into expected O(n); a fixed `hi` pivot dies on sorted input.
  - **Lomuto partition**: `store = lo`; for `i` in `[lo, hi)`, if `nums[i] < pivot` swap into `store++`. Finally swap `nums[store]` with `nums[hi]` — the pivot is now at its **final sorted position** `store`.
  - `store == target` → answer. `store < target` → `lo = store + 1`. Else `hi = store - 1`.
- **Expected-O(n) argument** (say it, do not hand-wave): a uniform random pivot lands in the middle half of the range with probability ½, and in that case the surviving side is ≤ ¾ of the range. So `E[T(n)] ≤ n + E[T(3n/4)]`, and unrolling gives `n(1 + ¾ + 9⁄16 + …) = 4n = O(n)`. Unlike quicksort we recurse into **one** side only — that is where the `log` disappears. Worst case is still O(n²), with probability exponentially small; deterministic O(n) exists (median-of-medians) but is never worth writing in an interview.
- Heap contrast, one sentence: min-heap of size `k`, push every element and pop when the size exceeds `k`; the top is the answer. O(n log k) time, O(k) space, works on a stream, does not touch the input.

**Edge cases to state:**
- `k == 1` (max) and `k == n` (min) — both must fall out of the index formula, not a special case.
- `n == 1` → `nums[0]`.
- **`k > n`** — impossible under LeetCode constraints, but say what you would do: reject / clamp. (Same family as "k > total elements" in a k-way merge, where you simply stop when the heap drains.) Never let `target` go negative and index out of bounds.
- **All elements equal** — the real trap. Lomuto with a strict `<` sends every equal element to the pivot's right, so `store == lo` every round and `hi` shrinks by one: **O(n²)** on `[2,2,2,…,2]`, which LeetCode does test. Fix = 3-way (Dutch flag) partition, below.
- Negative numbers and `INT_MIN` — no arithmetic on values, only comparisons, so nothing to overflow.
- Duplicates spanning the k-th boundary → the *value* is still uniquely determined; say that the answer is a value, not a position.
- Mutating the caller's vector: fine here (`nums` is a non-const ref), but flag it — some interviewers care.

**3-way partition hardening** (swap this in when duplicates are dense):
```cpp
// partition [lo,hi] into  < pivot | == pivot | > pivot
int lt = lo, i = lo, gt = hi;                 // pivot value chosen at random
while (i <= gt) {
    if      (nums[i] < pivot) swap(nums[i++], nums[lt++]);
    else if (nums[i] > pivot) swap(nums[i],   nums[gt--]);
    else                      ++i;
}
// now [lt, gt] all equal pivot
if (target >= lt && target <= gt) return pivot;   // whole equal-block resolves it
if (target < lt) hi = lt - 1; else lo = gt + 1;
```

**C++ reference:**
```cpp
class Solution {
public:
    int findKthLargest(vector<int>& nums, int k) {
        const int n = nums.size();
        const int target = n - k;      // kth LARGEST == index n-k when sorted asc
        int lo = 0, hi = n - 1;

        // Random pivot is what buys the expected-O(n); a fixed pivot dies on
        // already-sorted input with a clean O(n^2).
        mt19937 rng(static_cast<unsigned>(
            chrono::steady_clock::now().time_since_epoch().count()));

        while (lo < hi) {
            // --- choose pivot uniformly in [lo, hi] and park it at hi ---
            int p = lo + static_cast<int>(rng() % static_cast<unsigned>(hi - lo + 1));
            swap(nums[p], nums[hi]);
            const int pivot = nums[hi];

            // --- Lomuto: everything < pivot moves to the front block ---
            int store = lo;
            for (int i = lo; i < hi; ++i)
                if (nums[i] < pivot) swap(nums[i], nums[store++]);
            swap(nums[store], nums[hi]);   // pivot lands in its FINAL position

            // --- recurse into ONE side only: this is why the log vanishes ---
            if (store == target) return nums[store];
            if (store <  target) lo = store + 1;
            else                 hi = store - 1;
        }
        return nums[lo];                   // lo == hi == target
    }
};
```

**Size-k heap contrast** (the streaming answer — know both):
```cpp
int findKthLargestHeap(vector<int>& nums, int k) {
    priority_queue<int, vector<int>, greater<int>> minHeap;  // min-heap of size k
    for (int x : nums) {
        minHeap.push(x);
        if ((int)minHeap.size() > k) minHeap.pop();  // evict the smallest
    }
    return minHeap.top();      // k-th largest; heap holds the top-k
}
// O(n log k) time, O(k) space, input untouched, works on an infinite stream.
```

**Dry run:**
`nums = [3,2,1,5,6,4]`, `k = 2`, `n = 6` → `target = 4`.
- `lo=0, hi=5`. Say the random pivot picks index 2 (value 1): swap to `hi` → `[3,2,4,5,6,1]`, pivot `1`. No element `< 1`, so `store = 0`; swap `nums[0]`↔`nums[5]` → `[1,2,4,5,6,3]`, pivot at index 0. `0 < 4` → `lo = 1`.
- `lo=1, hi=5`. Pivot picks index 5 (value 3): already at `hi`, pivot `3`. Scan `2,4,5,6`: only `2 < 3` → swap into `store=1` (no move), `store=2`. Swap `nums[2]`↔`nums[5]` → `[1,2,3,5,6,4]`, pivot at 2. `2 < 4` → `lo = 3`.
- `lo=3, hi=5`. Pivot picks index 4 (value 6): swap to `hi` → `[1,2,3,5,4,6]`, pivot `6`. Both `5,4 < 6` → `store = 5`. Swap `nums[5]`↔`nums[5]`, pivot at 5. `5 > 4` → `hi = 4`.
- `lo=3, hi=4`. Pivot picks index 3 (value 5): swap to `hi` → `[1,2,3,4,5,6]`, pivot `5`. `4 < 5` → `store = 4`. Swap `nums[4]`↔`nums[4]` → pivot at 4. **`store == target`** → return `nums[4] = 5`. ✓
Sanity: sorted is `[1,2,3,4,5,6]`, 2nd largest is `5`. ✓

**Unlocks:**
347 Top K Frequent Elements — count, then quickselect **on the counts** (bucket
sort by frequency is the O(n) alternative worth naming) · 692 Top K Frequent Words
— same, but the tie-break is lexicographic, so the comparator must read
`a.second == b.second ? a.first > b.first : a.second < b.second` and you must
reason about which side the heap evicts · 451 Sort Characters By Frequency —
counting + bucket, no heap needed · 973 K Closest Points (quickselect on squared
distance — never take the square root) · 703 Kth Largest in a Stream (the size-k
heap, now mandatory because the data is a stream).

---

## LC 295 — Find Median from Data Stream

**Recognize (target <2 min):**
A running order statistic over a stream. Re-sorting per query is O(n log n) per
call; an ordered container gives O(log n) insert but median lookup needs indexing.
The clean answer is **two heaps facing each other**: a max-heap holding the lower
half and a min-heap holding the upper half. The median is then always at the two
tops. Whenever you hear "median / middle / k-th from a stream", say "two heaps".

**Plan (say aloud before coding):**
- `lo` = **max**-heap (lower half), `hi` = **min**-heap (upper half).
- **Invariant, stated exactly:** every element of `lo` ≤ every element of `hi`, **and** `lo.size() == hi.size()` or `lo.size() == hi.size() + 1`. Only two legal size states — `lo` is allowed to be one bigger, never smaller, never two bigger.
- **Rebalance rule, three unconditional lines** (this is why the code has no branching on value):
  1. `lo.push(num)` — always into `lo` first.
  2. `hi.push(lo.top()); lo.pop();` — hand `lo`'s maximum over, which repairs the *ordering* half of the invariant regardless of where `num` belonged.
  3. `if (hi.size() > lo.size()) { lo.push(hi.top()); hi.pop(); }` — repairs the *size* half.
- `findMedian()`: sizes unequal ⇒ `lo.top()`; equal ⇒ average of the two tops, cast **one** operand to `double` before dividing, and divide by `2.0`.
- Complexity: `addNum` O(log n), `findMedian` O(1), space O(n).
- Follow-ups to have ready: values bounded in `[0,100]` → a 101-bucket counting array, O(1) add and O(100) median; ~99 % of values in a small range → buckets for the range plus two overflow lists.

**Edge cases to state:**
- `findMedian()` before any `addNum()` → **empty heap pops / `top()` on empty is undefined behaviour**. LeetCode guarantees at least one add; say the guard you would add (`if (lo.empty()) throw / return NAN`) rather than silently reading `lo.top()`.
- First element ever: `lo`={x}, `hi`={} — the odd-size branch must handle `hi.empty()`, which it does because we only read `hi.top()` when the sizes are equal and non-zero.
- Even vs odd count → the two branches; verify with `[1,2]` → `1.5`.
- Overflow: `lo.top() + hi.top()` with two `INT_MAX`-sized values overflows `int`. Cast to `double` (or `long long`) **before** adding — a real bug, not a hypothetical.
- Duplicates (`[1,1,1,1]` → `1.0`) — nothing special, but say it.
- All-increasing insert order `1,2,3,…` and all-decreasing — both are the paths where a naive "push to the side by comparison" implementation breaks and the unconditional 3-line rule does not.
- Negative values — no assumption of positivity anywhere.

**C++ reference:**
```cpp
class MedianFinder {
    // lo: max-heap of the LOWER half   (default priority_queue == max-heap)
    // hi: min-heap of the UPPER half   (greater<> flips it)
    // INVARIANT: max(lo) <= min(hi)  AND  lo.size() ∈ {hi.size(), hi.size()+1}
    priority_queue<int> lo;
    priority_queue<int, vector<int>, greater<int>> hi;

public:
    MedianFinder() {}

    void addNum(int num) {
        lo.push(num);                 // 1) always land in lo
        hi.push(lo.top());            // 2) hand lo's max to hi -> ordering fixed
        lo.pop();
        if (hi.size() > lo.size()) {  // 3) size fix: lo may only ever be >= hi
            lo.push(hi.top());
            hi.pop();
        }
    }

    double findMedian() {
        // (LeetCode guarantees at least one addNum before this call;
        //  otherwise lo.top() on an empty heap is undefined behaviour.)
        if (lo.size() > hi.size()) return lo.top();          // odd count
        // cast BEFORE adding: two large ints would overflow
        return (static_cast<double>(lo.top()) + hi.top()) / 2.0;
    }
};
```

**Dry run:**
`addNum(1)`: `lo={1}`; move → `lo={}, hi={1}`; `hi>lo` → `lo={1}, hi={}`. Sizes 1/0 → `findMedian() = 1.0` ✓
`addNum(2)`: `lo={2,1}`; move top `2` → `lo={1}, hi={2}`; sizes 1/1, no fix. `findMedian() = (1+2)/2 = 1.5` ✓
`addNum(3)`: `lo={3,1}`; move `3` → `lo={1}, hi={2,3}`; `hi(2) > lo(1)` → move `2` back → `lo={2,1}, hi={3}`. Sizes 2/1 → `findMedian() = 2.0` ✓
`addNum(0)`: `lo={2,1,0}`; move `2` → `lo={1,0}, hi={2,3}`; sizes 2/2. `findMedian() = (1+2)/2 = 1.5` ✓ (stream `0,1,2,3`.)
Invariant held at every step: `max(lo) ≤ min(hi)`. ✓

**Unlocks:**
703 Kth Largest in a Stream — one heap of size `k` instead of two (the degenerate
case of the same idea) · 480 Sliding Window Median — two heaps **plus lazy
deletion** (a `hash_map` of pending removals, purge only when the offender reaches
a top) or a `multiset` with a hand-maintained mid-iterator; the balance rule is
identical, the deletion is the whole new difficulty · 1825 Mean of Range K (two
heaps + running sum) · 502/1834 — "IPO"-style problems where two heaps separate
*available* from *pending*.

---

## LC 373 — Find K Pairs with Smallest Sums

**Recognize (target <2 min):**
Two sorted arrays, want the `k` smallest `nums1[i] + nums2[j]`. Materialising all
`m·n` pairs is out (up to 10¹⁰). Picture the `m × n` sum matrix: it is sorted
increasing **left-to-right and top-to-bottom**, so `(0,0)` is the global minimum
and the k smallest form a *staircase* frontier. Same machinery as LC 23 — a
frontier min-heap — on a lattice instead of on lists.

**Plan (say aloud before coding):**
- Min-heap of `(sum, i, j)`; seed with `(nums1[0]+nums2[0], 0, 0)`.
- Pop `k` times (or until the heap drains). Each pop is the next smallest pair — record it.
- **Push exactly two neighbours: `(i+1, j)` and `(i, j+1)`.** Justification to say aloud: every cell `(i,j)` is reachable from `(0,0)` by a monotone right/down path, so the whole matrix is covered; and both of a cell's predecessors have a **smaller-or-equal** sum, so a cell can never be popped before its predecessors are — the frontier is always complete. Pushing the full row or column instead would be up to `m·n` pushes and loses the bound.
- **A `visited` set is mandatory**: `(i+1,j+1)` is reachable from both `(i,j+1)` and `(i+1,j)`, so without it you push duplicates and can emit the same pair twice. `set<pair<int,int>>` is fine at this size; `vector<char>` of size `m·n` is faster when `m·n` fits.
- Complexity: O(k log k) time (heap size stays O(k)), O(k) space. Seeding cost O(1).
- Duplicate-free alternative worth naming: seed `(i, 0)` for `i < min(k, m)` and then push **only** `(i, j+1)`. Each cell then has a unique parent, so **no visited set is needed** — O(min(k,m) + k log k). Cleaner if you can articulate why the parent is unique.

**Edge cases to state:**
- **`k` larger than `m·n`** — return all pairs; the `!pq.empty()` half of the loop condition is what saves you, never an `assert`. Related: an **empty-heap pop** must be structurally impossible, so the guard belongs in the loop condition.
- `m == 1` or `n == 1` → a straight walk down one row/column.
- Sum overflow: values reach ±10⁹, so a sum reaches 2·10⁹ — that is *just* over `INT_MAX` (2 147 483 647) for the positive extreme. Use `long long` for the key. This is a genuine wrong-answer bug, not pedantry.
- Negative values, all-equal values, arrays with duplicates → the visited set (not value comparison) is what keeps pairs distinct.
- `k == 1` → just `(nums1[0], nums2[0])`.
- Output order: LeetCode accepts any order, but emitting in increasing-sum order costs nothing extra, so do.

**C++ reference:**
```cpp
class Solution {
public:
    vector<vector<int>> kSmallestPairs(vector<int>& nums1, vector<int>& nums2, int k) {
        const int m = nums1.size(), n = nums2.size();
        vector<vector<int>> ans;
        if (m == 0 || n == 0 || k <= 0) return ans;
        ans.reserve(static_cast<size_t>(min<long long>(k, 1LL * m * n)));

        // (sum, i, j) — long long because |nums| <= 1e9 makes a sum exceed INT_MAX
        using Node = tuple<long long, int, int>;
        priority_queue<Node, vector<Node>, greater<Node>> pq;   // greater<> => MIN-heap
        set<pair<int, int>> seen;                                // (i+1,j+1) has 2 parents

        pq.emplace(1LL * nums1[0] + nums2[0], 0, 0);
        seen.insert({0, 0});

        while (k-- > 0 && !pq.empty()) {      // !empty() also covers k > m*n
            auto [s, i, j] = pq.top();
            pq.pop();
            ans.push_back({nums1[i], nums2[j]});

            // exactly TWO neighbours: right and down. Covers the whole lattice,
            // and no cell can be popped before either of its predecessors.
            if (i + 1 < m && seen.insert({i + 1, j}).second)
                pq.emplace(1LL * nums1[i + 1] + nums2[j], i + 1, j);
            if (j + 1 < n && seen.insert({i, j + 1}).second)
                pq.emplace(1LL * nums1[i] + nums2[j + 1], i, j + 1);
        }
        return ans;
    }
};
```

**Dry run:**
`nums1 = [1,7,11]`, `nums2 = [2,4,6]`, `k = 3`.
Sum matrix (rows = nums1, cols = nums2):
```
        2   4   6
  1 |   3   5   7
  7 |   9  11  13
 11 |  13  15  17
```
- Heap `{(3,0,0)}`, `seen = {(0,0)}`. Pop `(3,0,0)` → pair `[1,2]`. Push `(i+1,j)=(1,0)` with sum `7+2=9`, and `(i,j+1)=(0,1)` with sum `1+4=5`. Heap `{(5,0,1),(9,1,0)}`.
- Pop `(5,0,1)` → pair `[1,4]`. From `(0,1)` push `(1,1)` sum `7+4=11`, and `(0,2)` sum `1+6=7`. Heap `{(7,0,2),(9,1,0),(11,1,1)}`.
- Pop `(7,0,2)` → pair `[1,6]`. `k` exhausted → return `[[1,2],[1,4],[1,6]]`. ✓
Note where the visited set earns its keep: `(1,1)` was offered by `(0,1)`; had the
loop run one pop longer and taken `(9,1,0)`, that cell would have been offered a
second time and `[7,4]` would appear twice in the output.

**Unlocks:**
786 K-th Smallest Prime Fraction — same lattice frontier on `arr[i]/arr[j]`, with
the comparator on a *ratio*: compare `a.num * b.den` vs `b.num * a.den` to stay in
integers (or binary-search the ratio for O(n log W)) · 378 Kth Smallest in a
Sorted Matrix (identical frontier, or binary search on value) · 2040 Kth Smallest
Product of Two Sorted Arrays (binary search + two pointers once signs enter) ·
719 Find K-th Smallest Pair Distance (binary search on the answer — the lesson is
knowing when the frontier heap *loses* to binary search: when `k` is huge).

---

## LC 621 — Task Scheduler

**Recognize (target <2 min):**
Identical tasks need `n` cooldown slots between them; minimise total time. Two
completely different valid framings — know both and say which you are coding:
1. **Closed-form (O(A) with a 26-slot count)** — the answer is fixed by the most
   frequent task alone. Build the skeleton out of the max-frequency task and slot
   everything else into the gaps.
2. **Heap simulation** — max-heap by remaining count; each round pop up to `n+1`
   distinct tasks, decrement, requeue the survivors. O(total · log 26). Needed when
   the question mutates (variable cooldown per task, an ordering constraint), and
   the natural bridge to LC 1834/767.

**Plan (say aloud before coding):**
- Count frequencies into `array<int,26>`. `maxF = max frequency`, `countMaxF = how many tasks share it`.
- **Formula: `(maxF - 1) * (n + 1) + countMaxF`.** Derivation to say aloud: lay out `maxF - 1` complete frames, each holding one copy of the hottest task plus `n` following slots ⇒ width `n + 1` each. Then a final partial row containing exactly the `countMaxF` tasks that are tied at the maximum. Frames are the *idle budget*; every other task drops into a gap.
- **Answer is `max(formula, tasks.size())`.** Why: the formula counts idle slots, but when there are many distinct tasks the gaps are all filled and can even overflow into extra frames — at that point the schedule is dense and the answer is simply the number of tasks. The formula can *under*-count that case; it can never over-count a valid schedule. `n == 0` is the extreme instance (`formula = maxF - 1 + countMaxF ≤ tasks.size()`).
- Complexity: O(A + 26) time, O(26) space. Heap simulation: O(total · log 26) time.
- Use `long long` for the intermediate product before comparing — `(maxF-1)*(n+1)` with `maxF ≈ 10⁴` and `n ≈ 100` is small in LeetCode's constraints, but the habit costs nothing and the interviewer notices.

**Edge cases to state:**
- `n == 0` → answer is `tasks.size()`; this is *exactly* the case the `max(...)` exists for.
- All tasks identical (`AAAA`, `n=2`) → `(4-1)*3 + 1 = 10` — pure idle-dominated.
- All tasks distinct → no cooldown ever bites, answer `tasks.size()`.
- Several tasks tied at the maximum (`AAABBB`, `n=2`) → `(3-1)*3 + 2 = 8` ✓ (`AB_AB_AB`).
- Many distinct tasks filling the gaps (`AAABBBCCCDDD`, `n=2`) → formula `(3-1)*3+4 = 10` but `tasks.size() = 12` → **12** — the `max` is doing real work.
- Single task (`["A"], n=100`) → `1`, not `101`. Trailing idle is never counted.
- Empty `tasks` → `0` (excluded by constraints; the formula with `maxF = 0` would give a negative product, so guard or note it).

**C++ reference:**
```cpp
class Solution {
public:
    int leastInterval(vector<char>& tasks, int n) {
        array<int, 26> freq{};                     // {} => zero-initialised
        for (char c : tasks) ++freq[c - 'A'];

        const int maxF      = *max_element(freq.begin(), freq.end());
        const int countMaxF = static_cast<int>(count(freq.begin(), freq.end(), maxF));

        // Skeleton: (maxF-1) frames of width (n+1), then the final partial row
        // holding exactly the tasks tied at the maximum frequency.
        const long long slots = 1LL * (maxF - 1) * (n + 1) + countMaxF;

        // When there are enough distinct tasks, every idle gap gets filled (and
        // may overflow into extra frames) => the schedule is dense and the answer
        // is just the task count. The formula can under-count that case.
        return static_cast<int>(max<long long>(slots, static_cast<long long>(tasks.size())));
    }
};
```

**Heap simulation** (say this is your fallback when the constraints get weirder):
```cpp
int leastIntervalSim(vector<char>& tasks, int n) {
    array<int, 26> freq{};
    for (char c : tasks) ++freq[c - 'A'];
    priority_queue<int> pq;                          // max-heap of remaining counts
    for (int f : freq) if (f) pq.push(f);

    int time = 0;
    while (!pq.empty()) {
        vector<int> carry;                           // survivors of this frame
        for (int slot = 0; slot <= n; ++slot) {      // one frame = n+1 slots
            if (!pq.empty()) {
                int c = pq.top(); pq.pop();
                if (--c > 0) carry.push_back(c);
            }
            ++time;
            if (pq.empty() && carry.empty()) break;  // last frame: no trailing idle
        }
        for (int c : carry) pq.push(c);
    }
    return time;
}
```

**Dry run:**
`tasks = ["A","A","A","B","B","B"]`, `n = 2`.
`freq: A=3, B=3`. `maxF = 3`, `countMaxF = 2`.
`slots = (3-1)*(2+1) + 2 = 6 + 2 = 8`. `tasks.size() = 6`. `max(8,6) = 8`. ✓
Schedule: `A B idle | A B idle | A B` → 8 units. ✓
Second: `tasks = ["A","A","A","B","B","B","C","C","C","D","D","E"]`, `n = 2`.
`maxF = 3`, tied at max: A,B,C → `countMaxF = 3`. `slots = 2*3 + 3 = 9`, but
`tasks.size() = 12` → **12**. The gaps absorbed D,D,E and the schedule went dense. ✓

**Unlocks:**
767 Reorganize String — same "spread the most frequent" logic with `n = 1`;
feasible iff `maxF <= (len+1)/2`, then interleave by placing the hottest at even
indices (or a max-heap pulling two distinct chars per round) · 358 Rearrange
String k Distance Apart — the general form: max-heap + a cooldown queue of
`(count, readyTime)`, which is the heap simulation above with explicit release
times · 1054 Distant Barcodes (place the most frequent at even positions) · 1834
Single-Threaded CPU (heap keyed on the tie-break rule, driven by a clock).

---

## Brief — LC 407 Trapping Rain Water II (20-min read, full solve on Day 25)

**Why it belongs today:** it is Dijkstra-shaped water. In 1-D (LC 42) two pointers
work because the boundary is only two walls. In 2-D the boundary is the whole
perimeter, so "which wall is currently the lowest?" is a min-heap query — the same
frontier idea as LC 373, on a grid.

- **State:** min-heap of `(height, r, c)` = the current water boundary. Seed with **every border cell**; mark them visited. Water always escapes over the lowest point of the boundary.
- **Loop:** pop the lowest boundary cell `(h, r, c)`. For each unvisited 4-neighbour `(nr, nc)`:
  - `water += max(0, h - heightMap[nr][nc])` — trapped depth is the boundary level minus the floor.
  - Push `(max(h, heightMap[nr][nc]), nr, nc)` and mark visited. The pushed height is the **new** boundary level: a taller cell raises the wall, a shorter one is flooded up to `h`.
- **Why it is correct:** popping in increasing height means, when a cell is first reached, the path it was reached by has the minimum possible maximum height — exactly the bottleneck-shortest-path property. That bottleneck **is** the water level over that cell.
- **Complexity:** O(R·C·log(R·C)) time, O(R·C) space.
- **Edge cases:** `R < 3` or `C < 3` → `0` (no interior to hold water); flat grid → `0`; a single deep pit; heights of `0`; do not double-visit — mark on **push**, not on pop.
- **Contrast to state aloud:** LC 42 = two pointers with side maxima, O(n)/O(1). LC 407 = boundary min-heap, and no two-pointer analogue exists because "the shorter side" is not well-defined in 2-D.
- Same skeleton reappears in 778 Swim in Rising Water and 1631 Path With Minimum Effort — all three are **minimise-the-maximum-edge** (bottleneck) problems solved by a min-heap over a frontier. Recognising that trio as one family is the actual payoff.

---

## 60-second recap

```
┌─────────────────────────────────────────────────────────────────────────┐
│  DAY 14 — HEAPS: a heap answers "cheapest thing on the CURRENT edge".   │
├─────────────────────────────────────────────────────────────────────────┤
│  COMPARATOR LAW: priority_queue's 3rd param is a LESS-THAN; top() is    │
│  the GREATEST under it.  min-heap  =>  greater<T>  or  a->val > b->val. │
├─────────────────────────────────────────────────────────────────────────┤
│  23   heap of k list heads; push only node->next. Skip null heads on    │
│       seeding; tail->next = nullptr at the end. O(N log k), O(k).       │
│  215  target = n - k. Random pivot -> Lomuto -> recurse ONE side.       │
│       E[T(n)] <= n + E[T(3n/4)] = 4n = O(n). All-equal input needs a    │
│       3-way partition or it's O(n^2). Heap variant: size-k min-heap,    │
│       O(n log k), streaming, input untouched.                           │
│  295  lo = max-heap (lower half), hi = min-heap (upper half).           │
│       INVARIANT max(lo) <= min(hi) AND lo.size() ∈ {hi, hi+1}.          │
│       Rebalance, unconditional: push lo -> move lo.top() to hi ->       │
│       if hi > lo move hi.top() back. Cast to double BEFORE adding.      │
│  373  lattice frontier: seed (0,0), pop k, push ONLY (i+1,j),(i,j+1).   │
│       visited set is MANDATORY ((i+1,j+1) has two parents).             │
│       long long sums. Loop guard !pq.empty() handles k > m*n.           │
│  621  (maxF-1)*(n+1) + countMaxF, then max(that, tasks.size()).         │
│       The max() is for the dense case (many distinct tasks, n == 0).    │
│  407  brief: min-heap over the BORDER; water += max(0, h - cell);       │
│       push max(h, cell). Bottleneck path == water level. Cousins:       │
│       778, 1631.                                                        │
├─────────────────────────────────────────────────────────────────────────┤
│  Never pop an empty heap — make it impossible in the loop CONDITION.    │
│  Bound the heap at k and O(n log n) becomes O(n log k).                 │
└─────────────────────────────────────────────────────────────────────────┘
```

**Log in `PROGRESS.md`:** recognition time, dry-run bugs, verdict AGAIN / OK / FAST.
Tomorrow's warm-up = write **quickselect** again from memory, no notes, no peeking
at the 3-way variant until you have the Lomuto one compiling.
