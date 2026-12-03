# Day 8 (Wed Aug 19) — Linked Lists — 5

Concepts: `concepts/linked-lists/`
Problems: **25 (SIM)**, **138**, **142**, **143**, **2**, plus short notes on **19**, **82**, **86**, **328**, **147**, **707**, **237**

Linked lists are a pointer-hygiene topic, not an algorithms topic. Two habits remove most of the
bugs: a dummy node, and saving `next` before you overwrite it.

---

## Discipline 1 — the dummy node

Every list edit has one annoying case: what if the node you are changing is the head? There is no
previous node to re-point. A dummy node in front of the list removes that case.

```cpp
ListNode dummy(0, head);        // LeetCode's node has ListNode(int value, ListNode* next)
ListNode* previous = &dummy;    // previous always exists, so the head is no longer special
// ... edit freely: previous->next = someNode; works even when someNode becomes the new head ...
return dummy.next;              // never return head, because head may have moved
```

Rules that follow from it:

- **Put the dummy on the stack.** Write `ListNode dummy(0, head);`, not `new`. Nothing to free.
- **Return `dummy.next`, never `head`.** After a reversal or a head deletion, `head` sits in the
  middle of the list or is gone. This is the most common linked-list bug.
- **Use a dummy whenever the head can move or vanish.** That covers reversal in LC 25, LC 92 and
  LC 206, deletion in LC 19, LC 82, LC 83 and LC 203, and splitting in LC 86 and LC 328.
- **Use a dummy for any list you build.** Without one, every append needs an "is this the first
  node?" branch. That covers LC 2, LC 21, LC 23 and LC 147.
- **Use two dummies when you split a list in two.** Splice them at the end, and set the second
  list's tail to null. Forgetting that creates a cycle, and the judge hangs instead of failing.

## Discipline 2 — save `next` before you overwrite

Reversal is the same three lines every time, plus one temporary variable.

```cpp
ListNode* previous = nullptr;              // or the stop node, when reversing part of a list
ListNode* current  = head;

while (current != nullptr) {
    ListNode* nextNode = current->next;    // 1. save, because current->next is about to change
    current->next = previous;              // 2. flip
    previous = current;                    // 3. move previous forward
    current  = nextNode;                   //    move current forward, using the saved copy
}
// previous is now the new head, and the old head is now the tail.
```

Two facts that the whole day leans on:

- **After reversing a stretch, the old head is the new tail.** Every re-stitch uses this.
- The same loop reverses only part of a list. Start `previous` at the stop node and loop
  `while (current != stop)`. That one change turns LC 206 into LC 25.

**Pre-flight check for every list problem.** Empty list. One node. Two nodes. A change at the head.
A change at the tail. `k` larger than the list. `k == 1`, which is a no-op.

---

### 45-min SIM — do this one as a full timed interview

Run LC 25 under a strict 45-minute timer, speaking the whole time.

1. Clarify: is the short trailing group left alone, and may values be swapped instead of nodes?
2. Draw a five-node list on paper with arrows.
3. State the approach and both complexities before typing.
4. Code it.
5. Dry run on the drawn example.
6. Sweep edge cases.

Draw the pointers. LC 25 is the general case of four other problems. The time spent here pays back
on LC 24, LC 92, LC 61 and LC 2074.

## Q1. Reverse each full batch on the packing line · LC 25 — Reverse Nodes in k-Group

**The problem (as an interviewer would say it)**
Parcels move down a belt in a single chain. The packer works in batches of exactly `k` parcels and
flips each full batch end to end. If the last batch has fewer than `k` parcels, it is left in its
original order. You must move the parcels themselves, not copy their labels. Return the chain after
every full batch has been flipped.

**Input / Output**
- Input: `head` (head of a singly linked list), `k` (int)
- Output: the head of the list after each full group of `k` nodes is reversed
- Constraints: 1 <= n <= 5000, values 0..1000, 1 <= k <= n

**Example**
```
Input:  head = 1 -> 2 -> 3 -> 4 -> 5, k = 3
Output: 3 -> 2 -> 1 -> 4 -> 5
Why:    the first three nodes form a full group, and the last two are left alone.
```

**How to recognise it (under 2 minutes)**
- "reverse in chunks of k" -> an outer loop over groups plus the standard reversal inside.
- "leave a short trailing chunk alone" -> count the group before touching anything.
- Each reversed group must be sewn to a group on both sides -> you need a node before and after it.
- The head changes on the first group -> use a dummy node.

