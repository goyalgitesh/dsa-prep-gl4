# Sliding Window - Expert Problems

## Problem 1: Minimum Number of K Consecutive Bit Flips (LC 995)

**Problem**: Flip k consecutive bits. Find minimum flips to make all 1s.

**Pattern**: Greedy + sliding window to track active flips.

```cpp
class Solution {
public:
    int minKBitFlips(vector<int>& nums, int k) {
        int n = nums.size(), flips = 0, result = 0;
        vector<int> isFlipped(n, 0);
        
        for (int i = 0; i < n; i++) {
            if (i >= k) flips -= isFlipped[i - k];
            
            if ((nums[i] + flips) % 2 == 0) { // current bit is 0
                if (i + k > n) return -1;
                isFlipped[i] = 1;
                flips++;
                result++;
            }
        }
        return result;
    }
};
```

---

## Problem 2: Longest Substring with At Least K Repeating Characters (LC 395)

**Problem**: Longest substring where every character appears at least k times.

**Pattern**: Enumerate number of unique characters (1..26), then sliding window for each.

```cpp
class Solution {
public:
    int longestSubstring(string s, int k) {
        int result = 0;
        for (int uniqueTarget = 1; uniqueTarget <= 26; uniqueTarget++) {
            int freq[26] = {};
            int left = 0, unique = 0, atLeastK = 0;
            for (int right = 0; right < s.size(); right++) {
                int c = s[right] - 'a';
                if (freq[c] == 0) unique++;
                freq[c]++;
                if (freq[c] == k) atLeastK++;
                
                while (unique > uniqueTarget) {
                    int lc = s[left] - 'a';
                    if (freq[lc] == k) atLeastK--;
                    freq[lc]--;
                    if (freq[lc] == 0) unique--;
                    left++;
                }
                
                if (unique == uniqueTarget && atLeastK == unique)
                    result = max(result, right - left + 1);
            }
        }
        return result;
    }
};
```

**Why enumerate?** Without fixing the number of distinct characters, the window condition isn't monotonic (adding a character might help or hurt).

---

## Problem 3: Maximum Number of Occurrences of a Substring (LC 1297)

**Problem**: Find substring with length between minSize and maxSize, at most maxLetters distinct chars, that occurs most.

**Pattern**: Only need to check minSize (shorter strings have more occurrences). Fixed window of minSize.

```cpp
class Solution {
public:
    int maxFreq(string s, int maxLetters, int minSize, int maxSize) {
        unordered_map<string, int> count;
        int result = 0;
        
        for (int i = 0; i + minSize <= s.size(); i++) {
            string sub = s.substr(i, minSize);
            unordered_set<char> chars(sub.begin(), sub.end());
            if (chars.size() <= maxLetters) {
                count[sub]++;
                result = max(result, count[sub]);
            }
        }
        return result;
    }
};
```

---

## Problem 4: Maximum Points You Can Obtain from Cards (LC 1423)

**Problem**: Take k cards from front or back. Maximize sum.

**Pattern**: Inverse — minimize sum of remaining `n-k` cards (fixed window of size n-k).

```cpp
class Solution {
public:
    int maxScore(vector<int>& cardPoints, int k) {
        int n = cardPoints.size();
        int windowSize = n - k;
        int totalSum = accumulate(cardPoints.begin(), cardPoints.end(), 0);
        
        int windowSum = 0;
        for (int i = 0; i < windowSize; i++) windowSum += cardPoints[i];
        int minWindowSum = windowSum;
        
        for (int i = windowSize; i < n; i++) {
            windowSum += cardPoints[i] - cardPoints[i - windowSize];
            minWindowSum = min(minWindowSum, windowSum);
        }
        return totalSum - minWindowSum;
    }
};
```

---

## Problem 5: Number of Substrings Containing All Three Characters (LC 1358)

**Problem**: Count substrings containing at least one 'a', 'b', and 'c'.

**Pattern**: Variable window — for each right, find smallest left such that window is valid, then add `left + 1` (all starts from 0..left are valid).

```cpp
class Solution {
public:
    int numberOfSubstrings(string s) {
        int freq[3] = {};
        int left = 0, result = 0;
        for (int right = 0; right < s.size(); right++) {
            freq[s[right] - 'a']++;
            while (freq[0] > 0 && freq[1] > 0 && freq[2] > 0) {
                freq[s[left] - 'a']--;
                left++;
            }
            result += left; // all positions [0, left-1] as start are valid
        }
        return result;
    }
};
```

---

## Problem 6: Get Equal Substrings Within Budget (LC 1208)

**Problem**: Longest substring of s that can be changed to match t with cost <= maxCost.

**Pattern**: Variable window — longest where sum of |s[i]-t[i]| <= maxCost.

```cpp
class Solution {
public:
    int equalSubstring(string s, string t, int maxCost) {
        int left = 0, cost = 0, result = 0;
        for (int right = 0; right < s.size(); right++) {
            cost += abs(s[right] - t[right]);
            while (cost > maxCost) {
                cost -= abs(s[left] - t[left]);
                left++;
            }
            result = max(result, right - left + 1);
        }
        return result;
    }
};
```

---

## Problem 7: Minimum Operations to Reduce X to Zero (LC 1658)

**Problem**: Remove elements from front or back to make sum exactly x. Minimize operations.

**Pattern**: Inverse — find longest subarray with sum = totalSum - x.

```cpp
class Solution {
public:
    int minOperations(vector<int>& nums, int x) {
        int target = accumulate(nums.begin(), nums.end(), 0) - x;
        if (target < 0) return -1;
        if (target == 0) return nums.size();
        
        int left = 0, sum = 0, maxLen = -1;
        for (int right = 0; right < nums.size(); right++) {
            sum += nums[right];
            while (sum > target) sum -= nums[left++];
            if (sum == target) maxLen = max(maxLen, right - left + 1);
        }
        return maxLen == -1 ? -1 : (int)nums.size() - maxLen;
    }
};
```

---

## Problem 8: Find All Anagrams in a String (LC 438)

**Problem**: Find all start indices of anagrams of p in s.

**Pattern**: Fixed window of size p.length with frequency matching.

```cpp
class Solution {
public:
    vector<int> findAnagrams(string s, string p) {
        vector<int> result;
        if (s.size() < p.size()) return result;
        
        int freq[26] = {};
        for (char c : p) freq[c - 'a']++;
        int matched = 0, k = p.size();
        
        for (int i = 0; i < s.size(); i++) {
            if (--freq[s[i] - 'a'] >= 0) matched++;
            if (i >= k && ++freq[s[i-k] - 'a'] > 0) matched--;
            if (matched == k) result.push_back(i - k + 1);
        }
        return result;
    }
};
```
