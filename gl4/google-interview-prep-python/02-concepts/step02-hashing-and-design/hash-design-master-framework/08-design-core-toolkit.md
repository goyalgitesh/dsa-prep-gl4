# Toolkit 08 — Core Design: Caches, O(1) Random, Stacks & Queues

> Covers: hash map + doubly linked list (LRU), frequency buckets (LFU), list + index map
> with swap-with-last (RandomizedSet), the min-stack pair trick, two-stack queue/stack
> amortization, circular buffers, monotonic stack designs, custom hash map/set from scratch,
> and the design linked list.

**How you are graded on design problems:** the interviewer wants (1) the method list with
target complexities *before* code, (2) the **invariant** that ties your structures together,
(3) helpers that maintain it, (4) edge cases named without prompting. Cleverness is worth less
than a clearly stated invariant.

---

## 1. LRU Cache — the template every other cache is built on

```python
# LC 146 LRU Cache — O(1) get and put.
class _Node:
    __slots__ = ("key", "val", "prev", "next")
    def __init__(self, key: int = 0, val: int = 0):
        self.key, self.val = key, val
        self.prev = self.next = None

class LRUCache:
    # INVARIANT: `pos[k]` is the list node for exactly the keys present;
    #            list front (after head sentinel) = most recently used, back (before tail) = LRU;
    #            len(pos) <= capacity.
    def __init__(self, capacity: int):
        self.cap = capacity
        self.pos: dict[int, _Node] = {}
        self.head, self.tail = _Node(), _Node()   # two sentinels: no null checks on unlink/insert
        self.head.next, self.tail.prev = self.tail, self.head

    def _unlink(self, n: _Node) -> None:
        n.prev.next, n.next.prev = n.next, n.prev

    def _push_front(self, n: _Node) -> None:
        n.next, n.prev = self.head.next, self.head
        self.head.next.prev = n
        self.head.next = n

    def get(self, key: int) -> int:
        n = self.pos.get(key)
        if n is None:
            return -1
        # Moving a node = O(1) unlink + push_front. No allocation, and the map entry
        # stays valid — that's exactly why a doubly linked list is the right container here.
        self._unlink(n)
        self._push_front(n)
        return n.val

    def put(self, key: int, value: int) -> None:
        n = self.pos.get(key)
        if n is not None:                         # update in place + promote
            n.val = value
            self._unlink(n)
            self._push_front(n)
            return
        if len(self.pos) == self.cap:             # evict the LRU (back) FIRST
            lru = self.tail.prev
            del self.pos[lru.key]                 # delete from the map by its KEY —
            self._unlink(lru)                     # that's why the node stores the key
        n = _Node(key, value)
        self._push_front(n)
        self.pos[key] = n
# The three design points to say out loud:
#  1. "One structure can't do both O(1) lookup and O(1) reordering, so I keep a hash map for
#     lookup and a doubly linked list for recency, and the map's value is the list node."
#  2. "The node stores the KEY as well as the value — otherwise eviction can't remove the
#     map entry." (Storing only the value is the classic incomplete design.)
#  3. "Unlink + push-front is O(1) and keeps every other node's reference valid."
# Guards: capacity 0 (every put evicts immediately — handle or ask), updating an existing key
# must NOT grow the size, and get on a miss returns −1.
# SHORTCUT: collections.OrderedDict (move_to_end / popitem(last=False)) does the same in a
# few lines; if the interviewer bans it, use the hand-rolled version above — see §2.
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

```python
# LC 460 LFU Cache — O(1) get and put. The hardest of the standard designs.
from collections import OrderedDict, defaultdict

class LFUCache:
    # INVARIANT: for every present key k,
    #   k is in buckets[freq of k], and
    #   min_freq == the smallest frequency with a NON-EMPTY bucket (when size > 0).
    # Each bucket is an OrderedDict: front = least recent, back = most recent within that frequency.
    def __init__(self, capacity: int):
        self.cap = capacity
        self.min_freq = 0
        self.kv: dict[int, list[int]] = {}                       # key -> [value, freq]
        self.buckets: dict[int, OrderedDict] = defaultdict(OrderedDict)   # freq -> keys, LRU order

    def _touch(self, key: int) -> None:                          # promote key from f to f+1
        f = self.kv[key][1]
        del self.buckets[f][key]
        if not self.buckets[f]:
            del self.buckets[f]
            if self.min_freq == f:
                self.min_freq = f + 1             # the ONLY place min_freq rises:
                                                  # its bucket just emptied and the
                                                  # key itself moved to f+1
        self.kv[key][1] = f + 1
        self.buckets[f + 1][key] = None           # appended at the end = most recent

    def get(self, key: int) -> int:
        if key not in self.kv:
            return -1
        self._touch(key)
        return self.kv[key][0]

    def put(self, key: int, value: int) -> None:
        if self.cap <= 0:
            return                                # capacity 0 is a REAL test case
        if key in self.kv:
            self.kv[key][0] = value
            self._touch(key)
            return
        if len(self.kv) == self.cap:              # evict: least frequent, then LRU
            evict, _ = self.buckets[self.min_freq].popitem(last=False)   # front = least recent
            if not self.buckets[self.min_freq]:
                del self.buckets[self.min_freq]
            del self.kv[evict]
        self.kv[key] = [value, 1]
        self.buckets[1][key] = None
        self.min_freq = 1                         # a brand-new key has freq 1, so
                                                  # min_freq resets unconditionally
