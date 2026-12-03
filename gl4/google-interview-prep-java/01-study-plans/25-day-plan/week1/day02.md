# Day 2 (Thu, Aug 13) — Sliding Window, Part 2: counting maps and exactly-K

**Problems today:** LC 76 (timed sim), LC 567, LC 992, LC 1358, LC 2461
**Older notes you can reuse:** `concepts/sliding-window/`
**Warm-up (10 min, no notes):** rewrite LC 424 from a blank file.
**Before you say "done" on any problem:** run the checklist in `03-EDGE-CASE-MASTER.md`.

---

## The one idea behind today

Yesterday every window returned a **length**. Today three of the five **count** things, and
counting needs two new habits.

**Habit 1: count the subarrays that end at `right`.** Suppose `[left, right]` is the longest
valid window ending at `right`. Then every suffix of it is also valid. There are
`right - left + 1` suffixes, so one line does the counting.

```
total += right - left + 1;      // valid blocks ending at right
```

**Habit 2: know which side is free.** Some rules stay true when the window grows. Some rules
stay true when it shrinks. That decides which counting line you use.

| Rule behaves like | Example | Counting line |
|---|---|---|
| Stays true when you **shrink** (at most K distinct) | LC 992 | `total += right - left + 1` |
| Stays true when you **grow** (contains all of a,b,c) | LC 1358 | `total += left + 1` |

Getting that choice right in under a minute is the whole day. The other two problems today are
shape practice: LC 76 is a shortest window with a counting map, LC 567 and LC 2461 are
fixed-length windows.

---

### 45-min SIM — do this one as a full timed interview

> Set a 45-minute timer and do not pause it. No notes, no autocomplete, no compiling until you
> have traced your own code by hand. Talk out loud the whole time.
>
> Follow this script: restate the problem, ask two clarifying questions, hand-walk one example,
> state the approach and the complexity **before** you type, code it, dry-run your own code,
> then sweep the edge cases aloud.
>
> The two real clarifying questions here are: is the matching case sensitive, and must a
> repeated character in `t` be matched that many times? If you state complexity only after
> coding, run this sim again tomorrow.

## Q1. Smallest log slice that covers every required tag · LC 76 — Minimum Window Substring

**The problem (as an interviewer would say it)**
A service writes one tag character per request into a long log line. An auditor hands you a
short list of tags that must all appear in the evidence you submit. If a tag appears twice in
that list, your evidence must contain it twice. You may only submit one unbroken slice of the
log. Return the shortest slice that covers the whole list, or an empty string if none does.

**Input / Output**
- Input: `s`, the log string; `t`, the required tags
- Output: the shortest substring of `s` that contains every character of `t`, with duplicates counted
- Constraints: 1 <= lengths <= 100000. Both strings hold upper and lower case letters.

**Example**
```
Input:  s = "ADOBECODEBANC", t = "ABC"
Output: "BANC"
Why:    "BANC" holds A, B and C in four characters. Nothing shorter covers all three.
```

**How to recognise it (under 2 minutes)**
- "shortest slice that contains all of" -> a **minimum**-length window, so the loop is mirrored.
- "duplicates counted" -> you need counts per character, not a set of seen characters.
- Mirrored loop means: shrink while the window is still **valid**, and record **inside** the shrink loop.
- Upper and lower case are both allowed -> size the count arrays 128, not 26.
- The same "covers all of" wording drives LC 567, LC 438 and LC 30.

**The idea in plain words**
Count what `t` demands into `neededCount`. Count what the window holds into `windowCount`.
Grow the window to the right. Once the window covers every demand, it is valid, so record its
length. Then drop characters from the left while it stays valid, since shorter is better.

Checking "does the window cover every demand?" by comparing 128 slots each step would be slow.
So keep two small integers instead.

*Key insight:* `requiredDistinct` is how many distinct characters `t` asks for. `formedDistinct`
is how many of those already have enough copies inside the window. A character bumps
`formedDistinct` up at the exact moment its window count reaches its needed count. It bumps it
back down at the exact moment the count falls below. So the validity check is
`formedDistinct == requiredDistinct`, which is O(1).

**Approach step by step**
1. Return `""` early if `t` is empty or longer than `s`.
2. Fill `neededCount` from `t`, and set `requiredDistinct` to the number of non-zero slots.
3. Move `right` forward, incrementing `windowCount` for the incoming character.
4. If that character just reached its needed count, increment `formedDistinct`.
5. While `formedDistinct == requiredDistinct`, record the window if it beats the best, then
   drop `s[left]` and move `left` forward.
