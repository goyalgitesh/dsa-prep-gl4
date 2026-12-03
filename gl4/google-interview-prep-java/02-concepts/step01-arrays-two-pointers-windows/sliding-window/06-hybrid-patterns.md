# Sliding Window - Hybrid Patterns

## Pattern 1: Sliding Window + Hash Map

### When to use
When tracking frequencies, counts of distinct elements, or matching character sets.

### Template
```java
Map<Character, Integer> freq = new HashMap<>();
int left = 0;
for (int right = 0; right < n; right++) {
    freq.merge(s.charAt(right), 1, Integer::sum);
    while (/* condition violated based on freq */) {
        char c = s.charAt(left);
        freq.merge(c, -1, Integer::sum);
        if (freq.get(c) == 0) freq.remove(c);
        left++;
    }
    // update result
}
```

### Key problems: Minimum Window Substring, Longest with K Distinct, Subarrays with K Different

---

## Pattern 2: Sliding Window + Monotonic Deque

### When to use
When you need the max/min within the current window efficiently.

### Template
```java
Deque<Integer> dq = new ArrayDeque<>(); // stores indices
for (int i = 0; i < n; i++) {
    // remove expired elements
    while (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();
    // maintain monotonic property (decreasing for max)
    while (!dq.isEmpty() && arr[dq.peekLast()] <= arr[i]) dq.pollLast();
    dq.offerLast(i);
    // dq.peekFirst() is index of max in current window
}
```

### Key problems: Sliding Window Maximum (LC 239), Shortest Subarray Sum >= K (LC 862), Jump Game VI (LC 1696)

---

## Pattern 3: Sliding Window + Prefix Sum

### When to use
When dealing with negative numbers where simple sum tracking doesn't maintain monotonicity.

### Template
```java
long[] prefix = new long[n + 1];
for (int i = 0; i < n; i++) prefix[i + 1] = prefix[i] + nums[i];
// Use deque/TreeSet on prefix values to find valid windows
```

### Example: Shortest Subarray with Sum at Least K (negative numbers allowed)
The deque maintains indices with increasing prefix values. For each new prefix[i], pop from front while `prefix[i] - prefix[front] >= k`.

---

## Pattern 4: Sliding Window + Binary Search

### When to use
When the window needs to satisfy a complex condition checkable via binary search on sorted data.

### Template
```java
TreeMap<Integer, Integer> window = new TreeMap<>(); // multiset: value -> count
for (int right = 0; right < n; right++) {
    window.merge(nums[right], 1, Integer::sum);
    if (right >= k) {
        // erase ONE copy of the outgoing value
        if (window.merge(nums[right - k], -1, Integer::sum) == 0) window.remove(nums[right - k]);
    }
    
    // Binary search within the window (TreeMap is sorted)
    Integer it = window.ceilingKey(target); // first element >= target, or null
    // check condition...
}
```

### Example: Contains Duplicate III (LC 220) — elements within index diff k and value diff t

```java
class Solution {
    public boolean containsNearbyAlmostDuplicate(int[] nums, int indexDiff, int valueDiff) {
        TreeSet<Long> window = new TreeSet<>();
        for (int i = 0; i < nums.length; i++) {
            Long it = window.ceiling((long) nums[i] - valueDiff);
            if (it != null && it <= (long) nums[i] + valueDiff)
                return true;
            window.add((long) nums[i]);
            if (i >= indexDiff) window.remove((long) nums[i - indexDiff]);
        }
        return false;
    }
}
```

---

## Pattern 5: Sliding Window + Two Pointers (Multi-window)

### When to use
When you need to track multiple window boundaries simultaneously.

### Template: Count Subarrays with Fixed Bounds
```java
int lastMin = -1, lastMax = -1, lastBad = -1;
for (int i = 0; i < n; i++) {
    if (/* out of bounds */) lastBad = i;
    if (/* equals min */) lastMin = i;
    if (/* equals max */) lastMax = i;
    result += Math.max(0, Math.min(lastMin, lastMax) - lastBad);
}
```

---

## Pattern 6: Sliding Window + Sorting (on a separate dimension)

### When to use
When the window is defined on one axis (e.g., index proximity) but the condition involves values that benefit from sorting.

### Example: Sliding Window Median (LC 480)
```java
class Solution {
    // lo = max-heap, hi = min-heap, both as sorted multisets (TreeMap value -> count)
    private final TreeMap<Integer, Integer> lo = new TreeMap<>(), hi = new TreeMap<>();
    private int loSize = 0, hiSize = 0;

    private void add(TreeMap<Integer, Integer> m, int x) { m.merge(x, 1, Integer::sum); }
    private void removeOne(TreeMap<Integer, Integer> m, int x) {
        if (m.merge(x, -1, Integer::sum) == 0) m.remove(x);
    }

    public double[] medianSlidingWindow(int[] nums, int k) {
        double[] result = new double[nums.length - k + 1];
        int idx = 0;
        
        for (int i = 0; i < nums.length; i++) {
            // add element
            add(lo, nums[i]); loSize++;
            int top = lo.lastKey();
            removeOne(lo, top); loSize--;
            add(hi, top); hiSize++;
            if (hiSize > loSize) {
                int bottom = hi.firstKey();
                removeOne(hi, bottom); hiSize--;
                add(lo, bottom); loSize++;
            }
            
            if (i >= k - 1) {
                if (k % 2 == 1) result[idx++] = lo.lastKey();
                else result[idx++] = ((double) lo.lastKey() + hi.firstKey()) / 2; // double avoids int overflow
                
                // remove outgoing element
                int out = nums[i - k + 1];
                if (lo.containsKey(out)) { removeOne(lo, out); loSize--; }
                else { removeOne(hi, out); hiSize--; }
                
                // rebalance
                while (loSize < (loSize + hiSize + 1) / 2) {
                    int x = hi.firstKey(); removeOne(hi, x); hiSize--; add(lo, x); loSize++;
                }
                while (loSize > (loSize + hiSize + 1) / 2) {
                    int x = lo.lastKey(); removeOne(lo, x); loSize--; add(hi, x); hiSize++;
                }
            }
        }
        return result;
    }
}
```