# The two facts that make it O(1) — say both:
#  1. "min_freq only ever increases by 1 inside touch (when a bucket empties), and resets to 1
#     on any insertion, so I never scan for the minimum."
#  2. "Within a frequency bucket I keep LRU order, so the tie-break is the front of the bucket."
# Guards: capacity 0; updating an existing key counts as a use; delete the bucket when empty
# or the min_freq bucket lookup hits a dangling empty one.
```

---

## 3. O(1) insert / delete / getRandom — swap-with-last

```python
# LC 380 Insert Delete GetRandom O(1).
import random

class RandomizedSet:
    # INVARIANT: idx[v] == the position of v in `vals`, for every v present;
    #            vals holds exactly the present values, densely, in arbitrary order.
    def __init__(self):
        self.vals: list[int] = []
        self.idx: dict[int, int] = {}

    def insert(self, val: int) -> bool:
        if val in self.idx:
            return False
        self.idx[val] = len(self.vals)
        self.vals.append(val)
        return True

    def remove(self, val: int) -> bool:
        if val not in self.idx:
            return False
        i, last = self.idx[val], self.vals[-1]
        # SWAP-WITH-LAST: overwrite the hole with the last element so the list stays dense.
        self.vals[i] = last
        self.idx[last] = i                        # fix the moved element's index
        self.vals.pop()                           # O(1) pop — only the END is cheap
        del self.idx[val]
        return True

    def getRandom(self) -> int:
        return random.choice(self.vals)
# Why a list at all: getRandom needs uniform O(1) sampling, which needs dense indexable
# storage. Why swap-with-last: deleting from the middle of a list is O(n).
# ORDER TRAP: if val IS the last element, `idx[last] = i` then `del idx[val]` still works
# because the delete happens last — but deleting first would lose the entry you
# just fixed. Trace the single-element case out loud.
# 381 Insert Delete GetRandom — Duplicates allowed: idx becomes value → set of
# positions; remove any one position, and fix the moved element's position set. Mention it as
# the follow-up.
```

---

## 4. Min Stack — carry the answer with each element

```python
# LC 155 Min Stack — O(1) push/pop/top/getMin.
class MinStack:
    # INVARIANT: st[-1][1] == min over ALL elements currently in the stack.
    # Each entry carries the min AT THE TIME IT WAS PUSHED, so popping restores the
    # previous min for free — no recomputation, no second stack to keep in sync.
    def __init__(self):
        self.st: list[tuple[int, int]] = []       # (value, min-so-far)

    def push(self, val: int) -> None:
        mn = val if not self.st else min(val, self.st[-1][1])
        self.st.append((val, mn))

    def pop(self) -> None:
        self.st.pop()

    def top(self) -> int:
        return self.st[-1][0]

    def getMin(self) -> int:
        return self.st[-1][1]
# The generalizable idea: "a stack can carry any prefix-aggregate that's computable from
# (new element, previous aggregate)" — min, max, gcd, sum. It does NOT work for a queue,
# because a queue removes from the other end (that's why 232's two-stack trick exists).
# Space-optimized variant to mention: a second stack that only pushes when val <= currentMin
# (ties must be pushed, or duplicates of the minimum break pop).
```

---

## 5. Two stacks and two queues — amortized reversal

```python
# LC 232 Implement Queue using Stacks — O(1) AMORTIZED pop/peek.
class MyQueue:
    # INVARIANT: the queue's front-to-back order is `out` top-to-bottom, then `in_`
    #            bottom-to-top. `out` is refilled ONLY when it is empty.
    def __init__(self):
        self.in_: list[int] = []                  # (`in` is a Python keyword)
        self.out: list[int] = []

    def _shift(self) -> None:
        while self.in_:
            self.out.append(self.in_.pop())

    def push(self, x: int) -> None:
        self.in_.append(x)

    def pop(self) -> int:
        if not self.out:
            self._shift()
        return self.out.pop()

    def peek(self) -> int:
        if not self.out:
            self._shift()
        return self.out[-1]

    def empty(self) -> bool:
        return not self.in_ and not self.out
