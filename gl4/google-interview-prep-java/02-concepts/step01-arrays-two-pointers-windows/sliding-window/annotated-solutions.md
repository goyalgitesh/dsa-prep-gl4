# Sliding Window: Annotated Solutions with Inline Visualization

Six key sliding window problems with heavily commented code, ASCII visualizations of
window state, and complete dry runs showing every internal variable at each step.

---

## 1. Longest Substring Without Repeating Characters (LC 3)

**Goal:** Find the length of the longest substring without any repeated characters.

**Key Insight:** Maintain a frequency map. When a character appears more than once,
shrink from the left until the window is valid again (all frequencies <= 1).

### Visual Example

```
Input: s = "abcabcbb"

Step 0: right=0, char='a'
  Window: [a] b c a b c b b
           R
           L
  freq = {a:1}  -- valid (no repeats)
  maxLen = 1

Step 1: right=1, char='b'
  Window: [a b] c a b c b b
           L R
  freq = {a:1, b:1}  -- valid
  maxLen = 2

Step 2: right=2, char='c'
  Window: [a b c] a b c b b
           L   R
  freq = {a:1, b:1, c:1}  -- valid
  maxLen = 3

Step 3: right=3, char='a'
  Window: [a b c a] b c b b
           L     R
  freq = {a:2, b:1, c:1}  -- INVALID! 'a' appears twice
  Shrink: remove s[0]='a', left=1
  freq = {a:1, b:1, c:1}  -- valid again
  Window:  a [b c a] b c b b
              L   R
  maxLen = 3

Step 4: right=4, char='b'
  Window:  a [b c a b] c b b
              L     R
  freq = {a:1, b:2, c:1}  -- INVALID! 'b' appears twice
  Shrink: remove s[1]='b', left=2
  freq = {a:1, b:1, c:1}  -- valid again
  Window:  a  b [c a b] c b b
                 L   R
  maxLen = 3

Step 5: right=5, char='c'
  Window:  a  b [c a b c] b b
                 L     R
  freq = {a:1, b:1, c:2}  -- INVALID! 'c' appears twice
  Shrink: remove s[2]='c', left=3
  freq = {a:1, b:1, c:1}  -- valid again
  Window:  a  b  c [a b c] b b
                    L   R
  maxLen = 3

Step 6: right=6, char='b'
  Window:  a  b  c [a b c b] b
                    L     R
  freq = {a:1, b:2, c:1}  -- INVALID! 'b' appears twice
  Shrink: remove s[3]='a', left=4
  freq = {a:0, b:2, c:1}  -- still invalid
  Shrink: remove s[4]='b', left=5
  freq = {a:0, b:1, c:1}  -- valid again
  Window:  a  b  c  a  b [c b] b
                           L R
  maxLen = 3

Step 7: right=7, char='b'
  Window:  a  b  c  a  b [c b b]
                           L   R
  freq = {a:0, b:2, c:1}  -- INVALID! 'b' appears twice
  Shrink: remove s[5]='c', left=6
  freq = {a:0, b:2, c:0}  -- still invalid
  Shrink: remove s[6]='b', left=7
  freq = {a:0, b:1, c:0}  -- valid again
  Window:  a  b  c  a  b  c  b [b]
                                 LR
  maxLen = 3

ANSWER: 3 (substring "abc" appearing at multiple positions)
```

### Heavily Commented Java Solution

```java
import java.util.HashMap;
import java.util.Map;

int lengthOfLongestSubstring(String s) {
    // freq.get(ch) = how many times character ch appears in our current window
    // INVARIANT: for the window to be valid, every value in freq must be <= 1
    Map<Character, Integer> freq = new HashMap<>();

    int left = 0;      // left boundary of our sliding window (inclusive)
    int maxLen = 0;    // tracks the longest valid window we have seen so far

    // right pointer expands the window one character at a time
    for (int right = 0; right < s.length(); right++) {

        // EXPAND: include s.charAt(right) in the window by incrementing its frequency
        freq.merge(s.charAt(right), 1, Integer::sum);

        // SHRINK: if the character we just added now appears more than once,
        // the window is invalid. We must move left forward until the duplicate
        // is removed. We use a while loop because removing s.charAt(left) might not
        // fix the problem if the duplicate is further inside the window.
        while (freq.get(s.charAt(right)) > 1) {
            // Remove the leftmost character from the window
            freq.merge(s.charAt(left), -1, Integer::sum);
            // Advance left pointer to shrink the window
            left++;
        }

        // At this point the window [left, right] contains no duplicates.
        // Update our answer if this window is the longest we have seen.
        maxLen = Math.max(maxLen, right - left + 1);
    }

    return maxLen;  // the length of the longest valid window encountered
}
```