6. When dropping a character takes its count below what is needed, decrement `formedDistinct`.
7. Return the best slice, or `""` if none was ever recorded.

**Complexity**
- Time: O(len(s) + len(t)) because each pointer moves forward at most once per index.
- Space: O(128) because the two count arrays have one slot per ASCII character.

**Edge cases to say out loud**
- `t` longer than `s` -> return `""` immediately, which also protects the final `substring`.
- `t` empty -> return `""` by convention, but ask the interviewer first.
- Mixed case, like `t = "aA"` -> a 26-slot array is the most common bug on this problem.
- Repeated tags, like `t = "AABC"` -> a set-based solution returns a slice that is too short.
- `s` equals `t` -> the answer is all of `s`, so `left` must be allowed to stay at 0.
- No valid slice -> return `""`, not `s`, and never call `substring` with the sentinel length.

**Java solution**
```java
class Solution {
    public String minWindow(String s, String t) {
        if (t.isEmpty() || s.length() < t.length()) {
            return "";
        }

        final int alphabetSize = 128;              // both cases are allowed, so not 26
        int[] neededCount = new int[alphabetSize];
        for (char c : t.toCharArray()) {
            ++neededCount[c];
        }

        // How many distinct characters t asks for.
        int requiredDistinct = 0;
        for (int slot = 0; slot < alphabetSize; ++slot) {
            if (neededCount[slot] > 0) {
                ++requiredDistinct;
            }
        }

        int[] windowCount = new int[alphabetSize];
        int formedDistinct = 0;                    // characters that already have enough copies
        int left = 0;
        int bestLength = Integer.MAX_VALUE;
        int bestStart = 0;

        for (int right = 0; right < s.length(); ++right) {
            char incoming = s.charAt(right);
            ++windowCount[incoming];

            // This character just reached its quota, so one more demand is satisfied.
            if (neededCount[incoming] > 0 && windowCount[incoming] == neededCount[incoming]) {
                ++formedDistinct;
            }

            // Shortest window: shrink while it stays valid, and record inside the loop.
            while (formedDistinct == requiredDistinct) {
                if (right - left + 1 < bestLength) {   // strict, so ties keep the first window
                    bestLength = right - left + 1;
                    bestStart = left;
                }

                char outgoing = s.charAt(left);
                --windowCount[outgoing];
                if (neededCount[outgoing] > 0 && windowCount[outgoing] < neededCount[outgoing]) {
                    --formedDistinct;
                }
                ++left;
            }
        }

        return bestLength == Integer.MAX_VALUE ? "" : s.substring(bestStart, bestStart + bestLength);
    }
}
```

**State-wise dry run**
Input: `s = "ADOBECODEBANC"`, `t = "ABC"`, so `requiredDistinct = 3`

Rows labelled `a`, `b`, `c` are single steps of the shrink loop inside that same iteration.

| Step | right | incoming | left | window | formedDistinct | bestLength | What happened |
|---|---|---|---|---|---|---|---|
| 1 | 0 | A | 0 | `A` | 1 | - | A reached its quota |
| 2 | 1 | D | 0 | `AD` | 1 | - | D is not demanded |
| 3 | 2 | O | 0 | `ADO` | 1 | - | O is not demanded |
| 4 | 3 | B | 0 | `ADOB` | 2 | - | B reached its quota |
| 5 | 4 | E | 0 | `ADOBE` | 2 | - | E is not demanded |
| 6 | 5 | C | 0 | `ADOBEC` | 3 | - | C reached its quota, window valid |
| 6a | 5 | - | 0 | `ADOBEC` | 3 | 6 | Record length 6 |
| 6b | 5 | - | 1 | `DOBEC` | 2 | 6 | Dropped A, A is now short, stop shrinking |
| 7 | 6 | O | 1 | `DOBECO` | 2 | 6 | Still missing A |
| 8 | 7 | D | 1 | `...D` | 2 | 6 | Still missing A |
| 9 | 8 | E | 1 | `...E` | 2 | 6 | Still missing A |
| 10 | 9 | B | 1 | `...B` | 2 | 6 | Second B is surplus, not a new demand met |
| 11 | 10 | A | 1 | `DOBECODEBA` | 3 | 6 | A is back, window valid again |
| 11a | 10 | - | 2 | `OBECODEBA` | 3 | 6 | Length 10 then 9, neither beats 6 |
| 11b | 10 | - | 5 | `CODEBA` | 3 | 6 | Dropped surplus O, B and E, length 6 ties |
| 11c | 10 | - | 6 | `ODEBA` | 2 | 6 | Dropped the C, stop shrinking |
| 12 | 11 | N | 6 | `ODEBAN` | 2 | 6 | Still missing C |
| 13 | 12 | C | 6 | `ODEBANC` | 3 | 6 | C is back, window valid |
| 13a | 12 | - | 8 | `EBANC` | 3 | 5 | Dropped O and D, record 5 |
| 13b | 12 | - | 9 | `BANC` | 3 | **4** | Dropped E, record 4 |
| 13c | 12 | - | 10 | `ANC` | 2 | 4 | Dropped B, stop, scan ends |

