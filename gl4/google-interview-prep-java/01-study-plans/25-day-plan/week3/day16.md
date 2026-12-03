# Day 16 (Thu Aug 27) — Linear & Sequence DP — 5 problems

**Problems today:** LC 53, LC 198 (**SIM**), LC 300, LC 139, LC 91
**Concepts:** `concepts/dp-master-framework/01-linear-toolkit.md`
**Edge audit:** run `03-EDGE-CASE-MASTER.md` on each problem before calling it done.

| Q | LC | Official title | What it teaches |
|---|---|---|---|
| Q1 | 53 | Maximum Subarray | Kadane: best block ending exactly here |
| Q2 | 198 | House Robber | take or skip, two rolling numbers |
| Q3 | 300 | Longest Increasing Subsequence | both the O(n^2) and the O(n log n) way |
| Q4 | 139 | Word Break | yes/no DP over cut points |
| Q5 | 91 | Decode Ways | counting DP with zero traps |

**The one rule for today.** Every `dp[i]` below means "the answer for the prefix that ends
exactly at index i". Some problems then return the last cell. Others return the best cell over
all indices. LC 53 and LC 300 take the best over all indices. LC 198, LC 139 and LC 91 read the
last cell. Decide which one you need before you write code.

---

## Q1. Best stretch of business days · LC 53 — Maximum Subarray

**The problem (as an interviewer would say it)**
You run a food truck and you have a list of daily profits in date order. Some days lost money,
so numbers can be negative. You want to advertise your strongest stretch of trading. Find the
largest total profit over any block of back-to-back days. The block must hold at least one day.

**Input / Output**
- Input: `profits` (array of ints, values may be negative)
- Output: the largest sum of any non-empty block of consecutive entries
- Constraints: 1 <= n <= 100000, values -10^4 .. 10^4

**Example**
```
Input:  profits = [-2,1,-3,4,-1,2,1,-5,4]
Output: 6
Why:    the block [4,-1,2,1] adds up to 6, and no other block beats it.
```

**How to recognise it (under 2 minutes)**
- "back-to-back days" -> a contiguous block, so one left-to-right scan works.
- "largest total" with no length limit -> Kadane, not a sliding window.
- Values can be negative -> the answer can be negative, so never start the best at 0.
- "at least one day" -> the empty block is illegal.
- "at most k days" or "any days you like" would be a different family.

**The idea in plain words**
Walk left to right and keep one number: the best total of a block that ends exactly at today.
A block that ends today is one of only two things. It is today alone, or it is today added to
the best block that ended yesterday. Take the larger of those two. Every block ends on some
day, so the answer is the largest such value you ever saw.

*Key insight:* "best block ending here" and "best block anywhere" are two different numbers.
Keep both. If you clamp the first one at 0 you have quietly allowed the empty block. Then an
all-negative input returns 0 instead of its largest single value.

**Approach step by step**
1. Set `bestEndingHere` and `bestAnywhere` both to `profits[0]`.
2. For each later index, compute `startFresh = profits[i]`.
3. Compute `extendRun = bestEndingHere + profits[i]`.
4. Set `bestEndingHere` to the larger of those two.
5. Update `bestAnywhere` when `bestEndingHere` beats it.
6. Return `bestAnywhere`.

**Complexity**
- Time: O(n) because each index is handled once.
- Space: O(1) because only two numbers are stored.

**Edge cases to say out loud**
- All negative, `[-3,-1,-2]` -> answer `-1`, the largest single value.
- `n == 1` -> answer is `profits[0]`.
- All zeros -> answer 0.
- One positive among negatives -> that positive value.
- Overflow: n <= 1e5 and |value| <= 1e4 cap the sum near 1e9, which fits in `int`.

**Java solution**
`bestEndingHere` is the whole DP table squeezed into one number. It means the largest block sum
that ends exactly at index `i`.

```java
class Solution {
    public int maxSubArray(int[] profits) {
        int bestEndingHere = profits[0];   // best block that ends exactly at index i
        int bestAnywhere   = profits[0];   // best block seen anywhere so far

        for (int i = 1; i < profits.length; ++i) {
            int startFresh = profits[i];                     // today alone
            int extendRun  = bestEndingHere + profits[i];    // today glued to yesterday's run

            // No Math.max(0, ...) here, so an all-negative input stays correct.
            bestEndingHere = Math.max(startFresh, extendRun);
            bestAnywhere   = Math.max(bestAnywhere, bestEndingHere);
        }
        return bestAnywhere;
    }
}
```

**State-wise dry run**
Input: `profits = [-2,1,-3,4,-1,2,1,-5,4]`

