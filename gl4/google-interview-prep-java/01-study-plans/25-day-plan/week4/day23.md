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
| Lookup by key in O(1) | `HashMap` |
| Move to front, or evict the oldest, in O(1) | hand-written doubly linked list plus the node kept in the map (or `LinkedHashMap`) |
| Uniform random element in O(1) | dense `ArrayList` plus an index map, delete by swap-then-remove-last |
| Read the value that was live at a given time | one sorted `ArrayList` per key plus a hand-written `upperBound` binary search |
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
LRUCache(int capacity)        // capacity >= 1
int  get(int key)             // the value, or -1 if absent. A hit counts as a use.
void put(int key, int value)  // insert or overwrite. An overwrite also counts as a use.
                              // When full, evict the least recently used key first.

Target: get O(1), put O(1). Space O(capacity).
Invariant: the front of the usage list is the most recent, the back is the next victim.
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

*Key insight:* relinking a doubly linked list node to the front is O(1) **and** leaves the
node reference valid. The map therefore never needs updating on a hit.

**Approach step by step**
1. Store nodes holding `key` and `value` in a doubly linked list, front first, and `key -> node` in a map.
2. `get`: miss returns -1. On a hit, splice the node to the front and return its value.
3. `put` on an existing key: overwrite the value, splice to the front, return.
4. `put` on a new key at capacity: read the back node's key, pop the back, erase that key.
5. `put` on a new key: push the node to the front and record it in the map.

**Complexity**
- Time: O(1) per call because every step is one map operation plus one list relink.
- Space: O(capacity) because the list and the map hold one record per live key.

**Edge cases to say out loud**
- Capacity 0 -> every `put` is a no-op and every `get` returns -1.
- `put` on an existing key -> size must not grow, and no eviction may happen.
- Capacity 1 -> every `put` of a new key evicts the previous entry.
- `get` on an empty cache -> -1.
- Eviction order -> read `tail.prev.key` before unlinking the node, or you lose the key needed to clean the map.
- The victim can never be the key being inserted, because the existing-key branch returns first.

**Java solution**
```java
class LRUCache {
    private static class Node {
        int key;      // the key lives here too, so eviction can clean the map
        int value;
        Node prev, next;
        Node(int key, int value) { this.key = key; this.value = value; }
    }

    private final int capacity;
    private final Map<Integer, Node> keyToNode = new HashMap<>();
    // Doubly linked usage list with sentinels: head.next = most recent, tail.prev = victim.
    private final Node head = new Node(0, 0);
    private final Node tail = new Node(0, 0);

    public LRUCache(int capacity) {
        this.capacity = capacity;
        head.next = tail;
        tail.prev = head;
    }

    public int get(int key) {
        Node found = keyToNode.get(key);
        if (found == null) return -1;                 // a miss is not a use
        markAsMostRecent(found);
        return found.value;
    }

    public void put(int key, int value) {
        if (capacity == 0) return;

        Node found = keyToNode.get(key);
        if (found != null) {                          // an overwrite IS a use
            found.value = value;
            markAsMostRecent(found);
            return;                                   // size unchanged, so no eviction
        }

        if (keyToNode.size() == capacity) evictLeastRecent();

        Node fresh = new Node(key, value);
        pushFront(fresh);
        keyToNode.put(key, fresh);
    }

    private void unlink(Node node) {
        node.prev.next = node.next;
        node.next.prev = node.prev;
    }

    private void pushFront(Node node) {
        node.next = head.next;
        node.prev = head;
        head.next.prev = node;
        head.next = node;
    }

    private void markAsMostRecent(Node node) {
        // relinking is O(1) and the node object stays the same, so the map is untouched
        unlink(node);
        pushFront(node);
    }

    private void evictLeastRecent() {
        Node victim = tail.prev;
        final int victimKey = victim.key;             // read the key BEFORE unlinking
        unlink(victim);
        keyToNode.remove(victimKey);
    }
}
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
LFUCache(int capacity)        // capacity may be 0
int  get(int key)             // the value, or -1. A hit increments the use count.
void put(int key, int value)  // insert or overwrite. An overwrite also increments.
                              // When full, evict the smallest use count, oldest first.

Target: get O(1), put O(1). Space O(capacity).
Invariant: while the cache is non-empty, bucket[minimumUseCount] is non-empty.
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

**Java solution**
```java
class LFUCache {
    private static class Entry {
        int value;
        int useCount;
        Entry(int value, int useCount) { this.value = value; this.useCount = useCount; }
    }

