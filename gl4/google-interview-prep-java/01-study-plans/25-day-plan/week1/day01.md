# Day 1 (Wed, Aug 12) — Sliding Window, Part 1: windows that shrink

**Problems today:** LC 3, LC 424, LC 904, LC 1004, LC 209 (timed sim)
**Older notes you can reuse:** `concepts/sliding-window/`
**Before you say "done" on any problem:** run the checklist in `03-EDGE-CASE-MASTER.md`.

---

## The one idea behind all five problems

Every problem today asks the same thing: **find the longest (or shortest) block of
back-to-back items where some rule holds.**

You keep a window `[left, right]`. You move `right` forward one step at a time. If the rule
breaks, you move `left` forward until the rule holds again. Each index enters the window
once and leaves once, so the whole scan is O(n), not O(n²).

```
for right = 0 .. n-1:
    add item at right                    // rule may now be broken
    while rule is broken:
        remove item at left
        left = left + 1
    // the rule holds right here
    record the window length
```

**Why moving `left` forward is always safe.** The rules today share one property: if a
window obeys the rule, every smaller window inside it also obeys the rule. So shrinking can
never hurt. That is what lets `left` move in one direction and never go back.

**Two shapes, mirrored.** Learn both today.

| Goal | Shrink while the window is... | Record the answer... |
|---|---|---|
| **Longest** window (LC 3, 424, 904, 1004) | **broken** | **after** the shrink loop |
| **Shortest** window (LC 209) | still **valid** | **inside** the shrink loop |

If you write `while (broken)` on a shortest-window problem, you will lose ten minutes. Check
which shape you are in before you type.

---

## Q1. Longest stretch of a stream with no repeated event · LC 3 — Longest Substring Without Repeating Characters

**The problem (as an interviewer would say it)**
A service writes a single character to a log for every event it handles. You are auditing the
log and want to find the longest stretch of consecutive entries in which no character repeats.
Return the length of that stretch.

**Input / Output**
- Input: `s`, a string of log characters
- Output: length of the longest stretch with all characters different
- Constraints: 0 <= length <= 50000. Characters can be letters, digits, symbols or spaces.

**Example**
```
Input:  s = "pwwkew"
Output: 3
Why:    "wke" is the longest stretch with no repeats.
        "pwke" is NOT valid, because those letters are not next to each other.
```

**How to recognise it (under 2 minutes)**
- "longest stretch of consecutive entries" -> contiguous block, so a window.
- "no character repeats" -> the rule is "every count is at most 1".
- Removing a character can never create a repeat, so the rule is safe to shrink on.
- No mention of "at most k" and no cost budget. This is the plainest version of the pattern.

**The idea in plain words**
Keep a count of each character inside the window. Move `right` forward and count the new
character. If that character now appears twice, the window is broken. Only the character you
just added can be the duplicate, so shrink from the left until its count drops back to 1.
Then record the length.

**Approach step by step**
1. Make a count array of size 128, one slot per ASCII character.
2. Move `right` across the string and increment the count for `s[right]`.
3. While the count of `s[right]` is 2, decrement the count of `s[left]` and move `left` forward.
4. Record `right - left + 1` as the best length if it is bigger than the current best.

**Complexity**
- Time: O(n) because `left` and `right` each move forward at most n times.
- Space: O(128) because the count array has one slot per character.

**Edge cases to say out loud**
- Empty string -> answer is 0. The loop simply never runs.
- A single space `" "` -> answer is 1. A space is a real character, which is why the count
  array is 128 slots and not 26.
- All the same character, like `"bbbb"` -> answer is 1.
- All different characters, like `"abcdef"` -> answer is n, and the shrink loop never runs.
- Very long input (50000) -> an O(n²) "check every start" solution is too slow.

**Java solution**
```java
class Solution {
    public int lengthOfLongestSubstring(String s) {
        final int alphabetSize = 128;          // ASCII: digits and spaces are allowed too
        int[] countOfChar = new int[alphabetSize];

        int left = 0;
        int bestLength = 0;

        for (int right = 0; right < s.length(); ++right) {
            char incoming = s.charAt(right);
            ++countOfChar[incoming];

            // Only the character we just added can be a duplicate.
            // Shrink until its count is back to 1.
            while (countOfChar[incoming] > 1) {
                --countOfChar[s.charAt(left)];
                ++left;
            }

            // Every character in s[left..right] is now unique.
            bestLength = Math.max(bestLength, right - left + 1);
        }

        return bestLength;
    }
}
```