# THE amortization argument (say it — it's the whole point of the problem): each element is
# pushed to `in` once, moved to `out` once, and popped once → 3 operations per element over
# the entire lifetime, so O(1) amortized even though a single pop can be O(n).
# THE BUG to avoid: shifting when `out` is non-empty destroys the order. Only ever shift on
# an empty `out`.

# LC 225 Implement Stack using Queues — push O(n), everything else O(1) (one queue).
from collections import deque

class MyStack:
    def __init__(self):
        self.q: deque[int] = deque()

    def push(self, x: int) -> None:
        self.q.append(x)
        # Rotate the older elements behind the new one, so the front is always the TOP.
        for _ in range(len(self.q) - 1):
            self.q.append(self.q.popleft())

    def pop(self) -> int:
        return self.q.popleft()

    def top(self) -> int:
        return self.q[0]

    def empty(self) -> bool:
        return not self.q
# Note the asymmetry with 232: a queue can be made into a stack with ONE queue and an O(n)
# push, but a stack needs TWO stacks for an amortized-O(1) queue. Being able to state that
# asymmetry — and that the costly operation is a design CHOICE (you can make pop O(n) instead)
# — is what the problem is testing.
```

---

## 6. Circular buffer designs

```python
# LC 622 Design Circular Queue — fixed capacity, O(1) everything.
class MyCircularQueue:
    # INVARIANT: `count` elements occupy slots head, head+1, …, (head+count−1) mod cap.
    # Storing `count` (instead of a tail index plus a full/empty flag) removes the classic
    # "is head==tail full or empty?" ambiguity. Say that.
    def __init__(self, k: int):
        self.buf = [0] * k
        self.head = 0
        self.count = 0
        self.cap = k

    def enQueue(self, v: int) -> bool:
        if self.isFull():
            return False
        self.buf[(self.head + self.count) % self.cap] = v    # tail is DERIVED, not stored
        self.count += 1
        return True

    def deQueue(self) -> bool:
        if self.isEmpty():
            return False
        self.head = (self.head + 1) % self.cap
        self.count -= 1
        return True

    def Front(self) -> int:
        return -1 if self.isEmpty() else self.buf[self.head]

    def Rear(self) -> int:
        return -1 if self.isEmpty() else self.buf[(self.head + self.count - 1) % self.cap]

    def isEmpty(self) -> bool:
        return self.count == 0

    def isFull(self) -> bool:
        return self.count == self.cap

# LC 641 Design Circular Deque — same buffer, insertion at both ends.
class MyCircularDeque:
    def __init__(self, k: int):
        self.buf = [0] * k
        self.head = 0
        self.count = 0
        self.cap = k

    def insertFront(self, v: int) -> bool:
        if self.count == self.cap:
            return False
        self.head = (self.head - 1 + self.cap) % self.cap    # +cap kept for parity with C++; Python % is already non-negative
        self.buf[self.head] = v
        self.count += 1
        return True

    def insertLast(self, v: int) -> bool:
        if self.count == self.cap:
            return False
        self.buf[(self.head + self.count) % self.cap] = v
        self.count += 1
        return True

    def deleteFront(self) -> bool:
        if not self.count:
            return False
        self.head = (self.head + 1) % self.cap
        self.count -= 1
        return True

    def deleteLast(self) -> bool:
        if not self.count:
            return False
        self.count -= 1                                      # just shrink!
        return True

    def getFront(self) -> int:
        return self.buf[self.head] if self.count else -1

    def getRear(self) -> int:
        return self.buf[(self.head + self.count - 1) % self.cap] if self.count else -1

    def isEmpty(self) -> bool:
        return self.count == 0

    def isFull(self) -> bool:
        return self.count == self.cap
# Two things worth pointing at: `deleteLast` is a single decrement (nothing to move), and
# `(head - 1 + cap) % cap` is the negative-modulo guard that C++/Java require (Python's % is
# already non-negative for a positive modulus, but keep the habit).
```

---

## 7. Design a hash map / hash set from scratch

```python
# LC 706 Design HashMap — separate chaining. The expected answer.
class MyHashMap:
    # Bucket count is a PRIME to spread modulo-biased keys; each bucket is a chain of
    # [key, value] pairs. Load factor stays low enough that chains are short.
    B = 10007

    def __init__(self):
        self.table: list[list[list[int]]] = [[] for _ in range(self.B)]

    def _hash(self, key: int) -> int:
        return (key % self.B + self.B) % self.B   # normalize negatives (Python % already does)

    def put(self, key: int, value: int) -> None:
        chain = self.table[self._hash(key)]
        for kv in chain:
            if kv[0] == key:                      # UPDATE
                kv[1] = value
                return
        chain.append([key, value])                # INSERT

    def get(self, key: int) -> int:
        for kv in self.table[self._hash(key)]:
            if kv[0] == key:
                return kv[1]
        return -1

    def remove(self, key: int) -> None:
        chain = self.table[self._hash(key)]
        for i, kv in enumerate(chain):
            if kv[0] == key:
                del chain[i]
                return
