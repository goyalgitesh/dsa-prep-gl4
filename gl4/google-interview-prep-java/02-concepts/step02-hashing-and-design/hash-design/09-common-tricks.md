# Common Tricks & Reusable Techniques

## Trick 1: Doubly Linked List + Hash Map for O(1) Everything

### The Pattern
When you need O(1) lookup AND O(1) positional operations (move to front, remove from middle, insert at position), combine a hash map with a doubly linked list.

```
Hash Map: key -> iterator/pointer to DLL node
DLL:      maintains ordering (recency, priority, etc.)
```

### Why It Works
- Hash map: O(1) to find the node given a key
- DLL: O(1) to unlink/relink a node when you have its pointer/reference
- Together: O(1) to find AND reposition any element

### Java Implementation with a hand-rolled doubly linked list

```java
// Using a hand-rolled doubly linked list (java.util.LinkedList has no O(1) node handle) + HashMap
// (LinkedHashMap with accessOrder=true is a ready-made alternative)
// Node, head/tail sentinels, addAfterHead, removeNode, moveToFront: see "The Solution" below
Map<Integer, Node> index = new HashMap<>();

// Insert at front: O(1)
Node node = new Node(key, val);
addAfterHead(node);
index.put(key, node);

// Move to front: O(1)
moveToFront(index.get(key));

// Remove by key: O(1)
removeNode(index.get(key));
index.remove(key);

// Access LRU (back): O(1)
Node lru = tail.prev;
int lruKey = lru.key, lruVal = lru.val;
```

### Applications
- LRU Cache (recency ordering)
- LFU Cache (frequency buckets, each is a DLL)
- All O'one Data Structure (LC 432)
- Browser history with back/forward
- Undo/redo stacks with random access

### Template

```java
class OrderedHashMap<K, V> {
    private static class Node<K, V> {
        K key; V val; Node<K, V> prev, next;
        Node(K key, V val) { this.key = key; this.val = val; }
    }
    
    private final Node<K, V> head = new Node<>(null, null);  // sentinels
    private final Node<K, V> tail = new Node<>(null, null);
    private final Map<K, Node<K, V>> index = new HashMap<>();
    
    public OrderedHashMap() {
        head.next = tail;
        tail.prev = head;
    }
    
    private void unlink(Node<K, V> n) { n.prev.next = n.next; n.next.prev = n.prev; }
    private void linkFront(Node<K, V> n) {
        n.next = head.next; n.prev = head;
        head.next.prev = n; head.next = n;
    }
    
    public void pushFront(K k, V v) {
        if (index.containsKey(k)) erase(k);
        Node<K, V> n = new Node<>(k, v);
        linkFront(n);
        index.put(k, n);
    }
    
    public void moveToFront(K k) {
        Node<K, V> n = index.get(k);
        unlink(n);
        linkFront(n);
    }
    
    public void erase(K k) {
        unlink(index.remove(k));
    }
    
    public Map.Entry<K, V> popBack() {
        Node<K, V> back = tail.prev;
        unlink(back);
        index.remove(back.key);
        return Map.entry(back.key, back.val);
    }
    
    public boolean contains(K k) { return index.containsKey(k); }
    public V get(K k) { return index.get(k).val; }
    public int size() { return index.size(); }
}
```

---

## Trick 2: Ordered Map for Intervals

### The Pattern
Use `TreeMap<Integer, Integer>` (start -> end) to maintain a set of non-overlapping intervals with efficient neighbor queries.

### Core Operations

```java
TreeMap<Integer, Integer> intervals = new TreeMap<>();  // start -> end, representing [start, end)

// 1. Find interval containing point x
int[] findContaining(int x) {
    Integer k = intervals.floorKey(x);  // last start <= x
    if (k == null) return new int[]{-1, -1};  // no interval contains x
    if (intervals.get(k) > x) return new int[]{k, intervals.get(k)};
    return new int[]{-1, -1};
}

// 2. Add interval [left, right), merging overlaps
void addInterval(int left, int right) {
    Integer k = intervals.floorKey(left);
    if (k == null || intervals.get(k) < left) k = intervals.higherKey(left);
    while (k != null && k <= right) {
        left = Math.min(left, k);
        right = Math.max(right, intervals.get(k));
        intervals.remove(k);
        k = intervals.higherKey(k);
    }
    intervals.put(left, right);
}

// 3. Remove interval [left, right)
void removeInterval(int left, int right) {
    Integer k = intervals.floorKey(left);
    if (k == null || intervals.get(k) <= left) k = intervals.higherKey(left);
    List<int[]> toAdd = new ArrayList<>();
    while (k != null && k < right) {
        int end = intervals.get(k);
        if (k < left) toAdd.add(new int[]{k, left});
        if (end > right) toAdd.add(new int[]{right, end});
        intervals.remove(k);
        k = intervals.higherKey(k);
    }
    for (int[] se : toAdd) intervals.put(se[0], se[1]);
}

// 4. Check if [left, right) is fully covered
boolean queryRange(int left, int right) {
    Integer k = intervals.floorKey(left);
    if (k == null) return false;
    return k <= left && intervals.get(k) >= right;
}
```