**State-wise dry run**
Input: `s = "pwwkew"`

| Step | right | incoming | left | window | counts in window | bestLength | What happened |
|---|---|---|---|---|---|---|---|
| 1 | 0 | p | 0 | `p` | p:1 | 1 | New character, window valid |
| 2 | 1 | w | 0 | `pw` | p:1 w:1 | 2 | New character, window valid |
| 3 | 2 | w | 0 | `pww` | p:1 w:2 | 2 | `w` repeats, window broken |
| 4 | 2 | w | 1 | `ww` | w:2 | 2 | Dropped `p`, `w` still doubled |
| 5 | 2 | w | 2 | `w` | w:1 | 2 | Dropped first `w`, valid again |
| 6 | 3 | k | 2 | `wk` | w:1 k:1 | 2 | New character, window valid |
| 7 | 4 | e | 2 | `wke` | w:1 k:1 e:1 | **3** | New character, record 3 |
| 8 | 5 | w | 2 | `wkew` | w:2 k:1 e:1 | 3 | `w` repeats, window broken |
| 9 | 5 | w | 3 | `kew` | k:1 e:1 w:1 | 3 | Dropped `w` at index 2, valid, length 3 ties |

Answer: **3**. The best row is step 7, the window `wke`.

**Same pattern, small change (submit these on LeetCode too)**
This problem *is* the template. LC 424, 904, 1004, 76, 992 and 1358 are all this same loop
with a different rule. If you cannot rewrite this from a blank file in four minutes, stop and
do it again before moving on.

Optional variant worth knowing, same complexity, no shrink loop at all: store the last index
where each character was seen, then jump `left` directly. Guard it with
`if (lastSeen[c] >= left)`, otherwise a stale index drags `left` backwards.

```java
int lengthOfLongestSubstring(String s) {
    int[] lastSeenIndex = new int[128];
    Arrays.fill(lastSeenIndex, -1);
    int left = 0;
    int bestLength = 0;

    for (int right = 0; right < s.length(); ++right) {
        char incoming = s.charAt(right);

        // Only jump if the previous sighting is still inside the window.
        if (lastSeenIndex[incoming] >= left) {
            left = lastSeenIndex[incoming] + 1;
        }
        lastSeenIndex[incoming] = right;

        bestLength = Math.max(bestLength, right - left + 1);
    }
    return bestLength;
}
```

---

## Q2. Longest run you can make uniform with k edits · LC 424 — Longest Repeating Character Replacement

**The problem (as an interviewer would say it)**
You have a strip of coloured tiles, written as a string of uppercase letters. You are allowed
to repaint at most k tiles, and you may pick any colour for each repaint. Find the longest
run of consecutive tiles you can make all the same colour.

**Input / Output**
- Input: `s` (uppercase letters only), `k` (number of repaints allowed)
- Output: length of the longest run that can be made uniform
- Constraints: 1 <= length <= 100000, 0 <= k <= length, characters are `A`–`Z`

**Example**
```
Input:  s = "AABABBA", k = 1
Output: 4
Why:    take "AABA" and repaint the single B, giving "AAAA".
```

**How to recognise it (under 2 minutes)**
- "longest run" + "at most k changes" -> a window with a **budget**.
- The rule is not "no duplicates" any more. It is "the cost of fixing this window is at most k".
- The phrase "at most k operations" (replacements, flips, deletions) always means this family.
- Only uppercase letters -> a 26-slot count array is enough.

**The idea in plain words**
Take any window. To make it uniform you keep one colour and repaint everything else. If you
keep colour `c`, the cost is `windowLength - count[c]`. You get to choose `c`, so pick the
colour that appears most often. That makes the cheapest possible cost
`windowLength - maxFrequency`.

*Key insight:* the window is usable exactly when `windowLength - maxFrequency <= k`. The
word that matters is **cheapest**: you are free to target the most common colour, so that is
the only cost worth checking.

Shrinking is safe. Removing one tile drops the length by 1 and drops `maxFrequency` by at
most 1, so the cost never goes up.