**Time Complexity:** O(n) -- each character is added and removed from the window at most once.
**Space Complexity:** O(min(n, alphabet_size)) -- at most one entry per unique character in the window.

---

## 2. Minimum Window Substring (LC 76)

**Goal:** Given strings `s` and `t`, find the minimum window in `s` that contains all
characters of `t` (including duplicates).

**Key Insight:** Use a `need[]` map to track how many of each character from `t` we
still need. Use a `formed` counter that tracks how many distinct characters have met
their required count. When `formed == required`, the window is valid -- try shrinking.

### Visual Example

```
Input: s = "ADOBECODEBANC", t = "ABC"

Setup:
  need = {A:1, B:1, C:1}   -- we need 1 of each from t
  required = 3              -- 3 distinct chars to satisfy
  formed = 0                -- none satisfied yet

Step 0: right=0, char='A'
  Window: [A] D O B E C O D E B A N C
           R
           L
  need = {A:0, B:1, C:1}   -- 'A' need drops from 1 to 0
  Since need['A'] == 0, this char is fully satisfied. formed = 1
  formed(1) != required(3), keep expanding

Step 1: right=1, char='D'
  Window: [A D] O B E C O D E B A N C
           L R
  need = {A:0, B:1, C:1, D:-1}  -- 'D' not in t, goes negative
  'D' need is -1 (was 0 implicitly), not == 0, so formed stays 1
  formed(1) != required(3), keep expanding

Step 2: right=2, char='O'
  Window: [A D O] B E C O D E B A N C
           L   R
  need = {A:0, B:1, C:1, D:-1, O:-1}
  formed = 1, keep expanding

Step 3: right=3, char='B'
  Window: [A D O B] E C O D E B A N C
           L     R
  need = {A:0, B:0, C:1, D:-1, O:-1}  -- 'B' need drops from 1 to 0
  Since need['B'] == 0, formed = 2
  formed(2) != required(3), keep expanding

Step 4: right=4, char='E'
  Window: [A D O B E] C O D E B A N C
           L       R
  need = {A:0, B:0, C:1, D:-1, O:-1, E:-1}
  formed = 2, keep expanding

Step 5: right=5, char='C'
  Window: [A D O B E C] O D E B A N C
           L         R
  need = {A:0, B:0, C:0, D:-1, O:-1, E:-1}  -- 'C' need drops to 0
  Since need['C'] == 0, formed = 3
  formed(3) == required(3)! WINDOW IS VALID!
  Record window "ADOBEC", length=6, start=0

  TRY SHRINKING:
    Remove s[0]='A': need['A'] becomes 1 (was 0)
    Since need['A'] > 0 now, formed drops to 2. left=1.
    formed(2) != required(3), stop shrinking.

  Window:  A [D O B E C] O D E B A N C
              L       R

Step 6: right=6, char='O'
  need = {..., O:-2}
  formed = 2, keep expanding

Step 7: right=7, char='D'
  need = {..., D:-2}
  formed = 2, keep expanding

Step 8: right=8, char='E'
  need = {..., E:-2}
  formed = 2, keep expanding

Step 9: right=9, char='B'
  Window:  A [D O B E C O D E B] A N C
              L               R
  need = {A:1, B:-1, ...}  -- 'B' was 0, now -1
  Wait -- need['B'] was already 0 (satisfied), going to -1 means extra B.
  Actually let me restate from step 5 end state:
  After shrinking at step 5: left=1, need = {A:1, B:0, C:0, ...}, formed=2

  Step 6: right=6, 'O': need['O']=-2, formed=2
  Step 7: right=7, 'D': need['D']=-2, formed=2
  Step 8: right=8, 'E': need['E']=-2, formed=2
  Step 9: right=9, 'B': need['B']=-1 (was 0, now -1), formed stays 2
    (need went from 0 to -1, that means we went from exactly enough to extra,
     so formed does NOT increase -- it only increases when going from 1 to 0)
  formed = 2, keep expanding

Step 10: right=10, char='A'
  Window:  A [D O B E C O D E B A] N C
              L                  R
  need = {A:0, B:-1, C:0, D:-2, O:-2, E:-2}  -- 'A' drops from 1 to 0
  Since need['A'] == 0, formed = 3!
  WINDOW IS VALID! length = 10-1+1 = 10

  TRY SHRINKING:
    Remove s[1]='D': need['D']=-1 (was -2). Still <=0, formed stays 3. left=2.
    Window still valid, length=10-2+1=9
    Remove s[2]='O': need['O']=-1 (was -2). Still <=0, formed stays 3. left=3.
    Window still valid, length=10-3+1=8
    Remove s[3]='B': need['B']=0 (was -1). Still ==0 means exactly satisfied.
      formed stays 3. left=4.
    Window still valid, length=10-4+1=7
    Remove s[4]='E': need['E']=-1 (was -2). Still <=0, formed stays 3. left=5.
    Window still valid, length=10-5+1=6
    Remove s[5]='C': need['C']=1 (was 0). Now > 0 means unsatisfied!
      formed drops to 2. left=6.
    Stop shrinking.

  Best window during this shrink: "CODEBA" at length 6? No wait --
  Let me recompute: window [5..10] = "CODEBA" has length 6. Ties with "ADOBEC".
  Actually window [5..10] is s[5]='C',s[6]='O',s[7]='D',s[8]='E',s[9]='B',s[10]='A'
  = "CODEBA", length 6. Same as before.

Step 11: right=11, char='N'
  need = {..., N:-1}, formed=2, keep expanding

Step 12: right=12, char='C'
  Window:  ... [O D E B A N C]
                L           R     (left=6, right=12)
  need = {A:0, B:0, C:0, ...}  -- 'C' drops from 1 to 0, formed = 3!
  WINDOW IS VALID! length = 12-6+1 = 7

  TRY SHRINKING:
    Remove s[6]='O': need['O']=0. formed stays 3. left=7. length=12-7+1=6
    Remove s[7]='D': need['D']=0. formed stays 3. left=8. length=12-8+1=5
    Remove s[8]='E': need['E']=0. formed stays 3. left=9. length=12-9+1=4
    Remove s[9]='B': need['B']=1. formed drops to 2. left=10. Stop.

  Best during this shrink: "BANC" at length 4 (indices 9..12)!
  Update answer: minLen=4, minStart=9

ANSWER: "BANC" (length 4, starting at index 9)
```