**The idea in plain words**
Keep a pointer to the node just before the current group. Walk `k` steps forward to find the group's
last node. If you run off the end, fewer than `k` nodes remain, so stop and leave them. Otherwise
note the first node after the group, then reverse the group. Start the reversal's `previous` at that
node after the group. The group's new tail is then already sewn to the rest of the list.

*Key insight:* the group's old head becomes the group's new tail. So that saved old head is exactly
the "node before the group" for the next round.

**Approach step by step**
1. Put a dummy in front and set `groupPrev` to it.
2. Walk `k` steps from `groupPrev` to find `kthNode`.
3. If `kthNode` is null, stop, because a short group must stay in order.
4. Save `groupNext = kthNode->next` and `oldGroupHead = groupPrev->next`.
5. Reverse the nodes from `oldGroupHead` up to but not including `groupNext`.
6. Set `groupPrev->next = kthNode`, then set `groupPrev = oldGroupHead`.
7. Repeat, and return `dummy.next`.

**Complexity**
- Time: O(n) because each node is visited once to count and once to flip.
- Space: O(1) because only a few pointers are kept.

**Edge cases to say out loud**
- `k == 1` -> the list is unchanged.
- `k == n` -> the whole list is reversed once.
- `k > n` -> nothing changes at all.
- `n % k != 0` -> the last few nodes keep their order, which the early stop guarantees.
- Empty list or a single node -> returned unchanged.
- The counting walk must check for null at every step, or it reads past the tail.

**C++ solution**
```cpp
/**
 * struct ListNode {
 *     int val;
 *     ListNode *next;
 *     ListNode() : val(0), next(nullptr) {}
 *     ListNode(int x) : val(x), next(nullptr) {}
 *     ListNode(int x, ListNode *next) : val(x), next(next) {}
 * };
 */
class Solution {
public:
    ListNode* reverseKGroup(ListNode* head, int k) {
        ListNode dummy(0, head);
        ListNode* groupPrev = &dummy;      // the node just before the group being reversed

        while (true) {
            ListNode* kthNode = findKthNode(groupPrev, k);
            if (kthNode == nullptr) break;         // fewer than k left, so leave them in order

            ListNode* groupNext    = kthNode->next;     // first node after the group, may be null
            ListNode* oldGroupHead = groupPrev->next;   // becomes the group's new tail

            reverseSegment(oldGroupHead, groupNext);

            groupPrev->next = kthNode;      // kthNode is the group's new head
            groupPrev = oldGroupHead;       // the new tail leads the next group
        }
        return dummy.next;
    }

private:
    // Walk k steps forward. Returns null when fewer than k nodes remain.
    ListNode* findKthNode(ListNode* start, int k) {
        ListNode* node = start;
        for (int step = 0; step < k && node != nullptr; ++step) {
            node = node->next;
        }
        return node;
    }

    // Reverse the nodes from first up to but not including stop.
    // Seeding previous with stop sews the new tail to the rest of the list for free.
    void reverseSegment(ListNode* first, ListNode* stop) {
        ListNode* previous = stop;
        ListNode* current  = first;
        while (current != stop) {
            ListNode* nextNode = current->next;   // save before overwriting
            current->next = previous;
            previous = current;
            current  = nextNode;
        }
    }
};
```

**State-wise dry run**
Input: `1 -> 2 -> 3 -> 4 -> 5`, `k = 3`

| Step | Pointers | List or segment now | What happened |
|---|---|---|---|
| 1 | groupPrev = dummy | dummy -> 1 -> 2 -> 3 -> 4 -> 5 | dummy placed in front of the head |
| 2 | kthNode = 3, groupNext = 4 | unchanged | three nodes exist, so the group is 1, 2, 3 |
| 3 | oldGroupHead = 1 | unchanged | saved, because it becomes the group's tail |
| 4 | previous = 4, current = 1 | segment: 1 -> 4, left: 2 -> 3 | node 1 now points past the group |
| 5 | previous = 1, current = 2 | segment: 2 -> 1 -> 4, left: 3 | node 2 flipped onto node 1 |
| 6 | previous = 3, current = 4 | segment: 3 -> 2 -> 1 -> 4 | node 3 flipped, current reached stop |
| 7 | groupPrev = 1 | dummy -> 3 -> 2 -> 1 -> 4 -> 5 | dummy re-pointed at the group's new head |
| 8 | walk from 1: 4, 5, null | unchanged | fewer than three remain, so the loop stops |
| 9 | return dummy.next | 3 -> 2 -> 1 -> 4 -> 5 | the tail group was never touched |

Answer: **3 -> 2 -> 1 -> 4 -> 5**. Step 8 is the whole correctness argument for the short tail: the
count happens before any pointer is changed.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 24 — Swap Nodes in Pairs**: this code with `k = 2`. One line:
  `return reverseKGroup(head, 2);`. Written standalone, replace the counting walk with
  `if (!groupPrev->next || !groupPrev->next->next) break;`.