**Approach step by step**
1. Keep `countOfLetter[26]` for the window, and track `maxFrequency` seen in it.
2. Move `right` forward, increment the count for `s[right]`, and update `maxFrequency`.
3. While `windowLength - maxFrequency > k`, decrement the count at `left` and move `left` forward.
4. Record `right - left + 1` as the best length.

**Complexity**
- Time: O(26n), which is O(n), because recomputing the max scans 26 slots at worst.
- Space: O(26) for the count array.

**Edge cases to say out loud**
- `k = 0` -> the answer is the longest existing run of one letter.
- `k >= n` -> the answer is n, since you can repaint everything.
- All letters already the same -> n, and the shrink loop never runs.
- A single character -> 1.
- The question asks for a **length**, not the substring itself. Read it twice.

**Java solution**
```java
class Solution {
    public int characterReplacement(String s, int k) {
        int[] countOfLetter = new int[26];
        int left = 0;
        int bestLength = 0;

        for (int right = 0; right < s.length(); ++right) {
            ++countOfLetter[s.charAt(right) - 'A'];

            // Cheapest way to make the window uniform: keep the most common letter
            // and repaint the rest (see the repaintsNeeded helper below).
            while (repaintsNeeded(countOfLetter, right, left) > k) {
                --countOfLetter[s.charAt(left) - 'A'];
                ++left;
            }

            // s[left..right] can now be made uniform with at most k repaints.
            bestLength = Math.max(bestLength, right - left + 1);
        }

        return bestLength;
    }

    // Helper instead of a lambda: Java lambdas can't capture the mutable `left`.
    private int repaintsNeeded(int[] countOfLetter, int right, int left) {
        int windowLength = right - left + 1;
        int maxFrequency = Arrays.stream(countOfLetter).max().getAsInt();
        return windowLength - maxFrequency;
    }
}
```

**State-wise dry run**
Input: `s = "AABABBA"`, `k = 1`

| Step | right | incoming | left | window | counts | maxFreq | repaints needed | bestLength | What happened |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | A | 0 | `A` | A:1 | 1 | 1-1 = 0 | 1 | Affordable, record 1 |
| 2 | 1 | A | 0 | `AA` | A:2 | 2 | 2-2 = 0 | 2 | Affordable, record 2 |
| 3 | 2 | B | 0 | `AAB` | A:2 B:1 | 2 | 3-2 = 1 | 3 | Costs 1, exactly the budget |
| 4 | 3 | A | 0 | `AABA` | A:3 B:1 | 3 | 4-3 = 1 | **4** | Repaint the one B, record 4 |
| 5 | 4 | B | 0 | `AABAB` | A:3 B:2 | 3 | 5-3 = 2 | 4 | Costs 2, over budget |
| 6 | 4 | B | 1 | `ABAB` | A:2 B:2 | 2 | 4-2 = 2 | 4 | Dropped an A, still over |
| 7 | 4 | B | 2 | `BAB` | A:1 B:2 | 2 | 3-2 = 1 | 4 | Affordable again, length 3 |
| 8 | 5 | B | 2 | `BABB` | A:1 B:3 | 3 | 4-3 = 1 | 4 | Affordable, length 4 ties |
| 9 | 6 | A | 2 | `BABBA` | A:2 B:3 | 3 | 5-3 = 2 | 4 | Over budget |
| 10 | 6 | A | 3 | `ABBA` | A:2 B:2 | 2 | 4-2 = 2 | 4 | Still over |
| 11 | 6 | A | 4 | `BBA` | A:1 B:2 | 2 | 3-2 = 1 | 4 | Affordable, length 3 |

Answer: **4**. Step 4 found `AABA`, which becomes `AAAA` with one repaint.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1838 — Frequency of the Most Frequent Element**: same budget window, but **sort the
  array first**, then the cost to raise every value in the window up to `nums[right]` is
  `nums[right] * windowLength - windowSum`. Two things change: sorting is what makes the cost
  behave predictably, and the cost overflows a 32-bit int, so the running sum must be
  `long`.

---

## Q3. Longest stretch of orders using at most two suppliers · LC 904 — Fruit Into Baskets