    private final int capacity;
    private int minimumUseCount = 0;
    private final Map<Integer, Entry> table = new HashMap<>();                    // key -> entry
    // use count -> keys in insertion order (first = oldest inside this count)
    private final Map<Integer, LinkedHashSet<Integer>> bucket = new HashMap<>();

    public LFUCache(int capacity) { this.capacity = capacity; }

    public int get(int key) {
        Entry found = table.get(key);
        if (found == null) return -1;
        recordUse(key, found);                  // a hit is a use
        return found.value;
    }

    public void put(int key, int value) {
        if (capacity == 0) return;

        Entry found = table.get(key);
        if (found != null) {                    // an overwrite is a use, and never evicts
            found.value = value;
            recordUse(key, found);
            return;
        }

        if (table.size() == capacity) evictLeastFrequent();
        insertFresh(key, value);
    }

    private void insertFresh(int key, int value) {
        bucket.computeIfAbsent(1, c -> new LinkedHashSet<>()).add(key);
        table.put(key, new Entry(value, 1));
        minimumUseCount = 1;                    // a brand-new key is the new minimum
    }

    private void evictLeastFrequent() {
        LinkedHashSet<Integer> victims = bucket.get(minimumUseCount);
        final int victimKey = victims.iterator().next();   // first = oldest inside this count
        victims.remove(victimKey);
        if (victims.isEmpty()) bucket.remove(minimumUseCount);
        table.remove(victimKey);
    }

    private void recordUse(int key, Entry entry) {
        final int oldCount = entry.useCount;

        bucket.get(oldCount).remove(key);
        if (bucket.get(oldCount).isEmpty()) {
            bucket.remove(oldCount);
            if (minimumUseCount == oldCount) ++minimumUseCount;   // the key moved to +1
        }

        bucket.computeIfAbsent(oldCount + 1, c -> new LinkedHashSet<>()).add(key);
        entry.useCount = oldCount + 1;
    }
}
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
boolean insert(int value)   // true when the value was NOT already present
boolean remove(int value)   // true when the value WAS present
int     getRandom()         // uniform over the current values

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
- "O(1) remove" -> an `ArrayList`'s middle remove is O(n), so order must be sacrificed.
- "O(1) lookup" -> a map from value to its index.
- The combination is the swap-then-pop trick, and nothing else meets all three bounds.

**The idea in plain words**
Keep the values in a list with no gaps. Keep a map from each value to its index in that
list. Sampling is one random index. To remove a value, copy the last value into the hole
it leaves, fix that value's index in the map, then remove the tail. The list stays dense,
so sampling stays uniform.

**Approach step by step**
1. `insert`: if the map already has the value, return false.
2. `insert`: record `value -> values.size()`, push the value, return true.
3. `remove`: if the map lacks the value, return false.
4. `remove`: copy `values.back()` into the hole, update that value's index, pop the tail.
5. `remove`: erase the removed value from the map last, then return true.
6. `getRandom`: draw a uniform index in `[0, size - 1]` and return that slot.

**Complexity**
- Time: O(1) average for all three, because each is a hash operation plus a list write.
- Space: O(n) because the list and the map each hold one record per value.

**Edge cases to say out loud**
- Inserting a value already present -> return false and change nothing.
- Removing an absent value -> return false.
- Removing the last element of the list -> the copy is a self-assignment and is harmless.
- Removing down to empty, then `getRandom` -> excluded by the contract, so state the precondition.
- The index fix-up writes to a key that already exists, so the map never grows or rehashes there.
- Erase from the map only after the index fix-up, or you lose the entry you still need.

