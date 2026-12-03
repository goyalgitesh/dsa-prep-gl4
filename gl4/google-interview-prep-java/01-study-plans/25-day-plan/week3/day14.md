# Day 14 (Tue Aug 25) — Heaps and k-way merging — 5 problems

**Skill of the day: a heap answers one question about a moving frontier.**

A heap is not a sorting tool, because sorting is cheaper. You reach for a heap when one question repeats: what is the
smallest thing on the current edge? That edge keeps changing as you work. Today's five problems are the five shapes that edge takes.

| Shape | LC | The frontier holds |
|---|---|---|
| k-way merge | 23 | one candidate from each sorted list |
| selection | 215 | either a heap of size k, or no heap at all with quickselect |
| running order statistic | 295 | the facing edges of the lower and upper halves |
| lattice expansion | 373 | cells whose predecessors were already popped |
| scheduling | 621 | tasks that are off cooldown |

Two habits for today.

First, say the comparator out loud before typing it. The third template parameter of
Java's `PriorityQueue` is a min-heap by default: `poll()` returns the least element under its comparator. So a
max-heap needs a reversed comparator (`Comparator.reverseOrder()`, or `(a, b) -> Integer.compare(b, a)`). Getting this backwards is the most common
heap bug.

Second, bound the heap. O(n log n) and O(n log k) differ only by whether you pop as you push.

Concepts folder: `concepts/two-heaps/`.

---

## Q1. Merging sorted log files from many servers · LC 23 — Merge k Sorted Lists

**The problem (as an interviewer would say it)**
Several servers each write a log file. Inside one file the entries are already in timestamp
order. Each file is handed to you as a linked list. Produce one linked list holding every
entry in timestamp order. Reuse the existing nodes rather than copying them.

**Input / Output**
- Input: `lists`, an array of k sorted linked-list heads, any of which may be null
- Output: the head of one sorted linked list holding every node
- Constraints: 0 <= k <= 10000, total nodes up to 10000, values from -10000 to 10000

**Example**
```
Input:  lists = [[1,4,5],[1,3,4],[2,6]]
Output: [1,1,2,3,4,4,5,6]
Why:    every step takes the smallest of the three list heads.
```

**How to recognise it (under 2 minutes)**
- Each input is already sorted -> never re-sort the values.
- The next output entry is always the smallest of the k current heads.
- k candidates that advance one slot at a time -> a heap of size k.
- Collecting all values into an array and sorting is O(N log N) and drops the streaming
  property the interviewer is probing.
- A second valid answer with the same complexity: merge lists in pairs, log k rounds deep.

**The idea in plain words**
Keep one candidate per list in a min-heap: its current head. Pop the smallest, attach it to
the output, and push that node's successor if it has one. The heap never holds more than k
nodes, because each list contributes exactly one candidate at a time. Use a dummy head node
so the first attachment needs no special case.

*Key insight:* the last node you attach still points into its original list. Set the output
tail's `next` to null at the end, or the result keeps a stale tail.

**Approach step by step**
1. Push every non-null head into a min-heap ordered by value.
2. Create a dummy node and let `tail` point at it.
3. While the heap is not empty, pop the smallest node.
4. Attach it after `tail`, then move `tail` to it.
5. If the popped node has a successor, push that successor.
6. Set `tail.next` to null and return the node after the dummy.

**Complexity**
- Time: O(N log k) because each of N nodes is pushed and popped once from a heap of size k.
- Space: O(k) because nodes are relinked, not copied.

**Edge cases to say out loud**
- `lists` empty -> return null.
- Every list null, such as `[[],[]]` -> the heap starts empty, so the loop never runs.
- Some lists null and some not -> skipping nulls while seeding handles it.
- One list only -> returned unchanged.
- Equal values in different lists -> either order is accepted.
- 10000 lists of length 0 or 1 -> still O(N log k).
- Never pop an empty heap. The loop condition makes that impossible.

**Java solution**
```java
/**
 * public class ListNode {
 *     int val;
 *     ListNode next;
 *     ListNode() {}
 *     ListNode(int val) { this.val = val; }
 *     ListNode(int val, ListNode next) { this.val = val; this.next = next; }
 * }
 */
class Solution {
    public ListNode mergeKLists(ListNode[] lists) {
        // The comparator orders by value, and poll() returns the least element under it.
        // So "smaller value first" gives a MIN-heap. Integer.compare avoids subtraction overflow.
        PriorityQueue<ListNode> minHeap =
            new PriorityQueue<>((left, right) -> Integer.compare(left.val, right.val));

        for (ListNode head : lists)
            if (head != null) minHeap.offer(head);   // no null ever enters the heap

        ListNode dummyHead = new ListNode(0);        // removes the first-node special case
        ListNode tail = dummyHead;

        while (!minHeap.isEmpty()) {                 // cannot poll an empty heap
            ListNode smallest = minHeap.poll();

            tail.next = smallest;                    // relink, do not copy
            tail = smallest;

            if (smallest.next != null) minHeap.offer(smallest.next);   // frontier advances
        }

        tail.next = null;                            // cut the stale tail
        return dummyHead.next;
    }
}
```

