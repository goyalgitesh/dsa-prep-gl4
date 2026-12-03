# STYLE SPEC — how every problem in this plan must be written

This file is the contract. Every day file and extra-pattern file follows it exactly.
Written 2026-08-14 after v1 was judged too dense to read. The v1 files are preserved at
`/Users/goyalgit/personal-workspace/gl4/99-archive/25-day-plan-v1-original/`.

## The four rules

1. **Google-style framing.** Each problem opens as a real-world scenario an interviewer
   would speak aloud — not a LeetCode title. The LeetCode number stays visible so it can be
   submitted later.
2. **Plain language.** Short sentences. One idea per sentence. No em-dash pile-ups, no nested
   clauses, no coaching asides ("say the word minimum", "this separates a clean solve from a
   sloppy one"). Explain the idea, then stop.
3. **Simple code.** Full words for names. Small helpers instead of clever one-liners. A comment
   only where the reason is not obvious from the name.
4. **State-wise dry run.** A table. One row per step. Columns are the actual variables. The
   reader can follow it with a finger and never do mental math.

## Required section order

````
## Q<n>. <Scenario title in plain words>   ·   LC <number> — <official title>

**The problem (as an interviewer would say it)**
2-5 sentences of scenario. Concrete nouns: log lines, delivery trucks, cache entries,
sensor readings. Then the actual ask in one sentence.

**Input / Output**
- Input: ...
- Output: ...
- Constraints: ... (sizes, value ranges, character set)

**Example**
Input:  ...
Output: ...
Why:    one sentence

**How to recognise it (under 2 minutes)**
- Phrase in the question -> what it tells you. 3-5 bullets. Each bullet one line.

**The idea in plain words**
3-6 short sentences building the approach from scratch. No jargon before it is defined.
If there is a key insight, give it its own short paragraph and label it *Key insight:*.

**Approach step by step**
1. ...
2. ...
(numbered, imperative, each step one line)

**Complexity**
- Time: O(...) because <one clause>
- Space: O(...) because <one clause>

**Edge cases to say out loud**
- 4-6 bullets. Each: the case, then what the answer should be.

**C++ solution**
```cpp
// simple, readable, full-word names
```

**State-wise dry run**
Input: <the example>

| Step | <var> | <var> | <var> | What happened |
|---|---|---|---|---|
| ... | ... | ... | ... | ... |

Answer: <value>  <- one sentence tying the table back to the answer.

**Same pattern, small change (submit these on LeetCode too)**
- **LC <n> — <title>**: <what changes in one line>
````

## Naming rules for code

| Do not write | Write |
|---|---|
| `a`, `v`, `arr2` | `values`, `heights`, `padded` |
| `mx`, `mn`, `cnt` | `maxSoFar`, `minSoFar`, `count` |
| `n`, `N` (both in one function) | `n` for the input size only; name the padded size `paddedSize` |
| `cand` | `candidate` |
| `i`, `j` as grid coords | `row`, `col` |
| `l`, `r` | `left`, `right` |
| `dp[i][j]` with no comment | `dp[i][j]` plus one line saying what it means in words |

Loop indices `i` / `j` are fine for a plain linear scan. Anything with meaning gets a real name.

Prefer a named helper over a dense expression:

```java
// Instead of burying the rule in the condition:
while (right - left + 1 - maxFreq > k) { ... }

// Name it (a small helper method, since a Java lambda cannot capture mutable locals):
static int replacementsNeeded(int left, int right, int maxFreq) {
    return (right - left + 1) - maxFreq;
}
while (replacementsNeeded(left, right, maxFreq) > k) { ... }
```

## Dry-run rules

- Real table, real pipes. Never a paragraph of `dp[5]=max(54+2, 45+9*2=63)=63`.
- One row per iteration of the main loop. For 2-D DP, one row per cell filled, or one row per
  `len` sweep with the row of values written out.
- Show the variables that change. Do not show constants.
- Final column is always plain-English "What happened".
- End with `Answer: X` and one sentence connecting the table to it.

---

# WORKED EXAMPLE — copy this shape exactly

## Q2. Cheapest window of ad slots · LC 209 — Minimum Size Subarray Sum

**The problem (as an interviewer would say it)**
You run an ad server. You have a list of time slots laid out in order, and each slot has a
number of viewers. An advertiser wants to buy a block of back-to-back slots and needs at
least a guaranteed number of total viewers. They want to pay for as few slots as possible.
Find the length of the shortest block of consecutive slots whose viewers add up to at least
the target. Return 0 if no block reaches the target.

**Input / Output**
- Input: `viewers` (array of positive ints), `target` (int)
- Output: length of the shortest consecutive block with sum >= target, or 0
- Constraints: 1 <= n <= 100000, values 1..10000, target up to 10^9

**Example**
```
Input:  viewers = [2,3,1,2,4,3], target = 7
Output: 2
Why:    slots [4,3] at the end sum to 7, and no single slot reaches 7.
```

**How to recognise it (under 2 minutes)**
- "consecutive slots" -> contiguous subarray, so a window, not a subsequence.
- "shortest" + "at least target" -> a **minimum**-length window question.
- All values are positive -> adding a slot only grows the sum, removing only shrinks it. That
  is what makes one pass with two pointers valid.
- Compare with LC 3 and 424: those ask for the **longest** window. The loop is mirrored.

**The idea in plain words**
Grow a window to the right, adding viewers as you go. The moment the window reaches the
target, it is a valid answer, so record its length. Then try to make it cheaper by dropping
slots from the left, and keep dropping while it still meets the target. When it falls below
the target, go back to growing on the right.

*Key insight:* for a **longest** window you shrink while the window is **invalid** and record
**after** shrinking. For a **shortest** window you shrink while the window is still **valid**
and record **inside** the shrink loop. Same skeleton, mirrored.

**Approach step by step**
1. Set `left = 0`, `windowSum = 0`, `bestLength = infinity`.
2. Move `right` across the array, adding `viewers[right]` to `windowSum`.
3. While `windowSum >= target`: record `right - left + 1` if it beats `bestLength`, then
   subtract `viewers[left]` and move `left` forward.
4. After the scan, return `bestLength`, or 0 if it was never set.

**Complexity**
- Time: O(n) because `left` and `right` each move forward at most n times total.
- Space: O(1) because only counters are kept.

**Edge cases to say out loud**
- No block ever reaches the target -> return 0, not `infinity`.
- One slot alone already meets the target -> answer is 1.
- The whole array is needed -> answer is n.
- `target` bigger than the total of all slots -> return 0.
- Sum can exceed 32-bit range if values and n are both large -> use `long` for the sum.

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
| 5 | 3 | - | 6 | 1 | [3,1,2] | 4 | Dropped 2 from left, now below target |
| 6 | 4 | 4 | 10 | 1 | [3,1,2,4] | 4 | Reached target, 4 does not beat 4 |
| 7 | 4 | - | 7 | 2 | [1,2,4] | 3 | Dropped 3, still valid, record 3 |
| 8 | 4 | - | 6 | 3 | [2,4] | 3 | Dropped 1, now below target |
| 9 | 5 | 3 | 9 | 3 | [2,4,3] | 3 | Reached target, 3 ties 3 |
| 10 | 5 | - | 7 | 4 | [4,3] | **2** | Dropped 2, still valid, record 2 |
| 11 | 5 | - | 3 | 5 | [3] | 2 | Dropped 4, below target, scan ends |

Answer: **2**. The best row is step 10, where the window `[4,3]` hit exactly the target with
only two slots.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 862 — Shortest Subarray with Sum at Least K**: values can be negative, so the shrink
  trick breaks. Use prefix sums plus a monotonic deque instead.
- **LC 1004 — Max Consecutive Ones III**: mirrored into a longest-window question where the
  cost is the number of zeros inside the window.