- **LC 92 — Reverse Linked List II**: one group, at a given offset, with the length handed to you.
  Drop the outer loop and drop the short-group check, since validity is promised. Walk `left - 1`
  steps to place `groupPrev`, walk to node `right` to get `kthNode`, then run the same
  `reverseSegment`. The dummy is what makes `left == 1` need no special case.
- **LC 61 — Rotate List**: not a reversal, but the same walk, cut and re-stitch. New step: measure
  the length first and take `k %= length`, because `k` can be huge. Then cut after node
  `length - k`, and join the old tail to the old head.
- **LC 2074 — Reverse Even Length Groups**: same loop with two changes. The group size grows 1, 2, 3
  and so on, and you reverse only when the group's actual node count is even. So count the group
  first, then either reverse it or just walk `groupPrev` past it. LC 25 stops on a short group;
  LC 2074 counts it and decides.

---

## Q2. Duplicate a playlist that has shortcut links · LC 138 — Copy List with Random Pointer

**The problem (as an interviewer would say it)**
A playlist stores tracks in order, and each track also has one shortcut to any other track in the
same playlist. The shortcut may point forward, backward, at the track itself, or nowhere. Build a
completely separate copy of the playlist. Every shortcut in the copy must point into the copy, never
into the original, and the original must be left unchanged.

**Input / Output**
- Input: `head` of a list where each node has `val`, `next` and `random`
- Output: the head of a deep copy with the same structure
- Constraints: 0 <= n <= 1000, `random` is null or points at a node in the same list

**Example**
```
Input:  1 -> 2, with node 1's shortcut on node 2 and node 2's shortcut on itself
Output: 1' -> 2', with node 1's shortcut on 2' and node 2's shortcut on 2'
Why:    the shape is copied, and no copied shortcut points at an original node.
```

**How to recognise it (under 2 minutes)**
- "deep copy a structure with cross-references" -> you need a map from original to copy.
- A hash map of original to copy is the easy answer -> name it first.
- The nodes sit in a line -> that line can store the map itself, giving O(1) extra space.
- "the original must be unchanged" -> whatever you borrow must be restored.

**The idea in plain words**
The map from original to copy can live in the `next` pointers. Put each new copy directly after its
original. Then for any node `x`, the node `x->next` is the copy of `x`. So the copy of `x->random`
is simply `x->random->next`. No hash map is needed. Afterwards, unweave the two chains and restore
every original `next`.

*Key insight:* wiring the shortcuts must be its own pass. During the weaving pass, copies of nodes
further ahead do not exist yet, so `x->random->next` is not a copy.

**Approach step by step**
1. Return null on an empty list.
2. Pass one: insert a fresh copy right after each original.
3. Pass two: for each original, set `copy->random` from `original->random->next`, or null.
4. Pass three: restore each original's `next` and link the copies to each other.
5. Return the first copy, which was the original head's `next`.

**Complexity**
- Time: O(n) because there are three linear passes.
- Space: O(1) extra, not counting the copied nodes themselves.

**Edge cases to say out loud**
- Empty list -> return null, because pass three reads `head->next`.
- A null shortcut -> keep it null, since following it would crash.
- A shortcut to the node itself -> `x->random->next` is its own copy, which is already correct.
- A shortcut pointing backwards -> also correct, because every copy exists before pass two runs.
- Several nodes sharing one shortcut target -> all copies point at that target's single copy.
- A single node whose shortcut points at itself -> handled with no special case.

**C++ solution**
```cpp
/**
 * class Node {
 * public:
 *     int val;
 *     Node* next;
 *     Node* random;
 *     Node(int _val) { val = _val; next = NULL; random = NULL; }
 * };
 */
class Solution {
public:
    Node* copyRandomList(Node* head) {
        if (head == nullptr) return nullptr;

        weaveCopiesAfterOriginals(head);
        wireCopyShortcuts(head);
        return unweaveCopies(head);
    }

private:
    // Pass 1: original -> copy -> original -> copy -> ...
    // From here on, for any original x, the node x->next IS the copy of x.
    void weaveCopiesAfterOriginals(Node* head) {
        for (Node* original = head; original != nullptr; original = original->next->next) {
            Node* copy = new Node(original->val);
            copy->next     = original->next;
            original->next = copy;
        }
    }

    // Pass 2: the copy of original->random is original->random->next.
    // This must be separate: in pass 1, copies further ahead did not exist yet.
    void wireCopyShortcuts(Node* head) {
        for (Node* original = head; original != nullptr; original = original->next->next) {
            Node* copy = original->next;
            copy->random = (original->random == nullptr) ? nullptr : original->random->next;
        }
    }

    // Pass 3: restore the originals and pull the copies out into their own chain.
    Node* unweaveCopies(Node* head) {
        Node* copyHead = head->next;
        Node* original = head;

        while (original != nullptr) {
            Node* copy = original->next;
            original->next = copy->next;                                   // restore the original
            copy->next = (original->next == nullptr) ? nullptr
                                                     : original->next->next;  // link copy to copy
            original = original->next;
        }
        return copyHead;
    }
};
```

