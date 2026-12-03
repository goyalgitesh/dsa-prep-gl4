# Two Pointers - Advanced Problems

## Problem 1: 4Sum (LC 18)

**Problem**: Find all unique quadruplets that sum to target.

**Pattern**: Sort + two nested loops + two-pointer for inner pair

```cpp
class Solution {
public:
    vector<vector<int>> fourSum(vector<int>& nums, int target) {
        sort(nums.begin(), nums.end());
        vector<vector<int>> result;
        int n = nums.size();
        
        for (int i = 0; i < n - 3; i++) {
            if (i > 0 && nums[i] == nums[i-1]) continue;
            for (int j = i + 1; j < n - 2; j++) {
                if (j > i + 1 && nums[j] == nums[j-1]) continue;
                int left = j + 1, right = n - 1;
                long remain = (long)target - nums[i] - nums[j];
                
                while (left < right) {
                    long sum = nums[left] + nums[right];
                    if (sum == remain) {
                        result.push_back({nums[i], nums[j], nums[left], nums[right]});
                        while (left < right && nums[left] == nums[left+1]) left++;
                        while (left < right && nums[right] == nums[right-1]) right--;
                        left++; right--;
                    } else if (sum < remain) left++;
                    else right--;
                }
            }
        }
        return result;
    }
};
```

---

## Problem 2: Shortest Unsorted Continuous Subarray (LC 581)

**Problem**: Find shortest subarray that, when sorted, makes the whole array sorted.

**Pattern**: Two passes from opposite directions to find boundaries

```cpp
class Solution {
public:
    int findUnsortedSubarray(vector<int>& nums) {
        int n = nums.size();
        int maxSeen = INT_MIN, right = -1;
        int minSeen = INT_MAX, left = -1;
        
        for (int i = 0; i < n; i++) {
            maxSeen = max(maxSeen, nums[i]);
            if (nums[i] < maxSeen) right = i;
        }
        
        for (int i = n - 1; i >= 0; i--) {
            minSeen = min(minSeen, nums[i]);
            if (nums[i] > minSeen) left = i;
        }
        
        return right == -1 ? 0 : right - left + 1;
    }
};
```

**Key Insight**: Scan left-to-right tracking max — any element less than current max is out of place (marks right boundary). Scan right-to-left tracking min — any element greater than current min is out of place (marks left boundary).

---

## Problem 3: Number of Subsequences That Satisfy the Given Sum Condition (LC 1498)

**Problem**: Count subsequences where min + max <= target.

**Pattern**: Sort + opposite direction. For valid pair (left, right), all 2^(right-left-1) subsets of middle elements are valid.

```cpp
class Solution {
public:
    int numSubseq(vector<int>& nums, int target) {
        const int MOD = 1e9 + 7;
        sort(nums.begin(), nums.end());
        int n = nums.size();
        
        vector<long> pow2(n);
        pow2[0] = 1;
        for (int i = 1; i < n; i++) pow2[i] = pow2[i-1] * 2 % MOD;
        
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
        return result;
    }
};
```

---

## Problem 4: Backspace String Compare (LC 844)

**Problem**: Compare two strings with '#' as backspace. O(1) space.

**Pattern**: Opposite direction — process both strings from the end

```cpp
class Solution {
public:
    bool backspaceCompare(string s, string t) {
        int i = s.size() - 1, j = t.size() - 1;
        while (i >= 0 || j >= 0) {
            i = getNextValid(s, i);
            j = getNextValid(t, j);
            
            if (i >= 0 && j >= 0 && s[i] != t[j]) return false;
            if ((i >= 0) != (j >= 0)) return false;
            i--; j--;
        }
        return true;
    }
    
    int getNextValid(string& s, int idx) {
        int skip = 0;
        while (idx >= 0) {
            if (s[idx] == '#') { skip++; idx--; }
            else if (skip > 0) { skip--; idx--; }
            else break;
        }
        return idx;
    }
};
```

---

## Problem 5: Minimize Maximum Pair Sum in Array (LC 1877)

**Problem**: Pair elements to minimize the maximum pair sum.

**Pattern**: Sort + opposite direction (pair smallest with largest)

```cpp
class Solution {
public:
    int minPairSum(vector<int>& nums) {
        sort(nums.begin(), nums.end());
        int left = 0, right = nums.size() - 1, result = 0;
        while (left < right) {
            result = max(result, nums[left] + nums[right]);
            left++; right--;
        }
        return result;
    }
};
```

---

## Problem 6: Count Pairs Whose Sum is Less Than Target (LC 2824)

**Problem**: Count pairs (i, j) where nums[i] + nums[j] < target.

**Pattern**: Sort + opposite direction — when sum < target, all pairs (left, left+1..right) are valid

```cpp
class Solution {
public:
    int countPairs(vector<int>& nums, int target) {
        sort(nums.begin(), nums.end());
        int left = 0, right = nums.size() - 1, count = 0;
        while (left < right) {
            if (nums[left] + nums[right] < target) {
                count += right - left; // all pairs with this left
                left++;
            } else {
                right--;
            }
        }
        return count;
    }
};
```

---

## Problem 7: Maximize Distance to Closest Person (LC 849)

**Problem**: Find seat that maximizes distance to closest occupied seat.

**Pattern**: Track previous occupied seat, compute max gap

```cpp
class Solution {
public:
    int maxDistToClosest(vector<int>& seats) {
        int n = seats.size(), prev = -1, result = 0;
        for (int i = 0; i < n; i++) {
            if (seats[i] == 1) {
                if (prev == -1) result = i; // edge case: start
                else result = max(result, (i - prev) / 2);
                prev = i;
            }
        }
        result = max(result, n - 1 - prev); // edge case: end
        return result;
    }
};
```

---

## Problem 8: Longest Word in Dictionary through Deleting (LC 524)

**Problem**: Find longest word in dictionary that is a subsequence of s.

**Pattern**: For each word, use two pointers to check if it's a subsequence of s.

```cpp
class Solution {
public:
    string findLongestWord(string s, vector<string>& dictionary) {
        string result = "";
        for (auto& word : dictionary) {
            if (isSubsequence(word, s)) {
                if (word.size() > result.size() || 
                    (word.size() == result.size() && word < result))
                    result = word;
            }
        }
        return result;
    }
    
    bool isSubsequence(string& word, string& s) {
        int i = 0;
        for (int j = 0; j < s.size() && i < word.size(); j++) {
            if (word[i] == s[j]) i++;
        }
        return i == word.size();
    }
};
```
