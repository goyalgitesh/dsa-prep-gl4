# Linked List Fundamentals

## ListNode Struct

### Singly Linked List

```cpp
struct ListNode {
    int val;
    ListNode* next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int x) : val(x), next(nullptr) {}
    ListNode(int x, ListNode* next) : val(x), next(next) {}
};
```

### Doubly Linked List

```cpp
struct DListNode {
    int val;
    DListNode* prev;
    DListNode* next;
    DListNode() : val(0), prev(nullptr), next(nullptr) {}
    DListNode(int x) : val(x), prev(nullptr), next(nullptr) {}
};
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

```cpp
ListNode* someOperation(ListNode* head) {
    ListNode dummy(0);
    dummy.next = head;
    ListNode* prev = &dummy;
    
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

```cpp
ListNode* curr = head;
while (curr != nullptr) {
    // Process curr->val
    curr = curr->next;
}
```

### Traversal with previous pointer

```cpp
ListNode* prev = nullptr;
ListNode* curr = head;
while (curr != nullptr) {
    // Process curr with access to prev
    prev = curr;
    curr = curr->next;
}
```

### Safe deletion during traversal

```cpp
ListNode dummy(0);
dummy.next = head;
ListNode* prev = &dummy;
ListNode* curr = head;

while (curr != nullptr) {
    if (shouldDelete(curr)) {
        prev->next = curr->next;
        // curr is effectively removed
        curr = curr->next;
    } else {
        prev = curr;
        curr = curr->next;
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

```cpp
void insertAfter(ListNode* node, int val) {
    ListNode* newNode = new ListNode(val);
    newNode->next = node->next;
    node->next = newNode;
}
```

### 2. Delete Next Node - O(1)

```cpp
void deleteNext(ListNode* node) {
    if (node->next == nullptr) return;
    ListNode* toDelete = node->next;
    node->next = toDelete->next;
    delete toDelete;
}
```

### 3. Reverse a Linked List - O(n)

```cpp
ListNode* reverse(ListNode* head) {
    ListNode* prev = nullptr;
    ListNode* curr = head;
    while (curr != nullptr) {
        ListNode* next = curr->next;
        curr->next = prev;
        prev = curr;
        curr = next;
    }
    return prev;
}
```

### 4. Find Middle Node - O(n)

```cpp
// Returns the first middle for even-length lists
ListNode* findMiddle(ListNode* head) {
    ListNode* slow = head;
    ListNode* fast = head;
    while (fast->next != nullptr && fast->next->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
    }
    return slow;
}
```

### 5. Detect Cycle - O(n)

```cpp
bool hasCycle(ListNode* head) {
    ListNode* slow = head;
    ListNode* fast = head;
    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) return true;
    }
    return false;
}
```

### 6. Find Cycle Start - O(n)

```cpp
ListNode* detectCycle(ListNode* head) {
    ListNode* slow = head;
    ListNode* fast = head;
    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) {
            // Reset one pointer to head
            slow = head;
            while (slow != fast) {
                slow = slow->next;
                fast = fast->next;
            }
            return slow;
        }
    }
    return nullptr;
}
```

## Critical Edge Cases to Always Check

1. **Empty list** (`head == nullptr`)
2. **Single node** (`head->next == nullptr`)
3. **Two nodes** (many pointer operations need at least 2)
4. **Operations on head** (use dummy node)
5. **Operations on tail** (check for nullptr before accessing next)
6. **Cycle in list** (fast/slow pointer won't terminate in basic traversal)

## Memory Management Note

In interviews, you typically don't need to worry about freeing memory. However, mentioning it shows awareness:

```cpp
// If you need to delete nodes:
ListNode* toDelete = node;
node = node->next;
delete toDelete;  // Mention this awareness in interviews
```

In production C++, prefer `std::unique_ptr<ListNode>` or container-managed memory.
