# Day 23 (Thu Sep 3) — Design — 5 problems

Concepts: `concepts/hash-design-master-framework/08-design-core-toolkit.md`,
your LRU/trie code in `practice/gl4-prep/revise-codes/`

**Today's single idea — the habit that scores the round:** in a design question the
interviewer is grading your *process*, not your cleverness. So before you write a
single member variable, do this out loud, in this order. Every problem below starts
with it.

## The design opening (30–60 seconds, every single time)

1. **Restate the API contract.** Every method, its exact signature, and what it
   returns in the *failure* case. ("`get(key)` returns -1 when absent" / "`remove`
   returns false when absent".)
2. **State the complexity target per operation**, and say where it comes from. If the
   prompt says "in O(1) average time complexity", repeat it back — it *is* the
   specification, and it dictates the data structures before you have chosen any.
3. **Name the invariants** the structure must maintain between calls. ("Front of the
   list is always the most recently used." / "`minFreq` always names a non-empty
   bucket.")
4. **Derive the data structures from 2 + 3, out loud.** "O(1) lookup by key ⇒ hash
   map. O(1) reorder by recency ⇒ doubly linked list. Combine: map key → list
   iterator."
5. **Then** code, and only then talk about thread safety / persistence / eviction
   policy trade-offs if there is time.

Why this order wins: it converts an open-ended prompt into a checklist, it surfaces
the ambiguities (capacity 0? duplicate keys? timestamps monotonic?) while they are
cheap, and it makes the data-structure choice look *derived* instead of memorized.

**The recurring toolkit for today:**

| Requirement | Structure |
|---|---|
| O(1) lookup by key | `unordered_map` |
| O(1) reorder / move-to-front / evict-oldest | `std::list` (doubly linked) + iterator stored in the map |
| O(1) random element | `vector` + index map, delete by **swap-with-last** |
| Versioned reads by time | sorted `vector<pair<time, value>>` + `upper_bound` |
| Prefix queries | trie, with the answer **precomputed per node** |
| Frequency tiers | `map`/array of buckets, each bucket an LRU list, plus a `minFreq` pointer |

---

### 45-min SIM

## LC 146 — LRU Cache

> **Full interview format.** This is the single most-asked design question in the
> industry. The bar is not "can you solve it" — it is **bug-free in 15 minutes with
> the contract stated first**. Run the opening ritual, then code, then dry run.

**Contract (state this first, verbatim):**
```
LRUCache(int capacity)      // capacity ≥ 1 (confirm: is 0 possible?)
int  get(int key)           // value, or -1 if absent. A HIT counts as a use.
void put(int key, int value) // insert or overwrite; overwrite ALSO counts as a use.
                             // At capacity, evict the least recently used key first.
Target: O(1) average for both. Space O(capacity).
```
**Clarifying questions to actually ask:** Does `get` on a miss count as a use? (No —
nothing to touch.) Does `put` of an *existing* key count as a use? (**Yes** — this is
the most common silent bug.) Can capacity be 0? Are keys/values ints? Thread safety
required?

**Recognize (target <2 min):**
"O(1) get and put with recency eviction" → **hash map + doubly linked list**. There is
no alternative: you need O(1) keyed lookup *and* O(1) reordering, and no single
container gives both.

**Plan (say aloud before coding):**
- **Invariant:** `order.front()` is the most recently used; `order.back()` is the
  eviction victim. The map holds `key → iterator into order`, and the list node holds
  `(key, value)` — **the key must be in the node too**, otherwise eviction cannot find
  the map entry to erase.
- `get`: map lookup; miss → -1. Hit → `order.splice(order.begin(), order, it)` and
  return the value. **`splice` is the whole trick**: it relinks the node in O(1) and —
  critically — **does not invalidate the iterator**, so the map needs no update. Say
  that sentence; it is the difference between a clean solution and one where you
  erase/reinsert and have to fix the map every time.
- `put`: existing → overwrite value + splice to front. New → if full, erase
  `order.back().first` from the map and `pop_back`, then `emplace_front` and record the
  new iterator.
- Complexity: **O(1)** both, **O(capacity)** space.
- Mention `std::list` vs hand-rolled nodes: `list` is what you write in an interview
  (correct, 20 lines); a hand-rolled intrusive doubly linked list is what you write in
  production (no per-node allocation, better locality). Offer to write the hand-rolled
  version if they want to see pointer surgery.

**Edge cases to state:**
- `capacity == 0` → every `put` is a no-op and every `get` returns -1. Guard it or
  state that the problem excludes it.
- `put` of an existing key **must not** grow the size and **must** refresh recency.
- Evicting when the victim is the key being inserted — impossible, because the
  existing-key branch returns early. Say why it cannot happen.
- Capacity 1 → every `put` evicts the previous entry.
- `get` on an empty cache → -1.
- Erase order on eviction: read `order.back().first` **before** `pop_back()`
  (use-after-free otherwise).

**C++ reference:**

```cpp
class LRUCache {
public:
    explicit LRUCache(int capacity) : cap_(capacity) {}

    int get(int key) {
        auto it = pos_.find(key);
        if (it == pos_.end()) return -1;                    // miss: not a "use"
        // splice relinks the node in O(1) and KEEPS the iterator valid,
        // so the map entry needs no update.
        order_.splice(order_.begin(), order_, it->second);
        return it->second->second;                          // ->second = value
    }

    void put(int key, int value) {
        if (cap_ == 0) return;                              // degenerate capacity

        auto it = pos_.find(key);
        if (it != pos_.end()) {                             // overwrite IS a use
            it->second->second = value;
            order_.splice(order_.begin(), order_, it->second);
            return;                                         // size unchanged → no evict
        }

        if ((int)pos_.size() == cap_) {                     // evict the LRU tail
            pos_.erase(order_.back().first);                // read key BEFORE pop_back
            order_.pop_back();
        }
        order_.emplace_front(key, value);
        pos_[key] = order_.begin();
    }

private:
    int cap_;
    // front = most recently used, back = eviction victim.
    // The node stores the KEY as well as the value so eviction can clean the map.
    list<pair<int, int>> order_;
    unordered_map<int, list<pair<int, int>>::iterator> pos_;
};
```

**Dry run:** capacity 2. `put(1,1) put(2,2) get(1) put(3,3) get(2) put(4,4) get(1)
get(3) get(4)`.

| call | order (front→back) | map keys | returns |
|---|---|---|---|
| put(1,1) | (1,1) | {1} | — |
| put(2,2) | (2,2) (1,1) | {1,2} | — |
| get(1) | (1,1) (2,2) | {1,2} | **1** |
| put(3,3) | full → evict back (2,2); (3,3) (1,1) | {1,3} | — |
| get(2) | unchanged | {1,3} | **-1** |
| put(4,4) | evict back (1,1); (4,4) (3,3) | {3,4} | — |
| get(1) | unchanged | {3,4} | **-1** |
| get(3) | (3,3) (4,4) | {3,4} | **3** |
| get(4) | (4,4) (3,3) | {3,4} | **4** |

✔ Note how `get(1)` at step 3 is what saved key 1 from the first eviction — that is
the assertion that proves recency tracking works, and it is the one to point at.

**Post-mortem (2 min):** did you state the contract and the "overwrite counts as a
use" rule before coding? did you name `splice`'s iterator-stability property? was it
bug-free on the first dry run? Log in `PROGRESS.md`.

**Unlocks:** none listed — but note the **LRU-with-TTL** and **LFU** (next problem)
follow-ups, and that a sharded LRU with a lock per shard is the standard answer to
"now make it thread-safe".

---

## LC 460 — LFU Cache

**Recognize (target <2 min):**
"Evict the **least frequently used**; break ties by least recently used" → the tie
breaker tells you the answer: **each frequency tier is itself an LRU list**. Plus a
`minFreq` integer so eviction is O(1) instead of a scan.

**Contract (state first):**
```
LFUCache(int capacity)
int  get(int key)             // value or -1; a hit increments the key's use count
void put(int key, int value)  // insert/overwrite (overwrite also increments);
                              // at capacity evict min-frequency, then LRU within it
Target: O(1) average for both.
```

**Plan (say aloud before coding) — three structures, one pointer:**
- `table: key → {value, freq, iterator into its bucket}`.
- `buckets: freq → list<key>`, **front = most recently used within that frequency**.
- `minFreq`: an int naming the smallest non-empty frequency. **Invariant:** whenever
  the cache is non-empty, `buckets[minFreq]` is non-empty.
- `touch(key)`: erase from `buckets[f]`; if that bucket became empty **and** `f ==
  minFreq`, then `++minFreq` (it can only ever move up by exactly one here, because
  the key lands in `f+1`); push the key to the front of `buckets[f+1]`; update the
  stored freq and iterator.
- `put` of a *new* key: after evicting if needed, insert at freq 1 and **set
  `minFreq = 1`** — a brand-new key is always the new minimum. Forgetting this line is
  the classic LFU bug.
- Eviction: `buckets[minFreq].back()` is the victim (least frequent, and least recent
  among those).
- Complexity: **O(1)** both, **O(capacity)** space.

**Edge cases to state:**
- `capacity == 0` → `put` is a no-op, `get` returns -1. LC actually tests this.
- `minFreq` maintenance in `touch` — only advance when the emptied bucket *was* the
  minimum.
- `put` of an existing key at capacity must **not** evict.
- Ties at the same frequency → the LRU order inside the bucket decides; verify with
  the standard trace below.
- Erasing an empty bucket from the map is optional for correctness but keeps the map
  small; if you keep empty buckets, `minFreq` maintenance must skip them.
- The `freq` counter can grow unbounded (no overflow risk at LC bounds, but say it).

**C++ reference:**

```cpp
class LFUCache {
public:
    explicit LFUCache(int capacity) : cap_(capacity) {}

    int get(int key) {
        auto it = table_.find(key);
        if (it == table_.end()) return -1;
        touch(it);                      // a hit is a use
        return it->second.value;
    }

    void put(int key, int value) {
        if (cap_ == 0) return;

        auto it = table_.find(key);
        if (it != table_.end()) {       // overwrite is also a use, no eviction
            it->second.value = value;
            touch(it);
            return;
        }

        if ((int)table_.size() == cap_) {              // evict: min freq, then LRU
            auto& victims = buckets_[minFreq_];
            const int victim = victims.back();         // back = least recently used
            victims.pop_back();
            if (victims.empty()) buckets_.erase(minFreq_);
            table_.erase(victim);
        }

        buckets_[1].push_front(key);
        table_[key] = Node{value, 1, buckets_[1].begin()};
        minFreq_ = 1;                                  // a new key IS the new minimum
    }

private:
    struct Node {
        int value;
        int freq;
        list<int>::iterator it;         // position inside buckets_[freq]
    };

    int cap_;
    int minFreq_ = 0;
    unordered_map<int, Node> table_;              // key → node
    unordered_map<int, list<int>> buckets_;       // freq → keys, front = most recent

    void touch(unordered_map<int, Node>::iterator entry) {
        const int key = entry->first;
        const int f   = entry->second.freq;

        buckets_[f].erase(entry->second.it);
        if (buckets_[f].empty()) {
            buckets_.erase(f);
            if (minFreq_ == f) ++minFreq_;   // the key moves to f+1, so +1 is exact
        }

        buckets_[f + 1].push_front(key);
        entry->second.freq = f + 1;
        entry->second.it   = buckets_[f + 1].begin();
    }
};
```

**Dry run:** capacity 2. `put(1,1) put(2,2) get(1) put(3,3) get(2) get(3) put(4,4)
get(1) get(3) get(4)`.

| call | buckets (freq → keys, front first) | minFreq | table | returns |
|---|---|---|---|---|
| put(1,1) | 1→[1] | 1 | {1:f1} | — |
| put(2,2) | 1→[2,1] | 1 | {1:f1, 2:f1} | — |
| get(1) | 1→[2], 2→[1] | 1 | {1:f2, 2:f1} | **1** |
| put(3,3) | full: evict buckets[1].back() = **2**; then 2→[1], 1→[3] | 1 | {1:f2, 3:f1} | — |
| get(2) | unchanged | 1 | | **-1** |
| get(3) | 2→[3,1] (bucket 1 emptied, minFreq → 2) | 2 | {1:f2, 3:f2} | **3** |
| put(4,4) | full: evict buckets[2].back() = **1** (LRU tie-break!); 2→[3], 1→[4] | 1 | {3:f2, 4:f1} | — |
| get(1) | unchanged | 1 | | **-1** |
| get(3) | 3→[3], 1→[4] | 1 | {3:f3, 4:f1} | **3** |
| get(4) | 2→[4], 3→[3] | 2 | | **4** |

Two moments to point at: `put(3,3)` evicted key 2 because it had frequency 1 while
key 1 had 2 — that is LFU beating LRU. `put(4,4)` had both survivors at frequency 2
and evicted key **1** because it was the *older* one within that tier — that is the
LRU tie-break, and it is why each bucket must be a list rather than a set. And note
`get(4)` at the end raising `minFreq` from 1 to 2 via `touch`.

**Unlocks:** none listed — the natural follow-up is "what if frequencies decay over
time?" (windowed / TinyLFU: keep an approximate count-min sketch and halve all
counters periodically). Worth one sentence if you finish early.

---

## LC 380 — Insert Delete GetRandom O(1)

**Recognize (target <2 min):**
"O(1) insert, remove, **and uniformly random element**" → **vector + index map, delete
by swap-with-last**. Cue: `getRandom` needs *dense contiguous storage* (so you can
index by `rand() % size`), while `remove` needs O(1) lookup — and a vector's O(n)
middle erase is fixed by not preserving order.

**Contract (state first):**
```
bool insert(int val)   // true if it was NOT present
bool remove(int val)   // true if it WAS present
int  getRandom()       // uniform over current elements; guaranteed non-empty when called
Target: O(1) average all three.
```
**Clarifying question worth asking:** must iteration order be stable? (No — that is
exactly the freedom swap-with-last spends.)

**Plan (say aloud before coding):**
- `data`: vector of values (dense, so `getRandom` is `data[rand() % data.size()]`).
- `idx`: `value → index in data`.
- `remove(v)`: look up `i = idx[v]`; copy `data.back()` into slot `i`; update
  `idx[data.back()] = i`; `pop_back()`; erase `v` from `idx`. **Order matters:** erase
  the key *after* the index fix-up, and note the self-case (`v` *is* the last element)
  works because the overwrite is a no-op and the erase still removes the right key.
- Complexity: **O(1)** average all three; **O(n)** space.
- Use `mt19937` seeded from `random_device` rather than `rand()` if they care about
  quality — mention it, then use whichever you can type fastest.

**Edge cases to state:**
- Duplicate insert → return false, change nothing.
- Remove absent → false.
- **Removing the last element** (the self-swap case) → walk through it explicitly;
  `data[i] = data.back()` is a self-assignment, then `pop_back` + erase. Correct.
- Removing down to empty, then `getRandom` → undefined by contract; guard with an
  assert or state the precondition.
- Iterator-invalidation subtlety worth one sentence: `idx[last] = i` never *inserts* a
  new key (the key already exists), so it cannot rehash and invalidate the iterator you
  are still holding. If you wrote it as an insert, you would need to re-find.

**C++ reference:**

```cpp
class RandomizedSet {
public:
    RandomizedSet() : gen_(random_device{}()) {}

    bool insert(int val) {
        if (idx_.count(val)) return false;
        idx_[val] = (int)data_.size();       // new element goes at the dense tail
        data_.push_back(val);
        return true;
    }

    bool remove(int val) {
        auto it = idx_.find(val);
        if (it == idx_.end()) return false;

        const int i    = it->second;
        const int last = data_.back();
        data_[i]   = last;                   // overwrite the hole with the tail
        idx_[last] = i;                      // assignment to an EXISTING key → no rehash
        data_.pop_back();
        idx_.erase(it);                      // erase AFTER the fix-up
        return true;                         // self-case (val == last) is a harmless no-op
    }

    int getRandom() {
        // dense vector ⇒ uniform index ⇒ uniform element
        return data_[uniform_int_distribution<size_t>(0, data_.size() - 1)(gen_)];
    }

private:
    vector<int> data_;                 // dense storage, order NOT preserved
    unordered_map<int, int> idx_;      // value → its index in data_
    mt19937 gen_;
};
```

**Dry run:** `insert(1) remove(2) insert(2) getRandom() remove(1) insert(2)
getRandom()`.

| call | data | idx | returns |
|---|---|---|---|
| insert(1) | [1] | {1:0} | true |
| remove(2) | [1] | {1:0} | false |
| insert(2) | [1,2] | {1:0, 2:1} | true |
| getRandom() | — | — | 1 or 2, 50/50 |
| remove(1) | i=0, last=2 → data[0]=2 → [2,2] → pop → [2]; idx{2:0} | {2:0} | true |
| insert(2) | already present | | false |
| getRandom() | [2] | | 2 |

Self-swap dry run: `insert(5) remove(5)` → i=0, last=5, `data[0]=5` (no-op),
`idx[5]=0` (no-op), `pop_back` → empty, `erase(it)` → empty map. ✔

**Unlocks:**
- **381 Insert Delete GetRandom — Duplicates allowed** — the map value becomes
  `unordered_set<int>` of *all* indices holding that value. `remove` picks any index
  from the set (`*s.begin()`), swaps with the last, and must then **update the moved
  element's index set** (erase the old index, insert the new). Two traps it adds: the
  moved element might be the same value you are removing (fix the sets in the right
  order), and you must erase the map key when its index set becomes empty.

---

## LC 981 — Time Based Key-Value Store

**Recognize (target <2 min):**
"`set(key, value, timestamp)` then `get(key, timestamp)` returns the value at the
**largest timestamp ≤ the query**" → **per-key sorted vector of `(time, value)` +
binary search**. Cue: appends are monotonic in time (LC guarantees strictly increasing
timestamps per `set`), so the vector is sorted for free — no `map` needed, and
`upper_bound` gives you the predecessor in O(log n).

**Contract (state first):**
```
void   set(string key, string value, int timestamp)   // timestamps strictly increasing
string get(string key, int timestamp)                 // value at the largest t' ≤ t,
                                                      // or "" if none / key unknown
Target: set O(1), get O(log n). Space O(number of sets).
```
**Clarifying question that changes the design:** are timestamps guaranteed increasing
per key? If **yes** → `vector` + `push_back` (O(1) set). If **no** → use
`map<int,string>` per key, or insert-sorted (O(n) set). *Ask this.* It is the whole
design fork, and volunteering it is what separates a senior answer.

**Plan (say aloud before coding):**
- `store: key → vector<pair<int,string>>`, appended in increasing time order.
- `get`: find the first entry with `time > query` via `upper_bound`, then step back
  one. If that is `begin()`, there is no earlier entry → `""`.
- The comparator: `upper_bound` over a `vector<pair<int,string>>` searching for an
  `int` needs a heterogeneous comparator `(int t, const pair& e) -> t < e.first`.
  Getting the argument order right is the one fiddly part — say it out loud, or dodge
  it by searching for `{timestamp, string(1, 0x7F)}`… no: prefer the explicit lambda,
  it is clearer and has no sentinel hack.
- Complexity: **set O(1)** amortized, **get O(log n)** in the number of writes for that
  key.

**Edge cases to state:**
- Key never set → `""`.
- Query timestamp **earlier than every** write for that key → `""` (the
  `pos == begin()` branch).
- Query exactly equal to a write timestamp → returns that value (which is why it is
  `upper_bound` + `prev`, not `lower_bound`).
- Query later than all writes → the last value.
- Duplicate timestamps for the same key are excluded by the problem; if allowed,
  decide last-write-wins and say so.
- Empty string values are legal data and indistinguishable from "not found" — flag
  that as an API design smell and propose `optional<string>` in real code. Interviewers
  love this observation.

**C++ reference:**

```cpp
class TimeMap {
public:
    void set(string key, string value, int timestamp) {
        // timestamps arrive strictly increasing per key ⇒ push_back keeps it sorted
        store_[key].emplace_back(timestamp, std::move(value));
    }

    string get(string key, int timestamp) {
        auto it = store_.find(key);
        if (it == store_.end()) return "";
        const auto& v = it->second;

        // first entry with time > timestamp …
        auto pos = upper_bound(v.begin(), v.end(), timestamp,
                               [](int t, const pair<int, string>& e) { return t < e.first; });
        // … then step back one to get the largest time ≤ timestamp
        if (pos == v.begin()) return "";          // every write is in the future
        return prev(pos)->second;
    }

private:
    // key → time-ordered history. unordered_map for O(1) key lookup; a std::map
    // would also work if you needed ordered key iteration.
    unordered_map<string, vector<pair<int, string>>> store_;
};
```

**Dry run:** `set("foo","bar",1) get("foo",1) get("foo",3) set("foo","bar2",4)
get("foo",4) get("foo",5) get("foo",0) get("baz",1)`.

| call | history for "foo" | upper_bound target | result |
|---|---|---|---|
| set("foo","bar",1) | [(1,"bar")] | — | — |
| get("foo",1) | | first t > 1 → end() | prev → (1,"bar") → **"bar"** |
| get("foo",3) | | first t > 3 → end() | prev → **"bar"** |
| set("foo","bar2",4) | [(1,"bar"),(4,"bar2")] | — | — |
| get("foo",4) | | first t > 4 → end() | prev → **"bar2"** |
| get("foo",5) | | end() | prev → **"bar2"** |
| get("foo",0) | | first t > 0 → **begin()** | pos == begin() → **""** |
| get("baz",1) | key absent | — | **""** |

✔ The `get("foo",0)` row is the one that proves the `begin()` guard is needed.

**Unlocks:**
- **1146 Snapshot Array** — the same per-slot history, but the "timestamp" is a global
  snapshot counter you bump yourself. `set(index, val)` appends `(snapId, val)` to
  slot `index` (or overwrites the last entry if it is from the *current* snapshot —
  don't grow the history for repeated writes in one snapshot); `get(index, snap)` is
  today's `upper_bound` + `prev`. Space is O(number of writes), **not**
  O(snapshots × length) — that is the point of the problem. Edge case it adds: a slot
  never written → return its initial 0.
- **2034 Stock Price Fluctuation** — same "history" idea with *corrections*: timestamps
  can be **updated**, so you need `map<timestamp, price>` (for latest/current) plus a
  `multiset<price>` or a `map<price,count>` to answer max/min in O(log n). On an update
  you must remove the *old* price from the multiset before inserting the new one — the
  entire problem is that one bookkeeping step.
- **362 Design Hit Counter** — sliding 300-second window. Two designs to contrast:
  (a) a queue of timestamps, pop everything older than `t - 300` (O(1) amortized, but
  memory grows with hit volume); (b) a **fixed 300-slot circular buffer** of
  `(timestamp, count)` pairs where slot `t % 300` is reset if its stored timestamp is
  stale — O(1) time and O(1) space regardless of volume. Naming the circular-buffer
  version is the senior answer; also mention the follow-up "hits arrive out of order"
  and "granularity is per-millisecond" (bucket coarsely, or use a BIT over time).
- **715 Range Module** (brief, cousin of the interval store) — `addRange`,
  `queryRange`, `removeRange` over an ordered interval set: keep `map<int,int>` of
  `start → end` with **no overlapping and no touching intervals** as the invariant. Add
  = find the first interval with `start <= newStart` (`upper_bound` then `prev`), merge
  forward while intervals touch or overlap, erase the absorbed ones. Query = find the
  containing interval and check it covers the whole range. Remove = split at the
  boundaries. The invariant ("intervals are disjoint and non-adjacent") is what makes
  every operation a couple of `map` lookups — state it before coding, exactly like the
  LRU invariant.

---

## LC 642 — Design Search Autocomplete System

**Recognize (target <2 min):**
"Return the **top 3** historical sentences matching the typed prefix, ranked by hot
degree then lexicographically" → **trie with the top-k answer cached at every node**.
Cue: prefix queries ⇒ trie; "top k" ⇒ don't search the subtree at query time,
*maintain* the answer during insertion. Query then costs O(prefix length), not O(subtree
size).

**Contract (state first):**
```
AutocompleteSystem(vector<string>& sentences, vector<int>& times)  // seed history
vector<string> input(char c)
    // c != '#': append to the current query, return up to 3 hottest matches,
    //           ranked by count DESC then string ASC
    // c == '#': the sentence is finished → record it (count += 1), reset the
    //           current query, return {}
Target: input() O(1) amortized per char for the query path (O(prefix) worst case);
        recording a sentence O(len · k log k).
```
**Clarifying questions:** what characters appear? (lowercase letters and spaces, plus
`'#'` as the terminator.) Are ties broken lexicographically? (Yes — ASCII order, and
`' '` < `'a'`, which matters.) Does a *new* sentence (never seen) become searchable?
(Yes, with count 1.)

**Plan (say aloud before coding):**
- Trie node: `unordered_map<char, Node*> next` (the alphabet includes space, so an
  array of 27 also works — mention the trade-off) plus
  `vector<pair<int,string>> hot`, the **top 3** `(count, sentence)` pairs among all
  sentences passing through this node, sorted by the ranking rule.
- Insert a sentence with count `t`: walk the characters creating nodes, and at **every
  node on the path** call `updateHot(node.hot, sentence, t)` — offer the sentence,
  re-sort, truncate to 3.
- `input(c)`:
  - `'#'` → `++freq[buffer]`, re-insert `buffer` into the trie with its new count,
    clear the buffer, reset the cursor to root, return `{}`.
  - otherwise → append to buffer, advance the cursor (or set it to `nullptr` if the
    prefix has no node — **stay null until the next `'#'`** so subsequent chars are
    also empty results), return the cursor's `hot` sentences.
- Why truncating to 3 is safe: whenever a sentence's count changes we **re-offer** it
  at every node on its path, so a previously-evicted sentence gets another chance the
  moment it becomes competitive. That is the invariant that makes a size-3 cache
  correct — say it, because "why is it OK to throw away the 4th?" is the question you
  will be asked.
- Complexity: query O(1) per typed char (one map hop + copying ≤ 3 strings);
  recording O(len · 3 log 3) ≈ O(len).

**Edge cases to state:**
- A prefix that matches nothing → `{}`, and every subsequent character must also
  return `{}` until `'#'` (cursor stays `nullptr`). Forgetting to *stay* null makes it
  resurrect a match — the classic bug.
- Fewer than 3 matches → return however many exist.
- A brand-new sentence typed for the first time → recorded with count 1 and searchable
  afterwards.
- Ties in count → lexicographic ascending, in ASCII order, where **space (0x20) sorts
  before every letter**. So among equal counts, `"i love leetcode"` beats `"ironman"`
  (compare `"i "` vs `"ir"` → `' ' < 'r'`). Verify a tie by hand in the interview; it
  is the detail LC tests.
- Repeated `'#'` with an empty buffer → recording the empty string; guard it or state
  the assumption.
- Memory: nodes are never freed here (fine for an interview); mention a destructor or
  `unique_ptr` for production.

**C++ reference:**

```cpp
class AutocompleteSystem {
public:
    AutocompleteSystem(vector<string>& sentences, vector<int>& times) {
        root_ = new Node();
        for (size_t i = 0; i < sentences.size(); ++i) {
            freq_[sentences[i]] = times[i];
            insert(sentences[i], times[i]);
        }
        cur_ = root_;
    }

    vector<string> input(char c) {
        if (c == '#') {                       // sentence finished → record it
            if (!buffer_.empty()) {
                const int t = ++freq_[buffer_];
                insert(buffer_, t);           // re-offer it at every node on its path
            }
            buffer_.clear();
            cur_ = root_;
            return {};
        }

        buffer_.push_back(c);
        if (cur_) {                           // once null, STAY null until '#'
            auto it = cur_->next.find(c);
            cur_ = (it == cur_->next.end() ? nullptr : it->second);
        }
        if (!cur_) return {};

        vector<string> res;
        res.reserve(cur_->hot.size());
        for (const auto& p : cur_->hot) res.push_back(p.second);   // already ranked
        return res;
    }

private:
    static constexpr int K = 3;

    struct Node {
        unordered_map<char, Node*> next;
        vector<pair<int, string>> hot;        // top-K (count, sentence), best first
    };

    Node* root_ = nullptr;
    Node* cur_  = nullptr;
    string buffer_;
    unordered_map<string, int> freq_;         // sentence → current hot degree

    void insert(const string& s, int t) {
        Node* p = root_;
        for (char ch : s) {
            auto it = p->next.find(ch);
            if (it == p->next.end()) it = p->next.emplace(ch, new Node()).first;
            p = it->second;
            offer(p->hot, s, t);              // maintain the answer AT insert time
        }
    }

    // Offer (t, s) to a node's top-K list: update in place if present, else append,
    // then rank by count DESC / string ASC and truncate. Safe to truncate because a
    // sentence is re-offered on every count change.
    static void offer(vector<pair<int, string>>& hot, const string& s, int t) {
        bool found = false;
        for (auto& e : hot)
            if (e.second == s) { e.first = t; found = true; break; }
        if (!found) hot.emplace_back(t, s);

        sort(hot.begin(), hot.end(),
             [](const pair<int, string>& a, const pair<int, string>& b) {
                 return a.first != b.first ? a.first > b.first      // hotter first
                                           : a.second < b.second;   // then lexicographic
             });
        if ((int)hot.size() > K) hot.resize(K);
    }
};
```

**Dry run:** history `["i love you", 5], ["island", 3], ["ironman", 2], ["i love
leetcode", 2]`, then input `i`, `space`, `a`, `#`.

- After construction, node `"i"` has offered to it: `(5,"i love you")`,
  `(3,"island")`, `(2,"ironman")`, `(2,"i love leetcode")`. Ranked → `(5,"i love
  you"), (3,"island"), (2,"i love leetcode")` (the two count-2 entries tie, and
  `"i love leetcode" < "ironman"` lexicographically) → truncated to 3, dropping
  `"ironman"`.
- `input('i')` → cursor to node `"i"` → **`["i love you","island","i love leetcode"]`** ✔
- `input(' ')` → node `"i "` → only the two `"i love …"` sentences pass through →
  **`["i love you","i love leetcode"]`** ✔ (fewer than 3 is fine)
- `input('a')` → node `"i a"` does not exist → cursor `nullptr` → **`[]`** ✔
- `input('#')` → buffer `"i a"` → `freq["i a"] = 1`, inserted; buffer cleared, cursor
  back to root → **`[]`** ✔. Now typing `i`,`space`,`a` again would return
  `["i a"]` — which is the assertion that proves recording works.

**Unlocks:**
- **208 Implement Trie (Prefix Tree)** — the base class: `insert`, `search`,
  `startsWith`, with `children[26]` and an `isEnd` flag. Write it from memory in 5
  minutes; today's problem is this plus a per-node cache. Edge case: `search("")` and
  the difference between `search` (needs `isEnd`) and `startsWith` (does not).
- **588 Design In-Memory File System** (brief) — a trie whose edges are **path
  components** instead of characters. Node = `{ map<string, Node*> children; string
  content; }`; `ls` returns sorted keys (a `std::map` gives the sort for free — that is
  why you pick `map` over `unordered_map` here), `mkdir` creates the whole chain,
  `addContentToFile` appends. Edge cases it adds: `ls` on a *file* returns just the file
  name, and the root path `"/"` splits into an empty first component.
- **355 Design Twitter** (brief) — `postTweet`, `follow`, `unfollow`,
  `getNewsFeed` (10 most recent from self + followees). Store per-user tweet lists with
  a global increasing tweet id, then **k-way merge with a heap** over the followees'
  tail iterators, popping 10. Same "maintain the structure so the query is cheap"
  instinct as 642, and the trade-off to name out loud is **fan-out on read** (merge at
  query time, as above) **vs fan-out on write** (push each tweet into every follower's
  materialized feed — better reads, worse writes, and it breaks down for celebrity
  accounts). Edge cases: a user following themselves, unfollowing someone you never
  followed.

---

## 60-second recap

> ```
> ┌──────────────────────────────────────────────────────────────────────────┐
> │ DAY 23 RECAP — Design                                                   │
> ├──────────────────────────────────────────────────────────────────────────┤
> │ THE HABIT (do this before ANY member variable):                          │
> │   1 restate the API + failure returns   2 state the per-op complexity    │
> │   3 name the invariants                 4 DERIVE the structures from 2+3 │
> │   …then code. Trade-offs (threading, TTL, persistence) last.             │
> │                                                                          │
> │ 146 LRU — list<pair<k,v>> + map<k, iterator>. front = MRU, back = victim.│
> │     splice() = O(1) relink AND keeps the iterator valid ⇒ map untouched. │
> │     Node stores the KEY (eviction must clean the map). put-existing IS a │
> │     use and must NOT evict. Read order_.back().first BEFORE pop_back.    │
> │                                                                          │
> │ 460 LFU — table{value,freq,it} + buckets[freq] = LRU list + minFreq.     │
> │     touch: erase from f; if bucket empty && f==minFreq → ++minFreq;      │
> │     push_front to f+1. New key ⇒ freq 1 AND minFreq = 1 (the classic     │
> │     bug). Evict buckets[minFreq].back() (LFU, then LRU tie-break).       │
> │                                                                          │
> │ 380 — vector (dense) + map value→index; remove = copy tail into the hole,│
> │     fix that value's index, pop_back, erase key AFTER. Self-case is a    │
> │     harmless no-op. getRandom = data[rand % size].                       │
> │                                                                          │
> │ 981 — key → vector<(time,value)>; ASK if timestamps are increasing       │
> │     (yes ⇒ push_back O(1); no ⇒ map/insert-sorted). get = upper_bound    │
> │     then prev; pos == begin() ⇒ "". 1146/2034/362 are the same history   │
> │     idea (+ correction bookkeeping / a 300-slot circular buffer).        │
> │                                                                          │
> │ 642 — trie + top-K CACHED PER NODE (maintain on insert, don't search on  │
> │     query). Rank: count DESC, string ASC. Truncating to 3 is safe        │
> │     because every count change re-offers the sentence on its whole path. │
> │     A dead prefix ⇒ cursor stays nullptr until '#'.                      │
> └──────────────────────────────────────────────────────────────────────────┘
> ```