### Heavily Commented Java Solution

```java
import java.util.HashMap;
import java.util.Map;

String minWindow(String s, String t) {
    // need.get(ch) tracks how many more of character ch we still need in the window.
    // Positive = we need more. Zero = exactly satisfied. Negative = we have extra.
    Map<Character, Integer> need = new HashMap<>();

    // Initialize need with the frequency of each character in t.
    // After this, need = {'A'=1, 'B'=1, 'C'=1} for t="ABC".
    for (char c : t.toCharArray()) {
        need.merge(c, 1, Integer::sum);
    }

    // required = number of DISTINCT characters in t that must be satisfied.
    // A character is "satisfied" when need.get(ch) reaches 0 (we have enough of it).
    int required = need.size();

    // formed = number of distinct characters currently satisfied in our window.
    // When formed == required, the window contains all characters of t.
    int formed = 0;

    int left = 0;                   // left boundary of window (inclusive)
    int minLen = Integer.MAX_VALUE; // length of the smallest valid window found so far
    int minStart = 0;               // starting index of that smallest window

    for (int right = 0; right < s.length(); right++) {
        // EXPAND: add s.charAt(right) to the window by decrementing its need count.
        // If need was 1 and becomes 0, that means we just satisfied this character.
        char c = s.charAt(right);
        need.merge(c, -1, Integer::sum);

        // Check if this character is now exactly satisfied (need == 0).
        // We only increment formed when transitioning from 1 to 0 (just barely enough).
        if (need.get(c) == 0) {
            formed++;
        }

        // SHRINK: while the window is valid (all chars satisfied), try to minimize it.
        while (formed == required) {
            // Record this valid window if it is smaller than our best so far.
            int windowLen = right - left + 1;
            if (windowLen < minLen) {
                minLen = windowLen;
                minStart = left;
            }

            // Remove s.charAt(left) from the window by incrementing its need count.
            char leftChar = s.charAt(left);
            need.merge(leftChar, 1, Integer::sum);

            // If need goes from 0 to 1, we just lost satisfaction for this character.
            if (need.get(leftChar) == 1) {
                formed--;
            }

            left++;  // shrink the window from the left
        }
    }

    // If minLen was never updated, no valid window exists. Otherwise, extract it.
    return minLen == Integer.MAX_VALUE ? "" : s.substring(minStart, minStart + minLen);
}
```

**Time Complexity:** O(|s| + |t|) -- each character in s is visited at most twice (once by right, once by left).
**Space Complexity:** O(|s| + |t|) -- the map stores at most all unique characters.

---

## 3. Subarrays with K Different Integers (LC 992)

**Goal:** Return the number of subarrays with exactly K distinct integers.

**Key Insight:** "Exactly K" is hard to count directly. Instead use:
`exactlyK = atMost(K) - atMost(K-1)`

