# Day 23 (Thu Sep 3) — Design — 5 problems

Concepts: `concepts/hash-design-master-framework/08-design-core-toolkit.md`,
your LRU and trie code in `practice/gl4-prep/revise-codes/`

Today's five problems are LC 146, LC 460, LC 380, LC 981 and LC 642.

## The design opening — four lines, before any member variable

1. Restate every method, its arguments, and what it returns when the key is absent.
2. State the target complexity for each operation.
3. Name the invariants the structure keeps between calls.
4. Derive the data structures from lines 2 and 3.

Every problem below starts with that block, written out as **API contract and target
complexity**.

## Toolkit for today

| Requirement | Structure |
|---|---|
| Lookup by key in O(1) | `dict` |
| Move to front, or evict the oldest, in O(1) | `collections.OrderedDict` (`move_to_end`, `popitem(last=False)`) |
| Uniform random element in O(1) | dense `list` plus an index `dict`, delete by swap-then-pop |
| Read the value that was live at a given time | one sorted `list` per key plus `bisect_right` |
| Prefix queries | trie, with the answer stored at every node |
| Frequency tiers | one list per use count, plus a minimum-count pointer |

---

## Q1. Thumbnail cache that forgets the least recently viewed · LC 146 — LRU Cache

### 45-min SIM — do this one as a full timed interview

**The problem (as an interviewer would say it)**
A photo site keeps rendered thumbnails in memory. Memory holds only a fixed number of
thumbnails. When a request arrives for a thumbnail that is in memory, serve it. When
memory is full and a new thumbnail arrives, throw out the one nobody has looked at for
the longest time. Build that cache with reads and writes keyed by an integer id.

**Input / Output**
- Input: a capacity, then a stream of `get(key)` and `put(key, value)` calls
- Output: `get` returns the stored value, or -1 when the key is absent
- Constraints: 1 <= capacity <= 3000, keys up to 10^4, values up to 10^5, up to 2·10^5 calls

**API contract and target complexity (say this before writing any code)**
```
LRUCache(capacity: int)       # capacity >= 1
get(key: int) -> int          # the value, or -1 if absent. A hit counts as a use.
put(key: int, value: int)     # insert or overwrite. An overwrite also counts as a use.
                              # When full, evict the least recently used key first.

Target: get O(1), put O(1). Space O(capacity).
Invariant: the end of the OrderedDict is the most recent, the front is the next victim.
```
Three questions worth asking:
- Does a missed `get` count as a use? No, there is nothing to touch.
- Does a `put` on an existing key count as a use? Yes, and missing that is the classic bug.
- Can capacity be 0?

**Example**
```
Input:  capacity = 2
        put(1,1) put(2,2) get(1) put(3,3) get(2) put(4,4) get(1) get(3) get(4)
Output: 1, -1, -1, 3, 4
Why:    get(1) refreshed key 1, so put(3,3) evicted key 2 instead.
```

**How to recognise it (under 2 minutes)**
- "O(1) get and put" -> a hash map is forced, because nothing else looks up a key that fast.
- "least recently used" -> you also need O(1) reordering, which a hash map cannot do.
- Two requirements, two containers -> hash map plus doubly linked list.
- "evict" -> the list node must carry the key, so eviction can clean the map.

**The idea in plain words**
Keep the entries in a doubly linked list ordered by how recently they were used. The
front is the newest, the back is the oldest. Keep a hash map from key to the list node
holding that key. A lookup goes through the map, so it is O(1). A reorder is a relink of
one node, so it is also O(1).

*Key insight:* `OrderedDict.move_to_end` moves a key to the most-recent end in O(1) **and** leaves the
rest of the mapping intact. The dict therefore never needs updating on a hit.

**Approach step by step**
1. Store `key -> value` in an `OrderedDict`, most recent last (it keeps the hash map and the linked list together).
2. `get`: miss returns -1. On a hit, splice the node to the front and return its value.
3. `put` on an existing key: overwrite the value, splice to the front, return.
4. `put` on a new key at capacity: read the back node's key, pop the back, erase that key.
5. `put` on a new key: insert it, which lands at the most-recent end.

**Complexity**
- Time: O(1) per call because every step is one map operation plus one list relink.
- Space: O(capacity) because the list and the map hold one record per live key.

