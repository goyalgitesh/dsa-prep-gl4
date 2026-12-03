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
- DLL: O(1) to unlink/relink a node when you have its pointer/iterator
- Together: O(1) to find AND reposition any element

### C++ Implementation with std::list

```cpp
// Using std::list (doubly linked list) + unordered_map
list<pair<int, int>> dll;  // {key, value}
unordered_map<int, list<pair<int,int>>::iterator> index;

// Insert at front: O(1)
dll.push_front({key, val});
index[key] = dll.begin();

// Move to front: O(1)
dll.splice(dll.begin(), dll, index[key]);

// Remove by key: O(1)
dll.erase(index[key]);
index.erase(key);

// Access LRU (back): O(1)
auto [lruKey, lruVal] = dll.back();
```

### Applications
- LRU Cache (recency ordering)
- LFU Cache (frequency buckets, each is a DLL)
- All O'one Data Structure (LC 432)
- Browser history with back/forward
- Undo/redo stacks with random access

### Template

```cpp
template<typename Key, typename Value>
class OrderedHashMap {
    list<pair<Key, Value>> dll;
    unordered_map<Key, typename list<pair<Key, Value>>::iterator> index;
    
public:
    void pushFront(Key k, Value v) {
        if (index.count(k)) erase(k);
        dll.push_front({k, v});
        index[k] = dll.begin();
    }
    
    void moveToFront(Key k) {
        dll.splice(dll.begin(), dll, index[k]);
    }
    
    void erase(Key k) {
        dll.erase(index[k]);
        index.erase(k);
    }
    
    pair<Key, Value> popBack() {
        auto back = dll.back();
        index.erase(back.first);
        dll.pop_back();
        return back;
    }
    
    bool contains(Key k) { return index.count(k); }
    Value& get(Key k) { return index[k]->second; }
    int size() { return dll.size(); }
};
```

---

## Trick 2: Ordered Map for Intervals

### The Pattern
Use `std::map<int, int>` (start -> end) to maintain a set of non-overlapping intervals with efficient neighbor queries.

### Core Operations

```cpp
map<int, int> intervals;  // start -> end, representing [start, end)

// 1. Find interval containing point x
pair<int,int> findContaining(int x) {
    auto it = intervals.upper_bound(x);  // first with start > x
    if (it == intervals.begin()) return {-1, -1};  // no interval contains x
    --it;  // now it->first <= x
    if (it->second > x) return {it->first, it->second};
    return {-1, -1};
}

// 2. Add interval [left, right), merging overlaps
void addInterval(int left, int right) {
    auto it = intervals.upper_bound(left);
    if (it != intervals.begin()) {
        --it;
        if (it->second < left) ++it;
    }
    while (it != intervals.end() && it->first <= right) {
        left = min(left, it->first);
        right = max(right, it->second);
        it = intervals.erase(it);
    }
    intervals[left] = right;
}

// 3. Remove interval [left, right)
void removeInterval(int left, int right) {
    auto it = intervals.upper_bound(left);
    if (it != intervals.begin()) {
        --it;
        if (it->second <= left) ++it;
    }
    vector<pair<int,int>> toAdd;
    while (it != intervals.end() && it->first < right) {
        if (it->first < left) toAdd.push_back({it->first, left});
        if (it->second > right) toAdd.push_back({right, it->second});
        it = intervals.erase(it);
    }
    for (auto& [s, e] : toAdd) intervals[s] = e;
}

// 4. Check if [left, right) is fully covered
bool queryRange(int left, int right) {
    auto it = intervals.upper_bound(left);
    if (it == intervals.begin()) return false;
    --it;
    return it->first <= left && it->second >= right;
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

```cpp
class RandomizedCollection {
    vector<int> nums;
    unordered_map<int, unordered_set<int>> valToIndices;
    
public:
    bool insert(int val) {
        valToIndices[val].insert(nums.size());
        nums.push_back(val);
        return valToIndices[val].size() == 1;
    }
    
    bool remove(int val) {
        if (!valToIndices.count(val) || valToIndices[val].empty()) return false;
        
        int removeIdx = *valToIndices[val].begin();
        int lastVal = nums.back();
        int lastIdx = nums.size() - 1;
        
        // Move last element to removed position
        nums[removeIdx] = lastVal;
        valToIndices[lastVal].insert(removeIdx);
        valToIndices[lastVal].erase(lastIdx);
        
        // Remove the target
        valToIndices[val].erase(removeIdx);
        if (valToIndices[val].empty()) valToIndices.erase(val);
        
        nums.pop_back();
        return true;
    }
    
