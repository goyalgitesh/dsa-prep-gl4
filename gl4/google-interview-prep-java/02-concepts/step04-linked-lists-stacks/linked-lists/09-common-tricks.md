# Common Tricks for Linked List Problems

## Trick 1: Dummy Node (Sentinel)

### The Problem It Solves
Without a dummy node, operations on the head require special-case logic:

```java
// WITHOUT dummy - messy head handling
public ListNode removeElements(ListNode head, int val) {
    while (head != null && head.val == val) {
        head = head.next;  // Special case for head
    }
    ListNode curr = head;
    while (curr != null && curr.next != null) {
        if (curr.next.val == val) {
            curr.next = curr.next.next;
        } else {
            curr = curr.next;
        }
    }
    return head;
}

// WITH dummy - uniform handling
public ListNode removeElements(ListNode head, int val) {
    ListNode dummy = new ListNode(0);
    dummy.next = head;
    ListNode prev = dummy;

    while (prev.next != null) {
        if (prev.next.val == val) {
            prev.next = prev.next.next;
        } else {
            prev = prev.next;
        }
    }
    return dummy.next;
}
```

### When to Use
- Head might be removed or changed
- Building a new list from scratch
- Merging or partitioning
- Any time you need a "prev" pointer for the first node

### Stack vs Heap Allocation
```java
// Java: all objects live on the heap and are garbage collected,
// so there is no stack-vs-heap choice and no leak to worry about.
ListNode dummy = new ListNode(0);
dummy.next = head;
return dummy.next;

// If you need the result after using dummy, just read dummy.next - no delete required
ListNode dummy2 = new ListNode(0);
dummy2.next = head;
// ...
ListNode result = dummy2.next;
return result;
```

---

## Trick 2: The Runner Technique (Fast/Slow Pointers)

### Variant 1: Find Middle
```java
// Slow stops at FIRST middle (for even length)
ListNode slow = head, fast = head;
while (fast.next != null && fast.next.next != null) {
    slow = slow.next;
    fast = fast.next.next;
}
// For [1,2,3,4]: slow = 2 (first middle)
// For [1,2,3,4,5]: slow = 3 (exact middle)
```

```java
// Slow stops at SECOND middle (for even length)
ListNode slow = head, fast = head;
while (fast != null && fast.next != null) {
    slow = slow.next;
    fast = fast.next.next;
}
// For [1,2,3,4]: slow = 3 (second middle)
// For [1,2,3,4,5]: slow = 3 (exact middle)
```

**Which to use?**
- First middle: when you need to SPLIT (slow is tail of first half)
- Second middle: when you need the middle element itself

### Variant 2: Detect Cycle
```java
while (fast != null && fast.next != null) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow == fast) break;  // Cycle found
}
```

### Variant 3: Find Nth From End
```java
// Advance fast by n, then move both. When fast hits end, slow is at target.
ListNode fast = head;
for (int i = 0; i < n; i++) fast = fast.next;
ListNode slow = head;
while (fast != null) {
    slow = slow.next;
    fast = fast.next;
}
// slow is the nth node from end
```

### Variant 4: Check if Length is Even/Odd
```java
ListNode fast = head;
while (fast != null && fast.next != null) fast = fast.next.next;
// fast == null -> even length
// fast != null -> odd length
```

---

## Trick 3: Recursive vs Iterative Reversal

### Iterative (Preferred in Interviews)
```java
public ListNode reverse(ListNode head) {
    ListNode prev = null;
    ListNode curr = head;
    while (curr != null) {
        ListNode next = curr.next;
        curr.next = prev;
        prev = curr;
        curr = next;
    }
    return prev;
}
```

**Pros**: O(1) space, easy to reason about  
**Cons**: Requires careful pointer tracking

### Recursive
```java
public ListNode reverse(ListNode head) {
    if (head == null || head.next == null) return head;
    ListNode newHead = reverse(head.next);
    head.next.next = head;  // The "trick": next node points back to me
    head.next = null;
    return newHead;
}
```