**Edge cases to say out loud**
- Capacity 0 -> every `put` is a no-op and every `get` returns -1.
- `put` on an existing key -> size must not grow, and no eviction may happen.
- Capacity 1 -> every `put` of a new key evicts the previous entry.
- `get` on an empty cache -> -1.
- Eviction order -> `popitem(last=False)` removes the least recent key; with a hand-built linked list, read the victim's key before unlinking the node.
- The victim can never be the key being inserted, because the existing-key branch returns first.

**Python solution**
```python
from collections import OrderedDict


class LRUCache:
    def __init__(self, capacity: int):
        self.capacity = capacity
        # key -> value; last = most recent, first = victim.
        # OrderedDict keeps a hash map plus a doubly linked list internally.
        self.usage_order: OrderedDict[int, int] = OrderedDict()

    def get(self, key: int) -> int:
        if key not in self.usage_order:
            return -1                                 # a miss is not a use
        self._mark_as_most_recent(key)
        return self.usage_order[key]

    def put(self, key: int, value: int) -> None:
        if self.capacity == 0:
            return

        if key in self.usage_order:                   # an overwrite IS a use
            self.usage_order[key] = value
            self._mark_as_most_recent(key)
            return                                    # size unchanged, so no eviction

        if len(self.usage_order) == self.capacity:
            self._evict_least_recent()

        self.usage_order[key] = value                 # new keys land at the most-recent end

    def _mark_as_most_recent(self, key: int) -> None:
        # move_to_end relinks in O(1), so the mapping is untouched
        self.usage_order.move_to_end(key)

    def _evict_least_recent(self) -> None:
        # popitem(last=False) removes the first (least recent) entry in O(1)
        self.usage_order.popitem(last=False)
```

**State-wise dry run**
Input: `capacity = 2`, then the nine calls from the example.

| Call | usageOrder (front -> back) | keys in map | Returned | What happened |
|---|---|---|---|---|
| put(1,1) | (1,1) | {1} | - | Cache was empty, entry goes to the front |
| put(2,2) | (2,2) (1,1) | {1,2} | - | New key, cache is now full |
| get(1) | (1,1) (2,2) | {1,2} | **1** | Hit, key 1 moved to the front |
| put(3,3) | (3,3) (1,1) | {1,3} | - | Full, so the back entry (2,2) was evicted |
| get(2) | (3,3) (1,1) | {1,3} | **-1** | Key 2 was the eviction victim |
| put(4,4) | (4,4) (3,3) | {3,4} | - | Full, so the back entry (1,1) was evicted |
| get(1) | (4,4) (3,3) | {3,4} | **-1** | Key 1 is gone now |
| get(3) | (3,3) (4,4) | {3,4} | **3** | Hit, key 3 moved to the front |
| get(4) | (4,4) (3,3) | {3,4} | **4** | Hit, key 4 moved to the front |

Answer: **1, -1, -1, 3, 4**. Row 3 is the proof: the `get(1)` pushed key 1 to the front,
so the next eviction took key 2 instead.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 460 — LFU Cache**: the victim is picked by use count first, so every count needs its own recency list.
- **LC 432 — All O`one Data Structure**: same map plus list pairing, but the list is ordered by count and you answer max and min instead of evicting.

---

## Q2. Cache that keeps the popular objects · LC 460 — LFU Cache

**The problem (as an interviewer would say it)**
A content delivery node caches objects. Popularity matters more than recency here: an
object requested fifty times should outlive one requested once. Memory holds a fixed
number of objects. When it is full, drop the object with the fewest requests. If several
objects tie on request count, drop the one whose last request is oldest.

**Input / Output**
- Input: a capacity, then a stream of `get(key)` and `put(key, value)` calls
- Output: `get` returns the stored value, or -1 when the key is absent
- Constraints: 0 <= capacity <= 10^4, keys up to 10^5, values up to 10^9, up to 2·10^5 calls

**API contract and target complexity (say this before writing any code)**
```
LFUCache(capacity: int)       # capacity may be 0
get(key: int) -> int          # the value, or -1. A hit increments the use count.
put(key: int, value: int)     # insert or overwrite. An overwrite also increments.
                              # When full, evict the smallest use count, oldest first.

Target: get O(1), put O(1). Space O(capacity).
Invariant: while the cache is non-empty, bucket[minimum_use_count] is non-empty.
```

**Example**
```
Input:  capacity = 2
        put(1,1) put(2,2) get(1) put(3,3) get(2) get(3) put(4,4) get(1) get(3) get(4)
