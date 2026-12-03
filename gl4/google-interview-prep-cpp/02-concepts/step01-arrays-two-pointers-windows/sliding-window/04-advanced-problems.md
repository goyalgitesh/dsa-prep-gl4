# Sliding Window - Advanced Problems

## Problem 1: Substring with Concatenation of All Words (LC 30)

**Problem**: Find all starting indices of substrings that are concatenation of all words (each same length).

**Pattern**: Fixed window of size `words.size() * wordLen`, slide by wordLen. Run for each offset 0..wordLen-1.

```cpp
class Solution {
public:
    vector<int> findSubstring(string s, vector<string>& words) {
        vector<int> result;
        if (words.empty() || s.empty()) return result;
        int wordLen = words[0].size(), numWords = words.size();
        int windowLen = wordLen * numWords;
        
        unordered_map<string, int> wordCount;
        for (auto& w : words) wordCount[w]++;
        
        for (int offset = 0; offset < wordLen; offset++) {
            unordered_map<string, int> window;
            int matched = 0;
            
            for (int i = offset; i + wordLen <= s.size(); i += wordLen) {
                string word = s.substr(i, wordLen);
                window[word]++;
                if (wordCount.count(word) && window[word] <= wordCount[word])
                    matched++;
                
                // shrink if window exceeds numWords words
                int start = i - (numWords - 1) * wordLen;
                if (start < offset) continue;
                
                if (matched == numWords) result.push_back(start);
                
                // remove leftmost word
                string leftWord = s.substr(start, wordLen);
                if (wordCount.count(leftWord) && window[leftWord] <= wordCount[leftWord])
                    matched--;
                window[leftWord]--;
            }
        }
        return result;
    }
};
```

---

## Problem 2: Minimum Window Subsequence (LC 727)

**Problem**: Find shortest substring of s1 that contains s2 as a subsequence.

**Pattern**: Two-pass sliding window — forward to find end, backward to find start.

```cpp
class Solution {
public:
    string minWindow(string s1, string s2) {
        int m = s1.size(), n = s2.size();
        int minLen = INT_MAX, start = -1;
        
        int i = 0;
        while (i < m) {
            int j = 0;
            // forward: find a window containing s2 as subsequence
            while (i < m) {
                if (s1[i] == s2[j]) j++;
                if (j == n) break;
                i++;
            }
            if (j < n) break;
            
            int end = i;
            // backward: minimize window by moving start rightward
            j = n - 1;
            while (j >= 0) {
                if (s1[i] == s2[j]) j--;
                i--;
            }
            i++; // i is now the start
            
            if (end - i + 1 < minLen) {
                minLen = end - i + 1;
                start = i;
            }
            i++; // move past current start for next search
        }
        return start == -1 ? "" : s1.substr(start, minLen);
    }
};
```

---

## Problem 3: K Empty Slots (LC 683)

**Problem**: Find a day when two flowers bloom with exactly k empty slots between them.

**Pattern**: Sliding window on the "bloom day" array indexed by position.

```cpp
class Solution {
public:
    int kEmptySlots(vector<int>& bulbs, int k) {
        int n = bulbs.size();
        vector<int> days(n); // days[pos] = day when position pos blooms
        for (int i = 0; i < n; i++) days[bulbs[i] - 1] = i + 1;
        
        int result = INT_MAX;
        int left = 0, right = k + 1;
        
        for (int i = 1; right < n; i++) {
            // check if days[i] breaks the window condition
            if (days[i] < days[left] || days[i] < days[right]) {
                // all elements in (left, right) must bloom AFTER both endpoints
                if (i == right)
                    result = min(result, max(days[left], days[right]));
                left = i;
                right = i + k + 1;
            }
        }
        return result == INT_MAX ? -1 : result;
    }
};
```

---

## Problem 4: Longest Substring with At Most K Distinct Characters (LC 340)

**Problem**: Find length of longest substring with at most k distinct characters.

**Pattern**: Variable window — longest with <= k distinct