**The problem (as an interviewer would say it)**
Orders arrive in a queue, and each order names the supplier that must fulfil it. Your
warehouse can only keep two suppliers active at a time. Starting anywhere in the queue, you
process consecutive orders until an order needs a third supplier. Find the longest run of
consecutive orders you could process.

**Input / Output**
- Input: `fruits`, an array where each value is a supplier id
- Output: length of the longest run containing at most 2 different ids
- Constraints: 1 <= n <= 100000, ids can be any int up to 100000

**Example**
```
Input:  fruits = [3,3,3,1,2,1,1,2,3,3,4]
Output: 5
Why:    the run [1,2,1,1,2] uses only suppliers 1 and 2.
```

**How to recognise it (under 2 minutes)**
- Strip the story. "Two baskets, one type each" means **at most 2 distinct values**.
- Words like "types", "kinds", "distinct", "different" signal the at-most-K-distinct rule.
- The number 2 is not special. Treat it as `k = 2` so the general version is free.
- Ids can be large, so use a hash map keyed by value, not a small fixed array.

**The idea in plain words**
Keep a map from supplier id to how many times it appears in the window. The number of keys in
that map *is* the number of distinct suppliers. Grow to the right. If the map has more than
two keys, shrink from the left until it has two again.

*Key insight:* when a supplier's count drops to zero you must **erase the key**. If you leave
a zero-count key in the map, `size()` reports a supplier that is no longer in the window, and
the window never shrinks correctly. This is the bug that fails this problem.

**Approach step by step**
1. Keep `countOfSupplier`, a map from id to occurrences inside the window.
2. Move `right` forward and increment the count for `fruits[right]`.
3. While the map has more than 2 keys, decrement the count at `left`, erase the key if it hits
   zero, and move `left` forward.
4. Record `right - left + 1`.

**Complexity**
- Time: O(n) on average, because each index is added once and removed once.
- Space: O(3), since the map holds at most three keys at any moment.

**Edge cases to say out loud**
- n = 1 -> 1. n = 2 -> always 2, because two suppliers fit.
- Only one distinct id in the whole array -> n.
- The answer sits in the middle, not at the start: `[1,2,3,2,2]` -> 4, from `[2,3,2,2]`. A
  solution that restarts from scratch at each violation gets this wrong.
- Forgetting to erase zero-count keys -> wrong only on inputs with repeats, so your first
  two hand-tests will pass and hide it.

**Java solution**
```java
class Solution {
    public int totalFruit(int[] fruits) {
        final int maxSuppliers = 2;                          // the "two baskets"
        Map<Integer, Integer> countOfSupplier = new HashMap<>();     // supplier id -> count in window

        int left = 0;
        int bestLength = 0;

        for (int right = 0; right < fruits.length; ++right) {
            countOfSupplier.merge(fruits[right], 1, Integer::sum);

            // Keep this true: countOfSupplier.size() == distinct suppliers in the window.
            // That only holds if we remove a key when its count reaches zero.
            while (countOfSupplier.size() > maxSuppliers) {
                int outgoing = fruits[left];
                countOfSupplier.merge(outgoing, -1, Integer::sum);
                if (countOfSupplier.get(outgoing) == 0) {
                    countOfSupplier.remove(outgoing);
                }
                ++left;
            }

            bestLength = Math.max(bestLength, right - left + 1);
        }

        return bestLength;
    }
}
```

**State-wise dry run**
Input: `fruits = [3,3,3,1,2,1,1,2,3,3,4]`