Output: 1, -1, 3, -1, 3, 4
Why:    put(3,3) evicted key 2, because key 1 had already been used twice.
```

**How to recognise it (under 2 minutes)**
- "least frequently used" -> group the keys by use count.
- "ties broken by least recently used" -> each group must itself be a recency list.
- "O(1) eviction" -> you cannot scan for the smallest count, so store it in an integer.
- Compare with LC 146: that has one list, this has one list per count.

**The idea in plain words**
Give every use count its own list of keys, newest at the front. A table maps each key to
its value, its count, and its position inside its list. One integer remembers the
smallest non-empty count. Eviction takes the back of that bucket, which is the least used
and, within the tie, the oldest.

*Key insight:* a promotion moves a key from count `f` to count `f + 1`. So when bucket
`f` empties and `f` was the minimum, the new minimum is exactly `f + 1`. No search is
needed.

**Approach step by step**
1. Keep `table: key -> {value, useCount, position}` and `bucket: useCount -> list of keys`.
2. `recordUse`: erase the key from `bucket[useCount]`, push it to the front of `bucket[useCount + 1]`.
3. Inside `recordUse`: if the old bucket emptied and held the minimum, raise the minimum by one.
4. `put` on a new key when full: pop the back of `bucket[minimumUseCount]` and erase that key.
5. `put` on a new key: insert at count 1 and set the minimum to 1.

**Complexity**
- Time: O(1) per call because every step is a hash lookup plus a list splice.
- Space: O(capacity) because the table and the buckets hold one record per live key.

**Edge cases to say out loud**
- Capacity 0 -> `put` is a no-op and `get` returns -1. LeetCode tests this.
- A new key always sets the minimum back to 1, and forgetting that line is the classic bug.
- `put` on an existing key at capacity -> no eviction.
- Two keys at the same count -> the order inside the bucket decides, so a set will not do.
- Raise the minimum only when the emptied bucket was the minimum.
- Use counts grow without bound, which is fine at these limits.

**Python solution**
```python
from collections import OrderedDict


class LFUCache:
    def __init__(self, capacity: int):
        self.capacity = capacity
        self.minimum_use_count = 0
        self.table: dict[int, list[int]] = {}                  # key -> [value, use_count]
        # use count -> keys in recency order (first = oldest, last = most recent)
        self.bucket: dict[int, OrderedDict[int, None]] = {}

    def get(self, key: int) -> int:
        if key not in self.table:
            return -1
        self._record_use(key)                   # a hit is a use
        return self.table[key][0]

    def put(self, key: int, value: int) -> None:
        if self.capacity == 0:
            return

        if key in self.table:                   # an overwrite is a use, and never evicts
            self.table[key][0] = value
            self._record_use(key)
            return

        if len(self.table) == self.capacity:
            self._evict_least_frequent()
        self._insert_fresh(key, value)

    def _insert_fresh(self, key: int, value: int) -> None:
        self.bucket.setdefault(1, OrderedDict())[key] = None
        self.table[key] = [value, 1]
        self.minimum_use_count = 1              # a brand-new key is the new minimum

    def _evict_least_frequent(self) -> None:
        victims = self.bucket[self.minimum_use_count]
        victim_key, _ = victims.popitem(last=False)   # first = oldest inside this count
        if not victims:
            del self.bucket[self.minimum_use_count]
        del self.table[victim_key]

    def _record_use(self, key: int) -> None:
        old_count = self.table[key][1]

        del self.bucket[old_count][key]
        if not self.bucket[old_count]:
            del self.bucket[old_count]
            if self.minimum_use_count == old_count:
                self.minimum_use_count += 1     # the key moved to +1

        self.bucket.setdefault(old_count + 1, OrderedDict())[key] = None
        self.table[key][1] = old_count + 1
