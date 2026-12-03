# Two-Pointer Problems - 6 Problems

The two-pointer technique is fundamental to linked list problems. These problems demonstrate various applications: cycle detection, intersection finding, partitioning, and more.

## Problem 1: Linked List Cycle II (LC 142)

**Difficulty**: Medium  
**Pattern**: Floyd's cycle detection algorithm

Given a linked list, return the node where the cycle begins. If no cycle, return null.

```java
public ListNode detectCycle(ListNode head) {
    ListNode slow = head;
    ListNode fast = head;

    // Phase 1: Detect cycle
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;

        if (slow == fast) {
            // Phase 2: Find cycle start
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
```

**Mathematical Proof (important for interviews):**
```
Let:
  a = distance from head to cycle start
  b = distance from cycle start to meeting point
  c = cycle length

When they meet:
  slow traveled: a + b
  fast traveled: a + b + n*c  (for some n >= 1)
  
Since fast travels 2x slow's distance:
  2(a + b) = a + b + n*c
  a + b = n*c
  a = n*c - b = (n-1)*c + (c - b)

This means: distance from head to cycle start (a) equals
distance from meeting point to cycle start going forward (c - b),
plus some full cycles.

So moving one pointer from head and one from meeting point at same speed,
they meet at cycle start.
```

**Key Insights:**
- Phase 1: fast moves 2x speed of slow; if cycle exists, they must meet
- Phase 2: reset slow to head, move both at same speed; they meet at cycle start
- Time: O(n), Space: O(1)
- Alternative: use hash set O(n) space - mention but implement O(1) version

---

## Problem 2: Copy List with Random Pointer (LC 138)

**Difficulty**: Medium  
**Pattern**: Interleave copies then separate

A linked list where each node has a `next` pointer and a `random` pointer to any node or null. Create a deep copy.

### Approach 1: Hash Map - O(n) space

```java
class Node {
    public int val;
    public Node next;
    public Node random;
    public Node(int v) { val = v; next = null; random = null; }
}

public Node copyRandomList(Node head) {
    if (head == null) return null;

    Map<Node, Node> map = new HashMap<>();  // original -> copy (identity-based since Node has no equals/hashCode)

    // First pass: create all nodes
    Node curr = head;
    while (curr != null) {
        map.put(curr, new Node(curr.val));
        curr = curr.next;
    }

    // Second pass: set next and random pointers
    curr = head;
    while (curr != null) {
        map.get(curr).next = map.get(curr.next);      // get(null) returns null, like C++ map[null] -> null
        map.get(curr).random = map.get(curr.random);
        curr = curr.next;
    }

    return map.get(head);
}
```

### Approach 2: Interleave - O(1) space

```java
public Node copyRandomList(Node head) {
    if (head == null) return null;

    // Step 1: Interleave copies: A -> A' -> B -> B' -> C -> C'
    Node curr = head;
    while (curr != null) {
        Node copy = new Node(curr.val);
        copy.next = curr.next;
        curr.next = copy;
        curr = copy.next;
    }

    // Step 2: Set random pointers for copies
    curr = head;
    while (curr != null) {
        if (curr.random != null) {
            curr.next.random = curr.random.next;  // copy's random = original's random's copy
        }
        curr = curr.next.next;
    }

    // Step 3: Separate the two lists
    Node dummy = new Node(0);
    Node copyTail = dummy;
    curr = head;
    while (curr != null) {
        Node copy = curr.next;
        curr.next = copy.next;  // Restore original
        copyTail.next = copy;
        copyTail = copy;
        curr = curr.next;
    }

    return dummy.next;
}
```

**Key Insights:**
- Hash map approach: simple, two passes, O(n) extra space
- Interleave approach: O(1) extra space, three passes
  1. Insert copy after each original node
  2. Use interleaved structure to set random pointers (original.random.next is the copy)
  3. Separate into two lists
- Must restore original list in step 3 (important for interview cleanliness)
- Time: O(n), Space: O(1) for interleave approach

---

## Problem 3: Intersection of Two Linked Lists (LC 160)

**Difficulty**: Easy  
**Pattern**: Two-pointer length equalization

Find the node where two singly linked lists intersect.

```java
public ListNode getIntersectionNode(ListNode headA, ListNode headB) {
    ListNode a = headA;
    ListNode b = headB;

    // When a reaches end, redirect to headB; when b reaches end, redirect to headA
    // They will meet at intersection or both become null
    while (a != b) {
        a = (a == null) ? headB : a.next;
        b = (b == null) ? headA : b.next;
    }

    return a;
}
```

**Why this works:**
```
List A:  a1 -> a2 -> c1 -> c2 -> c3
List B:  b1 -> b2 -> b3 -> c1 -> c2 -> c3

Pointer a travels: a1->a2->c1->c2->c3->null->b1->b2->b3->c1
Pointer b travels: b1->b2->b3->c1->c2->c3->null->a1->a2->c1

Both travel (lenA + lenB) total, meeting at intersection.
If no intersection, both become null simultaneously.
```

**Key Insights:**
- Each pointer traverses both lists, equalizing the path length
- If no intersection, they both reach null at the same time (after lenA + lenB steps)
- Alternative: compute lengths, advance the longer one by the difference, then walk together
- Time: O(m + n), Space: O(1)

---

## Problem 4: Partition List (LC 86)

**Difficulty**: Medium  
**Pattern**: Two-list partition with dummy nodes

