# Extra Patterns B — seven techniques the core 25 days never teach

These are add-ons, not a new day. Each is a technique the core plan never forces you to write.
Any one of them can be a full 45-minute Google question on its own. Bolt each onto the evening
of the day whose family it belongs to.

| Q | LC | Technique | Attach to | Budget |
|---|---|---|---|---|
| Q1 | 222 | Exploit a shape guarantee instead of traversing | **Day 9 evening** (Trees I) | 20 min |
| Q2 | 622 and 641 | Ring buffer with modular index arithmetic | **Day 23 evening** (Design) | 30 min for the pair |
| Q3 | 264 | Merge sorted streams with cursors instead of a heap | **Day 14 evening** (Heaps and K-way) | 20 min |
| Q4 | 2376 | Digit DP over `(position, mask, tight, started)` | **Day 19 evening** (with the math and bits block) | 30 min |
| Q5 | 155 | Carry the auxiliary extremum with the container | **Day 5 evening** (Monotonic Stack) | 20 min |
| Q6 | 96 | Split on the root, then collapse the interval DP | **Day 19 evening** (Interval and Game DP) | 20 min |
| Q7 | 403 | Put the resource into the state, not into a greedy sweep | **Day 16 evening** (Linear and Sequence DP) | 25 min |

About 2h 45m across six evenings. Do not stack them into one session. Each one is a different
reflex, and attaching it to its family is what makes the recognition transfer.

Run the edge sweep from `03-EDGE-CASE-MASTER.md` on all seven, same as any core problem.

---

## Q1. Counting tasks in a fully packed scheduler tree · LC 222 — Count Complete Tree Nodes

**The problem (as an interviewer would say it)**
A scheduler stores pending tasks in a binary tree that is always kept complete. Every level is
full except possibly the last, and the last level fills from the left with no gaps. Given the
root, return how many tasks are stored. The tree can hold tens of thousands of tasks.

**Input / Output**
- Input: `root` of a complete binary tree
- Output: the number of nodes in the tree
- Constraints: 0 <= nodes <= 50000, the tree is guaranteed complete

**Example**
```
Input:  root = [1,2,3,4,5,6]
        1 has children 2 and 3. 2 has children 4 and 5. 3 has only a left child, 6.
Output: 6
Why:    three full levels would be 7 nodes, and the last level holds one node instead of two.
```

**How to recognise it (under 2 minutes)**
- The words "complete binary tree" are the question, not scenery. A plain DFS counter ignores
  them and answers an easier problem.
- The general tell: a free structural guarantee (complete, perfect, sorted, BST) plus a request
  for a count or a lookup. That pairing means the target is sub-linear.
- Say the target complexity before coding: **O(log squared n)**. You cannot steer toward a
  complexity you have not named.

**The idea in plain words**
A perfect tree of spine length `h` holds exactly `2^h - 1` nodes. You can test for perfect in
O(log n): walk the all-left path and the all-right path and compare their lengths. They are
equal exactly when the tree is perfect.

If the tree is not perfect, return `1 + count(left) + count(right)`.

*Key insight:* because the last level fills from the left, the boundary between filled and empty
lies in **exactly one** subtree. So at most one child is imperfect. The other child passes the
perfect test and returns after two spine walks, with no recursion at all. That means the
recursion follows a single root-to-leaf path: about log n frames, each doing about log n spine
work.

**Approach step by step**
1. If the node is null, return 0.
2. Measure the all-left spine length and the all-right spine length.
3. If they are equal, the subtree is perfect. Return `(1 << leftSpine) - 1`.
4. Otherwise return `1 + countNodes(left) + countNodes(right)`.

**Complexity**
- Time: O(log squared n) because only one child recurses per level, and each level costs a spine
  walk.
- Space: O(log n) for the recursion stack.

**Edge cases to say out loud**
- A null root -> 0. First line.
- A single node -> both spines are 1, so `2^1 - 1 = 1`.
- A perfect tree -> the fast path fires at the root and nothing recurses.
- The left-heavy shape `[1,2,3,4,5,6]` -> the root fails the test but its left child passes.
  Run this one by hand. It is the case that proves only one side recurses.
- Shift width: 50000 nodes means the spine is at most 17, so `1 << 17` is safely inside `int`.
  If the bound moved to a billion nodes you would need `1LL << h`.
- Pick one spine convention and match the formula. Nodes on the spine gives `2^h - 1`, edges
  gives `2^(h+1) - 1`. Mixing them is the standard bug here.
- An O(n) traversal is 3 lines and correct, but it discards the guarantee. Name it as the
  baseline, then do not write it.

**Java solution**
```java
/**
 * class TreeNode {
 *     int val;
 *     TreeNode left;
 *     TreeNode right;
 * }
 */
class Solution {
    public int countNodes(TreeNode root) {
        if (root == null) return 0;

        final int leftSpine = spineLength(root, /*goLeft=*/true);
        final int rightSpine = spineLength(root, /*goLeft=*/false);

        // Equal spines means the subtree is PERFECT, so a formula replaces the walk.
        // The spine counts NODES, so a single node has length 1 and 2^1 - 1 == 1.
        if (leftSpine == rightSpine) return (1 << leftSpine) - 1;

        // Not perfect. The last level fills from the left, so the boundary between
        // filled and empty sits in exactly ONE subtree. The other subtree is perfect
        // and returns through the formula above with no recursion at all.
        return 1 + countNodes(root.left) + countNodes(root.right);
    }

    // Number of nodes from `node` down the all-left or the all-right path.
    private int spineLength(TreeNode node, boolean goLeft) {
        int length = 0;
        while (node != null) {
            ++length;
            node = goLeft ? node.left : node.right;
        }
        return length;
    }
}
```

**State-wise dry run**
Input: `root = [1,2,3,4,5,6]`

| Step | Call on node | Left spine | Right spine | Equal? | Returns | What happened |
|---|---|---|---|---|---|---|
| 1 | 1 (root) | 1 -> 2 -> 4, so 3 | 1 -> 3, so 2 | no | see step 5 | Node 3 has no right child, so the spines differ. Both children are visited. |
| 2 | 2 | 2 -> 4, so 2 | 2 -> 5, so 2 | yes | `2^2 - 1 = 3` | Perfect subtree. **No recursion on this side at all.** |
| 3 | 3 | 3 -> 6, so 2 | 3, so 1 | no | see step 5 | The imperfect side. Its children are visited. |
| 4 | 6 | 1 | 1 | yes | `2^1 - 1 = 1` | A leaf is a perfect tree of one node. |
| 5 | 3 finishes | — | — | — | `1 + 1 + 0 = 2` | Node 6 gave 1, and the null right child gave 0. |
| 6 | 1 finishes | — | — | — | `1 + 3 + 2 = 6` | Root plus the two subtree counts. |

Answer: **6**. Step 2 is the row that carries the complexity: half the tree was counted by one
subtraction, not by visiting nodes.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 919 — Complete Binary Tree Inserter**: the node count is the array index of the next
  insertion point. Once you have the count, walk the bits of `count + 1` down from the root to
  find the parent. This problem is 919's constructor.
- **LC 958 — Check Completeness of a Binary Tree**: the O(n) verifier of the property 222 gets
  for free. BFS and assert that no non-null node appears after the first null.
- **LC 1104 — Path In Zigzag Labelled Binary Tree**: the same reflex of perfect-tree index
  arithmetic instead of traversal, with a per-level mirror.

---

## Q2. A fixed-size buffer that reuses its own space · LC 622 — Design Circular Queue and LC 641 — Design Circular Deque

**The problem (as an interviewer would say it)**
An embedded sensor board has room for exactly k readings and cannot allocate memory while
running. Readings arrive at one end and are consumed from the other. When a reading is
consumed, its slot must be reusable immediately. Build the queue, then extend it so items can
be added and removed at both ends.