**Java solution**
```java
class RandomizedSet {
    private final List<Integer> values = new ArrayList<>();                 // dense storage, order not preserved
    private final Map<Integer, Integer> indexOfValue = new HashMap<>();     // value -> its index in values
    private final Random generator = new Random();

    public RandomizedSet() {}

    public boolean insert(int value) {
        if (indexOfValue.containsKey(value)) return false;
        indexOfValue.put(value, values.size());       // the new value goes at the tail
        values.add(value);
        return true;
    }

    public boolean remove(int value) {
        Integer found = indexOfValue.get(value);
        if (found == null) return false;

        final int holeIndex = found;
        final int tailValue = values.get(values.size() - 1);

        values.set(holeIndex, tailValue);         // move the tail into the hole
        indexOfValue.put(tailValue, holeIndex);   // existing key, so the map does not grow
        values.remove(values.size() - 1);         // remove(int index): drops the tail slot
        indexOfValue.remove(value);               // remove AFTER the index fix-up
        return true;
    }

    public int getRandom() {
        return values.get(generator.nextInt(values.size()));   // dense list, so uniform by index
    }
}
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
plus `add` works. If no, use a `TreeMap` per key, or insert in sorted position.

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
- `upperBound` then step back one gives the predecessor, and it handles an exact hit correctly.

**The idea in plain words**
Store one list of versions per key, each version a timestamp and a value. Writes append,
so the list is sorted with no extra work. A read finds the first version strictly later
than the query, then steps back one. If that first version is the very beginning, every
write is in the future and the answer is empty.

*Key insight:* `upperBound` minus one is correct on an exact match, while
`lowerBound` would step back one version too far.

**Approach step by step**
1. Keep `history: key -> list of {timestamp, value}`.
2. `set`: append the version to that key's list.
3. `get`: if the key is unknown, return `""`.
4. `get`: run `upperBound`, comparing the query to each version's timestamp.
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

**Java solution**
```java
class TimeMap {
    private static class Version {
        final int timestamp;
        final String value;
        Version(int timestamp, String value) { this.timestamp = timestamp; this.value = value; }
    }

    private final Map<String, List<Version>> history = new HashMap<>();   // key -> versions in time order

    public void set(String key, String value, int timestamp) {
        // timestamps arrive increasing per key, so appending keeps the list sorted
        history.computeIfAbsent(key, k -> new ArrayList<>()).add(new Version(timestamp, value));
    }

    public String get(String key, int timestamp) {
        List<Version> versions = history.get(key);
        if (versions == null) return "";

        int firstLater = firstVersionAfter(versions, timestamp);
        if (firstLater == 0) return "";     // every write is in the future
        return versions.get(firstLater - 1).value;
    }

    // The index of the first version whose timestamp is strictly greater than the query.
    private static int firstVersionAfter(List<Version> versions, int timestamp) {
        int lo = 0, hi = versions.size();
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (timestamp < versions.get(mid).timestamp) hi = mid;
            else                                         lo = mid + 1;
        }
        return lo;
    }
}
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
- **LC 2034 — Stock Price Fluctuation**: timestamps can be corrected, so add a price multiset (a `TreeMap` of counts) and remove the old price before inserting the new one.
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
AutocompleteSystem(String[] sentences, int[] times)
List<String> input(char typed)
    // typed != '#': extend the query, return up to 3 matches,
    //               ranked by count descending then sentence ascending
    // typed == '#': record the finished query, clear it, return an empty list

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

