# Heap / Priority Queue — Complete Mastery Guide (Google L4)

**Language: Java · Goal: solve any heap problem, not memorise any heap problem.**

---

## Table of contents

- [Part 0 — The one-sentence mental model](#part-0)
- [Part 1 — Mechanics you must own cold](#part-1)
  - 1.1 The comparator law
  - 1.2 Every way to declare a heap in Java
  - 1.3 Complexity table + the O(n) build
  - 1.4 What a heap **cannot** do (and the two workarounds)
  - 1.5 `PriorityQueue` vs `TreeMap` multiset vs `TreeSet` vs deque
- [Part 2 — The decision framework](#part-2)
- [Part 3 — The 12 pattern families](#part-3)
  - F1 Bounded top-K (size-k heap)
  - F2 K-way merge (frontier over sorted sequences)
  - F3 Lattice / successor expansion
  - F4 Two heaps (balanced halves)
  - F5 Lazy deletion heaps
  - F6 Interval / sweep heaps
  - F7 Greedy scheduling with cooldown
  - F8 Retrospective ("regret") greedy
  - F9 Sort-one-key + bounded-heap-on-the-other **(the L4 favourite)**
  - F10 Merge-cost greedy (Huffman shape)
  - F11 Dijkstra & grid frontiers (min-max paths)
  - F12 Heap hybrids (heap + binary search / DP / hashmap)
- [Part 4 — Comparator derivation procedure](#part-4)
- [Part 5 — Bug checklist](#part-5)
- [Part 6 — Pre-coding ritual + interview script](#part-6)
- [Part 7 — Tiered practice ladder](#part-7)
- [Part 8 — 60-second recap card](#part-8)

---

<a id="part-0"></a>
## Part 0 — The one-sentence mental model

> **A heap answers one repeated question about a set that keeps changing while you consume it:
> "what is the best element on the current frontier?"**

Unpack the three words that matter:

| Word | What it rules in | What it rules out |
|---|---|---|
| **repeated** | you ask many times, interleaved with updates | asking once → one linear scan, no heap |
| **changing** | elements are added/removed as you go | a static set → just `sort` it once, it's cheaper |
| **best** | you only ever need the extreme, never the middle | needing the median/rank → `TreeMap` multiset, BIT, or two heaps |

Everything in this guide is a variation on **what the frontier holds**. Once you can say the
frontier out loud in one sentence, the code writes itself. Practice saying it:

| Problem | The frontier holds |
|---|---|
| Merge k sorted lists | one candidate per list — its current head |
| Kth largest | the k best seen so far, worst-first |
| Running median | the two facing edges of the lower and upper halves |
| K smallest pairs | cells whose predecessors have already been popped |
| Task scheduler | the task types that are off cooldown |
| Refuelling stops | fuel cans I drove past but have not opened yet |
| Trapping rain water II | the current water boundary, lowest wall first |
| Dijkstra | discovered-but-not-finalised nodes, cheapest first |

**Heap vs sort, the deciding question:** *does the candidate set change while I consume it?*
If yes → heap. If no → sort once and walk it (`O(n log n)` either way, but sorting has a far
smaller constant and no comparator bugs).

---

<a id="part-1"></a>
## Part 1 — Mechanics you must own cold

### 1.1 The comparator law

```java
public class PriorityQueue<E> {
    public PriorityQueue();                                  // natural order  (min-heap for Integer)
    public PriorityQueue(Comparator<? super E> comparator);  // custom order
    public PriorityQueue(Collection<? extends E> c);         // O(n) heapify
}
```

**The law:** `Compare` is a *less-than*. `top()` returns the **greatest** element under `Compare`.

Two equivalent readings — memorise whichever sticks:

1. *"`peek()` is the maximum according to the comparator."* → `Collections.reverseOrder()` gives a max-heap.
2. *"`cmp(a, b) == true` means **a has lower priority than b**, so a sinks."*

Reading (2) is the one that survives interview pressure, because it works for arbitrary structs.

```java
PriorityQueue<Integer> minHeap = new PriorityQueue<>();                             // natural order → top = smallest
PriorityQueue<Integer> maxHeap = new PriorityQueue<>(Collections.reverseOrder());   // reversed      → top = largest
```

**The counter-intuitive bit that trips everyone:** a *min*-heap needs *`greater`*. It reads
backwards because you are not naming the heap, you are naming the ordering relation.

> **Say it out loud before typing it.** This is the single most common heap bug in interviews.

### 1.2 Every way to declare a heap in Java

```java
// --- 1. Built-in ordering ------------------------------------------------
PriorityQueue<Integer> minHeap = new PriorityQueue<>();
PriorityQueue<Integer> maxHeap = new PriorityQueue<>(Collections.reverseOrder());

// --- 2. Pairs / tuples: Java has no built-in pair ordering; compare each member in turn ------------
PriorityQueue<int[]> minByFirst = new PriorityQueue<>((a, b) ->
    a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
//   Always write the tie-break explicitly (never `a[0] - b[0]`: it can overflow).
//   Decide whether ties on [0] should be broken by [1] ASCENDING — that is what is written here!

record Cell(int cost, int row, int col) {}          // (cost, row, col)
PriorityQueue<Cell> frontier = new PriorityQueue<>(Comparator
    .comparingInt(Cell::cost).thenComparingInt(Cell::row).thenComparingInt(Cell::col));

// --- 3. Lambda comparator (most flexible, use in interviews) --------------
// NOTE the flipped convention vs C++: Java's compare(a, b) < 0 means a comes OUT BEFORE b (a is closer to the top).
Comparator<Map.Entry<String,Integer>> cmp = (a, b) -> {
    if (!a.getValue().equals(b.getValue())) return Integer.compare(a.getValue(), b.getValue());   // smaller count nearer the top → min-heap on count
    return b.getKey().compareTo(a.getKey());                                                      // tie: larger word nearer the top
};
PriorityQueue<Map.Entry<String,Integer>> heap = new PriorityQueue<>(cmp);

// --- 4. Class comparator (cleanest when reused) -------------------------
class ByDeadline implements Comparator<Job> {
    public int compare(Job a, Job b) { return Integer.compare(a.deadline, b.deadline); }
}
PriorityQueue<Job> jobs = new PriorityQueue<>(new ByDeadline());   // top = earliest deadline

// --- 5. Build from an existing collection in O(n) --------------------------
List<Integer> data = List.of(5, 1, 9, 3);
PriorityQueue<Integer> h = new PriorityQueue<>(data);        // heapify, O(n) not O(n log n)  (min-heap; for a max-heap
                                                             // pass a comparator and addAll(data), O(n log n), or store negated values)

// --- 6. Inspecting ALL elements -----------------------------------------
for (int x : pq) { /* ... */ }                               // PriorityQueue is Iterable, but in HEAP order, NOT sorted order
//   Java has no make_heap/push_heap/pop_heap. To get sorted output, poll() repeatedly,
//   or copy to a list and sort it. Don't rely on the iteration order.
```

### 1.3 Complexity table + the O(n) build

| Operation | Cost | Note |
|---|---|---|
| `push` | O(log n) | sift-up |
| `pop` | O(log n) | sift-down |
| `top` | O(1) | |
| build from n elements, one push at a time | O(n log n) | |
| build via range constructor / `make_heap` | **O(n)** | say this out loud, it impresses |
| find/erase arbitrary element | **not supported** | see 1.4 |
| decrease-key | **not supported** | see 1.4 |

**Why `make_heap` is O(n):** nodes at depth `d` cost `O(height − d)` to sift down, and there are
`n/2^(d+1)` of them. The sum `Σ (n/2^(d+1)) · (h−d)` telescopes to `O(n)` — most nodes are leaves
and cost nothing. Sorting cannot beat `O(n log n)`; heapifying can, which is why "heapify then
pop k times" is `O(n + k log n)` and beats sorting when `k` is small.

### 1.4 What a heap cannot do — and the two workarounds

`java.util.PriorityQueue` supports efficiently exactly three things: add, poll-the-top, peek-the-top. Anything
else needs a trick.

**Workaround A — lazy (delayed) deletion.**
Keep a `TreeMap` multiset/`HashMap` of "elements I wish were gone". Before reading the top, purge stale tops.

```java
Map<Integer,Integer> pendingDeletion = new HashMap<>();       // value → how many copies are logically deleted

void prune(PriorityQueue<Integer> heap) {
    while (!heap.isEmpty() && pendingDeletion.getOrDefault(heap.peek(), 0) > 0) {
        pendingDeletion.merge(heap.peek(), -1, Integer::sum);
        heap.poll();
    }
}
// Rule: prune BEFORE every peek()/size-check, never after an add.
```
Amortised O(log n): each element is pushed once and popped at most once.

**Workaround B — push a new copy, ignore stale ones (the Dijkstra trick).**
Instead of decreasing a key, push the improved entry and detect the outdated one on pop:

```java
int[] top = pq.poll();
int d = top[0], u = top[1];
if (d > dist[u]) continue;      // stale entry, a better one was pushed later
```

### 1.5 `PriorityQueue` vs `TreeMap` multiset vs `TreeSet` vs monotonic deque

| Need | Use | Why |
|---|---|---|
| only the extreme, push/pop | `PriorityQueue` | smallest constant factor |
| both extremes, or erase an arbitrary value | `TreeMap` multiset (value → count) | `firstKey()`, `lastKey()`, decrement count / remove key at 0 |
| median / k-th by rank, online | two heaps, or `TreeMap` multiset + two-pointer bookkeeping, or BIT | |
| sliding-window max/min, fixed window | **monotonic deque, O(n)** | a heap here is O(n log n) — mention both, code the deque |
| top-k by frequency, values bounded | **bucket sort, O(n)** | beats the O(n log k) heap |
| one-shot k-th largest, array in memory | **quickselect, O(n) avg** | heap is for streams |

⚠ In a `TreeMap` multiset, `map.remove(value)` erases **all** copies. Decrement the count instead, and remove the key only when it reaches 0.

---

<a id="part-2"></a>
## Part 2 — The decision framework

Read the statement, match a trigger, take the branch. This table is the compressed version of
Part 3 — use it for recognition speed, use Part 3 for the code.

| Trigger phrase in the statement | Family | Structure |
|---|---|---|
| "k-th largest/smallest", "top k", data streams in | **F1** | size-k heap of the **opposite** polarity |
| "k-th largest", array is fully in memory, one query | — | quickselect O(n) avg; offer the heap as the streaming answer |
| "top k frequent", small value range | — | bucket by frequency, O(n) |
| several **already sorted** sequences to interleave | **F2** | heap of k current heads |
| smallest sums / k-th in a sorted matrix / "next in ordered generation" | **F3** | lattice heap + `visited` |
| "median so far", "balance two halves", "cost to equalise" | **F4** | max-heap low + min-heap high, size invariant |
| elements expire / must be removed from the middle | **F5** | heap + `pendingDeletion` map |
| "minimum meeting rooms / servers / platforms", overlap count | **F6** | min-heap of end times (or ±1 sweep) |
| cooldown, "same task can't repeat within n", rearrange string | **F7** | max-heap by count + cooldown queue |
| "I wish I had taken that earlier option" — reachability with a budget | **F8** | push options as you pass them, pop the best when stuck |
| score = (some min/last element) × (sum of k others) | **F9** | sort by the min-key desc, size-k heap on the sum-key |
| repeatedly combine two cheapest things | **F10** | min-heap, push the merged result back |
| shortest / min-max path on a weighted graph or grid | **F11** | Dijkstra-shaped frontier |
| any of the above + "and also …" | **F12** | compose |

---

<a id="part-3"></a>
## Part 3 — The 12 pattern families

---

### F1 — Bounded top-K (size-k heap)

**Frontier:** the best `k` elements seen so far, arranged **worst-first** so the worst is cheap to evict.

**The polarity rule — burn this in:**

> To keep the **k largest**, use a **min-heap** of size k.
> To keep the **k smallest**, use a **max-heap** of size k.
>
> *Because the top must be the element you are about to throw away.*

**Template**

```java
// k-th LARGEST element (LC 215 streaming version, LC 703)
int findKthLargest(int[] nums, int k) {
    PriorityQueue<Integer> minHeap = new PriorityQueue<>();   // holds the k largest so far
    for (int value : nums) {
        minHeap.add(value);
        if (minHeap.size() > k) minHeap.poll();               // evict the smallest survivor
    }
    return minHeap.peek();         // smallest of the k largest == the k-th largest
}
// Time O(n log k), Space O(k). Input untouched. Works on an infinite stream.
```

**Dry run** — `nums = [3,2,1,5,6,4]`, `k = 2`:

| Step | push | heap after push | pop? | heap after pop | reasoning |
|---|---|---|---|---|---|
| 1 | 3 | {3} | — | {3} | under the limit |
| 2 | 2 | {2,3} | — | {2,3} | exactly at the limit |
| 3 | 1 | {1,2,3} | 1 | {2,3} | over the limit → smallest leaves |
| 4 | 5 | {2,3,5} | 2 | {3,5} | 2 can no longer be in the top 2 |
| 5 | 6 | {3,5,6} | 3 | {5,6} | |
| 6 | 4 | {4,5,6} | 4 | {5,6} | 4 evicted immediately |

`top() = 5` = the 2nd largest. ✔

**Why not `if (size == k) { if (v > top) { pop; push } }`?** It works but has two branches and an
empty-heap edge case. *Push-then-trim* has one branch and is impossible to get wrong.

**The tie-break variant — LC 692 Top K Frequent Words.**
Ties on frequency must break lexicographically *smallest first* in the output, which means the
heap must evict the lexicographically *largest* word on a tie.

```java
List<String> topKFrequent(String[] words, int k) {
    Map<String,Integer> count = new HashMap<>();
    for (String w : words) count.merge(w, 1, Integer::sum);

    // compare(a,b) > 0  ⇔  a sinks below b  ⇔  a is the more evictable one.   (Java: negative = nearer the top)
    Comparator<Map.Entry<String,Integer>> cmp = (a, b) -> {
        if (!a.getValue().equals(b.getValue())) return Integer.compare(a.getValue(), b.getValue());  // higher count → safer → sinks
        return b.getKey().compareTo(a.getKey());                                                     // tie: smaller word → safer → sinks
    };                                                                                               // ⇒ top = lowest count, then largest word
    PriorityQueue<Map.Entry<String,Integer>> heap = new PriorityQueue<>(cmp);

    for (Map.Entry<String,Integer> entry : count.entrySet()) {
        heap.add(entry);
        if (heap.size() > k) heap.poll();                  // evicts exactly the "worst"
    }
    List<String> answer = new ArrayList<>();
    while (!heap.isEmpty()) { answer.add(heap.poll().getKey()); }
    Collections.reverse(answer);             // heap yields worst→best, output wants best→worst
    return answer;
}
```

**Problems:** 215, 703, 347, 692, 973, 451, 1046(also F10), 1985, 2336.

**What the interviewer is probing:** do you know `O(n log k)` beats `O(n log n)`, and do you know
quickselect (`O(n)` average, destroys the array, needs all data in memory) is the better answer
when it's a one-shot array query? **Offer both, then ask "is this a stream?"**

---

### F2 — K-way merge (frontier over sorted sequences)

**Frontier:** exactly one candidate per sorted sequence — its current head.

**Invariant:** the global next-smallest is always among the `k` heads, because each list is sorted,
so nothing behind a head can beat it.

**Template — LC 23 Merge k Sorted Lists**

```java
ListNode mergeKLists(ListNode[] lists) {
    // Compare VALUES; there is no pointer-comparison fallback in Java, but ListNode is not Comparable either.
    PriorityQueue<ListNode> heap = new PriorityQueue<>((a, b) -> Integer.compare(a.val, b.val));  // → min-heap by val

    for (ListNode head : lists)
        if (head != null) heap.add(head);     // skip nulls while seeding — the #1 crash here

    ListNode dummy = new ListNode(0);         // dummy removes the "first node" special case
    ListNode tail = dummy;

    while (!heap.isEmpty()) {
        ListNode node = heap.poll();
        tail.next = node;                     // splice, don't copy
        tail = node;
        if (node.next != null) heap.add(node.next);   // that list's new head
    }
    tail.next = null;                         // the last node still points into its old list!
    return dummy.next;
}
// Time O(N log k) — every node pushed and popped once from a heap of size ≤ k. Space O(k).
```

**Dry run** — `[[1,4,5],[1,3,4],[2,6]]`:

| Step | heap (values) | popped | appended output | pushed back |
|---|---|---|---|---|
| 0 | {1ᴬ, 1ᴮ, 2ᶜ} | — | — | seed |
| 1 | {1ᴮ, 2ᶜ, 4ᴬ} | 1ᴬ | 1 | 4ᴬ |
| 2 | {2ᶜ, 3ᴮ, 4ᴬ} | 1ᴮ | 1,1 | 3ᴮ |
| 3 | {3ᴮ, 4ᴬ, 6ᶜ} | 2ᶜ | 1,1,2 | 6ᶜ |
| 4 | {4ᴬ, 4ᴮ, 6ᶜ} | 3ᴮ | 1,1,2,3 | 4ᴮ |
| 5 | {4ᴮ, 5ᴬ, 6ᶜ} | 4ᴬ | …,4 | 5ᴬ |
| 6 | {5ᴬ, 6ᶜ} | 4ᴮ | …,4,4 | — (list B done) |
| 7 | {6ᶜ} | 5ᴬ | …,5 | — |
| 8 | {} | 6ᶜ | 1,1,2,3,4,4,5,6 | — |

**The other valid answer:** pairwise merging, `log k` rounds, also `O(N log k)`, `O(1)` extra space.
Mention it; it's what you'd do if a heap were unavailable.

**Variant — LC 632 Smallest Range Covering Elements from K Lists.** Same frontier, but you also
track the current maximum. The range `[min, max]` where min = heap top always covers all k lists.

```java
int[] smallestRange(List<List<Integer>> nums) {
    // item = {value, listIndex, position}
    PriorityQueue<int[]> minHeap = new PriorityQueue<>((a, b) -> {
        if (a[0] != b[0]) return Integer.compare(a[0], b[0]);
        if (a[1] != b[1]) return Integer.compare(a[1], b[1]);
        return Integer.compare(a[2], b[2]);
    });
    int currentMax = Integer.MIN_VALUE;

    for (int i = 0; i < nums.size(); ++i) {
        minHeap.add(new int[]{nums.get(i).get(0), i, 0});
        currentMax = Math.max(currentMax, nums.get(i).get(0));
    }

    long bestSpan = Long.MAX_VALUE;
    int bestLeft = 0, bestRight = 0;

    while (true) {
        int[] top = minHeap.poll();
        int value = top[0], listIndex = top[1], position = top[2];
        if ((long) currentMax - value < bestSpan) {    // the window is [value, currentMax]
            bestSpan = (long) currentMax - value;
            bestLeft = value; bestRight = currentMax;
        }
        if (position + 1 == nums.get(listIndex).size()) break;   // a list ran out → no more windows
        int nextValue = nums.get(listIndex).get(position + 1);
        currentMax = Math.max(currentMax, nextValue);
        minHeap.add(new int[]{nextValue, listIndex, position + 1});
    }
    return new int[]{bestLeft, bestRight};
}
```

**Problems:** 23, 378 (heap version), 632, 355 (Design Twitter), 1229, 21 (k = 2, no heap needed).

---

### F3 — Lattice / successor expansion

**Frontier:** cells of an implicit ordered grid whose *predecessors* have already been popped.

**The idea:** you have a huge (or infinite) set of candidates with a partial order — moving right
or down never decreases the value. You cannot materialise them all. So: seed the minimal
element(s), and every time you pop a cell, push only its immediate successors. The heap stays
`O(k)` or `O(rows)` instead of `O(rows × cols)`.

**Correctness:** when you pop cell `c`, everything smaller than `c` has already been popped,
because any smaller element is a predecessor of `c` or of something already in the heap.

**Template — LC 373 K Pairs with Smallest Sums**

```java
List<List<Integer>> kSmallestPairs(int[] nums1, int[] nums2, int k) {
    List<List<Integer>> result = new ArrayList<>();
    if (nums1.length == 0 || nums2.length == 0) return result;

    // item = {sum, i, j} — long guards overflow
    PriorityQueue<long[]> minHeap = new PriorityQueue<>((a, b) -> {
        if (a[0] != b[0]) return Long.compare(a[0], b[0]);
        if (a[1] != b[1]) return Long.compare(a[1], b[1]);
        return Long.compare(a[2], b[2]);
    });

    // Seed column 0 only. Pushing the whole grid defeats the purpose.
    // At most k rows can matter, so cap the seeding at k.
    int seedRows = Math.min(nums1.length, k);
    for (int i = 0; i < seedRows; ++i)
        minHeap.add(new long[]{(long) nums1[i] + nums2[0], i, 0});

    while (k > 0 && !minHeap.isEmpty()) {
        long[] top = minHeap.poll();
        int i = (int) top[1], j = (int) top[2];
        result.add(Arrays.asList(nums1[i], nums2[j]));
        --k;
        if (j + 1 < nums2.length)                          // only the RIGHT successor
            minHeap.add(new long[]{(long) nums1[i] + nums2[j + 1], i, j + 1});
    }
    return result;
}
// Time O(k log k), Space O(k).
```

**Why no `visited` set here?** Because seeding an entire column and only ever moving *right* means
each cell `(i, j)` has exactly one generator: `(i, j−1)`. **One entry point ⇒ no duplicates.**
If instead you seeded only `(0,0)` and pushed both `(i+1,j)` and `(i,j+1)`, cell `(1,1)` would be
reachable two ways and you'd need `visited`. **Design the expansion so each cell has a unique
parent, or carry a `visited` set. Never neither.**

**Dry run** — `nums1 = [1,7,11]`, `nums2 = [2,4,6]`, `k = 3`:

| Step | heap (sum,i,j) | popped | pair emitted | pushed |
|---|---|---|---|---|
| 0 | {(3,0,0), (9,1,0), (13,2,0)} | — | — | seed column 0 |
| 1 | {(5,0,1), (9,1,0), (13,2,0)} | (3,0,0) | [1,2] | (5,0,1) |
| 2 | {(7,0,2), (9,1,0), (13,2,0)} | (5,0,1) | [1,4] | (7,0,2) |
| 3 | {(9,1,0), (13,2,0)} | (7,0,2) | [1,6] | none, row 0 exhausted |

Output `[[1,2],[1,4],[1,6]]`. ✔

**Variant — LC 378 Kth Smallest in a Sorted Matrix** (rows *and* columns sorted): identical shape,
seed the first column, push right. `O(k log min(k,n))`.
The alternative attack is **binary search on the value** with a staircase count — `O(n log(max−min))`,
`O(1)` space. For a matrix that is the better answer; say both.

**Variant — LC 264 Ugly Number II** (infinite lattice): heap + `HashSet` to dedupe, or the
three-pointer `O(n)` version. LC 313 Super Ugly Number generalises to `k` pointers.

**Problems:** 373, 378, 264, 313, 786, 1439, 719 (binary search is better), 668.

---

### F4 — Two heaps (balanced halves)

**Frontier:** the two facing edges of a partition of the data into a lower half and an upper half.

**Structure:**
- `lowerHalf` = **max**-heap → its top is the largest of the small values
- `upperHalf` = **min**-heap → its top is the smallest of the big values
- **Ordering invariant:** every value in `lowerHalf` ≤ every value in `upperHalf`
- **Size invariant:** `|lower| == |upper|` or `|lower| == |upper| + 1`

**The three-line insert that cannot be got wrong** (LC 295 Find Median from Data Stream):

```java
class MedianFinder {
    private final PriorityQueue<Integer> lowerHalf = new PriorityQueue<>(Collections.reverseOrder());   // max-heap
    private final PriorityQueue<Integer> upperHalf = new PriorityQueue<>();                             // min-heap

    public void addNum(int value) {
        lowerHalf.add(value);                   // 1) unconditionally land in the lower half
        upperHalf.add(lowerHalf.poll());        // 2) hand its top over  → ORDERING now correct
        if (upperHalf.size() > lowerHalf.size()) {   // 3) rebalance     → SIZE now correct
            lowerHalf.add(upperHalf.poll());
        }
    }

    public double findMedian() {
        if (lowerHalf.size() > upperHalf.size()) return lowerHalf.peek();          // odd count
        return ((double) lowerHalf.peek() + upperHalf.peek()) / 2.0;               // cast BEFORE adding
    }
}
```

**Why this beats the "compare to a top and choose a side" version:** no branch depends on the
value, so there is no comparison to get backwards, and no empty-heap dereference on the first insert.
Cost: one extra push/pop per insert. Worth it every time.

**Dry run** — add 1, 2, 3, 0:

| add | after step 1 (lower) | after step 2 (lower / upper) | after step 3 (lower / upper) | median |
|---|---|---|---|---|
| 1 | {1} | {} / {1} | {1} / {} | 1.0 |
| 2 | {1,2} | {1} / {2} | {1} / {2} | 1.5 |
| 3 | {1,3} | {1} / {2,3} | {1,2} / {3} | 2.0 |
| 0 | {0,1,2} | {0,1} / {2,3} | {0,1} / {2,3} | 1.5 |

Check: sorted data `[0,1,2,3]` → median `(1+2)/2 = 1.5`. ✔

**Edge cases to say out loud:** query before any insert (UB — guard it); overflow when averaging two
large ints (cast first); strictly increasing and strictly decreasing inputs (both break naive versions).

**Variants:**
- **LC 480 Sliding Window Median** = two heaps + F5 lazy deletion (or a `TreeMap` multiset with balancing).
- **LC 1825 Finding MK Average** = three `TreeMap` multisets (bottom/middle/top) — same balancing idea, generalised.
- **LC 1046 / 2208** — the "keep taking from the top" shape.
- **IPO-style "sum of the k largest"** — keep a running sum alongside the heap so you never re-scan it.

---

### F5 — Lazy deletion heaps

**Use when:** elements must leave from the *middle* (expiry, window slide, overwrite), but you still
only ever read the extreme.

**The rule that prevents all bugs here:**

> **Purge stale tops immediately before you read `top()` or trust `size()`. Never after a push.**

Also keep an explicit `logicalSize` counter — the heap's `size()` includes garbage.

```java
// Generic scaffold
PriorityQueue<Integer> heap = new PriorityQueue<>();
Map<Integer,Integer> pendingDeletion = new HashMap<>();   // value → number of logically deleted copies
int logicalSize = 0;

void remove(int value) { pendingDeletion.merge(value, 1, Integer::sum); logicalSize--; }
void insert(int value) { heap.add(value);                               logicalSize++; }
void prune() {
    while (!heap.isEmpty() && pendingDeletion.getOrDefault(heap.peek(), 0) > 0) {
        pendingDeletion.merge(heap.peek(), -1, Integer::sum);
        heap.poll();
    }
}
int smallest() { prune(); return heap.peek(); }
```

**Clean example — LC 2034 Stock Price Fluctuation**

```java
class StockPrice {
    private final Map<Integer,Integer> priceAt = new HashMap<>();       // timestamp → latest price
    private int latestTime = 0;
    // entries are {price, timestamp}
    private final PriorityQueue<int[]> maxHeap = new PriorityQueue<>((a, b) ->
        a[0] != b[0] ? Integer.compare(b[0], a[0]) : Integer.compare(b[1], a[1]));
    private final PriorityQueue<int[]> minHeap = new PriorityQueue<>((a, b) ->
        a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));

    public void update(int timestamp, int price) {
        priceAt.put(timestamp, price);                                  // overwrite; old entries go stale
        latestTime = Math.max(latestTime, timestamp);
        maxHeap.add(new int[]{price, timestamp});
        minHeap.add(new int[]{price, timestamp});
    }

    public int current() { return priceAt.get(latestTime); }

    public int maximum() {
        // stale ⇔ the recorded price no longer matches the map
        while (priceAt.get(maxHeap.peek()[1]) != maxHeap.peek()[0]) maxHeap.poll();
        return maxHeap.peek()[0];
    }

    public int minimum() {
        while (priceAt.get(minHeap.peek()[1]) != minHeap.peek()[0]) minHeap.poll();
        return minHeap.peek()[0];
    }
}
```

Notice the staleness test here is **validation against a source of truth**, not a deletion counter.
That's usually cleaner — prefer it whenever a map already holds the current state.

**Amortised cost:** each pushed entry is popped at most once ⇒ `O(log n)` amortised per operation,
`O(n)` memory in the worst case. Say both numbers.

**Problems:** 480, 2034, 1801, 239 (heap version — but the deque version is `O(n)`, prefer it),
846-style expiry problems, 3092.

---

### F6 — Interval / sweep heaps

**Frontier:** resources currently in use, ordered by when they free up.

**Template — LC 253 Meeting Rooms II**

```java
int minMeetingRooms(int[][] intervals) {
    if (intervals.length == 0) return 0;
    Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));      // by start time

    PriorityQueue<Integer> endTimes = new PriorityQueue<>();            // min-heap of room end times
    for (int[] meeting : intervals) {
        // If the earliest-finishing room is already free, reuse it.
        if (!endTimes.isEmpty() && endTimes.peek() <= meeting[0]) endTimes.poll();
        endTimes.add(meeting[1]);
    }
    return endTimes.size();      // the heap never shrank below the peak concurrency
}
```

**The `<=` vs `<` question:** does `[1,2]` conflict with `[2,3]`? **Ask the interviewer.** For meetings,
touching is fine → `<=`. For "at least one unit of gap", it's `<`. This single character is a
guaranteed follow-up question.

**Why one `pop` per meeting suffices:** you add exactly one meeting per iteration, so freeing more
than one room can never reduce the answer — the size only needs to be correct at its peak.

**The equivalent sweep** (often preferable): emit `(start, +1)` and `(end, −1)`, sort, prefix-max.
`O(n log n)` too, no heap, and it generalises to "how many at time t".

**Variant — LC 1094 Car Pooling / LC 1109:** bucket by coordinate when the range is small → `O(n + range)`.

**Variant — LC 1353 Maximum Number of Events That Can Be Attended:** sweep the *day* forward, push
all events that have started into a min-heap keyed by **end day**, attend the one that expires soonest,
discard expired ones. This is F6 crossed with F8.

```java
int maxEvents(int[][] events) {
    Arrays.sort(events, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
    PriorityQueue<Integer> endDays = new PriorityQueue<>();
    int attended = 0, index = 0, n = events.length;
    for (int day = 1; index < n || !endDays.isEmpty(); ++day) {
        while (index < n && events[index][0] == day) endDays.add(events[index++][1]);
        while (!endDays.isEmpty() && endDays.peek() < day) endDays.poll();   // expired, unattendable
        if (!endDays.isEmpty()) { endDays.poll(); attended++; }              // greedily take the most urgent
        if (endDays.isEmpty() && index < n) day = events[index][0] - 1;      // fast-forward over empty days
    }
    return attended;
}
```

**Problems:** 253, 1094, 1353, 621(F7), 767(F7), 2402 (Meeting Rooms III — two heaps: free rooms by id,
busy rooms by free-time; a great L4 question).

---

### F7 — Greedy scheduling with cooldown

**Frontier:** the items that are *legal right now* (off cooldown), ordered by urgency (highest
remaining count first).

**Why "most frequent first" is optimal:** the bottleneck is the most frequent item — it forces the
gaps. Any schedule that delays it can be exchanged for one that doesn't, without getting worse.

**Template — LC 621 Task Scheduler**

```java
int leastInterval(char[] tasks, int n) {
    int[] count = new int[26];
    for (char task : tasks) count[task - 'A']++;

    PriorityQueue<Integer> ready = new PriorityQueue<>(Collections.reverseOrder());   // max-heap of remaining counts (identity irrelevant)
    for (int c : count) if (c > 0) ready.add(c);

    Deque<int[]> cooling = new ArrayDeque<>();    // (remainingCount, timeItBecomesReady) — FIFO is correct
    int time = 0;                                 // because cooldowns are all the same length

    while (!ready.isEmpty() || !cooling.isEmpty()) {
        ++time;
        if (!cooling.isEmpty() && cooling.peekFirst()[1] == time) {   // release, BEFORE choosing
            ready.add(cooling.pollFirst()[0]);
        }
        if (!ready.isEmpty()) {
            int remaining = ready.poll() - 1;
            if (remaining > 0) cooling.addLast(new int[]{remaining, time + n + 1});
        }
        // else: this tick is forced idle — the ++time above already counted it
    }
    return time;
}
```

**Dry run** — `tasks = AAABBB`, `n = 2`:

| time | released from cooling | ready before pick | picked | pushed to cooling | note |
|---|---|---|---|---|---|
| 1 | — | {3ᴬ,3ᴮ} | A(3→2) | (2, 4) | |
| 2 | — | {3ᴮ} | B(3→2) | (2, 5) | |
| 3 | — | {} | — | — | **idle**, nothing off cooldown |
| 4 | (2,4)→A | {2ᴬ} | A(2→1) | (1, 7) | |
| 5 | (2,5)→B | {2ᴮ} | B(2→1) | (1, 8) | |
| 6 | — | {} | — | — | **idle** |
| 7 | (1,7)→A | {1ᴬ} | A(1→0) | — | done with A |
| 8 | (1,8)→B | {1ᴮ} | B(1→0) | — | done with B |

Answer **8** = `A B _ A B _ A B`. ✔

**The O(n) formula answer** (know it, it's the follow-up):
`answer = max(totalTasks, (maxFrequency − 1) × (n + 1) + countOfMaxFrequency)`.
For `AAABBB, n=2`: `max(6, (3−1)×3 + 2) = max(6, 8) = 8`. ✔
The `max` with `totalTasks` handles the case where extra task types fill all the idle gaps.

**Variants:**
- **LC 767 Reorganize String** — the same thing with `n = 1`. Feasible iff `maxFreq ≤ (len+1)/2`.
  Implementation trick: pop the **two** most frequent each round, so you never place the same
  character twice in a row.
- **LC 358 Rearrange String k Distance Apart** — the general form, max-heap + `(count, readyTime)` queue.
- **LC 1054 Distant Barcodes** — place the most frequent at even indices first.
- **LC 1834 Single-Threaded CPU** — clock-driven heap; the tie-break (shorter processing time,
  then smaller index) lives in the comparator. **Sort by enqueue time first, then sweep the clock.**

---

### F8 — Retrospective ("regret") greedy

**The shape:** you walk forward making decisions. You'd rather *not* commit, but sometimes you get
stuck. So: **as you pass each option, push it into a heap without taking it. When you get stuck,
retroactively take the best option you passed.**

This is the pattern most candidates have never seen, and it shows up constantly at Google.

**Recognition:** "minimum number of X to reach the end", "maximum number of Y I can keep", and
crucially — *taking an option later is as good as taking it earlier* (order doesn't matter, only
the set does).

**Template A — LC 871 Minimum Number of Refueling Stops**

```java
int minRefuelStops(int target, int startFuel, int[][] stations) {
    PriorityQueue<Integer> passedCans = new PriorityQueue<>(Collections.reverseOrder());   // max-heap of fuel amounts I drove past but did not use
    long fuel = startFuel;
    int stops = 0, index = 0, n = stations.length;

    while (fuel < target) {
        // Everything within reach is a can I *could* have taken. Bank them all.
        while (index < n && stations[index][0] <= fuel) passedCans.add(stations[index++][1]);
        if (passedCans.isEmpty()) return -1;      // stuck with no regrets available → impossible
        fuel += passedCans.poll();                // retroactively drink the biggest can
        ++stops;
    }
    return stops;
}
```

**Why it's correct:** taking a station's fuel at any point after passing it yields the same total
range, because fuel is additive and position-independent. So delaying the decision loses nothing,
and when forced, the largest can is the best possible single choice (exchange argument).

**Dry run** — `target = 100`, `startFuel = 10`, stations `[[10,60],[20,30],[30,30],[60,40]]`:

| iter | fuel | stations banked | heap | action | stops |
|---|---|---|---|---|---|
| 1 | 10 | [10,60] | {60} | drink 60 → fuel 70 | 1 |
| 2 | 70 | [20,30],[30,30],[60,40] | {40,30,30} | drink 40 → fuel 110 | 2 |
| — | 110 ≥ 100 | | | stop | **2** |

**Template B — LC 630 Course Schedule III** (regret in the *other* direction: undo a past commitment)

```java
int scheduleCourse(int[][] courses) {
    Arrays.sort(courses, (a, b) -> Integer.compare(a[1], b[1]));   // by deadline — process time in order

    PriorityQueue<Integer> taken = new PriorityQueue<>(Collections.reverseOrder());   // max-heap of durations I have committed to
    int currentTime = 0;

    for (int[] course : courses) {
        currentTime += course[0];
        taken.add(course[0]);
        if (currentTime > course[1]) {                      // deadline violated
            currentTime -= taken.poll();                    // drop the LONGEST course taken so far
                                                            // count stays the same or improves
        }
    }
    return taken.size();
}
```

**Why:** dropping the longest course keeps the count identical while minimising `currentTime`,
which can only help every later course. Classic exchange argument.

**Template C — LC 502 IPO** (two-structure regret: a sorted pointer + a heap)

```java
int findMaximizedCapital(int k, int w, int[] profits, int[] capital) {
    int n = profits.length;
    Integer[] order = new Integer[n];
    for (int i = 0; i < n; i++) order[i] = i;
    Arrays.sort(order, (a, b) -> Integer.compare(capital[a], capital[b]));

    PriorityQueue<Integer> affordable = new PriorityQueue<>(Collections.reverseOrder());   // max-heap of profits of projects I can currently start
    int index = 0;
    while (k-- > 0) {
        while (index < n && capital[order[index]] <= w) affordable.add(profits[order[index++]]);
        if (affordable.isEmpty()) break;   // nothing startable → no further capital growth possible
        w += affordable.poll();
    }
    return w;
}
```

**Template D — LC 1642 Furthest Building You Can Reach** (regret = "swap a ladder for bricks")

```java
int furthestBuilding(int[] heights, int bricks, int ladders) {
    PriorityQueue<Integer> ladderJumps = new PriorityQueue<>();   // min-heap: jumps using a ladder

    for (int i = 0; i + 1 < heights.length; ++i) {
        int climb = heights[i + 1] - heights[i];
        if (climb <= 0) continue;                       // going down or level is free

        ladderJumps.add(climb);                         // optimistically assign a ladder
        if (ladderJumps.size() > ladders) {             // too many ladders used →
            bricks -= ladderJumps.poll();               // demote the SMALLEST of them to bricks
        }
        if (bricks < 0) return i;                       // can't even reach i+1
    }
    return heights.length - 1;
}
```

Note the polarity: ladders should end up on the **largest** climbs, so the heap is a **min**-heap and
you demote its top. This is F1's polarity rule reappearing inside a greedy.

**Dry run** — `heights = [4,2,7,6,9,14,12]`, `bricks = 5`, `ladders = 1`:

| i | climb | heap after push | over limit? | bricks | verdict |
|---|---|---|---|---|---|
| 0 | −2 | — | — | 5 | free |
| 1 | 5 | {5} | no (size 1 = 1) | 5 | ladder on 5 |
| 2 | −1 | — | — | 5 | free |
| 3 | 3 | {3,5} | yes | 5−3 = 2 | ladder moves to 5, bricks pay 3 |
| 4 | 5 | {5,5} | yes | 2−5 = −3 | **bricks < 0 → return 4** |

Answer **4**. ✔

**Problems:** 871, 630, 502, 1642, 1353, 2542(F9), 1834, 857(F9).

---

### F9 — Sort one key + bounded heap on the other

**This is the highest-value family for L4 interviews.** It looks like three different hard problems
that are actually one problem.

**Recognition:** the objective is a **product or scaled sum** of two quantities, where one quantity
is a **min / max / last element** over the chosen set and the other is a **sum** over it.

> `score = (the worst of key A among chosen) × (sum of key B among chosen)`

**The insight:** iterate over *which element is the worst A*. Sort by A so that when you reach element
`i`, every previously seen element has a better-or-equal A. Then the only freedom left is maximising
the sum of B — which is exactly "keep the k best B's", i.e. F1 with a size-k heap.

**Template — LC 1383 Maximum Performance of a Team**

```java
int maxPerformance(int n, int[] speed, int[] efficiency, int k) {
    int[][] engineers = new int[n][];                   // (efficiency, speed)
    for (int i = 0; i < n; ++i) engineers[i] = new int[]{efficiency[i], speed[i]};
    Arrays.sort(engineers, (a, b) -> a[0] != b[0] ? Integer.compare(b[0], a[0]) : Integer.compare(b[1], a[1]));   // efficiency DESC

    PriorityQueue<Integer> speeds = new PriorityQueue<>();   // min-heap: evict the slowest
    long speedSum = 0, best = 0;

    for (int[] e : engineers) {
        int eff = e[0], spd = e[1];
        speeds.add(spd); speedSum += spd;
        if (speeds.size() > k) { speedSum -= speeds.poll(); }
        // eff is now the MINIMUM efficiency of everyone in the heap, by the sort order
        best = Math.max(best, speedSum * eff);
    }
    return (int) (best % 1_000_000_007);        // mod only at the very end — max() on modded values is wrong!
}
```

**The three sibling problems, side by side:**

| LC | Sort by | Direction | Heap holds | Evict | Objective evaluated at each step |
|---|---|---|---|---|---|
| 1383 Max Performance | efficiency | DESC | speeds, min-heap size ≤ k | slowest | `speedSum × currentEfficiency` |
| 857 Min Cost to Hire k Workers | ratio `wage/quality` | ASC | qualities, **max**-heap size k | largest quality | `qualitySum × currentRatio`, take min |
| 2542 Max Subsequence Score | nums2 | DESC | nums1 values, min-heap size k | smallest | `sum × currentNums2`, take max |

**LC 857 in full** (note the flipped polarity — we *minimise*, so we evict the largest quality):

```java
double mincostToHireWorkers(int[] quality, int[] wage, int k) {
    int n = quality.length;
    double[][] workers = new double[n][];                      // (ratio, quality)
    for (int i = 0; i < n; ++i) workers[i] = new double[]{(double) wage[i] / quality[i], quality[i]};
    Arrays.sort(workers, (a, b) -> a[0] != b[0] ? Double.compare(a[0], b[0]) : Double.compare(a[1], b[1]));   // ratio ASC

    PriorityQueue<Integer> qualities = new PriorityQueue<>(Collections.reverseOrder());   // MAX-heap: evict the costliest
    long qualitySum = 0;
    double best = 1e18;

    for (double[] w : workers) {
        double ratio = w[0];
        int q = (int) w[1];
        qualities.add(q); qualitySum += q;
        if (qualities.size() > k) { qualitySum -= qualities.poll(); }
        if (qualities.size() == k) best = Math.min(best, qualitySum * ratio);
    }
    return best;
}
```

⚠ In 857, evaluate **only when the heap has exactly k** — a partial team is not a valid answer.
In 1383 the team may be *at most* k, so evaluate every step. **Read the statement for "exactly k" vs
"at most k" — it changes one line.**

**Problems:** 1383, 857, 2542, 1642(F8, same skeleton), 2054, 1481, 1834.

---

### F10 — Merge-cost greedy (Huffman shape)

**The shape:** repeatedly remove the two (or k) cheapest items, combine them, push the result back.
The heap is both the input and the output.

```java
// LC 1167 Minimum Cost to Connect Sticks
int connectSticks(int[] sticks) {
    PriorityQueue<Integer> heap = new PriorityQueue<>(Arrays.stream(sticks).boxed().toList());  // O(n) heapify
    long total = 0;
    while (heap.size() > 1) {
        int a = heap.poll();
        int b = heap.poll();
        total += a + b;                    // this join costs a+b
        heap.add(a + b);                   // the merged stick re-enters the frontier
    }
    return (int) total;
}
```

**Why greedy is optimal:** a stick's length is counted once per join it participates in, i.e.
weighted by its depth in the merge tree. Joining the two smallest first pushes the largest sticks
to shallow depths. This is exactly Huffman coding's exchange argument.

**Sibling — LC 1046 Last Stone Weight** (max-heap, smash two heaviest, push the difference).
**Sibling — LC 2233 / 1962** ("apply k operations, each on the current extreme").
**Sibling — LC 3010, 2542**.

**The trap:** for LC 1046-style problems with `k` operations and huge `k`, a heap is `O(k log n)`
which may TLE — look for a closed form or a bucket/counting approach. Always sanity-check `k`'s bound.

---

### F11 — Dijkstra & grid frontiers (min-max paths)

**Frontier:** discovered-but-not-finalised nodes, cheapest first. The heap *is* the algorithm.

**Canonical Dijkstra**

```java
long[] dijkstra(int n, List<List<int[]>> adjacency, int source) {   // adjacency.get(u) = list of {next, weight}
    long[] dist = new long[n];
    Arrays.fill(dist, Long.MAX_VALUE);
    PriorityQueue<long[]> frontier = new PriorityQueue<>((a, b) -> Long.compare(a[0], b[0]));   // {dist, node}

    dist[source] = 0;
    frontier.add(new long[]{0, source});

    while (!frontier.isEmpty()) {
        long[] top = frontier.poll();
        long d = top[0];
        int node = (int) top[1];
        if (d > dist[node]) continue;                  // STALE entry — Java's PriorityQueue has no decrease-key either
        for (int[] edge : adjacency.get(node)) {
            int next = edge[0], weight = edge[1];
            if (d + weight < dist[next]) {
                dist[next] = d + weight;
                frontier.add(new long[]{dist[next], next});     // push a fresh entry instead
            }
        }
    }
    return dist;
}
// O(E log V). Requires NON-NEGATIVE weights — negative edges break the "popped = final" invariant.
```

**The generalisation that unlocks four LeetCode hards:** Dijkstra works for any path cost that is
**monotone** in the edges — you don't have to combine with `+`.

| Problem | Combine | Compare | Heap |
|---|---|---|---|
| classic shortest path | `cost + w` | `<` | min |
| **LC 1631 Path With Minimum Effort** | `max(cost, w)` | `<` | min |
| **LC 778 Swim in Rising Water** | `max(cost, w)` | `<` | min |
| **LC 1514 Path with Maximum Probability** | `cost × p` | `>` | **max** |
| **LC 787 Cheapest Flights Within K Stops** | `cost + w`, state = (node, stops) | `<` | min (or Bellman-Ford) |

```java
// LC 1631 — only the relaxation line differs from plain Dijkstra
int minimumEffortPath(int[][] heights) {
    int rows = heights.length, cols = heights[0].length;
    int[][] effort = new int[rows][cols];
    for (int[] row : effort) Arrays.fill(row, Integer.MAX_VALUE);
    PriorityQueue<int[]> frontier = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));   // {cost, row, col}

    effort[0][0] = 0;
    frontier.add(new int[]{0, 0, 0});
    final int[][] DIRECTIONS = {{1,0},{-1,0},{0,1},{0,-1}};

    while (!frontier.isEmpty()) {
        int[] top = frontier.poll();
        int cost = top[0], row = top[1], col = top[2];
        if (row == rows - 1 && col == cols - 1) return cost;   // first pop of the target is final
        if (cost > effort[row][col]) continue;                 // stale

        for (int[] step : DIRECTIONS) {
            int nr = row + step[0], nc = col + step[1];
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
            int nextCost = Math.max(cost, Math.abs(heights[nr][nc] - heights[row][col]));  // ← MAX, not +
            if (nextCost < effort[nr][nc]) {
                effort[nr][nc] = nextCost;
                frontier.add(new int[]{nextCost, nr, nc});
            }
        }
    }
    return 0;
}
// Alternative attacks worth naming: binary search on the answer + BFS feasibility; or union-find
// adding edges in increasing weight until (0,0) and the corner connect.
```

**LC 407 Trapping Rain Water II — the flood-fill frontier**

```java
int trapRainWater(int[][] heightMap) {
    int rows = heightMap.length;
    if (rows < 3) return 0;
    int cols = heightMap[0].length;
    if (cols < 3) return 0;

    PriorityQueue<int[]> boundary = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));   // {height, row, col}
    boolean[][] visited = new boolean[rows][cols];

    for (int r = 0; r < rows; ++r)                       // seed the entire perimeter
        for (int c = 0; c < cols; ++c)
            if (r == 0 || r == rows-1 || c == 0 || c == cols-1) {
                boundary.add(new int[]{heightMap[r][c], r, c});
                visited[r][c] = true;                    // mark on PUSH, never on pop
            }

    int water = 0;
    final int[][] DIRECTIONS = {{1,0},{-1,0},{0,1},{0,-1}};
    while (!boundary.isEmpty()) {
        int[] top = boundary.poll();
        int wallHeight = top[0], row = top[1], col = top[2];
        for (int[] step : DIRECTIONS) {
            int nr = row + step[0], nc = col + step[1];
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || visited[nr][nc]) continue;
            visited[nr][nc] = true;
            water += Math.max(0, wallHeight - heightMap[nr][nc]);          // water level = lowest enclosing wall
            boundary.add(new int[]{Math.max(wallHeight, heightMap[nr][nc]), nr, nc});
        }
    }
    return water;
}
// O(RC log(RC)) time, O(RC) space.
```

**Why it's correct:** popping the lowest boundary cell means every cell is first reached along the
path whose highest point is as low as possible. That minimax value *is* the water level above it.

**Contrast to say out loud:** LC 42 (1-D) is two pointers in `O(n)`/`O(1)` because the boundary is
just two walls. In 2-D the boundary is the whole perimeter, so "which wall is lowest?" becomes a
heap query. **There is no two-pointer version in 2-D.**

**Problems:** 743, 1631, 778, 407, 1514, 787, 505, 1976, 2699, 2812.

---

### F12 — Heap hybrids

Once you own F1–F11, hard problems are compositions. Recognise the seams:

| Composition | Example | The seam |
|---|---|---|
| heap + hashmap | 347, 692, 621, 2034 | count first, then heap on the counts |
| heap + sorting | 1383, 857, 502, 630, 1353 | sort establishes the invariant the heap exploits (F9/F8) |
| heap + binary search | 378, 719, 1201 | binary search the *answer*, use a heap or count to test feasibility |
| heap + two pointers / sliding window | 480, 239, 1438 | window slides ⇒ needs F5 lazy deletion, or a monotonic deque |
| heap + BFS/DFS | 407, 1631, 778, 1976 | replaces the queue with a priority queue |
| heap + DP | 1049?, 1remaining state costs | heap chooses the next state to expand in DP-on-graph |
| heap + linked list | 23, 355 | the heap holds node pointers, comparator must read `->val` |
| heap + prefix sums | 1049-style, 2542 | maintain a running sum alongside the heap |

**The universal composition rule:** *the heap answers "which is best now"; the other structure answers
"which are eligible now".* Identify both sentences and the code falls out.

---

<a id="part-4"></a>
## Part 4 — Comparator derivation procedure (do this mechanically, never by feel)

When the comparator is non-trivial, derive it in four steps. Write these on the whiteboard.

**Step 1 — State what `top()` must be, in words.**
> "top must be the entry with the *smallest* frequency; among equal frequencies, the
> *lexicographically largest* word."

**Step 2 — Translate to 'who sinks'.** `cmp(a, b) == true` means *a sinks below b*, i.e. a is
farther from the top, i.e. a is **more protected / less evictable**.

**Step 3 — Write one clause per key, most significant first.**
```java
// Java comparator convention: a NEGATIVE result means a comes out first (nearer the top); POSITIVE means a sinks.
if (a.freq != b.freq) return Integer.compare(a.freq, b.freq);   // bigger freq is farther from top → sinks
return b.word.compareTo(a.word);                                // smaller word is farther from top → sinks
```

**Step 4 — Verify with a two-element test, out loud.**
> "Take `(apple, 2)` and `(banana, 5)`. `cmp(banana, apple)` → freqs differ → `5 > 2` → true →
> banana sinks → top is apple, the lower frequency. ✔"

**Two extra rules:**

1. **Strict weak ordering.** `cmp(a, a)` must be `false`. If you write `>=` or `<=` anywhere in a
   comparator you risk UB (infinite loops, crashes in optimised builds). Always use `<` or `>`,
   and handle ties by falling through to the next key.
2. **Beware default tuple/pair comparison on tie.** A Java comparator that only looks at `a[0]` leaves ties to the heap's arbitrary order, while a C++ `greater<pair<int,int>>` breaks ties on
   `.second` ascending, which is often *not* what you want — and if `.second` is a raw pointer
   (LC 23!) the comparison is non-deterministic across runs. Put an explicit index in the tuple,
   or write the lambda.

---

<a id="part-5"></a>
## Part 5 — Bug checklist

Run this before you say "I'm done".

**Comparator**
- [ ] Min-heap uses `greater`, not `less`. Said it out loud?
- [ ] Custom comparator verified with a concrete two-element test.
- [ ] No `<=` / `>=` inside the comparator (strict weak ordering).
- [ ] Tie-break on a *deterministic* key, never on a pointer address.
- [ ] For `pair`/`tuple` defaults, is the implicit tie-break on the later members acceptable?

**Size and polarity**
- [ ] For "k largest" I used a **min**-heap; for "k smallest" a **max**-heap.
- [ ] `if (size > k) pop` — not `>= k`. (`>= k` leaves k−1 elements.)
- [ ] "Exactly k" vs "at most k": am I evaluating the objective at the right sizes?

**Emptiness**
- [ ] Every `top()` is guarded by `!empty()` or a proof it can't be empty.
- [ ] Purge/prune runs *before* `top()`, not after `push`.
- [ ] Loop condition can't pop an empty heap (`while (k-- && !heap.isEmpty())` order matters).

**Overflow / types**
- [ ] Sums, products, and distances in `long`. `Integer.MAX_VALUE` sentinel + an addition = overflow.
- [ ] Averaging two ints for a median → cast to `double` **before** adding.
- [ ] Modular arithmetic applied *after* the `max`/`min`, never before.

**Graph / lattice specifics**
- [ ] `visited` marked on **push**, not on pop (otherwise duplicates flood the heap).
- [ ] Dijkstra has the `if (d > dist[u]) continue;` stale check.
- [ ] Each lattice cell has a unique parent, **or** there's a `visited` set. Not neither.
- [ ] Negative weights? Dijkstra is invalid → Bellman-Ford / SPFA.

**Linked lists**
- [ ] Nulls skipped while seeding.
- [ ] Final `tail.next = null` (otherwise the output keeps a stale tail).

**Complexity**
- [ ] Did I state `O(n log k)` vs `O(n log n)` and why they differ?
- [ ] Did I mention the `O(n)` heapify constructor where it applies?
- [ ] Is there an `O(n)` non-heap answer (bucket sort, quickselect, monotonic deque, counting)?
      If yes, name it even if you code the heap.

---

<a id="part-6"></a>
## Part 6 — Pre-coding ritual + interview script

**The 90-second ritual, before you type a single line:**

1. **Name the frontier in one sentence.** "The heap holds one candidate per list." If you cannot
   finish this sentence, you have the wrong pattern.
2. **State the invariant.** "Every element in `lowerHalf` ≤ every element in `upperHalf`."
3. **State the polarity + size bound.** "Min-heap, capped at k, so the top is the next eviction."
4. **Say the comparator out loud** and verify it with two concrete elements.
5. **State the complexity target** before coding, so you notice if your code misses it.
6. **Name the non-heap alternative** and why you're not using it.

**What to say in the interview (this is worth real points):**

> "The candidate set changes as I consume it, so this is a heap rather than a sort.
> The frontier holds *[one sentence]*. I'll use a min-heap capped at k, so the top is exactly the
> element I'm about to evict — that gives `O(n log k)` time and `O(k)` space instead of `O(n log n)`.
> If the whole array is in memory and this is a one-shot query, quickselect would be `O(n)` on
> average — I'll mention it, but I'll code the heap since it also handles a stream.
> One thing to confirm: do intervals that merely touch count as overlapping?"

That paragraph demonstrates pattern recognition, complexity awareness, alternative-solution
awareness, and clarifying-question instinct. Rehearse it.

---

<a id="part-7"></a>
## Part 7 — Tiered practice ladder

Work down the tiers. **Rule: before coding, write the "frontier sentence" and the comparator on
paper.** Log recognition time and verdict (AGAIN / OK / FAST) per problem.

### Tier 1 — Mechanics and the polarity rule (do all, they should become instant)
| LC | Title | Family |
|---|---|---|
| 703 | Kth Largest Element in a Stream | F1 |
| 215 | Kth Largest Element in an Array | F1 (+ quickselect) |
| 1046 | Last Stone Weight | F10 |
| 973 | K Closest Points to Origin | F1 |
| 347 | Top K Frequent Elements | F1 (+ bucket sort) |
| 1005 | Maximize Sum After K Negations | F10 |
| 1337 | The K Weakest Rows in a Matrix | F1 |

### Tier 2 — Core families
| LC | Title | Family |
|---|---|---|
| 23 | Merge k Sorted Lists | F2 |
| 692 | Top K Frequent Words | F1 tie-breaks |
| 295 | Find Median from Data Stream | F4 |
| 253 | Meeting Rooms II | F6 |
| 621 | Task Scheduler | F7 |
| 767 | Reorganize String | F7 |
| 373 | K Pairs with Smallest Sums | F3 |
| 378 | Kth Smallest in a Sorted Matrix | F3 (+ binary search) |
| 1167 | Minimum Cost to Connect Sticks | F10 |
| 743 | Network Delay Time | F11 |

### Tier 3 — The families that separate candidates
| LC | Title | Family |
|---|---|---|
| 871 | Minimum Number of Refueling Stops | F8 |
| 630 | Course Schedule III | F8 |
| 502 | IPO | F8 |
| 1642 | Furthest Building You Can Reach | F8 |
| 1383 | Maximum Performance of a Team | F9 |
| 857 | Minimum Cost to Hire K Workers | F9 |
| 2542 | Maximum Subsequence Score | F9 |
| 1353 | Maximum Number of Events | F6+F8 |
| 632 | Smallest Range Covering K Lists | F2 |
| 1631 | Path With Minimum Effort | F11 |
| 778 | Swim in Rising Water | F11 |
| 1514 | Path with Maximum Probability | F11 |
| 2034 | Stock Price Fluctuation | F5 |
| 1834 | Single-Threaded CPU | F7+F8 |

### Tier 4 — Hard, but reachable once F1–F11 are automatic
| LC | Title | Family |
|---|---|---|
| 407 | Trapping Rain Water II | F11 |
| 480 | Sliding Window Median | F4+F5 |
| 2402 | Meeting Rooms III | F6 (two heaps) |
| 1439 | Kth Smallest Sum in a Sorted Matrix | F3 |
| 786 | K-th Smallest Prime Fraction | F3 (+ binary search) |
| 358 | Rearrange String k Distance Apart | F7 |
| 1825 | Finding MK Average | F4 generalised |
| 355 | Design Twitter | F2 |
| 313 | Super Ugly Number | F3 |
| 719 | Find K-th Smallest Pair Distance | binary search beats the heap — know why |

**Self-test protocol:** re-derive LC 295, 871, 1383, and 407 from a blank page once a week.
If any of the four needs a hint, that family isn't yours yet.

---

<a id="part-8"></a>
## Part 8 — 60-second recap card

**The law.** `Compare` is a less-than; `top()` is the greatest under it. `less` → max-heap.
`greater` → min-heap. `cmp(a,b) == true` ⇒ *a sinks*.

**The polarity rule.** k largest → **min**-heap of size k. k smallest → **max**-heap of size k.
The top must be the thing you're about to throw away.

**The frontier rule.** Before coding, finish this sentence: *"the heap holds ______."*

**Heap vs sort.** Heap when the candidate set changes while you consume it. Sort when it's static.

**Heap vs alternatives.** Sliding-window max → monotonic deque `O(n)`. Top-k frequent, bounded values →
bucket `O(n)`. One-shot k-th in an array → quickselect `O(n)` avg. Median with arbitrary erase →
`TreeMap` multiset. Arbitrary erase from a heap → **lazy deletion**.

**Missing operations.** No erase, no decrease-key, no iteration. Fixes: lazy deletion map,
push-a-copy + stale check (`if (d > dist[u]) continue;`), or a hand-written array heap (`PriorityQueue.remove(Object)` is O(n)).

**Family cheat-sheet.**
`F1` size-k · `F2` k-way merge · `F3` lattice + unique parent · `F4` two heaps · `F5` lazy deletion ·
`F6` end-time heap · `F7` max-heap + cooldown queue · `F8` bank options, pop when stuck ·
`F9` sort key A desc + size-k heap on key B · `F10` merge two cheapest, push back ·
`F11` Dijkstra with any monotone combiner · `F12` compose.

**Three lines that cause 80% of heap bugs.**
```java
if (heap.size() > k) heap.poll();          // > k, not >= k
if (d > dist[node]) continue;              // stale entry check
visited[nr][nc] = true;                    // mark on PUSH, not on pop
```