**Input / Output**
- Input: a capacity `k` to the constructor, then calls to the API
- Output: LC 622 has `enQueue`, `deQueue`, `Front`, `Rear`, `isEmpty`, `isFull`. LC 641 adds
  `insertFront`, `insertLast`, `deleteFront`, `deleteLast`, `getFront`, `getRear`
- Constraints: 1 <= k <= 1000, up to 3000 calls, values are any `int`

**Example**
```
Input:  MyCircularQueue(3), enQueue 1, enQueue 2, enQueue 3, enQueue 4, Rear,
        deQueue, enQueue 4, Front, Rear
Output: true, true, true, false, 3, true, true, 2, 4
Why:    the fourth insert is rejected because the buffer is full. After one removal, the
        new 4 wraps around into slot 0.
```

**How to recognise it (under 2 minutes)**
- "Fixed size" plus "circular" plus "reuse the freed space" means a ring buffer: one array of
  exactly k slots plus a few integers.
- Every operation is O(1) and the capacity is bounded, so they want the array, not `ArrayDeque`.
  Say that wrapping `ArrayDeque` would work, then build the buffer.
- LC 641 is LC 622 plus two mutators. The only genuinely new line is the backwards head move.

**The idea in plain words**
Keep `slots` of length exactly k, a `frontIndex` pointing at the front element, and a
`liveCount`. The tail slot is `frontIndex + liveCount`, wrapped. The last element is
`frontIndex + liveCount - 1`, wrapped.

*Why carry `liveCount` instead of a head and a tail?* With only a head and a tail,
`head == tail` means both empty and full. You cannot tell the two apart. The classic
workaround is a sacrificial slot: allocate k+1 cells and define full as `tail + 1 == head`.
That wastes a cell, turns `size()` into a two-step modular subtraction, and adds an invariant
to juggle. One extra `int` makes `isEmpty`, `isFull` and `size` plain integer comparisons, and
lets the array be exactly k. Its only duty is to stay in sync, and every mutator changes it
by one.

*Why every index goes through one helper.* Java integer `%` truncates toward zero, so `-1 % 5`
is `-1`, and `slots[-1]` is undefined behaviour. `insertFront` computes `frontIndex - 1`, which
is exactly `-1` when `frontIndex` is 0. So `wrap` does `((index % capacity) + capacity) %
capacity`. For the forward direction a single `%` would do, and for a single backward step
`(frontIndex + capacity - 1) % capacity` also works. Use the guarded helper everywhere for
uniformity, and say which one you would micro-optimise.

**Approach step by step**
1. Store `slots`, `capacity`, `frontIndex` and `liveCount`.
2. Write `wrap(index)` once and route every index expression through it.
3. Insert at the back: reject if full, write at `wrap(frontIndex + liveCount)`, then bump the
   count.
4. Insert at the front: reject if full, move `frontIndex = wrap(frontIndex - 1)`, write there,
   bump the count.
5. Remove from the front: reject if empty, move `frontIndex` forward, drop the count.
6. Remove from the back: reject if empty, just drop the count. The slot is simply forgotten.
7. Guard every getter with the empty check and return -1.

**Complexity**
- Time: O(1) for every operation because each is a few integer steps.
- Space: O(k) with no allocation after the constructor.

**Edge cases to say out loud**
- `k == 1` -> the same slot is both front and rear. Insert, remove, insert must work.
- Empty -> every remove returns false and every getter returns -1. The guard on the rear getter
  is correctness, not politeness. With a count of 0 the index expression is `frontIndex - 1`.
  That points at stale data, and at -1 when `frontIndex` is 0.
- Full -> every insert returns false and mutates nothing. Return before touching `frontIndex`.
- Wrapping with a non-zero front: fill, remove once, insert once. The new element must land in
  slot 0. This is the only test that exercises the modulus.
- `insertFront` while `frontIndex` is 0 -> the negative index the guard exists for.
- Interleaved front and back inserts on a deque of size 3 -> the front walks backwards past 0.
- `k == 0` is excluded by the constraints, but it would make `wrap` divide by zero. Name it.
- Stored values may be -1, so -1 is not a sentinel inside `slots`. `liveCount` is the only
  source of truth for empty and full.

**Java solution (LC 622)**
```java
class MyCircularQueue {
    private final int[] slots;
    private final int capacity;      // exactly k, because liveCount removes the empty-versus-full ambiguity
    private int frontIndex;          // index of the front element
    private int liveCount;           // number of live elements: the only source of truth

    public MyCircularQueue(int requestedCapacity) {
        slots = new int[requestedCapacity];
        capacity = requestedCapacity;
        frontIndex = 0;
        liveCount = 0;
    }

    public boolean enQueue(int value) {
        if (isFull()) return false;                     // reject BEFORE touching state
        slots[tailSlot()] = value;
        ++liveCount;
        return true;
    }

    public boolean deQueue() {
        if (isEmpty()) return false;
        frontIndex = wrap(frontIndex + 1);              // forget the slot, no clearing
        --liveCount;
        return true;
    }

    public int Front() { return isEmpty() ? -1 : slots[frontIndex]; }

    // The guard is mandatory. With liveCount == 0 the index below is frontIndex - 1,
    // which points at stale data, and at -1 when frontIndex is 0.
    public int Rear() { return isEmpty() ? -1 : slots[lastSlot()]; }

    public boolean isEmpty() { return liveCount == 0; }
    public boolean isFull() { return liveCount == capacity; }

    // Java % truncates toward zero (like C++), so -1 % 5 is -1. Normalise into [0, capacity).
    private int wrap(int index) { return ((index % capacity) + capacity) % capacity; }

    private int tailSlot() { return wrap(frontIndex + liveCount); }       // one past the last
    private int lastSlot() { return wrap(frontIndex + liveCount - 1); }
}
```

**Java solution (LC 641)** — the same state, two extra mutators:
```java
class MyCircularDeque {
    private final int[] slots;
    private final int capacity;
    private int frontIndex;
    private int liveCount;

    public MyCircularDeque(int requestedCapacity) {
        slots = new int[requestedCapacity];
        capacity = requestedCapacity;
        frontIndex = 0;
        liveCount = 0;
    }

    public boolean insertFront(int value) {
        if (isFull()) return false;
        frontIndex = wrap(frontIndex - 1);    // THE backward step. From 0 this is -1,
        slots[frontIndex] = value;            // which is why wrap() mods twice.
        ++liveCount;
        return true;
    }

    public boolean insertLast(int value) {
        if (isFull()) return false;
        slots[tailSlot()] = value;
        ++liveCount;
        return true;
    }

    public boolean deleteFront() {
        if (isEmpty()) return false;
        frontIndex = wrap(frontIndex + 1);
        --liveCount;
        return true;
    }

    public boolean deleteLast() {
        if (isEmpty()) return false;
        --liveCount;                          // the tail slot is simply forgotten
        return true;
    }

    public int getFront() { return isEmpty() ? -1 : slots[frontIndex]; }
    public int getRear() { return isEmpty() ? -1 : slots[lastSlot()]; }

    public boolean isEmpty() { return liveCount == 0; }
    public boolean isFull() { return liveCount == capacity; }

    private int wrap(int index) { return ((index % capacity) + capacity) % capacity; }
    private int tailSlot() { return wrap(frontIndex + liveCount); }
    private int lastSlot() { return wrap(frontIndex + liveCount - 1); }
}
```

**State-wise dry run (LC 622)**
Input: `MyCircularQueue(3)`, then the calls below.

