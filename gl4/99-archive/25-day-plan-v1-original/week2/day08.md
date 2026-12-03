# Day 8 (Wed Aug 19) — Linked Lists — 5

Concepts: `concepts/linked-lists/`
Problems: **25 (SIM)**, **138**, **142**, **143**, **2** + 5-line notes on 19/82/86/328/147/707/237

> Linked lists are not an algorithms topic. They are a **pointer-hygiene** topic. Nothing today is conceptually hard; everything today is easy to get wrong by one pointer. The two disciplines that eliminate ~80% of the bugs are **dummy nodes** and **save-next-before-you-overwrite**. Establish both in the first 10 minutes and the rest of the day is mechanical.

---

## DISCIPLINE 1 — The dummy node

Every list mutation has one annoying special case: **what if the node I'm changing is the head?** There's no `prev` to re-point, so you need an `if` at the top and a different return path. A dummy (sentinel) node deletes that case entirely.

```cpp
ListNode dummy(0, head);          // LeetCode's node has ListNode(int, ListNode*)
ListNode* prev = &dummy;          // prev ALWAYS exists — head is no longer special
// ... mutate freely: prev->next = X;  works even when X becomes the new head ...
return dummy.next;                // never `return head` — head may have moved
```

Rules that follow from it, and are worth saying out loud in an interview:

- **Allocate on the stack** (`ListNode dummy(0, head);`), not `new`. No leak, no cleanup, and it reads as intentional.
- **`return dummy.next`, never `return head`.** After a reversal or a head deletion, `head` points into the middle (or is deleted). This is the single most common linked-list bug.
- **Use a dummy whenever the head can change or be removed**: reversal (25, 92, 206), deletion (19, 82, 83, 203), partition/split (86, 328, 725), and any list you *build* (2, 21, 23, 147). Building a list without a dummy means an `if (!head) head = node; else tail->next = node;` on every append.
- **Two dummies when you're splitting into two lists** (86, 328, 725, 328's odd/even). Splice at the end, and **null-terminate the second list** — forgetting `secondTail->next = nullptr` creates a cycle and the judge hangs instead of failing a case.

## DISCIPLINE 2 — Save next before you overwrite

Reversal is three lines and one temp, and it is the same three lines every single time:

```cpp
ListNode* prev = nullptr;              // or `stop`, when reversing a sub-range
ListNode* cur  = head;
while (cur != /* stop */ nullptr) {
    ListNode* nxt = cur->next;         // 1. SAVE — cur->next is about to be destroyed
    cur->next = prev;                  // 2. FLIP
    prev = cur;                        // 3. ADVANCE prev
    cur  = nxt;                        //    ADVANCE cur (using the saved copy)
}
// prev is now the new head; the original head is now the tail.
```

Two facts to internalize because everything today leans on them:
- **After reversing a segment, the old head is the new tail.** Every re-stitch uses this.
- The generalized loop reverses `[head, stop)` if you initialize `prev = stop` and loop `while (cur != stop)`. That one generalization is what turns 206 into 25.

**Pre-flight check for every list problem (10 seconds, run it every time):** empty list · one node · two nodes · mutation at the head · mutation at the tail · `k` larger than the list · `k == 1` (no-op).

---

### 45-min SIM

> Run LC 25 as a full interview: clarify (*"is the leftover tail left as-is? can I mutate values or must I move nodes?"*) → draw a 5-node example on paper with arrows → state the approach and complexity **before** typing → code → dry run on the drawn example → edge sweep. Talk continuously.
> **This is the highest-leverage 45 minutes of the week.** 25 is the general case of four other problems. Write it well once, and 24, 92, 61 and 2074 cost you 3 minutes each for the rest of your life. Draw the pointers — do not attempt this one in your head.

## LC 25 — Reverse Nodes in k-Group

**Recognize (target <2 min):** "Reverse in chunks of `k`, leave a short trailing chunk alone." The structure is: **an outer loop over groups + the standard 3-line reversal on a sub-range + a re-stitch**. The tell that you need `groupPrev` and `groupNext` (rather than just `prev`) is that each reversed block must be sewn back to a block on *either* side.

**Plan (say aloud before coding):**
- Dummy node, because the first group's reversal changes the head.
- Maintain `groupPrev` = the node immediately **before** the current group (starts at `&dummy`).
- Per iteration: (1) walk `k` steps from `groupPrev` to find `kth`; if you fall off the end (`kth == nullptr`), **stop — fewer than `k` nodes remain, leave them untouched**. (2) `groupNext = kth->next`. (3) Reverse `[groupPrev->next, groupNext)` with `prev` initialized to `groupNext` — that single choice **auto-stitches the group's new tail to the rest of the list**, so there is no separate fix-up. (4) The old group head is the new group tail, so save it as the next `groupPrev`, then set `groupPrev->next = kth`.
- Complexity: **O(n)** time — each node is visited once by the counting walk and once by the reversal, so `2n` pointer moves. **O(1)** space; the recursive variant is `O(n/k)` stack, which is why iterative is the better answer here.

