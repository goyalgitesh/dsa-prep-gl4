# Two Pointers - Intermediate Problems

## Problem 1: 3Sum (LC 15)

**Problem**: Find all unique triplets that sum to zero.

**Pattern**: Sort + fix one element + two-pointer on remainder

```java
class Solution {
    public List<List<Integer>> threeSum(int[] nums) {
        Arrays.sort(nums);
        List<List<Integer>> result = new ArrayList<>();
        
        for (int i = 0; i < nums.length - 2; i++) {
            if (i > 0 && nums[i] == nums[i - 1]) continue; // skip duplicates
            int left = i + 1, right = nums.length - 1;
            int target = -nums[i];
            
            while (left < right) {
                int sum = nums[left] + nums[right];
                if (sum == target) {
                    result.add(Arrays.asList(nums[i], nums[left], nums[right]));
                    while (left < right && nums[left] == nums[left + 1]) left++;
                    while (left < right && nums[right] == nums[right - 1]) right--;
                    left++; right--;
                } else if (sum < target) left++;
                else right--;
            }
        }
        return result;
    }
}
```

**Duplicate handling**: Skip duplicate values for `i`, `left`, and `right` after finding a triplet.

---

## Problem 2: Container With Most Water (LC 11)

**Problem**: Find two lines forming container with most water.

**Pattern**: Opposite direction — move the shorter line inward

```java
class Solution {
    public int maxArea(int[] height) {
        int left = 0, right = height.length - 1, result = 0;
        while (left < right) {
            int area = Math.min(height[left], height[right]) * (right - left);
            result = Math.max(result, area);
            if (height[left] < height[right]) left++;
            else right--;
        }
        return result;
    }
}
```

---

## Problem 3: Sort Colors (LC 75) - Dutch National Flag

**Problem**: Sort array of 0s, 1s, 2s in-place with one pass.

**Pattern**: Three pointers — low, mid, high

```java
class Solution {
    public void sortColors(int[] nums) {
        int low = 0, mid = 0, high = nums.length - 1;
        while (mid <= high) {
            if (nums[mid] == 0) {
                swap(nums, low++, mid++);
            } else if (nums[mid] == 1) {
                mid++;
            } else {
                swap(nums, mid, high--);
                // don't advance mid — swapped element needs inspection
            }
        }
    }

    private void swap(int[] a, int i, int j) {
        int t = a[i]; a[i] = a[j]; a[j] = t;
    }
}
```

**Invariant**: [0..low-1] = 0s, [low..mid-1] = 1s, [high+1..n-1] = 2s, [mid..high] = unprocessed.

---

## Problem 4: Trapping Rain Water (LC 42) - Two Pointer Approach

**Problem**: Compute trapped water given elevation map.

**Pattern**: Opposite direction — track leftMax and rightMax

```java
class Solution {
    public int trap(int[] height) {
        int left = 0, right = height.length - 1;
        int leftMax = 0, rightMax = 0, water = 0;
        while (left < right) {
            if (height[left] < height[right]) {
                leftMax = Math.max(leftMax, height[left]);
                water += leftMax - height[left];
                left++;
            } else {
                rightMax = Math.max(rightMax, height[right]);
                water += rightMax - height[right];
                right--;
            }
        }
        return water;
    }
}
```

**Why it works**: Water at any position = `min(leftMax, rightMax) - height[i]`. By processing the shorter side, we know `min(leftMax, rightMax)` is the side we're processing (the other side is guaranteed >= current side's max).

---

## Problem 5: Longest Mountain in Array (LC 845)

**Problem**: Find length of longest mountain (strictly increasing then strictly decreasing).

**Pattern**: Same direction — expand from peak

```java
class Solution {
    public int longestMountain(int[] arr) {
        int n = arr.length, result = 0;
        int i = 1;
        while (i < n - 1) {
            if (arr[i] > arr[i - 1] && arr[i] > arr[i + 1]) {
                int left = i, right = i;
                while (left > 0 && arr[left - 1] < arr[left]) left--;
                while (right < n - 1 && arr[right + 1] < arr[right]) right++;
                result = Math.max(result, right - left + 1);
                i = right + 1;
            } else {
                i++;
            }
        }
        return result;
    }
}
```

---

## Problem 6: Boats to Save People (LC 881)

**Problem**: Each boat carries at most 2 people with weight limit. Minimize boats.

**Pattern**: Sort + opposite direction — pair heaviest with lightest if possible

```java
class Solution {
    public int numRescueBoats(int[] people, int limit) {
        Arrays.sort(people);
        int left = 0, right = people.length - 1, boats = 0;
        while (left <= right) {
            if (people[left] + people[right] <= limit) left++;
            right--;
            boats++;
        }
        return boats;
    }
}
```

---

## Problem 7: Interval List Intersections (LC 986)

**Problem**: Find intersection of two sorted interval lists.

**Pattern**: Merge-style — advance the pointer whose interval ends first

```java
class Solution {
    public int[][] intervalIntersection(int[][] firstList, int[][] secondList) {
        List<int[]> result = new ArrayList<>();
        int i = 0, j = 0;
        while (i < firstList.length && j < secondList.length) {
            int lo = Math.max(firstList[i][0], secondList[j][0]);
            int hi = Math.min(firstList[i][1], secondList[j][1]);
            if (lo <= hi) result.add(new int[]{lo, hi});
            
            if (firstList[i][1] < secondList[j][1]) i++;
            else j++;
        }
        return result.toArray(new int[0][]);
    }
}
```

---

## Problem 8: Partition Labels (LC 763)

**Problem**: Partition string into max parts where each letter appears in at most one part.

**Pattern**: Greedy with end-tracking pointer

```java
class Solution {
    public List<Integer> partitionLabels(String s) {
        int[] lastIndex = new int[26];
        for (int i = 0; i < s.length(); i++) lastIndex[s.charAt(i) - 'a'] = i;
        
        List<Integer> result = new ArrayList<>();
        int start = 0, end = 0;
        for (int i = 0; i < s.length(); i++) {
            end = Math.max(end, lastIndex[s.charAt(i) - 'a']);
            if (i == end) {
                result.add(end - start + 1);
                start = i + 1;
            }
        }
        return result;
    }
}
```