Answer: **"BANC"**. Step 13b is the winner, a four-character slice starting at index 9.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 30 — Substring with Concatenation of All Words**: the same needed and window counting
  maps, with three changes. The maps are keyed by whole words, not characters. The window slides
  in strides of one word length, so you run one window per starting offset. A word that is not
  demanded at all resets the window instead of becoming surplus.

---

## Q2. Does any shift of a barcode contain this exact part mix · LC 567 — Permutation in String

**The problem (as an interviewer would say it)**
A packing line produces one long string of part codes, one letter per part. A kit is defined by
a short string of part codes. A box is a run of consecutive parts on the line. A box satisfies
the kit if it holds exactly the same parts in any order, with the same repeat counts. Return
true if any box on the line satisfies the kit.

**Input / Output**
- Input: `s1`, the kit; `s2`, the production line
- Output: true if some substring of `s2` is a rearrangement of `s1`
- Constraints: 1 <= lengths <= 10000, lowercase letters only

**Example**
```
Input:  s1 = "ab", s2 = "eidbaooo"
Output: true
Why:    the substring "ba" at index 3 holds the same letters as "ab".
```

**How to recognise it (under 2 minutes)**
- "any order, same counts" -> a permutation is just a character multiset, so compare frequencies.
- Never generate permutations. If you think "backtracking", you misread the question.
- A permutation of `s1` always has length `len(s1)` -> the window has a **fixed** width.
- Fixed width means no shrink loop. You add on the right and evict at `right - patternLength`.
- Constraints say lowercase only, so 26 slots are correct here. Contrast that with LC 76.

**The idea in plain words**
Slide a window of exactly `len(s1)` characters across `s2`. The window satisfies the kit when
its letter counts equal the kit's letter counts. Comparing 26 slots at every position works and
costs O(26n). That is fine to say out loud, then improve it.

*Key insight:* keep a counter `matchedLetters` for how many of the 26 letters already have the
right count. Each pointer move changes exactly one letter's count by one. So that letter either
just became correct, or just stopped being correct. Both are O(1) checks, so the answer test is
`matchedLetters == 26`.

**Approach step by step**
1. Return false if the kit is longer than the line.
2. Fill `neededCount` from `s1`, and set `matchedLetters` to the number of letters needing zero.
3. Move `right` forward, incrementing `windowCount` for the incoming letter.
4. Update `matchedLetters`: it goes up if the count just hit the needed value, down if it just passed it.
5. Once `right >= patternLength`, evict `s2[right - patternLength]` and update `matchedLetters` the same way.
6. Return true as soon as `matchedLetters == 26`, otherwise false after the scan.

**Complexity**
- Time: O(n) because every step does a constant amount of counter work.
- Space: O(26) for the two fixed count arrays.

**Edge cases to say out loud**
- Kit longer than the line -> false, returned early, which also guards the eviction index.
- Kit and line the same length -> one window only, and the guard must still test it.
- Repeated letters in the kit, like `"aab"` -> counts matter, so a seen-or-not array fails.
- `s1 = "adc"`, `s2 = "dcda"` -> true, matching `"dca"` at index 1, proving you really slide.
- `s1 = "hello"`, `s2 = "ooolleoooleh"` -> false. All letters exist, but never inside one window.
- Return early on the first match. There is no reason to keep scanning.