**State-wise dry run**
Input: `lists = [[1,4,5],[1,3,4],[2,6]]`

Nodes are labelled by their list: `1a, 4a, 5a` from list A, `1b, 3b, 4b` from list B,
`2c, 6c` from list C. Ties between the two 1s may pop in either order.

| Step | Node popped | Node pushed | Heap contents after | Output so far | What happened |
|---|---|---|---|---|---|
| 0 | none | 1a, 1b, 2c | {1a, 1b, 2c} | empty | seeded one candidate per list |
| 1 | 1a | 4a | {1b, 2c, 4a} | 1 | list A advanced to its next node |
| 2 | 1b | 3b | {2c, 3b, 4a} | 1, 1 | the tied 1 came out next |
| 3 | 2c | 6c | {3b, 4a, 6c} | 1, 1, 2 | list C advanced |
| 4 | 3b | 4b | {4a, 4b, 6c} | 1, 1, 2, 3 | heap size is still 3 |
| 5 | 4a | 5a | {4b, 5a, 6c} | 1, 1, 2, 3, 4 | list A advanced again |
| 6 | 4b | none | {5a, 6c} | 1, 1, 2, 3, 4, 4 | list B is exhausted, so nothing pushed |
| 7 | 5a | none | {6c} | 1, 1, 2, 3, 4, 4, 5 | list A is exhausted |
| 8 | 6c | none | {} | 1, 1, 2, 3, 4, 4, 5, 6 | heap empty, loop ends |

Answer: **1 -> 1 -> 2 -> 3 -> 4 -> 4 -> 5 -> 6**. The output column is built one pop per row.
Step 8 leaves the heap empty, and then `tail.next` is set to null.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 21 — Merge Two Sorted Lists**: the two-list base case, solved with two pointers and no
  heap.
- **LC 148 — Sort List**: merge sort on a linked list, which is the pair-up-and-merge half of
  this problem.
- **LC 378 — Kth Smallest Element in a Sorted Matrix**: k-way merge over the rows, or binary
  search on the value.
- **LC 632 — Smallest Range Covering Elements from K Lists**: the same k-way frontier, but
  also track the largest value currently in the heap.
- **LC 373 — Find K Pairs with Smallest Sums**: the same frontier on a grid, and today's Q4.

---

### 45-min SIM — do this one as a full timed interview

Timer at 45:00. Clarify, give two examples, state the approach and complexity before typing,
code it, dry run the example, then sweep the edge cases. Two extra requirements for this one.
Write quickselect in full from memory, with a random pivot. Then contrast it with the size-k
heap and say when each wins. Naming a library function is not an answer here.

## Q2. The k-th highest score in one pass · LC 215 — Kth Largest Element in an Array

**The problem (as an interviewer would say it)**
A tournament stores every player's final score in one array, in no particular order. You need
the k-th highest score. Scores may repeat, and a repeated score does not consume two ranks:
the answer is a value, not a position. The whole array is in memory and you may rearrange it.

**Input / Output**
- Input: `nums` (array of ints), `k` (int)
- Output: the k-th largest value
- Constraints: 1 <= k <= n <= 100000, values from -10000 to 10000

**Example**
```
Input:  nums = [3,2,1,5,6,4], k = 2
Output: 5
Why:    sorted ascending is [1,2,3,4,5,6], and the second largest is 5.
```

**How to recognise it (under 2 minutes)**
- One order statistic, whole array in memory, rearranging allowed -> quickselect.
- Quickselect is expected O(n), which beats sorting at O(n log n).
- A size-k heap is O(n log k) and wins in a different world: streaming data, huge n with tiny
  k, or an input you must not modify.
- Sorted ascending, the k-th largest sits at index `n - k`. Write that line first.
- Repeated values are fine, because the answer is a value.

**The idea in plain words**
Pick a random element as the pivot and partition the array around it. After partitioning, the
pivot sits at its final sorted position. Compare that position with the target index `n - k`.
If they match, you are done. If the target is to the right, keep only the right part.
Otherwise keep only the left part. You recurse into one side, never both, which is why the log
factor disappears.

*Key insight for the expected linear time:* a uniform random pivot lands in the middle half of
the range with probability one half. In that case the surviving side is at most three quarters
of the range. So the expected work satisfies `T(n) <= n + T(3n/4)`. Unrolling gives
`n × (1 + 3/4 + 9/16 + ...) = 4n`, which is O(n). The worst case is still O(n²), but a random
pivot makes it vanishingly unlikely. A fixed pivot at the end dies on already-sorted input.

**Approach step by step**
1. Set `targetIndex = n - k`, `low = 0`, `high = n - 1`.
2. Choose a pivot index uniformly in `[low, high]` and swap it to `high`.
3. Partition: move every value smaller than the pivot to the front block.
4. Swap the pivot into the boundary, giving its final position.
5. If that position is `targetIndex`, return the value there.
6. If it is smaller, set `low = position + 1`. Otherwise set `high = position - 1`.
7. Repeat until `low` meets `high`, then return that element.

