# Toolkit 08 — Core Design: Caches, O(1) Random, Stacks & Queues

> Covers: hash map + doubly linked list (LRU), frequency buckets (LFU), array list + index map
> with swap-with-last (RandomizedSet), the min-stack pair trick, two-stack queue/stack
> amortization, circular buffers, monotonic stack designs, custom hash map/set from scratch,
> and the design linked list.

**How you are graded on design problems:** the interviewer wants (1) the method list with
target complexities *before* code, (2) the **invariant** that ties your structures together,
(3) helpers that maintain it, (4) edge cases named without prompting. Cleverness is worth less
than a clearly stated invariant.

---

## 1. LRU Cache — the template every other cache is built on

```java
// LC 146 LRU Cache — O(1) get and put.
class LRUCache {
    // INVARIANT: `pos.get(k)` is the live node in `dll` for exactly the keys present;
    //            dll next-of-head = most recently used, prev-of-tail = least recently used;
    //            pos.size() <= capacity.
    private static class Node {
        int key, val;
        Node prev, next;
        Node(int k, int v) { key = k; val = v; }
    }

    private final int cap;
    private final Node head = new Node(0, 0), tail = new Node(0, 0);   // sentinels: no null checks
    private final Map<Integer, Node> pos = new HashMap<>();

    public LRUCache(int capacity) {
        cap = capacity;
        head.next = tail;
        tail.prev = head;
    }

    private void unlink(Node n) { n.prev.next = n.next; n.next.prev = n.prev; }
    private void pushFront(Node n) {
        n.next = head.next; n.prev = head;
        head.next.prev = n; head.next = n;
    }

    public int get(int key) {
        Node n = pos.get(key);
        if (n == null) return -1;
        // Unlink + relink = O(1) move of the node to the front. Java has no list::splice,
        // so we hand-roll the doubly linked list; the map's value is the node itself.
        unlink(n);
        pushFront(n);
        return n.val;
    }

    public void put(int key, int value) {
        Node n = pos.get(key);
        if (n != null) {                                  // update in place + promote
            n.val = value;
            unlink(n);
            pushFront(n);
            return;
        }
        if (pos.size() == cap) {                          // evict the LRU (back) FIRST
            Node lru = tail.prev;
            pos.remove(lru.key);                          // remove from the map by its KEY —
            unlink(lru);                                  // that's why the node stores the key
        }
        n = new Node(key, value);
        pushFront(n);
        pos.put(key, n);
    }
}
// The three design points to say out loud:
//  1. "One structure can't do both O(1) lookup and O(1) reordering, so I keep a hash map for
//     lookup and a doubly linked list for recency, and the map's value is the list node."
//  2. "The node stores the KEY as well as the value — otherwise eviction can't remove the
//     map entry." (Storing only the value is the classic incomplete design.)
//  3. "Unlinking and relinking a node is O(1) because I hold a direct reference to it."
// Guards: capacity 0 (every put evicts immediately — handle or ask), updating an existing key
// must NOT grow the size, and get on a miss returns −1.
// SHORTCUT VERSION: Java's LinkedHashMap(cap, 0.75f, true) with removeEldestEntry gives LRU in
// ~10 lines, but interviewers usually ban it — hence the hand-rolled Node{k,v,prev,next} with
// two sentinels (head/tail dummies) so unlink/insert need no null checks — see §2.
```

**Cache variants and what changes:**

| Variant | Change |
|---|---|
| LFU (460) | order by (frequency, recency) → buckets per frequency + `minFreq` (§2) |
| TTL / expiring cache | store an expiry with each entry; purge lazily on access (toolkit 09 §1) |
| LRU with `get` not counting as use | just don't splice in `get` |
| Write-through / second-chance (CLOCK) | a `referenced` bit and a rotating hand — mention only if asked |

---

## 2. LFU Cache — frequency buckets + minFreq

