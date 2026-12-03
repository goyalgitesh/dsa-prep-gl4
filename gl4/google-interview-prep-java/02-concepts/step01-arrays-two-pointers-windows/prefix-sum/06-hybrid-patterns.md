# Prefix Sum - Hybrid Patterns

## Pattern 1: Prefix Sum + Hash Map (The "Sum = K" Pattern)

### Template
```java
int subarrayWithProperty(int[] nums, int k) {
    Map<Integer, Integer> count = new HashMap<>(); // prefix_value → count
    count.put(0, 1);
    int prefix = 0, result = 0;
    for (int num : nums) {
        prefix += num; // or XOR, or transform
        result += count.getOrDefault(prefix - k, 0); // complement lookup
        count.merge(prefix, 1, Integer::sum);
    }
    return result;
}
```

### Variants
- **Count subarrays with sum = k**: Track `prefix - k` (LC 560)
- **Longest subarray with sum = k**: Store first occurrence (LC 325)
- **Divisible by k**: Track `prefix % k` (LC 974)
- **Equal 0s and 1s**: Replace 0→-1, sum = 0 (LC 525)

---

## Pattern 2: Prefix Sum + Binary Search

### When to use
When prefix sums are monotonically increasing (all positive values) and you need to find boundaries.

### Template
```java
// Find leftmost index where prefix sum exceeds threshold
long[] prefix = new long[n + 1];
for (int i = 0; i < n; i++) prefix[i + 1] = prefix[i] + nums[i];

// For each right, binary search for left where prefix[right] - prefix[left] >= target
for (int r = 1; r <= n; r++) {
    // upperBound(arr, from, to, key): first index in [from, to) with arr[idx] > key (hand-written helper;
    // Arrays.binarySearch gives no first/last guarantee with duplicates)
    int idx = upperBound(prefix, 0, r, prefix[r] - target);
    // idx-1 is the rightmost start giving sum >= target
}
```

---

## Pattern 3: Prefix Sum + Monotonic Stack

### When to use
For problems combining element boundaries (stack) with range sums (prefix).

### Template
```java
long[] prefix = new long[n + 1];
for (int i = 0; i < n; i++) prefix[i + 1] = prefix[i] + nums[i];

Deque<Integer> st = new ArrayDeque<>();
for (int i = 0; i < n; i++) {
    while (!st.isEmpty() && nums[st.peek()] > nums[i]) {
        int idx = st.pop();
        int left = st.isEmpty() ? -1 : st.peek();
        long rangeSum = prefix[i] - prefix[left + 1];
        // contribution = nums[idx] * rangeSum
    }
    st.push(i);
}
```

### Key problem: Sum of Total Strength of Wizards (LC 2281) — needs prefix of prefix sums

---

## Pattern 4: Prefix Sum + Sliding Window

### When to use
When sliding window needs range sum queries for non-trivial conditions.

### Example: Maximum Subarray Sum with window size constraint
```java
// Max subarray sum with length between minLen and maxLen
// prefix[j] - min(prefix[i]) where j - maxLen <= i <= j - minLen
// Use deque to track min prefix in valid range
```

---

## Pattern 5: Difference Array + 2D Prefix Sum

### When to use
Multiple rectangular range updates followed by point queries.

### Template
```java
// Apply update to rectangle (r1,c1)-(r2,c2):
diff[r1][c1] += val;
diff[r1][c2 + 1] -= val;
diff[r2 + 1][c1] -= val;
diff[r2 + 1][c2 + 1] += val;

// Reconstruct by computing 2D prefix sum of diff array
```

---

## Pattern 6: Prefix Sum + DP

### When to use
DP transitions that need range sums for efficient computation.

### Example: Minimum Cost to Cut a Stick (prefix for rod segment lengths)
```java
// dp[i][j] = min cost to cut segment between cuts[i] and cuts[j]
// Cost of a cut = length of current segment = prefix[j] - prefix[i]
```
