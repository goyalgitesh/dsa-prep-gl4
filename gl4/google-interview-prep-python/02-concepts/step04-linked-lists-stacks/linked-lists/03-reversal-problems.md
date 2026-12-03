# Reversal Problems - 6 Problems

Reversal is arguably the most important linked list technique. These problems build from simple reversal to complex multi-step operations.

## Problem 1: Reverse Linked List II (LC 92)

**Difficulty**: Medium  
**Pattern**: Partial reversal with boundary tracking

Reverse the nodes of the list from position `left` to position `right` (1-indexed).

```python
def reverseBetween(head: Optional[ListNode], left: int, right: int) -> Optional[ListNode]:
    dummy = ListNode(0)
    dummy.next = head

    # Step 1: Find the node before the reversal starts
    prev = dummy
    for _ in range(1, left):
        prev = prev.next

    # Step 2: Reverse the sublist using "insert at front" technique
    curr = prev.next
    for _ in range(right - left):
        nextNode = curr.next
        curr.next = nextNode.next
        nextNode.next = prev.next
        prev.next = nextNode

    return dummy.next
```

**Visual Walkthrough** (left=2, right=4):
```
Initial:   dummy -> 1 -> [2 -> 3 -> 4] -> 5
                    prev  curr

Step 1:    dummy -> 1 -> [3 -> 2 -> 4] -> 5  (move 3 to front)
Step 2:    dummy -> 1 -> [4 -> 3 -> 2] -> 5  (move 4 to front)
```

**Key Insights:**
- The "insert at front" technique avoids needing to track the tail of reversed portion
- `curr` stays in place; we repeatedly move `curr.next` to be after `prev`
- Dummy node handles case where left == 1 (reversing from head)
- Time: O(n), Space: O(1)

---

## Problem 2: Reverse Nodes in k-Group (LC 25)

**Difficulty**: Hard  
**Pattern**: Count + reverse subgroups

Given a linked list, reverse the nodes k at a time. Nodes not part of a full group remain as-is.

```python
def reverseKGroup(head: Optional[ListNode], k: int) -> Optional[ListNode]:
    dummy = ListNode(0)
    dummy.next = head
    groupPrev = dummy

    while True:
        # Check if there are k nodes remaining
        kth = groupPrev
        for _ in range(k):
            kth = kth.next
            if kth is None:
                return dummy.next

        groupNext = kth.next

        # Reverse k nodes
        prev = groupNext  # Important: prev starts at groupNext
        curr = groupPrev.next
        while curr is not groupNext:
            nxt = curr.next
            curr.next = prev
            prev = curr
            curr = nxt

        # Connect: groupPrev -> reversed group
        newGroupTail = groupPrev.next  # Was first, now last
        groupPrev.next = kth  # kth is now the first of reversed group
        groupPrev = newGroupTail  # Move to end for next iteration
```

**Alternative: Recursive approach**

```python
def reverseKGroup(head: Optional[ListNode], k: int) -> Optional[ListNode]:
    # Check if k nodes exist
    curr = head
    count = 0
    while curr and count < k:
        curr = curr.next
        count += 1
    if count < k:
        return head

    # Reverse first k nodes
    prev = None
    curr = head
    for _ in range(k):
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt

    # head is now tail of reversed group; connect to next group's result
    head.next = reverseKGroup(curr, k)
    return prev
```

