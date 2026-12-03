# Linked List Fundamentals

## ListNode Struct

### Singly Linked List

```java
class ListNode {
    int val;
    ListNode next;
    ListNode() { val = 0; next = null; }
    ListNode(int x) { val = x; next = null; }
    ListNode(int x, ListNode next) { val = x; this.next = next; }
}
```

### Doubly Linked List

```java
class DListNode {
    int val;
    DListNode prev;
    DListNode next;
    DListNode() { val = 0; prev = null; next = null; }
    DListNode(int x) { val = x; prev = null; next = null; }
}
```

## Singly vs Doubly Linked Lists

| Property | Singly Linked | Doubly Linked |
|----------|--------------|---------------|
| Space per node | Less (1 pointer) | More (2 pointers) |
| Traverse backward | Not possible | O(1) per step |
| Delete given node | Need prev pointer | O(1) with node ref |
| Use cases | Most problems | LRU cache, browser history |

**Interview rule of thumb**: Use singly linked unless the problem requires backward traversal or O(1) deletion of arbitrary nodes.

## The Dummy Node Pattern

The most important technique for linked list problems. A dummy node eliminates edge cases when the head might change.

```java
ListNode someOperation(ListNode head) {
    ListNode dummy = new ListNode(0);
    dummy.next = head;
    ListNode prev = dummy;

    // Operations here - prev always has a valid node
    // No special case needed for head deletion/insertion

    return dummy.next;  // New head
}
```

**When to use a dummy node:**
- When the head node might be deleted
- When inserting before the head
- When building a new list from scratch
- When merging/partitioning lists

## Iteration Template

### Basic traversal

```java
ListNode curr = head;
while (curr != null) {
    // Process curr.val
    curr = curr.next;
}
```

### Traversal with previous pointer

```java
ListNode prev = null;
ListNode curr = head;
while (curr != null) {
    // Process curr with access to prev
    prev = curr;
    curr = curr.next;
}
```

### Safe deletion during traversal

```java
ListNode dummy = new ListNode(0);
dummy.next = head;
ListNode prev = dummy;
ListNode curr = head;

while (curr != null) {
    if (shouldDelete(curr)) {
        prev.next = curr.next;
        // curr is effectively removed
        curr = curr.next;
    } else {
        prev = curr;
        curr = curr.next;
    }
}
return dummy.next;
```

## When to Use a Linked List

**Good fit:**
- Frequent insertions/deletions at arbitrary positions (with reference to node)
- Unknown size, growing/shrinking collection
- Need O(1) insertion at both ends (with tail pointer)
- Implementing stacks, queues, LRU caches
- Problems where you need to splice/rearrange portions

**Poor fit:**
- Need random access by index
- Need cache-friendly sequential access
- Binary search required
- Small, fixed-size collections (array is simpler)

## Key Operations

### 1. Insert After a Node - O(1)

```java
void insertAfter(ListNode node, int val) {
    ListNode newNode = new ListNode(val);
    newNode.next = node.next;
    node.next = newNode;
}
```

### 2. Delete Next Node - O(1)

```java
void deleteNext(ListNode node) {
    if (node.next == null) return;
    ListNode toDelete = node.next;
    node.next = toDelete.next;
    // no `delete` in Java: the unlinked node is reclaimed by the garbage collector
}
```

### 3. Reverse a Linked List - O(n)

```java
ListNode reverse(ListNode head) {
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

### 4. Find Middle Node - O(n)

```java
// Returns the first middle for even-length lists
ListNode findMiddle(ListNode head) {
    ListNode slow = head;
    ListNode fast = head;
    while (fast.next != null && fast.next.next != null) {
        slow = slow.next;
        fast = fast.next.next;
    }
    return slow;
}
```

### 5. Detect Cycle - O(n)

```java
boolean hasCycle(ListNode head) {
    ListNode slow = head;
    ListNode fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) return true;
    }
    return false;
}
```

### 6. Find Cycle Start - O(n)

```java
ListNode detectCycle(ListNode head) {
    ListNode slow = head;
    ListNode fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) {
            // Reset one pointer to head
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

## Critical Edge Cases to Always Check

1. **Empty list** (`head == null`)
2. **Single node** (`head.next == null`)
3. **Two nodes** (many pointer operations need at least 2)
4. **Operations on head** (use dummy node)
5. **Operations on tail** (check for null before accessing next)
6. **Cycle in list** (fast/slow pointer won't terminate in basic traversal)

## Memory Management Note

In interviews, you typically don't need to worry about freeing memory. However, mentioning it shows awareness:

```java
// Java is garbage collected: once a node is unlinked (no references left), it is reclaimed.
ListNode toDelete = node;
node = node.next;
toDelete = null;  // Optional: drop the reference; mention GC awareness in interviews
```

In production Java, the garbage collector reclaims unlinked nodes; watch for lingering references (e.g. in caches or maps) that keep them alive.
