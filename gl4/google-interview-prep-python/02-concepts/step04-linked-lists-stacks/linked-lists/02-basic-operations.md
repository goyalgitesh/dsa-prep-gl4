# Basic Operations - 8 Problems

## Problem 1: Add Two Numbers (LC 2)

**Difficulty**: Medium  
**Pattern**: Dummy node + carry propagation

You are given two non-empty linked lists representing two non-negative integers. The digits are stored in reverse order. Add the two numbers and return the sum as a linked list.

```python
def addTwoNumbers(l1: Optional[ListNode], l2: Optional[ListNode]) -> Optional[ListNode]:
    dummy = ListNode(0)
    curr = dummy
    carry = 0

    while l1 or l2 or carry:
        total = carry
        if l1:
            total += l1.val
            l1 = l1.next
        if l2:
            total += l2.val
            l2 = l2.next

        carry = total // 10
        curr.next = ListNode(total % 10)
        curr = curr.next

    return dummy.next
```

**Key Insights:**
- Dummy node simplifies building the result list
- Handle different lengths by treating missing nodes as 0
- Don't forget the final carry (e.g., 5 + 5 = 10)
- Time: O(max(m,n)), Space: O(max(m,n))

---

## Problem 2: Remove Nth Node From End of List (LC 19)

**Difficulty**: Medium  
**Pattern**: Two-pointer with gap

Given the head of a linked list, remove the nth node from the end and return its head.

```python
def removeNthFromEnd(head: Optional[ListNode], n: int) -> Optional[ListNode]:
    dummy = ListNode(0)
    dummy.next = head
    fast = dummy
    slow = dummy

    # Advance fast by n+1 steps so gap between slow and fast is n
    for _ in range(n + 1):
        fast = fast.next

    # Move both until fast reaches end
    while fast is not None:
        slow = slow.next
        fast = fast.next

    # slow.next is the node to remove (garbage collected; no explicit delete)
    slow.next = slow.next.next

    return dummy.next
```

**Key Insights:**
- Dummy node handles case where head is removed (n == length)
- Gap of n+1 means when fast hits null, slow is at the node BEFORE target
- Single pass solution: O(n) time, O(1) space
- Could also do two passes (count length first) - simpler but slower

---

## Problem 3: Delete Node in a Linked List (LC 237)

**Difficulty**: Medium  
**Pattern**: Copy-and-delete trick

You are given only the node to be deleted (not the head). Delete it from the linked list.

```python
def deleteNode(node: ListNode) -> None:
    # Copy next node's value, then skip next node (GC frees it; no explicit delete)
    node.val = node.next.val
    node.next = node.next.next
```

**Key Insights:**
- Cannot actually delete the given node (no access to previous)
- Instead, copy the NEXT node's value into current, then delete next
- This only works because the node is guaranteed not to be the tail
- Time: O(1), Space: O(1)
- Interview discussion point: this changes node identity, problematic if other pointers reference the deleted node

---

## Problem 4: Odd Even Linked List (LC 328)

**Difficulty**: Medium  
**Pattern**: Two-list partition with reconnection

Group all odd-indexed nodes together followed by even-indexed nodes. First node is index 1 (odd).

```python
def oddEvenList(head: Optional[ListNode]) -> Optional[ListNode]:
    if not head or not head.next:
        return head

    odd = head
    even = head.next
    evenHead = even

    while even is not None and even.next is not None:
        odd.next = even.next
        odd = odd.next
        even.next = odd.next
        even = even.next

    odd.next = evenHead  # Connect odd list to even list
    return head
```

**Key Insights:**
- Maintain two separate chains (odd-indexed and even-indexed)
- Save the head of even chain to connect at the end
- The while condition checks even (not odd) because even is always ahead
- Time: O(n), Space: O(1) - rearranges in place

---

## Problem 5: Design Linked List (LC 707)

**Difficulty**: Medium  
**Pattern**: Full implementation with dummy nodes

Design a linked list that supports: get(index), addAtHead(val), addAtTail(val), addAtIndex(index, val), deleteAtIndex(index).

```python
class MyLinkedList:
    class Node:
        def __init__(self, val: int):
            self.val = val
            self.next = None

    def __init__(self):
        self.dummy = MyLinkedList.Node(0)
        self.size = 0

    def get(self, index: int) -> int:
        if index < 0 or index >= self.size:
            return -1
        curr = self.dummy.next
        for _ in range(index):
            curr = curr.next
        return curr.val

    def addAtHead(self, val: int) -> None:
        self.addAtIndex(0, val)

    def addAtTail(self, val: int) -> None:
        self.addAtIndex(self.size, val)

    def addAtIndex(self, index: int, val: int) -> None:
        if index < 0 or index > self.size:
            return
        prev = self.dummy
        for _ in range(index):
            prev = prev.next
        newNode = MyLinkedList.Node(val)
        newNode.next = prev.next
        prev.next = newNode
        self.size += 1

    def deleteAtIndex(self, index: int) -> None:
        if index < 0 or index >= self.size:
            return
        prev = self.dummy
        for _ in range(index):
            prev = prev.next
        prev.next = prev.next.next  # removed node is garbage collected
        self.size -= 1
```

