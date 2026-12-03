# Toolkit 08 — Core Design: Caches, O(1) Random, Stacks & Queues

> Covers: hash map + doubly linked list (LRU), frequency buckets (LFU), vector + index map
> with swap-with-last (RandomizedSet), the min-stack pair trick, two-stack queue/stack
> amortization, circular buffers, monotonic stack designs, custom hash map/set from scratch,
> and the design linked list.

**How you are graded on design problems:** the interviewer wants (1) the method list with
target complexities *before* code, (2) the **invariant** that ties your structures together,
(3) helpers that maintain it, (4) edge cases named without prompting. Cleverness is worth less
than a clearly stated invariant.

---

## 1. LRU Cache — the template every other cache is built on

```cpp
// LC 146 LRU Cache — O(1) get and put.
class LRUCache {
    // INVARIANT: `pos[k]` is a valid iterator into `dll` for exactly the keys present;
    //            dll front = most recently used, back = least recently used;
    //            dll.size() == pos.size() <= capacity.
    int cap;
    list<pair<int,int>> dll;                              // (key, value), front = newest
    unordered_map<int, list<pair<int,int>>::iterator> pos;
public:
    LRUCache(int capacity) : cap(capacity) { pos.reserve(capacity * 2); }

    int get(int key) {
        auto it = pos.find(key);
        if (it == pos.end()) return -1;
        // splice = O(1) move of the node to the front. NO erase+insert (that invalidates
        // the iterator and costs an allocation); splice keeps iterators VALID, which is
        // exactly why std::list is the right container here.
        dll.splice(dll.begin(), dll, it->second);
        return it->second->second;
    }

    void put(int key, int value) {
        auto it = pos.find(key);
        if (it != pos.end()) {                            // update in place + promote
            it->second->second = value;
            dll.splice(dll.begin(), dll, it->second);
            return;
        }
        if ((int)dll.size() == cap) {                     // evict the LRU (back) FIRST
            pos.erase(dll.back().first);                  // erase from the map by its KEY —
            dll.pop_back();                               // that's why the node stores the key
        }
        dll.emplace_front(key, value);
        pos[key] = dll.begin();
    }
};
// The three design points to say out loud:
//  1. "One structure can't do both O(1) lookup and O(1) reordering, so I keep a hash map for
//     lookup and a doubly linked list for recency, and the map's value is a list iterator."
//  2. "The node stores the KEY as well as the value — otherwise eviction can't remove the
//     map entry." (Storing only the value is the classic incomplete design.)
//  3. "splice is O(1) and preserves iterators."
// Guards: capacity 0 (every put evicts immediately — handle or ask), updating an existing key
// must NOT grow the size, and get on a miss returns −1.
// HAND-ROLLED VERSION: if the interviewer bans std::list, write a Node{k,v,prev,next} with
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

```cpp
// LC 460 LFU Cache — O(1) get and put. The hardest of the standard designs.
class LFUCache {
    // INVARIANT: for every present key k,
    //   node[k] is a valid iterator into buckets[freq[k]], and
    //   minFreq == the smallest frequency with a NON-EMPTY bucket (when size > 0).
    // Each bucket is ordered front = most recent, back = least recent within that frequency.
    int cap, minFreq;
    unordered_map<int, pair<int,int>> kv;                 // key -> (value, freq)
    unordered_map<int, list<int>> buckets;                // freq -> keys, LRU order
    unordered_map<int, list<int>::iterator> node;         // key -> its position in its bucket

    void touch(int key) {                                 // promote key from f to f+1
        int f = kv[key].second;
        buckets[f].erase(node[key]);
        if (buckets[f].empty()) {
            buckets.erase(f);
            if (minFreq == f) minFreq = f + 1;            // the ONLY place minFreq rises:
                                                          // its bucket just emptied and the
                                                          // key itself moved to f+1
        }
        kv[key].second = f + 1;
        buckets[f + 1].push_front(key);
        node[key] = buckets[f + 1].begin();
    }
public:
    LFUCache(int capacity) : cap(capacity), minFreq(0) {}

    int get(int key) {
        if (!kv.count(key)) return -1;
        touch(key);
        return kv[key].first;
    }