Given a linked list and value x, partition it so all nodes less than x come before nodes >= x. Preserve relative order within each partition.

```java
public ListNode partition(ListNode head, int x) {
    ListNode lessHead = new ListNode(0), greaterHead = new ListNode(0);
    ListNode less = lessHead;
    ListNode greater = greaterHead;

    ListNode curr = head;
    while (curr != null) {
        if (curr.val < x) {
            less.next = curr;
            less = less.next;
        } else {
            greater.next = curr;
            greater = greater.next;
        }
        curr = curr.next;
    }

    // Connect the two partitions
    greater.next = null;  // CRITICAL: terminate the greater list
    less.next = greaterHead.next;

    return lessHead.next;
}
```

**Key Insights:**
- Build two separate lists: one for < x, one for >= x
- Dummy nodes for both lists avoid edge cases
- MUST set `greater.next = null` to avoid creating a cycle
- Relative order is preserved (stable partition)
- Time: O(n), Space: O(1)

---

## Problem 5: Remove Duplicates from Sorted List II (LC 82)

**Difficulty**: Medium  
**Pattern**: Dummy node with duplicate detection

Given a sorted linked list, delete ALL nodes that have duplicate numbers (leave only distinct numbers).

```java
public ListNode deleteDuplicates(ListNode head) {
    ListNode dummy = new ListNode(0);
    dummy.next = head;
    ListNode prev = dummy;

    while (prev.next != null) {
        ListNode curr = prev.next;

        // Check if curr has duplicates
        while (curr.next != null && curr.next.val == curr.val) {
            curr = curr.next;
        }

        if (curr == prev.next) {
            // No duplicates, move prev forward
            prev = prev.next;
        } else {
            // Duplicates found, skip all of them
            prev.next = curr.next;
        }
    }

    return dummy.next;
}
```

**Contrast with LC 83 (Remove Duplicates, keep one):**
```java
// LC 83: Keep one copy of each duplicate
public ListNode deleteDuplicates(ListNode head) {
    ListNode curr = head;
    while (curr != null && curr.next != null) {
        if (curr.val == curr.next.val) {
            curr.next = curr.next.next;
        } else {
            curr = curr.next;
        }
    }
    return head;
}
```

**Key Insights:**
- Dummy node essential because head might be a duplicate and get removed
- Inner while loop advances past ALL copies of the duplicate value
- Compare curr (after advancing) with prev.next to detect if duplicates existed
- List is sorted, so all duplicates are consecutive
- Time: O(n), Space: O(1)

---

## Problem 6: Add Two Numbers II (LC 445)

**Difficulty**: Medium  
**Pattern**: Reverse or stack-based addition

Numbers are stored in forward order (most significant digit first). Add them without modifying input lists.

### Approach 1: Using Stacks

```java
public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
    Deque<Integer> s1 = new ArrayDeque<>(), s2 = new ArrayDeque<>();

    while (l1 != null) { s1.push(l1.val); l1 = l1.next; }
    while (l2 != null) { s2.push(l2.val); l2 = l2.next; }

    int carry = 0;
    ListNode result = null;

    while (!s1.isEmpty() || !s2.isEmpty() || carry != 0) {
        int sum = carry;
        if (!s1.isEmpty()) { sum += s1.pop(); }
        if (!s2.isEmpty()) { sum += s2.pop(); }

        carry = sum / 10;
        ListNode node = new ListNode(sum % 10);
        node.next = result;  // Build result in reverse
        result = node;
    }

    return result;
}
```

### Approach 2: Reverse, Add, Reverse Back

```java
public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
    l1 = reverse(l1);
    l2 = reverse(l2);

    ListNode result = null;
    int carry = 0;

    while (l1 != null || l2 != null || carry != 0) {
        int sum = carry;
        if (l1 != null) { sum += l1.val; l1 = l1.next; }
        if (l2 != null) { sum += l2.val; l2 = l2.next; }

        carry = sum / 10;
        ListNode node = new ListNode(sum % 10);
        node.next = result;
        result = node;
    }

    return result;  // Already in correct order
}
```

**Key Insights:**
- Stack approach: O(n) space but does not modify input lists
- Reverse approach: O(1) extra space but modifies inputs (or reverse back after)
- Building result by prepending gives correct order without final reversal
- Follow-up: "Can you do it without modifying the input?" -> use stacks
- Time: O(max(m,n)), Space: O(m+n) for stacks / O(1) for reverse approach

---

## Summary Table

| Problem | Key Pattern | Time | Space |
|---------|------------|------|-------|
| Cycle II | Floyd's algorithm | O(n) | O(1) |
| Copy Random List | Interleave or hash map | O(n) | O(1)* |
| Intersection | Cross-traverse equalization | O(m+n) | O(1) |
| Partition List | Two-list split + connect | O(n) | O(1) |
| Remove Duplicates II | Prev + duplicate skip | O(n) | O(1) |
| Add Two Numbers II | Stack or reverse | O(max(m,n)) | O(m+n) |

*Interleave approach achieves O(1) extra space.

## Two-Pointer Variants in Linked Lists

1. **Fast/Slow (Floyd's)**: Cycle detection, finding middle
2. **Fixed Gap**: Remove nth from end (gap of n)
3. **Cross-Traverse**: Intersection (both pointers traverse both lists)
4. **Two-List Build**: Partition into separate lists, then reconnect
5. **Prev/Curr**: Track previous for deletion without dummy