**Java solution**
```java
class AutocompleteSystem {
    private static final int TOP_K = 3;

    private static class Ranked {
        int count;
        final String sentence;
        Ranked(int count, String sentence) { this.count = count; this.sentence = sentence; }
    }

    private static class Node {
        final Map<Character, Node> children = new HashMap<>();
        final List<Ranked> topSentences = new ArrayList<>();   // best first, at most TOP_K entries
    }

    private final Node root = new Node();
    private Node cursor;
    private final StringBuilder currentQuery = new StringBuilder();
    private final Map<String, Integer> hotDegree = new HashMap<>();   // sentence -> current count

    public AutocompleteSystem(String[] sentences, int[] times) {
        for (int i = 0; i < sentences.length; ++i) {
            hotDegree.put(sentences[i], times[i]);
            insertSentence(sentences[i], times[i]);
        }
        cursor = root;
    }

    public List<String> input(char typed) {
        if (typed == '#') return finishSentence();

        currentQuery.append(typed);
        cursor = stepDown(cursor, typed);
        if (cursor == null) return new ArrayList<>();   // a dead prefix returns nothing

        List<String> suggestions = new ArrayList<>(cursor.topSentences.size());
        for (Ranked entry : cursor.topSentences)
            suggestions.add(entry.sentence);            // already in ranked order
        return suggestions;
    }

    private static Node stepDown(Node from, char typed) {
        if (from == null) return null;         // once dead, stay dead until '#'
        return from.children.get(typed);       // null when there is no such child
    }

    private List<String> finishSentence() {
        if (currentQuery.length() > 0) {
            String query = currentQuery.toString();
            final int newCount = hotDegree.merge(query, 1, Integer::sum);
            insertSentence(query, newCount);            // re-offer along the whole path
        }
        currentQuery.setLength(0);
        cursor = root;
        return new ArrayList<>();
    }

    private void insertSentence(String sentence, int count) {
        Node node = root;
        for (char letter : sentence.toCharArray()) {
            node = node.children.computeIfAbsent(letter, c -> new Node());
            offerToTopK(node.topSentences, sentence, count);
        }
    }

    // Count descending, then sentence ascending.
    private static int rankOrder(Ranked left, Ranked right) {
        if (left.count != right.count) return Integer.compare(right.count, left.count);
        return left.sentence.compareTo(right.sentence);
    }

    private static void sortAndTrim(List<Ranked> topSentences) {
        topSentences.sort(AutocompleteSystem::rankOrder);
        while (topSentences.size() > TOP_K) topSentences.remove(topSentences.size() - 1);
    }

    private static void offerToTopK(List<Ranked> topSentences, String sentence, int count) {
        for (Ranked entry : topSentences) {
            if (entry.sentence.equals(sentence)) {     // already listed, refresh the count
                entry.count = count;
                sortAndTrim(topSentences);
                return;
            }
        }
        topSentences.add(new Ranked(count, sentence));
        sortAndTrim(topSentences);
    }
}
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
  characters. A node holds `TreeMap<String, Node> children` and a `content` string. `ls`
  returns sorted names, so pick `TreeMap` over `HashMap`. `ls` on a file returns just
  that file name, and the root path splits into an empty first component.
- **LC 355 — Design Twitter**: per-user tweet lists plus a global increasing tweet id. The
  feed is a k-way merge with a heap over the followees' newest tweets, popping ten. The
  trade-off to name is merge on read against writing each tweet into every follower's feed.
- **LC 715 — Range Module**: keep `TreeMap<Integer,Integer>` from start to end, with intervals disjoint
  and never touching. Add merges forward while intervals overlap or touch. Query finds the
  containing interval and checks it covers the range. Remove splits at the boundaries.
- **LC 622 — Design Circular Queue**: a fixed `int[]` plus a head index and a count. Push at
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
| **LC 146 — LRU Cache** | Doubly linked list of `Node(key, value)` plus `key -> node`. Front is newest, back is the victim. Unlink and push-front relinks in O(1) and keeps the node reference valid. The node stores the key, so eviction can clean the map. A `put` on an existing key is a use and must not evict. |
| **LC 460 — LFU Cache** | One recency list per use count, plus `minimumUseCount`. A promotion moves the key to count + 1, so an emptied minimum bucket raises the minimum by exactly one. A new key sets the minimum back to 1. Evict the back of the minimum bucket. |
| **LC 380 — Insert Delete GetRandom** | Dense list plus `value -> index`. Remove copies the tail into the hole, fixes that value's index, removes the last slot, then removes the key. The self-swap case is a harmless no-op. |
| **LC 981 — Time Based Key-Value Store** | One sorted version list per key. Ask whether timestamps increase: yes gives `add`, no gives a `TreeMap`. Read with `upperBound` then step back one, and the begin case returns `""`. |
| **LC 642 — Search Autocomplete** | Trie with the best three cached at every node, maintained on insert. Rank by count descending then sentence ascending. A dead prefix keeps the cursor null until the hash. |
| **Follow-ups** | LC 1146, LC 2034 and LC 362 are the same history idea. LC 208 is the plain trie. LC 588, LC 355, LC 715, LC 622 and LC 641 are the briefs above. |