| i | profits[i] | startFresh | extendRun | bestEndingHere | bestAnywhere | What happened |
|---|---|---|---|---|---|---|
| 0 | -2 | - | - | -2 | -2 | Scan starts on the first day |
| 1 | 1 | 1 | -1 | 1 | 1 | Restart today, the old run only hurt |
| 2 | -3 | -3 | -2 | -2 | 1 | Extending loses less than restarting |
| 3 | 4 | 4 | 1 | 4 | 4 | Restart at 4, new overall best |
| 4 | -1 | -1 | 3 | 3 | 4 | Extend, the run survives |
| 5 | 2 | 2 | 5 | 5 | 5 | Extend, new overall best |
| 6 | 1 | 1 | 6 | 6 | **6** | Extend, new overall best |
| 7 | -5 | -5 | 1 | 1 | 6 | Extend, the run drops to 1 |
| 8 | 4 | 4 | 5 | 5 | 6 | Extend, but 5 does not beat 6 |

Answer: **6**. The best row is step 6, where the run `[4,-1,2,1]` peaks.

Second run, the all-negative case. Input: `profits = [-3,-1,-2]`

| i | profits[i] | startFresh | extendRun | bestEndingHere | bestAnywhere | What happened |
|---|---|---|---|---|---|---|
| 0 | -3 | - | - | -3 | -3 | Both start on the first value |
| 1 | -1 | -1 | -4 | -1 | **-1** | Restart, and -1 beats -3 |
| 2 | -2 | -2 | -3 | -2 | -1 | Restart, but -2 does not beat -1 |

Answer: **-1**. Starting both numbers at `profits[0]` is what returns the largest single value.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 152 — Maximum Product Subarray**: carry a best and a worst product ending here. A
  negative value swaps their roles, so swap first, then update both. A zero resets both to the
  value itself.
- **LC 918 — Maximum Sum Circular Subarray**: the answer is the larger of two numbers. One is
  the plain Kadane maximum. The other is `total - minimumSubarraySum`, which deletes a middle
  block and is the same thing as wrapping. Guard: when the plain maximum is negative, return
  it, because `total - minimumSubarraySum` would be 0, the illegal empty block.
- **LC 1749 — Maximum Absolute Sum of Any Subarray**: run Kadane twice and take
  `max(bestSum, -worstSum)`.
- **LC 2140 — Solving Questions With Brainpower**: skipping is a jump instead of one step. Scan
  backwards with `dp[i] = max(dp[i+1], points[i] + dp[min(n, i + brainpower[i] + 1)])`.
- **LC 213** and **LC 740** live under Q2, since they are take-or-skip rather than Kadane.

---

## Q2. Lease the most valuable non-neighbouring sites · LC 198 — House Robber

### 45-min SIM — do this one as a full timed interview
- 0-5 min: clarify. Can the list be empty? Can a value be negative?
- 5-10 min: state the recurrence and both complexities before typing.
- 10-25 min: write the code.
- 25-35 min: read the dry-run table out loud, row by row.
- 35-45 min: edge sweep, then the circular follow-up (LC 213).

**The problem (as an interviewer would say it)**
You lease billboard space along a highway. The sites sit in a line and each pays a fixed yearly
rent. The city forbids leasing two neighbouring sites. Choose a set of sites with no two
neighbours so the total rent is as large as possible. Return that total.

**Input / Output**
- Input: `rent` (array of non-negative ints)
- Output: the largest total rent with no two chosen sites adjacent
- Constraints: 0 <= n <= 100, values 0 .. 400

**Example**
```
Input:  rent = [2,7,9,3,1]
Output: 12
Why:    sites 0, 2 and 4 pay 2 + 9 + 1 = 12, and no two of them touch.
```

**How to recognise it (under 2 minutes)**
- A line of items plus "no two neighbours" -> take-or-skip DP.
- "as large as possible" -> keep the better of the two choices at each step.
- Any wording of forbidden adjacency fits: houses, days, cards, sites.
- Greedy fails. On `[2,1,1,2]` the even sites pay 3 and the odd sites pay 3, but 4 is possible.
- Each choice reaches back only two slots, so two numbers replace the whole array.

**The idea in plain words**
Walk the sites left to right. At each site you have exactly two options. Skip it, and your
total is the best total up to the previous site. Take it, and your total is its rent plus the
best total up to two sites back. You cannot add the previous site's total when taking, because
that total may already include the neighbour. Keep the larger option and move on.

*Key insight:* these best-so-far totals never go down as you move right. So "best up to two
sites back" is also "best over everything that legally pairs with this site". One number is
enough, and no backwards scan is needed.

