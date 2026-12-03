# Two Pointers - Linked List Problems (Fast-Slow)

## Problem 1: Linked List Cycle (LC 141)

**Problem**: Detect if linked list has a cycle.

**Pattern**: Fast-slow — if they meet, there's a cycle.

```python
class Solution:
    def hasCycle(self, head: Optional[ListNode]) -> bool:
        slow = fast = head
        while fast and fast.next:
            slow = slow.next
            fast = fast.next.next
            if slow is fast:
                return True
        return False
```

**Why it works**: Fast moves 2 steps, slow moves 1. If there's a cycle, fast will eventually lap slow. The gap closes by 1 each iteration.

---

## Problem 2: Linked List Cycle II (LC 142)

**Problem**: Find the node where the cycle begins.

**Pattern**: After fast and slow meet, reset one to head. Both move at speed 1 — they meet at cycle start.

```python
class Solution:
    def detectCycle(self, head: Optional[ListNode]) -> Optional[ListNode]:
        slow = fast = head
        while fast and fast.next:
            slow = slow.next
            fast = fast.next.next
            if slow is fast:
                slow = head
                while slow is not fast:
                    slow = slow.next
                    fast = fast.next
                return slow
        return None
```

**Math**: Let distance to cycle start = a, meeting point from cycle start = b, remaining cycle = c. At meeting: slow traveled a+b, fast traveled a+b+b+c = a+2b+c. Since fast = 2×slow: a+2b+c = 2(a+b) → c = a. So from meeting point, walking a steps reaches cycle start.

---

## Problem 3: Middle of the Linked List (LC 876)

**Problem**: Return middle node (second middle for even length).

**Pattern**: Fast moves 2, slow moves 1. When fast reaches end, slow is at middle.

```python
class Solution:
    def middleNode(self, head: Optional[ListNode]) -> Optional[ListNode]:
        slow = fast = head
        while fast and fast.next:
            slow = slow.next
            fast = fast.next.next
        return slow
```

---

## Problem 4: Remove Nth Node From End of List (LC 19)

**Problem**: Remove the nth node from end in one pass.

**Pattern**: Two pointers with n-gap. When fast reaches end, slow is at the node before target.

```python
class Solution:
    def removeNthFromEnd(self, head: Optional[ListNode], n: int) -> Optional[ListNode]:
        dummy = ListNode(0)
        dummy.next = head
        fast = slow = dummy

        for _ in range(n + 1):
            fast = fast.next

        while fast:
            slow = slow.next
            fast = fast.next

        slow.next = slow.next.next  # the removed node is garbage collected
        return dummy.next
```

---

## Problem 5: Reorder List (LC 143)

**Problem**: Reorder L0→L1→...→Ln to L0→Ln→L1→Ln-1→...

**Pattern**: Find middle + reverse second half + merge alternating

```python
class Solution:
    def reorderList(self, head: Optional[ListNode]) -> None:
        if not head or not head.next:
            return

        # Find middle
        slow = fast = head
        while fast.next and fast.next.next:
            slow = slow.next
            fast = fast.next.next

        # Reverse second half
        second = self.reverse(slow.next)
        slow.next = None

        # Merge alternating
        first = head
        while second:
            tmp1 = first.next
            tmp2 = second.next
            first.next = second
            second.next = tmp1
            first = tmp1
            second = tmp2

    def reverse(self, head: Optional[ListNode]) -> Optional[ListNode]:
        prev, curr = None, head
        while curr:
            nxt = curr.next
            curr.next = prev
            prev = curr
            curr = nxt
        return prev
```

---

## Problem 6: Palindrome Linked List (LC 234)

**Problem**: Check if linked list is a palindrome in O(1) space.

**Pattern**: Find middle + reverse second half + compare

```python
class Solution:
    def isPalindrome(self, head: Optional[ListNode]) -> bool:
        slow = fast = head
        while fast and fast.next:
            slow = slow.next
            fast = fast.next.next

        # Reverse second half
        prev, curr = None, slow
        while curr:
            nxt = curr.next
            curr.next = prev
            prev = curr
            curr = nxt

        # Compare
        p1, p2 = head, prev
        while p2:
            if p1.val != p2.val:
                return False
            p1 = p1.next
            p2 = p2.next
        return True
```

---

## Problem 7: Intersection of Two Linked Lists (LC 160)

**Problem**: Find the node where two linked lists intersect.

**Pattern**: Two pointers that switch to the other head at the end. They meet at intersection or both reach null.

```python
class Solution:
    def getIntersectionNode(self, headA: ListNode, headB: ListNode) -> Optional[ListNode]:
        a, b = headA, headB
        while a is not b:
            a = a.next if a else headB
            b = b.next if b else headA
        return a
```

**Why it works**: Pointer a travels: `lenA + lenCommon + (lenB - lenCommon)` = lenA + lenB. Pointer b travels: `lenB + lenCommon + (lenA - lenCommon)` = lenA + lenB. They traverse equal distances, so they synchronize at the intersection.