**Complexity**
- Time: expected O(n) because each round scans a range that shrinks by a constant factor.
- Space: O(1) because the partition works in place and the loop is iterative.
- Heap alternative: O(n log k) time and O(k) space, and it never touches the input.

**Edge cases to say out loud**
- `k == 1` gives the maximum and `k == n` gives the minimum. Both fall out of the index
  formula.
- `n == 1` -> the single element.
- `k > n` cannot happen here. Say you would reject it, because `targetIndex` would go negative.
- All values equal is the real trap. With a strict less-than test every equal value goes right,
  so the range shrinks by one per round, which is O(n²). Use the three-way partition below.
- Negative values are fine, because only comparisons happen and nothing is added.
- The input array is modified. Mention it, since some interviewers care.

**Java solution**
```java
class Solution {
    private final Random randomEngine = new Random();

    // Moves a randomly chosen pivot into its final sorted position inside
    // [low, high] and returns that position.
    private int partitionAroundRandomPivot(int[] numbers, int low, int high) {
        final int rangeSize = high - low + 1;
        final int pivotIndex = low + randomEngine.nextInt(rangeSize);
        swap(numbers, pivotIndex, high);
        final int pivotValue = numbers[high];

        int storeIndex = low;                     // start of the "not yet smaller" block
        for (int i = low; i < high; ++i)
            if (numbers[i] < pivotValue)
                swap(numbers, i, storeIndex++);

        swap(numbers, storeIndex, high);          // the pivot lands where it belongs
        return storeIndex;
    }

    private static void swap(int[] numbers, int i, int j) {
        int temp = numbers[i];
        numbers[i] = numbers[j];
        numbers[j] = temp;
    }

    public int findKthLargest(int[] numbers, int k) {
        final int n = numbers.length;
        final int targetIndex = n - k;            // kth largest, sorted ascending
        int low = 0;
        int high = n - 1;

        while (low < high) {
            final int pivotPosition = partitionAroundRandomPivot(numbers, low, high);
            if (pivotPosition == targetIndex) return numbers[pivotPosition];

            // Keep exactly ONE side. That is why there is no log factor.
            if (pivotPosition < targetIndex) low = pivotPosition + 1;
            else                             high = pivotPosition - 1;
        }
        return numbers[low];                      // low equals high equals targetIndex
    }
}
```

**Hardening for dense duplicates: three-way partition**
```java
// Splits [low, high] into three blocks: below pivot, equal to pivot, above pivot.
// Returns the equal block as a pair of indices {start, end}.
static int[] partitionThreeWay(int[] numbers, int low, int high, int pivotValue) {
    int lessEnd = low;      // numbers[low .. lessEnd - 1] are below the pivot
    int scan = low;
    int greaterStart = high;   // numbers[greaterStart + 1 .. high] are above the pivot

    while (scan <= greaterStart) {
        if (numbers[scan] < pivotValue) {
            swap(numbers, scan++, lessEnd++);
        } else if (numbers[scan] > pivotValue) {
            swap(numbers, scan, greaterStart--);
        } else {
            ++scan;
        }
    }
    return new int[] {lessEnd, greaterStart};   // this whole block equals the pivot
}
// If targetIndex falls inside the equal block, the pivot value is the answer.
// Otherwise keep the side that contains targetIndex. All-equal input finishes in one round.
```

**The size-k heap contrast (the streaming answer)**
```java
static int findKthLargestWithHeap(int[] numbers, int k) {
    PriorityQueue<Integer> minHeap = new PriorityQueue<>();   // holds the top k so far
    for (int value : numbers) {
        minHeap.offer(value);
        if (minHeap.size() > k) minHeap.poll();   // drop the smallest
    }
    return minHeap.peek();     // the smallest of the top k is the kth largest
}
// O(n log k) time, O(k) space, input untouched, works on an endless stream.
```

**State-wise dry run**
Input: `nums = [3,2,1,5,6,4]`, `k = 2`, so `n = 6` and `targetIndex = 4`.

The pivot choice is random, so the table fixes one run of choices and says which index was
picked each round.

| Step | low..high | Pivot index picked | Pivot value | Array after partition | Pivot's final position | What happened |
|---|---|---|---|---|---|---|
| 1 | 0..5 | 2 | 1 | [1,2,4,5,6,3] | 0 | position 0 is left of target 4, so search right |
| 2 | 1..5 | 5 | 3 | [1,2,3,5,6,4] | 2 | still left of target 4, so search right again |
| 3 | 3..5 | 4 | 6 | [1,2,3,5,4,6] | 5 | position 5 is right of target 4, so search left |
| 4 | 3..4 | 3 | 5 | [1,2,3,4,5,6] | 4 | position equals target, so return that value |

Answer: **5**. Step 4 puts the pivot at index 4, which is `n - k`, and the value there is 5.
The fully sorted array would be `[1,2,3,4,5,6]`, whose second largest is also 5.

