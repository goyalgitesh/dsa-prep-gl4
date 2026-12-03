# Sliding Window - Advanced Problems

## Problem 1: Substring with Concatenation of All Words (LC 30)

**Problem**: Find all starting indices of substrings that are concatenation of all words (each same length).

**Pattern**: Fixed window of size `words.size() * wordLen`, slide by wordLen. Run for each offset 0..wordLen-1.

```java
class Solution {
    public List<Integer> findSubstring(String s, String[] words) {
        List<Integer> result = new ArrayList<>();
        if (words.length == 0 || s.isEmpty()) return result;
        int wordLen = words[0].length(), numWords = words.length;
        int windowLen = wordLen * numWords;
        
        Map<String, Integer> wordCount = new HashMap<>();
        for (String w : words) wordCount.merge(w, 1, Integer::sum);
        
        for (int offset = 0; offset < wordLen; offset++) {
            Map<String, Integer> window = new HashMap<>();
            int matched = 0;
            
            for (int i = offset; i + wordLen <= s.length(); i += wordLen) {
                String word = s.substring(i, i + wordLen);
                window.merge(word, 1, Integer::sum);
                if (wordCount.containsKey(word) && window.get(word) <= wordCount.get(word))
                    matched++;
                
                // shrink if window exceeds numWords words
                int start = i - (numWords - 1) * wordLen;
                if (start < offset) continue;
                
                if (matched == numWords) result.add(start);
                
                // remove leftmost word
                String leftWord = s.substring(start, start + wordLen);
                if (wordCount.containsKey(leftWord) && window.get(leftWord) <= wordCount.get(leftWord))
                    matched--;
                window.merge(leftWord, -1, Integer::sum);
            }
        }
        return result;
    }
}
```

---

## Problem 2: Minimum Window Subsequence (LC 727)

**Problem**: Find shortest substring of s1 that contains s2 as a subsequence.

**Pattern**: Two-pass sliding window — forward to find end, backward to find start.

```java
class Solution {
    public String minWindow(String s1, String s2) {
        int m = s1.length(), n = s2.length();
        int minLen = Integer.MAX_VALUE, start = -1;
        
        int i = 0;
        while (i < m) {
            int j = 0;
            // forward: find a window containing s2 as subsequence
            while (i < m) {
                if (s1.charAt(i) == s2.charAt(j)) j++;
                if (j == n) break;
                i++;
            }
            if (j < n) break;
            
            int end = i;
            // backward: minimize window by moving start rightward
            j = n - 1;
            while (j >= 0) {
                if (s1.charAt(i) == s2.charAt(j)) j--;
                i--;
            }
            i++; // i is now the start
            
            if (end - i + 1 < minLen) {
                minLen = end - i + 1;
                start = i;
            }
            i++; // move past current start for next search
        }
        return start == -1 ? "" : s1.substring(start, start + minLen);
    }
}
```

---

## Problem 3: K Empty Slots (LC 683)

**Problem**: Find a day when two flowers bloom with exactly k empty slots between them.

**Pattern**: Sliding window on the "bloom day" array indexed by position.

```java
class Solution {
    public int kEmptySlots(int[] bulbs, int k) {
        int n = bulbs.length;
        int[] days = new int[n]; // days[pos] = day when position pos blooms
        for (int i = 0; i < n; i++) days[bulbs[i] - 1] = i + 1;
        
        int result = Integer.MAX_VALUE;
        int left = 0, right = k + 1;
        
        for (int i = 1; right < n; i++) {
            // check if days[i] breaks the window condition
            if (days[i] < days[left] || days[i] < days[right]) {
                // all elements in (left, right) must bloom AFTER both endpoints
                if (i == right)
                    result = Math.min(result, Math.max(days[left], days[right]));
                left = i;
                right = i + k + 1;
            }
        }
        return result == Integer.MAX_VALUE ? -1 : result;
    }
}
```

---

## Problem 4: Longest Substring with At Most K Distinct Characters (LC 340)

**Problem**: Find length of longest substring with at most k distinct characters.

**Pattern**: Variable window — longest with <= k distinct