**Edge cases to state:**
- `k == 1` → identity. Verify the loop is a no-op-ish pass rather than corrupting anything.
- `k >= n` → reverse the whole list once (if `k == n`), or do nothing at all (if `k > n`).
- `n % k != 0` → the trailing `n % k` nodes stay in original order. This is the requirement people miss; the `if (!kth) break;` **before** any mutation is what guarantees it — you must not begin reversing a group you can't finish.
- Empty list / single node.
- The counting walk must guard `kth` for null on every step (`i < k && kth`), otherwise you dereference past the tail.

**C++ reference:**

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
        ListNode* groupPrev = &dummy;     // node immediately BEFORE the group being reversed

        while (true) {
            // 1. Find the k-th node of this group. Bail out BEFORE mutating anything
            //    if fewer than k nodes remain — the tail must stay in original order.
            ListNode* kth = groupPrev;
            for (int i = 0; i < k && kth; ++i) kth = kth->next;
            if (!kth) break;

            ListNode* groupNext = kth->next;   // first node AFTER the group (may be null)

            // 2. Reverse [groupPrev->next, groupNext). Seeding prev = groupNext means the
            //    group's new tail is already stitched to the rest of the list.
            ListNode* prev = groupNext;
            ListNode* cur  = groupPrev->next;
            while (cur != groupNext) {
                ListNode* nxt = cur->next;     // save before overwriting
                cur->next = prev;
                prev = cur;
                cur  = nxt;
            }

            // 3. Re-stitch the front: the old group head is now the group's tail,
            //    so it becomes groupPrev for the next iteration.
            ListNode* newGroupPrev = groupPrev->next;   // old head == new tail
            groupPrev->next = kth;                      // kth is the group's new head
            groupPrev = newGroupPrev;
        }
        return dummy.next;
    }
};
```

**Dry run:** `1→2→3→4→5`, `k = 3`.

| step | state |
|---|---|
| init | `D→1→2→3→4→5`, `groupPrev = D` |
| find kth | walk 3 from `D`: `1, 2, 3` → `kth = 3`, `groupNext = 4` |
| reverse | seed `prev = 4`; flip `1→4`, then `2→1`, then `3→2`; loop ends when `cur == 4`. Segment is `3→2→1→4`. |
| stitch | `newGroupPrev = 1`; `D->next = 3`. List: `D→3→2→1→4→5`. `groupPrev = 1` |
| find kth | walk 3 from `1`: `4`, `5`, `nullptr` → `kth == nullptr` → **break** |
| return | `dummy.next` = **`3→2→1→4→5`** |

`4→5` was never touched because the bail-out happens before mutation. That's the whole correctness argument for the trailing group.

**Unlocks — each is a concrete, small delta on the code above:**

- **24 Swap Nodes in Pairs** = `k = 2`. Literally:
  ```cpp
  ListNode* swapPairs(ListNode* head) { return reverseKGroup(head, 2); }
  ```
  If asked to write it standalone, it's the same loop with the count-walk replaced by `if (!groupPrev->next || !groupPrev->next->next) break;`.

- **92 Reverse Linked List II** = **one** group, at a given offset, with the length handed to you. Skip the "fewer than k remain" check (validity is guaranteed) and drop the outer loop:
  ```cpp
  ListNode* reverseBetween(ListNode* head, int left, int right) {
      ListNode dummy(0, head);
      ListNode* groupPrev = &dummy;
      for (int i = 1; i < left; ++i) groupPrev = groupPrev->next;   // node left-1

      ListNode* kth = groupPrev;
      for (int i = left; i <= right; ++i) kth = kth->next;          // node `right`
      ListNode* groupNext = kth->next;

      ListNode* prev = groupNext, *cur = groupPrev->next;           // identical 3-line reversal
      while (cur != groupNext) { ListNode* nxt = cur->next; cur->next = prev; prev = cur; cur = nxt; }
      groupPrev->next = kth;
      return dummy.next;
  }
  ```
  The dummy is exactly what makes `left == 1` need no special case.

- **61 Rotate List** — not a reversal, but the same **dummy + walk-to-the-k-th + cut + re-stitch** machinery. New idea: measure `n` first and take `k %= n` (`k` can be `2e9`, so without the modulo you time out).
  ```cpp
  ListNode* rotateRight(ListNode* head, int k) {
      if (!head || !head->next) return head;
      int n = 1;
      ListNode* tail = head;
      while (tail->next) { tail = tail->next; ++n; }   // find tail AND length in one walk
      k %= n;
      if (k == 0) return head;                          // full rotation == no-op
      ListNode* newTail = head;
      for (int i = 0; i < n - k - 1; ++i) newTail = newTail->next;
      ListNode* newHead = newTail->next;
      newTail->next = nullptr;                          // cut
      tail->next = head;                                // close the loop into a rotation
      return newHead;
  }
  ```

- **2074 Reverse Even Length Groups** = the 25 loop with **two** changes: the group size grows `1, 2, 3, ...`, and you reverse **only if the actual node count in the group is even**. So you must count the group *before* deciding (the final group may be short), then either reverse or just walk `groupPrev` forward:
  ```cpp
  for (int size = 1; groupPrev->next; ++size) {
      int cnt = 0;                                     // count what ACTUALLY exists
      ListNode* p = groupPrev->next;
      while (p && cnt < size) { p = p->next; ++cnt; }
      ListNode* groupNext = p;
      if (cnt % 2 == 0) {                              // reverse: same 3 lines as LC 25
          ListNode* prev = groupNext, *cur = groupPrev->next;
          for (int i = 0; i < cnt; ++i) { ListNode* nxt = cur->next; cur->next = prev; prev = cur; cur = nxt; }
          ListNode* newGroupPrev = groupPrev->next;
          groupPrev->next = prev;                      // prev == group's new head
          groupPrev = newGroupPrev;
      } else {
          for (int i = 0; i < cnt; ++i) groupPrev = groupPrev->next;
      }
  }
  ```
  **The delta to remember: 25 bails out on a short group; 2074 counts it and decides.**

---

## LC 138 — Copy List with Random Pointer

**Recognize (target <2 min):** Deep-copy a structure with arbitrary internal cross-references. The `unordered_map<Node*, Node*>` solution is the obvious `O(n)`-space answer and you should name it first. Then say: *"there's an `O(1)`-extra-space version that uses the list itself as the map — interleave each clone right after its original."* That second sentence is why this problem is asked.

**Plan (say aloud before coding):**
- **The core insight:** the map from original → clone can be *stored in the `next` pointers*. If every clone sits immediately after its original, then for any node `x`, `x->next` **is** `clone(x)`. So `cur->random->next` is exactly the clone that `cur`'s clone should point at. No hash map.
- Three passes, each `O(n)`:
  1. **Weave** — insert a fresh clone after each original: `A→A'→B→B'→C→C'`.
  2. **Wire randoms** — `cur->next->random = cur->random ? cur->random->next : nullptr`.
  3. **Unweave** — restore every original's `next` and extract the clone chain.
