# Sliding Window - Intermediate Problems

## Problem 1: Minimum Window Substring (LC 76)

**Problem**: Find shortest substring of s that contains all characters of t.

**Pattern**: Variable window — find shortest valid (all chars of t present)

```java
class Solution {
    public String minWindow(String s, String t) {
        int[] need = new int[128];
        for (char c : t.toCharArray()) need[c]++;
        int required = t.length();
        
        int left = 0, minLen = Integer.MAX_VALUE, minStart = 0;
        for (int right = 0; right < s.length(); right++) {
            if (need[s.charAt(right)]-- > 0) required--;
            
            while (required == 0) {
                if (right - left + 1 < minLen) {
                    minLen = right - left + 1;
                    minStart = left;
                }
                if (++need[s.charAt(left)] > 0) required++;
                left++;
            }
        }
        return minLen == Integer.MAX_VALUE ? "" : s.substring(minStart, minStart + minLen);
    }
}
```

**Key Insight**: `need[c]` tracks deficit (positive = still need, zero/negative = have enough/surplus). `required` counts total outstanding characters.

---

## Problem 2: Longest Repeating Character Replacement (LC 424)

**Problem**: Longest substring where you can replace at most k characters to make all same.

**Pattern**: Variable window — longest where (window_size - max_freq) <= k

```java
class Solution {
    public int characterReplacement(String s, int k) {
        int[] freq = new int[26];
        int left = 0, maxFreq = 0, result = 0;
        for (int right = 0; right < s.length(); right++) {
            freq[s.charAt(right) - 'A']++;
            maxFreq = Math.max(maxFreq, freq[s.charAt(right) - 'A']);
            
            while (right - left + 1 - maxFreq > k) {
                freq[s.charAt(left) - 'A']--;
                left++;
            }
            result = Math.max(result, right - left + 1);
        }
        return result;
    }
}
```

**Why not update maxFreq when shrinking?** We only care about the maximum possible window. If maxFreq was achieved before, we can't get a longer window without exceeding it. The window only grows when maxFreq increases.

---

## Problem 3: Sliding Window Maximum (LC 239)

**Problem**: Return max element in each window of size k.

**Pattern**: Fixed window + monotonic deque

```java
class Solution {
    public int[] maxSlidingWindow(int[] nums, int k) {
        Deque<Integer> dq = new ArrayDeque<>(); // stores indices, front = max
        int[] result = new int[nums.length - k + 1];
        
        for (int i = 0; i < nums.length; i++) {
            // remove elements outside window
            while (!dq.isEmpty() && dq.peekFirst() <= i - k)
                dq.pollFirst();
            
            // maintain decreasing order: remove smaller elements from back
            while (!dq.isEmpty() && nums[dq.peekLast()] <= nums[i])
                dq.pollLast();
            
            dq.offerLast(i);
            
            if (i >= k - 1)
                result[i - k + 1] = nums[dq.peekFirst()];
        }
        return result;
    }
}
```

---

## Problem 4: Subarrays with K Different Integers (LC 992)

**Problem**: Count subarrays with exactly K distinct integers.

**Pattern**: exactly(K) = atMost(K) - atMost(K-1)

```java
class Solution {
    public int subarraysWithKDistinct(int[] nums, int k) {
        return atMost(nums, k) - atMost(nums, k - 1);
    }
    
    private int atMost(int[] nums, int k) {
        Map<Integer, Integer> freq = new HashMap<>();
        int left = 0, count = 0;
        for (int right = 0; right < nums.length; right++) {
            if (freq.merge(nums[right], 1, Integer::sum) == 1) k--;
            while (k < 0) {
                if (freq.merge(nums[left], -1, Integer::sum) == 0) k++;
                left++;
            }
            count += right - left + 1;
        }
        return count;
    }
}
```

**Why this works**: `atMost(K)` counts all subarrays with <= K distinct. Subtracting `atMost(K-1)` leaves exactly those with exactly K distinct.

---

## Problem 5: Count Number of Nice Subarrays (LC 1248)

**Problem**: Count subarrays with exactly k odd numbers.

**Pattern**: exactly(K) = atMost(K) - atMost(K-1)