    void put(int key, int value) {
        if (cap <= 0) return;                             // capacity 0 is a REAL test case
        if (kv.count(key)) { kv[key].first = value; touch(key); return; }
        if ((int)kv.size() == cap) {                      // evict: least frequent, then LRU
            int evict = buckets[minFreq].back();          // back = least recent in that bucket
            buckets[minFreq].pop_back();
            if (buckets[minFreq].empty()) buckets.erase(minFreq);
            kv.erase(evict);
            node.erase(evict);
        }
        kv[key] = {value, 1};
        buckets[1].push_front(key);
        node[key] = buckets[1].begin();
        minFreq = 1;                                      // a brand-new key has freq 1, so
                                                          // minFreq resets unconditionally
    }
};
// The two facts that make it O(1) — say both:
//  1. "minFreq only ever increases by 1 inside touch (when a bucket empties), and resets to 1
//     on any insertion, so I never scan for the minimum."
//  2. "Within a frequency bucket I keep LRU order, so the tie-break is the list's back."
// Guards: capacity 0; updating an existing key counts as a use; erase the bucket when empty
// or `buckets[minFreq].back()` reads a dangling empty list.
```

---

## 3. O(1) insert / delete / getRandom — swap-with-last

```cpp
// LC 380 Insert Delete GetRandom O(1).
class RandomizedSet {
    // INVARIANT: idx[v] == the position of v in `vals`, for every v present;
    //            vals holds exactly the present values, densely, in arbitrary order.
    vector<int> vals;
    unordered_map<int,int> idx;
public:
    bool insert(int val) {
        if (idx.count(val)) return false;
        idx[val] = vals.size();
        vals.push_back(val);
        return true;
    }
    bool remove(int val) {
        auto it = idx.find(val);
        if (it == idx.end()) return false;
        int i = it->second, last = vals.back();
        // SWAP-WITH-LAST: overwrite the hole with the last element so the vector stays dense.
        vals[i] = last;
        idx[last] = i;                               // fix the moved element's index
        vals.pop_back();                             // O(1) erase — only the END is cheap
        idx.erase(it);
        return true;
    }
    int getRandom() { return vals[rand() % vals.size()]; }
};
// Why a vector at all: getRandom needs uniform O(1) sampling, which needs dense indexable
// storage. Why swap-with-last: erasing from the middle of a vector is O(n).
// ORDER TRAP: if val IS the last element, `idx[last] = i` then `idx.erase(it)` still works
// because the erase happens last — but writing the erase first would delete the entry you
// just fixed. Trace the single-element case out loud.
// 381 Insert Delete GetRandom — Duplicates allowed: idx becomes value → unordered_set of
// positions; remove any one position, and fix the moved element's position set. Mention it as
// the follow-up.
```

---

## 4. Min Stack — carry the answer with each element

```cpp
// LC 155 Min Stack — O(1) push/pop/top/getMin.
class MinStack {
    // INVARIANT: st.top().second == min over ALL elements currently in the stack.
    // Each entry carries the min AT THE TIME IT WAS PUSHED, so popping restores the
    // previous min for free — no recomputation, no second stack to keep in sync.
    stack<pair<int,int>> st;                         // (value, min-so-far)
public:
    void push(int val) {
        int mn = st.empty() ? val : min(val, st.top().second);
        st.push({val, mn});
    }
    void pop()      { st.pop(); }
    int  top()      { return st.top().first; }
    int  getMin()   { return st.top().second; }
};
// The generalizable idea: "a stack can carry any prefix-aggregate that's computable from
// (new element, previous aggregate)" — min, max, gcd, sum. It does NOT work for a queue,
// because a queue removes from the other end (that's why 232's two-stack trick exists).
// Space-optimized variant to mention: a second stack that only pushes when val <= currentMin
// (ties must be pushed, or duplicates of the minimum break pop).
```

---

## 5. Two stacks and two queues — amortized reversal

```cpp
// LC 232 Implement Queue using Stacks — O(1) AMORTIZED pop/peek.
class MyQueue {
    // INVARIANT: the queue's front-to-back order is `out` top-to-bottom, then `in`
    //            bottom-to-top. `out` is refilled ONLY when it is empty.
    stack<int> in, out;
    void shift() { while (!in.empty()) { out.push(in.top()); in.pop(); } }
public:
    void push(int x) { in.push(x); }
    int pop()  { if (out.empty()) shift(); int v = out.top(); out.pop(); return v; }
    int peek() { if (out.empty()) shift(); return out.top(); }
    bool empty() { return in.empty() && out.empty(); }
};
// THE amortization argument (say it — it's the whole point of the problem): each element is
// pushed to `in` once, moved to `out` once, and popped once → 3 operations per element over
// the entire lifetime, so O(1) amortized even though a single pop can be O(n).
// THE BUG to avoid: shifting when `out` is non-empty destroys the order. Only ever shift on
// an empty `out`.

