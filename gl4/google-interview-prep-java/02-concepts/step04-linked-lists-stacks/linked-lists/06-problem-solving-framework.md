# Problem-Solving Framework for Linked List Problems

## Decision Process

When you encounter a linked list problem in an interview, follow this systematic approach:

### Step 1: Identify the Operation Type

```
What is the problem asking?
|
|-- Modify structure? (insert, delete, reverse, reorder)
|   |-- Single element? -> Simple pointer manipulation
|   |-- Range/group? -> Track boundaries (prev, start, end, next)
|   |-- Entire list? -> Iterative traversal with pointer swap
|
|-- Query/detect? (cycle, intersection, middle, nth from end)
|   |-- Two-pointer technique (fast/slow or fixed gap)
|
|-- Build new list? (merge, add numbers, partition)
|   |-- Dummy node + tail pointer for construction
|
|-- Combine with other DS? (cache, random access)
|   |-- Hash map + linked list
```

### Step 2: Determine If You Need a Dummy Node

**Use dummy node when:**
- The head might change (deletion of head, insertion before head)
- Building a new list from scratch
- Partitioning into sublists
- Any operation where "prev" of head is needed

**Skip dummy node when:**
- Only reading/querying (cycle detection, find middle)
- The head is guaranteed not to change
- Using recursion (recursion handles base cases naturally)

### Step 3: Choose Your Pointer Setup

| Scenario | Pointers Needed |
|----------|----------------|
| Simple traversal | curr |
| Deletion | prev, curr |
| Reversal | prev, curr, next |
| Two-speed | slow, fast |
| Fixed gap | first, second (with n-step head start) |
| Pair/group swap | groupPrev, start, end, groupNext |
| Building new list | dummy, tail |
| Two-list partition | dummy1, tail1, dummy2, tail2 |

### Step 4: Handle Edge Cases First

Always consider these before writing the main logic:

```java
// Null check
if (head == null) return null;

// Single node
if (head.next == null) return head;

// Two nodes (for problems requiring pairs)
if (head.next.next == null) { /* handle */ }
```

---

## Common Patterns

### Pattern 1: Dummy Node as Anchor

```java
ListNode dummy = new ListNode(0);
dummy.next = head;
// ... operations ...
return dummy.next;
```

Use cases: Remove elements, partition, build result, any head-modifying operation.

### Pattern 2: Previous Pointer Tracking

```java
ListNode dummy = new ListNode(0);
dummy.next = head;
ListNode prev = dummy;
ListNode curr = head;

while (curr != null) {
    if (condition(curr)) {
        // Remove curr
        prev.next = curr.next;
    } else {
        prev = curr;
    }
    curr = curr.next;  // Always advance curr (but not prev if deleted)
}
```

Use cases: Conditional deletion, selective operations.

### Pattern 3: Multiple Passes

Some problems are cleaner with multiple passes:

```
Pass 1: Gather information (length, presence of cycle, etc.)
Pass 2: Perform the operation using gathered info
```

Example: Remove nth from end can use two passes (find length, then navigate to position).

### Pattern 4: In-Place Reversal Template

```java
ListNode prev = null;
ListNode curr = head;
while (curr != null) {
    ListNode next = curr.next;  // Save
    curr.next = prev;           // Reverse
    prev = curr;                // Advance prev
    curr = next;                // Advance curr
}
// prev is new head
```

### Pattern 5: Split-Process-Merge

```
1. Find middle (fast/slow pointer)
2. Split into two halves
3. Process each half (reverse, sort, etc.)
4. Merge/combine results
```

Use cases: Palindrome check, reorder list, sort list.

### Pattern 6: Two-List Construction

```java
ListNode dummyA = new ListNode(0), dummyB = new ListNode(0);
ListNode tailA = dummyA;
ListNode tailB = dummyB;

while (curr != null) {
    if (condition(curr)) {
        tailA.next = curr;
        tailA = tailA.next;
    } else {
        tailB.next = curr;
        tailB = tailB.next;
    }
    curr = curr.next;
}
tailA.next = null;  // or connect to dummyB.next
tailB.next = null;
```

Use cases: Partition list, odd-even list, separate by criteria.

---

## In-Place vs Extra Space Tradeoffs