| Step | Call | frontIndex | liveCount | slots | Returns | What happened |
|---|---|---|---|---|---|---|
| 1 | constructor | 0 | 0 | [_,_,_] | — | Three empty slots, no allocation after this point. |
| 2 | enQueue(1) | 0 | 1 | [1,_,_] | true | Tail slot is `wrap(0 + 0) = 0`. |
| 3 | enQueue(2) | 0 | 2 | [1,2,_] | true | Tail slot is `wrap(0 + 1) = 1`. |
| 4 | enQueue(3) | 0 | 3 | [1,2,3] | true | Tail slot is `wrap(0 + 2) = 2`. Now full. |
| 5 | enQueue(4) | 0 | 3 | [1,2,3] | false | `liveCount == capacity`, so reject and change nothing. |
| 6 | Rear() | 0 | 3 | [1,2,3] | 3 | Last slot is `wrap(0 + 3 - 1) = 2`. |
| 7 | deQueue() | 1 | 2 | [1,2,3] | true | The front moves on. Slot 0 still holds a stale 1, which is fine. |
| 8 | enQueue(4) | 1 | 3 | [**4**,2,3] | true | Tail slot is `wrap(1 + 2) = wrap(3) = 0`. **This is the wrap.** |
| 9 | Front() | 1 | 3 | [4,2,3] | 2 | Slot 1 is the front. |
| 10 | Rear() | 1 | 3 | [4,2,3] | 4 | Last slot is `wrap(1 + 3 - 1) = wrap(3) = 0`. |

Answer: the buffer holds `[4,2,3]` in memory but reads as **2, 3, 4** in order. Step 8 is the
whole point: the freed slot was reused with no allocation.

**State-wise dry run (LC 641)**
Input: `MyCircularDeque(3)`, then the calls below.

| Step | Call | frontIndex | liveCount | slots | Logical order | Returns | What happened |
|---|---|---|---|---|---|---|---|
| 1 | constructor | 0 | 0 | [_,_,_] | empty | — | Same state as the queue. |
| 2 | insertLast(1) | 0 | 1 | [1,_,_] | 1 | true | Tail slot is `wrap(0) = 0`. |
| 3 | insertFront(2) | **2** | 2 | [1,_,2] | 2, 1 | true | `wrap(0 - 1)` is `((-1 % 3) + 3) % 3 = 2`. **The backward step.** |
| 4 | insertLast(3) | 2 | 3 | [1,3,2] | 2, 1, 3 | true | Tail slot is `wrap(2 + 2) = wrap(4) = 1`. |
| 5 | insertFront(9) | 2 | 3 | [1,3,2] | 2, 1, 3 | false | Full, so reject and change nothing. |
| 6 | getFront() | 2 | 3 | [1,3,2] | 2, 1, 3 | 2 | Slot 2 is the front. |
| 7 | getRear() | 2 | 3 | [1,3,2] | 2, 1, 3 | 3 | Last slot is `wrap(2 + 3 - 1) = wrap(4) = 1`. |
| 8 | deleteLast() | 2 | 2 | [1,3,2] | 2, 1 | true | Only the count drops. Slot 1 keeps a stale 3. |
| 9 | getRear() | 2 | 2 | [1,3,2] | 2, 1 | 1 | Last slot is now `wrap(2 + 2 - 1) = wrap(3) = 0`. |

Answer: after step 9 the deque reads **2, 1**. Step 3 is the row the double modulus exists for.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 346 — Moving Average from Data Stream**: this class plus a running sum kept next to the
  count. The window is the buffer, so there is no eviction bookkeeping at all.
- **LC 362 — Design Hit Counter**: the modular index with time as the index. Use
  `buckets[time % 300]` plus a parallel stamp array so a stale bucket is distinguishable.
- **LC 933 — Number of Recent Calls**: the degenerate case. Monotone timestamps mean a plain
  queue with front eviction is enough. Knowing when you do not need the ring buffer counts too.
- **LC 353 — Design Snake Game**: a deque of body cells plus a hash set for O(1) self-collision.
  The same front-and-back mutation discipline with an auxiliary index.

---

## Q3. The nth smallest box size a factory can produce · LC 264 — Ugly Number II

**The problem (as an interviewer would say it)**
A packaging line starts from a box of volume 1. The only thing it can do is take a box it has
already made and scale it by 2, by 3 or by 5. So every producible volume has only 2, 3 and 5 as
prime factors. List the producible volumes in increasing order and return the nth one.

**Input / Output**
- Input: `n` (int)
- Output: the nth smallest positive integer whose only prime factors are 2, 3 and 5
- Constraints: 1 <= n <= 1690, and 1 counts as the first such number

**Example**
```
Input:  n = 7
Output: 8
Why:    the sequence starts 1, 2, 3, 4, 5, 6, 8. The number 7 has a prime factor of 7.
```

**How to recognise it (under 2 minutes)**
- "The nth smallest value in a set closed under multiplication by a fixed factor list" means
  generate in sorted order by merging one sorted stream per factor.
- Every producible volume is 2, 3 or 5 times an earlier producible volume. So the answer array
  is also its own input.
- This is the same k-way frontier shape as Day 14's LC 23 and LC 373, but the frontier is 3
  integer cursors instead of a heap. The swap is licensed by bounded k plus monotone streams.
- The anti-tell: testing each integer for the property is hopeless. The 1690th value is
  2,123,366,400, so trial division would scan two billion candidates. Say the number.

**The idea in plain words**
Keep a table of the values found so far, starting at 1. Keep three cursors into that table, one
per factor. Each cursor means "the next stored value I will scale". The next value is the
smallest of the three candidates. Store it and move on.

*Key insight:* advance **every** cursor whose candidate equals the chosen minimum, not just one.
Two cursors can tie, because 6 is both 2 times 3 and 3 times 2. If you advance only the first,
the other cursor still points at a product of 6, and 6 gets stored a second time. That shifts
every later answer. So write three separate `if` statements, never `else if`. That is the whole
deduplication.

The heap version is strictly worse: seed a min-heap with 1, pop the minimum, push 2x, 3x and 5x,
and add a hash set so duplicates do not multiply. That is O(n log n) plus an extra structure,
solving by hand the exact duplicate problem the tie rule solves for free.

**Approach step by step**
1. Make a table of size n. Set the first entry to 1.
2. Set three cursors to 0.
3. For each later slot, compute the three candidates in `long`.
4. Take the minimum and store it, cast back to `int`.
5. Advance every cursor whose candidate equalled that minimum.
6. Return the last table entry.

**Complexity**
- Time: O(n) because each slot costs three multiplications and three comparisons.
- Space: O(n) for the table. There is no constant-space form.

**Edge cases to say out loud**
- `n = 1` -> 1. It is the first value by convention, and it seeds the whole table.
- `n = 7` -> 8, because 7 is not producible. Use this as the dry run, since it contains the tie.
- The tie at 6 -> with a single `else if` you store 6 twice and every later answer is off by one.
- Overflow on the candidates: the table reaches 2,123,366,400 against an `int` limit of
  2,147,483,647, so about 1% of headroom. The **candidates** exceed that outright, because
  `5 * value` is computed on values already near two billion. Compute in `long` and cast
  on store. Say this before coding.
- All three cursors index the same growing table. Each is strictly below the slot being filled,
  so no cursor ever reads an unwritten entry. Say why.
- Only the last value is asked for, but you need the whole prefix. The table is not optional.

