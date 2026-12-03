# Two Pointers - Problem Solving Framework

## Step-by-Step Decision Process

### Step 1: Identify if Two Pointers Applies

Ask these questions:
1. Is the input sorted or can sorting help?
2. Are we looking for pairs/tuples with a property?
3. Can we eliminate candidates by moving a pointer?
4. Do we need to process elements in-place?
5. Is this a linked list traversal problem?

### Step 2: Determine the Subtype

```
Sorted array + pair/tuple finding → Opposite direction
In-place modification (remove, partition) → Same direction (read-write)
Two sorted sequences → Merge-style
Linked list cycle/middle → Fast-slow
Area/container optimization → Opposite direction
```

### Step 3: Determine Pointer Movement Rules

```
Opposite direction:
  - Sum too small → move left forward
  - Sum too large → move right backward
  - Found target → process and move both

Same direction:
  - Read pointer always advances
  - Write pointer advances only when condition met

Fast-slow:
  - Fast moves 2, slow moves 1 (or k vs 1)
```

### Step 4: Handle Termination

```
Opposite: while (left < right) — terminates when they meet
Same direction: while (read < n) — terminates when read exhausts array
Merge: while (i < m && j < n) — handle remaining elements after
```

---

## Common Mistakes and Fixes

### Mistake 1: Infinite loop in opposite direction
```
WRONG: Not advancing pointers when target found
RIGHT: After finding a valid pair, advance BOTH pointers
```

### Mistake 2: Duplicate results in kSum
```
WRONG: Not skipping duplicate values
RIGHT: After finding result:
  while (left < right && nums[left] == nums[left + 1]) left++;
  while (left < right && nums[right] == nums[right - 1]) right--;
  left++; right--;
  
  Also skip outer loop duplicates: if (i > start && nums[i] == nums[i - 1]) continue;
```

### Mistake 3: Off-by-one in linked list
```
WRONG: Using head directly (can't handle removing head)
RIGHT: Use dummy node: ListNode dummy = new ListNode(0); dummy.next = head;
```

### Mistake 4: Wrong direction in merge from end
```
WRONG: Merging from front overwrites unprocessed elements
RIGHT: Merge from the end (right to left) into the larger array
```

### Mistake 5: Not handling equal elements in Dutch flag
```
WRONG: Advancing mid when swapping with high
RIGHT: Don't advance mid after swap with high — swapped element needs inspection
       DO advance mid after swap with low — that element came from processed region
```

---

## Interview Tips

### 1. State why two pointers works
"Because the array is sorted, if the sum is too small, moving left forward can only increase it. If too large, moving right backward can only decrease it. This guarantees we don't miss any valid pair."

### 2. Prove no missed solutions
For opposite direction: "Left can only increase, right can only decrease. Every (i, j) pair with i < j is either processed or provably impossible."

### 3. Complexity analysis
- Opposite direction: O(n) — each pointer moves at most n times
- kSum: O(n^(k-1)) — k-2 nested loops × O(n) two-pointer
- Fast-slow: O(n) for detection, O(n) for cycle start

### 4. When interviewer asks "can you do better?"
- If currently O(n²) brute force → try sorting + two pointers for O(n log n)
- If currently O(n log n) with binary search → try two pointers for O(n)

---

## Template Quick Reference

```java
// OPPOSITE DIRECTION (pair finding)
int left = 0, right = n - 1;
while (left < right) {
    if (condition(left, right)) {
        process();
        left++; right--;
    } else if (needMore) left++;
    else right--;
}

// SAME DIRECTION (read-write / partition)
int write = 0;
for (int read = 0; read < n; read++) {
    if (keep(nums[read])) {
        nums[write++] = nums[read]; // or swap
    }
}

// FAST-SLOW (cycle detection)
ListNode slow = head, fast = head;
while (fast != null && fast.next != null) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow == fast) { /* cycle found */ }
}

// MERGE-STYLE (two sequences)
int i = 0, j = 0;
while (i < m && j < n) {
    if (a[i] <= b[j]) process(a[i++]);
    else process(b[j++]);
}
// handle remaining
```