**Java solution**
```java
class Solution {
    public boolean checkInclusion(String s1, String s2) {
        final int patternLength = s1.length();
        final int textLength = s2.length();
        if (patternLength > textLength) {
            return false;
        }

        final int alphabetSize = 26;                 // constraints say lowercase only
        int[] neededCount = new int[alphabetSize];
        int[] windowCount = new int[alphabetSize];
        for (char c : s1.toCharArray()) {
            ++neededCount[c - 'a'];
        }

        // Letters that already agree. At the start the window is empty,
        // so every letter the kit does not ask for is already correct.
        int matchedLetters = 0;
        for (int letter = 0; letter < alphabetSize; ++letter) {
            if (neededCount[letter] == 0) {
                ++matchedLetters;
            }
        }

        for (int right = 0; right < textLength; ++right) {
            int incoming = s2.charAt(right) - 'a';
            ++windowCount[incoming];
            if (windowCount[incoming] == neededCount[incoming]) {
                ++matchedLetters;                     // just became correct
            } else if (windowCount[incoming] == neededCount[incoming] + 1) {
                --matchedLetters;                     // just went one too far
            }

            if (right >= patternLength) {              // fixed width, so evict without testing
                int outgoing = s2.charAt(right - patternLength) - 'a';
                --windowCount[outgoing];
                if (windowCount[outgoing] == neededCount[outgoing]) {
                    ++matchedLetters;
                } else if (windowCount[outgoing] == neededCount[outgoing] - 1) {
                    --matchedLetters;
                }
            }

            // Once right >= patternLength - 1 the window is exactly patternLength wide,
            // and all 26 letters agreeing means it is a rearrangement of s1.
            if (matchedLetters == alphabetSize) {
                return true;
            }
        }

        return false;
    }
}
```

**State-wise dry run**
Input: `s1 = "ab"`, `s2 = "eidbaooo"`, so `neededCount` is a:1, b:1 and `matchedLetters` starts at 24

| Step | right | incoming | evicted | window | matchedLetters | What happened |
|---|---|---|---|---|---|---|
| 1 | 0 | e | - | `e` | 23 | e went one too far, was 0 needed |
| 2 | 1 | i | - | `ei` | 22 | i went one too far |
| 3 | 2 | d | e | `id` | 22 | d broke, then evicted e fixed itself |
| 4 | 3 | b | i | `db` | 23 | b hit its quota, evicted i fixed itself |
| 5 | 4 | a | d | `ba` | **26** | a hit its quota, evicted d fixed itself |

Answer: **true**. At step 5 the window `"ba"` holds exactly the kit letters, so all 26 agree.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 438 — Find All Anagrams in a String**: the same fixed window, word for word. Instead of
  returning true, push `right - patternLength + 1` into the answer and keep scanning.
- **LC 49 — Group Anagrams**: there is no window at all. The frequency signature stops being a
  comparison and becomes a hash key, either the sorted word or a 26-count string. The clue is
  "group all of them" instead of "find one substring".

---

## Q3. How many shipment runs used exactly K suppliers · LC 992 — Subarrays with K Different Integers

**The problem (as an interviewer would say it)**
Shipments arrive in order, and each one records the id of the supplier that sent it. A run is
any block of back-to-back shipments. Auditors want runs that used exactly K different
suppliers, no more and no fewer. Return how many such runs exist.

**Input / Output**
- Input: `nums`, an array of supplier ids; `k`, the exact number of distinct ids wanted
- Output: the count of contiguous blocks holding exactly `k` distinct values
- Constraints: 1 <= n <= 20000, ids from 1 to n, 1 <= k <= n

**Example**
```
Input:  nums = [1,2,1,2,3], k = 2
Output: 7
Why:    [1,2] [2,1] [1,2] [2,1] [1,2,1] [2,1,2] [1,2,1,2] all use exactly two suppliers.
```

**How to recognise it (under 2 minutes)**
- The word "exactly" plus the word "count" is the whole signal. It means the subtraction trick.
- "at most K" would be one pass. "exactly K" is two passes and a subtraction.
- Compare with LC 904 yesterday: same at-most-K window, but that asked for a length.
- Ids go up to n, so use a hash map keyed by value, not a small fixed array.

**The idea in plain words**
You cannot slide a window for "exactly K" directly. Sliding needs a rule that survives
shrinking. "At most K distinct" survives: throwing values away can never add a new distinct
value. "Exactly K distinct" does not: shrink a 3-distinct window and you may land on 2. So
there is no single left pointer that works.

But "at most" is easy, and "exactly" is a difference of two "at most" answers.

*Key insight:* `exactly(K) = atMost(K) - atMost(K-1)`. Every block with at most K distinct ids
is counted by the first term. Blocks with at most K-1 are counted by both terms, so they cancel.
What survives is exactly the blocks with K distinct ids.