```

**State-wise dry run**
Input: `capacity = 2`, then the ten calls from the example.

| Call | buckets (count -> keys, front first) | minimumUseCount | table (key: count) | Returned | What happened |
|---|---|---|---|---|---|
| put(1,1) | 1 -> [1] | 1 | 1:c1 | - | New key enters at count 1 |
| put(2,2) | 1 -> [2,1] | 1 | 1:c1, 2:c1 | - | New key, front of bucket 1 |
| get(1) | 1 -> [2], 2 -> [1] | 1 | 1:c2, 2:c1 | **1** | Hit, key 1 promoted to count 2 |
| put(3,3) | 2 -> [1], 1 -> [3] | 1 | 1:c2, 3:c1 | - | Full, evicted key 2 at count 1 |
| get(2) | unchanged | 1 | 1:c2, 3:c1 | **-1** | Key 2 was the eviction victim |
| get(3) | 2 -> [3,1] | 2 | 1:c2, 3:c2 | **3** | Bucket 1 emptied, minimum rose to 2 |
| put(4,4) | 2 -> [3], 1 -> [4] | 1 | 3:c2, 4:c1 | - | Both keys at count 2, evicted the older key 1 |
| get(1) | unchanged | 1 | 3:c2, 4:c1 | **-1** | Key 1 lost the tie-break |
| get(3) | 3 -> [3], 1 -> [4] | 1 | 3:c3, 4:c1 | **3** | Key 3 promoted to count 3 |
| get(4) | 3 -> [3], 2 -> [4] | 2 | 3:c3, 4:c2 | **4** | Bucket 1 emptied, minimum rose to 2 |

Answer: **1, -1, 3, -1, 3, 4**. Two rows carry the whole design. Row 4 shows count
beating recency. Row 7 shows recency breaking a tie inside one count.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 146 — LRU Cache** (above): drop the count tiers and keep one recency list.
- **LC 895 — Maximum Frequency Stack**: same one-list-per-count layout, but you always pop the highest count, so no minimum pointer is needed.

---

## Q3. Pick a random active experiment user · LC 380 — Insert Delete GetRandom O(1)

**The problem (as an interviewer would say it)**
An experiment platform holds the set of user ids currently enrolled. Users join and drop
out all day. A sampling job asks for one enrolled user, chosen uniformly at random.
Adding, removing, and sampling must all be constant time. Enrolment order does not
matter.

**Input / Output**
- Input: a stream of `insert(value)`, `remove(value)` and `getRandom()` calls
- Output: `insert` and `remove` return a bool, `getRandom` returns one stored value
- Constraints: values fit in `int`, up to 2·10^5 calls, `getRandom` is called only when non-empty

**API contract and target complexity (say this before writing any code)**
```
insert(value: int) -> bool   # True when the value was NOT already present
remove(value: int) -> bool   # True when the value WAS present
getRandom() -> int           # uniform over the current values

Target: O(1) average for all three. Space O(n).
Invariant: values is dense, with no holes, so a random index is a random element.
```
One question decides the design: must the iteration order be stable? It need not be, and
that freedom is what pays for O(1) removal.

**Example**
```
Input:  insert(1) remove(2) insert(2) getRandom() remove(1) insert(2) getRandom()
Output: true, false, true, 1 or 2, true, false, 2
Why:    after remove(1) only the value 2 remains, so getRandom must return 2.
```

**How to recognise it (under 2 minutes)**
- "uniform random element" -> you need dense contiguous storage to index into.
- "O(1) remove" -> a list's middle delete is O(n), so order must be sacrificed.
- "O(1) lookup" -> a map from value to its index.
- The combination is the swap-then-pop trick, and nothing else meets all three bounds.

**The idea in plain words**
Keep the values in a list with no gaps. Keep a dict from each value to its index in that
list. Sampling is one random index. To remove a value, copy the last value into the hole
it leaves, fix that value's index in the dict, then pop the tail. The list stays dense,
so sampling stays uniform.

**Approach step by step**
1. `insert`: if the map already has the value, return false.
2. `insert`: record `value -> len(values)`, push the value, return `True`.
3. `remove`: if the map lacks the value, return false.
4. `remove`: copy `values.back()` into the hole, update that value's index, pop the tail.
5. `remove`: erase the removed value from the map last, then return true.
6. `getRandom`: draw a uniform index in `[0, size - 1]` and return that slot.

**Complexity**
- Time: O(1) average for all three, because each is a hash operation plus a list write.
- Space: O(n) because the list and the dict each hold one record per value.

**Edge cases to say out loud**
- Inserting a value already present -> return false and change nothing.
- Removing an absent value -> return false.
- Removing the last element of the list -> the copy is a self-assignment and is harmless.
- Removing down to empty, then `getRandom` -> excluded by the contract, so state the precondition.
- The index fix-up writes to a key that already exists, so the dict does not resize or change shape.
- Erase from the map only after the index fix-up, or you lose the entry you still need.

**Python solution**
```python
import random


