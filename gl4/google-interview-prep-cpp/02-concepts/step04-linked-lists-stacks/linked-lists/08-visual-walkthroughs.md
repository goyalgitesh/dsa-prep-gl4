# Visual Walkthroughs

Pointer diagrams for the most important linked list operations. Use these to build intuition for how pointers move during each operation.

## 1. Reverse a Linked List

### Initial State
```
prev = nullptr
curr = 1

nullptr    1 -> 2 -> 3 -> 4 -> nullptr
  ^        ^
 prev     curr
```

### Step 1: Save next, reverse pointer
```
next = curr->next (= 2)
curr->next = prev (1 -> nullptr)
prev = curr (prev = 1)
curr = next (curr = 2)

nullptr <- 1    2 -> 3 -> 4 -> nullptr
           ^    ^
          prev curr
```

### Step 2
```
next = 3
2->next = 1
prev = 2, curr = 3

nullptr <- 1 <- 2    3 -> 4 -> nullptr
                ^    ^
               prev curr
```

### Step 3
```
next = 4
3->next = 2
prev = 3, curr = 4

nullptr <- 1 <- 2 <- 3    4 -> nullptr
                      ^    ^
                     prev curr
```

### Step 4
```
next = nullptr
4->next = 3
prev = 4, curr = nullptr

nullptr <- 1 <- 2 <- 3 <- 4    nullptr
                           ^       ^
                          prev   curr

Loop ends (curr == nullptr)
Return prev (= 4, new head)
```

### Memory Aid
```
Three pointers dance:
  SAVE -> REVERSE -> ADVANCE -> ADVANCE
  next = curr->next
  curr->next = prev
  prev = curr
  curr = next
```

---

## 2. Reverse Nodes in k-Group (k=3)

### Input: 1 -> 2 -> 3 -> 4 -> 5, k = 3

### Setup
```
dummy -> 1 -> 2 -> 3 -> 4 -> 5 -> nullptr
  ^
groupPrev

kth = node 3 (counted 3 from groupPrev)
groupNext = node 4
```

### Reversing Group [1, 2, 3] with prev starting at groupNext (4)

```
Initial:  prev=4, curr=1

Step 1: next=2, 1->next=4, prev=1, curr=2
        4 <- 1    2 -> 3 -> 4     (1 now points to 4)
             ^    ^
           prev  curr

Step 2: next=3, 2->next=1, prev=2, curr=3
        4 <- 1 <- 2    3 -> 4
                   ^    ^
                 prev  curr

Step 3: next=4, 3->next=2, prev=3, curr=4 (== groupNext, STOP)
        4 <- 1 <- 2 <- 3
                        ^
                      prev (= kth)

Reconnect:
  groupPrev->next = kth (dummy->next = 3)
  groupPrev = old first (= 1, now tail of reversed group)
```

### After First Group
```
dummy -> 3 -> 2 -> 1 -> 4 -> 5 -> nullptr
                    ^
                 groupPrev

Count from groupPrev: 4, 5 (only 2, need 3) -> STOP
```

### Final Result
```
3 -> 2 -> 1 -> 4 -> 5 -> nullptr
```

---

## 3. Copy List with Random Pointer (Interleave Method)

### Input
```
1 -> 2 -> 3 -> nullptr
|         ^
+---------+  (1's random points to 3)
     |
     +-> nullptr (2's random is null)
          |
          +-> 2 (3's random points to... let's say itself? No, let's say 1)

Simplified:
  1 (random->3) -> 2 (random->null) -> 3 (random->1) -> null
```

### Step 1: Interleave Copies

```
1 -> 1' -> 2 -> 2' -> 3 -> 3' -> nullptr

(Each copy is inserted after its original)
```

### Step 2: Set Random Pointers

```
For node 1: 1->random = 3, so 1'->random = 3->next = 3'
For node 2: 2->random = null, so 2'->random = null
For node 3: 3->random = 1, so 3'->random = 1->next = 1'

Key insight: original->random->next is always the COPY of original->random
```

### Step 3: Separate Lists

```
Before:
  1 -> 1' -> 2 -> 2' -> 3 -> 3' -> nullptr

After separation:
  Original: 1 -> 2 -> 3 -> nullptr (restored)
  Copy:     1' -> 2' -> 3' -> nullptr (extracted)
  
With random pointers:
  1' --random--> 3'
  2' --random--> nullptr
  3' --random--> 1'
```

### Why This Works
```
The interleaving creates a spatial relationship:
  For any original node X, its copy X' is always X->next
  So X->random->next is ALWAYS the copy of X->random
  This eliminates the need for a hash map!
```

---

## 4. Reorder List

### Input: 1 -> 2 -> 3 -> 4 -> 5

### Step 1: Find Middle (slow/fast)
```
Start:   slow=1, fast=1
Step 1:  slow=2, fast=3
Step 2:  slow=3, fast=5 (fast->next is null, stop)

Middle = 3
First half:  1 -> 2 -> 3
Second half: 4 -> 5
```

### Step 2: Cut and Reverse Second Half
```
Cut: slow->next (3->next) saved as second = 4
     3->next = nullptr

First:  1 -> 2 -> 3 -> nullptr
Second: 4 -> 5 -> nullptr

Reverse second: 5 -> 4 -> nullptr
```