The size-k heap on the same input, with `k = 2`:

| Step | Value pushed | Heap contents after push | Popped | Heap contents after pop | What happened |
|---|---|---|---|---|---|
| 1 | 3 | {3} | none | {3} | below the size limit |
| 2 | 2 | {2,3} | none | {2,3} | exactly at the size limit |
| 3 | 1 | {1,2,3} | 1 | {2,3} | over the limit, so the smallest leaves |
| 4 | 5 | {2,3,5} | 2 | {3,5} | 2 can no longer be in the top two |
| 5 | 6 | {3,5,6} | 3 | {5,6} | the top two are now 5 and 6 |
| 6 | 4 | {4,5,6} | 4 | {5,6} | 4 is evicted immediately |

Answer: **5**, which is `minHeap.top()`, the smaller of the two survivors.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 347 — Top K Frequent Elements**: count first, then quickselect on the counts. Bucketing
  by frequency is the O(n) alternative.
- **LC 692 — Top K Frequent Words**: same idea, but ties break lexicographically, so the
  comparator must decide which side the heap evicts.
- **LC 451 — Sort Characters By Frequency**: counting plus buckets, no heap needed.
- **LC 973 — K Closest Points to Origin**: quickselect on squared distance, never on the
  square root.
- **LC 703 — Kth Largest Element in a Stream**: the size-k heap, now mandatory because the data
  arrives over time.

---

## Q3. Median response time on a live stream · LC 295 — Find Median from Data Stream

**The problem (as an interviewer would say it)**
A service reports the response time of every request as it happens. At any moment an operator
may ask for the median of everything seen so far. With an even count the median is the average
of the two middle values. Support both operations efficiently, without re-sorting on each
query.

**Input / Output**
- Input: a stream of `addNum(value)` calls, mixed with `findMedian()` calls
- Output: one double per `findMedian()` call
- Constraints: up to 50000 calls, values from -100000 to 100000

**Example**
```
addNum(1); addNum(2); findMedian() -> 1.5
addNum(3);            findMedian() -> 2.0
Why:    after 1 and 2 the two middle values are 1 and 2; after 3 the middle value is 2.
```

**How to recognise it (under 2 minutes)**
- "median so far" over a stream -> two heaps facing each other.
- Re-sorting per query is O(n log n) per call, which is far too slow.
- The median only depends on the two values at the boundary of the halves.
- A max-heap holds the lower half, so its top is the largest small value.
- A min-heap holds the upper half, so its top is the smallest large value.

**The idea in plain words**
Split everything seen so far into a lower half and an upper half. Keep the lower half in a
max-heap and the upper half in a min-heap. Then the two heap tops are exactly the values that
straddle the middle. Let the lower half hold one extra value when the count is odd, so an odd
median is just the lower top.

*The exact rebalancing rule, three unconditional lines:*
1. Push the new value into the lower half.
2. Move the lower half's top into the upper half.
3. If the upper half is now larger, move its top back into the lower half.

Line 2 repairs the ordering, whichever half the new value really belonged to. Line 3 repairs
the sizes. Because nothing branches on the value, there is no comparison to get wrong.

**Approach step by step**
1. Keep `lowerHalf` as a max-heap and `upperHalf` as a min-heap.
2. Hold this invariant: every lower value is at most every upper value.
3. Hold this size rule: the lower size equals the upper size, or is exactly one bigger.
4. On add, run the three rebalancing lines above.
5. On query with unequal sizes, return the lower top.
6. On query with equal sizes, average the two tops. Cast one operand to double first.

**Complexity**
- Time: O(log n) per add and O(1) per median query.
- Space: O(n) because every value is stored in one of the two heaps.

**Edge cases to say out loud**
- A query before any add would read an empty heap, which is undefined behaviour. LeetCode
  guarantees one add first, but say you would guard it.
- The very first value leaves the upper half empty. That is safe, since the upper top is only
  read when the sizes are equal and non-zero.
- Even and odd counts take the two branches. Check `[1,2]` gives 1.5.
- Two large values can overflow int when added. Cast to double before adding.
- Repeated values, such as `[1,1,1,1]` -> 1.0.
- Strictly increasing and strictly decreasing input. Both break a naive push-by-comparison
  version, and neither breaks the three-line rule.

**Java solution**
```java
class MedianFinder {
    // lowerHalf: max-heap, so its top is the biggest of the small values.
    // upperHalf: min-heap, so its top is the smallest of the big values.
    // Invariant: every value in lowerHalf <= every value in upperHalf.
    // Size rule: lowerHalf.size() == upperHalf.size(), or exactly one more.
    private final PriorityQueue<Integer> lowerHalf = new PriorityQueue<>(Comparator.reverseOrder());
    private final PriorityQueue<Integer> upperHalf = new PriorityQueue<>();

    public MedianFinder() {}

    public void addNum(int value) {
        lowerHalf.offer(value);            // 1) always land in the lower half

        upperHalf.offer(lowerHalf.poll()); // 2) hand the lower top over: ordering fixed

        if (upperHalf.size() > lowerHalf.size()) {   // 3) sizes fixed
            lowerHalf.offer(upperHalf.poll());
        }
    }

    public double findMedian() {
        // Assumes at least one addNum has happened, as LeetCode guarantees.
        if (lowerHalf.size() > upperHalf.size()) return lowerHalf.peek();   // odd count

        // Cast BEFORE adding: two large ints would overflow.
        return ((double) lowerHalf.peek() + upperHalf.peek()) / 2.0;
    }
}
```