`atMost(K)` counts all subarrays with at most K distinct integers using a sliding window.
For each position of right, the number of valid subarrays ending at right is `(right - left + 1)`.

### Visual Example

```
Input: nums = [1, 2, 1, 2, 3], K = 2

We compute: atMost(2) - atMost(1)

--- atMost(2): count subarrays with at most 2 distinct values ---

Step 0: right=0, num=1
  Window: [1] 2 1 2 3
           LR
  freq = {1:1}, distinct = 1
  distinct(1) <= K(2), valid!
  count += right-left+1 = 0-0+1 = 1
  Subarrays: [1]
  Running count = 1

Step 1: right=1, num=2
  Window: [1 2] 1 2 3
           L R
  freq = {1:1, 2:1}, distinct = 2
  distinct(2) <= K(2), valid!
  count += right-left+1 = 1-0+1 = 2
  Subarrays: [2], [1,2]
  Running count = 3

Step 2: right=2, num=1
  Window: [1 2 1] 2 3
           L   R
  freq = {1:2, 2:1}, distinct = 2
  distinct(2) <= K(2), valid!
  count += right-left+1 = 2-0+1 = 3
  Subarrays: [1], [2,1], [1,2,1]
  Running count = 6

Step 3: right=3, num=2
  Window: [1 2 1 2] 3
           L     R
  freq = {1:2, 2:2}, distinct = 2
  distinct(2) <= K(2), valid!
  count += right-left+1 = 3-0+1 = 4
  Subarrays: [2], [1,2], [2,1,2], [1,2,1,2]
  Running count = 10

Step 4: right=4, num=3
  Window: [1 2 1 2 3]
           L       R
  freq = {1:2, 2:2, 3:1}, distinct = 3
  distinct(3) > K(2), INVALID! Must shrink.
  Shrink: remove nums[0]=1, freq={1:1, 2:2, 3:1}, distinct=3. left=1.
  Still invalid (3 > 2).
  Shrink: remove nums[1]=2, freq={1:1, 2:1, 3:1}, distinct=3. left=2.
  Still invalid (3 > 2).
  Shrink: remove nums[2]=1, freq={1:0, 2:1, 3:1}, distinct=2. left=3.
  Now valid! (freq[1] hit 0, so erase it, distinct=2)
  count += right-left+1 = 4-3+1 = 2
  Subarrays: [3], [2,3]
  Running count = 12

atMost(2) = 12

--- atMost(1): count subarrays with at most 1 distinct value ---

Step 0: right=0, num=1
  freq = {1:1}, distinct=1 <= 1, valid
  count += 1. Running = 1. Subarrays: [1]

Step 1: right=1, num=2
  freq = {1:1, 2:1}, distinct=2 > 1, INVALID
  Shrink: remove 1, freq={2:1}, distinct=1. left=1.
  count += 1-1+1 = 1. Running = 2. Subarrays: [2]

Step 2: right=2, num=1
  freq = {2:1, 1:1}, distinct=2 > 1, INVALID
  Shrink: remove 2, freq={1:1}, distinct=1. left=2.
  count += 2-2+1 = 1. Running = 3. Subarrays: [1]

Step 3: right=3, num=2
  freq = {1:1, 2:1}, distinct=2 > 1, INVALID
  Shrink: remove 1, freq={2:1}, distinct=1. left=3.
  count += 3-3+1 = 1. Running = 4. Subarrays: [2]

Step 4: right=4, num=3
  freq = {2:1, 3:1}, distinct=2 > 1, INVALID
  Shrink: remove 2, freq={3:1}, distinct=1. left=4.
  count += 4-4+1 = 1. Running = 5. Subarrays: [3]

atMost(1) = 5

ANSWER: atMost(2) - atMost(1) = 12 - 5 = 7
```

### Heavily Commented Java Solution