- **Pass 2 must be a separate pass from pass 1.** During pass 1 the clones for nodes *ahead* of `cur` don't exist yet, so `cur->random->next` isn't a clone. Ordering matters and interviewers ask why.
- **Pass 3 must restore the originals**, not just extract the clones. The input is expected to come back unmodified.
- Complexity: **O(n)** time, **O(1)** extra space (excluding the `n` returned nodes). Map version: `O(n)` time, `O(n)` extra.

**Edge cases to state:**
- Empty list → `nullptr` (guard first; pass 3 dereferences `head->next`).
- `random == nullptr` → the ternary handles it; a bare `cur->random->next` segfaults.
- `random` pointing at the node **itself** → `cur->random->next` is `cur->next` = its own clone. Correct, for free.
- `random` pointing **backwards** → also correct, because pass 1 wove *every* clone before pass 2 ran.
- Multiple nodes sharing one `random` target.
- Single node with `random` to itself.

**C++ reference:**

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
        if (!head) return nullptr;

        // Pass 1: weave a clone directly after each original -> A A' B B' C C'
        // From now on, for ANY original x: x->next IS clone(x). That's our O(1)-space map.
        for (Node* cur = head; cur; cur = cur->next->next) {
            Node* clone = new Node(cur->val);
            clone->next = cur->next;
            cur->next   = clone;
        }

        // Pass 2: wire randoms. cur->random->next is the clone of cur->random.
        // Must be its OWN pass: in pass 1, clones ahead of cur did not exist yet.
        for (Node* cur = head; cur; cur = cur->next->next) {
            cur->next->random = cur->random ? cur->random->next : nullptr;
        }

        // Pass 3: unweave — restore the originals and split out the clone chain.
        Node* newHead = head->next;
        for (Node* cur = head; cur; ) {
            Node* clone = cur->next;
            cur->next   = clone->next;                            // restore original's next
            clone->next = cur->next ? cur->next->next : nullptr;   // clone -> next clone
            cur = cur->next;
        }
        return newHead;
    }
};
```

**Dry run:** `A(1) → B(2)`, with `A.random = B`, `B.random = B`.

| pass | result |
|---|---|
| 1 | `A → A' → B → B' → null` (`A'.val = 1`, `B'.val = 2`, randoms all null) |
| 2 | `cur = A`: `A'.random = A.random->next = B->next = B'`. `cur = B`: `B'.random = B.random->next = B->next = B'`. |
| 3 | `cur = A`, `clone = A'`: `A.next = B`; `A'.next = B.next = B'`. `cur = B`, `clone = B'`: `B.next = null`; `B'.next = null`. |
| out | originals `A→B` restored; returns `A'(1) → B'(2)` with `A'.random = B'`, `B'.random = B'` ✓ |