```java
class Solution {
    public int lengthOfLongestSubstringKDistinct(String s, int k) {
        Map<Character, Integer> freq = new HashMap<>();
        int left = 0, result = 0;
        for (int right = 0; right < s.length(); right++) {
            freq.merge(s.charAt(right), 1, Integer::sum);
            while (freq.size() > k) {
                if (freq.merge(s.charAt(left), -1, Integer::sum) == 0) freq.remove(s.charAt(left));
                left++;
            }
            result = Math.max(result, right - left + 1);
        }
        return result;
    }
}
```

---

## Problem 5: Maximum Number of Visible Points (LC 1610)

**Problem**: Given points and a viewing angle, find max points visible from location (can rotate).

**Pattern**: Convert to angles, sort, sliding window on circular sorted array.

```java
class Solution {
    public int visiblePoints(List<List<Integer>> points, int angle, List<Integer> location) {
        int same = 0;
        List<Double> angleList = new ArrayList<>();
        for (List<Integer> p : points) {
            int dx = p.get(0) - location.get(0), dy = p.get(1) - location.get(1);
            if (dx == 0 && dy == 0) { same++; continue; }
            angleList.add(Math.atan2(dy, dx) * 180.0 / Math.PI);
        }
        
        Collections.sort(angleList);
        int n = angleList.size();
        // duplicate for circular handling
        for (int i = 0; i < n; i++) angleList.add(angleList.get(i) + 360);
        
        int maxVisible = 0, left = 0;
        for (int right = 0; right < angleList.size(); right++) {
            while (angleList.get(right) - angleList.get(left) > angle)
                left++;
            maxVisible = Math.max(maxVisible, right - left + 1);
        }
        return maxVisible + same;
    }
}
```

---

## Problem 6: Count Subarrays With Fixed Bounds (LC 2444)

**Problem**: Count subarrays where min == minK and max == maxK.

**Pattern**: Track last positions of minK, maxK, and out-of-bound elements.

```java
class Solution {
    public long countSubarrays(int[] nums, int minK, int maxK) {
        long result = 0;
        int lastMin = -1, lastMax = -1, lastBad = -1;
        
        for (int i = 0; i < nums.length; i++) {
            if (nums[i] < minK || nums[i] > maxK)
                lastBad = i;
            if (nums[i] == minK) lastMin = i;
            if (nums[i] == maxK) lastMax = i;
            
            int validStart = Math.min(lastMin, lastMax);
            if (validStart > lastBad)
                result += validStart - lastBad;
        }
        return result;
    }
}
```

**Key Insight**: For each right endpoint `i`, the leftmost valid start must include both a minK and maxK occurrence, and no out-of-bound element between start and i.

---

## Problem 7: Maximize the Confusion of an Exam (LC 2024)

**Problem**: Longest consecutive same answers after changing at most k answers.

**Pattern**: Run sliding window twice (once for T, once for F) or use the character replacement pattern.

```java
class Solution {
    public int maxConsecutiveAnswers(String answerKey, int k) {
        return Math.max(longest(answerKey, k, 'T'), longest(answerKey, k, 'F'));
    }
    
    private int longest(String s, int k, char target) {
        int left = 0, flips = 0, result = 0;
        for (int right = 0; right < s.length(); right++) {
            if (s.charAt(right) != target) flips++;
            while (flips > k) {
                if (s.charAt(left) != target) flips--;
                left++;
            }
            result = Math.max(result, right - left + 1);
        }
        return result;
    }
}
```

---

## Problem 8: Length of Longest Subarray With at Most K Frequency (LC 2958)

**Problem**: Longest subarray where no element appears more than k times.

**Pattern**: Variable window — longest where max frequency <= k.

```java
class Solution {
    public int maxSubarrayLength(int[] nums, int k) {
        Map<Integer, Integer> freq = new HashMap<>();
        int left = 0, result = 0;
        for (int right = 0; right < nums.length; right++) {
            freq.merge(nums[right], 1, Integer::sum);
            while (freq.get(nums[right]) > k) {
                freq.merge(nums[left], -1, Integer::sum);
                left++;
            }
            result = Math.max(result, right - left + 1);
        }
        return result;
    }
}
```
