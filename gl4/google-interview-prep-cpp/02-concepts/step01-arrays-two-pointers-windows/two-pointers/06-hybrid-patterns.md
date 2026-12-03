# Two Pointers - Hybrid Patterns

## Pattern 1: Two Pointers + Sorting

### When to use
When the problem involves finding pairs/triplets/k-tuples with a sum or comparison condition, sorting enables the two-pointer approach.

### Template: kSum
```cpp
// General k-sum: sort + recursively reduce to 2Sum
vector<vector<int>> kSum(vector<int>& nums, int k, int start, long target) {
    vector<vector<int>> result;
    if (k == 2) {
        int lo = start, hi = nums.size() - 1;
        while (lo < hi) {
            long sum = nums[lo] + nums[hi];
            if (sum == target) {
                result.push_back({nums[lo], nums[hi]});
                while (lo < hi && nums[lo] == nums[lo+1]) lo++;
                while (lo < hi && nums[hi] == nums[hi-1]) hi--;
                lo++; hi--;
            } else if (sum < target) lo++;
            else hi--;
        }
    } else {
        for (int i = start; i < nums.size() - k + 1; i++) {
            if (i > start && nums[i] == nums[i-1]) continue;
            auto sub = kSum(nums, k-1, i+1, target - nums[i]);
            for (auto& v : sub) { v.insert(v.begin(), nums[i]); result.push_back(v); }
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
```cpp
class Solution {
public:
    int threeSumClosest(vector<int>& nums, int target) {
        sort(nums.begin(), nums.end());
        int closest = nums[0] + nums[1] + nums[2];
        
        for (int i = 0; i < nums.size() - 2; i++) {
            int lo = i + 1, hi = nums.size() - 1;
            while (lo < hi) {
                int sum = nums[i] + nums[lo] + nums[hi];
                if (abs(sum - target) < abs(closest - target)) closest = sum;
                if (sum < target) lo++;
                else if (sum > target) hi--;
                else return target;
            }
        }
        return closest;
    }
};
```

---

## Pattern 3: Two Pointers + Hash Map

### When to use
When two pointers alone can't handle the problem (e.g., unsorted data, need to track seen elements).

### Example: Two Sum (unsorted) — hash map replaces the second pointer
```cpp
vector<int> twoSum(vector<int>& nums, int target) {
    unordered_map<int, int> seen;
    for (int i = 0; i < nums.size(); i++) {
        int complement = target - nums[i];
        if (seen.count(complement)) return {seen[complement], i};
        seen[nums[i]] = i;
    }
    return {};
}
```

---

## Pattern 4: Two Pointers + Sliding Window

### When to use
Sliding window IS a special case of two pointers (same direction). The combination arises when both a window constraint and a pointer comparison are needed.

### Example: Longest Substring with At Most Two Distinct (combining window state with pointer logic)
```cpp
int lengthOfLongestSubstringTwoDistinct(string s) {
    unordered_map<char, int> freq;
    int left = 0, result = 0;
    for (int right = 0; right < s.size(); right++) {
        freq[s[right]]++;
        while (freq.size() > 2) {
            if (--freq[s[left]] == 0) freq.erase(s[left]);
            left++;
        }
        result = max(result, right - left + 1);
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

```cpp
class Solution {
public:
    vector<int> intersect(vector<int>& nums1, vector<int>& nums2) {
        sort(nums1.begin(), nums1.end());
        sort(nums2.begin(), nums2.end());
        vector<int> result;
        int i = 0, j = 0;
        while (i < nums1.size() && j < nums2.size()) {
            if (nums1[i] == nums2[j]) {
                result.push_back(nums1[i]);
                i++; j++;
            } else if (nums1[i] < nums2[j]) i++;
            else j++;
        }
        return result;
    }
};
```

---

## Pattern 6: Two Pointers + Greedy

### When to use
When the greedy choice determines which pointer to advance.

### Example: Assign Cookies (LC 455)
```cpp
class Solution {
public:
    int findContentChildren(vector<int>& g, vector<int>& s) {
        sort(g.begin(), g.end());
        sort(s.begin(), s.end());
        int child = 0, cookie = 0;
        while (child < g.size() && cookie < s.size()) {
            if (s[cookie] >= g[child]) child++;
            cookie++;
        }
        return child;
    }
};
```
