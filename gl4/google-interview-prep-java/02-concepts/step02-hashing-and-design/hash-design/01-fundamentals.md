# Fundamentals

## Hash Map / Hash Set Operations in Java

### HashMap and HashSet

```java
import java.util.*;

// Basic operations - all amortized O(1)
Map<String, Integer> mp = new HashMap<>();
mp.put("key", 10);                 // insert/update
mp.containsKey("key");             // check existence (true/false)
mp.remove("key");                  // delete
mp.get("key") != null;             // check existence (null if absent)

// Iteration - O(n)
for (Map.Entry<String, Integer> e : mp.entrySet()) { /* e.getKey(), e.getValue() */ }

// HashSet
Set<Integer> st = new HashSet<>();
st.add(5);
st.contains(5);   // true
st.remove(5);
```

### map and set (ordered, tree-based)

```java
import java.util.*;

// All operations O(log n)
TreeMap<Integer, Integer> mp = new TreeMap<>();
mp.put(5, 10);
mp.ceilingKey(3);   // first key >= 3 (like lower_bound), or null
mp.higherKey(3);    // first key > 3 (like upper_bound), or null
// also floorKey (<=) and lowerKey (<)

// Useful for: intervals, range queries, ordered iteration
```

### When to Use Hash vs. Sorted Structures

| Criteria | HashMap/HashSet | TreeMap/TreeSet |
|----------|-------------------|---------|
| Single lookup/insert/delete | O(1) amortized | O(log n) |
| Range queries | Not supported | O(log n + k) |
| Ordered iteration | Not supported | O(n) in order |
| Worst case single op | O(n) hash collision | O(log n) guaranteed |
| Memory | More (hash table overhead) | Less (tree nodes) |
| Use when | Need speed, no ordering | Need ordering or ranges |

**Rule of thumb:** Default to `HashMap` unless you need ordered keys, `floorKey`/`ceilingKey`, or guaranteed worst-case complexity.

## Collision Handling Concepts

### Chaining (used by Java's HashMap)
- Each bucket contains a linked list of elements
- Load factor = n/bucket_count; rehash when load factor > max_load_factor (default 1.0)
- Worst case: all elements in one bucket -> O(n)

### Open Addressing (used by some custom implementations)
- Linear probing, quadratic probing, double hashing
- Better cache performance but more complex deletion

### Rehashing
```java
// Java's HashMap has no reserve()/bucket_count(); size it up front instead
Map<Integer, Integer> mp = new HashMap<>(2048); // initial capacity to avoid rehashing for ~1000 entries
// default load factor is 0.75 (new HashMap<>(cap, loadFactor) to change it)
```

## Custom Hash Functions in Java

### When You Need Them
- Using `List`, records, or custom classes (with `hashCode`/`equals`) as keys
- When default hash causes too many collisions

### Implementation Patterns

```java
// Method 1: Class with hashCode() and equals() (or a record, which generates both)
record Pair(int first, int second) { }  // usable directly as a HashMap/HashSet key
Set<Pair> seen = new HashSet<>();

// Hand-written version:
class PairKey {
    final int first, second;
    PairKey(int first, int second) { this.first = first; this.second = second; }
    @Override public boolean equals(Object o) {
        return o instanceof PairKey p && p.first == first && p.second == second;
    }
    @Override public int hashCode() {
        int h1 = Integer.hashCode(first);
        int h2 = Integer.hashCode(second);
        return h1 ^ (h2 << 16);  // combine hashes
    }
}

// Method 2: Better hash combining (avoid XOR symmetry issues)
@Override public int hashCode() {
    int seed = Integer.hashCode(first);
    seed ^= Integer.hashCode(second) + 0x9e3779b9 + (seed << 6) + (seed >>> 2);
    return seed;   // or simply Objects.hash(first, second)
}

// Method 3: For List<Integer> as key (e.g., state in BFS)
// List.hashCode()/equals() are value-based, so List<Integer> works directly as a key.
// For int[] keys, wrap with Arrays.hashCode(arr) / Arrays.equals(a, b) (raw int[] uses identity hash!)
Set<List<Integer>> visited = new HashSet<>();

// Method 4: String-based key for complex groupings
// Often simpler to serialize the key as a string
// e.g., for Group Anagrams: sort the string or use char frequency as key
```

### Custom Equality

```java
// equals() is the Java counterpart of the equality functor
@Override public boolean equals(Object o) {
    if (!(o instanceof PairKey)) return false;
    PairKey b = (PairKey) o;
    return first == b.first && second == b.second;
}
// records and List already implement value equality so this is usually not needed
```

## Design Problem Approach (5-Step Framework)

### Step 1: Clarify Requirements
- What operations does the interface need?
- What are the time complexity requirements for each operation?
- What are the constraints (data size, value ranges)?
- Edge cases: empty state, overflow, concurrent access?

### Step 2: Identify Core Data Structures
- What lookups do we need? (hash map for O(1))
- Do we need ordering? (linked list, tree)
- Do we need random access? (array/ArrayList)
- Often the answer is a combination (hash map + doubly linked list)

### Step 3: Define the API
- Write the class interface with method signatures
- Specify return types and parameters
- Document expected complexity for each method

### Step 4: Implement
- Start with the data members
- Implement operations one by one
- Handle edge cases inline

### Step 5: Optimize and Discuss
- Can we reduce space?
- Can we improve any operation's time complexity?
- What happens at scale? Thread safety? Persistence?

## Complexity Analysis Checklist

For every design problem, be ready to state:
- Time complexity of each operation
- Space complexity overall
- Amortized vs. worst-case distinction
- What drives the space usage (usually the data stored, not auxiliary structures)

## Java Collections Patterns for Design Problems

```java
// Doubly linked list: hand-rolled nodes (java.util.LinkedList gives no O(1) node handle)
class Node { int key, val; Node prev, next; }   // stores {key, value}
// insert at front: O(1) relink after head sentinel
// remove a node: O(1) via node.prev.next = node.next; node.next.prev = node.prev;
// move node to front: unlink + relink, O(1)

// Combining with hash map
Map<Integer, Node> cache = new HashMap<>();

// Priority queue for frequency/time ordering
PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(b[0], a[0]));  // {freq, time, key}, max-heap on freq

// Ordered map for intervals
TreeMap<Integer, Integer> intervals = new TreeMap<>();  // start -> end
```