```java
import java.util.HashMap;
import java.util.Map;

class Solution {
    public int subarraysWithKDistinct(int[] nums, int k) {
        // The trick: exactly(K) = atMost(K) - atMost(K-1)
        // This works because atMost(K) counts subarrays with 1,2,...,K distinct.
        // atMost(K-1) counts subarrays with 1,2,...,K-1 distinct.
        // Subtracting removes everything below K, leaving only exactly K.
        return atMost(nums, k) - atMost(nums, k - 1);
    }

    private int atMost(int[] nums, int k) {
        // Count all subarrays with at most k distinct integers.
        // For each right pointer position, the number of valid subarrays
        // ENDING at right is (right - left + 1). This counts:
        //   [nums[right]], [nums[right-1], nums[right]], ..., [nums[left]...nums[right]]
        // All of these subarrays end at right and have at most k distinct values.

        Map<Integer, Integer> freq = new HashMap<>();  // freq.get(val) = count of val in current window
        int left = 0;                                  // left boundary of window
        int count = 0;                                 // total number of valid subarrays

        for (int right = 0; right < nums.length; right++) {
            // EXPAND: add nums[right] to window
            freq.merge(nums[right], 1, Integer::sum);

            // SHRINK: if we have more than k distinct values, shrink from left
            // until we are back to at most k distinct values
            while (freq.size() > k) {
                // Decrease frequency of the leftmost element
                freq.merge(nums[left], -1, Integer::sum);
                // If its frequency drops to 0, remove it from the map entirely
                // so that freq.size() accurately reflects distinct count
                if (freq.get(nums[left]) == 0) {
                    freq.remove(nums[left]);
                }
                left++;  // shrink window
            }

            // All subarrays [left..right], [left+1..right], ..., [right..right]
            // are valid (they have at most k distinct values because the window
            // [left..right] has at most k distinct, and any sub-window of it
            // can only have fewer or equal distinct values).
            // There are (right - left + 1) such subarrays.
            count += right - left + 1;
        }

        return count;
    }
}
```

**Time Complexity:** O(n) for each call to atMost, so O(n) total (called twice).
**Space Complexity:** O(k) -- the map holds at most k+1 entries before shrinking.

**Why `count += right - left + 1` works:**
When the window [left, right] is valid, every subarray ending at `right` that starts at
any index from `left` to `right` is also valid. That is exactly `right - left + 1` subarrays.

---

## 4. Sliding Window Maximum (LC 239)

**Goal:** Given array `nums` and window size `k`, return the maximum value in each
window of size `k` as it slides from left to right.

**Key Insight:** Use a monotonic decreasing deque. The deque stores INDICES (not values).
The front of the deque always holds the index of the maximum in the current window.
We pop from the back whenever a new element is >= the back element (maintaining decreasing order).
We pop from the front when the front index falls outside the window.

### Visual Example

```
Input: nums = [1, 3, -1, -3, 5, 3, 6, 7], k = 3

Deque stores indices. Values shown in parentheses for clarity.

Step 0: right=0, nums[0]=1
  Deque before: []
  Pop from back while nums[back] <= nums[0]? Deque empty, skip.
  Push 0 to back.
  Deque after: [0(1)]
  Window not yet size k (right < k-1 = 2). No output.

Step 1: right=1, nums[1]=3
  Deque before: [0(1)]
  Pop from back while nums[back] <= 3?
    nums[0]=1 <= 3, pop 0. Deque = []
  Push 1 to back.
  Deque after: [1(3)]
  Window not yet size k (right < 2). No output.

Step 2: right=2, nums[2]=-1
  Deque before: [1(3)]
  Pop from back while nums[back] <= -1?
    nums[1]=3 > -1, stop.
  Push 2 to back.
  Deque after: [1(3), 2(-1)]
  Window is size k! (indices 0,1,2)
  Check front: index 1 >= left(0)? Yes, front is valid.
  Output: nums[deque.peekFirst()] = nums[1] = 3
  result = [3]

Step 3: right=3, nums[3]=-3
  Deque before: [1(3), 2(-1)]
  Pop from back while nums[back] <= -3?
    nums[2]=-1 > -3, stop.
  Push 3 to back.
  Deque after: [1(3), 2(-1), 3(-3)]
  Window: indices 1,2,3. left = right-k+1 = 3-3+1 = 1.
  Check front: index 1 >= left(1)? Yes, front is valid.
  Output: nums[1] = 3
  result = [3, 3]

Step 4: right=4, nums[4]=5
  Deque before: [1(3), 2(-1), 3(-3)]
  Pop from back while nums[back] <= 5?
    nums[3]=-3 <= 5, pop 3. Deque = [1(3), 2(-1)]
    nums[2]=-1 <= 5, pop 2. Deque = [1(3)]
    nums[1]=3 <= 5, pop 1. Deque = []
  Push 4 to back.
  Deque after: [4(5)]
  Window: indices 2,3,4. left = 4-3+1 = 2.
  Check front: index 4 >= left(2)? Yes, front is valid.
  Output: nums[4] = 5
  result = [3, 3, 5]

Step 5: right=5, nums[5]=3
  Deque before: [4(5)]
  Pop from back while nums[back] <= 3?
    nums[4]=5 > 3, stop.
  Push 5 to back.
  Deque after: [4(5), 5(3)]
  Window: indices 3,4,5. left = 5-3+1 = 3.
  Check front: index 4 >= left(3)? Yes, front is valid.
  Output: nums[4] = 5
  result = [3, 3, 5, 5]

Step 6: right=6, nums[6]=6
  Deque before: [4(5), 5(3)]
  Pop from back while nums[back] <= 6?
    nums[5]=3 <= 6, pop 5. Deque = [4(5)]
    nums[4]=5 <= 6, pop 4. Deque = []
  Push 6 to back.
  Deque after: [6(6)]
  Window: indices 4,5,6. left = 6-3+1 = 4.
  Check front: index 6 >= left(4)? Yes, front is valid.
  Output: nums[6] = 6
  result = [3, 3, 5, 5, 6]

Step 7: right=7, nums[7]=7
  Deque before: [6(6)]
  Pop from back while nums[back] <= 7?
    nums[6]=6 <= 7, pop 6. Deque = []
  Push 7 to back.
  Deque after: [7(7)]
  Window: indices 5,6,7. left = 7-3+1 = 5.
  Check front: index 7 >= left(5)? Yes, front is valid.
  Output: nums[7] = 7
  result = [3, 3, 5, 5, 6, 7]

ANSWER: [3, 3, 5, 5, 6, 7]
```