**Approach step by step**
1. Set `bestTwoBack = 0` and `bestOneBack = 0`.
2. For each rent value, compute `skipThisSite = bestOneBack`.
3. Compute `takeThisSite = bestTwoBack + rent`.
4. Let `bestHere` be the larger of the two.
5. Shift the window: `bestTwoBack = bestOneBack`, then `bestOneBack = bestHere`.
6. Return `bestOneBack`.

**Complexity**
- Time: O(n) because each site is handled once.
- Space: O(1) because only two numbers are stored.

**Edge cases to say out loud**
- `n == 0` -> 0, which falls out of both numbers starting at 0.
- `n == 1` -> that single rent, with no special case written.
- `n == 2` -> the larger of the two rents.
- All zeros -> 0.
- Overflow: at most 50 chosen sites times 400 gives 20000, so `int` is fine.

**Java solution**
The table version would be `dp[i]`, meaning the best total rent using only sites 0 through i.
Only the last two cells are ever read, so two numbers replace the array.

```java
class Solution {
    public int rob(int[] rent) {
        int bestTwoBack = 0;   // dp[i-2]: best total using sites up to i-2
        int bestOneBack = 0;   // dp[i-1]: best total using sites up to i-1

        for (int money : rent) {
            int skipThisSite = bestOneBack;               // leave this site alone
            int takeThisSite = bestTwoBack + money;       // neighbour must stay unused
            int bestHere     = Math.max(skipThisSite, takeThisSite);

            bestTwoBack = bestOneBack;
            bestOneBack = bestHere;
        }
        // n == 0 returns 0 and n == 1 returns rent[0], with no extra branches.
        return bestOneBack;
    }
}
```

**State-wise dry run**
Input: `rent = [2,7,9,3,1]`

| i | rent[i] | skipThisSite | takeThisSite | bestHere | bestTwoBack | bestOneBack | What happened |
|---|---|---|---|---|---|---|---|
| - | - | - | - | - | 0 | 0 | Both numbers start empty |
| 0 | 2 | 0 | 2 | 2 | 0 | 2 | Take site 0 |
| 1 | 7 | 2 | 7 | 7 | 2 | 7 | Take site 1, drop site 0 |
| 2 | 9 | 7 | 11 | 11 | 7 | 11 | Take sites 0 and 2 |
| 3 | 3 | 11 | 10 | 11 | 11 | 11 | Skip site 3, total unchanged |
| 4 | 1 | 11 | 12 | 12 | 11 | **12** | Add site 4 on top of site 2 |

Answer: **12**, from sites 0, 2 and 4. Row 3 is the skip: `bestHere` equals `skipThisSite`.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 213 — House Robber II**: the line becomes a circle, so sites 0 and n-1 now touch. At
  least one of them goes unused. Run the same helper twice, on sites 0..n-2 and on sites
  1..n-1, then take the larger. Handle `n == 1` before slicing.
- **LC 740 — Delete and Earn**: bucket first with `bucket[value] = value * count(value)`.
  Deleting a value also deletes value-1 and value+1. That is LC 198 over the value axis
  1..maxValue.
- **LC 2140 — Solving Questions With Brainpower**: the same take-or-skip shape with a variable
  skip distance. Solve it backwards.

---

## Q3. Longest rising streak that may skip readings · LC 300 — Longest Increasing Subsequence

**The problem (as an interviewer would say it)**
A sensor writes one reading per minute into a log. You want the longest run of readings that
keeps climbing. You may throw readings away, but you may not reorder them. Report the length of
the longest strictly rising selection. Two equal readings do not count as rising.

**Input / Output**
- Input: `readings` (array of ints)
- Output: the length of the longest strictly increasing subsequence
- Constraints: 1 <= n <= 2500, values -10^4 .. 10^4

**Example**
```
Input:  readings = [10,9,2,5,3,7,101,18]
Output: 4
Why:    [2,3,7,18] rises through the log, and no rising selection is longer.
```

**How to recognise it (under 2 minutes)**
- "throw readings away" but keep the order -> subsequence, not substring.
- "keeps climbing" with equals banned -> a strict `<` comparison.
- Only the length is asked -> you never have to rebuild the selection.
- n <= 2500 -> the O(n^2) version passes, so write that one first.
- If they ask for the actual sequence, keep a predecessor index per element.

**The idea in plain words, version A**
For each index, ask one question: how long is the best rising streak that ends exactly here?
Any earlier reading with a smaller value can be the step before this one. Take the best of
those and add one. A streak can end anywhere, so the answer is the largest value in the table.

