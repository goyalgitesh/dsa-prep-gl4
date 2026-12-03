# Common Tricks for Linked List Problems

## Trick 1: Dummy Node (Sentinel)

### The Problem It Solves
Without a dummy node, operations on the head require special-case logic:

```python
# WITHOUT dummy - messy head handling
def removeElements(head: Optional[ListNode], val: int) -> Optional[ListNode]:
    while head and head.val == val:
        head = head.next  # Special case for head
    curr = head
    while curr and curr.next:
        if curr.next.val == val:
            curr.next = curr.next.next
        else:
            curr = curr.next
    return head


# WITH dummy - uniform handling
def removeElements(head: Optional[ListNode], val: int) -> Optional[ListNode]:
    dummy = ListNode(0)
    dummy.next = head
    prev = dummy

    while prev.next:
        if prev.next.val == val:
            prev.next = prev.next.next
        else:
            prev = prev.next
    return dummy.next
```

### When to Use
- Head might be removed or changed
- Building a new list from scratch
- Merging or partitioning
- Any time you need a "prev" pointer for the first node

### Stack vs Heap Allocation
```python
# Python has no stack/heap choice for objects: every ListNode is heap-allocated
# and garbage collected, so there is nothing to free and no leak to worry about.
dummy = ListNode(0)
dummy.next = head
return dummy.next

# Returning dummy.next is always safe; dummy itself is simply collected
result = dummy.next
return result
```

---

## Trick 2: The Runner Technique (Fast/Slow Pointers)

### Variant 1: Find Middle
```python
# Slow stops at FIRST middle (for even length)
slow = fast = head
while fast.next and fast.next.next:
    slow = slow.next
    fast = fast.next.next
# For [1,2,3,4]: slow = 2 (first middle)
# For [1,2,3,4,5]: slow = 3 (exact middle)
```

```python
# Slow stops at SECOND middle (for even length)
slow = fast = head
while fast and fast.next:
    slow = slow.next
    fast = fast.next.next
# For [1,2,3,4]: slow = 3 (second middle)
# For [1,2,3,4,5]: slow = 3 (exact middle)
```

**Which to use?**
- First middle: when you need to SPLIT (slow is tail of first half)
- Second middle: when you need the middle element itself

### Variant 2: Detect Cycle
```python
while fast and fast.next:
    slow = slow.next
    fast = fast.next.next
    if slow is fast:
        break  # Cycle found
```

### Variant 3: Find Nth From End
```python
# Advance fast by n, then move both. When fast hits end, slow is at target.
fast = head
for _ in range(n):
    fast = fast.next
slow = head
while fast:
    slow = slow.next
    fast = fast.next
# slow is the nth node from end
```

### Variant 4: Check if Length is Even/Odd
```python
fast = head
while fast and fast.next:
    fast = fast.next.next
# fast is None -> even length
# fast is not None -> odd length
```

---

## Trick 3: Recursive vs Iterative Reversal

### Iterative (Preferred in Interviews)
```python
def reverse(head: Optional[ListNode]) -> Optional[ListNode]:
    prev = None
    curr = head
    while curr:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    return prev
```

**Pros**: O(1) space, easy to reason about  
**Cons**: Requires careful pointer tracking

### Recursive
```python
def reverse(head: Optional[ListNode]) -> Optional[ListNode]:
    # Note: recursion depth is O(n); Python's default limit is ~1000 (see sys.setrecursionlimit)
    if not head or not head.next:
        return head
    newHead = reverse(head.next)
    head.next.next = head  # The "trick": next node points back to me
    head.next = None
    return newHead
```

**Tracing the recursion:**
```
reverse(1->2->3->null)
  reverse(2->3->null)
    reverse(3->null)
      return 3  (base case)
    // Now head=2, newHead=3
    head.next.next = head  =>  3->next = 2  (3 points back to 2)
    head.next = None     =>  2->next = null
    return 3
  // Now head=1, newHead=3
  head.next.next = head  =>  2->next = 1  (2 points back to 1)
  head.next = None     =>  1->next = null
  return 3

Result: 3->2->1->null, head is 3
```

**Pros**: Elegant, natural for partial reversal  
**Cons**: O(n) stack space, harder to debug

### When to Use Recursive
- When the problem has a naturally recursive structure (k-group reverse)
- When you need to process from the tail backwards
- When iterative would require explicit stack anyway

### When to Use Iterative
- When O(1) space is required
- When the problem is straightforward reversal
- In production code (avoids stack overflow on long lists)

---

## Trick 4: Merge Sort on Linked Lists

### Why Merge Sort (Not Quick Sort)?
```
Quick Sort on arrays:  O(n log n) avg, O(1) extra space, cache-friendly
Quick Sort on lists:   O(n log n) avg, but partition is awkward without random access

Merge Sort on arrays:  O(n log n), O(n) extra space for merge
Merge Sort on lists:   O(n log n), O(1) extra space (just relink pointers!)
```

Linked lists make merge sort's weakness (merge space) disappear, while quick sort loses its strength (cache locality, in-place partition).

### Template for Merge Sort on Linked List

