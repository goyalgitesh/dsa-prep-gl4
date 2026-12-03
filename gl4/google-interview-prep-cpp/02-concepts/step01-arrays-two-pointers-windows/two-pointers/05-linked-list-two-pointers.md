# Two Pointers - Linked List Problems (Fast-Slow)

## Problem 1: Linked List Cycle (LC 141)

**Problem**: Detect if linked list has a cycle.

**Pattern**: Fast-slow — if they meet, there's a cycle.

```cpp
class Solution {
public:
    bool hasCycle(ListNode *head) {
        ListNode *slow = head, *fast = head;
        while (fast && fast->next) {
            slow = slow->next;
            fast = fast->next->next;
            if (slow == fast) return true;
        }
        return false;
    }
};
```

**Why it works**: Fast moves 2 steps, slow moves 1. If there's a cycle, fast will eventually lap slow. The gap closes by 1 each iteration.

---

## Problem 2: Linked List Cycle II (LC 142)

**Problem**: Find the node where the cycle begins.

**Pattern**: After fast and slow meet, reset one to head. Both move at speed 1 — they meet at cycle start.

```cpp
class Solution {
public:
    ListNode *detectCycle(ListNode *head) {
        ListNode *slow = head, *fast = head;
        while (fast && fast->next) {
            slow = slow->next;
            fast = fast->next->next;
            if (slow == fast) {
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
};
```

**Math**: Let distance to cycle start = a, meeting point from cycle start = b, remaining cycle = c. At meeting: slow traveled a+b, fast traveled a+b+b+c = a+2b+c. Since fast = 2×slow: a+2b+c = 2(a+b) → c = a. So from meeting point, walking a steps reaches cycle start.

---

## Problem 3: Middle of the Linked List (LC 876)

**Problem**: Return middle node (second middle for even length).

**Pattern**: Fast moves 2, slow moves 1. When fast reaches end, slow is at middle.

```cpp
class Solution {
public:
    ListNode* middleNode(ListNode* head) {
        ListNode *slow = head, *fast = head;
        while (fast && fast->next) {
            slow = slow->next;
            fast = fast->next->next;
        }
        return slow;
    }
};
```

---

## Problem 4: Remove Nth Node From End of List (LC 19)

**Problem**: Remove the nth node from end in one pass.

**Pattern**: Two pointers with n-gap. When fast reaches end, slow is at the node before target.

```cpp
class Solution {
public:
    ListNode* removeNthFromEnd(ListNode* head, int n) {
        ListNode dummy(0);
        dummy.next = head;
        ListNode *fast = &dummy, *slow = &dummy;
        
        for (int i = 0; i <= n; i++) fast = fast->next;
        
        while (fast) {
            slow = slow->next;
            fast = fast->next;
        }
        
        ListNode* toDelete = slow->next;
        slow->next = slow->next->next;
        delete toDelete;
        return dummy.next;
    }
};
```

---

## Problem 5: Reorder List (LC 143)

**Problem**: Reorder L0→L1→...→Ln to L0→Ln→L1→Ln-1→...

**Pattern**: Find middle + reverse second half + merge alternating

```cpp
class Solution {
public:
    void reorderList(ListNode* head) {
        if (!head || !head->next) return;
        
        // Find middle
        ListNode *slow = head, *fast = head;
        while (fast->next && fast->next->next) {
            slow = slow->next;
            fast = fast->next->next;
        }
        
        // Reverse second half
        ListNode* second = reverse(slow->next);
        slow->next = nullptr;
        
        // Merge alternating
        ListNode* first = head;
        while (second) {
            ListNode* tmp1 = first->next;
            ListNode* tmp2 = second->next;
            first->next = second;
            second->next = tmp1;
            first = tmp1;
            second = tmp2;
        }
    }
    
    ListNode* reverse(ListNode* head) {
        ListNode *prev = nullptr, *curr = head;
        while (curr) {
            ListNode* next = curr->next;
            curr->next = prev;
            prev = curr;
            curr = next;
        }
        return prev;
    }
};
```

---

## Problem 6: Palindrome Linked List (LC 234)

**Problem**: Check if linked list is a palindrome in O(1) space.

**Pattern**: Find middle + reverse second half + compare

```cpp
class Solution {
public:
    bool isPalindrome(ListNode* head) {
        ListNode *slow = head, *fast = head;
        while (fast && fast->next) {
            slow = slow->next;
            fast = fast->next->next;
        }
        
        // Reverse second half
        ListNode *prev = nullptr, *curr = slow;
        while (curr) {
            ListNode* next = curr->next;
            curr->next = prev;
            prev = curr;
            curr = next;
        }
        
        // Compare
        ListNode *p1 = head, *p2 = prev;
        while (p2) {
            if (p1->val != p2->val) return false;
            p1 = p1->next;
            p2 = p2->next;
        }
        return true;
    }
};
```

---

## Problem 7: Intersection of Two Linked Lists (LC 160)

**Problem**: Find the node where two linked lists intersect.

**Pattern**: Two pointers that switch to the other head at the end. They meet at intersection or both reach null.

```cpp
class Solution {
public:
    ListNode *getIntersectionNode(ListNode *headA, ListNode *headB) {
        ListNode *a = headA, *b = headB;
        while (a != b) {
            a = a ? a->next : headB;
            b = b ? b->next : headA;
        }
        return a;
    }
};
```

**Why it works**: Pointer a travels: `lenA + lenCommon + (lenB - lenCommon)` = lenA + lenB. Pointer b travels: `lenB + lenCommon + (lenA - lenCommon)` = lenA + lenB. They traverse equal distances, so they synchronize at the intersection.