**State-wise dry run**
Input: `1 -> 2`, with node 1's shortcut on node 2, and node 2's shortcut on node 2.
Copies are written `1'` and `2'`.

| Step | Chain now | Shortcuts now | What happened |
|---|---|---|---|
| 1 | 1 -> 1' -> 2 | none set on copies | copy of node 1 inserted behind it |
| 2 | 1 -> 1' -> 2 -> 2' | none set on copies | copy of node 2 inserted behind it |
| 3 | unchanged | 1' points at 2' | 1's shortcut is node 2, and 2's next is 2' |
| 4 | unchanged | 2' points at 2' | 2's shortcut is node 2, and 2's next is 2' |
| 5 | originals 1 -> 2, copies 1' -> 2' | unchanged | node 1's next restored, 1' linked to 2' |
| 6 | originals 1 -> 2 -> null, copies 1' -> 2' -> null | unchanged | both chains terminated |

Answer: **1' -> 2'**, with 1's copy pointing at 2' and 2's copy pointing at itself. The original
list is back to `1 -> 2`.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 133 — Clone Graph**: the same deep-copy problem, but there is no single line of nodes to hide
  the map inside. So use a hash map from original to copy plus a depth-first walk, and check the map
  before recursing. That check is what stops the walk on cycles. The lesson: the O(1)-space trick in
  LC 138 works only because a list has a spine.

---

## Q3. Find where a delivery route starts looping · LC 142 — Linked List Cycle II

**The problem (as an interviewer would say it)**
A courier follows a chain of stops, and each stop names exactly one next stop. Somewhere the chain
may fold back on itself, so the courier drives the same loop forever. You cannot store the stops you
have seen, because the route may be huge. Return the first stop that is inside the loop, or report
that the route ends normally.

**Input / Output**
- Input: `head` of a singly linked list that may contain a cycle
- Output: the node where the cycle begins, or null if there is no cycle
- Constraints: 0 <= n <= 10000, values from -100000 to 100000, O(1) extra space wanted

**Example**
```
Input:  3 -> 2 -> 0 -> -4, and -4 points back at 2
Output: the node holding 2
Why:    the loop is 2 -> 0 -> -4 -> 2, and 2 is the first stop inside it.
```

**How to recognise it (under 2 minutes)**
- "return where the cycle begins" with O(1) space -> two pointers at different speeds.
- A hash set of visited nodes is the easy answer -> name it, then give the O(1)-space one.
- "each node has exactly one next" -> the structure is a path that may end in a loop.
- Compare nodes, not values, because values can repeat.

**The idea in plain words**
Move one pointer one step at a time and another two steps at a time. If the fast one falls off the
end, there is no loop. If a loop exists, the fast one enters it and gains one step per tick on the
slow one. The gap is smaller than the loop, so they must meet inside the loop. Then move a fresh
pointer from the head, and move the slow pointer on from the meeting point, one step each. They meet
at the loop's first node.

**Why phase two works, in plain words**
Call `F` the number of steps from the head to the loop's entry. Call `C` the loop's length. Call `a`
the number of steps from the entry forward to the meeting point.

1. When they meet, the fast pointer has walked exactly twice as far as the slow one.
2. They are on the same node, so the difference between their distances is a whole number of laps.
3. Combining those two facts, the slow pointer's distance is a whole number of laps.
4. The slow pointer walked `F` steps to the entry and `a` more inside the loop.
5. So `F + a` is a whole number of laps.

Now walk `F` more steps from each of two places. A pointer starting at the head lands on the entry,
by the meaning of `F`. The slow pointer sits `a` past the entry, so after `F` steps it sits `F + a`
past the entry. That is a whole number of laps, which is the entry again. Both land on the entry, so
their first meeting is the entry.

**Approach step by step**
1. Start `slow` and `fast` at the head.
2. Move `slow` one step and `fast` two steps per tick.
3. If `fast` or `fast->next` is null, return null.
4. When they are equal, start a new pointer at the head.
5. Move that pointer and `slow` one step each until they are equal.
6. Return that node.

