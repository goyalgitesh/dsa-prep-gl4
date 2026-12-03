# Prefix Sum - Intermediate Problems

## Problem 1: Subarray Sums Divisible by K (LC 974)

**Problem**: Count subarrays with sum divisible by k.

**Pattern**: Prefix mod k + count of same remainders. If prefix[j] % k == prefix[i] % k, then sum(i+1..j) is divisible by k.

```java
class Solution {
    public int subarraysDivByK(int[] nums, int k) {
        Map<Integer, Integer> count = new HashMap<>();
        count.put(0, 1);
        int prefix = 0, result = 0;
        for (int num : nums) {
            prefix = ((prefix + num) % k + k) % k; // handle negative (Java % keeps the dividend's sign)
            result += count.getOrDefault(prefix, 0);
            count.merge(prefix, 1, Integer::sum);
        }
        return result;
    }
}
```

---

## Problem 2: Make Sum Divisible by P (LC 1590)

**Problem**: Remove smallest subarray to make total sum divisible by p.

**Pattern**: Need `prefix[j] - prefix[i] ≡ totalSum % p (mod p)`. Find closest such i to j.

```java
class Solution {
    public int minSubarray(int[] nums, int p) {
        int n = nums.length;
        long totalMod = 0;
        for (int x : nums) totalMod = (totalMod + x) % p;
        if (totalMod == 0) return 0;

        Map<Integer, Integer> last = new HashMap<>();
        last.put(0, -1);
        long prefix = 0;
        int result = n;
        for (int i = 0; i < n; i++) {
            prefix = (prefix + nums[i]) % p;
            int target = (int) ((prefix - totalMod % p + p) % p);
            if (last.containsKey(target))
                result = Math.min(result, i - last.get(target));
            last.put((int) prefix, i);
        }
        return result == n ? -1 : result;
    }
}
```

---

## Problem 3: Contiguous Array (LC 525)

**Problem**: Longest subarray with equal number of 0s and 1s.

**Pattern**: Replace 0 with -1, then longest subarray with sum = 0. First occurrence of each prefix sum.

```java
class Solution {
    public int findMaxLength(int[] nums) {
        Map<Integer, Integer> first = new HashMap<>();
        first.put(0, -1);
        int prefix = 0, result = 0;
        for (int i = 0; i < nums.length; i++) {
            prefix += (nums[i] == 1) ? 1 : -1;
            if (first.containsKey(prefix))
                result = Math.max(result, i - first.get(prefix));
            else
                first.put(prefix, i);
        }
        return result;
    }
}
```

---

## Problem 4: Longest Well-Performing Interval (LC 1124)

**Problem**: Longest subarray where count of hours > 8 exceeds count of hours <= 8.

**Pattern**: Map to +1/-1, find longest subarray with positive sum. Use prefix sum + hashmap.

```java
class Solution {
    public int longestWPI(int[] hours) {
        Map<Integer, Integer> first = new HashMap<>();
        int prefix = 0, result = 0;
        for (int i = 0; i < hours.length; i++) {
            prefix += (hours[i] > 8) ? 1 : -1;
            if (prefix > 0) {
                result = i + 1;
            } else {
                if (first.containsKey(prefix - 1))
                    result = Math.max(result, i - first.get(prefix - 1));
                if (!first.containsKey(prefix))
                    first.put(prefix, i);
            }
        }
        return result;
    }
}
```

---

## Problem 5: Maximum Size Subarray Sum Equals K (LC 325)

**Problem**: Longest subarray with sum exactly k.

**Pattern**: Store first occurrence of each prefix sum.

```java
class Solution {
    public int maxSubArrayLen(int[] nums, int k) {
        Map<Integer, Integer> first = new HashMap<>();
        first.put(0, -1);
        int prefix = 0, result = 0;
        for (int i = 0; i < nums.length; i++) {
            prefix += nums[i];
            if (first.containsKey(prefix - k))
                result = Math.max(result, i - first.get(prefix - k));
            if (!first.containsKey(prefix))
                first.put(prefix, i);
        }
        return result;
    }
}
```

---

## Problem 6: Count Number of Nice Subarrays (LC 1248)

**Problem**: Count subarrays with exactly k odd numbers.

**Pattern**: Prefix count of odds + hashmap (same as subarray sum = k with binary values).

```java
class Solution {
    public int numberOfSubarrays(int[] nums, int k) {
        Map<Integer, Integer> count = new HashMap<>();
        count.put(0, 1);
        int prefix = 0, result = 0;
        for (int num : nums) {
            prefix += num % 2;
            result += count.getOrDefault(prefix - k, 0);
            count.merge(prefix, 1, Integer::sum);
        }
        return result;
    }
}
```

---

## Problem 7: Number of Subarrays with Bounded Maximum (LC 795)

**Problem**: Count subarrays where max element is in [left, right].

**Pattern**: atMost(right) - atMost(left - 1), where atMost(x) counts subarrays with all elements <= x.

```java
class Solution {
    public int numSubarrayBoundedMax(int[] nums, int left, int right) {
        return atMost(nums, right) - atMost(nums, left - 1);
    }

    public int atMost(int[] nums, int bound) {
        int count = 0, curr = 0;
        for (int num : nums) {
            curr = (num <= bound) ? curr + 1 : 0;
            count += curr;
        }
        return count;
    }
}
```

---

## Problem 8: Sum of All Odd Length Subarrays (LC 1588)

**Problem**: Sum of all odd-length subarrays.

**Pattern**: For each element, count how many odd-length subarrays include it.

```java
class Solution {
    public int sumOddLengthSubarrays(int[] arr) {
        int n = arr.length, result = 0;
        for (int i = 0; i < n; i++) {
            int left = i + 1, right = n - i; // subarrays including arr[i]
            int total = left * right; // total subarrays containing arr[i]
            int odd = (total + 1) / 2; // odd-length ones
            result += odd * arr[i];
        }
        return result;
    }
}
```
