# Advanced Problems

These problems combine linked lists with other data structures or algorithms, representing the harder end of Google L4 interview questions.

## Problem 1: Merge k Sorted Lists (LC 23)

**Difficulty**: Hard  
**Pattern**: Priority queue (min-heap) or divide-and-conquer

Merge k sorted linked lists into one sorted linked list.

### Approach 1: Min-Heap (Priority Queue)

```cpp
ListNode* mergeKLists(vector<ListNode*>& lists) {
    // Custom comparator: min-heap by node value
    auto cmp = [](ListNode* a, ListNode* b) {
        return a->val > b->val;  // Greater means lower priority
    };
    priority_queue<ListNode*, vector<ListNode*>, decltype(cmp)> pq(cmp);
    
    // Add the head of each list to the heap
    for (ListNode* list : lists) {
        if (list) pq.push(list);
    }
    
    ListNode dummy(0);
    ListNode* curr = &dummy;
    
    while (!pq.empty()) {
        ListNode* node = pq.top();
        pq.pop();
        curr->next = node;
        curr = curr->next;
        if (node->next) {
            pq.push(node->next);
        }
    }
    
    return dummy.next;
}
```

### Approach 2: Divide and Conquer

```cpp
ListNode* mergeKLists(vector<ListNode*>& lists) {
    if (lists.empty()) return nullptr;
    return mergeRange(lists, 0, lists.size() - 1);
}

ListNode* mergeRange(vector<ListNode*>& lists, int left, int right) {
    if (left == right) return lists[left];
    int mid = left + (right - left) / 2;
    ListNode* l1 = mergeRange(lists, left, mid);
    ListNode* l2 = mergeRange(lists, mid + 1, right);
    return mergeTwoLists(l1, l2);
}

ListNode* mergeTwoLists(ListNode* l1, ListNode* l2) {
    ListNode dummy(0);
    ListNode* curr = &dummy;
    while (l1 && l2) {
        if (l1->val <= l2->val) {
            curr->next = l1;
            l1 = l1->next;
        } else {
            curr->next = l2;
            l2 = l2->next;
        }
        curr = curr->next;
    }
    curr->next = l1 ? l1 : l2;
    return dummy.next;
}
```

**Complexity Analysis:**
- Let N = total number of nodes, k = number of lists
- **Min-Heap**: O(N log k) time, O(k) space
  - Each of N nodes is pushed/popped from heap of size at most k
- **Divide and Conquer**: O(N log k) time, O(log k) space (recursion)
  - log k levels of merging, each level processes all N nodes
- **Naive merge one by one**: O(Nk) time - avoid this

**Key Insights:**
- Min-heap maintains k candidates, always picks the smallest
- Divide and conquer is analogous to merge sort's merge phase
- Both achieve O(N log k) but heap approach is more "online" (can handle streaming)
- Google follow-up: "What if lists are coming in as a stream?" -> heap approach

---

## Problem 2: Linked List Random Node (LC 382)

**Difficulty**: Medium  
**Pattern**: Reservoir Sampling

Given a singly linked list, return a random node's value with equal probability. The list length is unknown.

```cpp
class Solution {
    ListNode* head;
    mt19937 rng;
    
public:
    Solution(ListNode* head) : head(head), rng(random_device{}()) {}
    
    int getRandom() {
        ListNode* curr = head;
        int result = curr->val;
        int count = 1;
        
        while (curr) {
            // With probability 1/count, replace result with current value
            if (uniform_int_distribution<int>(1, count)(rng) == 1) {
                result = curr->val;
            }
            count++;
            curr = curr->next;
        }
        
        return result;
    }
};
```

**Proof of Correctness (Reservoir Sampling k=1):**
```
For a list of n elements, prove each element has probability 1/n:

Element i (1-indexed) is chosen if:
  - It was selected at step i (probability: 1/i)
  - It was NOT replaced at steps i+1, i+2, ..., n
  
P(element i is final choice) = (1/i) * (i/(i+1)) * ((i+1)/(i+2)) * ... * ((n-1)/n)
                              = 1/n  (telescoping product)
```

**Key Insights:**
- Reservoir sampling: for the k-th element, select it with probability 1/k
- Single pass, O(1) extra space, works with unknown length
- If we need k random elements: maintain reservoir of size k, replace with probability k/i
- Alternative with known length: precompute length, generate random index - but requires two passes
- Time: O(n) per call, Space: O(1)
- Google follow-up: "What if you need k random nodes?" -> generalized reservoir sampling

---

## Problem 3: LRU Cache (LC 146)

**Difficulty**: Medium  
**Pattern**: Doubly linked list + hash map

Design a data structure that supports get and put in O(1) time with LRU eviction.

