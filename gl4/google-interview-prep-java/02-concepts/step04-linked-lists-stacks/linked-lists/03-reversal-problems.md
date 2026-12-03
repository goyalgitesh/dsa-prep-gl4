# Reversal Problems - 6 Problems

Reversal is arguably the most important linked list technique. These problems build from simple reversal to complex multi-step operations.

## Problem 1: Reverse Linked List II (LC 92)

**Difficulty**: Medium  
**Pattern**: Partial reversal with boundary tracking

Reverse the nodes of the list from position `left` to position `right` (1-indexed).

```java
public ListNode reverseBetween(ListNode head, int left, int right) {
    ListNode dummy = new ListNode(0);
    dummy.next = head;

    // Step 1: Find the node before the reversal starts
    ListNode prev = dummy;
    for (int i = 1; i < left; i++) {
        prev = prev.next;
    }

    // Step 2: Reverse the sublist using "insert at front" technique
    ListNode curr = prev.next;
    for (int i = 0; i < right - left; i++) {
        ListNode nextNode = curr.next;
        curr.next = nextNode.next;
        nextNode.next = prev.next;
        prev.next = nextNode;
    }

    return dummy.next;
}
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

```java
public ListNode reverseKGroup(ListNode head, int k) {
    ListNode dummy = new ListNode(0);
    dummy.next = head;
    ListNode groupPrev = dummy;

    while (true) {
        // Check if there are k nodes remaining
        ListNode kth = groupPrev;
        for (int i = 0; i < k; i++) {
            kth = kth.next;
            if (kth == null) return dummy.next;
        }

        ListNode groupNext = kth.next;

        // Reverse k nodes
        ListNode prev = groupNext;  // Important: prev starts at groupNext
        ListNode curr = groupPrev.next;
        while (curr != groupNext) {
            ListNode next = curr.next;
            curr.next = prev;
            prev = curr;
            curr = next;
        }

        // Connect: groupPrev -> reversed group
        ListNode newGroupTail = groupPrev.next;  // Was first, now last
        groupPrev.next = kth;  // kth is now the first of reversed group
        groupPrev = newGroupTail;  // Move to end for next iteration
    }
}
```

**Alternative: Recursive approach**

```java
public ListNode reverseKGroup(ListNode head, int k) {
    // Check if k nodes exist
    ListNode curr = head;
    int count = 0;
    while (curr != null && count < k) {
        curr = curr.next;
        count++;
    }
    if (count < k) return head;

    // Reverse first k nodes
    ListNode prev = null;
    curr = head;
    for (int i = 0; i < k; i++) {
        ListNode next = curr.next;
        curr.next = prev;
        prev = curr;
        curr = next;
    }

    // head is now tail of reversed group; connect to next group's result
    head.next = reverseKGroup(curr, k);
    return prev;
}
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

```java
public boolean isPalindrome(ListNode head) {
    if (head == null || head.next == null) return true;

    // Step 1: Find middle (end of first half)
    ListNode slow = head;
    ListNode fast = head;
    while (fast.next != null && fast.next.next != null) {
        slow = slow.next;
        fast = fast.next.next;
    }

    // Step 2: Reverse second half
    ListNode secondHalf = reverse(slow.next);

    // Step 3: Compare both halves
    ListNode p1 = head;
    ListNode p2 = secondHalf;
    boolean result = true;
    while (p2 != null) {
        if (p1.val != p2.val) {
            result = false;
            break;
        }
        p1 = p1.next;
        p2 = p2.next;
    }

    // Step 4 (optional): Restore the list
    slow.next = reverse(secondHalf);

    return result;
}

public ListNode reverse(ListNode head) {
    ListNode prev = null;
    while (head != null) {
        ListNode next = head.next;
        head.next = prev;
        prev = head;
        head = next;
    }
    return prev;
}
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

```java
public void reorderList(ListNode head) {
    if (head == null || head.next == null) return;

    // Step 1: Find middle
    ListNode slow = head;
    ListNode fast = head;
    while (fast.next != null && fast.next.next != null) {
        slow = slow.next;
        fast = fast.next.next;
    }

    // Step 2: Reverse second half
    ListNode second = reverse(slow.next);
    slow.next = null;  // Cut first half

    // Step 3: Merge/interleave two halves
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
```

**Key Insights:**
- Combines three fundamental operations: find middle, reverse, merge
- Must cut the first half (`slow.next = null`) before merging
- During interleave, save both next pointers before rewiring
- This pattern (split + reverse + merge) appears in many problems
- Time: O(n), Space: O(1)

---

## Problem 5: Sort List (LC 148)

**Difficulty**: Medium  
**Pattern**: Merge sort on linked list

Sort a linked list in O(n log n) time and O(1) space (iterative bottom-up) or O(log n) space (recursive top-down).

### Top-Down (Recursive) - O(log n) space

```java
public ListNode sortList(ListNode head) {
    if (head == null || head.next == null) return head;

    // Split into two halves
    ListNode slow = head;
    ListNode fast = head.next;  // Note: fast starts at head.next
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
    }
    ListNode mid = slow.next;
    slow.next = null;

    // Recursively sort both halves
    ListNode left = sortList(head);
    ListNode right = sortList(mid);

    // Merge sorted halves
    return merge(left, right);
}