**Why subtracting works, on a tiny array**
Take `nums = [1,2,1]` and `k = 2`. There are six blocks. List every one with its distinct count.

| Block | Distinct ids | In atMost(2)? | In atMost(1)? |
|---|---|---|---|
| `[1]` | 1 | yes | yes |
| `[2]` | 1 | yes | yes |
| `[1]` | 1 | yes | yes |
| `[1,2]` | 2 | yes | no |
| `[2,1]` | 2 | yes | no |
| `[1,2,1]` | 2 | yes | no |

So `atMost(2) = 6` and `atMost(1) = 3`. The three blocks counted by both cancel out.
`6 - 3 = 3`, and the three survivors are precisely the blocks with two distinct ids. That is the
whole proof, and it is short enough to say in an interview.

**Approach step by step**
1. Write a helper `atMostKDistinct(nums, k)` that returns 0 when `k` is negative.
2. Inside it, grow the window and increment `countOfValue[nums[right]]`.
3. While the map has more than `k` keys, drop `nums[left]`, erase the key at zero, move `left` forward.
4. Add `right - left + 1` to the running total, since those are the valid blocks ending here.
5. Return `atMostKDistinct(nums, k) - atMostKDistinct(nums, k - 1)`.

**Complexity**
- Time: O(n) because it is two linear passes, and 2n is still linear.
- Space: O(k) because the map holds at most `k + 1` keys at any moment.

**Edge cases to say out loud**
- `k = 1` needs `atMost(0)` to return 0. It does naturally, since `left` is pushed past `right`.
- All values identical with `k = 1` -> `n * (n + 1) / 2`, which is 10 for `[1,1,1,1]`.
- `k` larger than the number of distinct values -> 0.
- n = 1 -> 1 when `k = 1`, otherwise 0.
- Overflow: with n up to 20000 an `atMost` total reaches roughly 200 million. That fits an
  `int` with no headroom, so accumulate in `long`.
- Forgetting to erase keys at zero makes `map.size()` overcount in both passes. The difference
  can still look right on small tests, which hides the bug.

**Java solution**
```java
class Solution {
    // Number of blocks holding AT MOST k distinct values.
    // Growing the window can only raise the distinct count, so this rule
    // survives shrinking, which is what makes one forward-only left pointer legal.
    private static long atMostKDistinct(int[] nums, int k) {
        if (k < 0) {
            return 0;                              // atMost(-1) counts nothing
        }

        Map<Integer, Integer> countOfValue = new HashMap<>();   // supplier id -> occurrences in window
        long total = 0;
        int left = 0;

        for (int right = 0; right < nums.length; ++right) {
            countOfValue.merge(nums[right], 1, Integer::sum);

            // countOfValue.size() equals the live distinct count only if
            // we remove a key the moment its count reaches zero.
            while (countOfValue.size() > k) {
                int outgoing = nums[left];
                countOfValue.merge(outgoing, -1, Integer::sum);
                if (countOfValue.get(outgoing) == 0) {
                    countOfValue.remove(outgoing);
                }
                ++left;
            }

            // [left..right] is the longest valid block ending at right,
            // so its right - left + 1 suffixes are exactly the valid blocks ending here.
            total += right - left + 1;
        }

        return total;
    }

    public int subarraysWithKDistinct(int[] nums, int k) {
        return (int) (atMostKDistinct(nums, k) - atMostKDistinct(nums, k - 1));
    }
}
```

**State-wise dry run**
Input: `nums = [1,2,1,2,3]`, `k = 2`. One row per loop iteration of each pass.

| Pass | right | incoming | left | map (id:count) | distinct | blocks added | total | What happened |
|---|---|---|---|---|---|---|---|---|
| atMost(2) | 0 | 1 | 0 | 1:1 | 1 | 1 | 1 | Within limit |
| atMost(2) | 1 | 2 | 0 | 1:1 2:1 | 2 | 2 | 3 | At the limit |
| atMost(2) | 2 | 1 | 0 | 1:2 2:1 | 2 | 3 | 6 | Repeat adds no new id |
| atMost(2) | 3 | 2 | 0 | 1:2 2:2 | 2 | 4 | 10 | Repeat adds no new id |
| atMost(2) | 4 | 3 | 3 | 2:1 3:1 | 2 | 2 | **12** | Third id forced three evictions |
| atMost(1) | 0 | 1 | 0 | 1:1 | 1 | 1 | 1 | Within limit |
| atMost(1) | 1 | 2 | 1 | 2:1 | 1 | 1 | 2 | Evicted the 1, key erased |
| atMost(1) | 2 | 1 | 2 | 1:1 | 1 | 1 | 3 | Evicted the 2, key erased |
| atMost(1) | 3 | 2 | 3 | 2:1 | 1 | 1 | 4 | Evicted the 1, key erased |
| atMost(1) | 4 | 3 | 4 | 3:1 | 1 | 1 | **5** | Evicted the 2, key erased |

