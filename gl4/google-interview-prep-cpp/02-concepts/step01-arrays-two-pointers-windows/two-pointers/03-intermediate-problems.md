# Two Pointers - Intermediate Problems

## Problem 1: 3Sum (LC 15)

**Problem**: Find all unique triplets that sum to zero.

**Pattern**: Sort + fix one element + two-pointer on remainder

```cpp
class Solution {
public:
    vector<vector<int>> threeSum(vector<int>& nums) {
        sort(nums.begin(), nums.end());
        vector<vector<int>> result;
        
        for (int i = 0; i < (int)nums.size() - 2; i++) {
            if (i > 0 && nums[i] == nums[i-1]) continue; // skip duplicates
            int left = i + 1, right = nums.size() - 1;
            int target = -nums[i];
            
            while (left < right) {
                int sum = nums[left] + nums[right];
                if (sum == target) {
                    result.push_back({nums[i], nums[left], nums[right]});
                    while (left < right && nums[left] == nums[left+1]) left++;
                    while (left < right && nums[right] == nums[right-1]) right--;
                    left++; right--;
                } else if (sum < target) left++;
                else right--;
            }
        }
        return result;
    }
};
```

**Duplicate handling**: Skip duplicate values for `i`, `left`, and `right` after finding a triplet.

---

## Problem 2: Container With Most Water (LC 11)

**Problem**: Find two lines forming container with most water.

**Pattern**: Opposite direction — move the shorter line inward

```cpp
class Solution {
public:
    int maxArea(vector<int>& height) {
        int left = 0, right = height.size() - 1, result = 0;
        while (left < right) {
            int area = min(height[left], height[right]) * (right - left);
            result = max(result, area);
            if (height[left] < height[right]) left++;
            else right--;
        }
        return result;
    }
};
```

---

## Problem 3: Sort Colors (LC 75) - Dutch National Flag

**Problem**: Sort array of 0s, 1s, 2s in-place with one pass.

**Pattern**: Three pointers — low, mid, high

```cpp
class Solution {
public:
    void sortColors(vector<int>& nums) {
        int low = 0, mid = 0, high = nums.size() - 1;
        while (mid <= high) {
            if (nums[mid] == 0) {
                swap(nums[low++], nums[mid++]);
            } else if (nums[mid] == 1) {
                mid++;
            } else {
                swap(nums[mid], nums[high--]);
                // don't advance mid — swapped element needs inspection
            }
        }
    }
};
```

**Invariant**: [0..low-1] = 0s, [low..mid-1] = 1s, [high+1..n-1] = 2s, [mid..high] = unprocessed.

---

## Problem 4: Trapping Rain Water (LC 42) - Two Pointer Approach

**Problem**: Compute trapped water given elevation map.

**Pattern**: Opposite direction — track leftMax and rightMax

```cpp
class Solution {
public:
    int trap(vector<int>& height) {
        int left = 0, right = height.size() - 1;
        int leftMax = 0, rightMax = 0, water = 0;
        while (left < right) {
            if (height[left] < height[right]) {
                leftMax = max(leftMax, height[left]);
                water += leftMax - height[left];
                left++;
            } else {
                rightMax = max(rightMax, height[right]);
                water += rightMax - height[right];
                right--;
            }
        }
        return water;
    }
};
```

**Why it works**: Water at any position = `min(leftMax, rightMax) - height[i]`. By processing the shorter side, we know `min(leftMax, rightMax)` is the side we're processing (the other side is guaranteed >= current side's max).

---

## Problem 5: Longest Mountain in Array (LC 845)

**Problem**: Find length of longest mountain (strictly increasing then strictly decreasing).

**Pattern**: Same direction — expand from peak

```cpp
class Solution {
public:
    int longestMountain(vector<int>& arr) {
        int n = arr.size(), result = 0;
        int i = 1;
        while (i < n - 1) {
            if (arr[i] > arr[i-1] && arr[i] > arr[i+1]) {
                int left = i, right = i;
                while (left > 0 && arr[left-1] < arr[left]) left--;
                while (right < n-1 && arr[right+1] < arr[right]) right++;
                result = max(result, right - left + 1);
                i = right + 1;
            } else {
                i++;
            }
        }
        return result;
    }
};
```

---

## Problem 6: Boats to Save People (LC 881)

**Problem**: Each boat carries at most 2 people with weight limit. Minimize boats.

**Pattern**: Sort + opposite direction — pair heaviest with lightest if possible

```cpp
class Solution {
public:
    int numRescueBoats(vector<int>& people, int limit) {
        sort(people.begin(), people.end());
        int left = 0, right = people.size() - 1, boats = 0;
        while (left <= right) {
            if (people[left] + people[right] <= limit) left++;
            right--;
            boats++;
        }
        return boats;
    }
};
```

---

## Problem 7: Interval List Intersections (LC 986)

**Problem**: Find intersection of two sorted interval lists.

**Pattern**: Merge-style — advance the pointer whose interval ends first

```cpp
class Solution {
public:
    vector<vector<int>> intervalIntersection(vector<vector<int>>& firstList, 
                                             vector<vector<int>>& secondList) {
        vector<vector<int>> result;
        int i = 0, j = 0;
        while (i < firstList.size() && j < secondList.size()) {
            int lo = max(firstList[i][0], secondList[j][0]);
            int hi = min(firstList[i][1], secondList[j][1]);
            if (lo <= hi) result.push_back({lo, hi});
            
            if (firstList[i][1] < secondList[j][1]) i++;
            else j++;
        }
        return result;
    }
};
```

---

## Problem 8: Partition Labels (LC 763)

**Problem**: Partition string into max parts where each letter appears in at most one part.

**Pattern**: Greedy with end-tracking pointer

```cpp
class Solution {
public:
    vector<int> partitionLabels(string s) {
        int lastIndex[26];
        for (int i = 0; i < s.size(); i++) lastIndex[s[i] - 'a'] = i;
        
        vector<int> result;
        int start = 0, end = 0;
        for (int i = 0; i < s.size(); i++) {
            end = max(end, lastIndex[s[i] - 'a']);
            if (i == end) {
                result.push_back(end - start + 1);
                start = i + 1;
            }
        }
        return result;
    }
};
```