**The idea in plain words, version B**
Keep one array of tails. Slot `k` holds the smallest reading that can end a rising streak of
length `k+1`. This array is always sorted, so you can binary search it. For each new reading,
find the first tail that is greater than or equal to it. If there is none, the reading extends
the longest streak, so append it. Otherwise overwrite that tail, because a shorter tail at the
same length can only help later readings.

*What the tails array does mean:* its length is the current answer, and each slot is the
smallest tail achievable at that length.
*What it does not mean:* it is not an actual subsequence of the input. On `[3,4,5,1]` it ends
as `[1,4,5]`, and the 1 sits after the 5 in the input.

Strict against non-strict is one function name. `lowerBound` gives strictly increasing, which
LC 300 wants. `upperBound` gives non-decreasing, which allows equal neighbours.

**Approach step by step**
1. Version A: fill `longestEndingHere` with 1, since one reading is a streak of length 1.
2. For each index, scan every earlier index and keep the best valid predecessor.
3. Track the largest table value as you go, and return it.
4. Version B: start with an empty tails array.
5. For each reading, `lowerBound` it in the tails array.
6. Append when the search runs off the end, otherwise overwrite that slot.
7. Return the tails array's size.

**Complexity**
- Version A time: O(n^2) because each index scans all earlier indices.
- Version A space: O(n) for the table.
- Version B time: O(n log n) because each reading costs one binary search.
- Version B space: O(n) for the tails array.

**Edge cases to say out loud**
- `n == 1` -> 1.
- All equal, `[7,7,7]` -> 1, because rising is strict. This is the case a wrong `upperBound`
  fails.
- Strictly decreasing -> 1.
- Already sorted upward -> n.
- Duplicates mixed in, `[1,3,3,4]` -> 3.
- The table must start at 1, not 0, since a single reading is already a streak.

**Java solution**
Version A uses `longestEndingHere[i]`, meaning the length of the longest rising streak that ends
exactly at index `i`. Version B uses `smallestTail[k]`, meaning the smallest reading that can
end a rising streak of length `k+1`.

```java
class Solution {
    // ---------- Version A: O(n^2). Write this one first. ----------
    public int lengthOfLIS_quadratic(int[] readings) {
        final int n = readings.length;
        int[] longestEndingHere = new int[n];
        Arrays.fill(longestEndingHere, 1);   // one reading is already a streak of 1
        int best = 1;

        for (int i = 0; i < n; ++i) {
            for (int j = 0; j < i; ++j) {
                boolean canFollow = readings[j] < readings[i];   // strict: '<' not '<='
                if (canFollow) {
                    int throughJ = longestEndingHere[j] + 1;
                    longestEndingHere[i] = Math.max(longestEndingHere[i], throughJ);
                }
            }
            best = Math.max(best, longestEndingHere[i]);   // the streak may end anywhere
        }
        return best;
    }

    // ---------- Version B: O(n log n), patience style. ----------
    public int lengthOfLIS(int[] readings) {
        // smallestTail[k] = smallest reading that can end a rising streak of length k+1.
        // Only the first `size` cells are in use. They stay sorted, so binary search is valid.
        int[] smallestTail = new int[readings.length];
        int size = 0;

        for (int value : readings) {
            // First tail >= value. Use upperBound instead for a non-decreasing streak.
            int slot = lowerBound(smallestTail, size, value);

            smallestTail[slot] = value;          // same length, smaller tail, better later
            if (slot == size) ++size;            // value extends the longest streak
        }
        // The size is the answer. The contents are not a real subsequence.
        return size;
    }

    // First index in [0, size) with arr[index] >= target (size if none).
    // Arrays.binarySearch is avoided: with duplicates it may return any matching index.
    private int lowerBound(int[] arr, int size, int target) {
        int lo = 0, hi = size;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (arr[mid] < target) lo = mid + 1;
            else                   hi = mid;
        }
        return lo;
    }
}
```

**State-wise dry run, version A**
Input: `readings = [10,9,2,5,3,7,101,18]`

| i | readings[i] | smaller readings before it | longestEndingHere[i] | table so far | best | What happened |
|---|---|---|---|---|---|---|
| 0 | 10 | none | 1 | [1] | 1 | First reading, streak of 1 |
| 1 | 9 | none | 1 | [1,1] | 1 | 10 is not smaller, no predecessor |
| 2 | 2 | none | 1 | [1,1,1] | 1 | Still no predecessor |
| 3 | 5 | 2 | 2 | [1,1,1,2] | 2 | 2 then 5 |
| 4 | 3 | 2 | 2 | [1,1,1,2,2] | 2 | 2 then 3 |
| 5 | 7 | 2, 5, 3 | 3 | [1,1,1,2,2,3] | 3 | Best predecessor is 5 or 3, both length 2 |
| 6 | 101 | 10, 9, 2, 5, 3, 7 | 4 | [1,1,1,2,2,3,4] | **4** | Best predecessor is 7 at length 3 |
| 7 | 18 | 10, 9, 2, 5, 3, 7 | 4 | [1,1,1,2,2,3,4,4] | 4 | 101 is too big, so 7 is the predecessor |