```java
// LC 460 LFU Cache — O(1) get and put. The hardest of the standard designs.
class LFUCache {
    // INVARIANT: for every present key k,
    //   k is in buckets.get(kv.get(k)[1]), and
    //   minFreq == the smallest frequency with a NON-EMPTY bucket (when size > 0).
    // Each bucket is a LinkedHashSet in insertion order: first = least recent, last = most recent
    // within that frequency (Java's stand-in for list<int> + iterator).
    private final int cap;
    private int minFreq;
    private final Map<Integer, int[]> kv = new HashMap<>();                       // key -> {value, freq}
    private final Map<Integer, LinkedHashSet<Integer>> buckets = new HashMap<>(); // freq -> keys, LRU order

    private void touch(int key) {                         // promote key from f to f+1
        int f = kv.get(key)[1];
        LinkedHashSet<Integer> b = buckets.get(f);
        b.remove(key);
        if (b.isEmpty()) {
            buckets.remove(f);
            if (minFreq == f) minFreq = f + 1;            // the ONLY place minFreq rises:
                                                          // its bucket just emptied and the
                                                          // key itself moved to f+1
        }
        kv.get(key)[1] = f + 1;
        buckets.computeIfAbsent(f + 1, x -> new LinkedHashSet<>()).add(key);
    }

    public LFUCache(int capacity) { cap = capacity; minFreq = 0; }

    public int get(int key) {
        if (!kv.containsKey(key)) return -1;
        touch(key);
        return kv.get(key)[0];
    }

    public void put(int key, int value) {
        if (cap <= 0) return;                             // capacity 0 is a REAL test case
        if (kv.containsKey(key)) { kv.get(key)[0] = value; touch(key); return; }
        if (kv.size() == cap) {                           // evict: least frequent, then LRU
            LinkedHashSet<Integer> b = buckets.get(minFreq);
            int evict = b.iterator().next();              // first = least recent in that bucket
            b.remove(evict);
            if (b.isEmpty()) buckets.remove(minFreq);
            kv.remove(evict);
        }
        kv.put(key, new int[]{value, 1});
        buckets.computeIfAbsent(1, x -> new LinkedHashSet<>()).add(key);
        minFreq = 1;                                      // a brand-new key has freq 1, so
                                                          // minFreq resets unconditionally
    }
}
// The two facts that make it O(1) — say both:
//  1. "minFreq only ever increases by 1 inside touch (when a bucket empties), and resets to 1
//     on any insertion, so I never scan for the minimum."
//  2. "Within a frequency bucket I keep LRU order, so the tie-break is the first entry."
// Guards: capacity 0; updating an existing key counts as a use; remove the bucket when empty
// or `buckets.get(minFreq)` returns null / an empty set on the next eviction.
```

---

## 3. O(1) insert / delete / getRandom — swap-with-last

```java
// LC 380 Insert Delete GetRandom O(1).
class RandomizedSet {
    // INVARIANT: idx.get(v) == the position of v in `vals`, for every v present;
    //            vals holds exactly the present values, densely, in arbitrary order.
    private final List<Integer> vals = new ArrayList<>();
    private final Map<Integer, Integer> idx = new HashMap<>();
    private final Random rnd = new Random();

    public boolean insert(int val) {
        if (idx.containsKey(val)) return false;
        idx.put(val, vals.size());
        vals.add(val);
        return true;
    }
    public boolean remove(int val) {
        Integer pos = idx.get(val);
        if (pos == null) return false;
        int i = pos, last = vals.get(vals.size() - 1);
        // SWAP-WITH-LAST: overwrite the hole with the last element so the list stays dense.
        vals.set(i, last);
        idx.put(last, i);                            // fix the moved element's index
        vals.remove(vals.size() - 1);                // O(1) removal — only the END is cheap
        idx.remove(val);
        return true;
    }
    public int getRandom() { return vals.get(rnd.nextInt(vals.size())); }
}
// Why a list at all: getRandom needs uniform O(1) sampling, which needs dense indexable
// storage. Why swap-with-last: removing from the middle of an ArrayList is O(n).
// ORDER TRAP: if val IS the last element, `idx.put(last, i)` then `idx.remove(val)` still works
// because the removal happens last — but writing the removal first would delete the entry you
// just fixed. Trace the single-element case out loud.
// 381 Insert Delete GetRandom — Duplicates allowed: idx becomes value → HashSet of
// positions; remove any one position, and fix the moved element's position set. Mention it as
// the follow-up.
```

---

## 4. Min Stack — carry the answer with each element