### When O(1) space is expected:
- Reversal operations (just pointer manipulation)
- Reordering (split + reverse + merge)
- Cycle detection (Floyd's algorithm)
- Partition / rearrangement

### When O(n) space is acceptable:
- Hash map for random pointer copying
- Stack for "process in reverse without modifying"
- Converting to array for random access (then convert back)
- Hash set for cycle detection (simpler but O(n) space)

### Interview Strategy:
1. Start by mentioning the brute force (often O(n) space)
2. Then optimize to O(1) space using pointer manipulation
3. This shows your thought process and ability to optimize

---

## Common Mistakes

### Mistake 1: Losing References

```java
// WRONG: Lost access to the rest of the list
curr.next = prev;
curr = curr.next;  // This is now prev, not the original next!

// CORRECT: Save next before modifying
ListNode next = curr.next;
curr.next = prev;
curr = next;
```

### Mistake 2: Not Terminating Lists

```java
// WRONG: Creates a cycle when partitioning
while (curr != null) {
    if (curr.val < x) {
        less.next = curr;
        less = less.next;
    }
    curr = curr.next;
}
// less.next still points to some node in the greater list!

// CORRECT: Terminate both lists
less.next = null;  // or connect to greater list
greater.next = null;
```

### Mistake 3: Wrong Loop Condition for Fast/Slow

```java
// For finding middle (stop at middle):
while (fast.next != null && fast.next.next != null)  // slow stops at first middle

// For cycle detection (need null check on fast):
while (fast != null && fast.next != null)  // fast could be null

// Common bug: forgetting fast could be null after fast = fast.next.next (NullPointerException in Java)
```

### Mistake 4: Off-by-One in Counting

```java
// To find kth node from start (1-indexed):
for (int i = 1; i < k; i++) node = node.next;  // lands on kth

// To create gap of k:
for (int i = 0; i < k; i++) node = node.next;  // k steps forward

// Common bug: fencepost error in k-group problems
```

### Mistake 5: Forgetting to Handle Empty/Single Node

```java
// Always check before accessing .next
if (head == null || head.next == null) return head;

// Before accessing fast.next.next:
while (fast != null && fast.next != null)
```

### Mistake 6: Not Using Dummy Node When Head Changes

```java
// WRONG: If head is deleted, we return wrong node
ListNode prev = null;
ListNode curr = head;
while (curr != null) {
    if (shouldDelete(curr) && prev == null) {
        head = curr.next;  // Easy to forget this
    }
    ...
}

// CORRECT: Dummy node handles this automatically
ListNode dummy = new ListNode(0);
dummy.next = head;
// ... operations with prev starting at dummy ...
return dummy.next;
```

---

## Interview Communication Template

When solving a linked list problem in an interview:

1. **Clarify**: "Can the list be empty? Can it have cycles? Is it sorted?"
2. **Approach**: "I'll use [pattern] because [reason]"
3. **Edge cases**: "Let me consider: empty list, single node, operation at head/tail"
4. **Code**: Write clean code with meaningful variable names
5. **Trace**: Walk through a small example
6. **Complexity**: State time and space complexity

Example script:
> "This is a reversal problem within a range. I'll use a dummy node since the head might be part of the reversed section. Let me track the node before the reversal starts, then use the insert-at-front technique to reverse in place. Edge cases are: left == 1 (handled by dummy node) and left == right (no-op, the loop doesn't execute). Time is O(n), space is O(1)."

---

## Quick Reference: Which Pattern for Which Problem?

| If you see... | Think... |
|---------------|----------|
| "Remove" or "Delete" | Dummy node + prev tracking |
| "Reverse" | prev/curr/next three-pointer |
| "Middle" or "half" | Fast/slow pointer |
| "Nth from end" | Two pointers with gap |
| "Cycle" | Floyd's (fast/slow) |
| "Merge" | Dummy node + two-pointer merge |
| "Partition" or "separate" | Two dummy nodes, split then connect |
| "Palindrome" | Find middle + reverse half + compare |
| "Reorder" | Find middle + reverse + interleave |
| "Sort" | Merge sort (split + sort + merge) |
| "Random" | Reservoir sampling |
| "k-group" | Count k + reverse + reconnect boundaries |
| "Flatten" | Stack or iterative (find child tail, splice) |
| "Copy with random" | Hash map or interleave technique |
| "LRU/LFU" | Doubly linked list + hash map |