**Java solution**
```java
class Solution {
    public int nthUglyNumber(int n) {
        int[] uglyNumbers = new int[n];
        uglyNumbers[0] = 1;              // 1 is the first value, and it seeds the merge

        // Each cursor means "the next already-stored value I will scale by my factor".
        int cursorFor2 = 0;
        int cursorFor3 = 0;
        int cursorFor5 = 0;

        for (int slot = 1; slot < n; ++slot) {
            // long is required: the table reaches about 2.1e9, so 5 * value
            // overflows int on its own.
            final long candidateFrom2 = 2L * uglyNumbers[cursorFor2];
            final long candidateFrom3 = 3L * uglyNumbers[cursorFor3];
            final long candidateFrom5 = 5L * uglyNumbers[cursorFor5];

            final long next = Math.min(candidateFrom2, Math.min(candidateFrom3, candidateFrom5));
            uglyNumbers[slot] = (int) next;

            // Advance EVERY cursor that ties the minimum. 6 is both 2*3 and 3*2, so with
            // an else-if the 3-cursor would still point at a product of 6 and store it a
            // second time. Three independent ifs. This IS the deduplication.
            if (candidateFrom2 == next) ++cursorFor2;
            if (candidateFrom3 == next) ++cursorFor3;
            if (candidateFrom5 == next) ++cursorFor5;
        }
        return uglyNumbers[n - 1];
    }
}
```

**State-wise dry run**
Input: `n = 7`

| Step | Slot | 2 x table[cursorFor2] | 3 x table[cursorFor3] | 5 x table[cursorFor5] | Minimum | Table so far | Cursors after (2,3,5) | What happened |
|---|---|---|---|---|---|---|---|---|
| 1 | 0 | — | — | — | — | [1] | 0, 0, 0 | Seeded with 1. All cursors point at it. |
| 2 | 1 | 2 x 1 = 2 | 3 x 1 = 3 | 5 x 1 = 5 | 2 | [1,2] | **1**, 0, 0 | Only the 2-cursor matched, so only it advances. |
| 3 | 2 | 2 x 2 = 4 | 3 x 1 = 3 | 5 x 1 = 5 | 3 | [1,2,3] | 1, **1**, 0 | The 3-cursor matched. |
| 4 | 3 | 2 x 2 = 4 | 3 x 2 = 6 | 5 x 1 = 5 | 4 | [1,2,3,4] | **2**, 1, 0 | The 2-cursor matched again. |
| 5 | 4 | 2 x 3 = 6 | 3 x 2 = 6 | 5 x 1 = 5 | 5 | [1,2,3,4,5] | 2, 1, **1** | The 5-cursor matched. Note two candidates now sit at 6. |
| 6 | 5 | 2 x 3 = 6 | 3 x 2 = 6 | 5 x 2 = 10 | 6 | [1,2,3,4,5,6] | **3**, **2**, 1 | **The tie.** Both the 2-cursor and the 3-cursor advance. |
| 7 | 6 | 2 x 4 = 8 | 3 x 3 = 9 | 5 x 2 = 10 | 8 | [1,2,3,4,5,6,8] | **4**, 2, 1 | 7 never appears, because no factor of 7 is available. |

Answer: **8**, the last table entry. If step 6 had advanced only one cursor, step 7 would have
computed `3 x 2 = 6` again and stored a duplicate, making the answer 6.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 313 — Super Ugly Number**: the k-factor version. Replace three cursors with an `int[]` of k
  cursors and run the same advance-all-ties sweep. That is O(n·k) against O(n·k log k) for a
  heap, and the tie rule matters more because collisions are common.
- **LC 1201 — Ugly Number III**: it looks like a sibling and is not. "Divisible by a, b or c" is
  not a multiplicative closure, so generation is hopeless. Use binary search on the answer with
  inclusion and exclusion over LCMs. Recognising that this trick does not apply is the test.
- **LC 23 — Merge k Sorted Lists** and **LC 373 — Find K Pairs with Smallest Sums**: the same
  k-way frontier. The cursor form only works when each stream is generated from the output
  itself. When the streams are external, you need the heap.

---

## Q4. Counting ticket codes with no repeated digit · LC 2376 — Count Special Integers

**The problem (as an interviewer would say it)**
A ticketing system issues numeric codes starting at 1 and going up to some limit n. A code is
valid only if no digit appears twice in it. So 102 is valid and 121 is not. Given n, return how
many valid codes there are in the range 1 to n, inclusive. The limit can be two billion.

**Input / Output**
- Input: `n` (int)
- Output: how many integers in `[1, n]` have all-distinct digits
- Constraints: 1 <= n <= 2 x 10^9

**Example**
```
Input:  n = 20
Output: 19
Why:    every number from 1 to 20 qualifies except 11.
```

**How to recognise it (under 2 minutes)**
- "How many integers in `[1, n]`" plus a rule that reads the decimal digits means **digit DP**.
- Two signals together: the bound is a number rather than a length, and the rule is per-digit.
- The bound of two billion rules out iteration, and there is no closed form once the bound is
  arbitrary.
- "All digits distinct" makes the per-digit state a **10-bit used-digit mask**. Other problems in
  this family swap the mask for a remainder, a previous digit, or a running tally. The skeleton
  never changes.

**The idea in plain words**
Build the number one digit at a time, from the most significant end. Carry four pieces of state.

- `position` is the index into the decimal digits of n.
- `usedMask` has bit `d` set when digit `d` is already placed. This is the problem's payload.
- `tight` means the digits placed so far exactly match n's prefix. If so, this position is
  capped at n's digit here. Once you place anything smaller, `tight` is false forever after.
- `started` means at least one non-zero digit is placed. It suppresses leading zeros.

`started` matters twice in this problem. A leading zero must not mark 0 as used in the mask. And
the number 0 itself must not be counted, because the range begins at 1.

*Key insight on the skip branch:* while nothing is placed yet, you may skip this position, which
makes the final number shorter than n. A shorter number is automatically below n, so `tight`
**drops unconditionally** on that branch. Keeping `tight` there over-restricts short numbers and
silently undercounts.

*Key insight on the memo:* cache only states where `tight` is false and `started` is true. Tight
states form one chain of length at most 10, and not-started states likewise. Caching them would
require them in the key for no gain.

*Placing this in the family:* LC 357 is this problem with a bound of all nines. So `tight` never
matters. It collapses to the product 9 x 9 x 8 x 7 and so on. LC 233 is the same skeleton with a
running tally as the payload instead of a mask.

**The reusable skeleton**
```java
// countFrom(position, payload, tight, started)
//   position : index into String.valueOf(n); 0 is the most significant digit
//   payload  : the problem-specific accumulator
//                LC 2376  -> a 10-bit used-digit mask
//                LC 902   -> nothing; an allowed-digit set filters the loop instead
//                LC 233   -> a running count of the digit being tallied
//                "divisible by k"          -> a running remainder
//                "no two adjacent equal"   -> the previous digit
//   tight    : the prefix equals n's prefix, so this digit is capped at n's digit here
//   started  : a non-zero digit has been placed. Needed whenever the answer depends on
//              the LENGTH of the number or on its digit SET.
//
// base   : position == length  ->  1 if the number is non-empty and valid, else 0
// memo   : ONLY for (!tight && started); the other states are visited O(length) times
// answer : countFrom(0, initialPayload, /*tight=*/true, /*started=*/false)
```

**Approach step by step**
1. Turn n into a digit string. Its length is at most 10.
2. Size the memo as `length` by 1024, filled with -1.
3. At the base case, return 1 if `started`, else 0.
4. If the state is cacheable and cached, return the cached value.
5. If not `started`, add the skip branch with `tight` forced to false.
6. Loop the digit from `started ? 0 : 1` up to `tight ? n's digit : 9`.
7. Skip any digit already in the mask. Recurse with `tight && digit == highestAllowed`.
8. Cache the total if the state was cacheable.

**Complexity**
- Time: O(length x 1024 x 10), about 10^5 steps, because the memo bounds the distinct states.
- Space: O(length x 1024), about 40 KB.