### Heavily Commented Java Solution

```java
import java.util.ArrayDeque;
import java.util.Deque;

int[] maxSlidingWindow(int[] nums, int k) {
    // The deque stores INDICES into nums[], not the values themselves.
    // INVARIANT: the values at indices in the deque are in DECREASING order.
    // This means deque.peekFirst() is always the index of the largest element
    // in the current window.
    Deque<Integer> dq = new ArrayDeque<>();

    int[] result = new int[nums.length - k + 1];  // will hold one max value per window position

    for (int right = 0; right < nums.length; right++) {

        // REMOVE FROM FRONT: if the front of the deque is outside the current
        // window [right-k+1, right], remove it. The front index is too old.
        // We only need to check the front because elements are added in order.
        if (!dq.isEmpty() && dq.peekFirst() < right - k + 1) {
            dq.pollFirst();
        }

        // REMOVE FROM BACK: pop all indices from the back whose corresponding
        // values are <= nums[right]. Why? Because those elements can NEVER be
        // the maximum for any future window -- nums[right] is both larger AND
        // newer (will stay in the window longer). They are now useless.
        while (!dq.isEmpty() && nums[dq.peekLast()] <= nums[right]) {
            dq.pollLast();
        }

        // ADD: push current index to the back of the deque.
        // It might be a future maximum if all elements before it leave the window.
        dq.offerLast(right);

        // OUTPUT: once we have processed at least k elements (right >= k-1),
        // we have a complete window. The maximum is at the front of the deque.
        if (right >= k - 1) {
            result[right - k + 1] = nums[dq.peekFirst()];
        }
    }

    return result;
}
```

**Time Complexity:** O(n) -- each element is pushed and popped from the deque at most once.
**Space Complexity:** O(k) -- the deque holds at most k indices.

**Why monotonic decreasing?** If we see a new element >= some element in the deque, that
older element can never be the answer for any future window (the new element is bigger and
will outlive it). So we discard it immediately.

---

## 5. Max Consecutive Ones III (LC 1004)

**Goal:** Given binary array `nums` and integer `k`, return the longest subarray of 1s
achievable by flipping at most `k` zeros to ones.

**Key Insight:** The window tracks a subarray. `zeroCount` tracks how many zeros are
in the current window. If `zeroCount > k`, the window is invalid (we would need more
than k flips). Shrink from the left until valid again.

### Visual Example