**Key Insights:**
- Dummy head eliminates all edge cases for head operations
- Track size to validate indices in O(1)
- addAtHead and addAtTail are special cases of addAtIndex
- For interviews: mention that a doubly-linked version with tail pointer gives O(1) tail operations

---

## Problem 6: Rotate List (LC 61)

**Difficulty**: Medium  
**Pattern**: Make circular, then break at new position

Given the head of a linked list, rotate the list to the right by k places.

```python
def rotateRight(head: Optional[ListNode], k: int) -> Optional[ListNode]:
    if not head or not head.next or k == 0:
        return head

    # Find length and tail
    length = 1
    tail = head
    while tail.next:
        tail = tail.next
        length += 1

    k = k % length
    if k == 0:
        return head

    # Make circular
    tail.next = head

    # Find new tail: (length - k) steps from current head
    newTail = head
    for _ in range(length - k - 1):
        newTail = newTail.next

    newHead = newTail.next
    newTail.next = None

    return newHead
```

**Key Insights:**
- k can be larger than list length, so take k % len
- Making the list circular simplifies finding the break point
- The new head is at position (len - k) from the original head
- Time: O(n), Space: O(1)

---

## Problem 7: Swap Nodes in Pairs (LC 24)

**Difficulty**: Medium  
**Pattern**: Iterative pointer swap with dummy node

Given a linked list, swap every two adjacent nodes and return its head.

```python
# Iterative approach
def swapPairs(head: Optional[ListNode]) -> Optional[ListNode]:
    dummy = ListNode(0)
    dummy.next = head
    prev = dummy

    while prev.next is not None and prev.next.next is not None:
        first = prev.next
        second = prev.next.next

        # Swap
        first.next = second.next
        second.next = first
        prev.next = second

        prev = first  # Move prev to the end of swapped pair

    return dummy.next


# Recursive approach (elegant but uses O(n) stack space)
def swapPairsRecursive(head: Optional[ListNode]) -> Optional[ListNode]:
    if not head or not head.next:
        return head

    second = head.next
    head.next = swapPairsRecursive(second.next)
    second.next = head

    return second
```

**Key Insights:**
- Dummy node needed because head changes
- Track three pointers: prev, first, second
- After swap, first becomes the tail of the pair (so it becomes next prev)
- Recursive solution is cleaner but uses O(n/2) stack space
- This is a special case of "reverse in k-groups" where k=2

---

## Problem 8: Delete the Middle Node of a Linked List (LC 2095)

**Difficulty**: Medium  
**Pattern**: Fast/slow pointer to find middle, then delete

Delete the middle node (floor(n/2)-th node, 0-indexed) and return the head.

```python
def deleteMiddle(head: Optional[ListNode]) -> Optional[ListNode]:
    if not head.next:
        return None  # Single node

    slow = head
    fast = head.next.next  # Start fast 2 ahead

    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next

    # slow is the node BEFORE middle
    slow.next = slow.next.next  # removed node is garbage collected

    return head


# Alternative: using dummy node
def deleteMiddleV2(head: Optional[ListNode]) -> Optional[ListNode]:
    dummy = ListNode(0)
    dummy.next = head
    slow = dummy
    fast = head

    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next

    slow.next = slow.next.next
    return dummy.next
```

**Key Insights:**
- Need slow to stop ONE BEFORE the middle so we can delete middle
- Two approaches: start fast ahead, or use dummy node for slow
- Edge case: single node list returns None
- Time: O(n), Space: O(1)

---

## Summary Table

| Problem | Key Pattern | Time | Space |
|---------|------------|------|-------|
| Add Two Numbers | Dummy + carry | O(max(m,n)) | O(max(m,n)) |
| Remove Nth From End | Two-pointer gap | O(n) | O(1) |
| Delete Node | Copy trick | O(1) | O(1) |
| Odd Even LL | Split and reconnect | O(n) | O(1) |
| Design LL | Dummy + size tracking | O(n) per op | O(1) per op |
| Rotate List | Circular then break | O(n) | O(1) |
| Swap Pairs | Prev + pair swap | O(n) | O(1) |
| Delete Middle | Fast/slow | O(n) | O(1) |