class RandomizedSet:
    def __init__(self):
        self.values: list[int] = []                 # dense storage, order not preserved
        self.index_of_value: dict[int, int] = {}    # value -> its index in values

    def insert(self, value: int) -> bool:
        if value in self.index_of_value:
            return False
        self.index_of_value[value] = len(self.values)   # the new value goes at the tail
        self.values.append(value)
        return True

    def remove(self, value: int) -> bool:
        if value not in self.index_of_value:
            return False

        hole_index = self.index_of_value[value]
        tail_value = self.values[-1]

        self.values[hole_index] = tail_value        # move the tail into the hole
        self.index_of_value[tail_value] = hole_index   # fix the moved value's index
        self.values.pop()
        del self.index_of_value[value]              # delete AFTER the index fix-up
        return True

    def getRandom(self) -> int:
        return random.choice(self.values)           # dense list, so uniform by index
```

**State-wise dry run**
Input: the seven calls from the example.

| Call | values | indexOfValue | Returned | What happened |
|---|---|---|---|---|
| insert(1) | [1] | {1:0} | **true** | New value appended at index 0 |
| remove(2) | [1] | {1:0} | **false** | Value 2 is not in the map |
| insert(2) | [1,2] | {1:0, 2:1} | **true** | New value appended at index 1 |
| getRandom() | [1,2] | {1:0, 2:1} | **1 or 2** | Two dense slots, so 50 percent each |
| remove(1) | [2] | {2:0} | **true** | Tail value 2 moved into slot 0, tail popped |
| insert(2) | [2] | {2:0} | **false** | Value 2 is already present |
| getRandom() | [2] | {2:0} | **2** | Only one slot remains |

Answer: **true, false, true, 1 or 2, true, false, 2**. Row 5 is the swap-then-pop step,
and the map still points at the right slot afterwards.

Second dry run, the self-swap case: `insert(5)` then `remove(5)`.

| Call | values | indexOfValue | Returned | What happened |
|---|---|---|---|---|
| insert(5) | [5] | {5:0} | **true** | Single element at index 0 |
| remove(5) | [] | {} | **true** | The tail is the value itself, so the copy does nothing |

Answer: **true, true**, and the structure ends empty with no stale map entry.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 381 — Insert Delete GetRandom O(1) - Duplicates allowed**: the map value becomes a set of every index holding that value, and the moved element's index set must be repaired.
- **LC 710 — Random Pick with Blacklist**: same dense-index idea, with blocked indices remapped into the tail of the range.

---

## Q4. Read the config value that was live at a time · LC 981 — Time Based Key-Value Store

**The problem (as an interviewer would say it)**
A configuration service stores settings. Every write carries a timestamp, and writes for
one setting arrive in increasing time order. A reader asks what a setting was at some
earlier moment, for example while replaying an incident. Return the value from the newest
write at or before that moment. Return an empty string when no such write exists.

**Input / Output**
- Input: a stream of `set(key, value, timestamp)` and `get(key, timestamp)` calls
- Output: `get` returns the matching value, or `""`
- Constraints: keys and values up to 100 characters, timestamps up to 10^7, up to 2·10^5 calls

**API contract and target complexity (say this before writing any code)**
```
void   set(string key, string value, int timestamp)  // timestamps increase per key
string get(string key, int timestamp)                // newest write at or before it,
                                                     // else ""

Target: set O(1) amortised, get O(log w) for w writes on that key. Space O(total writes).
Invariant: each key's version list is sorted by timestamp, because writes only append.
```
One question forks the whole design: are timestamps increasing per key? If yes, a list
plus `append` works. If no, use a `SortedDict` per key, or `bisect.insort` into sorted position.

**Example**
```
Input:  set("foo","bar",1) get("foo",1) get("foo",3)
        set("foo","bar2",4) get("foo",4) get("foo",5)