**Unlocks:**
- **133 Clone Graph** — same "clone a structure with cross-references" problem, but there's no linear order to weave into, so the interleave trick is unavailable: fall back to `unordered_map<Node*, Node*> seen` + DFS/BFS, checking the map **before** recursing (that check is what terminates on cycles). **The delta: 138's `O(1)` space is a special privilege of having a spine to hide the map in.**

---

## LC 142 — Linked List Cycle II

**Recognize (target <2 min):** "Return the node where the cycle begins, `O(1)` space." The `O(n)`-space answer (hash set of visited nodes) is fine to state first and takes 6 lines. Then: *"Floyd's tortoise-and-hare finds a meeting point in `O(1)` space, and a second phase converts the meeting point into the entry."* Recognize **any** "find the entry of a cycle without extra memory" as this.

**Plan (say aloud before coding):**
- **Phase 1 — detect.** `slow` +1, `fast` +2. If `fast` or `fast->next` is null, there's no cycle → `nullptr`. If they ever coincide, the meeting point `M` is inside the cycle.
- **Phase 2 — locate the entry.** Reset a pointer `p` to `head`. Advance `p` and `slow` **one step each**. They meet exactly at the cycle entry `E`.
- Complexity: **O(n)** time (phase 1 is `≤ F + C` steps, phase 2 is `F` steps), **O(1)** space.