Answer: **7**. The two totals are 12 and 5, and `12 - 5 = 7`, matching the seven listed blocks.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1248 — Count Number of Nice Subarrays**: same identity, different measure. Replace the
  distinct count with the count of odd numbers, so `atMost` needs one `int oddCount`, no map.
- **LC 930 — Binary Subarrays With Sum**: the measure becomes the window sum, which only grows
  because the values are 0 and 1. A goal of 0 needs `atMost(-1) = 0`, which the guard provides.
- **LC 713 — Subarray Product Less Than K**: this is the `atMost` half alone, one pass and no
  subtraction, because the question already says "less than". Keep a running product in
  `long`, divide it out on eviction, and return 0 when `k <= 1`.

---

## Q4. How many log slices mention all three severity levels · LC 1358 — Number of Substrings Containing All Three Characters

**The problem (as an interviewer would say it)**
A log line records one letter per event, and only three letters ever appear: `a`, `b` and `c`.
An incident report is valid only if it quotes an unbroken slice of the log that mentions all
three letters at least once. Return how many valid slices exist.

**Input / Output**
- Input: `s`, a string made only of `a`, `b` and `c`
- Output: the number of substrings containing at least one of each letter
- Constraints: 3 <= length <= 50000

**Example**
```
Input:  s = "abcabc"
Output: 10
Why:    every slice that reaches all three letters counts, and there are ten of them.
```

**How to recognise it (under 2 minutes)**
- "containing all three" plus "how many" -> a counting window, but the mirror image of LC 992.
- The rule here survives **growing**, not shrinking. Add characters and it stays valid.
- Rules that survive growing mean you count valid **starts**, so the line is `answer += left + 1`.
- Contrast with LC 992, where the rule survived shrinking and you counted suffixes.
- The alphabet is exactly three letters, so three plain counters are enough.

**The idea in plain words**
For each `right`, find the furthest-right start position that still keeps all three letters in
the window. Do that by dropping leading characters that are redundant, meaning their count in
the window is above 1. Dropping a redundant character can never break validity.

Now the counting trick. Suppose the window `[left, right]` is valid. Any start position at or
before `left` gives a window that contains `[left, right]` inside it. A bigger window still has
all three letters. So every start from 0 up to `left` is valid, which is `left + 1` slices.

*Key insight:* `left + 1` is exact, not an estimate. It is not an undercount because all those
starts really are valid. It is not an overcount because `s[left]` now has count exactly 1, so
starting one position later would drop a letter to zero.

**Approach step by step**
1. Keep `countOfLetter[3]` for the window, and set `left = 0`, `answer = 0`.
2. Move `right` forward and increment the count for `s[right]`.
3. While `countOfLetter[s[left]] > 1`, decrement that count and move `left` forward.
4. If all three counts are above zero, add `left + 1` to `answer`.
5. Return `answer`.

**Complexity**
- Time: O(n) because both pointers only move forward.
- Space: O(1) because there are exactly three counters.

**Edge cases to say out loud**
- Length below 3 -> 0, since the all-three test can never pass.
- A letter missing from the whole string -> 0, so `"ccccc"` answers 0.
- `"aaacb"` -> 3, because only the slices ending at the `b` qualify. Good proof you count starts.
- The shrink test must be `> 1`, not `>= 1`. With `>= 1` you evict a needed character and `left` runs past `right`.
- All one letter repeated -> 0, and `left` stays behind `right` because `s[right]` has count 1.
- Overflow: the answer can approach n squared over 2, so accumulate in `long` and cast once.