**Edge cases to say out loud**
- `n < 10` -> the answer is n, because every single-digit number qualifies. Check `n = 1` gives 1.
- `n = 20` -> 19. Small enough to verify by hand, so do it.
- Without `started`, leading zeros set bit 0 and every multi-digit number loses the digit 0.
  Worse, 0 itself gets counted. This is the state people drop first.
- The skip branch must pass `tight` as false.
- Use `tight && digit == highestAllowed`, not `digit == highestAllowed` alone. Propagating
  `tight` when you were already free cuts off valid numbers.
- No integer over 10 digits can qualify, by the pigeonhole rule on 10 distinct digits. The
  constraint keeps the length at 10 anyway, so it never bites.
- The answer for two billion is 5,974,650, and the family-wide maximum is 8,877,690. Both fit
  an `int` comfortably. Say it rather than reaching for `long` by reflex.
- The range includes n itself. The tight chain that matches every digit is what includes it.

**Java solution**
```java
class Solution {
    private String digits;
    private int[][] memo;

    public int countSpecialNumbers(int n) {
        digits = String.valueOf(n);
        // memo[position][usedMask], valid ONLY for states where tight is false and
        // started is true.
        memo = new int[digits.length()][1 << 10];
        for (int[] row : memo) Arrays.fill(row, -1);
        return countFrom(0, /*usedMask=*/0, /*tight=*/true, /*started=*/false);
    }

    private boolean alreadyUsed(int usedMask, int digit) {
        return ((usedMask >> digit) & 1) != 0;
    }

    private int countFrom(int position, int usedMask, boolean tight, boolean started) {
        if (position == digits.length()) {
            return started ? 1 : 0;      // an all-skipped number is 0, which is out of range
        }

        // Tight states form one chain of length at most 10, and not-started states
        // likewise. Caching them would need them in the key for no gain.
        final boolean cacheable = !tight && started;
        if (cacheable && memo[position][usedMask] != -1) return memo[position][usedMask];

        int total = 0;

        // Branch A: still skipping, so the number ends up SHORTER than n. A shorter
        // number is already below n, which is why tight drops unconditionally here.
        if (!started) {
            total += countFrom(position + 1, usedMask, /*tight=*/false, /*started=*/false);
        }

        final int highestAllowed = tight ? digits.charAt(position) - '0' : 9;
        final int lowestAllowed = started ? 0 : 1;   // no leading zero on the first real digit

        for (int digit = lowestAllowed; digit <= highestAllowed; ++digit) {
            if (alreadyUsed(usedMask, digit)) continue;          // a repeat is not valid
            final boolean stillTight = tight && digit == highestAllowed;
            total += countFrom(position + 1, usedMask | (1 << digit), stillTight,
                               /*started=*/true);
        }

        if (cacheable) memo[position][usedMask] = total;
        return total;
    }
}
```

**State-wise dry run**
Input: `n = 20`, so `digits = "20"` and the length is 2.

| Step | Call | position | Digits used | tight | started | Digits allowed here | Returns | What happened |
|---|---|---|---|---|---|---|---|---|
| 1 | root | 0 | none | **yes** | **no** | skip, or 1 to 2 | 19 | The bound "20" caps the first digit at 2. Not cacheable, because tight is true. |
| 2 | skip branch of step 1 | 1 | none | **no** | **no** | skip, or 1 to 9 | 9 | Nothing placed yet, so the number will be one digit. Shorter than 20, so tight drops. Counts 1 to 9. |
| 3 | skip branch of step 2 | 2 | none | no | **no** | past the end | 0 | Every position was skipped, so the number is empty. Rejected by `started`. |
| 4 | digit 1 from step 1 | 1 | {1} | **no** | **yes** | 0, and 2 to 9 | 9 | 1 is below the cap of 2, so tight drops. Gives 10, 12, 13 up to 19. Cached at [1][{1}]. |
| 5 | digit 2 from step 1 | 1 | {2} | **yes** | **yes** | 0 only | 1 | 2 equals the cap, so tight stays and the next digit is capped at 0. Gives 20 itself. |

Answer: **19**, which is `9 + 9 + 1` from steps 2, 4 and 5. Step 5 is why the inclusive bound
works: the tight chain runs all the way to the end and counts n itself.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 357 — Count Numbers with Unique Digits**: the bound is a power of 10, so `tight` is dead
  code and the whole thing is `1 + sum of 9 x 9 x 8 ...`. Solve it in closed form and say it is
  this problem with the bound relaxed.
- **LC 1012 — Numbers With Repeated Digits**: the exact complement, so `n` minus this function.
  Recognising the complement is the entire problem.
- **LC 902 — Numbers At Most N Given Digit Set**: the same `(position, tight, started)` skeleton.
  Drop the mask and filter the digit loop by the allowed set instead.
- **LC 233 — Number of Digit One**: the same recursion with a running tally as the payload, or an
  O(length) per-place closed form. Do both once and digit DP stops being scary.

---

## Q5. Lowest price seen, with undo · LC 155 — Min Stack

**The problem (as an interviewer would say it)**
A trading tool records each price a user enters, and the user can undo the last entry at any
time. A sidebar always shows the lowest price currently recorded. Support push, undo, read the
last price, and read the lowest price. All four must be constant time.

**Input / Output**
- Input: calls to `push(value)`, `pop()`, `top()`, `getMin()`
- Output: `top()` returns the last pushed value, `getMin()` returns the smallest value in the
  stack
- Constraints: values in `[-2^31, 2^31 - 1]`, up to 30000 calls, methods are only called on a
  non-empty stack

**Example**
```
Input:  push(-2), push(0), push(-3), getMin(), pop(), top(), getMin()
Output: -3, then 0, then -2
Why:    -3 is the smallest of the three. After the undo, the stack is [-2, 0].
```

**How to recognise it (under 2 minutes)**
- "Constant-time minimum" over a last-in-first-out container means carry the extremum alongside
  the stack, never recompute it.
- The reason it works: a stack's minimum is a function of its prefix, and `pop` restores an
  earlier prefix. So the earlier minimum was already known and only needs to be recoverable.
- The same reflex handles a maximum, or both, or any aggregate cheap to compute at push time.
- This is the five-minute warm-up before Day 5's LC 84 and LC 907, where the stack itself carries
  the invariant instead of a piggybacked number.

**The idea in plain words**
Store two numbers per entry: the value, and the minimum of the whole stack up to and including
that entry. Push computes the new minimum in one comparison. Pop is a plain removal. `getMin`
reads the second field of the last entry. Five lines, nothing to get wrong.

A leaner variant stores one running `minimumValue` and pushes `value - minimumValue` instead of
the value. That offset is negative exactly when the value is a new minimum, so it is
self-describing.

*The overflow warning, said before you write it:* across the full `int` range,
`value - minimumValue` spans about 2^32. So the offset **does not fit in an `int`**. Store
offsets as `long`. Pushing `Integer.MIN_VALUE` right after `Integer.MAX_VALUE` is legal under these
constraints, and that is the concrete killer. The commonly posted `2 * value - minimumValue`
encoding is worse and overflows on ordinary inputs.

There is also a two-stack form: a main stack plus a minimum stack that only pushes when
`value <= getMin()`. It has a real trap. The comparison must be `<=`, not `<`, or duplicate
minima get popped once and lost. That trap is why the pair version is the safer default.

**Approach step by step**
1. Keep a stack of `{value, minimumSoFar}` pairs.
2. On push, set `minimumSoFar` to the value if the stack is empty, else `min(value, last
   minimum)`.
3. On pop, remove the last pair.
4. `top` reads the first field of the last pair, `getMin` reads the second.

**Complexity**
- Time: O(1) for all four operations because each touches only the last entry.
- Space: O(n), with two numbers per entry instead of one.

**Edge cases to say out loud**
- Duplicate minima: `push(1), push(1), pop(), getMin()` must still be 1. This kills a two-stack
  version written with `<`.