**Complexity**
- Time: O(n) because phase one takes at most `F + C` ticks and phase two takes `F` steps.
- Space: O(1) because only two pointers are kept.

**Edge cases to say out loud**
- No cycle -> return null, which the `fast && fast->next` guard catches.
- Empty list or one node with no cycle -> return null.
- One node pointing at itself -> `F` is 0, so the answer is the head.
- A loop of length one at the tail -> the meeting point is that tail node.
- The whole list is a loop -> `F` is 0, the pointers match at once, and the head is returned.
- Compare node addresses, never values, because values may repeat.

**C++ solution**
```cpp
class Solution {
public:
    ListNode* detectCycle(ListNode* head) {
        ListNode* slow = head;
        ListNode* fast = head;

        // Phase 1: find a meeting point inside the cycle, if one exists.
        while (fast != nullptr && fast->next != nullptr) {
            slow = slow->next;                  // one step
            fast = fast->next->next;            // two steps
            if (slow == fast) {                 // compare addresses, never values
                return findEntryFromMeetingPoint(head, slow);
            }
        }
        return nullptr;                         // fast ran off the end, so there is no cycle
    }

private:
    // Phase 2: F + a is a whole number of laps, so F steps from the head and F steps
    // from the meeting point both land on the cycle entry.
    ListNode* findEntryFromMeetingPoint(ListNode* head, ListNode* meetingPoint) {
        ListNode* fromHead    = head;
        ListNode* fromMeeting = meetingPoint;
        while (fromHead != fromMeeting) {
            fromHead    = fromHead->next;
            fromMeeting = fromMeeting->next;
        }
        return fromHead;
    }
};
```

**State-wise dry run**
Input: `3 -> 2 -> 0 -> -4`, and `-4` points back at `2`. So `F` is 1 and `C` is 3.

Phase one:

| Tick | slow at | fast at | What happened |
|---|---|---|---|
| 0 | 3 | 3 | both start at the head |
| 1 | 2 | 0 | slow moved one, fast moved two |
| 2 | 0 | 2 | fast wrapped around through the loop |
| 3 | -4 | -4 | both on the same node, so they met |

Phase two:

| Step | fromHead at | fromMeeting at | What happened |
|---|---|---|---|
| 0 | 3 | -4 | one pointer reset to the head |
| 1 | 2 | 2 | equal, so this node is the loop entry |

Answer: the node holding **2**. The check on the numbers agrees: `F + a` is `1 + 2`, which is one
full lap of length 3.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 287 — Find the Duplicate Number**: this is the same algorithm run on an array treated as a
  graph. Read index `i` as a node with one edge to index `nums[i]`, so `nums[x]` replaces
  `x->next`. There are `n + 1` indices, but values only run from 1 to `n`. So the walk must repeat a
  node, which means a loop exists. No value is ever 0, so nothing points at index 0. That puts index
  0 outside the loop and makes `F` at least 1. The loop's entry has two edges coming in, and that
  node is the duplicated value. Run the same two phases with `slow = nums[slow]` and
  `fast = nums[nums[fast]]`. The input is never modified.
- **LC 141 — Linked List Cycle**: phase one alone, returning true or false.
- **LC 202 — Happy Number**: the same cycle detection where the next value is the sum of the squared
  digits.

---

## Q4. Pair the first customer with the last · LC 143 — Reorder List

**The problem (as an interviewer would say it)**
Customers stand in one queue in arrival order. For a paired activity you must re-seat them as first,
last, second, second-last, and so on, until everyone is placed. You may only re-link the queue in
place, without building a second queue. Return nothing and leave the queue itself rearranged.

**Input / Output**
- Input: `head` of a singly linked list
- Output: none, the list is rearranged in place
- Constraints: 1 <= n <= 50000, values 1..1000

**Example**
```
Input:  1 -> 2 -> 3 -> 4 -> 5
Output: 1 -> 5 -> 2 -> 4 -> 3
Why:    front and back alternate, and the middle node ends up last.
```

**How to recognise it (under 2 minutes)**
- "take from the front and the back in turn" -> you need to walk backwards, which lists cannot do.
- The fix for walking backwards is almost always to reverse the second half.
- The result interleaves two chains -> that is the merge step from LC 21.
- So the problem is three pieces you already own: find the middle, reverse, merge.

**The idea in plain words**
Find the last node of the first half with a slow and a fast pointer. Cut the list there. Reverse the
second half so it now runs back to front. Then merge the two chains one node at a time, taking from
the first, then the second. The second chain runs out first or at the same time, which ends the
merge naturally.