**Java solution**
```java
class Solution {
    public int numberOfSubstrings(String s) {
        int[] countOfLetter = new int[3];          // occurrences of a, b, c in the window
        int left = 0;
        long answer = 0;

        for (int right = 0; right < s.length(); ++right) {
            ++countOfLetter[s.charAt(right) - 'a'];

            // Drop only redundant leading letters, meaning count above 1.
            // Validity is preserved, and left lands on the furthest valid start.
            while (countOfLetter[s.charAt(left) - 'a'] > 1) {
                --countOfLetter[s.charAt(left) - 'a'];
                ++left;
            }

            // Every start from 0 to left gives a window that contains [left..right],
            // and a bigger window still holds all three letters.
            boolean hasAllThree = countOfLetter[0] > 0 && countOfLetter[1] > 0 && countOfLetter[2] > 0;
            if (hasAllThree) {
                answer += left + 1;
            }
        }

        return (int) answer;
    }
}
```

**State-wise dry run**
Input: `s = "abcabc"`

| Step | right | incoming | left | window | counts (a,b,c) | slices added | answer | What happened |
|---|---|---|---|---|---|---|---|---|
| 1 | 0 | a | 0 | `a` | 1,0,0 | 0 | 0 | Missing b and c |
| 2 | 1 | b | 0 | `ab` | 1,1,0 | 0 | 0 | Missing c |
| 3 | 2 | c | 0 | `abc` | 1,1,1 | 1 | 1 | Valid, only start 0 works |
| 4 | 3 | a | 1 | `bca` | 1,1,1 | 2 | 3 | Dropped the redundant a, starts 0 and 1 work |
| 5 | 4 | b | 2 | `cab` | 1,1,1 | 3 | 6 | Dropped the redundant b, starts 0 to 2 work |
| 6 | 5 | c | 3 | `abc` | 1,1,1 | 4 | **10** | Dropped the redundant c, starts 0 to 3 work |

Answer: **10**. Each valid row adds `left + 1`, and `1 + 2 + 3 + 4` is 10.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 2799 — Count Complete Subarrays in an Array**: the same `left + 1` counting line, with
  "all three letters" generalised to "as many distinct values as the whole array". Precompute
  that total once, swap the three counters for a map, and compare `map.size()` with the total.
  The shrink test becomes `countOfValue[nums[left]] > 1`, and you still erase keys at zero.

---

## Q5. Best K back-to-back readings with no repeated sensor · LC 2461 — Maximum Sum of Distinct Subarrays With Length K

**The problem (as an interviewer would say it)**
A pipeline emits readings in order, and each reading carries a value. You must pick exactly K
back-to-back readings, and the rule is that no value may repeat inside your pick. Return the
largest total you can achieve, or 0 if no valid pick exists.

**Input / Output**
- Input: `nums`, the readings; `k`, the required block length
- Output: the maximum sum of a block of length `k` whose values are all distinct, else 0
- Constraints: 1 <= n <= 100000, values up to 1000000000, 1 <= k <= n

**Example**
```
Input:  nums = [1,5,4,2,9,9,9], k = 3
Output: 15
Why:    the block [4,2,9] sums to 15 and has no repeats. [1,5,4] only sums to 10.
```

**How to recognise it (under 2 minutes)**
- "exactly length k" -> a **fixed**-size window, so evict unconditionally, no shrink loop.
- Fixed length is the strongest structural clue in the whole sliding window family.
- "all distinct" inside a window of exactly `k` items means `map.size() == k`. Nothing more.
- "maximum sum" -> keep a running sum, updated on both pointer moves.
- So this is yesterday's LC 1004 with the rule swapped and the length pinned.

**The idea in plain words**
Slide a window of exactly `k` readings. Keep a running sum and a map from value to how many
times it appears inside the window. Add on the right, evict at `right - k`, then test the window.

*Key insight:* the window always holds exactly `k` items once it is full. So the number of map
keys equals `k` only when every item is different. That single comparison replaces any separate
duplicate counter.

**Approach step by step**
1. Keep `windowSum` and `bestSum` as `long`, with `bestSum` starting at 0.
2. Move `right` forward, adding `nums[right]` to `windowSum` and to `countOfValue`.
3. If `right >= k`, subtract `nums[right - k]` from the sum and the map, erasing the key at zero.
4. If `right >= k - 1` and `countOfValue.size() == k`, update `bestSum`.
5. Return `bestSum`.

**Complexity**
- Time: O(n) because each index is added once and evicted once.
- Space: O(k) because the map never holds more than `k + 1` keys.

