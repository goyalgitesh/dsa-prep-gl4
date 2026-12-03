# Sliding Window - Intermediate Problems

## Problem 1: Minimum Window Substring (LC 76)

**Problem**: Find shortest substring of s that contains all characters of t.

**Pattern**: Variable window — find shortest valid (all chars of t present)

```cpp
class Solution {
public:
    string minWindow(string s, string t) {
        int need[128] = {};
        for (char c : t) need[c]++;
        int required = t.size();
        
        int left = 0, minLen = INT_MAX, minStart = 0;
        for (int right = 0; right < s.size(); right++) {
            if (need[s[right]]-- > 0) required--;
            
            while (required == 0) {
                if (right - left + 1 < minLen) {
                    minLen = right - left + 1;
                    minStart = left;
                }
                if (++need[s[left]] > 0) required++;
                left++;
            }
        }
        return minLen == INT_MAX ? "" : s.substr(minStart, minLen);
    }
};
```

**Key Insight**: `need[c]` tracks deficit (positive = still need, zero/negative = have enough/surplus). `required` counts total outstanding characters.

---

## Problem 2: Longest Repeating Character Replacement (LC 424)

**Problem**: Longest substring where you can replace at most k characters to make all same.

**Pattern**: Variable window — longest where (window_size - max_freq) <= k

```cpp
class Solution {
public:
    int characterReplacement(string s, int k) {
        int freq[26] = {};
        int left = 0, maxFreq = 0, result = 0;
        for (int right = 0; right < s.size(); right++) {
            freq[s[right] - 'A']++;
            maxFreq = max(maxFreq, freq[s[right] - 'A']);
            
            while (right - left + 1 - maxFreq > k) {
                freq[s[left] - 'A']--;
                left++;
            }
            result = max(result, right - left + 1);
        }
        return result;
    }
};
```

**Why not update maxFreq when shrinking?** We only care about the maximum possible window. If maxFreq was achieved before, we can't get a longer window without exceeding it. The window only grows when maxFreq increases.

---

## Problem 3: Sliding Window Maximum (LC 239)

**Problem**: Return max element in each window of size k.

**Pattern**: Fixed window + monotonic deque

```cpp
class Solution {
public:
    vector<int> maxSlidingWindow(vector<int>& nums, int k) {
        deque<int> dq; // stores indices, front = max
        vector<int> result;
        
        for (int i = 0; i < nums.size(); i++) {
            // remove elements outside window
            while (!dq.empty() && dq.front() <= i - k)
                dq.pop_front();
            
            // maintain decreasing order: remove smaller elements from back
            while (!dq.empty() && nums[dq.back()] <= nums[i])
                dq.pop_back();
            
            dq.push_back(i);
            
            if (i >= k - 1)
                result.push_back(nums[dq.front()]);
        }
        return result;
    }
};
```

---

## Problem 4: Subarrays with K Different Integers (LC 992)

**Problem**: Count subarrays with exactly K distinct integers.

**Pattern**: exactly(K) = atMost(K) - atMost(K-1)

```cpp
class Solution {
public:
    int subarraysWithKDistinct(vector<int>& nums, int k) {
        return atMost(nums, k) - atMost(nums, k - 1);
    }
    
    int atMost(vector<int>& nums, int k) {
        unordered_map<int, int> freq;
        int left = 0, count = 0;
        for (int right = 0; right < nums.size(); right++) {
            if (++freq[nums[right]] == 1) k--;
            while (k < 0) {
                if (--freq[nums[left]] == 0) k++;
                left++;
            }
            count += right - left + 1;
        }
        return count;
    }
};
```

**Why this works**: `atMost(K)` counts all subarrays with <= K distinct. Subtracting `atMost(K-1)` leaves exactly those with exactly K distinct.

---

## Problem 5: Count Number of Nice Subarrays (LC 1248)

**Problem**: Count subarrays with exactly k odd numbers.

**Pattern**: exactly(K) = atMost(K) - atMost(K-1)