*Key insight:* start the fast pointer one node ahead. Then the slow pointer stops on the last node
of the first half, so the first half is never shorter than the second. That is exactly what the
merge needs.

**Approach step by step**
1. Return at once for an empty list or a single node.
2. Find the first half's last node with slow and fast pointers.
3. Cut the list by setting that node's `next` to null.
4. Reverse the second half.
5. Merge the two chains alternately, saving both `next` pointers before each rewire.

**Complexity**
- Time: O(n) because there are three linear passes.
- Space: O(1) because only pointers are kept.

**Edge cases to say out loud**
- Empty list or one node -> return immediately, since the code reads `head->next`.
- Two nodes -> already correct, and the merge must not break it.
- Odd length -> the middle node ends up last, as in `1 -> 5 -> 2 -> 4 -> 3`.
- Skipping the cut -> the merge builds a cycle and the judge times out instead of failing.
- On the last merge step the saved `next` is null, which correctly ends the list.
- The function returns void, so rearrange in place rather than building a new list.

**C++ solution**
```cpp
class Solution {
public:
    void reorderList(ListNode* head) {
        if (head == nullptr || head->next == nullptr) return;

        ListNode* firstHalfTail = findFirstHalfTail(head);
        ListNode* secondHalf    = firstHalfTail->next;
        firstHalfTail->next     = nullptr;             // the cut, or the merge builds a cycle

        ListNode* reversedSecondHalf = reverseList(secondHalf);
        mergeAlternately(head, reversedSecondHalf);
    }

private:
    // fast starts one node ahead, so slow stops on the first half's LAST node.
    // That keeps the first half at least as long as the second half.
    ListNode* findFirstHalfTail(ListNode* head) {
        ListNode* slow = head;
        ListNode* fast = head->next;
        while (fast != nullptr && fast->next != nullptr) {
            slow = slow->next;
            fast = fast->next->next;
        }
        return slow;
    }

    ListNode* reverseList(ListNode* head) {
        ListNode* previous = nullptr;
        ListNode* current  = head;
        while (current != nullptr) {
            ListNode* nextNode = current->next;
            current->next = previous;
            previous = current;
            current  = nextNode;
        }
        return previous;
    }

    // Take one node from each chain in turn. The second chain runs out first.
    void mergeAlternately(ListNode* first, ListNode* second) {
        while (second != nullptr) {
            ListNode* nextFirst  = first->next;      // save both before rewiring
            ListNode* nextSecond = second->next;

            first->next  = second;
            second->next = nextFirst;                // null on the last step, which ends the list

            first  = nextFirst;
            second = nextSecond;
        }
    }
};
```

**State-wise dry run**
Input: `1 -> 2 -> 3 -> 4 -> 5`

| Step | Chains now | What happened |
|---|---|---|
| 1 | 1 -> 2 -> 3 -> 4 -> 5, slow on 3 | slow stopped on the first half's last node |
| 2 | 1 -> 2 -> 3 and 4 -> 5 | cut after node 3, giving two separate chains |
| 3 | 1 -> 2 -> 3 and 5 -> 4 | second chain reversed |
| 4 | 1 -> 5 -> 2 -> 3, left: 4 | node 5 spliced in behind node 1 |
| 5 | 1 -> 5 -> 2 -> 4 -> 3 | node 4 spliced in behind node 2, second chain empty |

Answer: **1 -> 5 -> 2 -> 4 -> 3**. The odd middle node 3 ends up last, exactly as predicted.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 234 — Palindrome Linked List**: the same first two steps, then compare the halves instead of
  merging them. Restoring the list afterwards is a nice extra.
- **LC 148 — Sort List**: merge sort using the same find-middle and cut, then recurse and merge.
  That gives O(n log n) time, with a bottom-up version for true O(1) space.
- **LC 2095 — Delete the Middle Node**: the find-middle step alone, but you must hold the node
  before the middle so you can unlink it.
- **LC 876 — Middle of the Linked List**: the find-middle step on its own. The difference to keep
  straight: starting fast at the head gives the second middle, and starting it one ahead gives the
  first middle.

---

## Q5. Add two meter readings stored digit by digit · LC 2 — Add Two Numbers

**The problem (as an interviewer would say it)**
Two meters each report a reading as a chain of single digits, ones digit first. The readings can be
hundreds of digits long, so they do not fit in any built-in number type. Add the two readings and
report the total in the same format, ones digit first.

**Input / Output**
- Input: two lists `first` and `second`, each holding one digit per node, least significant first
- Output: a new list holding the sum in the same order
- Constraints: 1 <= n, m <= 100, digits 0..9, no leading zeros except the number 0