**Edge cases to say out loud**
- No valid block at all, like `[4,4,4]` with `k = 3` -> return 0, not a sentinel minimum.
- `k = 1` -> the answer is the largest single value, since one item is always distinct.
- `k` equals n -> exactly one window, and the guard must still evaluate it.
- All values distinct -> it becomes the plain best sum of `k` consecutive readings.
- Overflow: `k` up to 100000 and values up to 1000000000 give sums near 100 trillion, so the
  sum and the return type must be `long`.
- Forgetting to erase keys at zero means `map.size()` never returns to `k`, so you return 0 on
  valid input.

**Java solution**
```java
class Solution {
    public long maximumSubarraySum(int[] nums, int k) {
        Map<Integer, Integer> countOfValue = new HashMap<>();   // value -> occurrences in the window
        long windowSum = 0;
        long bestSum = 0;                            // 0 is the answer when no block is valid

        for (int right = 0; right < nums.length; ++right) {
            windowSum += nums[right];
            countOfValue.merge(nums[right], 1, Integer::sum);

            if (right >= k) {                        // fixed width, so evict without testing
                int outgoing = nums[right - k];
                windowSum -= outgoing;
                countOfValue.merge(outgoing, -1, Integer::sum);
                if (countOfValue.get(outgoing) == 0) {
                    countOfValue.remove(outgoing);
                }
            }

            // The window holds exactly k readings from here on.
            // In a k-wide window, k keys means every value is different.
            boolean windowIsFull = right >= k - 1;
            if (windowIsFull && countOfValue.size() == k) {
                bestSum = Math.max(bestSum, windowSum);
            }
        }

        return bestSum;
    }
}
```

**State-wise dry run**
Input: `nums = [1,5,4,2,9,9,9]`, `k = 3`

| Step | right | incoming | evicted | window | windowSum | keys | bestSum | What happened |
|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 1 | - | `[1]` | 1 | 1 | 0 | Window not full yet |
| 2 | 1 | 5 | - | `[1,5]` | 6 | 2 | 0 | Window not full yet |
| 3 | 2 | 4 | - | `[1,5,4]` | 10 | 3 | 10 | Full and distinct, record 10 |
| 4 | 3 | 2 | 1 | `[5,4,2]` | 11 | 3 | 11 | Distinct, record 11 |
| 5 | 4 | 9 | 5 | `[4,2,9]` | 15 | 3 | **15** | Distinct, record 15 |
| 6 | 5 | 9 | 4 | `[2,9,9]` | 20 | 2 | 15 | Only two keys, 9 repeats, rejected |
| 7 | 6 | 9 | 2 | `[9,9,9]` | 27 | 1 | 15 | Only one key, rejected, scan ends |

Answer: **15**. Step 5 is the winner. Steps 6 and 7 had larger sums but repeated the value 9.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1423 — Maximum Points You Can Obtain from Cards**: the window flips inside out. You take
  `k` cards from either end, so the cards you leave form one block of size `n - k`. The answer is
  the total minus the smallest sum of a window of that size. When `k` equals n the window is
  empty and the answer is the whole total.
- **LC 1695 — Maximum Erasure Value**: drop the fixed length and go back to a shrinkable window,
  keeping the distinctness rule and the sum objective. The shrink test is
  `while (countOfValue[nums[right]] > 1)`. It is this problem with the length pin removed.

---

## 60-second recap

| LC | In one line |
|---|---|
| **The identity** | `exactly(K) = atMost(K) - atMost(K-1)`. Blocks with at most K-1 are counted twice and cancel, leaving the ones with exactly K. |
| **76** | Shortest window with counts. `formedDistinct == requiredDistinct` makes the validity check O(1). Size the arrays 128. |
| **567** | A permutation is a multiset, so use a fixed window plus a `matchedLetters` counter for O(1) updates. |
| **992** | `atMost` counts with `total += right - left + 1`. Erase map keys at zero or `size()` lies to you. |
| **1358** | The rule survives growing, so count valid starts. Shrink only redundant letters, then add `left + 1`. |
| **2461** | Fixed window, evict at `right >= k`, and `map.size() == k` means all distinct. Use `long`, return 0 when nothing is valid. |

**Direction cheat-line:** if the rule survives shrinking, count suffixes with `right - left + 1`.
If it survives growing, count starts with `left + 1`.

**Before bed:** log each problem in `PROGRESS.md` with your recognition time and a verdict of
AGAIN, OK or FAST. Tomorrow's warm-up is to rewrite LC 992 from a blank file, both the `atMost`
helper and the subtraction, and to say in one sentence why a single exactly-K window cannot work.
