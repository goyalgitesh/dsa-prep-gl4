# Two Pointers - Advanced Problems

## Problem 1: 4Sum (LC 18)

**Problem**: Find all unique quadruplets that sum to target.

**Pattern**: Sort + two nested loops + two-pointer for inner pair

```java
class Solution {
    public List<List<Integer>> fourSum(int[] nums, int target) {
        Arrays.sort(nums);
        List<List<Integer>> result = new ArrayList<>();
        int n = nums.length;
        
        for (int i = 0; i < n - 3; i++) {
            if (i > 0 && nums[i] == nums[i - 1]) continue;
            for (int j = i + 1; j < n - 2; j++) {
                if (j > i + 1 && nums[j] == nums[j - 1]) continue;
                int left = j + 1, right = n - 1;
                long remain = (long) target - nums[i] - nums[j];
                
                while (left < right) {
                    long sum = (long) nums[left] + nums[right];
                    if (sum == remain) {
                        result.add(Arrays.asList(nums[i], nums[j], nums[left], nums[right]));
                        while (left < right && nums[left] == nums[left + 1]) left++;
                        while (left < right && nums[right] == nums[right - 1]) right--;
                        left++; right--;
                    } else if (sum < remain) left++;
                    else right--;
                }
            }
        }
        return result;
    }
}
```

---

## Problem 2: Shortest Unsorted Continuous Subarray (LC 581)

**Problem**: Find shortest subarray that, when sorted, makes the whole array sorted.

**Pattern**: Two passes from opposite directions to find boundaries

```java
class Solution {
    public int findUnsortedSubarray(int[] nums) {
        int n = nums.length;
        int maxSeen = Integer.MIN_VALUE, right = -1;
        int minSeen = Integer.MAX_VALUE, left = -1;
        
        for (int i = 0; i < n; i++) {
            maxSeen = Math.max(maxSeen, nums[i]);
            if (nums[i] < maxSeen) right = i;
        }
        
        for (int i = n - 1; i >= 0; i--) {
            minSeen = Math.min(minSeen, nums[i]);
            if (nums[i] > minSeen) left = i;
        }
        
        return right == -1 ? 0 : right - left + 1;
    }
}
```

**Key Insight**: Scan left-to-right tracking max — any element less than current max is out of place (marks right boundary). Scan right-to-left tracking min — any element greater than current min is out of place (marks left boundary).

---

## Problem 3: Number of Subsequences That Satisfy the Given Sum Condition (LC 1498)

**Problem**: Count subsequences where min + max <= target.

**Pattern**: Sort + opposite direction. For valid pair (left, right), all 2^(right-left-1) subsets of middle elements are valid.

```java
class Solution {
    public int numSubseq(int[] nums, int target) {
        final int MOD = 1_000_000_007;
        Arrays.sort(nums);
        int n = nums.length;
        
        long[] pow2 = new long[n];
        pow2[0] = 1;
        for (int i = 1; i < n; i++) pow2[i] = pow2[i - 1] * 2 % MOD;
        
        int left = 0, right = n - 1;
        long result = 0;
        while (left <= right) {
            if (nums[left] + nums[right] <= target) {
                result = (result + pow2[right - left]) % MOD;
                left++;
            } else {
                right--;
            }
        }
        return (int) result;
    }
}
```

---

## Problem 4: Backspace String Compare (LC 844)

**Problem**: Compare two strings with '#' as backspace. O(1) space.

**Pattern**: Opposite direction — process both strings from the end

```java
class Solution {
    public boolean backspaceCompare(String s, String t) {
        int i = s.length() - 1, j = t.length() - 1;
        while (i >= 0 || j >= 0) {
            i = getNextValid(s, i);
            j = getNextValid(t, j);
            
            if (i >= 0 && j >= 0 && s.charAt(i) != t.charAt(j)) return false;
            if ((i >= 0) != (j >= 0)) return false;
            i--; j--;
        }
        return true;
    }
    
    private int getNextValid(String s, int idx) {
        int skip = 0;
        while (idx >= 0) {
            if (s.charAt(idx) == '#') { skip++; idx--; }
            else if (skip > 0) { skip--; idx--; }
            else break;
        }
        return idx;
    }
}
```

---

## Problem 5: Minimize Maximum Pair Sum in Array (LC 1877)

**Problem**: Pair elements to minimize the maximum pair sum.

**Pattern**: Sort + opposite direction (pair smallest with largest)

```java
class Solution {
    public int minPairSum(int[] nums) {
        Arrays.sort(nums);
        int left = 0, right = nums.length - 1, result = 0;
        while (left < right) {
            result = Math.max(result, nums[left] + nums[right]);
            left++; right--;
        }
        return result;
    }
}
```

---

## Problem 6: Count Pairs Whose Sum is Less Than Target (LC 2824)

**Problem**: Count pairs (i, j) where nums[i] + nums[j] < target.

**Pattern**: Sort + opposite direction — when sum < target, all pairs (left, left+1..right) are valid

```java
class Solution {
    public int countPairs(List<Integer> nums, int target) {
        Collections.sort(nums);
        int left = 0, right = nums.size() - 1, count = 0;
        while (left < right) {
            if (nums.get(left) + nums.get(right) < target) {
                count += right - left; // all pairs with this left
                left++;
            } else {
                right--;
            }
        }
        return count;
    }
}
```

---

## Problem 7: Maximize Distance to Closest Person (LC 849)

**Problem**: Find seat that maximizes distance to closest occupied seat.

**Pattern**: Track previous occupied seat, compute max gap

```java
class Solution {
    public int maxDistToClosest(int[] seats) {
        int n = seats.length, prev = -1, result = 0;
        for (int i = 0; i < n; i++) {
            if (seats[i] == 1) {
                if (prev == -1) result = i; // edge case: start
                else result = Math.max(result, (i - prev) / 2);
                prev = i;
            }
        }
        result = Math.max(result, n - 1 - prev); // edge case: end
        return result;
    }
}
```

---

## Problem 8: Longest Word in Dictionary through Deleting (LC 524)

**Problem**: Find longest word in dictionary that is a subsequence of s.

**Pattern**: For each word, use two pointers to check if it's a subsequence of s.

```java
class Solution {
    public String findLongestWord(String s, List<String> dictionary) {
        String result = "";
        for (String word : dictionary) {
            if (isSubsequence(word, s)) {
                if (word.length() > result.length() || 
                    (word.length() == result.length() && word.compareTo(result) < 0))
                    result = word;
            }
        }
        return result;
    }
    
    private boolean isSubsequence(String word, String s) {
        int i = 0;
        for (int j = 0; j < s.length() && i < word.length(); j++) {
            if (word.charAt(i) == s.charAt(j)) i++;
        }
        return i == word.length();
    }
}
```