**State-wise dry run**
Input: `addNum(1)`, `addNum(2)`, `addNum(3)`, `addNum(0)`, with a median query after each.

Heap contents are written as sets. The lower half's top is its largest value, and the upper
half's top is its smallest value.

| Step | Call | lowerHalf after the three lines | upperHalf after the three lines | Sizes | Median | What happened |
|---|---|---|---|---|---|---|
| 1 | addNum(1) | {1} | {} | 1 and 0 | 1.0 | pushed 1, handed it over, then took it back on the size fix |
| 2 | addNum(2) | {1} | {2} | 1 and 1 | 1.5 | the lower top 2 moved up, so the halves are balanced |
| 3 | addNum(3) | {1,2} | {3} | 2 and 1 | 2.0 | 3 moved up, then 2 came back on the size fix |
| 4 | addNum(0) | {0,1} | {2,3} | 2 and 2 | 1.5 | 2 moved up, sizes already equal, no fix needed |

Answer: **1.5** after step 4. The stream so far is 0, 1, 2, 3, whose two middle values are 1
and 2. The table shows both of them sitting at the two heap tops.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 703 — Kth Largest Element in a Stream**: one heap of size k, which is the degenerate
  case of this idea.
- **LC 480 — Sliding Window Median**: the same balance rule plus lazy deletion. Keep a map of
  pending removals and purge only when the offender reaches a top.
- **LC 1825 — Finding MK Average**: two heaps plus a running sum, with a queue for expiry.
- **LC 502 — IPO** and **LC 1834 — Single Threaded CPU**: two containers that separate what is
  available now from what is still pending.

---

## Q4. Cheapest pairings of flights and hotels · LC 373 — Find K Pairs with Smallest Sums

**The problem (as an interviewer would say it)**
A travel site has one price list of flights and one of hotels. Each list is already sorted
from cheapest to most expensive. A trip costs one flight plus one hotel. Show the k cheapest trips.
There may be far too many combinations to build them all.

**Input / Output**
- Input: `nums1` (sorted ints), `nums2` (sorted ints), `k` (int)
- Output: k pairs `[nums1[i], nums2[j]]` with the smallest sums, in any order
- Constraints: sizes up to 100000 each, values from -1000000000 to 1000000000, k up to 10000

**Example**
```
Input:  nums1 = [1,7,11], nums2 = [2,4,6], k = 3
Output: [[1,2],[1,4],[1,6]]
Why:    the three cheapest sums are 3, 5 and 7.
```

**How to recognise it (under 2 minutes)**
- Both inputs are sorted -> think of a grid of sums, not a list.
- Row index picks a flight and column index picks a hotel.
- Sums grow to the right and downward, so the top-left cell is the global minimum.
- Building every cell is up to 10 billion sums, which is impossible.
- k is small compared with the grid, so grow a frontier instead.

**The idea in plain words**
Put the top-left cell into a min-heap. Pop the cheapest cell, report its pair, then offer only
its right neighbour and its down neighbour. Every cell in the grid is reachable from the top
left by moving right and down, so nothing is missed. Also, both predecessors of a cell have a sum
that is smaller or equal. So no cell is popped before its predecessors. That is why
two neighbours are enough.

*Why the visited set is mandatory:* the cell one right and one down is offered by two
different parents. Without a visited set you push it twice and can report the same pair twice.

**Approach step by step**
1. Return empty when either list is empty or `k <= 0`.
2. Push the top-left cell with its sum into a min-heap and mark it queued.
3. Pop the cheapest cell and record the pair it stands for.
4. Offer the cell one row down, if it is in range and not already queued.
5. Offer the cell one column right, under the same two conditions.
6. Stop after k pops, or earlier if the heap drains.

**Complexity**
- Time: O(k log k) because each pop adds at most two pushes, so the heap stays O(k).
- Space: O(k) for the heap and the visited set.

**Edge cases to say out loud**
- k larger than the number of cells -> return every pair. The `!heap.empty()` half of the loop
  condition is what saves you.
- One list of length 1 -> the walk goes straight down one row or along one column.
- Sum overflow is real: two values near a billion add to two billion, which passes the int
  limit. Use a 64-bit sum.
- Negative values and repeated values -> the visited set keeps cells distinct, not value
  comparison.
- `k == 1` -> only the top-left pair.
- Output order is free, but emitting in increasing sum order costs nothing.