// LC 225 Implement Stack using Queues — push O(n), everything else O(1) (one queue).
class MyStack {
    queue<int> q;
public:
    void push(int x) {
        q.push(x);
        // Rotate the older elements behind the new one, so the front is always the TOP.
        for (int i = 0; i < (int)q.size() - 1; i++) { q.push(q.front()); q.pop(); }
    }
    int pop() { int v = q.front(); q.pop(); return v; }
    int top() { return q.front(); }
    bool empty() { return q.empty(); }
};
// Note the asymmetry with 232: a queue can be made into a stack with ONE queue and an O(n)
// push, but a stack needs TWO stacks for an amortized-O(1) queue. Being able to state that
// asymmetry — and that the costly operation is a design CHOICE (you can make pop O(n) instead)
// — is what the problem is testing.
```

---

## 6. Circular buffer designs

```cpp
// LC 622 Design Circular Queue — fixed capacity, O(1) everything.
class MyCircularQueue {
    // INVARIANT: `count` elements occupy slots head, head+1, …, (head+count−1) mod cap.
    // Storing `count` (instead of a tail index plus a full/empty flag) removes the classic
    // "is head==tail full or empty?" ambiguity. Say that.
    vector<int> buf;
    int head = 0, count = 0, cap;
public:
    MyCircularQueue(int k) : buf(k), cap(k) {}
    bool enQueue(int v) {
        if (isFull()) return false;
        buf[(head + count) % cap] = v;               // tail is DERIVED, not stored
        count++;
        return true;
    }
    bool deQueue() {
        if (isEmpty()) return false;
        head = (head + 1) % cap;
        count--;
        return true;
    }
    int  Front() { return isEmpty() ? -1 : buf[head]; }
    int  Rear()  { return isEmpty() ? -1 : buf[(head + count - 1) % cap]; }
    bool isEmpty() { return count == 0; }
    bool isFull()  { return count == cap; }
};

// LC 641 Design Circular Deque — same buffer, insertion at both ends.
class MyCircularDeque {
    vector<int> buf;
    int head = 0, count = 0, cap;
public:
    MyCircularDeque(int k) : buf(k), cap(k) {}
    bool insertFront(int v) {
        if (count == cap) return false;
        head = (head - 1 + cap) % cap;               // +cap BEFORE the mod — negatives!
        buf[head] = v; count++;
        return true;
    }
    bool insertLast(int v) {
        if (count == cap) return false;
        buf[(head + count) % cap] = v; count++;
        return true;
    }
    bool deleteFront() { if (!count) return false; head = (head + 1) % cap; count--; return true; }
    bool deleteLast()  { if (!count) return false; count--; return true; }   // just shrink!
    int  getFront()    { return count ? buf[head] : -1; }
    int  getRear()     { return count ? buf[(head + count - 1) % cap] : -1; }
    bool isEmpty()     { return count == 0; }
    bool isFull()      { return count == cap; }
};
// Two things worth pointing at: `deleteLast` is a single decrement (nothing to move), and
// `(head - 1 + cap) % cap` is the negative-modulo guard that C++ requires.
```

---

## 7. Design a hash map / hash set from scratch

```cpp
// LC 706 Design HashMap — separate chaining. The expected answer.
class MyHashMap {
    // Bucket count is a PRIME to spread modulo-biased keys; each bucket is a chain of
    // (key,value) pairs. Load factor stays low enough that chains are short.
    static const int B = 10007;
    vector<list<pair<int,int>>> table;
    int hash(int key) const { return (key % B + B) % B; }   // normalize negatives
public:
    MyHashMap() : table(B) {}
    void put(int key, int value) {
        auto& chain = table[hash(key)];
        for (auto& kv : chain) if (kv.first == key) { kv.second = value; return; }  // UPDATE
        chain.emplace_back(key, value);                                             // INSERT
    }
    int get(int key) {
        for (auto& kv : table[hash(key)]) if (kv.first == key) return kv.second;
        return -1;
    }
    void remove(int key) {
        auto& chain = table[hash(key)];
        for (auto it = chain.begin(); it != chain.end(); ++it)
            if (it->first == key) { chain.erase(it); return; }
    }
};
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