```java
class Solution {
    public int numberOfSubarrays(int[] nums, int k) {
        return atMost(nums, k) - atMost(nums, k - 1);
    }
    
    private int atMost(int[] nums, int k) {
        int left = 0, count = 0;
        for (int right = 0; right < nums.length; right++) {
            if (nums[right] % 2 == 1) k--;
            while (k < 0) {
                if (nums[left] % 2 == 1) k++;
                left++;
            }
            count += right - left + 1;
        }
        return count;
    }
}
```

---

## Problem 6: Max Value of Equation (LC 1499)

**Problem**: Find max `yi + yj + |xi - xj|` where `|xi - xj| <= k` and `i < j`.

**Pattern**: Sliding window + monotonic deque. Rewrite as `(yj + xj) + max(yi - xi)` for all valid i.

```java
class Solution {
    public int findMaxValueOfEquation(int[][] points, int k) {
        Deque<int[]> dq = new ArrayDeque<>(); // {y-x, x}
        int result = Integer.MIN_VALUE;
        
        for (int[] p : points) {
            int x = p[0], y = p[1];
            
            // remove points outside window [x-k, x]
            while (!dq.isEmpty() && x - dq.peekFirst()[1] > k)
                dq.pollFirst();
            
            if (!dq.isEmpty())
                result = Math.max(result, y + x + dq.peekFirst()[0]);
            
            // maintain decreasing deque on (y - x)
            while (!dq.isEmpty() && dq.peekLast()[0] <= y - x)
                dq.pollLast();
            
            dq.offerLast(new int[]{y - x, x});
        }
        return result;
    }
}
```

---

## Problem 7: Shortest Subarray with Sum at Least K (LC 862)

**Problem**: Shortest subarray with sum >= k (array may contain negatives!).

**Pattern**: Prefix sum + monotonic deque (can't use simple sliding window due to negatives)

```java
class Solution {
    public int shortestSubarray(int[] nums, int k) {
        int n = nums.length;
        long[] prefix = new long[n + 1];
        for (int i = 0; i < n; i++) prefix[i + 1] = prefix[i] + nums[i];
        
        Deque<Integer> dq = new ArrayDeque<>(); // indices into prefix array, increasing values
        int result = Integer.MAX_VALUE;
        
        for (int i = 0; i <= n; i++) {
            // check if window is valid: prefix[i] - prefix[dq.peekFirst()] >= k
            while (!dq.isEmpty() && prefix[i] - prefix[dq.peekFirst()] >= k) {
                result = Math.min(result, i - dq.pollFirst());
            }
            // maintain increasing deque
            while (!dq.isEmpty() && prefix[i] <= prefix[dq.peekLast()])
                dq.pollLast();
            dq.offerLast(i);
        }
        return result == Integer.MAX_VALUE ? -1 : result;
    }
}
```

**Why monotonic deque?** We want the largest `prefix[j]` such that `prefix[i] - prefix[j] >= k`. Smaller prefix values at later indices are better candidates — remove dominated elements.

---

## Problem 8: Minimum Number of Flips to Make Binary String Alternating (LC 1888)

**Problem**: Can prepend chars to end. Find min flips to make alternating.

**Pattern**: Circular sliding window of size n over doubled string.

```java
class Solution {
    public int minFlips(String s) {
        int n = s.length();
        String doubled = s + s;
        char[] target0 = new char[2 * n], target1 = new char[2 * n];
        for (int i = 0; i < 2 * n; i++) {
            target0[i] = (i % 2 == 0) ? '0' : '1';
            target1[i] = (i % 2 == 0) ? '1' : '0';
        }
        
        int diff0 = 0, diff1 = 0, result = n;
        for (int i = 0; i < 2 * n; i++) {
            if (doubled.charAt(i) != target0[i]) diff0++;
            if (doubled.charAt(i) != target1[i]) diff1++;
            if (i >= n) {
                if (doubled.charAt(i - n) != target0[i - n]) diff0--;
                if (doubled.charAt(i - n) != target1[i - n]) diff1--;
            }
            if (i >= n - 1)
                result = Math.min(result, Math.min(diff0, diff1));
        }
        return result;
    }
}
```