| Step | right | incoming | left | window | map (id:count) | distinct | bestLength | What happened |
|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 3 | 0 | `3` | 3:1 | 1 | 1 | Within limit |
| 2 | 1 | 3 | 0 | `3,3` | 3:2 | 1 | 2 | Within limit |
| 3 | 2 | 3 | 0 | `3,3,3` | 3:3 | 1 | 3 | Within limit |
| 4 | 3 | 1 | 0 | `3,3,3,1` | 3:3 1:1 | 2 | **4** | Second supplier, record 4 |
| 5 | 4 | 2 | 0 | `...,2` | 3:3 1:1 2:1 | 3 | 4 | Third supplier, must shrink |
| 6 | 4 | 2 | 3 | `1,2` | 1:1 2:1 | 2 | 4 | Dropped all three 3s, key 3 erased |
| 7 | 5 | 1 | 3 | `1,2,1` | 1:2 2:1 | 2 | 4 | Within limit, length 3 |
| 8 | 6 | 1 | 3 | `1,2,1,1` | 1:3 2:1 | 2 | 4 | Within limit, length 4 ties |
| 9 | 7 | 2 | 3 | `1,2,1,1,2` | 1:3 2:2 | 2 | **5** | Within limit, record 5 |
| 10 | 8 | 3 | 3 | `...,3` | 1:3 2:2 3:1 | 3 | 5 | Third supplier, shrink |
| 11 | 8 | 3 | 7 | `2,3` | 2:1 3:1 | 2 | 5 | Dropped through index 6, key 1 erased |
| 12 | 9 | 3 | 7 | `2,3,3` | 2:1 3:2 | 2 | 5 | Length 3 |
| 13 | 10 | 4 | 8 | `3,3,4` | 3:2 4:1 | 2 | 5 | Shrank once, length 3 |

Answer: **5**. Step 9 found `[1,2,1,1,2]`.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1695 — Maximum Erasure Value**: two changes. The rule tightens from "at most 2
  distinct" to "all distinct", so the shrink condition becomes
  `while (count[nums[right]] > 1)`, which is exactly LC 3 over integers. And you maximise the
  **window sum** instead of the length, so carry a running sum and add or subtract it every
  time a pointer moves.

---

## Q4. Longest uptime window if you may fix k outages · LC 1004 — Max Consecutive Ones III

**The problem (as an interviewer would say it)**
A health check records 1 for each minute a server was up and 0 for each minute it was down.
You have budget to retroactively repair at most k down-minutes. Find the longest run of
consecutive minutes that can be made all-up.

**Input / Output**
- Input: `nums`, an array of 0s and 1s; `k`, the number of zeros you may flip
- Output: length of the longest run containing at most k zeros
- Constraints: 1 <= n <= 100000, 0 <= k <= n

**Example**
```
Input:  nums = [1,1,1,0,0,0,1,1,1,1,0], k = 2
Output: 6
Why:    indices 4..9 hold [0,0,1,1,1,1]; flip the two zeros to get six 1s.
```

**How to recognise it (under 2 minutes)**
- "at most k zeros you may flip" -> budget window, and the cost is just the count of zeros.
- Unlike LC 424, the target value is fixed at 1, so you do not need a max over an alphabet.
  That makes this the easiest member of the family.
- Same sentence shape appears as "at most k deletions" or "at most k mismatches".

**The idea in plain words**
You do not need a frequency table at all. Just count the zeros inside the window. Grow to the
right. If the zero count passes k, shrink from the left, and only give budget back when the
item you remove is actually a zero.

The window does not have to be all ones. It only has to be *fixable*, which is why counting
zeros is enough.

**Approach step by step**
1. Track `zerosInWindow`, starting at 0.
2. Move `right` forward. If `nums[right]` is 0, increment `zerosInWindow`.
3. While `zerosInWindow > k`, and if `nums[left]` is 0 decrement the count, then move `left` forward.
4. Record `right - left + 1`.

**Complexity**
- Time: O(n) because each pointer only moves forward.
- Space: O(1), just two counters. Say this out loud, it beats a prefix-sum approach.

**Edge cases to say out loud**
- `k = 0` -> the longest existing run of 1s.
- `k >= number of zeros` -> n.
- All zeros with `k = 0` -> **0, not 1**. This is the most commonly missed case, so `bestLength`
  must start at 0.
- All ones -> n, and the shrink loop never runs.
- Zeros at the very start, like `[0,0,1,1]` -> make sure `left` can move past index 0.

**Java solution**
```java
class Solution {
    public int longestOnes(int[] nums, int k) {
        int left = 0;
        int zerosInWindow = 0;
        int bestLength = 0;

        for (int right = 0; right < nums.length; ++right) {
            if (nums[right] == 0) {
                ++zerosInWindow;
            }

            // Over budget. Give minutes back from the left.
            // Only removing a zero refunds budget.
            while (zerosInWindow > k) {
                if (nums[left] == 0) {
                    --zerosInWindow;
                }
                ++left;
            }

            // nums[left..right] holds at most k zeros, so all of them can be flipped.
            bestLength = Math.max(bestLength, right - left + 1);
        }

        return bestLength;
    }
}
```