```java
// LC 155 Min Stack — O(1) push/pop/top/getMin.
class MinStack {
    // INVARIANT: st.peek()[1] == min over ALL elements currently in the stack.
    // Each entry carries the min AT THE TIME IT WAS PUSHED, so popping restores the
    // previous min for free — no recomputation, no second stack to keep in sync.
    private final Deque<int[]> st = new ArrayDeque<>();   // {value, min-so-far}

    public void push(int val) {
        int mn = st.isEmpty() ? val : Math.min(val, st.peek()[1]);
        st.push(new int[]{val, mn});
    }
    public void pop()      { st.pop(); }
    public int  top()      { return st.peek()[0]; }
    public int  getMin()   { return st.peek()[1]; }
}
// The generalizable idea: "a stack can carry any prefix-aggregate that's computable from
// (new element, previous aggregate)" — min, max, gcd, sum. It does NOT work for a queue,
// because a queue removes from the other end (that's why 232's two-stack trick exists).
// Space-optimized variant to mention: a second stack that only pushes when val <= currentMin
// (ties must be pushed, or duplicates of the minimum break pop).
```

---

## 5. Two stacks and two queues — amortized reversal

```java
// LC 232 Implement Queue using Stacks — O(1) AMORTIZED pop/peek.
class MyQueue {
    // INVARIANT: the queue's front-to-back order is `out` top-to-bottom, then `in`
    //            bottom-to-top. `out` is refilled ONLY when it is empty.
    private final Deque<Integer> in = new ArrayDeque<>(), out = new ArrayDeque<>();
    private void shift() { while (!in.isEmpty()) out.push(in.pop()); }

    public void push(int x) { in.push(x); }
    public int pop()  { if (out.isEmpty()) shift(); return out.pop(); }
    public int peek() { if (out.isEmpty()) shift(); return out.peek(); }
    public boolean empty() { return in.isEmpty() && out.isEmpty(); }
}
// THE amortization argument (say it — it's the whole point of the problem): each element is
// pushed to `in` once, moved to `out` once, and popped once → 3 operations per element over
// the entire lifetime, so O(1) amortized even though a single pop can be O(n).
// THE BUG to avoid: shifting when `out` is non-empty destroys the order. Only ever shift on
// an empty `out`.

// LC 225 Implement Stack using Queues — push O(n), everything else O(1) (one queue).
class MyStack {
    private final Queue<Integer> q = new ArrayDeque<>();

    public void push(int x) {
        q.offer(x);
        // Rotate the older elements behind the new one, so the front is always the TOP.
        for (int i = 0; i < q.size() - 1; i++) { q.offer(q.poll()); }
    }
    public int pop() { return q.poll(); }
    public int top() { return q.peek(); }
    public boolean empty() { return q.isEmpty(); }
}
// Note the asymmetry with 232: a queue can be made into a stack with ONE queue and an O(n)
// push, but a stack needs TWO stacks for an amortized-O(1) queue. Being able to state that
// asymmetry — and that the costly operation is a design CHOICE (you can make pop O(n) instead)
// — is what the problem is testing.
```

---

## 6. Circular buffer designs