Output: "bar", "bar", "bar2", "bar2"
Why:    at time 3 the newest write is still the one made at time 1.
```

**How to recognise it (under 2 minutes)**
- "value at the largest timestamp at or before t" -> a predecessor search, so binary search.
- "writes arrive in increasing order" -> the array is already sorted, so no tree is needed.
- "per key" -> a hash map of key to that key's history.
- `bisect_right` then step back one gives the predecessor, and it handles an exact hit correctly.

**The idea in plain words**
Store one list of versions per key, each version a timestamp and a value. Writes append,
so the list is sorted with no extra work. A read finds the first version strictly later
than the query, then steps back one. If that first version is the very beginning, every
write is in the future and the answer is empty.

*Key insight:* `bisect_right` minus one is correct on an exact match, while
`bisect_left` would step back one version too far.

**Approach step by step**
1. Keep `history: key -> (sorted timestamps list, parallel values list)`.
2. `set`: append the version to that key's lists.
3. `get`: if the key is unknown, return `""`.
4. `get`: run `bisect_right` on the timestamps list with the query timestamp.
5. `get`: if the result is the first version, return `""`, otherwise return the previous version's value.

**Complexity**
- Time: `set` is O(1) amortised, `get` is O(log w) because it binary searches one key's history.
- Space: O(total writes) because every `set` stores one version.

**Edge cases to say out loud**
- Key never written -> `""`.
- Query earlier than every write for that key -> `""`, which is the begin branch.
- Query exactly equal to a write timestamp -> that write's value.
- Query later than every write -> the newest value.
- An empty string is a legal value, so it is indistinguishable from not found. In real code return an `optional`.
- Repeated timestamps for one key are excluded, and last write wins if they were allowed.

**Python solution**
```python
from bisect import bisect_right
from collections import defaultdict


class TimeMap:
    def __init__(self):
        # key -> (timestamps in time order, values in the same order)
        self.history: dict[str, tuple[list[int], list[str]]] = defaultdict(lambda: ([], []))

    def set(self, key: str, value: str, timestamp: int) -> None:
        # timestamps arrive increasing per key, so appending keeps the list sorted
        timestamps, values = self.history[key]
        timestamps.append(timestamp)
        values.append(value)

    def get(self, key: str, timestamp: int) -> str:
        if key not in self.history:
            return ""

        timestamps, values = self.history[key]
        first_later = bisect_right(timestamps, timestamp)   # first version strictly after the query
        if first_later == 0:
            return ""                                       # every write is in the future
        return values[first_later - 1]
```

**State-wise dry run**
Input: the six calls from the example, plus `get("foo",0)` and `get("baz",1)`.

| Call | history for "foo" | first version after the query | Returned | What happened |
|---|---|---|---|---|
| set("foo","bar",1) | [(1,"bar")] | - | - | First version appended |
| get("foo",1) | [(1,"bar")] | end | **"bar"** | Step back one lands on the exact write |
| get("foo",3) | [(1,"bar")] | end | **"bar"** | Nothing newer exists, so time 1 is still live |
| set("foo","bar2",4) | [(1,"bar"),(4,"bar2")] | - | - | Second version appended |
| get("foo",4) | same | end | **"bar2"** | Exact hit on the newer write |
| get("foo",5) | same | end | **"bar2"** | The newest write is still live |
| get("foo",0) | same | begin | **""** | The query is before every write |
| get("baz",1) | key absent | - | **""** | No history for this key |

Answer: **"bar", "bar", "bar2", "bar2", "", ""**. The `get("foo",0)` row is why the begin
check exists, and without it you would read before the first version.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1146 — Snapshot Array**: the same per-slot history, but the timestamp is a snapshot counter you bump yourself, so space stays O(writes) not O(snapshots × length).
- **LC 2034 — Stock Price Fluctuation**: timestamps can be corrected, so add a price `SortedList` (multiset) and remove the old price before inserting the new one.
- **LC 362 — Design Hit Counter**: the query is a fixed 300 second window, so a 300 slot circular buffer replaces the growing history.

---

## Q5. Search box that suggests your past queries · LC 642 — Design Search Autocomplete System

**The problem (as an interviewer would say it)**
A search box remembers every query users have typed, with a count of how often. As a user
types, show up to three past queries that start with what they typed so far. Rank by count,
highest first, and break ties alphabetically. A hash character ends the query, which records
it and clears the box.

**Input / Output**
- Input: seed sentences with counts, then a stream of `input(character)` calls
- Output: up to three matching sentences per call, and an empty list after a hash
- Constraints: up to 100 seed sentences, each up to 100 characters, lowercase letters and spaces, up to 5000 calls

**API contract and target complexity (say this before writing any code)**
```
AutocompleteSystem(sentences: list[str], times: list[int])
input(typed: str) -> list[str]
    # typed != '#': extend the query, return up to 3 matches,
    #               ranked by count descending then sentence ascending
    # typed == '#': record the finished query, clear it, return []

Target: one typed character is O(1), recording a sentence is O(length).
Invariant: every trie node stores the best three sentences passing through it.
```
Three questions worth asking:
- Which characters occur? Lowercase letters and spaces.
- Are ties alphabetical? Yes, and a space sorts before every letter.
- Does a brand-new sentence become searchable? Yes, with count 1.

**Example**
```
Input:  history = [("i love you",5), ("island",3), ("ironman",2), ("i love leetcode",2)]
        input('i') input(' ') input('a') input('#')
