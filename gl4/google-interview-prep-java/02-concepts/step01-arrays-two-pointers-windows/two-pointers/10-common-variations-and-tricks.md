# Two Pointers - Common Variations & Tricks

## Trick 1: Duplicate Handling in kSum

```java
// At the outer loop level:
if (i > start && nums[i] == nums[i - 1]) continue;

// After finding a valid pair:
while (left < right && nums[left] == nums[left + 1]) left++;
while (left < right && nums[right] == nums[right - 1]) right--;
left++; right--;  // move past the current values
```

**Why both levels?** Outer skip prevents starting with same first element. Inner skip prevents same pair in the two-pointer phase.

## Trick 2: Three Pointers (Dutch National Flag)

For partitioning into 3 groups (values < pivot, == pivot, > pivot):

```java
// swap(a, i, j) is a small helper: int t = a[i]; a[i] = a[j]; a[j] = t;
int low = 0, mid = 0, high = n - 1;
while (mid <= high) {
    if (arr[mid] < pivot) swap(arr, low++, mid++);
    else if (arr[mid] > pivot) swap(arr, mid, high--);
    else mid++;
}
// Result: [low..] all < pivot, [low..mid-1] == pivot, [high+1..] > pivot
```

**Critical**: Don't advance `mid` after swapping with `high` — the swapped element is unexamined.

## Trick 3: Read-Write Pointer Pattern

For in-place array modification without extra space:

```java
// Keep at most k duplicates:
int write = 0;
for (int read = 0; read < n; read++) {
    if (write < k || nums[read] != nums[write - k]) {
        nums[write++] = nums[read];
    }
}
// For k=1: Remove all duplicates
// For k=2: Allow at most 2 of each (LC 80)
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

```java
// Standard palindrome check:
while (left < right && s.charAt(left) == s.charAt(right)) { left++; right--; }

// Valid Palindrome II (can remove at most one char):
boolean validPalindrome(String s) {
    int l = 0, r = s.length() - 1;
    while (l < r) {
        if (s.charAt(l) != s.charAt(r))
            return isPalin(s, l + 1, r) || isPalin(s, l, r - 1);
        l++; r--;
    }
    return true;
}
```

## Trick 6: Fast-Slow Pointer Variants

```java
// Find 1/3 point: fast moves 3x
// Find cycle length: after meeting, count until they meet again
// Find kth from end: gap of k between two pointers

// Happy Number (LC 202): fast-slow on the transformation function
int next(int n) {
    int sum = 0;
    while (n != 0) { sum += (n % 10) * (n % 10); n /= 10; }
    return sum;
}
boolean isHappy(int n) {
    int slow = n, fast = n;
    do {
        slow = next(slow);
        fast = next(next(fast));
    } while (slow != fast);
    return slow == 1;
}
```

## Trick 7: Counting Valid Pairs with Opposite Direction

```java
// Count pairs where sum < target:
while (left < right) {
    if (nums[left] + nums[right] < target) {
        count += right - left; // ALL pairs (left, left+1), ..., (left, right)
        left++;
    } else {
        right--;
    }
}

// Count pairs where sum > target:
while (left < right) {
    if (nums[left] + nums[right] > target) {
        count += right - left; // ALL pairs (left, right), (left+1, right), ...
        right--;
    } else {
        left++;
    }
}
```

## Trick 8: Circular Array Two Pointers

```java
// For circular problems, either:
// 1. Double the array: arr + arr, use modulo
// 2. Use modular arithmetic for indices
int next(int i, int n) { return (i + 1) % n; }
int prev(int i, int n) { return (i - 1 + n) % n; }
```

## Trick 9: Dummy Node for Linked Lists

```java
// Always use dummy when the head might change:
ListNode dummy = new ListNode(0);
dummy.next = head;
// Work with dummy.next as the real head
return dummy.next;
```

## Trick 10: In-Place Reversal of Linked List Segment

```java
// Reverse between positions left and right:
ListNode reverseBetween(ListNode head, int left, int right) {
    ListNode dummy = new ListNode(0); dummy.next = head;
    ListNode prev = dummy;
    for (int i = 1; i < left; i++) prev = prev.next;
    
    ListNode curr = prev.next;
    for (int i = 0; i < right - left; i++) {
        ListNode next = curr.next;
        curr.next = next.next;
        next.next = prev.next;
        prev.next = next;
    }
    return dummy.next;
}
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