**Tracing the recursion:**
```
reverse(1->2->3->null)
  reverse(2->3->null)
    reverse(3->null)
      return 3  (base case)
    // Now head=2, newHead=3
    head.next.next = head  =>  3.next = 2  (3 points back to 2)
    head.next = null     =>  2.next = null
    return 3
  // Now head=1, newHead=3
  head.next.next = head  =>  2.next = 1  (2 points back to 1)
  head.next = null     =>  1.next = null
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

```java
public ListNode sortList(ListNode head) {
    // Base case
    if (head == null || head.next == null) return head;

    // 1. Find middle and split
    ListNode mid = getMid(head);
    ListNode right = mid.next;
    mid.next = null;

    // 2. Recursively sort both halves
    ListNode left = sortList(head);
    right = sortList(right);

    // 3. Merge sorted halves
    return merge(left, right);
}

public ListNode getMid(ListNode head) {
    ListNode slow = head;
    ListNode fast = head.next;  // Start fast one ahead for correct split
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
    }
    return slow;
}

public ListNode merge(ListNode l1, ListNode l2) {
    ListNode dummy = new ListNode(0);
    ListNode tail = dummy;
    while (l1 != null && l2 != null) {
        if (l1.val <= l2.val) {
            tail.next = l1;
            l1 = l1.next;
        } else {
            tail.next = l2;
            l2 = l2.next;
        }
        tail = tail.next;
    }
    tail.next = (l1 != null) ? l1 : l2;
    return dummy.next;
}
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

```java
// Instead of building forward and then reversing:
ListNode result = null;
while (/* condition */) {
    ListNode node = new ListNode(val);
    node.next = result;
    result = node;
}
// result is in reverse order of creation -- which is forward order if you processed backwards
```

**Use cases:**
- Add Two Numbers II (process digits right-to-left, build result left-to-right)
- Any stack-based processing where result should be in original order

---

## Trick 6: Using a Hash Map with Linked Lists

### Pattern: O(1) Lookup + O(1) Order Manipulation

```java
Map<KeyType, ListNode> map = new HashMap<>();
// Map gives O(1) access to any node
// List gives O(1) reordering (move to front/back)
```

**Applications:**
- LRU Cache: map[key] -> DLL node, move accessed node to front
- Copy with Random Pointer: map[original] -> copy node
- Remove duplicates from unsorted list: set for seen values

---

## Trick 7: Detecting and Handling Boundaries

### The "Previous + Next of Group" Pattern

For group operations (reverse k-group, reverse between positions):

```java
// Always track 4 pointers for group operations:
ListNode groupPrev;   // Node before the group
ListNode groupStart;  // First node of group
ListNode groupEnd;    // Last node of group
ListNode groupNext;   // Node after the group

// After processing the group:
groupPrev.next = groupEnd;  // or new head of reversed group
groupStart.next = groupNext; // or new tail connects to rest
```

---

## Trick 8: Converting Between List and Other Structures

### When Stuck: Convert to Array, Solve, Convert Back

```java
// Last resort technique - loses O(1) space but simplifies logic
public List<Integer> toArray(ListNode head) {
    List<Integer> arr = new ArrayList<>();
    while (head != null) {
        arr.add(head.val);
        head = head.next;
    }
    return arr;
}

public ListNode toList(List<Integer> arr) {
    ListNode dummy = new ListNode(0);
    ListNode curr = dummy;
    for (int val : arr) {
        curr.next = new ListNode(val);
        curr = curr.next;
    }
    return dummy.next;
}
```

**When this is acceptable:**
- Problem already requires O(n) space
- The O(1) space solution is too complex for remaining interview time
- You explicitly state: "I'm using O(n) space here; I know an O(1) approach exists using [technique]"

---

## Trick 9: Counting Nodes Efficiently

```java
public int getLength(ListNode head) {
    int len = 0;
    while (head != null) {
        len++;
        head = head.next;
    }
    return len;
}
```

**When pre-counting helps:**
- Rotate list (need len to compute k % len)
- k-group reverse (alternative to counting each iteration)
- Finding middle without fast/slow (len/2 steps from head)
- Remove nth from end (alternative to two-pointer)

---

## Trick 10: The "Weave" or Interleave Pattern

```java
// Interleave two lists: a1->a2->a3 and b1->b2->b3
// Result: a1->b1->a2->b2->a3->b3
public void interleave(ListNode l1, ListNode l2) {
    while (l1 != null && l2 != null) {
        ListNode next1 = l1.next;
        ListNode next2 = l2.next;
        l1.next = l2;
        l2.next = next1;
        l1 = next1;
        l2 = next2;
    }
}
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