**State-wise dry run**
Input: `nums = [1,1,1,0,0,0,1,1,1,1,0]`, `k = 2`

| Step | right | value | zerosInWindow | left | window length | bestLength | What happened |
|---|---|---|---|---|---|---|---|
| 1 | 0 | 1 | 0 | 0 | 1 | 1 | Up minute, no cost |
| 2 | 1 | 1 | 0 | 0 | 2 | 2 | Up minute, no cost |
| 3 | 2 | 1 | 0 | 0 | 3 | 3 | Up minute, no cost |
| 4 | 3 | 0 | 1 | 0 | 4 | 4 | First outage, 1 of 2 budget used |
| 5 | 4 | 0 | 2 | 0 | 5 | **5** | Second outage, budget exactly spent |
| 6 | 5 | 0 | 3 | 0 | - | 5 | Third outage, over budget |
| 7 | 5 | - | 3 | 1 | - | 5 | Removed a 1, no refund |
| 8 | 5 | - | 3 | 2 | - | 5 | Removed a 1, no refund |
| 9 | 5 | - | 3 | 3 | - | 5 | Removed a 1, no refund |
| 10 | 5 | - | 2 | 4 | 2 | 5 | Removed the zero at index 3, back in budget |
| 11 | 6 | 1 | 2 | 4 | 3 | 5 | Up minute |
| 12 | 7 | 1 | 2 | 4 | 4 | 5 | Up minute |
| 13 | 8 | 1 | 2 | 4 | 5 | 5 | Up minute, ties 5 |
| 14 | 9 | 1 | 2 | 4 | 6 | **6** | Up minute, record 6 |
| 15 | 10 | 0 | 3 | 5 | 6 | 6 | Outage, shrank past index 4, length 6 |

Answer: **6**. Step 14 found indices 4 to 9.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 2461 — Max Sum of Distinct Subarrays of Length K** (also on Day 2): the window becomes
  **fixed length**, so you evict once `right >= k` instead of testing a rule, and the rule
  becomes "all k values distinct", checked with `map.size() == k`. No `while` loop at all.
- **LC 1343 — Subarrays of Size K with Average at Least Threshold**: fixed-size window, and
  you **count** the qualifying windows instead of maximising a length. One trap: compare
  `sum >= (long) threshold * k` rather than dividing, so no floating point enters an
  integer test.

---

### 45-min SIM — do this one as a full timed interview

> Set a 45-minute timer and do not pause it. No notes and no autocomplete. Do not compile
> until you have traced your own code by hand. Talk out loud the whole time: state the
> approach and the complexity **before** you write any code.

## Q5. Cheapest window of ad slots · LC 209 — Minimum Size Subarray Sum

**The problem (as an interviewer would say it)**
You run an ad server. You have a list of time slots laid out in order, and each slot has a
number of viewers. An advertiser wants to buy a block of back-to-back slots and needs at
least a guaranteed number of total viewers. They want to pay for as few slots as possible.
Find the length of the shortest block of consecutive slots whose viewers add up to at least
the target. Return 0 if no block reaches the target.

**Input / Output**
- Input: `viewers` (array of positive ints), `target` (int)
- Output: length of the shortest consecutive block with sum >= target, or 0
- Constraints: 1 <= n <= 100000, values 1..10000, target up to 1000000000

**Example**
```
Input:  viewers = [2,3,1,2,4,3], target = 7
Output: 2
Why:    slots [4,3] at the end sum to 7, and no single slot reaches 7.
```

**How to recognise it (under 2 minutes)**
- "consecutive slots" -> contiguous block, so a window.
- "shortest" plus "at least target" -> this is the **minimum**-length shape.
- All values are positive, so adding a slot only grows the sum and removing only shrinks it.
  That is what makes one pass valid.
- Compare with Q1 to Q4: those all asked for the **longest** window. The loop is mirrored.

**The idea in plain words**
Grow the window to the right, adding viewers. The moment the window reaches the target it is
a valid answer, so record its length. Then try to make it cheaper by dropping slots from the
left, and keep dropping while it still meets the target. When it falls short, go back to
growing on the right.