Answer: **4**. Two cells reach 4, and the largest cell is the answer, not the last cell.

**State-wise dry run, version B**
Input: `readings = [10,9,2,5,3,7,101,18]`

| Step | value | lowerBound lands on | smallestTail after | What happened |
|---|---|---|---|---|
| 1 | 10 | past the end | [10] | Longest streak becomes 1 |
| 2 | 9 | index 0 (10) | [9] | Same length, cheaper tail |
| 3 | 2 | index 0 (9) | [2] | Same length, cheaper tail |
| 4 | 5 | past the end | [2,5] | Longest streak becomes 2 |
| 5 | 3 | index 1 (5) | [2,3] | Length 2 now ends on 3 |
| 6 | 7 | past the end | [2,3,7] | Longest streak becomes 3 |
| 7 | 101 | past the end | [2,3,7,101] | Longest streak becomes 4 |
| 8 | 18 | index 3 (101) | [2,3,7,18] | Length 4 now ends on 18 |

Answer: **4**, the final size. Both `[2,3,7,18]` and `[2,5,7,101]` are valid witnesses.

Proof that the tails array is not the answer sequence. Input: `readings = [3,4,5,1]`

| Step | value | lowerBound lands on | smallestTail after | What happened |
|---|---|---|---|---|
| 1 | 3 | past the end | [3] | Length 1 |
| 2 | 4 | past the end | [3,4] | Length 2 |
| 3 | 5 | past the end | [3,4,5] | Length 3 |
| 4 | 1 | index 0 (3) | [1,4,5] | Length 1 now ends on 1 |

Answer: **3**, which is correct. But `[1,4,5]` is not a subsequence of the input, because the 1
appears after the 5. Rebuild a real sequence from predecessor indices when the problem asks for
one.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 354 — Russian Doll Envelopes**: sort widths upward, and heights downward when widths
  tie. Then run a strict rising streak on the heights. The downward tie-break stops two equal
  widths from nesting.
- **LC 1048 — Longest String Chain**: sort words by length, then use a hash map. For each word,
  delete one character at a time to find its predecessors. Same "ends here" shape, with
  predecessors generated instead of scanned.
- **LC 673 — Number of Longest Increasing Subsequence**: carry a count beside each length. A
  strictly better predecessor copies its count. An equally good predecessor adds its count. Sum
  the counts over all indices holding the maximum length.
- **LC 368 — Largest Divisible Subset**: sort first, then use divisibility as the comparison.
  Keep a parent index per element to rebuild the actual subset. Sorting makes divisibility
  transitive along the chain.

---

## Q4. Split a run-together label into known words · LC 139 — Word Break

**The problem (as an interviewer would say it)**
A scanner read a product label but dropped every space. You also have the vendor's word list.
Decide whether the label can be cut into words from that list, with no leftover characters. A
word may be used as many times as you like. Return only true or false.

**Input / Output**
- Input: `text` (string), `wordDict` (list of strings)
- Output: true when `text` splits fully into dictionary words
- Constraints: 1 <= text length <= 300, up to 1000 words, each word up to 20 letters, lowercase

**Example**
```
Input:  text = "applepenapple", wordDict = ["apple","pen"]
Output: true
Why:    "apple" + "pen" + "apple" uses "apple" twice, which is allowed.
```

**How to recognise it (under 2 minutes)**
- "cut into words from a list" -> DP over cut points, not over words.
- Only true or false is asked -> a boolean table is enough.
- Words may repeat -> nothing in the recurrence forbids reuse.
- Plain backtracking is exponential on "aaaa...a" with words {a, aa, aaa}.
- Same skeleton as LC 91, where the index also means a prefix length.

**The idea in plain words**
Ask one question per prefix: can the first `i` characters be cut cleanly? The empty prefix is
true, because it needs no words. For a longer prefix, guess the last word. The last word ends
at position `i` and has some length. If that piece is a dictionary word, and the prefix before
it was already true, then this prefix is true too. One working guess is enough, so stop early.

*Key insight:* the last word can never be longer than the longest dictionary word. Capping the
inner loop at that length is the difference between fast and slow.

**Approach step by step**
1. Put the word list into a hash set for O(1) lookups.
2. Record the longest word length.
3. Make `canSplit` of size n+1 and set `canSplit[0] = true`.
4. For each prefix length, try every last-word length from 1 up to the cap.
5. Accept when the prefix before the last word is true and the piece is a word.
6. Break out on the first success, then return `canSplit[n]`.

