# Two Pointers - Common Variations & Tricks

## Trick 1: Duplicate Handling in kSum

```python
# At the outer loop level:
if i > start and nums[i] == nums[i - 1]:
    continue

# After finding a valid pair:
while left < right and nums[left] == nums[left + 1]:
    left += 1
while left < right and nums[right] == nums[right - 1]:
    right -= 1
left += 1
right -= 1  # move past the current values
```

**Why both levels?** Outer skip prevents starting with same first element. Inner skip prevents same pair in the two-pointer phase.

## Trick 2: Three Pointers (Dutch National Flag)

For partitioning into 3 groups (values < pivot, == pivot, > pivot):

```python
low, mid, high = 0, 0, n - 1
while mid <= high:
    if arr[mid] < pivot:
        arr[low], arr[mid] = arr[mid], arr[low]
        low += 1
        mid += 1
    elif arr[mid] > pivot:
        arr[mid], arr[high] = arr[high], arr[mid]
        high -= 1
    else:
        mid += 1
# Result: [low..] all < pivot, [low..mid-1] == pivot, [high+1..] > pivot
```

**Critical**: Don't advance `mid` after swapping with `high` — the swapped element is unexamined.

## Trick 3: Read-Write Pointer Pattern

For in-place array modification without extra space:

```python
# Keep at most k duplicates:
write = 0
for read in range(n):
    if write < k or nums[read] != nums[write - k]:
        nums[write] = nums[read]
        write += 1
# For k=1: Remove all duplicates
# For k=2: Allow at most 2 of each (LC 80)
```

## Trick 4: Opposite Direction Correctness Proof

To prove no valid pair is missed with opposite-direction pointers:
```
Invariant: The answer, if it exists, is always in [left, right].

When we move left++: we're saying "no pair (left, j) for j < right works"
  Proof: If nums[left] + nums[right] < target, then nums[left] + nums[j] < target
  for all j < right (since array is sorted). So left is useless.

When we move right--: symmetric argument.
```

## Trick 5: Comparing from Ends (Palindrome Variants)

```python
# Standard palindrome check:
while left < right and s[left] == s[right]:
    left += 1
    right -= 1

# Valid Palindrome II (can remove at most one char):
def validPalindrome(s: str) -> bool:
    l, r = 0, len(s) - 1
    while l < r:
        if s[l] != s[r]:
            return isPalin(s, l + 1, r) or isPalin(s, l, r - 1)
        l += 1
        r -= 1
    return True
```

## Trick 6: Fast-Slow Pointer Variants

```python
# Find 1/3 point: fast moves 3x
# Find cycle length: after meeting, count until they meet again
# Find kth from end: gap of k between two pointers

# Happy Number (LC 202): fast-slow on the transformation function
def next_num(n: int) -> int:
    total = 0
    while n:
        total += (n % 10) * (n % 10)
        n //= 10
    return total

def isHappy(n: int) -> bool:
    slow = fast = n
    while True:  # do-while
        slow = next_num(slow)
        fast = next_num(next_num(fast))
        if slow == fast:
            break
    return slow == 1
```

## Trick 7: Counting Valid Pairs with Opposite Direction

```python
# Count pairs where sum < target:
while left < right:
    if nums[left] + nums[right] < target:
        count += right - left  # ALL pairs (left, left+1), ..., (left, right)
        left += 1
    else:
        right -= 1

# Count pairs where sum > target:
while left < right:
    if nums[left] + nums[right] > target:
        count += right - left  # ALL pairs (left, right), (left+1, right), ...
        right -= 1
    else:
        left += 1
```

## Trick 8: Circular Array Two Pointers

```python
# For circular problems, either:
# 1. Double the array: arr + arr, use modulo
# 2. Use modular arithmetic for indices
def next_idx(i: int, n: int) -> int:
    return (i + 1) % n

def prev_idx(i: int, n: int) -> int:
    return (i - 1 + n) % n  # Python's % is already non-negative for n > 0, but this form is portable
```

## Trick 9: Dummy Node for Linked Lists

```python
# Always use dummy when the head might change:
dummy = ListNode(0)
dummy.next = head
# Work with dummy.next as the real head
return dummy.next
```

## Trick 10: In-Place Reversal of Linked List Segment

```python
# Reverse between positions left and right:
def reverseBetween(head: Optional[ListNode], left: int, right: int) -> Optional[ListNode]:
    dummy = ListNode(0)
    dummy.next = head
    prev = dummy
    for _ in range(1, left):
        prev = prev.next

    curr = prev.next
    for _ in range(right - left):
        nxt = curr.next
        curr.next = nxt.next
        nxt.next = prev.next
        prev.next = nxt
    return dummy.next
```

## Quick Reference: Which Subtype?

| Situation | Subtype | Key Decision |
|---|---|---|
| Sorted + find pair | Opposite | Move based on sum comparison |
| Remove/filter in-place | Same (read-write) | Write only when condition met |
| Merge two sorted | Merge-style | Advance smaller |
| Linked list cycle | Fast-slow | Fast=2x, slow=1x |
| Partition into groups | Three pointers | Don't advance mid on high-swap |
| kSum (k>2) | Nested + opposite | Sort + skip duplicates at each level |