public ListNode merge(ListNode l1, ListNode l2) {
    ListNode dummy = new ListNode(0);
    ListNode curr = dummy;
    while (l1 != null && l2 != null) {
        if (l1.val <= l2.val) {
            curr.next = l1;
            l1 = l1.next;
        } else {
            curr.next = l2;
            l2 = l2.next;
        }
        curr = curr.next;
    }
    curr.next = (l1 != null) ? l1 : l2;
    return dummy.next;
}
```

### Bottom-Up (Iterative) - O(1) space

```java
public ListNode sortList(ListNode head) {
    if (head == null || head.next == null) return head;

    // Get length
    int length = 0;
    ListNode node = head;
    while (node != null) { length++; node = node.next; }

    ListNode dummy = new ListNode(0);
    dummy.next = head;

    for (int size = 1; size < length; size *= 2) {
        ListNode prev = dummy;
        ListNode curr = dummy.next;

        while (curr != null) {
            // Get left sublist of 'size' nodes
            ListNode left = curr;
            ListNode right = split(left, size);
            curr = split(right, size);  // curr points to remaining

            // Merge left and right, attach to prev
            prev = mergeAndGetTail(prev, left, right);
        }
    }
    return dummy.next;
}

// Splits list after 'n' nodes, returns head of second part
public ListNode split(ListNode head, int n) {
    while (head != null && --n > 0) head = head.next;
    if (head == null) return null;
    ListNode second = head.next;
    head.next = null;
    return second;
}

// Merges two lists, attaches to prev, returns tail of merged list
public ListNode mergeAndGetTail(ListNode prev, ListNode l1, ListNode l2) {
    ListNode curr = prev;
    while (l1 != null && l2 != null) {
        if (l1.val <= l2.val) {
            curr.next = l1;
            l1 = l1.next;
        } else {
            curr.next = l2;
            l2 = l2.next;
        }
        curr = curr.next;
    }
    curr.next = (l1 != null) ? l1 : l2;
    while (curr.next != null) curr = curr.next;
    return curr;
}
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

```java
// Definition
class Node {
    public int val;
    public Node prev;
    public Node next;
    public Node child;
}

// Iterative approach
public Node flatten(Node head) {
    Node curr = head;

    while (curr != null) {
        if (curr.child != null) {
            // Find the tail of the child list
            Node childTail = curr.child;
            while (childTail.next != null) {
                childTail = childTail.next;
            }

            // Connect child tail to curr's next
            childTail.next = curr.next;
            if (curr.next != null) {
                curr.next.prev = childTail;
            }

            // Connect curr to child
            curr.next = curr.child;
            curr.child.prev = curr;
            curr.child = null;
        }
        curr = curr.next;
    }

    return head;
}

// Recursive approach (named flattenRecursive since Java cannot overload on identical signatures)
public Node flattenRecursive(Node head) {
    flattenHelper(head);
    return head;
}

public Node flattenHelper(Node head) {
    Node curr = head;
    Node last = null;

    while (curr != null) {
        Node next = curr.next;

        if (curr.child != null) {
            Node childLast = flattenHelper(curr.child);

            // Insert child list between curr and next
            curr.next = curr.child;
            curr.child.prev = curr;
            curr.child = null;

            childLast.next = next;
            if (next != null) next.prev = childLast;

            last = childLast;
        } else {
            last = curr;
        }
        curr = next;
    }

    return last;  // Return tail of this level
}
```

**Key Insights:**
- Iterative: for each node with a child, find child's tail, splice child list inline
- The iterative approach naturally handles nested children (they become regular next pointers)
- Must set `curr.child = null` after flattening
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