```python
def sortList(head: Optional[ListNode]) -> Optional[ListNode]:
    # Base case
    if not head or not head.next:
        return head

    # 1. Find middle and split
    mid = getMid(head)
    right = mid.next
    mid.next = None

    # 2. Recursively sort both halves
    left = sortList(head)
    right = sortList(right)

    # 3. Merge sorted halves
    return merge(left, right)


def getMid(head: ListNode) -> ListNode:
    slow = head
    fast = head.next  # Start fast one ahead for correct split
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow


def merge(l1: Optional[ListNode], l2: Optional[ListNode]) -> Optional[ListNode]:
    dummy = ListNode(0)
    tail = dummy
    while l1 and l2:
        if l1.val <= l2.val:
            tail.next = l1
            l1 = l1.next
        else:
            tail.next = l2
            l2 = l2.next
        tail = tail.next
    tail.next = l1 if l1 else l2
    return dummy.next
```

### Critical Detail: Why `fast = head.next`?

```
For list [4, 2, 1, 3]:
  With fast = head:      mid=2(value), split: [4,2,1] and [3] -- unbalanced
  With fast = head.next: mid=2(value), split: [4,2] and [1,3] -- balanced

For list [2, 1]:
  With fast = head:      slow=2, fast goes 2->1->null stops. mid=2... 
  Wait: fast=2, fast.next=1, so advance: slow=1, fast=null. mid=1.
  Split: [2,1] and [] -- INFINITE RECURSION!
  
  With fast = head.next: fast=1, fast.next=null, don't advance. mid stays at head(=2).
  Split: [2] and [1] -- correct!
```

---

## Trick 5: Building Lists by Prepending

When you need to build a list in reverse order:

```python
# Instead of building forward and then reversing:
result = None
while condition:
    node = ListNode(val)
    node.next = result
    result = node
# result is in reverse order of creation -- which is forward order if you processed backwards
```

**Use cases:**
- Add Two Numbers II (process digits right-to-left, build result left-to-right)
- Any stack-based processing where result should be in original order

---

## Trick 6: Using a Hash Map with Linked Lists

### Pattern: O(1) Lookup + O(1) Order Manipulation

```python
mapping = {}  # key -> ListNode
# Dict gives O(1) access to any node
# List gives O(1) reordering (move to front/back)
```

**Applications:**
- LRU Cache: map[key] -> DLL node, move accessed node to front
- Copy with Random Pointer: map[original] -> copy node
- Remove duplicates from unsorted list: set for seen values

---

## Trick 7: Detecting and Handling Boundaries

### The "Previous + Next of Group" Pattern

For group operations (reverse k-group, reverse between positions):

```python
# Always track 4 pointers for group operations:
groupPrev = ...   # Node before the group
groupStart = ...  # First node of group
groupEnd = ...    # Last node of group
groupNext = ...   # Node after the group

# After processing the group:
groupPrev.next = groupEnd    # or new head of reversed group
groupStart.next = groupNext  # or new tail connects to rest
```

---

## Trick 8: Converting Between List and Other Structures

### When Stuck: Convert to Array, Solve, Convert Back

```python
# Last resort technique - loses O(1) space but simplifies logic
def toArray(head: Optional[ListNode]) -> List[int]:
    arr = []
    while head:
        arr.append(head.val)
        head = head.next
    return arr


def toList(arr: List[int]) -> Optional[ListNode]:
    dummy = ListNode(0)
    curr = dummy
    for val in arr:
        curr.next = ListNode(val)
        curr = curr.next
    return dummy.next
```

**When this is acceptable:**
- Problem already requires O(n) space
- The O(1) space solution is too complex for remaining interview time
- You explicitly state: "I'm using O(n) space here; I know an O(1) approach exists using [technique]"

---

## Trick 9: Counting Nodes Efficiently

```python
def getLength(head: Optional[ListNode]) -> int:
    length = 0
    while head:
        length += 1
        head = head.next
    return length
```

**When pre-counting helps:**
- Rotate list (need len to compute k % len)
- k-group reverse (alternative to counting each iteration)
- Finding middle without fast/slow (len/2 steps from head)
- Remove nth from end (alternative to two-pointer)

---

## Trick 10: The "Weave" or Interleave Pattern

```python
# Interleave two lists: a1->a2->a3 and b1->b2->b3
# Result: a1->b1->a2->b2->a3->b3
def interleave(l1: Optional[ListNode], l2: Optional[ListNode]) -> None:
    while l1 and l2:
        next1 = l1.next
        next2 = l2.next
        l1.next = l2
        l2.next = next1
        l1 = next1
        l2 = next2
```

**Applications:**
- Reorder List (reverse second half, then interleave)
- Copy Random Pointer (interleave copies with originals)
- Shuffle two lists together

---

## Quick Reference Card

| Trick | When to Use | Space |
|-------|-------------|-------|
| Dummy node | Head might change | O(1) |
| Fast/slow | Find middle, detect cycle | O(1) |
| Two-pointer gap | Nth from end | O(1) |
| Iterative reversal | Any reversal | O(1) |
| Recursive reversal | Elegant partial reversal | O(n) |
| Prepend build | Build in reverse order | O(1)* |
| Hash map + list | O(1) lookup + order | O(n) |
| Boundary tracking | Group operations | O(1) |
| Array conversion | Simplify complex logic | O(n) |
| Interleave | Merge two lists alternating | O(1) |

*O(1) additional beyond the output list itself.