```java
// LC 622 Design Circular Queue — fixed capacity, O(1) everything.
class MyCircularQueue {
    // INVARIANT: `count` elements occupy slots head, head+1, …, (head+count−1) mod cap.
    // Storing `count` (instead of a tail index plus a full/empty flag) removes the classic
    // "is head==tail full or empty?" ambiguity. Say that.
    private final int[] buf;
    private int head = 0, count = 0;
    private final int cap;

    public MyCircularQueue(int k) { buf = new int[k]; cap = k; }
    public boolean enQueue(int v) {
        if (isFull()) return false;
        buf[(head + count) % cap] = v;               // tail is DERIVED, not stored
        count++;
        return true;
    }
    public boolean deQueue() {
        if (isEmpty()) return false;
        head = (head + 1) % cap;
        count--;
        return true;
    }
    public int  Front() { return isEmpty() ? -1 : buf[head]; }
    public int  Rear()  { return isEmpty() ? -1 : buf[(head + count - 1) % cap]; }
    public boolean isEmpty() { return count == 0; }
    public boolean isFull()  { return count == cap; }
}

// LC 641 Design Circular Deque — same buffer, insertion at both ends.
class MyCircularDeque {
    private final int[] buf;
    private int head = 0, count = 0;
    private final int cap;

    public MyCircularDeque(int k) { buf = new int[k]; cap = k; }
    public boolean insertFront(int v) {
        if (count == cap) return false;
        head = (head - 1 + cap) % cap;               // +cap BEFORE the mod — negatives!
        buf[head] = v; count++;
        return true;
    }
    public boolean insertLast(int v) {
        if (count == cap) return false;
        buf[(head + count) % cap] = v; count++;
        return true;
    }
    public boolean deleteFront() { if (count == 0) return false; head = (head + 1) % cap; count--; return true; }
    public boolean deleteLast()  { if (count == 0) return false; count--; return true; }   // just shrink!
    public int  getFront()    { return count > 0 ? buf[head] : -1; }
    public int  getRear()     { return count > 0 ? buf[(head + count - 1) % cap] : -1; }
    public boolean isEmpty()     { return count == 0; }
    public boolean isFull()      { return count == cap; }
}
// Two things worth pointing at: `deleteLast` is a single decrement (nothing to move), and
// `(head - 1 + cap) % cap` is the negative-modulo guard that Java also requires (% keeps the sign).
```

---

## 7. Design a hash map / hash set from scratch

```java
// LC 706 Design HashMap — separate chaining. The expected answer.
class MyHashMap {
    // Bucket count is a PRIME to spread modulo-biased keys; each bucket is a chain of
    // {key,value} pairs. Load factor stays low enough that chains are short.
    private static final int B = 10007;
    private final List<int[]>[] table;
    private int hash(int key) { return (key % B + B) % B; }   // normalize negatives

    @SuppressWarnings("unchecked")
    public MyHashMap() {
        table = new List[B];
        for (int i = 0; i < B; i++) table[i] = new LinkedList<>();
    }
    public void put(int key, int value) {
        List<int[]> chain = table[hash(key)];
        for (int[] kv : chain) if (kv[0] == key) { kv[1] = value; return; }   // UPDATE
        chain.add(new int[]{key, value});                                      // INSERT
    }
    public int get(int key) {
        for (int[] kv : table[hash(key)]) if (kv[0] == key) return kv[1];
        return -1;
    }
    public void remove(int key) {
        table[hash(key)].removeIf(kv -> kv[0] == key);
    }
}
// Talking points that turn this from trivial into a good answer:
//  • "put must UPDATE an existing key, not append a duplicate" (the actual bug in this problem).
//  • Separate chaining vs OPEN ADDRESSING (linear probing): probing has better cache locality
//    but needs tombstones for deletion. Chaining is simpler and deletion is clean.
//  • Real maps RESIZE when load factor > ~0.75, rehashing all keys — O(n) amortized to O(1).
//  • Choosing a prime bucket count avoids clustering when keys share factors with B.
// LC 705 Design HashSet is the same with no value. LC 1603 Parking System is a 3-counter
// warm-up — say the invariant ("remaining[i] ≥ 0") and move on.
```

---

## 8. Monotonic-stack designs — "dominated entries can be discarded"

```java
// LC 901 Online Stock Span — how many consecutive previous days had price ≤ today.
class StockSpanner {
    // INVARIANT: the stack holds {price, span} with prices STRICTLY DECREASING from bottom
    // to top. Any earlier day with a price ≤ today can never be an answer boundary again —
    // today shadows it — so it is absorbed into today's span and discarded forever.
    private final Deque<int[]> st = new ArrayDeque<>();

    public int next(int price) {
        int span = 1;
        while (!st.isEmpty() && st.peek()[0] <= price) { span += st.pop()[1]; }
        st.push(new int[]{price, span});
        return span;
    }
}
// Amortized O(1): each price is pushed once and popped once across all calls.
// The DESIGN lesson generalizes far beyond this problem: if an entry can never be the answer
// again, delete it — that is what makes the amortized bound possible. Same reasoning underlies
// lazy purging in hit counters (toolkit 09) and the deque in sliding-window maximum.

// LC 496 Next Greater Element I — monotonic stack + a hash map for the mapping.
int[] nextGreaterElement(int[] nums1, int[] nums2) {
    Map<Integer, Integer> nge = new HashMap<>();     // value -> its next greater value
    Deque<Integer> st = new ArrayDeque<>();          // decreasing stack of values
    for (int x : nums2) {
        while (!st.isEmpty() && st.peek() < x) { nge.put(st.pop(), x); }
        st.push(x);
    }
    int[] res = new int[nums1.length];
    for (int i = 0; i < nums1.length; i++) res[i] = nge.getOrDefault(nums1[i], -1);
    return res;
}
// The hash map is what decouples the two arrays: solve nums2 once in O(n), then answer each
// nums1 query in O(1). Values are distinct here — that's what makes value-keying legal; with
// duplicates you must key by INDEX instead. Ask about duplicates.
// See ../monotonic-stack/ for the full family (739, 503, 84, 42).
```