```cpp
class Solution {
public:
    int lengthOfLongestSubstringKDistinct(string s, int k) {
        unordered_map<char, int> freq;
        int left = 0, result = 0;
        for (int right = 0; right < s.size(); right++) {
            freq[s[right]]++;
            while (freq.size() > k) {
                if (--freq[s[left]] == 0) freq.erase(s[left]);
                left++;
            }
            result = max(result, right - left + 1);
        }
        return result;
    }
};
```

---

## Problem 5: Maximum Number of Visible Points (LC 1610)

**Problem**: Given points and a viewing angle, find max points visible from location (can rotate).

**Pattern**: Convert to angles, sort, sliding window on circular sorted array.

```cpp
class Solution {
public:
    int visiblePoints(vector<vector<int>>& points, int angle, vector<int>& location) {
        int same = 0;
        vector<double> angles;
        for (auto& p : points) {
            int dx = p[0] - location[0], dy = p[1] - location[1];
            if (dx == 0 && dy == 0) { same++; continue; }
            angles.push_back(atan2(dy, dx) * 180.0 / M_PI);
        }
        
        sort(angles.begin(), angles.end());
        int n = angles.size();
        // duplicate for circular handling
        for (int i = 0; i < n; i++) angles.push_back(angles[i] + 360);
        
        int maxVisible = 0, left = 0;
        for (int right = 0; right < angles.size(); right++) {
            while (angles[right] - angles[left] > angle)
                left++;
            maxVisible = max(maxVisible, right - left + 1);
        }
        return maxVisible + same;
    }
};
```

---

## Problem 6: Count Subarrays With Fixed Bounds (LC 2444)

**Problem**: Count subarrays where min == minK and max == maxK.

**Pattern**: Track last positions of minK, maxK, and out-of-bound elements.

```cpp
class Solution {
public:
    long long countSubarrays(vector<int>& nums, int minK, int maxK) {
        long long result = 0;
        int lastMin = -1, lastMax = -1, lastBad = -1;
        
        for (int i = 0; i < nums.size(); i++) {
            if (nums[i] < minK || nums[i] > maxK)
                lastBad = i;
            if (nums[i] == minK) lastMin = i;
            if (nums[i] == maxK) lastMax = i;
            
            int validStart = min(lastMin, lastMax);
            if (validStart > lastBad)
                result += validStart - lastBad;
        }
        return result;
    }
};
```

**Key Insight**: For each right endpoint `i`, the leftmost valid start must include both a minK and maxK occurrence, and no out-of-bound element between start and i.

---

## Problem 7: Maximize the Confusion of an Exam (LC 2024)

**Problem**: Longest consecutive same answers after changing at most k answers.

**Pattern**: Run sliding window twice (once for T, once for F) or use the character replacement pattern.

```cpp
class Solution {
public:
    int maxConsecutiveAnswers(string answerKey, int k) {
        return max(longest(answerKey, k, 'T'), longest(answerKey, k, 'F'));
    }
    
    int longest(string& s, int k, char target) {
        int left = 0, flips = 0, result = 0;
        for (int right = 0; right < s.size(); right++) {
            if (s[right] != target) flips++;
            while (flips > k) {
                if (s[left] != target) flips--;
                left++;
            }
            result = max(result, right - left + 1);
        }
        return result;
    }
};
```

---

## Problem 8: Length of Longest Subarray With at Most K Frequency (LC 2958)

**Problem**: Longest subarray where no element appears more than k times.

**Pattern**: Variable window — longest where max frequency <= k.

```cpp
class Solution {
public:
    int maxSubarrayLength(vector<int>& nums, int k) {
        unordered_map<int, int> freq;
        int left = 0, result = 0;
        for (int right = 0; right < nums.size(); right++) {
            freq[nums[right]]++;
            while (freq[nums[right]] > k) {
                freq[nums[left]]--;
                left++;
            }
            result = max(result, right - left + 1);
        }
        return result;
    }
};
```