```cpp
// LC 901 Online Stock Span — how many consecutive previous days had price ≤ today.
class StockSpanner {
    // INVARIANT: the stack holds (price, span) with prices STRICTLY DECREASING from bottom
    // to top. Any earlier day with a price ≤ today can never be an answer boundary again —
    // today shadows it — so it is absorbed into today's span and discarded forever.
    stack<pair<int,int>> st;
public:
    int next(int price) {
        int span = 1;
        while (!st.empty() && st.top().first <= price) { span += st.top().second; st.pop(); }
        st.push({price, span});
        return span;
    }
};
// Amortized O(1): each price is pushed once and popped once across all calls.
// The DESIGN lesson generalizes far beyond this problem: if an entry can never be the answer
// again, delete it — that is what makes the amortized bound possible. Same reasoning underlies
// lazy purging in hit counters (toolkit 09) and the deque in sliding-window maximum.

// LC 496 Next Greater Element I — monotonic stack + a hash map for the mapping.
vector<int> nextGreaterElement(vector<int>& nums1, vector<int>& nums2) {
    unordered_map<int,int> nge;                      // value -> its next greater value
    stack<int> st;                                   // decreasing stack of values
    for (int x : nums2) {
        while (!st.empty() && st.top() < x) { nge[st.top()] = x; st.pop(); }
        st.push(x);
    }
    vector<int> res;
    res.reserve(nums1.size());
    for (int x : nums1) res.push_back(nge.count(x) ? nge[x] : -1);
    return res;
}
// The hash map is what decouples the two arrays: solve nums2 once in O(n), then answer each
// nums1 query in O(1). Values are distinct here — that's what makes value-keying legal; with
// duplicates you must key by INDEX instead. Ask about duplicates.
// See ../monotonic-stack/ for the full family (739, 503, 84, 42).
```

---

## 9. Design Linked List — the pointer-discipline problem

```cpp
// LC 707 Design Linked List — the low pass rate is entirely off-by-one and null handling.
class MyLinkedList {
    struct Node { int val; Node* next; Node(int v) : val(v), next(nullptr) {} };
    Node* head;                                       // SENTINEL (dummy) — never null
    int len;
public:
    MyLinkedList() : head(new Node(0)), len(0) {}     // the dummy removes every special case
                                                      // for "insert/delete at position 0"
    int get(int index) {
        if (index < 0 || index >= len) return -1;
        Node* cur = head->next;
        while (index--) cur = cur->next;
        return cur->val;
    }
    void addAtHead(int val) { addAtIndex(0, val); }
    void addAtTail(int val) { addAtIndex(len, val); }
    void addAtIndex(int index, int val) {
        if (index < 0 || index > len) return;          // note: index == len IS legal (append)
        Node* prev = head;
        while (index--) prev = prev->next;             // stop at the node BEFORE the target
        Node* node = new Node(val);
        node->next = prev->next;
        prev->next = node;
        len++;
    }
    void deleteAtIndex(int index) {
        if (index < 0 || index >= len) return;         // here index == len is ILLEGAL
        Node* prev = head;
        while (index--) prev = prev->next;
        Node* dead = prev->next;
        prev->next = dead->next;
        delete dead;
        len--;
    }
};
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