**Complexity**
- Time: O(n * L^2) where L is the longest word length, because building and hashing each piece
  costs O(L).
- Space: O(n) for the table, plus the size of the dictionary.

**Edge cases to say out loud**
- Empty text -> true by the `canSplit[0]` convention. LC keeps n >= 1, but state the rule.
- Empty dictionary -> false, because the longest word length is 0 and the inner loop never runs.
- Reuse allowed, `"aaaaaaa"` with {"aaa","aaaa"} -> true.
- Dictionary words longer than the text -> harmless, the cap simply never fires.
- The classic false case, `"catsandog"` with {"cats","dog","sand","and","cat"} -> false. Greedy
  longest-match-first fails here, and the DP does not.
- Duplicate words in the list -> the hash set removes them.

**Java solution**
`canSplit[i]` means the first `i` characters of the text can be cut into dictionary words.

```java
class Solution {
    public boolean wordBreak(String text, List<String> wordDict) {
        Set<String> dictionary = new HashSet<>(wordDict);

        int longestWord = 0;                       // caps the last-word search
        for (String word : wordDict)
            longestWord = Math.max(longestWord, word.length());

        final int n = text.length();
        boolean[] canSplit = new boolean[n + 1];   // canSplit[i]: first i chars cut cleanly?
        canSplit[0] = true;                        // the empty prefix needs no words

        for (int prefixLength = 1; prefixLength <= n; ++prefixLength) {
            int maxLastWord = Math.min(prefixLength, longestWord);

            for (int lastWordLength = 1; lastWordLength <= maxLastWord; ++lastWordLength) {
                int lastWordStart = prefixLength - lastWordLength;

                if (canSplit[lastWordStart] && isWord(dictionary, text, lastWordStart, lastWordLength)) {
                    canSplit[prefixLength] = true;
                    break;                         // one working cut is enough
                }
            }
        }
        return canSplit[n];
    }

    private boolean isWord(Set<String> dictionary, String text, int start, int length) {
        return dictionary.contains(text.substring(start, start + length));
    }
}
```

**State-wise dry run**
Input: `text = "applepenapple"`, `wordDict = ["apple","pen"]`, longest word length 5

| prefixLength | prefix | last words tried | canSplit | What happened |
|---|---|---|---|---|
| 0 | "" | none | **true** | The empty prefix is true by definition |
| 1 | "a" | "a" | false | Not a word |
| 2 | "ap" | "p", "ap" | false | "p" starts after a false prefix, "ap" is not a word |
| 3 | "app" | "p", "pp", "app" | false | No cut works |
| 4 | "appl" | up to "appl" | false | No cut works |
| 5 | "apple" | "apple" | **true** | "apple" sits after the true empty prefix |
| 6 | "applep" | "p", "ep", ... | false | "p" is not a word |
| 7 | "applepe" | "pe", ... | false | "pe" is not a word |
| 8 | "applepen" | "pen" | **true** | "pen" sits after true prefix 5 |
| 9 | ...a | "a", "pena" | false | Neither is a word |
| 10 | ...ap | "ap", "penap" | false | Neither is a word |
| 11 | ...app | "app" | false | Not a word |
| 12 | ...appl | "appl" | false | Not a word |
| 13 | ...apple | "apple" | **true** | "apple" sits after true prefix 8 |

Answer: **true**. The true cells at 0, 5, 8 and 13 are exactly the cut points of
"apple" + "pen" + "apple".

Second run, the classic false case. Input: `text = "catsandog"`,
`wordDict = ["cats","dog","sand","and","cat"]`, longest word length 4

| prefixLength | prefix | last words tried | canSplit | What happened |
|---|---|---|---|---|
| 0 | "" | none | **true** | Base case |
| 1 | "c" | "c" | false | Not a word |
| 2 | "ca" | "a", "ca" | false | Not a word |
| 3 | "cat" | "cat" | **true** | "cat" after the empty prefix |
| 4 | "cats" | "cats" | **true** | "cats" after the empty prefix |
| 5 | "catsa" | "a", "sa" | false | Neither is a word |
| 6 | "catsan" | "an", "san" | false | Neither is a word |
| 7 | "catsand" | "and" | **true** | "and" after true prefix 4 |
| 8 | "catsando" | "o", "ando" | false | Neither is a word |
| 9 | "catsandog" | "g", "og", "dog" | false | "dog" needs prefix 6, which is false |

