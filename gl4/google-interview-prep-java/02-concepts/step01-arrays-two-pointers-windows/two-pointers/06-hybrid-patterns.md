# Two Pointers - Hybrid Patterns

## Pattern 1: Two Pointers + Sorting

### When to use
When the problem involves finding pairs/triplets/k-tuples with a sum or comparison condition, sorting enables the two-pointer approach.

### Template: kSum
```java
// General k-sum: sort + recursively reduce to 2Sum
List<List<Integer>> kSum(int[] nums, int k, int start, long target) {
    List<List<Integer>> result = new ArrayList<>();
    if (k == 2) {
        int lo = start, hi = nums.length - 1;
        while (lo < hi) {
            long sum = (long) nums[lo] + nums[hi];
            if (sum == target) {
                result.add(new ArrayList<>(List.of(nums[lo], nums[hi])));
                while (lo < hi && nums[lo] == nums[lo + 1]) lo++;
                while (lo < hi && nums[hi] == nums[hi - 1]) hi--;
                lo++; hi--;
            } else if (sum < target) lo++;
            else hi--;
        }
    } else {
        for (int i = start; i < nums.length - k + 1; i++) {
            if (i > start && nums[i] == nums[i - 1]) continue;
            List<List<Integer>> sub = kSum(nums, k - 1, i + 1, target - nums[i]);
            for (List<Integer> v : sub) { v.add(0, nums[i]); result.add(v); }
        }
    }
    return result;
}
```

---

## Pattern 2: Two Pointers + Binary Search

### When to use
When one dimension is handled by two pointers and another requires binary search for efficiency.

### Example: 3Sum Closest (LC 16)
```java
class Solution {
    public int threeSumClosest(int[] nums, int target) {
        Arrays.sort(nums);
        int closest = nums[0] + nums[1] + nums[2];
        
        for (int i = 0; i < nums.length - 2; i++) {
            int lo = i + 1, hi = nums.length - 1;
            while (lo < hi) {
                int sum = nums[i] + nums[lo] + nums[hi];
                if (Math.abs(sum - target) < Math.abs(closest - target)) closest = sum;
                if (sum < target) lo++;
                else if (sum > target) hi--;
                else return target;
            }
        }
        return closest;
    }
}
```

---

## Pattern 3: Two Pointers + Hash Map

### When to use
When two pointers alone can't handle the problem (e.g., unsorted data, need to track seen elements).

### Example: Two Sum (unsorted) — hash map replaces the second pointer
```java
int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> seen = new HashMap<>();
    for (int i = 0; i < nums.length; i++) {
        int complement = target - nums[i];
        if (seen.containsKey(complement)) return new int[]{seen.get(complement), i};
        seen.put(nums[i], i);
    }
    return new int[]{};
}
```

---

## Pattern 4: Two Pointers + Sliding Window

### When to use
Sliding window IS a special case of two pointers (same direction). The combination arises when both a window constraint and a pointer comparison are needed.

### Example: Longest Substring with At Most Two Distinct (combining window state with pointer logic)
```java
int lengthOfLongestSubstringTwoDistinct(String s) {
    Map<Character, Integer> freq = new HashMap<>();
    int left = 0, result = 0;
    for (int right = 0; right < s.length(); right++) {
        freq.merge(s.charAt(right), 1, Integer::sum);
        while (freq.size() > 2) {
            if (freq.merge(s.charAt(left), -1, Integer::sum) == 0) freq.remove(s.charAt(left));
            left++;
        }
        result = Math.max(result, right - left + 1);
    }
    return result;
}
```

---

## Pattern 5: Two Pointers on Two Arrays (Merge Pattern)

### When to use
When processing two sorted sequences in tandem.

### Example: Find Median of Two Sorted Arrays — virtual merge with pointers
### Example: Intersection of Two Arrays II (LC 350)

```java
class Solution {
    public int[] intersect(int[] nums1, int[] nums2) {
        Arrays.sort(nums1);
        Arrays.sort(nums2);
        List<Integer> result = new ArrayList<>();
        int i = 0, j = 0;
        while (i < nums1.length && j < nums2.length) {
            if (nums1[i] == nums2[j]) {
                result.add(nums1[i]);
                i++; j++;
            } else if (nums1[i] < nums2[j]) i++;
            else j++;
        }
        return result.stream().mapToInt(Integer::intValue).toArray();
    }
}
```

---

## Pattern 6: Two Pointers + Greedy

### When to use
When the greedy choice determines which pointer to advance.

### Example: Assign Cookies (LC 455)
```java
class Solution {
    public int findContentChildren(int[] g, int[] s) {
        Arrays.sort(g);
        Arrays.sort(s);
        int child = 0, cookie = 0;
        while (child < g.length && cookie < s.length) {
            if (s[cookie] >= g[child]) child++;
            cookie++;
        }
        return child;
    }
}
```