Output: ["i love you","island","i love leetcode"]
        ["i love you","i love leetcode"]
        []
        []
Why:    "ironman" ties at count 2 and loses, because a space sorts before 'r'.
```

**How to recognise it (under 2 minutes)**
- "starts with what they typed" -> prefix search, so a trie.
- "top three" -> do not search the subtree at query time.
- "counts change as users type" -> maintain the answer on insert instead.
- Query cost then depends on the prefix length only, not on how many sentences match.

**The idea in plain words**
Build a trie over the sentences. At every node on a sentence's path, keep the best three
sentences that pass through that node. A query walks down one node per typed character and
copies that node's list. Recording a sentence walks its path again and re-offers it at every
node.

*Key insight:* keeping only three per node is safe because a count change re-offers the
sentence at every node on its path. A sentence dropped earlier gets another chance as soon
as it is competitive again.

**Approach step by step**
1. Node holds `children` and `topSentences`, at most three ranked entries.
2. Insert a sentence with its count, and offer it at every node along its path.
3. Offer means: update the entry if present, else append, then sort and trim to three.
4. `input` on a letter: append it to the query, step the cursor down, return the node's list.
5. If the step fails, the cursor becomes null and stays null until a hash arrives.
6. `input` on a hash: increment the query's count, re-insert it, clear the query, reset the cursor.

**Complexity**
- Time: one typed character is a map hop plus at most three string copies.
- Space: O(total characters) for the trie, plus three entries per node.

**Edge cases to say out loud**
- A prefix that matches nothing -> `[]`, and every later character also returns `[]` until the hash.
- Fewer than three matches -> return however many exist.
- A first-time sentence -> recorded with count 1 and searchable afterwards.
- Equal counts -> alphabetical order, where a space at 0x20 sorts before every letter.
- A hash with an empty query -> skip the recording instead of storing an empty sentence.
- Nodes are never freed here, which is fine in an interview, and `unique_ptr` fixes it in production.

**Python solution**
```python
from typing import List, Optional


class AutocompleteSystem:
    TOP_K = 3

    class Node:
        def __init__(self):
            self.children: dict[str, "AutocompleteSystem.Node"] = {}
            self.top_sentences: list[tuple[int, str]] = []   # (count, sentence), best first, at most TOP_K

    def __init__(self, sentences: List[str], times: List[int]):
        self.root = AutocompleteSystem.Node()
        self.current_query: list[str] = []
        self.hot_degree: dict[str, int] = {}      # sentence -> current count
        for sentence, count in zip(sentences, times):
            self.hot_degree[sentence] = count
            self._insert_sentence(sentence, count)
        self.cursor: Optional[AutocompleteSystem.Node] = self.root

    def input(self, typed: str) -> List[str]:
        if typed == '#':
            return self._finish_sentence()

        self.current_query.append(typed)
        self.cursor = self._step_down(self.cursor, typed)
        if self.cursor is None:
            return []                             # a dead prefix returns nothing

        return [sentence for _, sentence in self.cursor.top_sentences]   # already in ranked order

    @staticmethod
    def _step_down(from_node: Optional["AutocompleteSystem.Node"], typed: str):
        if from_node is None:
            return None                           # once dead, stay dead until '#'
        return from_node.children.get(typed)

    def _finish_sentence(self) -> List[str]:
        if self.current_query:
            sentence = "".join(self.current_query)
            new_count = self.hot_degree.get(sentence, 0) + 1
            self.hot_degree[sentence] = new_count
            self._insert_sentence(sentence, new_count)   # re-offer along the whole path
        self.current_query = []
        self.cursor = self.root
        return []

    def _insert_sentence(self, sentence: str, count: int) -> None:
        node = self.root
        for letter in sentence:
            if letter not in node.children:
                node.children[letter] = AutocompleteSystem.Node()
            node = node.children[letter]
            self._offer_to_top_k(node.top_sentences, sentence, count)

    # Count descending, then sentence ascending.
    @staticmethod
    def _rank_key(entry: tuple[int, str]):
        return (-entry[0], entry[1])

    @classmethod
    def _sort_and_trim(cls, top_sentences: list[tuple[int, str]]) -> None:
        top_sentences.sort(key=cls._rank_key)
        del top_sentences[cls.TOP_K:]

    @classmethod
    def _offer_to_top_k(cls, top_sentences: list[tuple[int, str]], sentence: str, count: int) -> None:
        for i, (_, listed) in enumerate(top_sentences):
            if listed == sentence:                 # already listed, refresh the count
                top_sentences[i] = (count, sentence)
                cls._sort_and_trim(top_sentences)
                return
        top_sentences.append((count, sentence))
        cls._sort_and_trim(top_sentences)
