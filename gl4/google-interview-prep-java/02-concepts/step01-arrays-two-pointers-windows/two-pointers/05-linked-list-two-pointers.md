# Two Pointers - Linked List Problems (Fast-Slow)

## Problem 1: Linked List Cycle (LC 141)

**Problem**: Detect if linked list has a cycle.

**Pattern**: Fast-slow — if they meet, there's a cycle.

```java
class Solution {
    public boolean hasCycle(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) return true;
        }
        return false;
    }
}
```

**Why it works**: Fast moves 2 steps, slow moves 1. If there's a cycle, fast will eventually lap slow. The gap closes by 1 each iteration.

---

## Problem 2: Linked List Cycle II (LC 142)

**Problem**: Find the node where the cycle begins.

**Pattern**: After fast and slow meet, reset one to head. Both move at speed 1 — they meet at cycle start.

```java
class Solution {
    public ListNode detectCycle(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) {
                slow = head;
                while (slow != fast) {
                    slow = slow.next;
                    fast = fast.next;
                }
                return slow;
            }
        }
        return null;
    }
}
```

**Math**: Let distance to cycle start = a, meeting point from cycle start = b, remaining cycle = c. At meeting: slow traveled a+b, fast traveled a+b+b+c = a+2b+c. Since fast = 2×slow: a+2b+c = 2(a+b) → c = a. So from meeting point, walking a steps reaches cycle start.

---

## Problem 3: Middle of the Linked List (LC 876)

**Problem**: Return middle node (second middle for even length).

**Pattern**: Fast moves 2, slow moves 1. When fast reaches end, slow is at middle.

```java
class Solution {
    public ListNode middleNode(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }
        return slow;
    }
}
```

---

## Problem 4: Remove Nth Node From End of List (LC 19)

**Problem**: Remove the nth node from end in one pass.

**Pattern**: Two pointers with n-gap. When fast reaches end, slow is at the node before target.

```java
class Solution {
    public ListNode removeNthFromEnd(ListNode head, int n) {
        ListNode dummy = new ListNode(0);
        dummy.next = head;
        ListNode fast = dummy, slow = dummy;
        
        for (int i = 0; i <= n; i++) fast = fast.next;
        
        while (fast != null) {
            slow = slow.next;
            fast = fast.next;
        }
        
        // no explicit delete in Java: the unlinked node is garbage collected
        slow.next = slow.next.next;
        return dummy.next;
    }
}
```

---

## Problem 5: Reorder List (LC 143)

**Problem**: Reorder L0→L1→...→Ln to L0→Ln→L1→Ln-1→...

**Pattern**: Find middle + reverse second half + merge alternating

```java
class Solution {
    public void reorderList(ListNode head) {
        if (head == null || head.next == null) return;
        
        // Find middle
        ListNode slow = head, fast = head;
        while (fast.next != null && fast.next.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }
        
        // Reverse second half
        ListNode second = reverse(slow.next);
        slow.next = null;
        
        // Merge alternating
        ListNode first = head;
        while (second != null) {
            ListNode tmp1 = first.next;
            ListNode tmp2 = second.next;
            first.next = second;
            second.next = tmp1;
            first = tmp1;
            second = tmp2;
        }
    }
    
    private ListNode reverse(ListNode head) {
        ListNode prev = null, curr = head;
        while (curr != null) {
            ListNode next = curr.next;
            curr.next = prev;
            prev = curr;
            curr = next;
        }
        return prev;
    }
}
```

---

## Problem 6: Palindrome Linked List (LC 234)

**Problem**: Check if linked list is a palindrome in O(1) space.

**Pattern**: Find middle + reverse second half + compare

```java
class Solution {
    public boolean isPalindrome(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }
        
        // Reverse second half
        ListNode prev = null, curr = slow;
        while (curr != null) {
            ListNode next = curr.next;
            curr.next = prev;
            prev = curr;
            curr = next;
        }
        
        // Compare
        ListNode p1 = head, p2 = prev;
        while (p2 != null) {
            if (p1.val != p2.val) return false;
            p1 = p1.next;
            p2 = p2.next;
        }
        return true;
    }
}
```

---

## Problem 7: Intersection of Two Linked Lists (LC 160)

**Problem**: Find the node where two linked lists intersect.

**Pattern**: Two pointers that switch to the other head at the end. They meet at intersection or both reach null.

```java
class Solution {
    public ListNode getIntersectionNode(ListNode headA, ListNode headB) {
        ListNode a = headA, b = headB;
        while (a != b) {
            a = (a != null) ? a.next : headB;
            b = (b != null) ? b.next : headA;
        }
        return a;
    }
}
```

**Why it works**: Pointer a travels: `lenA + lenCommon + (lenB - lenCommon)` = lenA + lenB. Pointer b travels: `lenB + lenCommon + (lenA - lenCommon)` = lenA + lenB. They traverse equal distances, so they synchronize at the intersection.