**Java solution**
```java
class Solution {
    public List<List<Integer>> kSmallestPairs(int[] nums1, int[] nums2, int k) {
        final int rowCount = nums1.length;
        final int columnCount = nums2.length;

        List<List<Integer>> answer = new ArrayList<>();
        if (rowCount == 0 || columnCount == 0 || k <= 0) return answer;

        // 64-bit: values near 1e9 make sums that do not fit in int.
        // Candidate = {sum, row, column}; ordered by sum, then row, then column.
        PriorityQueue<long[]> minHeap = new PriorityQueue<>((a, b) -> {
            int bySum = Long.compare(a[0], b[0]);
            if (bySum != 0) return bySum;
            int byRow = Long.compare(a[1], b[1]);
            if (byRow != 0) return byRow;
            return Long.compare(a[2], b[2]);
        });
        Set<Long> alreadyQueued = new HashSet<>();        // one cell has two parents

        minHeap.offer(new long[] {sumAt(nums1, nums2, 0, 0), 0, 0});
        alreadyQueued.add(0L);                            // key = row * columnCount + column

        while (k-- > 0 && !minHeap.isEmpty()) {           // also covers k > cell count
            long[] cheapest = minHeap.poll();
            final int row = (int) cheapest[1];
            final int column = (int) cheapest[2];
            answer.add(Arrays.asList(nums1[row], nums2[column]));

            final int rowBelow = row + 1;
            if (rowBelow < rowCount && alreadyQueued.add((long) rowBelow * columnCount + column))
                minHeap.offer(new long[] {sumAt(nums1, nums2, rowBelow, column), rowBelow, column});

            final int columnRight = column + 1;
            if (columnRight < columnCount && alreadyQueued.add((long) row * columnCount + columnRight))
                minHeap.offer(new long[] {sumAt(nums1, nums2, row, columnRight), row, columnRight});
        }
        return answer;
    }

    private static long sumAt(int[] nums1, int[] nums2, int row, int column) {
        return (long) nums1[row] + nums2[column];
    }
}
```

**State-wise dry run**
Input: `nums1 = [1,7,11]`, `nums2 = [2,4,6]`, `k = 3`

The grid of sums, with rows from `nums1` and columns from `nums2`:

```
          2    4    6
   1 |    3    5    7
   7 |    9   11   13
  11 |   13   15   17
```

| Step | Cell popped | Sum | Pair reported | Cells offered | Heap contents after | What happened |
|---|---|---|---|---|---|---|
| 0 | none | none | none | (0,0) | {(3, 0,0)} | seeded with the top-left cell |
| 1 | (0,0) | 3 | [1,2] | (1,0) sum 9, (0,1) sum 5 | {(5, 0,1), (9, 1,0)} | cheapest trip taken, two neighbours offered |
| 2 | (0,1) | 5 | [1,4] | (1,1) sum 11, (0,2) sum 7 | {(7, 0,2), (9, 1,0), (11, 1,1)} | still cheaper to change hotel than flight |
| 3 | (0,2) | 7 | [1,6] | (1,2) sum 13 only | {(9, 1,0), (11, 1,1), (13, 1,2)} | no column to the right, so only one offer |

Answer: **[[1,2],[1,4],[1,6]]**. Three pops gave the three cheapest sums 3, 5 and 7, and the
heap never held more than three cells.

Where the visited set earns its keep: cell (1,1) was offered by (0,1) at step 2. Had the walk
continued and popped (1,0), that same cell would have been offered again, and the pair `[7,4]`
would appear twice.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 378 — Kth Smallest Element in a Sorted Matrix**: the identical frontier, or binary
  search on the value.
- **LC 786 — K-th Smallest Prime Fraction**: the same lattice, but compare ratios by cross
  multiplication to stay in integers.
- **LC 2040 — Kth Smallest Product of Two Sorted Arrays**: binary search plus two pointers,
  because negative values break the monotone grid.
- **LC 719 — Find K-th Smallest Pair Distance**: binary search on the answer, which is what to
  use when k is huge and the frontier heap loses.

---

## Q5. Scheduling machine jobs with a cooldown · LC 621 — Task Scheduler

**The problem (as an interviewer would say it)**
A machine runs jobs one per time unit. Each job has a type. After running a job of some type, that
type must wait n time units. Other types may run during that wait. The machine
may also sit idle. Given the list of jobs and the cooldown n, find the least total time to run
them all.

**Input / Output**
- Input: `tasks` (array of uppercase letters), `n` (int cooldown)
- Output: least number of time units to finish every task
- Constraints: 1 <= number of tasks <= 10000, 0 <= n <= 100, types are A to Z

**Example**
```
Input:  tasks = ["A","A","A","B","B","B"], n = 2
Output: 8
Why:    A B idle, A B idle, A B fills eight time units.
```

**How to recognise it (under 2 minutes)**
- Only the counts of each type matter, not their order in the input.
- The total time is driven by the most frequent type, since it needs the most gaps.
- 26 possible types -> counting fits in a fixed array.
- Idle time only appears when there are not enough other types to fill the gaps.
- A heap simulation is the fallback when the rules get more complex, such as a per-type
  cooldown.