**Example**
```
Input:  first = 9 -> 9 (which is 99), second = 1 (which is 1)
Output: 0 -> 0 -> 1 (which is 100)
Why:    the carry out of the last column creates a brand new digit.
```

**How to recognise it (under 2 minutes)**
- "digits stored in reverse order" -> ones digit first, which is the order addition runs in.
- So one forward pass with a carry is enough, and no reversal is needed.
- "up to 100 digits" -> never convert to an integer, because it will not fit.
- You are building a new list -> use a dummy node and a tail pointer.

**The idea in plain words**
Walk both lists together, exactly like grade-school addition. Add the two digits and the carry from
the last column. The new digit is the remainder after dividing by ten, and the new carry is the
quotient. A list that has run out contributes zero. Keep going while either list has digits left or
a carry is still waiting.

*Key insight:* the loop must also run while the carry is non-zero. That is what creates the leading
digit in `99 + 1 = 100`. The largest possible column is `9 + 9 + 1`, so the carry is only ever 0 or 1.

**Approach step by step**
1. Make a dummy node and point `tail` at it, then set `carry` to 0.
2. Loop while either list has a node left or `carry` is non-zero.
3. Add the carry plus any available digit from each list, then advance those lists.
4. Set `carry` to the sum divided by ten, and append the sum's remainder as a new node.
5. Return `dummy.next`.

**Complexity**
- Time: O(max(n, m)) because each column is handled once.
- Space: O(max(n, m)) for the output, and O(1) beyond that.

**Edge cases to say out loud**
- Different lengths -> the shorter list contributes zero once it runs out.
- A carry out of the top column -> handled only by keeping `carry` in the loop condition.
- One or both inputs are the single digit 0 -> the answer is 0, not an empty list.
- A long run of nines plus one -> the carry cascades correctly with a plain `int`.
- The inputs have no leading zeros, so the output needs no clean-up pass.
- Never convert either list to an integer, because 100 digits will not fit.

**C++ solution**
```cpp
class Solution {
public:
    ListNode* addTwoNumbers(ListNode* first, ListNode* second) {
        ListNode dummy(0);              // removes the "is this the first digit?" branch
        ListNode* tail = &dummy;
        int carry = 0;                  // only ever 0 or 1, since the largest column is 9 + 9 + 1

        // Three ways this can continue: digits left in first, in second, or a carry waiting.
        while (first != nullptr || second != nullptr || carry != 0) {
            int columnSum = carry;

            if (first != nullptr) {
                columnSum += first->val;
                first = first->next;
            }
            if (second != nullptr) {
                columnSum += second->val;
                second = second->next;
            }

            carry = columnSum / 10;
            tail->next = new ListNode(columnSum % 10);   // ones digit first, same as the input
            tail = tail->next;
        }
        return dummy.next;
    }
};
```

**State-wise dry run**
Input: `first = 9 -> 9` (99), `second = 1` (1)

| Step | first at | second at | carry in | column sum | Output so far | carry out | What happened |
|---|---|---|---|---|---|---|---|
| 1 | 9 | 1 | 0 | 10 | 0 | 1 | 9 plus 1 is 10, so keep 0 and carry 1 |
| 2 | 9 | end | 1 | 10 | 0 -> 0 | 1 | second list is spent, so it adds 0 |
| 3 | end | end | 1 | 1 | 0 -> 0 -> 1 | 0 | the waiting carry became the last digit |
| 4 | end | end | 0 | — | 0 -> 0 -> 1 | — | nothing left, so the loop ends |

Answer: **0 -> 0 -> 1**, which reads as 100. Step 3 exists only because `carry` is part of the loop
condition.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 445 — Add Two Numbers II**: the same carry logic, but digits arrive most significant first.
  Either push both lists onto stacks and pop, or reverse both and reuse this code. Build the result
  by putting each new node in front instead of at the back, and no final reversal is needed.
- **LC 66 — Plus One** and **LC 369 — Plus One Linked List**: the case where one side is just 1.
  Carry it along, and add one new node at the front only if the carry survives.
- **LC 43 — Multiply Strings**, on Day 24: the same digit-and-carry discipline in two dimensions.
  Accumulate into `result[i + j + 1]`, then run one normalising sweep.

---

## Short notes on the remaining seven

**LC 19 — Remove Nth Node From End**
1. Use a dummy, and start both `fast` and `slow` at the dummy.
2. Move `fast` exactly `n` steps forward.
3. Move both until `fast->next` is null.
4. `slow` now sits just before the target, so set `slow->next = slow->next->next`.
5. Starting both at the dummy is what makes removing the head need no special case.