```
Input: nums = [1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], k = 2

Step 0: right=0, nums[0]=1
  Window: [1] 1 1 0 0 0 1 1 1 1 0
           LR
  zeroCount = 0 (<= k=2, valid)
  maxLen = 1

Step 1: right=1, nums[1]=1
  Window: [1 1] 1 0 0 0 1 1 1 1 0
           L R
  zeroCount = 0 (valid)
  maxLen = 2

Step 2: right=2, nums[2]=1
  Window: [1 1 1] 0 0 0 1 1 1 1 0
           L   R
  zeroCount = 0 (valid)
  maxLen = 3

Step 3: right=3, nums[3]=0
  Window: [1 1 1 0] 0 0 1 1 1 1 0
           L     R
  zeroCount = 1 (<= k=2, valid -- we "flip" this zero)
  maxLen = 4

Step 4: right=4, nums[4]=0
  Window: [1 1 1 0 0] 0 1 1 1 1 0
           L       R
  zeroCount = 2 (<= k=2, valid -- we "flip" both zeros)
  maxLen = 5

Step 5: right=5, nums[5]=0
  Window: [1 1 1 0 0 0] 1 1 1 1 0
           L         R
  zeroCount = 3 (> k=2, INVALID! too many zeros to flip)
  Shrink: nums[left=0]=1, not a zero, zeroCount stays 3. left=1.
  Still invalid (3 > 2).
  Shrink: nums[left=1]=1, not a zero, zeroCount stays 3. left=2.
  Still invalid (3 > 2).
  Shrink: nums[left=2]=1, not a zero, zeroCount stays 3. left=3.
  Still invalid (3 > 2).
  Shrink: nums[left=3]=0, IS a zero! zeroCount = 2. left=4.
  Now valid! (2 <= 2)
  Window:  1 1 1 0 [0 0] 1 1 1 1 0
                    L R
  maxLen = 5 (unchanged, window is only size 2)

Step 6: right=6, nums[6]=1
  Window:  1 1 1 0 [0 0 1] 1 1 1 0
                    L   R
  zeroCount = 2 (valid)
  maxLen = max(5, 6-4+1=3) = 5

Step 7: right=7, nums[7]=1
  Window:  1 1 1 0 [0 0 1 1] 1 1 0
                    L     R
  zeroCount = 2 (valid)
  maxLen = max(5, 7-4+1=4) = 5

Step 8: right=8, nums[8]=1
  Window:  1 1 1 0 [0 0 1 1 1] 1 0
                    L       R
  zeroCount = 2 (valid)
  maxLen = max(5, 8-4+1=5) = 5

Step 9: right=9, nums[9]=1
  Window:  1 1 1 0 [0 0 1 1 1 1] 0
                    L         R
  zeroCount = 2 (valid)
  maxLen = max(5, 9-4+1=6) = 6

Step 10: right=10, nums[10]=0
  Window:  1 1 1 0 [0 0 1 1 1 1 0]
                    L           R
  zeroCount = 3 (> k=2, INVALID!)
  Shrink: nums[left=4]=0, IS a zero! zeroCount = 2. left=5.
  Now valid!
  Window:  1 1 1 0 0 [0 1 1 1 1 0]
                       L         R
  maxLen = max(6, 10-5+1=6) = 6

ANSWER: 6 (window [4..9] = "001111" with 2 zeros flipped, or [5..10] = "011110" with 2 zeros flipped)
```

### Heavily Commented Java Solution

```java
int longestOnes(int[] nums, int k) {
    int left = 0;         // left boundary of window (inclusive)
    int zeroCount = 0;    // number of zeros currently inside the window [left, right]
    int maxLen = 0;       // length of the longest valid window seen so far

    for (int right = 0; right < nums.length; right++) {

        // EXPAND: include nums[right] in the window.
        // If it is a zero, increment our zero counter.
        // Each zero in the window represents one "flip" we must use.
        if (nums[right] == 0) {
            zeroCount++;
        }

        // SHRINK: if we have more zeros than allowed flips (k),
        // the window is invalid. Move left forward until we drop a zero,
        // bringing zeroCount back to at most k.
        while (zeroCount > k) {
            // If the element we are removing from the window is a zero,
            // we get one flip "back" (decrement zero counter).
            if (nums[left] == 0) {
                zeroCount--;
            }
            left++;  // shrink from the left
        }

        // At this point, the window [left, right] has at most k zeros,
        // meaning we can flip all of them to get a contiguous run of 1s.
        // Update our answer with this window's length.
        maxLen = Math.max(maxLen, right - left + 1);
    }

    return maxLen;  // the longest subarray of all-1s achievable with at most k flips
}
```

**Time Complexity:** O(n) -- each element is visited at most twice.
**Space Complexity:** O(1) -- only a few integer variables.

**Alternative (non-shrinking) approach:** Instead of shrinking with `while`, you can use
`if` to let left advance at most once per step. This maintains the window size at its
maximum and only grows it, never shrinks. The result is still correct because we only
care about the maximum length.

---

## 6. Subarray Product Less Than K (LC 713)

**Goal:** Return the number of contiguous subarrays where the product of all elements
is strictly less than `k`.

**Key Insight:** Maintain a running product. When product >= k, shrink from left by
dividing out nums[left]. For each valid window [left, right], there are exactly
`(right - left + 1)` NEW subarrays ending at `right` that are valid.

**Why `right - left + 1`?** Each time right advances, the new subarrays introduced are
those that END at the new right position:
- [right, right], [right-1, right], [right-2, right], ..., [left, right]
- That is exactly (right - left + 1) subarrays, all ending at right.

### Visual Example