---

## 9. Design Linked List — the pointer-discipline problem

```java
// LC 707 Design Linked List — the low pass rate is entirely off-by-one and null handling.
class MyLinkedList {
    private static class Node {
        int val; Node next;
        Node(int v) { val = v; next = null; }
    }
    private final Node head;                           // SENTINEL (dummy) — never null
    private int len;

    public MyLinkedList() {                            // the dummy removes every special case
        head = new Node(0);                            // for "insert/delete at position 0"
        len = 0;
    }

    public int get(int index) {
        if (index < 0 || index >= len) return -1;
        Node cur = head.next;
        while (index-- > 0) cur = cur.next;
        return cur.val;
    }
    public void addAtHead(int val) { addAtIndex(0, val); }
    public void addAtTail(int val) { addAtIndex(len, val); }
    public void addAtIndex(int index, int val) {
        if (index < 0 || index > len) return;          // note: index == len IS legal (append)
        Node prev = head;
        while (index-- > 0) prev = prev.next;          // stop at the node BEFORE the target
        Node node = new Node(val);
        node.next = prev.next;
        prev.next = node;
        len++;
    }
    public void deleteAtIndex(int index) {
        if (index < 0 || index >= len) return;         // here index == len is ILLEGAL
        Node prev = head;
        while (index-- > 0) prev = prev.next;
        prev.next = prev.next.next;                    // the GC reclaims the dead node (no delete)
        len--;
    }
}
// Three habits this problem drills, all reusable:
//  1. A DUMMY HEAD kills the "modifying the first node" special case in every list problem.
//  2. Walk to `prev`, not to the target, when you intend to splice.
//  3. `index > len` for insert but `index >= len` for delete — write both bounds explicitly.
// Maintaining `len` turns bounds checks into O(1) instead of a traversal.
```

---

## 10. Design problems that are really "just a hash map"

Don't over-engineer these; state the invariant and move on.

| Problem | Design |
|---|---|
| 1603 Design Parking System | three counters, decrement if > 0 |
| 705 / 706 HashSet/HashMap | §7 |
| 346 Moving Average | circular buffer + running sum → toolkit 09 §2 |
| 933 Number of Recent Calls | queue + purge → toolkit 09 §1 |
| 359 Logger Rate Limiter | `message → next allowed timestamp` map → toolkit 09 §1 |
| 1146 Snapshot Array | per-index log of (snapId, value) + binary search → toolkit 09 §4 |
| 208 Implement Trie | children array + terminal flag → toolkit 10 §1 |

---

## Edge-case quick list for this toolkit

- **Capacity 0** in any cache (146, 460) — put must be a no-op or you index an empty list.
- Updating an existing key must not change the size, and must count as a use.
- The list node must store the **key**, so eviction can erase the map entry.
- `splice` for O(1) reorder; never erase+insert.
- LFU: erase empty buckets; `minFreq = 1` on insert; `minFreq++` only inside touch.
- Swap-with-last: fix the moved element's index, then erase the target's entry.
- Two-stack queue: shift **only** when `out` is empty.
- Circular buffers: store `count`, derive the tail, and `(i - 1 + cap) % cap` for backwards.
- Hash map from scratch: `put` updates rather than duplicates; normalize negative keys.
- Design Linked List: dummy head; `index > len` insert vs `index >= len` delete.