**Why phase 2 works — the derivation (say this, don't just assert it):**

Let `F` = steps from `head` to the entry `E`; `C` = cycle length; `a` = steps from `E` forward to the meeting point `M`, with `0 ≤ a < C`.

1. When they meet, `fast` has travelled exactly twice as far as `slow`: `dist(fast) = 2·dist(slow)`.
2. Both are at `M`, so their distances differ by a whole number of laps: `dist(fast) − dist(slow) = n·C` for some integer `n`.
3. Substituting (1) into (2): `dist(slow) = n·C`.
4. `slow`'s distance is also `F + a` plus possibly some full laps, so **`F + a ≡ 0 (mod C)`**, i.e. `F ≡ −a (mod C)`.

That congruence is the whole result. Now walk `F` steps from each pointer:
- `p` starts at `head`, so after `F` steps it is at `E` — by the definition of `F`.
- `slow` starts at `M`, which is `a` past `E`. After `F` more steps it is `a + F ≡ a − a = 0 (mod C)` past `E` — **also at `E`**.

So both land on `E` after the same number of steps, and `E` is the first place they can coincide. Hence "restart one pointer at head, advance both at speed 1, the collision is the entry."

Also worth stating: **`slow` cannot lap the cycle before `fast` catches it.** Once `slow` enters, `fast` closes the gap by exactly 1 node per tick, and the gap is `< C`, so the meeting happens within `C` ticks — which is why the bound is `O(n)` and not something worse.

**Edge cases to state:**
- No cycle → `nullptr`. The loop guard `fast && fast->next` is what detects it.
- Empty list / single node with no cycle.
- Single node pointing to itself → `F = 0`, meet at head, return head.
- Cycle of length 1 at the tail.
- **`F = 0`** (the entire list is a cycle) → the congruence gives `a = 0`, `p` and `slow` are equal immediately, return `head`. The code handles it with no special case.
- Compare **nodes, not values** — values may repeat.

**C++ reference:**

```cpp
class Solution {
public:
    ListNode *detectCycle(ListNode *head) {
        ListNode *slow = head, *fast = head;

        // Phase 1: find a meeting point inside the cycle (if one exists).
        while (fast && fast->next) {
            slow = slow->next;              // +1
            fast = fast->next->next;        // +2
            if (slow == fast) {             // pointer identity, never ->val
                // Phase 2: F + a == 0 (mod C), so F steps from head and F steps
                // from the meeting point both land exactly on the cycle entry.
                ListNode* p = head;
                while (p != slow) {
                    p    = p->next;
                    slow = slow->next;
                }
                return p;                   // == the entry node
            }
        }
        return nullptr;                     // fast fell off the end -> no cycle
    }
};
```

**Dry run:** `3 → 2 → 0 → -4`, with `-4 → 2` (entry is node `2`, index 1). So `F = 1`, `C = 3`.

| tick | slow | fast |
|---|---|---|
| 0 | 3 | 3 |
| 1 | 2 | 0 |
| 2 | 0 | 2 |
| 3 | -4 | -4 → **meet at `-4`** |

Meeting point `M = -4`, which is `a = 2` steps past `E = 2`. Check the congruence: `F + a = 1 + 2 = 3 ≡ 0 (mod 3)` ✓.
Phase 2: `p = 3`, `slow = -4`. One step each → `p = 2`, `slow = 2`. Equal → return node **`2`** ✓.

**Unlocks:**
- **287 Find the Duplicate Number** — **this exact algorithm on an array**, and it is the highest-value delta in the whole day. Read `nums` as a functional graph: `f(i) = nums[i]`, i.e. index `i` has one outgoing edge to index `nums[i]`. Start at index `0`:
  ```cpp
  int slow = nums[0], fast = nums[nums[0]];
  while (slow != fast) { slow = nums[slow]; fast = nums[nums[fast]]; }
  slow = 0;
  while (slow != fast) { slow = nums[slow]; fast = nums[fast]; }
  return slow;
  ```
  **Why a cycle must exist and why index 0 is outside it:** there are `n + 1` indices `0..n` but values are confined to `[1, n]`, so the walk must revisit a node (cycle), and **no edge ever points to index `0`** (`0` is not a legal value) — so `0` has in-degree 0, is not on the cycle, and `F ≥ 1`. The cycle entry is therefore a node with two incoming edges, which is precisely the duplicated value. Same two phases, `nums[x]` substituted for `x->next`. `O(n)` time, `O(1)` space, input unmodified.
- **141 Linked List Cycle** is phase 1 alone (return `bool`), and **202 Happy Number** is the same cycle detection on `f(x) = sum of squared digits`.

---

## LC 143 — Reorder List

**Recognize (target <2 min):** Interleave first-from-front with first-from-back, in place. Do **not** invent a new technique — recognize it as a **composite of three sub-templates you already own**: find-middle (876), reverse (206), merge-two-lists (21). When a list problem looks like it needs random access from the back, the answer is almost always "reverse the second half".

**Plan (say aloud before coding):**
- **Step 1 — find the middle** with slow/fast. Seed `fast = head->next` so that `slow` ends on the **last node of the first half**. That makes the first half `≥` the second half in length for both parities, which is exactly the invariant the merge needs.
- **Step 2 — cut and reverse.** `second = slow->next; slow->next = nullptr;` then the standard 3-line reversal. **The cut is mandatory** — without it, the reversed half still points back into the first half and you build a cycle.
- **Step 3 — merge alternately.** Save both `next` pointers before rewiring; the second-half pointer running out is the natural termination.
- Complexity: **O(n)** time (three linear passes), **O(1)** space. Contrast the `O(n)`-space alternative: dump nodes into a `vector<ListNode*>` and two-pointer them — legitimate, simpler, and worth naming before you commit to the in-place version.

**Edge cases to state:**
- Empty / single node → return immediately (`head->next` would be dereferenced).
- Two nodes → already correct; the merge must not corrupt it.
- Odd length → the middle element ends up **last** (`1→5→2→4→3` for `1..5`). State this explicitly; it's the assertion your dry run checks.
- **Forgetting `slow->next = nullptr`** → infinite list, judge times out rather than failing a case. Name it as the trap.
- On the final merge step the saved `next` is `nullptr`, which correctly terminates the list — don't "fix" it with a guard.
- Function returns `void`: mutate in place, don't build a new list.

**C++ reference:**

```cpp
class Solution {
public:
    void reorderList(ListNode* head) {
        if (!head || !head->next) return;

        // 1. FIND MIDDLE. fast starts one ahead so slow lands on the LAST node of the
        //    first half => len(first) >= len(second) for both odd and even n.
        ListNode *slow = head, *fast = head->next;
        while (fast && fast->next) {
            slow = slow->next;
            fast = fast->next->next;
        }

        // 2. CUT, then REVERSE the second half. The cut is what prevents a cycle.
        ListNode* second = slow->next;
        slow->next = nullptr;
        ListNode* prev = nullptr;
        while (second) {
            ListNode* nxt = second->next;
            second->next  = prev;
            prev = second;
            second = nxt;
        }
        // prev == head of the reversed second half

        // 3. MERGE ALTERNATELY: first, second, first, second, ...
        ListNode* first = head;
        while (prev) {
            ListNode* n1 = first->next;      // save both before rewiring
            ListNode* n2 = prev->next;
            first->next = prev;
            prev->next  = n1;                // on the LAST step n1 is null -> terminates the list
            first = n1;
            prev  = n2;
        }
    }
};
```

**Dry run:** `1→2→3→4→5`.

| step | result |
|---|---|
| find middle | `slow = 1, fast = 2` → `slow = 2, fast = 4` → `fast->next = 5`, so → `slow = 3, fast = null`. `slow = 3`. |
| cut | first half `1→2→3`, second half `4→5` |
| reverse | second half becomes `5→4`, `prev = 5` |
| merge 1 | `n1 = 2`, `n2 = 4`; `1→5`, `5→2`. `first = 2`, `prev = 4` |
| merge 2 | `n1 = 3`, `n2 = null`; `2→4`, `4→3`. `first = 3`, `prev = null` → exit |
| result | **`1→5→2→4→3`** ✓ (odd middle `3` ends up last, as predicted) |

**Unlocks:**
- **234 Palindrome Linked List** — same first two steps (find middle, reverse second half), then **compare** instead of merge. Bonus points for restoring the list afterwards.
- **148 Sort List** — merge sort using the same find-middle + cut, then recurse and merge. `O(n log n)` time; top-down recursion is `O(log n)` stack, bottom-up is the true `O(1)`-space answer.
- **2095 Delete the Middle Node** — find-middle alone, but seed `fast = head->next->next` (or track `prevSlow`) so you hold the node *before* the middle to unlink it.
- **876 Middle of the Linked List** — step 1 in isolation, with `fast = head` when the problem wants the *second* middle for even `n`. **The delta to keep straight: `fast = head` → second middle; `fast = head->next` → first middle.**

---

## LC 2 — Add Two Numbers

**Recognize (target <2 min):** Digits in reverse order = **least-significant first** = exactly the direction grade-school addition runs. So it's a single forward pass with a carry, no reversal needed. (The moment the digits are stored *most*-significant first — LC 445 — you need a stack or a reversal; that contrast is the whole point of the pair.)

**Plan (say aloud before coding):**
- Dummy node + `tail` to build the output; this removes the "is this the first digit?" branch.
- **One loop condition covers all three ways this can end:** `while (l1 || l2 || carry)`. The final `carry` term is what appends the leading `1` in `99 + 1 = 100`, and it is the single most-forgotten piece of this problem.
- Inside: `sum = carry + (l1 ? l1->val : 0) + (l2 ? l2->val : 0)`; then `carry = sum / 10`, digit `= sum % 10`. Max `sum` is `9 + 9 + 1 = 19`, so **carry is always 0 or 1** — no loop, no `long long`, no big-int.
- Complexity: **O(max(n, m))** time, **O(max(n, m))** space for the output (`O(1)` auxiliary).
- **Do not** convert to integers and add. Lists can be 100 digits long; say this out loud, because it's the trap the problem is built around.

**Edge cases to state:**
- Different lengths → the `l1 ? : 0` guards pad with zeros implicitly.
- **Carry out of the most significant digit** (`[9,9] + [1]` → `[0,0,1]`) → handled only by `|| carry` in the loop condition.
- One or both inputs are `[0]` → produces `[0]`, not an empty list.
- Long carry chains (`[9,9,9,9] + [1]`) → cascades correctly with a single `int` carry.
- No leading zeros in the input except the number `0` itself (per constraints) — so no normalization pass is needed.

**C++ reference:**

```cpp
class Solution {
public:
    ListNode* addTwoNumbers(ListNode* l1, ListNode* l2) {
        ListNode dummy(0);              // sentinel: no "first node" special case
        ListNode* tail = &dummy;
        int carry = 0;                  // always 0 or 1, since max sum is 9+9+1 = 19

        // Three termination cases in one condition: l1 left, l2 left, carry left.
        // Dropping `|| carry` is the classic bug: 99 + 1 would return 00 instead of 001.
        while (l1 || l2 || carry) {
            int sum = carry;
            if (l1) { sum += l1->val; l1 = l1->next; }   // shorter list implicitly pads with 0
            if (l2) { sum += l2->val; l2 = l2->next; }

            carry = sum / 10;                             // 0 or 1
            tail->next = new ListNode(sum % 10);          // digits come out least-significant first
            tail = tail->next;
        }
        return dummy.next;
    }
};
```

**Dry run:** `l1 = [9,9]` (99), `l2 = [1]` (1). Expected `[0,0,1]` (100).

| iter | l1 | l2 | carry in | sum | digit out | carry out |
|---|---|---|---|---|---|---|
| 1 | 9 | 1 | 0 | 10 | 0 | 1 |
| 2 | 9 | — | 1 | 10 | 0 | 1 |
| 3 | — | — | 1 | 1 | 1 | 0 |
| exit | all null, carry 0 | | | | | |

Output `0→0→1` = 100 ✓. Iteration 3 exists **only** because of `|| carry`.

**Unlocks:**
- **445 Add Two Numbers II** — same carry logic, digits most-significant first. Either push both lists onto stacks and pop (`O(n)` space), or reverse both, run LC 2, reverse the result (`O(1)` space). **Delta: build the result by prepending (`node->next = resultHead; resultHead = node;`) instead of appending — that removes the final reversal for free.**
- **369 / 66 Plus One** — the degenerate case where one operand is `1`; propagate the carry and prepend a new head only if it survives past the front.
- **43 Multiply Strings** (Day 24) — the same digit-by-digit carry discipline in two dimensions: `res[i+j+1] += a[i]*b[j]`, then one normalization sweep. Same invariant, wider carry.

---

## 5-line notes (15-min read — pair with your `annotated-solutions.md`)

**LC 19 — Remove Nth Node From End**
1. Dummy node; `fast` and `slow` both start at `&dummy`.
2. Advance `fast` exactly `n` steps, then move both until `fast->next == nullptr`.
3. `slow` now sits on the node *before* the target: `slow->next = slow->next->next`.
4. Starting both at the dummy is what makes "remove the head" (`n == len`) need no special case.
5. `return dummy.next`, never `head` — `head` may be the node you just deleted.

**LC 82 — Remove Duplicates from Sorted List II** (delete *all* duplicates)
1. Dummy; `prev = &dummy`, `cur = head`.
2. If `cur->next && cur->val == cur->next->val`: advance `cur` past the **entire** run of equal values, then `prev->next = cur->next`... i.e. link `prev` to the first node after the run — do **not** advance `prev`.
3. Otherwise the node is unique: `prev = cur`.
4. Always `cur = cur->next` at the end of the iteration; the "skip the whole run" loop must use `cur->next->val == cur->val`, not a saved value, or you drop one node.
5. Contrast **83**, which keeps one copy: there you compare `cur->val == cur->next->val` and only skip `cur->next` — no `prev` needed at all.

**LC 86 — Partition List**
1. **Two** dummies: `lessDummy` / `geDummy`, with tails `lt` / `gt`.
2. One pass: append each node to `lt` or `gt` depending on `val < x`; never allocate.
3. Splice: `lt->next = geDummy.next;` then `return lessDummy.next;`.
4. **`gt->next = nullptr;` before splicing** — otherwise the last `>= x` node still points into the old list and you create a cycle. This is *the* bug in this problem.
5. Stability is required (relative order preserved within each partition), which single-pass appending gives you for free.

**LC 328 — Odd Even Linked List**
1. `odd = head`, `even = head->next`, and **save `evenHead = even`** before touching anything.
2. Loop `while (even && even->next)`: `odd->next = even->next; odd = odd->next; even->next = odd->next; even = even->next;`.
3. After the loop, `odd->next = evenHead` to join the two chains.
4. Guard `if (!head || !head->next) return head;` — the loop dereferences `head->next`.
5. Same two-chain-weave shape as 86 and 725; positions are 1-indexed, so "odd" means 1st, 3rd, 5th — not odd *values*.

**LC 147 — Insertion Sort List**
1. Dummy as the head of the sorted prefix; move nodes from the input one at a time.
2. For each node, scan the sorted prefix from `&dummy` for the first `p` with `p->next->val > cur->val`, then splice `cur` in.
3. Save `nxt = cur->next` before splicing, or you lose the rest of the input.
4. Optimization worth mentioning: if `cur->val >= sortedTail->val`, append directly — makes already-sorted input `O(n)`.
5. `O(n²)` worst case; **148 (merge sort) is the `O(n log n)` answer** — name that contrast before an interviewer asks.

**LC 707 — Design Linked List**
1. Sentinel head node + an explicit `size` field; the sentinel makes `addAtHead` and `addAtIndex(0)` the same code path.
2. Every public method validates `index` first: `get` returns `-1` out of range; `addAtIndex` is a no-op if `index > size`.
3. `addAtIndex(size)` == append — accept it, don't reject it. Off-by-one here is the whole problem.
4. Walk `index` steps from the sentinel to land on the node *before* the target position, then splice.
5. Doubly-linked with head+tail sentinels turns every operation into `O(min(index, size-index))` — mention it as the upgrade.

**LC 237 — Delete Node in a Linked List**
1. You are given the node to delete, **not** its predecessor, so you cannot unlink it.
2. Trick: copy the successor's value into this node, then unlink the successor — `node->val = node->next->val; node->next = node->next->next;`.
3. You're deleting a *value* by overwriting, not deleting the object at that address.
4. Only valid because the problem guarantees the node is **not the tail**; a tail node genuinely cannot be deleted this way.
5. The lesson generalizes: when you lack a `prev` pointer, consider mutating data instead of structure.

---

## 60-second recap

> ```
> ┌────────────────────────────────────────────────────────────────────────┐
> │ LINKED LISTS — 60-SECOND RECAP                                         │
> ├────────────────────────────────────────────────────────────────────────┤
> │ DISCIPLINE 1  ListNode dummy(0, head); prev = &dummy; ...              │
> │               return dummy.next;   ← NEVER `return head`                │
> │               Use it whenever the head can move/vanish, or you BUILD    │
> │               a list. TWO dummies when splitting (86/328/725) — and     │
> │               null-terminate the second list or you make a cycle.       │
> │                                                                        │
> │ DISCIPLINE 2  nxt = cur->next; cur->next = prev; prev = cur; cur = nxt; │
> │               Save BEFORE you overwrite. Seed prev = `stop` to reverse  │
> │               a sub-range [head, stop) — that auto-stitches the tail.   │
> │               After reversing: the old head IS the new tail.            │
> │                                                                        │
> │ THE 4 PRIMITIVES (everything today is a composition of these)          │
> │   find middle   slow/fast   · reverse (3 lines) · merge two · carry     │
> │                                                                        │
> │ 25 IS THE MASTER TEMPLATE                                              │
> │   groupPrev / kth / groupNext; count k FIRST, `if (!kth) break;` BEFORE │
> │   mutating (that's what leaves the short tail alone).                   │
> │   24  = k 2          92  = one group at an offset, no bail-out check    │
> │   61  = same walk+cut+stitch, k %= n first (rotation, not reversal)     │
> │   2074= same loop, size grows 1,2,3…, reverse only if COUNT is even     │
> │                                                                        │
> │ 138  weave clone after original => x->next IS clone(x): the list is the │
> │      hash map. 3 separate passes (weave / wire randoms / unweave), and  │
> │      pass 3 must RESTORE the originals. O(1) extra space.               │
> │                                                                        │
> │ 142  Floyd. Meet inside the cycle, then restart p at head and step both │
> │      by 1: F + a ≡ 0 (mod C), so both land on the entry after F steps.  │
> │      >>> 287 IS THIS ALGORITHM ON AN ARRAY: f(i)=nums[i]; index 0 has   │
> │      in-degree 0 (values are 1..n) so 0 is off-cycle, F>=1, and the     │
> │      entry = the duplicate. slow=nums[slow], fast=nums[nums[fast]].     │
> │      Compare NODES, never values.                                       │
> │                                                                        │
> │ 143  composite: find middle → CUT (slow->next = nullptr!) → reverse 2nd │
> │      half → merge alternately. Seed fast = head->next so the first half │
> │      is never shorter. Odd middle ends up LAST.                         │
> │                                                                        │
> │ 2    while (l1 || l2 || carry)  ← the `|| carry` appends the leading 1.  │
> │      carry is only ever 0 or 1. Never convert to int (100-digit inputs).│
> │      445 = same, MSB-first: prepend the result instead of appending.     │
> │                                                                        │
> │ PRE-FLIGHT  empty · 1 node · 2 nodes · at head · at tail · k > n · k==1  │
> │ TOP BUGS    return head instead of dummy.next · forgot to cut before    │
> │             reversing (cycle → TLE, not WA) · dropped `|| carry` ·      │
> │             mutated cur->next before saving it · compared ->val not ptr │
> └────────────────────────────────────────────────────────────────────────┘
> ```

**Warm-up for tomorrow:** rewrite LC 25 from a blank file, no notes, and re-derive the `F + a ≡ 0 (mod C)` argument for 142 out loud. If either fails, it goes on the AGAIN pile for the D12 checkpoint.