- Popping the current minimum must reveal the previous one, not a sentinel. Trace
  `push(-2), push(0), push(-3), getMin(), pop(), getMin()`.
- One element -> `getMin()` equals `top()`.
- The first push has no previous minimum. Seed it from the value itself. Never initialise the
  minimum to `Integer.MAX_VALUE` and then compute an offset against it, which overflows immediately.
- `Integer.MIN_VALUE` and `Integer.MAX_VALUE` values are fine in the pair version and require `long` in the
  offset version.
- Calls on an empty stack are outside the contract. Ask about it, then say you would assert or
  return an optional in production code.
- Strictly increasing input -> every offset is non-negative and the minimum never moves.
  Strictly decreasing input -> every offset is negative. Trace both once.

**Java solution (primary, one pair per entry)**
```java
class MinStack {
    // {value, minimum of entries[0 .. this entry]}
    private final Deque<int[]> entries = new ArrayDeque<>();

    public MinStack() {}

    public void push(int value) {
        // The second field is the minimum over the WHOLE stack up to this entry.
        // pop() restores an earlier prefix, and that prefix's minimum is already stored.
        final int minimumSoFar = entries.isEmpty() ? value
                                                   : Math.min(value, entries.peekLast()[1]);
        entries.addLast(new int[]{value, minimumSoFar});
    }

    public void pop() { entries.removeLast(); }

    public int top() { return entries.peekLast()[0]; }

    public int getMin() { return entries.peekLast()[1]; }
}
```

**Java solution (variant, one stack of encoded offsets)**
```java
class MinStack {
    private final Deque<Long> offsets = new ArrayDeque<>();   // encoded offsets, not raw values
    private int minimumValue = 0;

    public void push(int value) {
        if (offsets.isEmpty()) {
            minimumValue = value;
            offsets.addLast(0L);                     // the first entry offsets against itself
            return;
        }
        // long is REQUIRED: value - minimumValue spans about 2^32 across the int
        // range, and pushing Integer.MIN_VALUE right after Integer.MAX_VALUE is legal here.
        offsets.addLast((long) value - minimumValue);

        if (value < minimumValue) minimumValue = value;   // negative offset == new minimum
    }

    public void pop() {
        final long offset = offsets.removeLast();
        // A negative offset means THIS entry was the minimum, so undo it.
        if (offset < 0) minimumValue = (int) (minimumValue - offset);
    }

    public int top() {
        final long offset = offsets.peekLast();
        // Negative offset means this entry IS the current minimum. Non-negative means
        // the minimum has not moved since the push.
        return offset < 0 ? minimumValue : (int) (minimumValue + offset);
    }

    public int getMin() { return minimumValue; }
}
```

**State-wise dry run (primary version)**
Input: `push(-2), push(0), push(-3), getMin(), pop(), top(), getMin()`

| Step | Call | Entries as {value, minimum} | Returns | What happened |
|---|---|---|---|---|
| 1 | push(-2) | {-2,-2} | — | Stack was empty, so the minimum is the value itself. |
| 2 | push(0) | {-2,-2}, {0,-2} | — | `min(0, -2)` is -2, so the stored minimum does not move. |
| 3 | push(-3) | {-2,-2}, {0,-2}, {-3,-3} | — | `min(-3, -2)` is -3, a new minimum. |
| 4 | getMin() | unchanged | **-3** | Reads the second field of the last entry. |
| 5 | pop() | {-2,-2}, {0,-2} | — | The -3 entry goes. Nothing is recomputed. |
| 6 | top() | unchanged | **0** | First field of the last entry. |
| 7 | getMin() | unchanged | **-2** | The earlier minimum was already stored in step 2. |

Answer: **-3, then 0, then -2**. Step 7 is the point: undoing the minimum needed no work,
because the previous prefix carried its own answer.

**State-wise dry run (offset version)**
Input: the same call sequence.

| Step | Call | Offset pushed or read | offsets | minimumValue | Returns | What happened |
|---|---|---|---|---|---|---|
| 1 | push(-2) | 0 | [0] | -2 | — | First entry, so it offsets against itself. |
| 2 | push(0) | `0 - (-2) = 2` | [0, 2] | -2 | — | Non-negative offset, so the minimum has not moved. |
| 3 | push(-3) | `-3 - (-2) = -1` | [0, 2, -1] | **-3** | — | Negative offset, so this is a new minimum. |
| 4 | getMin() | — | [0, 2, -1] | -3 | **-3** | Read straight off the scalar. |
| 5 | pop() | -1 | [0, 2] | **-2** | — | Offset was negative, so undo it: `-3 - (-1) = -2`. |
| 6 | top() | 2 | [0, 2] | -2 | **0** | Offset is non-negative, so the value is `-2 + 2`. |
| 7 | getMin() | — | [0, 2] | -2 | **-2** | The scalar was already restored in step 5. |

Answer: **-3, then 0, then -2**, matching the pair version. Step 3 shows the offset carrying
two facts at once: the value, and the fact that it was a new minimum.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 716 — Max Stack**: the same class until `popMax()`, which is not O(1) with a piggybacked
  number. You need a map from value to node pointers plus a doubly linked list, giving O(log n).
  The offset trick dies here, and knowing why is the point.
- **LC 895 — Maximum Frequency Stack**: the same "carry the aggregate with the container" idea,
  where the aggregate is a frequency held as one stack per frequency plus a maximum counter.
- **LC 232 — Implement Queue using Stacks**: compose it. A minimum-queue is two minimum-stacks
  with amortised O(1) transfer, because each side answers its own half.
- **LC 239 — Sliding Window Maximum**: the sibling for a window instead of a stack. A single
  number no longer suffices, because elements also leave from the far end, so you need a
  monotonic deque. Asking "which end do elements leave from" picks between the two.

---

## Q6. How many shapes can an index take · LC 96 — Unique Binary Search Trees

**The problem (as an interviewer would say it)**
A database builds a search index as a binary search tree over n sorted keys. Different insertion
orders produce differently shaped trees. Given n, return how many structurally different trees
are possible. Only the shape counts, since the keys are sorted and the shape fixes which key
goes where.

**Input / Output**
- Input: `n` (int)
- Output: the number of structurally unique BSTs over the keys 1 to n
- Constraints: 1 <= n <= 19

**Example**
```
Input:  n = 3
Output: 5
Why:    root 1 leaning right two ways, root 2 balanced one way, root 3 leaning left two ways.
```

**How to recognise it (under 2 minutes)**
- "How many" means count, not construct, so it is DP.
- Fix the root. If the root is the r-th smallest key, the left subtree holds the r-1 smaller keys
  and the right holds the rest. The two choices are independent, so multiply. Different roots
  give different trees, so sum.
- The same interval-DP skeleton as Day 19's LC 312, where "which balloon bursts last" becomes
  "which key is the root".
- The sequence is the Catalan numbers, 1, 1, 2, 5, 14, 42. Naming it is free credit. Deriving the
  recurrence is the answer, so do not lead with the closed form.

**The idea in plain words**
Write `shapeCount[length]` for the number of BST shapes over any `length` distinct sorted keys.
Set `shapeCount[0]` to 1, because the empty tree is one shape. Then for each length, sum over
every choice of root, multiplying the two side counts.

*Key insight:* the count depends only on the **size** of the key range, never on which keys are
in it. Any `length` distinct sortable values admit the same set of shapes. So the natural 2-D
interval DP over `(low, high)` collapses into a 1-D array. Say this out loud. It is exactly what
LC 95 cannot do, because LC 95 must return real trees holding real keys.

**Approach step by step**
1. Make `shapeCount` of size n+1, filled with 0. Set `shapeCount[0] = 1`.
2. For each `length` from 1 to n, loop `rootRank` from 1 to `length`, inclusive.
3. Left size is `rootRank - 1`, right size is `length - rootRank`. They always sum to
   `length - 1`.