**The idea in plain words**
Take the most frequent type and lay its copies out first, since they force the widest spacing.
Call that count `maxFrequency`. Every copy except the last one owns a frame: itself plus n
following slots, so a frame is `n + 1` wide. That gives `(maxFrequency - 1) * (n + 1)` time
units. After those frames comes one final row holding the last copy of the hottest type. Any
other type tied at the same frequency also needs a slot in that final row. So add
`countOfMaxFrequency`.

*The formula:* `(maxFrequency - 1) * (n + 1) + countOfMaxFrequency`.

*Why the answer is the larger of the formula and the number of tasks:* the formula budgets
idle slots inside the frames. When there are many distinct types, those gaps all fill up and
the extra jobs spill into further columns. The schedule is then dense, with no idle time at
all, so the total time is simply the number of tasks. The formula can undercount that case,
but it can never overcount a valid schedule. So take the maximum of the two.

**Approach step by step**
1. Count each type into an array of 26 counters.
2. Find `maxFrequency`, the largest counter.
3. Find `countOfMaxFrequency`, how many counters equal it.
4. Compute `slotsFromSkeleton = (maxFrequency - 1) * (n + 1) + countOfMaxFrequency`.
5. Return the larger of `slotsFromSkeleton` and the number of tasks.

**Complexity**
- Time: O(number of tasks + 26) because counting dominates.
- Space: O(26), which is constant.
- Heap simulation instead: O(number of tasks × log 26).

**Edge cases to say out loud**
- `n == 0` -> the answer is the number of tasks. This is exactly what the maximum exists for.
- All tasks the same, such as `AAAA` with n = 2 -> `(4 - 1) * 3 + 1 = 10`.
- All tasks distinct -> no cooldown ever bites, so the answer is the number of tasks.
- Several types tied at the top, such as `AAABBB` with n = 2 -> `(3 - 1) * 3 + 2 = 8`.
- Many distinct types filling the gaps, such as `AAABBBCCCDDE` with n = 2 -> the formula gives
  9, but there are 12 tasks, so the answer is 12.
- A single task with n = 100 -> 1. Trailing idle time is never counted.

**Java solution**
```java
class Solution {
    public int leastInterval(char[] tasks, int n) {
        int[] countByType = new int[26];               // Java zero-initialises arrays
        for (char type : tasks) ++countByType[type - 'A'];

        int maxFrequency = 0;
        for (int c : countByType) maxFrequency = Math.max(maxFrequency, c);
        int countOfMaxFrequency = 0;
        for (int c : countByType) if (c == maxFrequency) ++countOfMaxFrequency;

        // (maxFrequency - 1) frames of width (n + 1), then one final row holding
        // every type that is tied at the maximum frequency.
        final long slotsFromSkeleton =
            1L * (maxFrequency - 1) * (n + 1) + countOfMaxFrequency;

        // With many distinct types the gaps all fill, so the schedule is dense
        // and the answer is just the task count. The skeleton can undercount that.
        final long taskCount = tasks.length;
        return (int) Math.max(slotsFromSkeleton, taskCount);
    }
}
```

**Heap simulation (the fallback when the rules get stranger)**
```java
static int leastIntervalBySimulation(char[] tasks, int n) {
    int[] countByType = new int[26];
    for (char type : tasks) ++countByType[type - 'A'];

    PriorityQueue<Integer> remainingCounts = new PriorityQueue<>(Comparator.reverseOrder());   // max-heap of counts left
    for (int typeCount : countByType)
        if (typeCount > 0) remainingCounts.offer(typeCount);

    int timeUnits = 0;
    while (!remainingCounts.isEmpty()) {
        List<Integer> cooling = new ArrayList<>();     // types that survive this frame

        for (int slot = 0; slot <= n; ++slot) {        // one frame is n + 1 slots
            if (!remainingCounts.isEmpty()) {
                int countLeft = remainingCounts.poll();
                if (--countLeft > 0) cooling.add(countLeft);
            }
            ++timeUnits;                               // a run or an idle slot

            // Nothing left anywhere means no trailing idle time.
            if (remainingCounts.isEmpty() && cooling.isEmpty()) break;
        }

        for (int countLeft : cooling) remainingCounts.offer(countLeft);
    }
    return timeUnits;
}
```

**State-wise dry run**
Input: `tasks = ["A","A","A","B","B","B"]`, `n = 2`

Counts: A is 3 and B is 3. So `maxFrequency = 3` and `countOfMaxFrequency = 2`.
`slotsFromSkeleton = (3 - 1) * (2 + 1) + 2 = 8`. The task count is 6, so the answer is 8.

| Step | Part of the schedule | Slots used | Running total | What happened |
|---|---|---|---|---|
| 1 | frame 1: A, B, idle | 3 | 3 | one copy of A plus n = 2 slots, and B filled one of them |
| 2 | frame 2: A, B, idle | 3 | 6 | the second frame is identical |
| 3 | final row: A, B | 2 | 8 | the last A plus the one other type tied at 3 |

