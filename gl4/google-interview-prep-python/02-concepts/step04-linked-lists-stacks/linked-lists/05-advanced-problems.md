# Advanced Problems

These problems combine linked lists with other data structures or algorithms, representing the harder end of Google L4 interview questions.

## Problem 1: Merge k Sorted Lists (LC 23)

**Difficulty**: Hard  
**Pattern**: Priority queue (min-heap) or divide-and-conquer

Merge k sorted linked lists into one sorted linked list.

### Approach 1: Min-Heap (Priority Queue)

```python
import heapq


def mergeKLists(lists: List[Optional[ListNode]]) -> Optional[ListNode]:
    # Min-heap of (value, index, node); the index breaks ties so nodes are never compared
    pq = []

    # Add the head of each list to the heap
    for i, lst in enumerate(lists):
        if lst:
            heapq.heappush(pq, (lst.val, i, lst))

    dummy = ListNode(0)
    curr = dummy

    while pq:
        _, i, node = heapq.heappop(pq)
        curr.next = node
        curr = curr.next
        if node.next:
            heapq.heappush(pq, (node.next.val, i, node.next))

    return dummy.next
```

### Approach 2: Divide and Conquer

```python
def mergeKLists(lists: List[Optional[ListNode]]) -> Optional[ListNode]:
    if not lists:
        return None
    return mergeRange(lists, 0, len(lists) - 1)


def mergeRange(lists: List[Optional[ListNode]], left: int, right: int) -> Optional[ListNode]:
    if left == right:
        return lists[left]
    mid = left + (right - left) // 2
    l1 = mergeRange(lists, left, mid)
    l2 = mergeRange(lists, mid + 1, right)
    return mergeTwoLists(l1, l2)


def mergeTwoLists(l1: Optional[ListNode], l2: Optional[ListNode]) -> Optional[ListNode]:
    dummy = ListNode(0)
    curr = dummy
    while l1 and l2:
        if l1.val <= l2.val:
            curr.next = l1
            l1 = l1.next
        else:
            curr.next = l2
            l2 = l2.next
        curr = curr.next
    curr.next = l1 if l1 else l2
    return dummy.next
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

```python
import random


class Solution:
    def __init__(self, head: Optional[ListNode]):
        self.head = head

    def getRandom(self) -> int:
        curr = self.head
        result = curr.val
        count = 1

        while curr:
            # With probability 1/count, replace result with current value
            if random.randint(1, count) == 1:
                result = curr.val
            count += 1
            curr = curr.next

        return result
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

```python
class LRUCache:
    class DNode:
        def __init__(self, key: int, val: int):
            self.key = key
            self.val = val
            self.prev = None
            self.next = None

    def __init__(self, capacity: int):
        self.capacity = capacity
        self.map = {}  # key -> node
        self.head = LRUCache.DNode(0, 0)  # Dummy head (most recently used end)
        self.tail = LRUCache.DNode(0, 0)  # Dummy tail (least recently used end)
        self.head.next = self.tail
        self.tail.prev = self.head

    def _remove(self, node: "LRUCache.DNode") -> None:
        node.prev.next = node.next
        node.next.prev = node.prev

    def _insertAfterHead(self, node: "LRUCache.DNode") -> None:
        node.next = self.head.next
        node.prev = self.head
        self.head.next.prev = node
        self.head.next = node

    def _moveToFront(self, node: "LRUCache.DNode") -> None:
        self._remove(node)
        self._insertAfterHead(node)

    def get(self, key: int) -> int:
        if key not in self.map:
            return -1
        node = self.map[key]
        self._moveToFront(node)
        return node.val

    def put(self, key: int, value: int) -> None:
        if key in self.map:
            node = self.map[key]
            node.val = value
            self._moveToFront(node)
        else:
            if len(self.map) == self.capacity:
                # Evict LRU (node before tail); GC frees it, no destructor needed
                lru = self.tail.prev
                self._remove(lru)
                del self.map[lru.key]
            node = LRUCache.DNode(key, value)
            self._insertAfterHead(node)
            self.map[key] = node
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

```python
class Solution:
    def reverseKGroup(self, head: Optional[ListNode], k: int) -> Optional[ListNode]:
        dummy = ListNode(0)
        dummy.next = head
        groupPrev = dummy

        while True:
            # Count k nodes
            kth = self._getKth(groupPrev, k)
            if not kth:
                break

            groupNext = kth.next

            # Reverse the group
            prev = groupNext
            curr = groupPrev.next
            while curr is not groupNext:
                tmp = curr.next
                curr.next = prev
                prev = curr
                curr = tmp

            # Reconnect
            tmp = groupPrev.next  # Will be new tail of group
            groupPrev.next = kth  # New head of group
            groupPrev = tmp       # Advance to end of reversed group

        return dummy.next

    def _getKth(self, node: Optional[ListNode], k: int) -> Optional[ListNode]:
        while node and k > 0:
            node = node.next
            k -= 1
        return node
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
  
  Reconnect: dummy.next = 3 (kth), groupPrev = 1 (old first)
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