Answer: **false**. Row 9 is the reason: "dog" is a word, but the prefix before it never split.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 140 — Word Break II**: now list every sentence. Run LC 139 first as a feasibility check,
  which is what keeps the worst case survivable. Then search from index 0 with a memo mapping a
  suffix start to all sentences for that suffix. Memoise the lists, not booleans.
- **LC 91 — Decode Ways** (Q5 below): the same prefix skeleton. LC 139 ORs booleans over all cut
  widths, and LC 91 sums counts over cut widths of 1 and 2 only.

---

## Q5. Count the possible original messages · LC 91 — Decode Ways

**The problem (as an interviewer would say it)**
A courier system maps letters to numbers, A to 1 through Z to 26, then writes them with no
separators. You receive a digit string and want to know how many original letter strings could
have produced it. Count the ways to cut the digits into pieces worth 1 through 26. Return that
count.

**Input / Output**
- Input: `digits` (string of characters '0' to '9')
- Output: the number of valid decodings, and 0 when there are none
- Constraints: 1 <= length <= 100, the answer fits in a signed 32-bit int

**Example**
```
Input:  digits = "226"
Output: 3
Why:    "2 2 6" = BBF, "22 6" = VF, and "2 26" = BZ.
```

**How to recognise it (under 2 minutes)**
- "count the ways to cut" -> counting DP, so add instead of taking a max.
- Pieces are worth 1 to 26 -> a piece is one or two digits, never more.
- Each prefix depends on the two prefixes before it -> Fibonacci shape with validity gates.
- No letter maps to 0, so a lone '0' is always invalid.
- Every bug in this problem is a '0' bug. Fix the two gates before typing.

**The idea in plain words**
Ask one question per prefix: how many ways can the first `i` digits be decoded? The empty
prefix has exactly one decoding, the empty message. For a longer prefix, look at the last
piece. It is either one digit or two. If the single digit is valid, add the count from the
prefix one shorter. If the two-digit piece is valid, add the count from the prefix two shorter.

*Key insight:* write the two-digit gate as `10 <= value <= 26`. That single test also rejects a
leading zero, because "05" is worth 5, which is below 10.

**Approach step by step**
1. Return 0 immediately when the first digit is '0'.
2. Set `waysTwoBack = 1` and `waysOneBack = 1`.
3. For each later index, start `waysHere` at 0.
4. Add `waysOneBack` when the single digit is not '0'.
5. Add `waysTwoBack` when the two-digit value sits between 10 and 26.
6. Return 0 as soon as `waysHere` is 0, since the string is then undecodable.
7. Shift the two numbers forward and continue, then return `waysOneBack`.

**Complexity**
- Time: O(n) because each index is handled once.
- Space: O(1) because only two counts are stored.

**Edge cases to say out loud — every '0' trap**

| Input | Answer | Why |
|---|---|---|
| `"0"` | 0 | A leading zero can never start a piece |
| `"06"` | 0 | The single '0' is invalid, and "06" is worth 6, below 10 |
| `"10"` | 1 | Only "10"; the cut "1","0" leaves an invalid '0' |
| `"20"` | 1 | Only "20" |
| `"27"` | 1 | 27 is above 26, so only "2","7" |
| `"30"` | 0 | The '0' is invalid alone and 30 is above 26 |
| `"100"` | 0 | "10"+"0" is invalid, and "1"+"00" is invalid |
| `"101"` | 1 | Only "10","1"; the middle '0' must pair leftwards |
| `"110"` | 1 | Only "1","10"; the '0' takes the '1' with it |
| `"1001"` | 0 | The "00" cannot be decoded on any cut |
| `"226"` | 3 | No zeros, the plain sanity case |
| `"11106"` | 2 | "1,11,0,6" dies; "1,1,10,6" and "11,10,6" live |

Also: a single non-zero digit gives 1. No overflow, since the answer fits in `int` per the
constraints.

**Java solution**
`waysOneBack` and `waysTwoBack` hold two cells of one table. `dp[i]` there means the number of
ways to decode the first `i` digits.

```java
class Solution {
    public int numDecodings(String digits) {
        final int n = digits.length();
        if (n == 0 || digits.charAt(0) == '0') return 0;   // a leading '0' cannot start a piece

        int waysTwoBack = 1;   // dp[i-2]; dp[0] = 1 for the empty prefix
        int waysOneBack = 1;   // dp[i-1]; dp[1] = 1 since digits[0] is not '0'

        for (int index = 1; index < n; ++index) {
            int waysHere = 0;

            if (singleIsValid(digits, index)) waysHere += waysOneBack;   // last piece is one digit
            if (pairIsValid(digits, index))   waysHere += waysTwoBack;   // last piece is two digits

            if (waysHere == 0) return 0;    // this prefix is dead, so the whole string is

            waysTwoBack = waysOneBack;
            waysOneBack = waysHere;
        }
        return waysOneBack;
    }

    private boolean singleIsValid(String digits, int index) {
        return digits.charAt(index) != '0';           // letters are 1..26, none is 0
    }

    private int pairValue(String digits, int index) {
        return (digits.charAt(index - 1) - '0') * 10 + (digits.charAt(index) - '0');
    }

    private boolean pairIsValid(String digits, int index) {
        int value = pairValue(digits, index);
        return value >= 10 && value <= 26;            // the '>= 10' test also rejects "05"
    }
}
```