**Key Insights:**
- Must count k nodes before reversing (don't reverse partial groups)
- After reversing a group: the old first node is now the tail (groupPrev for next iteration)
- The iterative version is preferred in interviews (O(1) space)
- Time: O(n), Space: O(1) iterative / O(n/k) recursive

---

## Problem 3: Palindrome Linked List (LC 234)

**Difficulty**: Easy  
**Pattern**: Find middle + reverse second half + compare

Determine if a singly linked list is a palindrome.

```python
def isPalindrome(head: Optional[ListNode]) -> bool:
    if not head or not head.next:
        return True

    # Step 1: Find middle (end of first half)
    slow = head
    fast = head
    while fast.next and fast.next.next:
        slow = slow.next
        fast = fast.next.next

    # Step 2: Reverse second half
    secondHalf = reverse(slow.next)

    # Step 3: Compare both halves
    p1 = head
    p2 = secondHalf
    result = True
    while p2 is not None:
        if p1.val != p2.val:
            result = False
            break
        p1 = p1.next
        p2 = p2.next

    # Step 4 (optional): Restore the list
    slow.next = reverse(secondHalf)

    return result


def reverse(head: Optional[ListNode]) -> Optional[ListNode]:
    prev = None
    while head:
        nxt = head.next
        head.next = prev
        prev = head
        head = nxt
    return prev
```

**Key Insights:**
- O(1) space solution uses: find middle + reverse + compare
- The slow pointer stops at the end of first half (for odd length, middle node is in first half)
- Restoring the list afterward is good practice (shows awareness of side effects)
- Alternative: O(n) space with stack or list, but interviewer expects O(1) space
- Time: O(n), Space: O(1)

---

## Problem 4: Reorder List (LC 143)

**Difficulty**: Medium  
**Pattern**: Find middle + reverse second half + interleave

Reorder: L0 -> Ln -> L1 -> Ln-1 -> L2 -> Ln-2 -> ...

```python
def reorderList(head: Optional[ListNode]) -> None:
    if not head or not head.next:
        return

    # Step 1: Find middle
    slow = head
    fast = head
    while fast.next and fast.next.next:
        slow = slow.next
        fast = fast.next.next

    # Step 2: Reverse second half
    second = reverse(slow.next)
    slow.next = None  # Cut first half

    # Step 3: Merge/interleave two halves
    first = head
    while second is not None:
        tmp1 = first.next
        tmp2 = second.next
        first.next = second
        second.next = tmp1
        first = tmp1
        second = tmp2
```

**Key Insights:**
- Combines three fundamental operations: find middle, reverse, merge
- Must cut the first half (slow.next = None) before merging
- During interleave, save both next pointers before rewiring
- This pattern (split + reverse + merge) appears in many problems
- Time: O(n), Space: O(1)

---

## Problem 5: Sort List (LC 148)

**Difficulty**: Medium  
**Pattern**: Merge sort on linked list

Sort a linked list in O(n log n) time and O(1) space (iterative bottom-up) or O(log n) space (recursive top-down).

### Top-Down (Recursive) - O(log n) space

```python
def sortList(head: Optional[ListNode]) -> Optional[ListNode]:
    if not head or not head.next:
        return head

    # Split into two halves
    slow = head
    fast = head.next  # Note: fast starts at head.next
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    mid = slow.next
    slow.next = None

    # Recursively sort both halves
    left = sortList(head)
    right = sortList(mid)

    # Merge sorted halves
    return merge(left, right)


def merge(l1: Optional[ListNode], l2: Optional[ListNode]) -> Optional[ListNode]:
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

### Bottom-Up (Iterative) - O(1) space

```python
def sortList(head: Optional[ListNode]) -> Optional[ListNode]:
    if not head or not head.next:
        return head

    # Get length
    length = 0
    curr = head
    while curr:
        length += 1
        curr = curr.next

    dummy = ListNode(0)
    dummy.next = head

    size = 1
    while size < length:
        prev = dummy
        curr = dummy.next

        while curr:
            # Get left sublist of 'size' nodes
            left = curr
            right = split(left, size)
            curr = split(right, size)  # curr points to remaining

            # Merge left and right, attach to prev
            prev = mergeAndGetTail(prev, left, right)
        size *= 2
    return dummy.next


# Splits list after 'n' nodes, returns head of second part
def split(head: Optional[ListNode], n: int) -> Optional[ListNode]:
    n -= 1
    while head and n > 0:
        head = head.next
        n -= 1
    if not head:
        return None
    second = head.next
    head.next = None
    return second


# Merges two lists, attaches to prev, returns tail of merged list
def mergeAndGetTail(prev: ListNode, l1: Optional[ListNode], l2: Optional[ListNode]) -> ListNode:
    curr = prev
    while l1 and l2:
        if l1.val <= l2.val:
            curr.next = l1
            l1 = l1.next
        else:
            curr.next = l2
            l2 = l2.next
        curr = curr.next
    curr.next = l1 if l1 else l2
    while curr.next:
        curr = curr.next
    return curr
```

**Key Insights:**
- Merge sort is ideal for linked lists (no random access needed, O(1) merge with pointer manipulation)
- Quick sort is poor for linked lists (partition requires random access for efficiency)
- Top-down: easier to implement, O(log n) stack space
- Bottom-up: true O(1) space, harder to implement correctly
- `fast = head.next` in finding middle ensures left half is smaller/equal for splitting
- Time: O(n log n), Space: O(1) bottom-up / O(log n) top-down

---

## Problem 6: Flatten a Multilevel Doubly Linked List (LC 430)

**Difficulty**: Medium  
**Pattern**: DFS/stack-based flattening

A multilevel doubly linked list has child pointers. Flatten it so all nodes are in a single level.

```python
# Definition
class Node:
    def __init__(self, val: int = 0, prev: "Node" = None, next: "Node" = None, child: "Node" = None):
        self.val = val
        self.prev = prev
        self.next = next
        self.child = child


# Iterative approach
def flatten(head: Optional[Node]) -> Optional[Node]:
    curr = head

    while curr:
        if curr.child:
            # Find the tail of the child list
            childTail = curr.child
            while childTail.next:
                childTail = childTail.next

            # Connect child tail to curr's next
            childTail.next = curr.next
            if curr.next:
                curr.next.prev = childTail

            # Connect curr to child
            curr.next = curr.child
            curr.child.prev = curr
            curr.child = None
        curr = curr.next

    return head


# Recursive approach
def flatten(head: Optional[Node]) -> Optional[Node]:
    flattenHelper(head)
    return head


def flattenHelper(head: Optional[Node]) -> Optional[Node]:
    curr = head
    last = None

    while curr:
        nxt = curr.next

        if curr.child:
            childLast = flattenHelper(curr.child)

            # Insert child list between curr and next
            curr.next = curr.child
            curr.child.prev = curr
            curr.child = None

            childLast.next = nxt
            if nxt:
                nxt.prev = childLast

            last = childLast
        else:
            last = curr
        curr = nxt

    return last  # Return tail of this level
```

**Key Insights:**
- Iterative: for each node with a child, find child's tail, splice child list inline
- The iterative approach naturally handles nested children (they become regular next pointers)
- Must set `curr.child = None` after flattening
- Must handle doubly-linked pointer updates (prev pointers)
- Time: O(n) where n is total nodes across all levels, Space: O(1) iterative

---

## Summary Table

| Problem | Core Technique | Time | Space |
|---------|---------------|------|-------|
| Reverse Between | Insert-at-front partial reversal | O(n) | O(1) |
| k-Group Reverse | Count + reverse groups | O(n) | O(1) |
| Palindrome LL | Middle + reverse + compare | O(n) | O(1) |
| Reorder List | Middle + reverse + interleave | O(n) | O(1) |
| Sort List | Merge sort | O(n log n) | O(1)* |
| Flatten Multilevel | Find child tail + splice | O(n) | O(1) |

*Bottom-up merge sort achieves true O(1) space.

## Pattern: The "Split-Reverse-Merge" Trio

Many problems combine these three operations:
1. **Split**: Use fast/slow to find the middle
2. **Reverse**: Reverse one (or both) halves
3. **Merge/Compare**: Combine the halves (interleave, compare, etc.)

Problems using this pattern: Palindrome LL, Reorder List, Sort List.