### Applications
- My Calendar I, II, III
- Range Module
- Meeting rooms problems
- Data stream intervals (LC 352)
- Merge intervals dynamically

---

## Trick 3: Array + Hash Map for O(1) Randomization

### The Pattern
When you need O(1) insert, delete, AND uniform random selection:
- **Array** stores elements contiguously (enables uniform random via index)
- **Hash map** stores value -> index (enables O(1) lookup for deletion)
- **Swap-with-last** enables O(1) deletion from array

### Template

```java
class RandomizedCollection {
    private final List<Integer> nums = new ArrayList<>();
    private final Map<Integer, Set<Integer>> valToIndices = new HashMap<>();
    private final Random rand = new Random();
    
    public boolean insert(int val) {
        valToIndices.computeIfAbsent(val, x -> new HashSet<>()).add(nums.size());
        nums.add(val);
        return valToIndices.get(val).size() == 1;
    }
    
    public boolean remove(int val) {
        if (!valToIndices.containsKey(val) || valToIndices.get(val).isEmpty()) return false;
        
        int removeIdx = valToIndices.get(val).iterator().next();
        int lastVal = nums.get(nums.size() - 1);
        int lastIdx = nums.size() - 1;
        
        // Move last element to removed position
        nums.set(removeIdx, lastVal);
        valToIndices.get(lastVal).add(removeIdx);
        valToIndices.get(lastVal).remove(lastIdx);  // Set.remove(Object): autoboxes, removes the value
        
        // Remove the target
        valToIndices.get(val).remove(removeIdx);
        if (valToIndices.get(val).isEmpty()) valToIndices.remove(val);
        
        nums.remove(nums.size() - 1);  // List.remove(int index): removes the last slot
        return true;
    }
    
    public int getRandom() {
        return nums.get(rand.nextInt(nums.size()));
    }
}
```

### Variants
- **Without duplicates (LC 380):** Use `HashMap<Integer, Integer>` instead of set of indices
- **With duplicates (LC 381):** Use `HashMap<Integer, Set<Integer>>`
- **Weighted random:** Store weights, use prefix sum + binary search

---

## Trick 4: Frequency Bucket Technique

### The Pattern
When tracking elements by frequency and need O(1) access to min/max frequency:
- Maintain `freq -> set/list of elements at that frequency`
- Track minFreq or maxFreq as a simple integer
- Update rules ensure the tracked frequency stays correct

### Implementation

```java
// Track minFreq (for LFU eviction)
int minFreq = 0;
Map<Integer, Integer> keyToFreq = new HashMap<>();
// freq -> keys in LRU order; LinkedHashSet gives O(1) remove and insertion order (oldest = first)
Map<Integer, LinkedHashSet<Integer>> freqToKeys = new HashMap<>();

void incrementFreq(int key) {
    int freq = keyToFreq.get(key);
    keyToFreq.put(key, freq + 1);
    
    // Remove from old bucket
    freqToKeys.get(freq).remove(key);  // O(1) with LinkedHashSet
    if (freqToKeys.get(freq).isEmpty()) {
        freqToKeys.remove(freq);
        if (minFreq == freq) minFreq++;
    }
    
    // Add to new bucket
    freqToKeys.computeIfAbsent(freq + 1, x -> new LinkedHashSet<>()).add(key);
}

void addNewKey(int key) {
    keyToFreq.put(key, 1);
    freqToKeys.computeIfAbsent(1, x -> new LinkedHashSet<>()).add(key);
    minFreq = 1;  // new key always has frequency 1
}
```

### Why minFreq Maintenance is O(1)

Two cases when minFreq changes:
1. **A key at minFreq is accessed:** If that was the last key at minFreq, then minFreq++. (No other key can have lower frequency since they would have been evicted.)
2. **A new key is inserted:** minFreq = 1. (New keys always start at frequency 1.)

We never need to search for the new minimum.

### Applications
- LFU Cache
- All O'one Data Structure (inc/dec with O(1) getMaxKey/getMinKey)
- Top K frequent elements (bucket sort approach)

---

## Trick 5: Sentinel Nodes for Cleaner DLL Code

### The Problem
Without sentinels, DLL operations need null checks:
```java
// Without sentinels - many edge cases
void remove(Node node) {
    if (node.prev != null) node.prev.next = node.next;
    else head = node.next;  // removing head
    if (node.next != null) node.next.prev = node.prev;
    else tail = node.prev;  // removing tail
}
```