```

**State-wise dry run**
Input: the four calls from the example, over the seeded history.

| Call | cursor node | that node's top three | Returned | What happened |
|---|---|---|---|---|
| input('i') | `"i"` | (5,"i love you"), (3,"island"), (2,"i love leetcode") | **["i love you","island","i love leetcode"]** | Four sentences start with i, so one is trimmed |
| input(' ') | `"i "` | (5,"i love you"), (2,"i love leetcode") | **["i love you","i love leetcode"]** | Only two sentences have a space after i |
| input('a') | null | - | **[]** | No child for 'a', so the cursor dies |
| input('#') | root | - | **[]** | Query "i a" recorded with count 1, cursor reset |

Answer: two suggestion lists, then two empty lists. The trimmed entry at row 1 is
`(2,"ironman")`. It ties with `"i love leetcode"` at count 2. The tie goes to
`"i love leetcode"`, because a space is 0x20 and 'r' is 0x72.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 208 — Implement Trie (Prefix Tree)**: the same trie with no ranking, so a node needs only children and an end flag. Write it from memory in five minutes.
- **LC 1268 — Search Suggestions System**: same prefix search, but the products are sorted once, so three answers come straight from a sorted range.

---

## Short briefs — read these, do not solve them today

- **LC 588 — Design In-Memory File System**: a trie whose edges are path components, not
  characters. A node holds a `dict[str, Node]` of children and a `content` string. `ls`
  returns sorted names, so sort the dict keys when listing. `ls` on a file returns just
  that file name, and the root path splits into an empty first component.
- **LC 355 — Design Twitter**: per-user tweet lists plus a global increasing tweet id. The
  feed is a k-way merge with a heap over the followees' newest tweets, popping ten. The
  trade-off to name is merge on read against writing each tweet into every follower's feed.
- **LC 715 — Range Module**: keep a `SortedDict` from start to end, with intervals disjoint
  and never touching. Add merges forward while intervals overlap or touch. Query finds the
  containing interval and checks it covers the range. Remove splits at the boundaries.
- **LC 622 — Design Circular Queue**: a fixed list plus a head index and a count. Push at
  `(head + count) % capacity`, pop by moving the head forward. Storing a count instead of a
  tail avoids the ambiguity between full and empty.
- **LC 641 — Design Circular Deque**: the same ring buffer with pushes at both ends. Moving
  the head back is `(head - 1 + capacity) % capacity`, and the `+ capacity` is what stops a
  negative index.

---

## 60-second recap

The habit first: restate the API and its failure returns, state the per-operation target,
name the invariants, then derive the structures. Trade-offs come last.

| Problem | The one thing to remember |
|---|---|
| **LC 146 — LRU Cache** | `OrderedDict` of `key -> value`. Last is newest, first is the victim. `move_to_end` relinks in O(1). Eviction is `popitem(last=False)`. A `put` on an existing key is a use and must not evict. |
| **LC 460 — LFU Cache** | One recency list per use count, plus `minimumUseCount`. A promotion moves the key to count + 1, so an emptied minimum bucket raises the minimum by exactly one. A new key sets the minimum back to 1. Evict the back of the minimum bucket. |
| **LC 380 — Insert Delete GetRandom** | Dense list plus `value -> index`. Remove copies the tail into the hole, fixes that value's index, pops, then deletes the key. The self-swap case is a harmless no-op. |
| **LC 981 — Time Based Key-Value Store** | One sorted version list per key. Ask whether timestamps increase: yes gives `append`, no gives a `SortedDict`. Read with `bisect_right` then step back one, and the begin case returns `""`. |
| **LC 642 — Search Autocomplete** | Trie with the best three cached at every node, maintained on insert. Rank by count descending then sentence ascending. A dead prefix keeps the cursor null until the hash. |
| **Follow-ups** | LC 1146, LC 2034 and LC 362 are the same history idea. LC 208 is the plain trie. LC 588, LC 355, LC 715, LC 622 and LC 641 are the briefs above. |