**State-wise dry run**
Input: `digits = "226"`

| index | digit | single valid? | pair | pair valid? | waysHere | waysTwoBack | waysOneBack | What happened |
|---|---|---|---|---|---|---|---|---|
| - | - | - | - | - | - | 1 | 1 | Empty prefix and first digit both count 1 |
| 1 | '2' | yes, +1 | 22 | yes, +1 | 2 | 1 | 2 | "2 2" and "22" |
| 2 | '6' | yes, +2 | 26 | yes, +1 | 3 | 2 | **3** | Two ways gain a '6', plus "2 26" |

Answer: **3**, matching "2 2 6", "22 6" and "2 26".

Second run, the zero traps in motion. Input: `digits = "11106"`

| index | digit | single valid? | pair | pair valid? | waysHere | waysTwoBack | waysOneBack | What happened |
|---|---|---|---|---|---|---|---|---|
| - | - | - | - | - | - | 1 | 1 | Base values |
| 1 | '1' | yes, +1 | 11 | yes, +1 | 2 | 1 | 2 | "1 1" and "11" |
| 2 | '1' | yes, +2 | 11 | yes, +1 | 3 | 2 | 3 | Three decodings of "111" |
| 3 | '0' | no | 10 | yes, +2 | 2 | 3 | 2 | The '0' must pair with the '1' before it |
| 4 | '6' | yes, +2 | 06 | no, 6 < 10 | 2 | 2 | **2** | "06" is rejected by the same test |

Answer: **2**, matching "1,1,10,6" and "11,10,6". Row 3 shows the count dropping from 3 to 2,
because the '0' removes one of the earlier cuts.

Third run, an undecodable string. Input: `digits = "100"`

| index | digit | single valid? | pair | pair valid? | waysHere | What happened |
|---|---|---|---|---|---|---|
| 1 | '0' | no | 10 | yes, +1 | 1 | Only "10" survives |
| 2 | '0' | no | 00 | no, 0 < 10 | 0 | Both gates fail, so return 0 |

Answer: **0**. The early exit at `waysHere == 0` reports it without finishing the scan.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 639 — Decode Ways II**: the string now contains '*', which stands for any digit 1 to 9.
  The same two gates stay, but each now counts options. A lone '*' gives 9. "1*" gives 9, "2*"
  gives 6, "*d" gives 2 when d is at most 6 and 1 otherwise, and "**" gives 15. Accumulate in
  `long` and take the modulus every step.

---

## 60-second recap

```text
+--------------------------------------------------------------------------+
| LINEAR & SEQUENCE DP - Day 16                                            |
|                                                                          |
| LC 53  Maximum Subarray                                                  |
|   bestEndingHere = max(value, bestEndingHere + value)                    |
|   keep bestAnywhere separately; never clamp at 0 (all-negative case)     |
|                                                                          |
| LC 198 House Robber                                                      |
|   bestHere = max(bestOneBack, bestTwoBack + rent)                        |
|   n = 0 and n = 1 fall out of two zeros, no if-guards needed             |
|                                                                          |
| LC 300 Longest Increasing Subsequence                                    |
|   O(n^2): longestEndingHere[i], answer is the largest cell               |
|   O(n log n): smallestTail[k] = smallest tail at length k+1              |
|   lowerBound = strict, upperBound = non-decreasing                     |
|   the size is the answer, the tails array is NOT a subsequence           |
|                                                                          |
| LC 139 Word Break                                                        |
|   canSplit[i] over prefix LENGTH, canSplit[0] = true                     |
|   guess the last word, cap its length at the longest dictionary word     |
|                                                                          |
| LC 91  Decode Ways                                                       |
|   single piece valid when the digit is not '0'                           |
|   pair valid when 10 <= value <= 26, which also kills "0x"               |
|   waysHere == 0 -> return 0 straight away                                |
|                                                                          |
| ONE RULE: dp[i] is the answer for the prefix ending at i.                |
| Then decide: last cell (198, 139, 91) or largest cell (53, 300).         |
+--------------------------------------------------------------------------+
```