### The Solution
```java
// With sentinels - no edge cases
static class Node {
    int key, val;
    Node prev;
    Node next;
    Node(int k, int v) { key = k; val = v; }
}

Node head;  // sentinel, never removed
Node tail;  // sentinel, never removed

void init() {
    head = new Node(0, 0);
    tail = new Node(0, 0);
    head.next = tail;
    tail.prev = head;
}

void addAfterHead(Node node) {
    node.next = head.next;
    node.prev = head;
    head.next.prev = node;
    head.next = node;
}

void removeNode(Node node) {
    node.prev.next = node.next;
    node.next.prev = node.prev;
}

void moveToFront(Node node) {
    removeNode(node);
    addAfterHead(node);
}
```

### When to Use
- Any time you implement a DLL from scratch (not using `LinkedHashMap`)
- Makes code cleaner and less error-prone
- Slight overhead of 2 dummy nodes (negligible)

---

## Trick 6: String Encoding as Hash Key

### The Pattern
When grouping items by complex criteria, encode the grouping property as a string key.

```java
// Group Anagrams: frequency signature as key
String getKey(String s) {
    int[] freq = new int[26];
    for (char c : s.toCharArray()) freq[c - 'a']++;
    StringBuilder key = new StringBuilder();
    for (int i = 0; i < 26; i++) {
        key.append(freq[i]).append("#");
    }
    return key.toString();
}

// Grid state as key (for BFS on grid configurations)
String gridToString(int[][] grid) {
    StringBuilder key = new StringBuilder();
    for (int[] row : grid)
        for (int x : row)
            key.append(x).append(",");
    return key.toString();
}

// Point set as key
String pointsKey(List<int[]> points) {
    points.sort((a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
    StringBuilder key = new StringBuilder();
    for (int[] p : points)
        key.append(p[0]).append(",").append(p[1]).append(";");
    return key.toString();
}
```

### Trade-off
- Pro: Simple, works with any data, no custom hash function needed
- Con: String construction and hashing is slower than numeric hashing
- Use when: Problem size is moderate (< 10^5), or when custom hash is complex

---

## Trick 7: Two Hash Maps for Bidirectional Mapping

### The Pattern
When you need to look up in both directions (key.value AND value.key):

```java
Map<Integer, Integer> forward = new HashMap<>();   // A -> B
Map<Integer, Integer> backward = new HashMap<>();  // B -> A

void add(int a, int b) {
    forward.put(a, b);
    backward.put(b, a);
}

void removeByA(int a) {
    int b = forward.get(a);
    forward.remove(a);
    backward.remove(b);
}
```

### Applications
- Isomorphic strings (character mapping both ways)
- Word pattern matching
- Design phone directory
- Bijection verification

---

## Trick 8: Lazy Propagation / Lazy Deletion

### The Pattern
Instead of immediately processing deletions or updates throughout a complex structure, mark items and handle them when encountered.

```java
// Example: Priority queue with lazy deletion
class LazyPQ {
    // {priority, id}, max-heap on priority then id
    private final PriorityQueue<int[]> pq = new PriorityQueue<>(
        (a, b) -> a[0] != b[0] ? Integer.compare(b[0], a[0]) : Integer.compare(b[1], a[1]));
    private final Set<Integer> deleted = new HashSet<>();
    
    public void push(int id, int priority) {
        pq.offer(new int[]{priority, id});
    }
    
    public void remove(int id) {
        deleted.add(id);  // lazy: don't actually remove from PQ
    }
    
    public int top() {
        while (!pq.isEmpty() && deleted.contains(pq.peek()[1])) {
            deleted.remove(pq.peek()[1]);
            pq.poll();  // skip deleted items
        }
        return pq.isEmpty() ? -1 : pq.peek()[1];
    }
}
```

### Applications
- Dijkstra with decrease-key (just push again, ignore stale entries)
- Design Leaderboard with score updates
- Hit counter (ignore expired entries on read)

---

## Quick Reference Card

| Need | Trick | Complexity |
|------|-------|-----------|
| O(1) lookup + O(1) order change | HashMap + DLL | O(1) all ops |
| O(1) insert + delete + random | Array + HashMap + swap-with-last | O(1) all ops |
| Intervals with merge/split | Ordered map (start->end) | O(log n) query, O(k) modify |
| O(1) min/max frequency access | Frequency buckets + minFreq tracker | O(1) all ops |
| Clean DLL without null checks | Sentinel head/tail nodes | Same complexity, less bugs |
| Complex grouping key | String encoding | O(key_len) per operation |
| Bidirectional lookup | Two hash maps (forward + backward) | O(1) both directions |
| Deferred cleanup | Lazy deletion with validity check | Amortized O(1) |
