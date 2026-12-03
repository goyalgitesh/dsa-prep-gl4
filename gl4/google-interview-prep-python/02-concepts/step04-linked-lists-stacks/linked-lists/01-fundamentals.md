# Linked List Fundamentals

## ListNode Struct

### Singly Linked List

```python
class ListNode:
    def __init__(self, val: int = 0, next: "ListNode | None" = None):
        self.val = val
        self.next = next
```

### Doubly Linked List

```python
class DListNode:
    def __init__(self, val: int = 0):
        self.val = val
        self.prev: "DListNode | None" = None
        self.next: "DListNode | None" = None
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

```python
def some_operation(head: "ListNode | None") -> "ListNode | None":
    dummy = ListNode(0)
    dummy.next = head
    prev = dummy

    # Operations here - prev always has a valid node
    # No special case needed for head deletion/insertion

    return dummy.next  # New head
```

**When to use a dummy node:**
- When the head node might be deleted
- When inserting before the head
- When building a new list from scratch
- When merging/partitioning lists

## Iteration Template

### Basic traversal

```python
curr = head
while curr is not None:
    # Process curr.val
    curr = curr.next
```

### Traversal with previous pointer

```python
prev = None
curr = head
while curr is not None:
    # Process curr with access to prev
    prev = curr
    curr = curr.next
```

### Safe deletion during traversal

```python
dummy = ListNode(0)
dummy.next = head
prev = dummy
curr = head

while curr is not None:
    if should_delete(curr):
        prev.next = curr.next
        # curr is effectively removed
        curr = curr.next
    else:
        prev = curr
        curr = curr.next

return dummy.next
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

```python
def insert_after(node: ListNode, val: int) -> None:
    new_node = ListNode(val)
    new_node.next = node.next
    node.next = new_node
```

### 2. Delete Next Node - O(1)

```python
def delete_next(node: ListNode) -> None:
    if node.next is None:
        return
    to_delete = node.next
    node.next = to_delete.next
    # no explicit delete: the garbage collector reclaims to_delete
```

### 3. Reverse a Linked List - O(n)

```python
def reverse(head: "ListNode | None") -> "ListNode | None":
    prev = None
    curr = head
    while curr is not None:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    return prev
```

### 4. Find Middle Node - O(n)

```python
# Returns the first middle for even-length lists
def find_middle(head: ListNode) -> ListNode:
    slow = head
    fast = head
    while fast.next is not None and fast.next.next is not None:
        slow = slow.next
        fast = fast.next.next
    return slow
```

### 5. Detect Cycle - O(n)

```python
def has_cycle(head: "ListNode | None") -> bool:
    slow = head
    fast = head
    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False
```

### 6. Find Cycle Start - O(n)

```python
def detect_cycle(head: "ListNode | None") -> "ListNode | None":
    slow = head
    fast = head
    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            # Reset one pointer to head
            slow = head
            while slow is not fast:
                slow = slow.next
                fast = fast.next
            return slow
    return None
```

## Critical Edge Cases to Always Check

1. **Empty list** (`head is None`)
2. **Single node** (`head.next is None`)
3. **Two nodes** (many pointer operations need at least 2)
4. **Operations on head** (use dummy node)
5. **Operations on tail** (check for None before accessing next)
6. **Cycle in list** (fast/slow pointer won't terminate in basic traversal)

## Memory Management Note

In interviews, you typically don't need to worry about freeing memory. However, mentioning it shows awareness:

```python
# If you need to delete nodes: just drop the references.
to_delete = node
node = node.next
del to_delete  # Python is garbage-collected; mention this awareness in interviews
```

In Python, memory is garbage-collected, so there is no manual `delete`; avoid reference cycles (e.g. use `weakref` for `prev` pointers) in long-lived doubly linked lists.