# Talking points that turn this from trivial into a good answer:
#  • "put must UPDATE an existing key, not append a duplicate" (the actual bug in this problem).
#  • Separate chaining vs OPEN ADDRESSING (linear probing): probing has better cache locality
#    but needs tombstones for deletion. Chaining is simpler and deletion is clean.
#  • Real maps RESIZE when load factor > ~0.75, rehashing all keys — O(n) amortized to O(1).
#  • Choosing a prime bucket count avoids clustering when keys share factors with B.
# LC 705 Design HashSet is the same with no value. LC 1603 Parking System is a 3-counter
# warm-up — say the invariant ("remaining[i] ≥ 0") and move on.
```

---

## 8. Monotonic-stack designs — "dominated entries can be discarded"

```python
# LC 901 Online Stock Span — how many consecutive previous days had price ≤ today.
class StockSpanner:
    # INVARIANT: the stack holds (price, span) with prices STRICTLY DECREASING from bottom
    # to top. Any earlier day with a price ≤ today can never be an answer boundary again —
    # today shadows it — so it is absorbed into today's span and discarded forever.
    def __init__(self):
        self.st: list[tuple[int, int]] = []

    def next(self, price: int) -> int:
        span = 1
        while self.st and self.st[-1][0] <= price:
            span += self.st.pop()[1]
        self.st.append((price, span))
        return span
# Amortized O(1): each price is pushed once and popped once across all calls.
# The DESIGN lesson generalizes far beyond this problem: if an entry can never be the answer
# again, delete it — that is what makes the amortized bound possible. Same reasoning underlies
# lazy purging in hit counters (toolkit 09) and the deque in sliding-window maximum.

# LC 496 Next Greater Element I — monotonic stack + a hash map for the mapping.
def next_greater_element(nums1: list[int], nums2: list[int]) -> list[int]:
    nge: dict[int, int] = {}                      # value -> its next greater value
    st: list[int] = []                            # decreasing stack of values
    for x in nums2:
        while st and st[-1] < x:
            nge[st.pop()] = x
        st.append(x)
    return [nge.get(x, -1) for x in nums1]
# The hash map is what decouples the two arrays: solve nums2 once in O(n), then answer each
# nums1 query in O(1). Values are distinct here — that's what makes value-keying legal; with
# duplicates you must key by INDEX instead. Ask about duplicates.
# See ../monotonic-stack/ for the full family (739, 503, 84, 42).
```

---

## 9. Design Linked List — the pointer-discipline problem

```python
# LC 707 Design Linked List — the low pass rate is entirely off-by-one and null handling.
class MyLinkedList:
    class _Node:
        def __init__(self, v: int):
            self.val = v
            self.next = None

    def __init__(self):
        self.head = self._Node(0)                 # SENTINEL (dummy) — never None; the dummy removes
        self.len = 0                              # every special case for "insert/delete at position 0"

    def get(self, index: int) -> int:
        if index < 0 or index >= self.len:
            return -1
        cur = self.head.next
        for _ in range(index):
            cur = cur.next
        return cur.val

    def addAtHead(self, val: int) -> None:
        self.addAtIndex(0, val)

    def addAtTail(self, val: int) -> None:
        self.addAtIndex(self.len, val)

    def addAtIndex(self, index: int, val: int) -> None:
        if index < 0 or index > self.len:         # note: index == len IS legal (append)
            return
        prev = self.head
        for _ in range(index):                    # stop at the node BEFORE the target
            prev = prev.next
        node = self._Node(val)
        node.next = prev.next
        prev.next = node
        self.len += 1

    def deleteAtIndex(self, index: int) -> None:
        if index < 0 or index >= self.len:        # here index == len is ILLEGAL
            return
        prev = self.head
        for _ in range(index):
            prev = prev.next
        prev.next = prev.next.next                # the removed node is garbage-collected
        self.len -= 1
# Three habits this problem drills, all reusable:
#  1. A DUMMY HEAD kills the "modifying the first node" special case in every list problem.
#  2. Walk to `prev`, not to the target, when you intend to splice.
#  3. `index > len` for insert but `index >= len` for delete — write both bounds explicitly.
# Maintaining `len` turns bounds checks into O(1) instead of a traversal.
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
