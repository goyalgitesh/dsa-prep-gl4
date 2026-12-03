# Sliding Window - Basic Problems

## Problem 1: Maximum Average Subarray I (LC 643)

**Problem**: Find contiguous subarray of length k with maximum average.

**Pattern**: Fixed-size window

```java
class Solution {
    public double findMaxAverage(int[] nums, int k) {
        double windowSum = 0;
        for (int i = 0; i < k; i++) windowSum += nums[i];
        double maxSum = windowSum;
        
        for (int i = k; i < nums.length; i++) {
            windowSum += nums[i] - nums[i - k];
            maxSum = Math.max(maxSum, windowSum);
        }
        return maxSum / k;
    }
}
```

---

## Problem 2: Minimum Size Subarray Sum (LC 209)

**Problem**: Find shortest subarray with sum >= target (all positive numbers).

**Pattern**: Variable window — find shortest valid

```java
class Solution {
    public int minSubArrayLen(int target, int[] nums) {
        int left = 0, sum = 0, result = Integer.MAX_VALUE;
        for (int right = 0; right < nums.length; right++) {
            sum += nums[right];
            while (sum >= target) {
                result = Math.min(result, right - left + 1);
                sum -= nums[left++];
            }
        }
        return result == Integer.MAX_VALUE ? 0 : result;
    }
}
```

---

## Problem 3: Longest Substring Without Repeating Characters (LC 3)

**Problem**: Find length of longest substring without repeating characters.

**Pattern**: Variable window — find longest valid (no duplicates)

```java
class Solution {
    public int lengthOfLongestSubstring(String s) {
        int[] freq = new int[128];
        int left = 0, result = 0;
        for (int right = 0; right < s.length(); right++) {
            freq[s.charAt(right)]++;
            while (freq[s.charAt(right)] > 1) {
                freq[s.charAt(left)]--;
                left++;
            }
            result = Math.max(result, right - left + 1);
        }
        return result;
    }
}
```

**Alternative** (jump left directly):
```java
int lengthOfLongestSubstring(String s) {
    int[] lastSeen = new int[128];
    Arrays.fill(lastSeen, -1);
    int left = 0, result = 0;
    for (int right = 0; right < s.length(); right++) {
        if (lastSeen[s.charAt(right)] >= left)
            left = lastSeen[s.charAt(right)] + 1;
        lastSeen[s.charAt(right)] = right;
        result = Math.max(result, right - left + 1);
    }
    return result;
}
```

---

## Problem 4: Max Consecutive Ones III (LC 1004)

**Problem**: Longest subarray of 1s after flipping at most k zeros.

**Pattern**: Variable window — longest with at most k zeros

```java
class Solution {
    public int longestOnes(int[] nums, int k) {
        int left = 0, zeros = 0, result = 0;
        for (int right = 0; right < nums.length; right++) {
            if (nums[right] == 0) zeros++;
            while (zeros > k) {
                if (nums[left] == 0) zeros--;
                left++;
            }
            result = Math.max(result, right - left + 1);
        }
        return result;
    }
}
```

---

## Problem 5: Permutation in String (LC 567)

**Problem**: Check if s2 contains a permutation of s1.

**Pattern**: Fixed-size window (size = s1.length) with frequency matching

```java
class Solution {
    public boolean checkInclusion(String s1, String s2) {
        if (s1.length() > s2.length()) return false;
        int[] freq = new int[26];
        for (char c : s1.toCharArray()) freq[c - 'a']++;
        
        int matched = 0, k = s1.length();
        for (int i = 0; i < s2.length(); i++) {
            // add right character
            if (--freq[s2.charAt(i) - 'a'] >= 0) matched++;
            
            // remove left character when window exceeds size k
            if (i >= k) {
                if (++freq[s2.charAt(i - k) - 'a'] > 0) matched--;
            }
            
            if (matched == k) return true;
        }
        return false;
    }
}
```

**Key Insight**: Maintain a frequency deficit. When `matched == k`, all characters are accounted for.

---

## Problem 6: Fruit Into Baskets (LC 904)

**Problem**: Longest subarray with at most 2 distinct values.

**Pattern**: Variable window — longest with at most K distinct (K=2)

```java
class Solution {
    public int totalFruit(int[] fruits) {
        Map<Integer, Integer> freq = new HashMap<>();
        int left = 0, result = 0;
        for (int right = 0; right < fruits.length; right++) {
            freq.merge(fruits[right], 1, Integer::sum);
            while (freq.size() > 2) {
                if (freq.merge(fruits[left], -1, Integer::sum) == 0) freq.remove(fruits[left]);
                left++;
            }
            result = Math.max(result, right - left + 1);
        }
        return result;
    }
}
```

---

## Problem 7: Subarray Product Less Than K (LC 713)

**Problem**: Count subarrays where product of all elements < k.

**Pattern**: Variable window — count valid subarrays (each expansion adds `right - left + 1` new subarrays)

```java
class Solution {
    public int numSubarrayProductLessThanK(int[] nums, int k) {
        if (k <= 1) return 0;
        int left = 0, count = 0;
        long product = 1;
        for (int right = 0; right < nums.length; right++) {
            product *= nums[right];
            while (product >= k) {
                product /= nums[left++];
            }
            count += right - left + 1; // new subarrays ending at right
        }
        return count;
    }
}
```

**Why `right - left + 1`?** When window [left, right] is valid, the new valid subarrays are those ending at `right`: [left..right], [left+1..right], ..., [right..right].

---

## Problem 8: Grumpy Bookstore Owner (LC 1052)

**Problem**: Owner is grumpy on some minutes. Can use technique for k consecutive minutes to suppress grumpiness. Maximize satisfied customers.

**Pattern**: Fixed window to find maximum "extra" gain from the technique

```java
class Solution {
    public int maxSatisfied(int[] customers, int[] grumpy, int minutes) {
        int baseSatisfied = 0;
        for (int i = 0; i < customers.length; i++)
            if (grumpy[i] == 0) baseSatisfied += customers[i];
        
        // Find window of size `minutes` that captures maximum grumpy customers
        int extra = 0, maxExtra = 0;
        for (int i = 0; i < customers.length; i++) {
            if (grumpy[i] == 1) extra += customers[i];
            if (i >= minutes && grumpy[i - minutes] == 1) extra -= customers[i - minutes];
            maxExtra = Math.max(maxExtra, extra);
        }
        return baseSatisfied + maxExtra;
    }
}
```