    int getRandom() {
        return nums[rand() % nums.size()];
    }
};
```

### Variants
- **Without duplicates (LC 380):** Use `unordered_map<int, int>` instead of set of indices
- **With duplicates (LC 381):** Use `unordered_map<int, unordered_set<int>>`
- **Weighted random:** Store weights, use prefix sum + binary search

---

## Trick 4: Frequency Bucket Technique

### The Pattern
When tracking elements by frequency and need O(1) access to min/max frequency:
- Maintain `freq -> set/list of elements at that frequency`
- Track minFreq or maxFreq as a simple integer
- Update rules ensure the tracked frequency stays correct

### Implementation

```cpp
// Track minFreq (for LFU eviction)
int minFreq = 0;
unordered_map<int, int> keyToFreq;
unordered_map<int, list<int>> freqToKeys;  // freq -> list of keys (LRU order)

void incrementFreq(int key) {
    int freq = keyToFreq[key];
    keyToFreq[key]++;
    
    // Remove from old bucket
    freqToKeys[freq].remove(key);  // O(1) if we store iterator
    if (freqToKeys[freq].empty()) {
        freqToKeys.erase(freq);
        if (minFreq == freq) minFreq++;
    }
    
    // Add to new bucket
    freqToKeys[freq + 1].push_front(key);
}

void addNewKey(int key) {
    keyToFreq[key] = 1;
    freqToKeys[1].push_front(key);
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
```cpp
// Without sentinels - many edge cases
void remove(Node* node) {
    if (node->prev) node->prev->next = node->next;
    else head = node->next;  // removing head
    if (node->next) node->next->prev = node->prev;
    else tail = node->prev;  // removing tail
}
```

### The Solution
```cpp
// With sentinels - no edge cases
struct Node {
    int key, val;
    Node* prev;
    Node* next;
    Node(int k, int v) : key(k), val(v), prev(nullptr), next(nullptr) {}
};

Node* head;  // sentinel, never removed
Node* tail;  // sentinel, never removed

void init() {
    head = new Node(0, 0);
    tail = new Node(0, 0);
    head->next = tail;
    tail->prev = head;
}

void addAfterHead(Node* node) {
    node->next = head->next;
    node->prev = head;
    head->next->prev = node;
    head->next = node;
}

void removeNode(Node* node) {
    node->prev->next = node->next;
    node->next->prev = node->prev;
}

void moveToFront(Node* node) {
    removeNode(node);
    addAfterHead(node);
}
```

### When to Use
- Any time you implement a DLL from scratch (not using std::list)
- Makes code cleaner and less error-prone
- Slight overhead of 2 dummy nodes (negligible)

---

## Trick 6: String Encoding as Hash Key

### The Pattern
When grouping items by complex criteria, encode the grouping property as a string key.

```cpp
// Group Anagrams: frequency signature as key
string getKey(const string& s) {
    vector<int> freq(26, 0);
    for (char c : s) freq[c - 'a']++;
    string key;
    for (int i = 0; i < 26; i++) {
        key += to_string(freq[i]) + "#";
    }
    return key;
}

// Grid state as key (for BFS on grid configurations)
string gridToString(vector<vector<int>>& grid) {
    string key;
    for (auto& row : grid)
        for (int x : row)
            key += to_string(x) + ",";
    return key;
}

// Point set as key
string pointsKey(vector<pair<int,int>>& points) {
    sort(points.begin(), points.end());
    string key;
    for (auto& [x, y] : points)
        key += to_string(x) + "," + to_string(y) + ";";
    return key;
}
```

### Trade-off
- Pro: Simple, works with any data, no custom hash function needed
- Con: String construction and hashing is slower than numeric hashing
- Use when: Problem size is moderate (< 10^5), or when custom hash is complex

---

## Trick 7: Two Hash Maps for Bidirectional Mapping

### The Pattern
When you need to look up in both directions (key->value AND value->key):

```cpp
unordered_map<int, int> forward;   // A -> B
unordered_map<int, int> backward;  // B -> A

void add(int a, int b) {
    forward[a] = b;
    backward[b] = a;
}

void removeByA(int a) {
    int b = forward[a];
    forward.erase(a);
    backward.erase(b);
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

```cpp
// Example: Priority queue with lazy deletion
class LazyPQ {
    priority_queue<pair<int,int>> pq;  // {priority, id}
    unordered_set<int> deleted;
    
public:
    void push(int id, int priority) {
        pq.push({priority, id});
    }
    
    void remove(int id) {
        deleted.insert(id);  // lazy: don't actually remove from PQ
    }
    
    int top() {
        while (!pq.empty() && deleted.count(pq.top().second)) {
            deleted.erase(pq.top().second);
            pq.pop();  // skip deleted items
        }
        return pq.empty() ? -1 : pq.top().second;
    }
};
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