4. Add `shapeCount[leftSize] * shapeCount[rightSize]` into `shapeCount[length]`.
5. Return `shapeCount[n]`.

**Complexity**
- Time: O(n squared) because each length sums over its own possible roots.
- Space: O(n) for the one array.

**Edge cases to say out loud**
- `n = 0` -> 1, the empty tree. Not 0. It is outside the constraints but it is the base case you
  rely on, so justify it.
- `n = 1` gives 1, `n = 2` gives 2, `n = 3` gives 5. Memorise those three as a smoke test.
- Overflow: `shapeCount[19]` is 1,767,263,190, which fits an `int` barely against a limit of
  2,147,483,647. `shapeCount[20]` does not. Accumulate in `long` and cast on return. The
  intermediate products are what actually overflow.
- The inner loop runs 1 to `length` inclusive, so both `shapeCount[0]` terms are reached. An
  inner loop of 1 to `length - 1` is the classic off-by-one and drops the two skew families.
- The products are a palindrome over `rootRank`. You can halve the work, but the odd-length
  middle term makes it a bug magnet for zero asymptotic gain. Mention it, then skip it.
- "Structurally unique" means shape. For a BST over fixed sorted keys the shape fixes the
  labelling, which is why counting shapes is enough. Drop the BST rule and the answer would be
  `shapeCount[n]` times n factorial.
- The closed form `C(2n, n) / (n + 1)` is O(n), but it needs careful ordered division and it does
  not generalise to follow-ups such as "what if the tree must be full" or "what if the height is
  bounded". The DP does.

**Java solution**
```java
class Solution {
    public int numTrees(int n) {
        // shapeCount[length] = number of BST shapes over ANY `length` distinct sorted keys.
        // The count depends only on the length, never on which keys, and that is what
        // collapses a 2-D interval DP over (low, high) into this 1-D array.
        long[] shapeCount = new long[n + 1];
        shapeCount[0] = 1;                     // the EMPTY tree is one shape, not zero

        for (int length = 1; length <= n; ++length) {
            for (int rootRank = 1; rootRank <= length; ++rootRank) {
                final int leftSize = rootRank - 1;          // keys smaller than the root
                final int rightSize = length - rootRank;    // keys larger than the root

                // The two sides are chosen independently, so multiply them. Different
                // roots give different trees, so sum over the roots.
                shapeCount[length] += shapeCount[leftSize] * shapeCount[rightSize];
            }
        }

        // shapeCount[19] is 1,767,263,190, which fits an int. shapeCount[20] does not.
        return (int) shapeCount[n];
    }
}
```

**State-wise dry run**
Input: `n = 4`

| Step | length | rootRank | leftSize | rightSize | Product | shapeCount[length] running | What happened |
|---|---|---|---|---|---|---|---|
| 1 | — | — | — | — | — | shapeCount[0] = 1 | Base case. The empty tree is one shape. |
| 2 | 1 | 1 | 0 | 0 | 1 x 1 = 1 | 1 | One key, one shape. Both sides are empty. |
| 3 | 2 | 1 | 0 | 1 | 1 x 1 = 1 | 1 | Smallest key as root, so the other key leans right. |
| 4 | 2 | 2 | 1 | 0 | 1 x 1 = 1 | 2 | Largest key as root, so the other key leans left. |
| 5 | 3 | 1 | 0 | 2 | 1 x 2 = 2 | 2 | Root is smallest, and the two larger keys give 2 shapes. |
| 6 | 3 | 2 | 1 | 1 | 1 x 1 = 1 | 3 | Root is the middle key. This is the balanced tree. |
| 7 | 3 | 3 | 2 | 0 | 2 x 1 = 2 | 5 | Root is largest, mirroring step 5. |
| 8 | 4 | 1 | 0 | 3 | 1 x 5 = 5 | 5 | Root is smallest, and the three larger keys give 5 shapes. |
| 9 | 4 | 2 | 1 | 2 | 1 x 2 = 2 | 7 | One key on the left, two on the right. |
| 10 | 4 | 3 | 2 | 1 | 2 x 1 = 2 | 9 | The mirror of step 9. |
| 11 | 4 | 4 | 3 | 0 | 5 x 1 = 5 | 14 | Root is largest, mirroring step 8. |

Answer: **14** for n = 4, and step 7 shows **5** for n = 3. Steps 3 and 4 are why
`shapeCount[0]` must be 1: with a 0 there, every product collapses and the whole table is zero.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 95 — Unique Binary Search Trees II**: the constructive twin. The same root split, but
  return a `List<TreeNode>` and cross-product the two side lists. The output size is
  `shapeCount[n]`, which is why its bound is 8 while this one allows 19.
- **LC 241 — Different Ways to Add Parentheses**: the same "split at each position, combine the
  two result lists" recursion, with operators as the split points and values coming back.
- **LC 22 — Generate Parentheses**: the number of valid strings is the same Catalan number. Worth
  knowing so you can sanity-check the size of a backtracking output.
- **LC 894 — All Possible Full Binary Trees**: the same recursion restricted to odd subtree
  sizes. The base case becomes "a single node is one shape".
- **LC 312 — Burst Balloons**: the general relative, where the split is "which element is handled
  last" instead of "which key is the root".

---

## Q7. A robot crossing on stepping stones · LC 403 — Frog Jump

**The problem (as an interviewer would say it)**
A robot crosses a stream by hopping along stepping stones, whose positions are given in
increasing order. The robot's next hop must be within one unit of the hop it just made. So if it
last jumped 4, it may next jump 3, 4 or 5. It starts on the first stone and its first hop must be
exactly 1 unit. Can it reach the last stone?

**Input / Output**
- Input: `stones` (strictly increasing array of positions, starting at 0)
- Output: true if the last stone is reachable, else false
- Constraints: 2 <= stones <= 2000, positions in `[0, 2^31 - 1]`, first position is 0

**Example**
```
Input:  stones = [0,1,3,6,10,15]
Output: true
Why:    hops of 1, 2, 3, 4 and 5 land exactly on every stone in turn.
```

**How to recognise it (under 2 minutes)**
- The legal hop sizes are `k-1`, `k` and `k+1`, where `k` is the hop you arrived with. So the hop
  size is part of the **state**, not a resource you spend.
- The state is therefore `(stone, arriving hop size)`, and the question becomes plain
  reachability over that state space.
- The tell that greedy is a trap: the moves available at a position depend on how you got there.
  In Day 21's LC 55 and LC 45 the reachable range depends only on where you are. That is exactly
  what licenses a greedy sweep. One sentence of difference, a completely different algorithm.
- "Return whether it is possible" plus an enumerable state means DP or BFS over states.

**The idea in plain words**
Keep, for each stone, the set of hop sizes that can land on it. Seed the first stone with hop
size 0. Then the only positive option is `0 + 1`, so the first hop is forced to be 1. That is
the problem's own rule falling out of the recurrence.

Sweep the stones in increasing position order. For each recorded hop size, try the three
successors. Drop any that is zero or negative. Record the hop on the landing stone, if a stone
is there. Return true as soon as you touch the last stone.

*Why greedy fails, with concrete inputs.* Always taking the largest legal hop on
`[0,1,3,6,10,15,19,20,21,24]` walks 0, 1, 3, 6, 10, 15, 21. From 21 it arrived with a hop of 6,
so its options 26, 27 and 28 are all water. But 15 to 19 with a hop of 4, then 19 to 24 with a
hop of 5, succeeds. Always taking the smallest legal hop on `[0,1,2,3,6,10,15]` walks 0, 1, 2, 3
with the hop pinned at 1. From 3 its options 4 and 5 are water. But the growing path 0, 1, 3, 6,
10, 15 works. Both greedy directions fail on solvable inputs, in opposite ways. The hop size is
something you must grow, and growing it costs reach you may still need.