```
Input: nums = [10, 5, 2, 6], k = 100

Step 0: right=0, nums[0]=10
  product = 1 * 10 = 10
  Window: [10] 5 2 6
           LR
  product(10) < k(100)? YES, valid!
  count += right-left+1 = 0-0+1 = 1
  New subarrays: [10]
  Running count = 1

Step 1: right=1, nums[1]=5
  product = 10 * 5 = 50
  Window: [10 5] 2 6
           L  R
  product(50) < k(100)? YES, valid!
  count += right-left+1 = 1-0+1 = 2
  New subarrays: [5], [10,5]
  Running count = 3

Step 2: right=2, nums[2]=2
  product = 50 * 2 = 100
  Window: [10 5 2] 6
           L    R
  product(100) < k(100)? NO! (100 is NOT less than 100)
  SHRINK: product /= nums[0]=10, product = 10. left=1.
  Window:  10 [5 2] 6
               L R
  product(10) < k(100)? YES, valid!
  count += right-left+1 = 2-1+1 = 2
  New subarrays: [2], [5,2]
  Running count = 5

Step 3: right=3, nums[3]=6
  product = 10 * 6 = 60
  Window:  10 [5 2 6]
               L   R
  product(60) < k(100)? YES, valid!
  count += right-left+1 = 3-1+1 = 3
  New subarrays: [6], [2,6], [5,2,6]
  Running count = 8

ANSWER: 8

All 8 subarrays: [10], [5], [2], [6], [10,5], [5,2], [2,6], [5,2,6]
Products:         10    5    2    6    50      10     12     60
All are < 100.
```

### Heavily Commented Java Solution

```java
int numSubarrayProductLessThanK(int[] nums, int k) {
    // Edge case: if k <= 1, no subarray of positive integers can have
    // product < k (since the minimum product is 1 for a single element of value 1).
    if (k <= 1) return 0;

    int left = 0;          // left boundary of window (inclusive)
    long product = 1;      // running product of all elements in window [left, right]
    int count = 0;         // total number of valid subarrays found

    for (int right = 0; right < nums.length; right++) {

        // EXPAND: multiply the new element into our running product.
        // This includes nums[right] in the window.
        product *= nums[right];

        // SHRINK: if product >= k, the window is invalid.
        // We divide out elements from the left until product < k again.
        // Note: all nums[i] >= 1 (given in constraints), so dividing
        // always decreases or maintains the product.
        while (product >= k) {
            // Remove leftmost element by dividing it out of the product
            product /= nums[left];
            left++;  // shrink window from the left
        }

        // COUNT: At this point, the window [left, right] has product < k.
        // How many NEW valid subarrays does this give us?
        // Answer: all subarrays that END at index 'right' and start at any
        // index from 'left' to 'right'. That is (right - left + 1) subarrays.
        //
        // Why are all these valid? Because:
        //   product([left..right]) < k, and
        //   product([left+1..right]) <= product([left..right]) < k (since nums >= 1)
        //   ...and so on for all shorter subarrays ending at right.
        //
        // Why do we only count subarrays ENDING at right?
        // Because subarrays ending at earlier positions were already counted
        // in previous iterations when 'right' was at those positions.
        count += right - left + 1;
    }

    return count;  // total count of subarrays with product < k
}
```

**Time Complexity:** O(n) -- each element is multiplied in and divided out at most once.
**Space Complexity:** O(1) -- only a few variables.

**Common mistake:** Forgetting the `k <= 1` edge case. If k=0 or k=1, no positive
product can be less than k, so the answer is 0.

---

## Summary Table

| Problem | Window Type | Key Variable | Shrink Condition | Count Formula |
|---------|-------------|--------------|------------------|---------------|
| LC 3    | Variable    | freq map     | freq[char] > 1   | max(right-left+1) |
| LC 76   | Variable    | need map + formed | formed == required (to shrink) | min window length |
| LC 992  | Variable    | freq map size | freq.size() > k | right-left+1 per step |
| LC 239  | Fixed (k)   | monotonic deque | front out of bounds | deque.peekFirst() per window |
| LC 1004 | Variable    | zeroCount    | zeroCount > k    | max(right-left+1) |
| LC 713  | Variable    | product      | product >= k     | right-left+1 per step |

---

## Pattern Recognition Cheat Sheet

**When to use sliding window:**
- Contiguous subarray/substring problems
- "Longest/shortest subarray with property X"
- "Count subarrays satisfying condition"

**Variable-size window template:**
```
left = 0
for right in range(n):
    # expand: update state with arr[right]
    while window_is_invalid():
        # shrink: remove arr[left] from state
        left++
    # update answer
```

**Fixed-size window template:**
```
for right in range(n):
    # add arr[right] to window
    if right >= k:
        # remove arr[right-k] from window
    if right >= k-1:
        # record answer for this window
```

**"Exactly K" trick:** `exactly(K) = atMost(K) - atMost(K-1)`