### Step 3: Interleave
```
first = 1, second = 5

Iteration 1:
  tmp1 = first->next = 2
  tmp2 = second->next = 4
  first->next = second (1->5)
  second->next = tmp1 (5->2)
  first = tmp1 = 2
  second = tmp2 = 4
  
  State: 1 -> 5 -> 2 -> 3 -> nullptr,  second = 4

Iteration 2:
  tmp1 = first->next = 3
  tmp2 = second->next = nullptr
  first->next = second (2->4)
  second->next = tmp1 (4->3)
  first = tmp1 = 3
  second = tmp2 = nullptr
  
  State: 1 -> 5 -> 2 -> 4 -> 3 -> nullptr,  second = nullptr (STOP)
```

### Final Result
```
1 -> 5 -> 2 -> 4 -> 3 -> nullptr
```

---

## 5. Merge Sort on Linked List

### Input: 4 -> 2 -> 1 -> 3

### Recursive Split Tree
```
                [4 -> 2 -> 1 -> 3]
               /                   \
        [4 -> 2]                [1 -> 3]
        /      \                /      \
      [4]     [2]            [1]     [3]
        \      /                \      /
        [2 -> 4]                [1 -> 3]
               \                /
            [1 -> 2 -> 3 -> 4]
```

### Finding Middle for Split
```
List: 4 -> 2 -> 1 -> 3

fast starts at head->next (= 2) to ensure left half is smaller/equal:
  slow=4, fast=2
  slow=2, fast=null (fast->next would be null, stop? Actually fast=2, fast->next=1, fast->next->next=3)
  
Let me redo: fast = head->next = node(2)
  Step 1: slow = 4->next = 2, fast = 2->next->next = 3->next = null? No.
  
  Actually for list 4->2->1->3:
  slow=4, fast=2 (head->next)
  Check: fast(2) != null && fast->next(1) != null -> advance
    slow = 2, fast = 3
  Check: fast(3) != null && fast->next(null) == null -> STOP
  
  mid = slow->next = 1
  slow->next = null (cut)
  
  Left:  4 -> 2 -> null
  Right: 1 -> 3 -> null
```

### Merge Phase Detail
```
Merging [2, 4] and [1, 3]:

dummy -> ?
l1 = 2, l2 = 1

Step 1: 1 < 2, pick l2. dummy -> 1. l2 = 3
Step 2: 2 < 3, pick l1. dummy -> 1 -> 2. l1 = 4
Step 3: 3 < 4, pick l2. dummy -> 1 -> 2 -> 3. l2 = null
Step 4: l2 is null, append l1. dummy -> 1 -> 2 -> 3 -> 4

Result: 1 -> 2 -> 3 -> 4
```

### Why Merge Sort is Ideal for Linked Lists
```
Arrays:  Split is O(1) (index math), Merge needs O(n) extra space
Lists:   Split is O(n) (find middle), Merge is O(1) extra space (relink pointers)

The O(n) split cost is unavoidable but merge being in-place is a huge win.
Total: O(n log n) time, O(log n) space (recursion stack, or O(1) bottom-up)
```

---

## 6. Bonus: LRU Cache Pointer Diagram

### State: capacity=3, operations: put(1,A), put(2,B), put(3,C), get(1), put(4,D)

### After put(1,A), put(2,B), put(3,C):
```
        MRU                           LRU
HEAD <-> 3,C <-> 2,B <-> 1,A <-> TAIL

HashMap: {1: node(1,A), 2: node(2,B), 3: node(3,C)}
```

### After get(1): move node(1,A) to front
```
Remove 1,A from between 2,B and TAIL:
  2,B <-> TAIL

Insert 1,A after HEAD:
  HEAD <-> 1,A <-> 3,C <-> 2,B <-> TAIL
  
HashMap: unchanged
```

### After put(4,D): capacity full, evict LRU (2,B)
```
Evict: tail->prev = node(2,B)
  Remove 2,B: HEAD <-> 1,A <-> 3,C <-> TAIL
  HashMap.erase(2)

Insert 4,D after HEAD:
  HEAD <-> 4,D <-> 1,A <-> 3,C <-> TAIL
  HashMap[4] = node(4,D)

Final HashMap: {1: node(1,A), 3: node(3,C), 4: node(4,D)}
```

### Why Doubly Linked + Dummy Head/Tail?
```
Doubly linked: O(1) removal of any node (given pointer from hash map)
Dummy head/tail: No null checks in remove() or insertAfterHead()

remove(node):
  node->prev->next = node->next   // Always safe (prev is at least HEAD)
  node->next->prev = node->prev   // Always safe (next is at least TAIL)

insertAfterHead(node):
  node->next = head->next          // Always safe
  node->prev = head                // Always safe
  head->next->prev = node          // Always safe (at least TAIL)
  head->next = node                // Always safe
```

---

## Tips for Drawing Diagrams in Interviews

1. **Use boxes with arrows**: Draw each node as [val | next ->] 
2. **Label your pointers**: Write pointer names above/below nodes
3. **Show the before and after**: Don't erase, draw new state below
4. **Null is explicit**: Always show where lists terminate
5. **Number your steps**: Makes it easy to discuss with interviewer
6. **Cross out old arrows**: When rewiring, clearly mark which connections change

### Whiteboard Layout
```
Before:
  [1|->] -> [2|->] -> [3|->] -> null
   ^prev     ^curr     ^next

After step:
  [1|->] -> [3|->] -> null
   ^prev     
             [2|->] -> (detached or reconnected elsewhere)
```