**Approach step by step**
1. If there is one stone, return true. If the second position is not 1, return false.
2. Build a map from position to a set of arriving hop sizes, with a bucket pre-created for every
   stone.
3. Insert hop size 0 at position 0.
4. Sweep the stones in order. For each arriving hop size, try `k-1`, `k` and `k+1`.
5. Skip any hop that is zero or negative.
6. If the landing position is the last stone, return true. If it is another stone, record the hop
   there.
7. If the sweep finishes, return false.

**Complexity**
- Time: O(n squared) because the stone at index i can be reached with at most i distinct hop
  sizes, and each state has 3 transitions.
- Space: O(n squared) for the sets. At 2000 stones that is about 4 million states, which is fine.

**Edge cases to say out loud**
- One stone -> true. The robot already stands on the last stone.
- The second position not equal to 1 -> false at once, because the first hop can only be 1.
- Hops of zero or less must be filtered. On the very first hop `k-1` is 0, which would mean
  standing still, and `position + 0` would be an infinite self-edge.
- Positions are guaranteed strictly increasing and distinct. A duplicate would create that same
  self-edge. Say you are relying on the guarantee.
- Positions reach two billion, and `position + hop` can exceed the last stone. That is harmless,
  because you only record onto stones that exist. Do not index an array by a position.
- The container trap: you iterate the set at `position` while inserting into the set at
  `position + hop`. Since the hop is positive, the target is never the set you are iterating. But
  inserting a **new map key** while iterating can corrupt the traversal (a `ConcurrentModificationException` in Java if the map itself is being iterated). Pre-create
  every stone's bucket so the sweep only mutates existing values. This is real undefined
  behaviour, not pedantry.
- A stone that is reachable but has no viable outgoing hop just contributes nothing.
- Unreachable middle stones keep an empty set, so the inner loop skips them.
- If the bound grew, swap each set for a `bitset<2001>` indexed by hop size. That cuts memory by
  about 64 times and makes the unions word-parallel.

**Java solution**
```java
class Solution {
    public boolean canCross(int[] stones) {
        final int stoneCount = stones.length;
        if (stoneCount == 1) return true;         // already standing on the last stone
        if (stones[1] != 1) return false;         // the first hop can only ever be 1

        // arrivingHops.get(position) = the set of hop sizes that can land on that position.
        // Pre-create every bucket, so the sweep below never inserts a NEW KEY into the map
        // while iterating (Java would not corrupt the iterator here, since we iterate a
        // bucket set, but the pattern stays safe and avoids rehashing mid-sweep).
        Map<Integer, Set<Integer>> arrivingHops = new HashMap<>(stoneCount * 2);
        for (int position : stones) arrivingHops.put(position, new HashSet<>());

        // Seeding with 0 makes +1 the only positive option, so the first hop is forced.
        arrivingHops.get(0).add(0);

        final int lastStone = stones[stoneCount - 1];

        // Stones are sorted and every hop moves forward, so one forward pass finalises
        // each state before it is read.
        for (int i = 0; i < stoneCount; ++i) {
            final int position = stones[i];

            for (int arrivingHop : arrivingHops.get(position)) {
                for (int hop : new int[]{arrivingHop - 1, arrivingHop, arrivingHop + 1}) {
                    if (hop <= 0) continue;       // no standing still, no hopping backwards

                    final int landing = position + hop;    // strictly ahead of `position`
                    if (landing == lastStone) return true;

                    Set<Integer> bucket = arrivingHops.get(landing);
                    if (bucket != null) bucket.add(hop);
                }
            }
        }
        return false;
    }
}
```

**State-wise dry run**
Input: `stones = [0,1,3,6,10,15]`

| Step | Stone position | Arriving hop | Hops tried | Landing positions | Recorded | What happened |
|---|---|---|---|---|---|---|
| 1 | 0 | 0 | -1, 0, 1 | only 1 survives the filter | arrivingHops[1] = {1} | Seeding with 0 forces the first hop to be exactly 1. |
| 2 | 1 | 1 | 0, 1, 2 | 2 is water, 3 is a stone | arrivingHops[3] = {2} | Growing the hop to 2 is the only move that lands. |
| 3 | 3 | 2 | 1, 2, 3 | 4 and 5 are water, 6 is a stone | arrivingHops[6] = {3} | Must grow the hop again. |
| 4 | 6 | 3 | 2, 3, 4 | 8 and 9 are water, 10 is a stone | arrivingHops[10] = {4} | Must grow again. |
| 5 | 10 | 4 | 3, 4, 5 | 13 and 14 are water, 15 is the last stone | — | Landed on the last stone, so return true. |

Answer: **true**. Every row had exactly one surviving hop, which is why a greedy walker that
prefers the smallest hop dies at step 3: from position 3 its options 4 and 5 are both water.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 55 — Jump Game** and **LC 45 — Jump Game II**: the foil. There the move set depends only
  on the current index, so reachability is an interval and greedy is provably optimal. The
  one-line test for any jump problem: do my options depend on how I arrived? Yes means state DP,
  no means greedy.
- **LC 1306 — Jump Game III**: fixed plus-or-minus offsets and no hop-size state, so it is a
  plain BFS over indices. It shows that the expensive part here is the second state dimension.
- **LC 975 — Odd Even Jump**: the state is `(index, parity)`, the same "position is not enough,
  add a dimension" move, with an ordered-map next-greater lookup for the transition.
- **LC 1425 — Constrained Subsequence Sum**: the value-carrying cousin. Reachability becomes a
  maximum over a sliding window of states, which is where the monotonic deque returns.

---

## 60-second recap

| Q | LC | Problem | One-line takeaway |
|---|---|---|---|
| Q1 | 222 | Count Complete Tree Nodes | Equal left and right spines means perfect, so `2^h - 1`. At most one child is imperfect, so the recursion is a single path: O(log squared n). |
| Q2 | 622, 641 | Circular Queue and Deque | Array of exactly k, plus `frontIndex + liveCount`. The live count removes the empty-versus-full ambiguity that forces a sacrificial slot. `insertFront` reaches -1, so wrap twice. |
| Q3 | 264 | Ugly Number II | Three cursors merging three sorted streams. Advance every cursor that ties the minimum, because 6 is both 2x3 and 3x2. Candidates in `long`. |
| Q4 | 2376 | Count Special Integers | Digit DP over position, mask, tight and started. Cache only when tight is false and started is true. The skip branch drops tight. |
| Q5 | 155 | Min Stack | Store `{value, minimumSoFar}` per entry: five lines, no traps. The offset variant needs `long`, and the two-stack form needs `<=`, not `<`. |
| Q6 | 96 | Unique Binary Search Trees | `shapeCount[length]` sums `shapeCount[leftSize] * shapeCount[rightSize]`, with `shapeCount[0] = 1`. The count depends only on the size, which collapses 2-D to 1-D. |
| Q7 | 403 | Frog Jump | The options depend on how you arrived, so the state is `(stone, hop size)`. Greedy fails in both directions. Pre-create the map buckets or the sweep is undefined behaviour. |

**Where these appear as follow-ups:** 222 after any tree question that hands you a structural
guarantee. 622 and 641 as the fixed-memory rewrite of a queue answer. 264 right after 23 and 373,
phrased as "now without a heap". 2376 after any counting question with a numeric bound. 155 as
the five-minute opener before a monotonic-stack problem. 96 as "and how many are there" after 95.
403 as "and now the jump size changes" after 55. Each one is a second question inside a
45-minute slot, so practise at the 20-minute budget.