*Key insight:* for a longest window you shrink while the window is **broken** and record
**after** the loop. For a shortest window you shrink while it is still **valid** and record
**inside** the loop. Same skeleton, mirrored.

**Approach step by step**
1. Set `left = 0`, `windowSum = 0`, `bestLength` to a large sentinel.
2. Move `right` across the array, adding `viewers[right]` to `windowSum`.
3. While `windowSum >= target`: record `right - left + 1` if it beats `bestLength`, then
   subtract `viewers[left]` and move `left` forward.
4. Return `bestLength`, or 0 if it was never set.

**Complexity**
- Time: O(n) because `left` and `right` each move forward at most n times.
- Space: O(1), only counters.

**Edge cases to say out loud**
- No block ever reaches the target -> return 0, not the sentinel.
- One slot already meets the target -> answer is 1.
- The whole array is needed -> answer is n.
- `target` larger than the total of every slot -> 0.
- The sum can exceed 32-bit range when n and the values are both large -> use `long`.

**Java solution**
```java
class Solution {
    public int minSubArrayLen(int target, int[] viewers) {
        final int n = viewers.length;
        long windowSum = 0;              // sum of viewers[left..right]
        int left = 0;
        int bestLength = Integer.MAX_VALUE;

        for (int right = 0; right < n; ++right) {
            windowSum += viewers[right];

            // The window is valid. Shrink from the left while it stays valid,
            // recording the length each time, because shorter is better.
            while (windowSum >= target) {
                bestLength = Math.min(bestLength, right - left + 1);
                windowSum -= viewers[left];
                ++left;
            }
        }

        return bestLength == Integer.MAX_VALUE ? 0 : bestLength;
    }
}
```

**State-wise dry run**
Input: `viewers = [2,3,1,2,4,3]`, `target = 7`

| Step | right | viewers[right] | windowSum | left | window | bestLength | What happened |
|---|---|---|---|---|---|---|---|
| 1 | 0 | 2 | 2 | 0 | [2] | - | Below target, keep growing |
| 2 | 1 | 3 | 5 | 0 | [2,3] | - | Below target, keep growing |
| 3 | 2 | 1 | 6 | 0 | [2,3,1] | - | Below target, keep growing |
| 4 | 3 | 2 | 8 | 0 | [2,3,1,2] | 4 | Reached target, record 4 |
| 5 | 3 | - | 6 | 1 | [3,1,2] | 4 | Dropped 2, now below target |
| 6 | 4 | 4 | 10 | 1 | [3,1,2,4] | 4 | Reached target, 4 does not beat 4 |
| 7 | 4 | - | 7 | 2 | [1,2,4] | 3 | Dropped 3, still valid, record 3 |
| 8 | 4 | - | 6 | 3 | [2,4] | 3 | Dropped 1, now below target |
| 9 | 5 | 3 | 9 | 3 | [2,4,3] | 3 | Reached target, 3 ties 3 |
| 10 | 5 | - | 7 | 4 | [4,3] | **2** | Dropped 2, still valid, record 2 |
| 11 | 5 | - | 3 | 5 | [3] | 2 | Dropped 4, below target, scan ends |

Answer: **2**. Step 10 is the winner, where `[4,3]` hit the target with only two slots.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 862 — Shortest Subarray with Sum at Least K**: values may be negative, so the shrink
  trick breaks. You need prefix sums plus a monotonic deque instead. This is a genuinely
  harder problem, not a small edit.
- **LC 1004** above is the mirrored version: a longest window where the cost is the number of
  zeros inside.

---

## 60-second recap

| LC | In one line |
|---|---|
| **3** | Shrink while the newly added character appears twice. The template for the whole day. |
| **424** | The window is usable when `length - maxFrequency <= k`, because you repaint everything except the most common letter. |
| **904** | At most 2 distinct values, tracked by map size. Erase a key when its count hits zero or the map lies. |
| **1004** | Count only the zeros. Refund budget only when the item you drop is a zero. All-zeros with k=0 answers 0. |
| **209** | Shortest window: shrink while still valid, record inside the loop. The mirror of the other four. |

**Before bed:** log each problem in `PROGRESS.md` with your recognition time and a verdict of
AGAIN, OK or FAST. Tomorrow's warm-up is to rewrite today's hardest problem from memory.
