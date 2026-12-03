# Fundamentals

## Hash Map / Hash Set Operations in C++

### unordered_map and unordered_set

```cpp
#include <unordered_map>
#include <unordered_set>

// Basic operations - all amortized O(1)
unordered_map<string, int> mp;
mp["key"] = 10;              // insert/update
mp.count("key");             // check existence (0 or 1)
mp.erase("key");             // delete
mp.find("key") != mp.end(); // check existence (iterator)

// Iteration - O(n)
for (auto& [key, val] : mp) { /* ... */ }

// unordered_set
unordered_set<int> st;
st.insert(5);
st.count(5);   // 1
st.erase(5);
```

### map and set (ordered, tree-based)

```cpp
#include <map>
#include <set>

// All operations O(log n)
map<int, int> mp;
mp[5] = 10;
mp.lower_bound(3);  // iterator to first element >= 3
mp.upper_bound(3);  // iterator to first element > 3

// Useful for: intervals, range queries, ordered iteration
```

### When to Use Hash vs. Sorted Structures

| Criteria | unordered_map/set | map/set |
|----------|-------------------|---------|
| Single lookup/insert/delete | O(1) amortized | O(log n) |
| Range queries | Not supported | O(log n + k) |
| Ordered iteration | Not supported | O(n) in order |
| Worst case single op | O(n) hash collision | O(log n) guaranteed |
| Memory | More (hash table overhead) | Less (tree nodes) |
| Use when | Need speed, no ordering | Need ordering or ranges |

**Rule of thumb:** Default to `unordered_map` unless you need ordered keys, `lower_bound`/`upper_bound`, or guaranteed worst-case complexity.

## Collision Handling Concepts

### Chaining (used by C++ STL)
- Each bucket contains a linked list of elements
- Load factor = n/bucket_count; rehash when load factor > max_load_factor (default 1.0)
- Worst case: all elements in one bucket -> O(n)

### Open Addressing (used by some custom implementations)
- Linear probing, quadratic probing, double hashing
- Better cache performance but more complex deletion

### Rehashing
```cpp
unordered_map<int, int> mp;
mp.reserve(1000);       // pre-allocate buckets to avoid rehashing
mp.max_load_factor();   // default 1.0
mp.bucket_count();      // current number of buckets
```

## Custom Hash Functions in C++

### When You Need Them
- Using `pair`, `vector`, or custom structs as keys
- When default hash causes too many collisions

### Implementation Patterns

```cpp
// Method 1: Struct with operator()
struct PairHash {
    size_t operator()(const pair<int, int>& p) const {
        size_t h1 = hash<int>{}(p.first);
        size_t h2 = hash<int>{}(p.second);
        return h1 ^ (h2 << 32);  // combine hashes
    }
};
unordered_set<pair<int, int>, PairHash> seen;

// Method 2: Better hash combining (avoid XOR symmetry issues)
struct PairHash {
    size_t operator()(const pair<int, int>& p) const {
        size_t seed = hash<int>{}(p.first);
        seed ^= hash<int>{}(p.second) + 0x9e3779b9 + (seed << 6) + (seed >> 2);
        return seed;
    }
};

// Method 3: For vector<int> as key (e.g., state in BFS)
struct VectorHash {
    size_t operator()(const vector<int>& v) const {
        size_t seed = v.size();
        for (auto& x : v) {
            seed ^= hash<int>{}(x) + 0x9e3779b9 + (seed << 6) + (seed >> 2);
        }
        return seed;
    }
};

// Method 4: String-based key for complex groupings
// Often simpler to serialize the key as a string
// e.g., for Group Anagrams: sort the string or use char frequency as key
```

### Custom Equality

```cpp
struct PairEqual {
    bool operator()(const pair<int, int>& a, const pair<int, int>& b) const {
        return a.first == b.first && a.second == b.second;
    }
};
// pair already has operator== so this is usually not needed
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
- Do we need random access? (array/vector)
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

## C++ STL Patterns for Design Problems

```cpp
// Doubly linked list: use std::list
list<pair<int, int>> dll;           // stores {key, value}
dll.push_front({k, v});            // O(1) insert at front
dll.erase(it);                      // O(1) erase with iterator
dll.splice(dll.begin(), dll, it);   // O(1) move node to front

// Combining with hash map
unordered_map<int, list<pair<int,int>>::iterator> cache;

// Priority queue for frequency/time ordering
priority_queue<tuple<int,int,int>> pq;  // {freq, time, key}

// Ordered map for intervals
map<int, int> intervals;  // start -> end
```