```cpp
class LRUCache {
    struct DNode {
        int key, val;
        DNode* prev;
        DNode* next;
        DNode(int k, int v) : key(k), val(v), prev(nullptr), next(nullptr) {}
    };
    
    int capacity;
    unordered_map<int, DNode*> map;  // key -> node pointer
    DNode* head;  // Dummy head (most recently used end)
    DNode* tail;  // Dummy tail (least recently used end)
    
    void remove(DNode* node) {
        node->prev->next = node->next;
        node->next->prev = node->prev;
    }
    
    void insertAfterHead(DNode* node) {
        node->next = head->next;
        node->prev = head;
        head->next->prev = node;
        head->next = node;
    }
    
    void moveToFront(DNode* node) {
        remove(node);
        insertAfterHead(node);
    }
    
public:
    LRUCache(int capacity) : capacity(capacity) {
        head = new DNode(0, 0);
        tail = new DNode(0, 0);
        head->next = tail;
        tail->prev = head;
    }
    
    int get(int key) {
        if (map.find(key) == map.end()) return -1;
        DNode* node = map[key];
        moveToFront(node);
        return node->val;
    }
    
    void put(int key, int value) {
        if (map.find(key) != map.end()) {
            DNode* node = map[key];
            node->val = value;
            moveToFront(node);
        } else {
            if ((int)map.size() == capacity) {
                // Evict LRU (node before tail)
                DNode* lru = tail->prev;
                remove(lru);
                map.erase(lru->key);
                delete lru;
            }
            DNode* node = new DNode(key, value);
            insertAfterHead(node);
            map[key] = node;
        }
    }
    
    ~LRUCache() {
        DNode* curr = head;
        while (curr) {
            DNode* next = curr->next;
            delete curr;
            curr = next;
        }
    }
};
```

**Design Decisions:**
```
Data structure combination:
  - Hash map: O(1) lookup by key
  - Doubly linked list: O(1) insertion/removal + maintains access order

Why doubly linked? Need O(1) removal of arbitrary nodes (given pointer from hash map).
Why dummy head/tail? Eliminates all edge cases in remove/insert operations.

Order convention:
  head <-> MRU <-> ... <-> LRU <-> tail
  - Access: move to front (after head)
  - Evict: remove from back (before tail)
```

**Key Insights:**
- This is one of the most commonly asked system design / data structure problems
- Hash map stores key -> node pointer for O(1) access
- Doubly linked list maintains access order for O(1) position updates
- Dummy head and tail eliminate null checks in remove/insert
- The node must store the KEY (needed to delete from hash map during eviction)
- Time: O(1) for both get and put, Space: O(capacity)
- Follow-ups: thread safety (mutex), LFU cache (add frequency tracking)

---

## Problem 4: Reverse Nodes in k-Group (LC 25) - Deep Dive

**Difficulty**: Hard  
**Pattern**: Counting + group reversal with boundary management

This problem deserves a deep dive because it tests precise pointer manipulation under complex conditions.

### Clean Implementation with Helper Functions

```cpp
class Solution {
public:
    ListNode* reverseKGroup(ListNode* head, int k) {
        ListNode dummy(0);
        dummy.next = head;
        ListNode* groupPrev = &dummy;
        
        while (true) {
            // Count k nodes
            ListNode* kth = getKth(groupPrev, k);
            if (!kth) break;
            
            ListNode* groupNext = kth->next;
            
            // Reverse the group
            ListNode* prev = groupNext;
            ListNode* curr = groupPrev->next;
            while (curr != groupNext) {
                ListNode* tmp = curr->next;
                curr->next = prev;
                prev = curr;
                curr = tmp;
            }
            
            // Reconnect
            ListNode* tmp = groupPrev->next;  // Will be new tail of group
            groupPrev->next = kth;            // New head of group
            groupPrev = tmp;                  // Advance to end of reversed group
        }
        
        return dummy.next;
    }
    
private:
    ListNode* getKth(ListNode* node, int k) {
        while (node && k > 0) {
            node = node->next;
            k--;
        }
        return node;
    }
};
```

### Tracing Through Example

```
Input: 1 -> 2 -> 3 -> 4 -> 5, k = 3

Initial state:
  dummy -> 1 -> 2 -> 3 -> 4 -> 5
  groupPrev = dummy

Iteration 1: kth = node(3), groupNext = node(4)
  Reverse [1,2,3] with prev starting at node(4):
    1->next = 4, prev = 1, curr = 2
    2->next = 1, prev = 2, curr = 3  
    3->next = 2, prev = 3, curr = 4 (== groupNext, stop)
  
  Reconnect: dummy->next = 3 (kth), groupPrev = 1 (old first)
  Result: dummy -> 3 -> 2 -> 1 -> 4 -> 5
                               groupPrev

Iteration 2: from groupPrev(1), need 3 more nodes: 4, 5, null
  kth = null after 2 steps -> break

Final: 3 -> 2 -> 1 -> 4 -> 5
```

**Variations Asked in Interviews:**
1. "What if you should reverse the last group even if < k?" -> Don't check count
2. "Reverse alternating k-groups" -> Skip every other group
3. "What's the space complexity of recursive vs iterative?" -> O(n/k) vs O(1)

---

## Combined Pattern: When to Use Which Data Structure with Linked Lists

| Problem Type | Additional Structure | Example |
|-------------|---------------------|---------|
| O(1) lookup + order | Hash map | LRU Cache |
| k-way merge | Min-heap | Merge k Sorted Lists |
| Random selection | None (reservoir) | Random Node |
| Detect duplicates | Hash set | Remove duplicates unsorted |
| Maintain sorted order | Skip list | Sorted insert |

---

## Summary Table

| Problem | Key Pattern | Time | Space |
|---------|------------|------|-------|
| Merge k Sorted Lists | Min-heap / D&C | O(N log k) | O(k) |
| Random Node | Reservoir sampling | O(n) per call | O(1) |
| LRU Cache | DLL + Hash map | O(1) per op | O(capacity) |
| k-Group Reverse | Count + reverse | O(n) | O(1) |