```cpp
class Solution {
public:
    int numberOfSubarrays(vector<int>& nums, int k) {
        return atMost(nums, k) - atMost(nums, k - 1);
    }
    
    int atMost(vector<int>& nums, int k) {
        int left = 0, count = 0;
        for (int right = 0; right < nums.size(); right++) {
            if (nums[right] % 2 == 1) k--;
            while (k < 0) {
                if (nums[left] % 2 == 1) k++;
                left++;
            }
            count += right - left + 1;
        }
        return count;
    }
};
```

---

## Problem 6: Max Value of Equation (LC 1499)

**Problem**: Find max `yi + yj + |xi - xj|` where `|xi - xj| <= k` and `i < j`.

**Pattern**: Sliding window + monotonic deque. Rewrite as `(yj + xj) + max(yi - xi)` for all valid i.

```cpp
class Solution {
public:
    int findMaxValueOfEquation(vector<vector<int>>& points, int k) {
        deque<pair<int,int>> dq; // {y-x, x}
        int result = INT_MIN;
        
        for (auto& p : points) {
            int x = p[0], y = p[1];
            
            // remove points outside window [x-k, x]
            while (!dq.empty() && x - dq.front().second > k)
                dq.pop_front();
            
            if (!dq.empty())
                result = max(result, y + x + dq.front().first);
            
            // maintain decreasing deque on (y - x)
            while (!dq.empty() && dq.back().first <= y - x)
                dq.pop_back();
            
            dq.push_back({y - x, x});
        }
        return result;
    }
};
```

---

## Problem 7: Shortest Subarray with Sum at Least K (LC 862)

**Problem**: Shortest subarray with sum >= k (array may contain negatives!).

**Pattern**: Prefix sum + monotonic deque (can't use simple sliding window due to negatives)

```cpp
class Solution {
public:
    int shortestSubarray(vector<int>& nums, int k) {
        int n = nums.size();
        vector<long> prefix(n + 1);
        for (int i = 0; i < n; i++) prefix[i+1] = prefix[i] + nums[i];
        
        deque<int> dq; // indices into prefix array, increasing values
        int result = INT_MAX;
        
        for (int i = 0; i <= n; i++) {
            // check if window is valid: prefix[i] - prefix[dq.front()] >= k
            while (!dq.empty() && prefix[i] - prefix[dq.front()] >= k) {
                result = min(result, i - dq.front());
                dq.pop_front();
            }
            // maintain increasing deque
            while (!dq.empty() && prefix[i] <= prefix[dq.back()])
                dq.pop_back();
            dq.push_back(i);
        }
        return result == INT_MAX ? -1 : result;
    }
};
```

**Why monotonic deque?** We want the largest `prefix[j]` such that `prefix[i] - prefix[j] >= k`. Smaller prefix values at later indices are better candidates — remove dominated elements.

---

## Problem 8: Minimum Number of Flips to Make Binary String Alternating (LC 1888)

**Problem**: Can prepend chars to end. Find min flips to make alternating.

**Pattern**: Circular sliding window of size n over doubled string.

```cpp
class Solution {
public:
    int minFlips(string s) {
        int n = s.size();
        string doubled = s + s;
        string target0(2 * n, '0'), target1(2 * n, '0');
        for (int i = 0; i < 2 * n; i++) {
            target0[i] = (i % 2 == 0) ? '0' : '1';
            target1[i] = (i % 2 == 0) ? '1' : '0';
        }
        
        int diff0 = 0, diff1 = 0, result = n;
        for (int i = 0; i < 2 * n; i++) {
            if (doubled[i] != target0[i]) diff0++;
            if (doubled[i] != target1[i]) diff1++;
            if (i >= n) {
                if (doubled[i - n] != target0[i - n]) diff0--;
                if (doubled[i - n] != target1[i - n]) diff1--;
            }
            if (i >= n - 1)
                result = min(result, min(diff0, diff1));
        }
        return result;
    }
};
```