**LC 82 — Remove Duplicates from Sorted List II**
1. This one deletes every copy of a repeated value, keeping none.
2. Use a dummy, with `previous` on it and `current` on the head.
3. If `current->val` equals `current->next->val`, skip the whole run of equal values.
4. After skipping a run, link `previous` straight past it and do not move `previous`.
5. Compare with LC 83, which keeps one copy and needs no `previous` at all.

**LC 86 — Partition List**
1. Use two dummies, one for values below `x` and one for the rest.
2. In one pass, append each existing node to the matching chain, allocating nothing.
3. Join the two chains and return the first dummy's `next`.
4. Set the second chain's tail to null before joining, or you create a cycle.
5. Appending in one pass keeps the original relative order, which the problem requires.

**LC 328 — Odd Even Linked List**
1. Set `odd` to the head and `even` to the second node, and save the even head first.
2. Loop while `even` and `even->next` exist, moving each pointer two nodes along.
3. After the loop, point `odd->next` at the saved even head.
4. Guard for an empty or single-node list, since the loop reads `head->next`.
5. Positions are counted from 1, so odd means first, third and fifth, not odd values.

**LC 147 — Insertion Sort List**
1. Use a dummy as the head of the sorted part, and move nodes over one at a time.
2. For each node, scan the sorted part for the first place where the next value is larger.
3. Save the input's `next` before splicing, or the rest of the input is lost.
4. Worth adding: append directly when the node is at least as large as the sorted tail.
5. This is O(n^2) at worst, and LC 148 is the O(n log n) answer.

**LC 707 — Design Linked List**
1. Keep a sentinel head node plus an explicit size field.
2. The sentinel makes `addAtHead` and `addAtIndex(0)` the same code path.
3. Validate the index first in every method: `get` returns -1, and `addAtIndex` past the end does nothing.
4. `addAtIndex(size)` means append, so accept it rather than rejecting it.
5. A doubly linked version with head and tail sentinels halves the walk, which is worth mentioning.

**LC 237 — Delete Node in a Linked List**
1. You are handed the node itself, not the one before it, so you cannot unlink it.
2. Copy the next node's value into this node, then unlink that next node.
3. You are deleting a value by overwriting, not freeing the object at that address.
4. This works only because the problem promises the node is not the tail.
5. The general lesson: with no previous pointer, consider changing data instead of structure.

---

## 60-second recap

**Discipline 1, the dummy node.** `ListNode dummy(0, head);` then `previous = &dummy;` and finally
`return dummy.next;`. Never return `head`. Use a dummy whenever the head can move or vanish, and
whenever you build a list. Use two when you split a list, and set the second tail to null.

**Discipline 2, save before you overwrite.**
`nextNode = current->next; current->next = previous; previous = current; current = nextNode;`

To reverse only part of a list, start `previous` at the stop node. That sews the new tail on for
free. After reversing, the old head is the new tail.

**The four primitives.** Find the middle with slow and fast. Reverse in three lines. Merge two
chains. Carry a digit forward. Everything today is built from these.

**LC 25 is the master template**

| Problem | The small change from LC 25 |
|---|---|
| LC 24 | `k` is 2 |
| LC 92 | one group at a given offset, and no short-group check |
| LC 61 | walk, cut and stitch, but take `k %= length` first |
| LC 2074 | group size grows 1, 2, 3, and you reverse only when the count is even |

**LC 138.** Weave each copy behind its original, so `x->next` is the copy of `x`. Three separate
passes: weave, wire the shortcuts, unweave. Pass three must restore the originals.

**LC 142.** Meet inside the loop, then restart one pointer at the head and step both by one. `F + a`
is a whole number of laps, so both land on the entry after `F` steps. **LC 287 is this algorithm run
on an array treated as a graph.** There `nums[x]` replaces `x->next`. Index 0 has nothing pointing at
it, and the loop's entry is the duplicate. Compare nodes, never values.

**LC 143.** Find the middle, cut, reverse the second half, merge alternately. Start fast one node
ahead so the first half is never shorter. The odd middle ends up last.

**LC 2.** Loop while either list has digits or a carry is waiting. The carry is only ever 0 or 1.
Never convert to an integer. LC 445 is the same with digits reversed, so build by prepending.

**Pre-flight.** Empty. One node. Two nodes. At the head. At the tail. `k` bigger than the list.
`k == 1`.

**Top bugs.** Returning `head` instead of `dummy.next`. Forgetting the cut before reversing, which
makes a cycle and a timeout. Dropping the carry from the loop condition. Overwriting `current->next`
before saving it. Comparing values instead of node addresses.

**Warm-up for tomorrow:** write LC 25 from a blank file with no notes, then say the `F + a` argument
for LC 142 out loud.