Answer: **8**. Two frames of width 3 give 6, and the final row adds the 2 tied types, which is
exactly `(3 - 1) * 3 + 2`.

The heap simulation on the same input, showing the heap after each frame:

| Step | Frame | Counts popped this frame | Heap contents after refill | Running total | What happened |
|---|---|---|---|---|---|
| 1 | slots 1 to 3 | 3 for A, 3 for B, then idle | {2, 2} | 3 | both types dropped to 2 and were requeued |
| 2 | slots 4 to 6 | 2 for A, 2 for B, then idle | {1, 1} | 6 | one idle slot again, since only two types exist |
| 3 | slots 7 to 8 | 1 for A, 1 for B | {} | 8 | both types hit zero, so the frame stopped early |

Answer: **8**, matching the formula. Step 3 stops after two slots because nothing remains to
schedule, which is how trailing idle time is avoided.

Second check with the maximum doing real work. Take `tasks` as three A, three B, three C, two
D and one E, so 12 tasks with n = 2. Here `maxFrequency = 3` and the tied types are A, B and C,
so `countOfMaxFrequency = 3`. The formula gives `(3 - 1) * 3 + 3 = 9`, but there are 12 tasks,
so the answer is **12**. The gaps absorbed D, D and E, and the schedule became dense.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 767 — Reorganize String**: the same spreading logic with n = 1. It is possible only when
  the top frequency is at most `(length + 1) / 2`.
- **LC 358 — Rearrange String k Distance Apart**: the general form, using a max-heap plus a
  queue of `(count, readyTime)` pairs.
- **LC 1054 — Distant Barcodes**: place the most frequent value at the even positions first.
- **LC 1834 — Single Threaded CPU**: a heap driven by a clock, with the tie-break rule in the
  comparator.

---

## Brief — LC 407 Trapping Rain Water II (20-minute read, full solve on Day 25)

Why it belongs today: this is water held by a heap. In one dimension, LC 42 works with two
pointers because the boundary is only two walls. In two dimensions the boundary is the whole
perimeter, so "which wall is lowest right now?" is a min-heap query. That is the same frontier
idea as LC 373, on a grid.

- **State:** a min-heap of `(height, row, column)` holding the current water boundary. Seed it
  with every border cell and mark those visited.
- **Loop:** pop the lowest boundary cell. For each unvisited neighbour, add
  `max(0, boundaryHeight - cellHeight)` to the trapped water. Then push the neighbour with
  height `max(boundaryHeight, cellHeight)` and mark it visited.
- **Why it is correct:** popping in increasing height means a cell is first reached along the
  path whose highest point is as low as possible. That value is the water level over the cell.
- **Complexity:** O(rows × columns × log(rows × columns)) time and O(rows × columns) space.
- **Edge cases:** fewer than 3 rows or 3 columns gives 0, and a flat grid gives 0. Heights of
  zero are fine. Mark a cell when it is pushed, never when it is popped.
- **Contrast:** LC 42 is two pointers in O(n) time and O(1) space. LC 407 has no two-pointer
  version, because "the shorter side" is not defined on a grid.
- The same skeleton solves **LC 778 — Swim in Rising Water** and **LC 1631 — Path With Minimum
  Effort**. All three minimise the largest step on a path, which a min-heap over a frontier
  does naturally.

---

## 60-second recap

The comparator law: the comparator you pass to `PriorityQueue` defines the order, and
`poll()` returns the least element under it. A min-heap therefore needs the default natural order, or
`left.val > right.val` in a lambda.

| LC | Heap holds | The one thing to remember |
|---|---|---|
| 23 | k list heads | Skip null heads while seeding. Push only the popped node's successor. Set the output tail's next to null. O(N log k). |
| 215 | nothing, or the top k | `targetIndex = n - k`. Random pivot, partition, keep one side. Expected `T(n) <= n + T(3n/4) = 4n`. All-equal input needs a three-way partition. The size-k min-heap is the streaming answer at O(n log k). |
| 295 | lower half and upper half | Push into the lower half, move its top up, then move back if the upper half grew larger. Cast to double before adding the two tops. |
| 373 | grid cells | Seed the top-left cell, pop k times, offer only the cell below and the cell to the right. The visited set is mandatory, and the sum needs 64 bits. |
| 621 | counts left per type | `(maxFrequency - 1) * (n + 1) + countOfMaxFrequency`, then take the larger of that and the task count. The maximum covers the dense case and n = 0. |
| 407 | the border | Water gained is `max(0, boundaryHeight - cellHeight)`. Push `max(boundaryHeight, cellHeight)`. Cousins are LC 778 and LC 1631. |

Never pop an empty heap. Make it impossible in the loop condition. Bounding the heap at k
turns O(n log n) into O(n log k).

**Log in `PROGRESS.md`:** recognition time, dry-run bugs, verdict AGAIN / OK / FAST.
Tomorrow's warm-up is writing quickselect again from memory, with no notes.
