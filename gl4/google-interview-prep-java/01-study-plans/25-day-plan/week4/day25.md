# Day 25 (Sat Sep 5) — MOCK DAY + Advanced Gaps — 8 problems + drill

This is the last day. Treat it as four real interviews, not a study session.

The eight problems are LC 843, LC 407, LC 315, LC 214, LC 528, LC 421, LC 975 and LC 1044.

| Slot | Time | What | Rules |
|---|---|---|---|
| Mock A1 | 09:00-09:45 | LC 843 Guess the Word | strict timer, no notes, speak the whole time |
| break | 09:45-10:00 | write down what you fumbled | look nothing up |
| Mock A2 | 10:00-10:45 | LC 407 Trapping Rain Water II | same rules as A1 |
| Mock B1 | 11:00-11:45 | LC 315 Count of Smaller Numbers After Self | same rules as A1 |
| Mock B2 | 12:00-12:45 | LC 214 Shortest Palindrome | same rules as A1 |
| Afternoon | 14:00-16:00 | LC 528, LC 421, LC 975, LC 1044 | notes allowed, 30 minutes each |
| Drill | 16:00-16:45 | the 20-problem recognition quiz below | verbal only, 2 minutes each |
| Close | 16:45-17:30 | clear the AGAIN pile in `PROGRESS.md` | re-derive from memory |

One rule for the four mocks. If the approach and its complexity are not stated by minute 12,
stop designing and code what you have. Log the minute you started typing.

---

# Pair A — two timed 45-minute interviews

## Q1. Guess a password from match counts alone · LC 843 — Guess the Word

### 45-min SIM — do this one as a full timed interview

**The problem (as an interviewer would say it)**
A lock holds one secret word, six letters long, drawn from a published list of candidate
words. You may submit a word and the lock replies with how many positions match the secret.
You get ten submissions. Find the secret. The reply is the only feedback you ever get.

**Input / Output**
- Input: `words`, the candidate list, and a `Master` object with a `guess` method
- Output: nothing is returned, and you win by submitting the secret within ten calls
- Constraints: 1 <= words <= 100, every word is exactly 6 letters, at most 10 calls to `guess`

**Example**
```
Input:  words = ["acckzz","ccbazz","eiowzz","abcbzz"], secret = "abcbzz"
Output: solved in 2 guesses
Why:    "acckzz" scores 4, and only "abcbzz" scores 4 against it.
```

**How to recognise it (under 2 minutes)**
- Feedback after every query -> this is elimination search, not enumeration.
- A hard budget of ten queries over a hundred words -> each query must cut the set hard.
- One score per candidate -> a guess splits the remaining words into seven groups.
- Worst case matters, because the judge may be adversarial -> pick by minimax.

**The idea in plain words**
After a guess scores `s`, the secret must be a word that would also score `s` against that
guess. So a guess splits the candidates into seven groups, one per score, and the group you
land in becomes the new candidate set. Choose the guess whose largest group is smallest, so
the worst reply still cuts a lot. Repeat until the score is six.

*Key insight:* the score you receive is chosen for you, so you can only control the split.
Minimising the largest group is exactly minimising the damage of the worst reply.

**Approach step by step**
1. Start with every word as a candidate.
2. For each candidate, count how many candidates fall into each score group against it.
3. Pick the candidate whose largest group over scores zero to five is smallest.
4. Submit it, and return at once when the score is six.
5. Keep only the candidates whose score against the guess equals the reply.
6. Repeat for at most ten rounds, guarding against an empty candidate set.

**Complexity**
- Time: O(m² · 6) per round for m candidates, and at most ten rounds, so it is trivially fast.
- Space: O(m) for the candidate list.

**Edge cases to say out loud**
- Every word is six letters and the secret is in the list, which the solution relies on.
- Duplicate words are harmless, because they land in the same group.
- A score of zero is very informative, and the group filter needs no special case for it.
- An empty candidate set would mean inconsistent replies, so guard before indexing.
- Never exceed ten calls, because that is a constraint and not a target.
- Guessing from inside the candidate set costs nothing and can win outright.

**Java solution**
```java
/**
 * interface Master {
 *     int guess(String word);
 * }
 */
class Solution {
    private static final int WORD_LENGTH = 6;
    private static final int MAX_GUESSES = 10;

    public void findSecretWord(String[] words, Master master) {
        List<String> candidates = new ArrayList<>(Arrays.asList(words));

        for (int round = 0; round < MAX_GUESSES && !candidates.isEmpty(); ++round) {
            final String guess = pickSafestGuess(candidates);
            final int score = master.guess(guess);
            if (score == WORD_LENGTH) return;                 // solved
            candidates = keepOnlyConsistent(candidates, guess, score);
        }
    }

    private static int matchingPositions(String left, String right) {
        int matches = 0;
        for (int i = 0; i < WORD_LENGTH; ++i)
            if (left.charAt(i) == right.charAt(i)) ++matches;
        return matches;
    }

    // Only words that would produce the same score can still be the secret.
    private static List<String> keepOnlyConsistent(List<String> candidates,
                                                   String guess, int score) {
        List<String> survivors = new ArrayList<>(candidates.size());
        for (String word : candidates)
            if (matchingPositions(word, guess) == score) survivors.add(word);
        return survivors;
    }

    // The group we land in becomes the next candidate set, so measure the worst group.
    private static int largestGroupSize(String guess, List<String> candidates) {
        int[] groupSize = new int[WORD_LENGTH + 1];
        for (String word : candidates)
            ++groupSize[matchingPositions(guess, word)];

        int largest = 0;
        for (int score = 0; score < WORD_LENGTH; ++score)     // score 6 means solved
            largest = Math.max(largest, groupSize[score]);
        return largest;
    }

    private static String pickSafestGuess(List<String> candidates) {
        String best = candidates.get(0);
        int bestWorstCase = Integer.MAX_VALUE;

        for (String guess : candidates) {
            final int worstCase = largestGroupSize(guess, candidates);
            if (worstCase < bestWorstCase) {
                bestWorstCase = worstCase;
                best = guess;
            }
        }
        return best;
    }
}
```

**State-wise dry run**
Input: `words = ["acckzz","ccbazz","eiowzz","abcbzz"]`, secret `"abcbzz"`.

First, the minimax choice in round 0. Scores are listed against acckzz, ccbazz, eiowzz,
abcbzz in that order.

| Guess considered | Scores against the four words | Largest group over scores 0 to 5 | What happened |
|---|---|---|---|
| acckzz | 6, 3, 2, 4 | 1 | Every non-solving score is unique, so the worst reply leaves one word |
| ccbazz | 3, 6, 2, 2 | 2 | Two words tie at score 2 |
| eiowzz | 2, 2, 6, 2 | 3 | Three words tie at score 2, which is the worst choice |
| abcbzz | 4, 2, 2, 6 | 2 | Two words tie at score 2 |

Then the rounds themselves.

| Round | Guess submitted | Score from the lock | Candidates after filtering | What happened |
|---|---|---|---|---|
| 0 | acckzz | 4 | [abcbzz] | Only abcbzz scores 4 against acckzz |
| 1 | abcbzz | 6 | - | Exact match, so the function returns |

Answer: **the secret is found in 2 guesses**, inside a budget of 10. Row 0 of the first
table is why: acckzz is chosen because its worst reply still leaves one candidate.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 374 — Guess Number Higher or Lower**: the same feedback loop, but the reply orders the space, so binary search replaces the group split.
- **LC 375 — Guess Number Higher or Lower II**: the minimax idea again, now as an interval DP over the worst-case cost you must pay.

---

## Q2. How much rain a 3-D terrain holds · LC 407 — Trapping Rain Water II

### 45-min SIM — do this one as a full timed interview

**The problem (as an interviewer would say it)**
You have an elevation map of a plot of land, one height per grid cell. Rain falls on the
whole plot. Water runs off the edges of the map, and it flows freely between neighbouring
cells in the four compass directions. Compute the total volume of water the terrain holds
once everything has drained.

**Input / Output**
- Input: `heightMap`, a grid of non-negative heights
- Output: the total trapped volume as an `int`
- Constraints: 1 <= rows, cols <= 200, heights up to 2·10^4

**Example**
```
Input:  heightMap = [[1,4,3,1,3,2],
                     [3,2,1,3,2,4],
                     [2,3,3,2,3,1]]
Output: 4
Why:    the interior cells fill only up to the lowest wall on their escape route.
```

**How to recognise it (under 2 minutes)**
- The 2-D version of LC 42, so first ask whether the 1-D two-pointer generalises.
- It does not, because water escapes diagonally around a wall, so no row is independent.
- "the lowest point on the escape route" -> a bottleneck, not a sum.
- Bottleneck plus a growing frontier -> a min-heap flood from the border.

**The idea in plain words**
Water at an interior cell escapes over the lowest point on some path to the border. Put every
border cell into a min-heap keyed by height. The smallest height in the heap is the lowest
wall of the whole unexplored region. Any neighbour lower than that wall must fill up to the
wall's height, because everything lower has already been handled.

*Key insight:* once a cell is flooded, its water surface becomes the new wall. So push the
neighbour back with height `max(wall, ground)`, and that single expression carries the
algorithm.

**Approach step by step**
1. Return 0 when either dimension is below three, because there is no interior.
2. Push every border cell into a min-heap and mark it settled.
3. Pop the lowest cell, which is the current frontier level.
4. For each unsettled neighbour: mark it settled, then add `max(0, wall - ground)` to the total.
5. Push that neighbour with height `max(wall, ground)`.
6. Repeat until the heap empties.

**Complexity**
- Time: O(rows · cols · log(rows · cols)) because each cell enters the heap once.
- Space: O(rows · cols) for the heap and the settled grid.

**Edge cases to say out loud**
- Any dimension below three -> 0, since every cell is on the border.
- A flat map -> 0.
- A basin open to the border through a low channel -> it holds only up to the channel height.
- That channel case is what breaks the naive row-minimum and column-minimum approach.
- Mark a cell settled when it is pushed, never when it is popped, or water is counted twice.
- Totals stay inside `int` at these limits, and `long` is the answer if the limits grow.

**Java solution**
```java
class Solution {
    private static class Cell {
        final int wallHeight;
        final int row;
        final int col;
        Cell(int wallHeight, int row, int col) {
            this.wallHeight = wallHeight;
            this.row = row;
            this.col = col;
        }
    }

    private static final int[] ROW_STEP = {1, -1, 0, 0};
    private static final int[] COL_STEP = {0, 0, 1, -1};

    public int trapRainWater(int[][] heightMap) {
        final int rows = heightMap.length;
        if (rows < 3) return 0;
        final int cols = heightMap[0].length;
        if (cols < 3) return 0;                    // no interior cell exists

        PriorityQueue<Cell> frontier =
            new PriorityQueue<>((a, b) -> Integer.compare(a.wallHeight, b.wallHeight));   // min-heap
        boolean[][] settled = new boolean[rows][cols];
        seedBorder(heightMap, frontier, settled);

        int trapped = 0;
        while (!frontier.isEmpty()) {
            final Cell lowest = frontier.poll();   // the lowest wall of the frontier

            for (int direction = 0; direction < 4; ++direction) {
                final int nextRow = lowest.row + ROW_STEP[direction];
                final int nextCol = lowest.col + COL_STEP[direction];
                if (!insideGrid(nextRow, nextCol, rows, cols)) continue;
                if (settled[nextRow][nextCol]) continue;

                settled[nextRow][nextCol] = true;  // mark on push, never on pop
                final int groundHeight = heightMap[nextRow][nextCol];
                trapped += Math.max(0, lowest.wallHeight - groundHeight);

                // once flooded, the water surface itself becomes the new wall
                final int newWall = Math.max(lowest.wallHeight, groundHeight);
                frontier.offer(new Cell(newWall, nextRow, nextCol));
            }
        }
        return trapped;
    }

    private static boolean insideGrid(int row, int col, int rows, int cols) {
        return row >= 0 && row < rows && col >= 0 && col < cols;
    }

    // Water escapes at the border, so border cells hold nothing themselves.
    private static void seedBorder(int[][] heightMap, PriorityQueue<Cell> frontier,
                                   boolean[][] settled) {
        final int rows = heightMap.length;
        final int cols = heightMap[0].length;

        for (int row = 0; row < rows; ++row) {
            for (int col = 0; col < cols; ++col) {
                final boolean onBorder = (row == 0 || row == rows - 1 ||
                                          col == 0 || col == cols - 1);
                if (!onBorder) continue;
                frontier.offer(new Cell(heightMap[row][col], row, col));
                settled[row][col] = true;
            }
        }
    }
}
```

**State-wise dry run**
Input: the smallest map that has an interior, `[[5,5,5],[5,1,5],[5,5,5]]`. All eight border
cells hold 5, so ties may pop in any order, and only the pop that first reaches the centre
changes anything.

| Pop | Popped cell (wall, row, col) | Unsettled neighbour | Ground | Water added | Pushed back as | Total | What happened |
|---|---|---|---|---|---|---|---|
| 1 | (5, 0, 1) | (1, 1) | 1 | 5 - 1 = 4 | (5, 1, 1) | 4 | The centre fills to the frontier level 5 |
| 2 | (5, 1, 1) | none | - | 0 | - | 4 | Its water surface is now a wall of 5 |
| 3 to 9 | the other seven border cells | none | - | 0 | - | 4 | Every neighbour is already settled |

Answer: **4**, which matches the hand count of a one-deep hole under a rim of five.

Second dry run, the example map. Its interior is row 1, columns 1 to 4.

| Interior cell | Ground | Frontier level when first reached | Water trapped | What happened |
|---|---|---|---|---|
| (1, 1) | 2 | 3 | 1 | Reached from (1, 0), whose wall is 3 |
| (1, 2) | 1 | 3 | 2 | Reached from (0, 2), whose wall is 3 |
| (1, 3) | 3 | 1 | 0 | Reached early from (0, 3), and the ground sits above that level |
| (1, 4) | 2 | 3 | 1 | Reached from (0, 4), whose wall is 3 |

Answer: **4**. Row three is the important one: it was reached while the frontier was still at
level 1, so it traps nothing at all.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 778 — Swim in Rising Water**: the same min-heap on a bottleneck, but you want the smallest worst step on a path instead of a volume.
- **LC 1631 — Path With Minimum Effort**: the same shape again, with the bottleneck being the largest height difference along the path.

---

# Pair B — two timed 45-minute interviews

## Q3. How many later readings undercut each one · LC 315 — Count of Smaller Numbers After Self

### 45-min SIM — do this one as a full timed interview

**The problem (as an interviewer would say it)**
A sensor writes one reading per minute, in order. For each reading, count how many of the
later readings are strictly lower than it. Return one count per reading, in the original
order. The log can hold a hundred thousand readings, so a double loop is too slow.

**Input / Output**
- Input: `numbers`, the readings in order
- Output: a list of the same length, holding one count per position
- Constraints: 1 <= n <= 10^5, values from -10^4 to 10^4

**Example**
```
Input:  numbers = [5,2,6,1]
Output: [2,1,1,0]
Why:    2 and 1 come after 5, only 1 comes after 2, only 1 comes after 6.
```

**How to recognise it (under 2 minutes)**
- "count pairs where the later one is smaller" -> this is counting inversions.
- Three machines solve inversions: merge sort with a counter, a Fenwick tree, or an order-statistic tree.
- The answer is per original index -> sort indices, not values, so counts stay attributable.
- A Fenwick tree needs coordinate compression first, and merge sort needs none.

**The idea in plain words**
Merge sort the indices. During a merge, the left half holds earlier positions and the right
half holds later ones. A value taken from the right half is smaller than everything still
waiting on the left. It also comes later in the original order. So keep a running count
of right-half values already placed, and credit it to each left-half index as you place it.

*Key insight:* take from the right only when the right value is strictly smaller. Equal
values then come from the left first, so equals are never counted as smaller.

**Approach step by step**
1. Build an index array and sort it recursively by the values it points at.
2. During each merge, keep `takenFromRight` at zero.
3. When the right value is strictly smaller, place it and increment `takenFromRight`.
4. Otherwise place the left index and add `takenFromRight` to its count.
5. When the right half runs out, the left drain must still add `takenFromRight`.
6. Copy the merged indices back and return the counts.

**Complexity**
- Time: O(n log n) because it is one merge sort with constant extra work per element.
- Space: O(n) for the index array and the merge buffer.

**Edge cases to say out loud**
- One element -> `[0]`.
- All values equal -> all zeros, which is the test for the strict comparison.
- Strictly descending -> `[n-1, n-2, ..., 0]`, and strictly ascending -> all zeros.
- Negative values are fine here, and a Fenwick version would need compression first.
- The left drain loop is easy to forget, and skipping it silently loses counts.
- In a Fenwick version, query the rank minus one, or you count equal values too.

**Java solution**
```java
class Solution {
    public List<Integer> countSmaller(int[] numbers) {
        final int n = numbers.length;
        int[] smallerAfter = new int[n];
        List<Integer> answer = new ArrayList<>(n);
        if (n == 0) return answer;

        int[] order = new int[n];
        for (int i = 0; i < n; ++i) order[i] = i;   // sort indices, keep attribution
        int[] buffer = new int[n];

        sortAndCount(numbers, order, buffer, smallerAfter, 0, n - 1);
        for (int count : smallerAfter) answer.add(count);
        return answer;
    }

    private void sortAndCount(int[] numbers, int[] order, int[] buffer, int[] smallerAfter,
                              int low, int high) {
        if (low >= high) return;

        final int middle = low + (high - low) / 2;
        sortAndCount(numbers, order, buffer, smallerAfter, low, middle);
        sortAndCount(numbers, order, buffer, smallerAfter, middle + 1, high);

        int leftCursor = low, rightCursor = middle + 1, writeCursor = low;
        int takenFromRight = 0;    // right-half values already placed: smaller and later

        while (leftCursor <= middle && rightCursor <= high) {
            // strictly smaller, so equal values are taken from the left first
            final boolean rightIsSmaller =
                numbers[order[rightCursor]] < numbers[order[leftCursor]];

            if (rightIsSmaller) {
                ++takenFromRight;
                buffer[writeCursor++] = order[rightCursor++];
            } else {
                smallerAfter[order[leftCursor]] += takenFromRight;
                buffer[writeCursor++] = order[leftCursor++];
            }
        }

        while (leftCursor <= middle) {                 // the drain must credit as well
            smallerAfter[order[leftCursor]] += takenFromRight;
            buffer[writeCursor++] = order[leftCursor++];
        }
        while (rightCursor <= high) buffer[writeCursor++] = order[rightCursor++];

        for (int i = low; i <= high; ++i) order[i] = buffer[i];
    }
}
```

**State-wise dry run**
Input: `numbers = [5,2,6,1]`. Values are shown, and the credited index is named in the last
column.

| Merge | Step | Left value | Right value | Action | takenFromRight | smallerAfter | What happened |
|---|---|---|---|---|---|---|---|
| [5] + [2] | 1 | 5 | 2 | take right | 1 | [0,0,0,0] | 2 is smaller than 5 and comes later |
| [5] + [2] | 2 | 5 | - | drain left | 1 | [1,0,0,0] | Index 0 credited with the one right value |
| [6] + [1] | 1 | 6 | 1 | take right | 1 | [1,0,0,0] | 1 is smaller than 6 and comes later |
| [6] + [1] | 2 | 6 | - | drain left | 1 | [1,0,1,0] | Index 2 credited |
| [2,5] + [1,6] | 1 | 2 | 1 | take right | 1 | [1,0,1,0] | 1 undercuts everything left in the left half |
| [2,5] + [1,6] | 2 | 2 | 6 | take left | 1 | [1,1,1,0] | Index 1 credited with 1 |
| [2,5] + [1,6] | 3 | 5 | 6 | take left | 1 | [2,1,1,0] | Index 0 credited again, reaching 2 |
| [2,5] + [1,6] | 4 | - | 6 | drain right | 1 | [2,1,1,0] | The right drain never credits anybody |

Answer: **[2,1,1,0]**. Rows 6 and 7 are where the top-level merge pays the earlier indices.
That is why the counts hang off indices and not off values.

Equal-values check: `[2,2,2]` never satisfies the strict comparison, so `takenFromRight`
stays zero and the answer is `[0,0,0]`.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 493 — Reverse Pairs**: the same merge counter, with the condition changed to left greater than twice the right.
- **LC 327 — Count of Range Sum**: merge sort over prefix sums, counting with a two-pointer window instead of a single counter.
- **LC 307 — Range Sum Query - Mutable**: the Fenwick tree itself. Walk this problem right to left, query the rank minus one, then update the rank.

---

## Q4. Cheapest prefix that makes a palindrome · LC 214 — Shortest Palindrome

### 45-min SIM — do this one as a full timed interview

**The problem (as an interviewer would say it)**
You are given a string. You may only add characters at the front. Add as few as possible so
the whole string reads the same forwards and backwards. Return the shortest result. The input
can be fifty thousand characters, so quadratic checking is too slow.

**Input / Output**
- Input: `text`, a string of lowercase letters
- Output: the shortest palindrome that has `text` as a suffix
- Constraints: 0 <= length <= 5·10^4

**Example**
```
Input:  text = "aacecaaa"
Output: "aaacecaaa"
Why:    the longest palindromic prefix is "aacecaa", so only the final "a" must be mirrored.
```

**How to recognise it (under 2 minutes)**
- Additions only at the front -> find the longest palindromic prefix and mirror the rest.
- "prefix that equals its own reverse" -> a prefix of the text that is a suffix of the reverse.
- "longest prefix that is also a suffix" -> that is the KMP prefix function, exactly.
- Two strings joined for one prefix function -> a separator character is needed.

**The idea in plain words**
If the longest palindromic prefix has length L, the answer is the reverse of the rest, then
the whole text. A prefix is a palindrome when it equals its reverse, which is the suffix of
the reversed text of the same length. So the answer's L is the longest prefix of the text
that is also a suffix of the reversed text. That value is one prefix-function computation.

*Key insight:* the separator between the text and its reverse is mandatory. Without it, a
match runs across the join and reports a length longer than the text, and the substring call
then fails.

**Approach step by step**
1. Build `reversed` from the text.
2. Build `joined = text + '#' + reversed`.
3. Compute the prefix function over `joined`.
4. Take its last value as the palindromic prefix length.
5. Return `reversed.substring(0, text.length() - length) + text`.

**Complexity**
- Time: O(n) because the prefix function is linear in the joined string.
- Space: O(n) for the joined string and its prefix table.

**Edge cases to say out loud**
- Empty input -> `""`, and the loop starting at index one keeps that safe.
- Already a palindrome -> returned unchanged, because L equals the length.
- One character -> itself.
- All identical letters -> unchanged, and this is the case that proves the separator is needed.
- No palindromic prefix past one letter, as in `"abcd"` -> `"dcbabcd"`.
- The separator must not occur in the input, so `'#'` is safe for lowercase letters.

**Java solution**
```java
class Solution {
    public String shortestPalindrome(String text) {
        final String reversed = new StringBuilder(text).reverse().toString();

        // The '#' stops a match from running across the join, which would report
        // a length longer than the input itself.
        final String joined = text + '#' + reversed;
        final int[] borderLength = prefixFunction(joined);

        final int palindromicPrefix = borderLength[borderLength.length - 1];
        final int missingCount = text.length() - palindromicPrefix;
        return reversed.substring(0, missingCount) + text;
    }

    // borderLength[i] = length of the longest proper prefix of text[0..i]
    // that is also a suffix of text[0..i].
    private static int[] prefixFunction(String text) {
        final int n = text.length();
        int[] borderLength = new int[n];

        for (int i = 1; i < n; ++i) {
            int length = borderLength[i - 1];
            while (length > 0 && text.charAt(i) != text.charAt(length))
                length = borderLength[length - 1];       // fall back to a shorter border
            if (text.charAt(i) == text.charAt(length)) ++length;
            borderLength[i] = length;
        }
        return borderLength;
    }
}
```

**State-wise dry run**
Input: `text = "aa"`, so `reversed = "aa"` and `joined = "aa#aa"`.

| i | joined[i] | length before | Comparison | borderLength[i] | What happened |
|---|---|---|---|---|---|
| 0 | `a` | - | - | 0 | The first character has no proper border |
| 1 | `a` | 0 | matches joined[0] | 1 | The prefix `"a"` is also a suffix |
| 2 | `#` | 1 | fails at joined[1], falls back to 0, fails at joined[0] | 0 | The separator kills the match |
| 3 | `a` | 0 | matches joined[0] | 1 | The match restarts inside the reversed half |
| 4 | `a` | 1 | matches joined[1] | 2 | Two characters of the prefix match |

The last value is 2, which equals the text length, so nothing must be added.

Answer: **"aa"**. Without the separator the joined string would be `"aaaa"`. Its last value
would be 3, and the substring call would then ask for a negative count.

Second dry run, three inputs and their final values only.

| Input | joined | Last prefix-function value | Longest palindromic prefix | Answer |
|---|---|---|---|---|
| `"aa"` | `"aa#aa"` | 2 | `"aa"` | **"aa"** |
| `"aacecaaa"` | `"aacecaaa#aaacecaa"` | 7 | `"aacecaa"` | **"aaacecaaa"** |
| `"abcd"` | `"abcd#dcba"` | 1 | `"a"` | **"dcbabcd"** |

Answer: each row mirrors only the tail that the palindromic prefix does not cover.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 28 — Find the Index of the First Occurrence in a String**: the same prefix function, used to search a pattern instead of measuring a prefix.
- **LC 459 — Repeated Substring Pattern**: the answer is `n % (n - lastValue) == 0`, on the plain string with no separator.
- **LC 1392 — Longest Happy Prefix**: literally the last prefix-function value of the string itself.

---

# Afternoon — gap fillers, 30 minutes each, notes allowed

## Q5. Serve an ad in proportion to its budget · LC 528 — Random Pick with Weight

**The problem (as an interviewer would say it)**
An ad server holds a list of campaigns, each with a budget weight. Every impression must pick
one campaign at random, with a chance proportional to its weight. A campaign with weight
three should be chosen three times as often as one with weight one. Weights are fixed after
setup.

**Input / Output**
- Input: `weights`, one positive weight per index
- Output: `pickIndex` returns an index, chosen in proportion to its weight
- Constraints: 1 <= weights <= 10^4, each weight up to 10^5, up to 10^4 picks

**Example**
```
Input:  weights = [1,3], then many calls to pickIndex()
Output: index 0 about a quarter of the time, index 1 about three quarters
Why:    the total weight is 4, and index 1 owns three of those four units.
```

**How to recognise it (under 2 minutes)**
- "chance proportional to weight" -> lay the weights end to end on a number line.
- "pick from a fixed distribution" -> the running totals never change, so precompute them.
- Finding which segment a point falls in -> binary search over the running totals.
- The segment boundaries must be half-open, or one index steals another's share.

**The idea in plain words**
Add up the weights into running totals. Index `i` then owns the integers from the previous
total, exclusive, up to its own total, inclusive, which is exactly `weights[i]` integers.
Throw a uniform dart into the range one to the grand total, and binary search for the first
running total that reaches the dart.

**Approach step by step**
1. In the constructor, build `cumulativeWeight` where slot `i` is the sum up to `i`.
2. Accumulate in `long`, because the grand total can leave `int` range.
3. On a pick, draw a uniform integer in `[1, total]`.
4. Return the index of the first running total that is at least the dart.
5. Seed the generator once in the constructor, not per call.

**Complexity**
- Time: O(n) to build, then O(log n) per pick.
- Space: O(n) for the running totals.

**Edge cases to say out loud**
- One weight -> always index 0.
- A zero weight -> owns an empty range, so `lowerBound` skips it. The constraints exclude it.
- The grand total can exceed `int`, so keep the running totals in `long`.
- Use `[1, total]` with `lowerBound`, or `[0, total - 1]` with `upperBound`, and never mix them.
- Reseeding per call is slow and can correlate, so seed once.

**Java solution**
```java
class Solution {
    private final long[] cumulativeWeight;
    private final Random generator = new Random();

    public Solution(int[] weights) {
        long running = 0;
        cumulativeWeight = new long[weights.length];
        for (int i = 0; i < weights.length; ++i) {
            running += weights[i];                 // long, the total can be large
            cumulativeWeight[i] = running;
        }
    }

    public int pickIndex() {
        final long total = cumulativeWeight[cumulativeWeight.length - 1];
        final long landed = generator.nextLong(1, total + 1);   // dart in [1, total]

        // index i owns the integers after cumulative[i - 1] up to cumulative[i]
        return lowerBound(landed);
    }

    // First index whose cumulative weight is >= target.
    private int lowerBound(long target) {
        int lo = 0, hi = cumulativeWeight.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (cumulativeWeight[mid] < target) lo = mid + 1;
            else                                hi = mid;
        }
        return lo;
    }
}
```

**State-wise dry run**
Input: `weights = [1,3]`, so `cumulativeWeight = [1,4]` and the total is 4.

| Dart value | First running total at least the dart | Returned index | What happened |
|---|---|---|---|
| 1 | 1, at index 0 | **0** | Index 0 owns the single integer 1 |
| 2 | 4, at index 1 | **1** | Index 1 owns 2, 3 and 4 |
| 3 | 4, at index 1 | **1** | Same segment |
| 4 | 4, at index 1 | **1** | The last integer of the segment |

Answer: **index 0 with probability 1/4 and index 1 with probability 3/4**, which is exactly
the weight ratio.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 497 — Random Point in Non-overlapping Rectangles**: the weight is a rectangle's area, and then you pick a uniform point inside the chosen rectangle.
- **LC 710 — Random Pick with Blacklist**: the same segment idea, with blocked indices remapped into the tail of the range.
- **LC 398 — Random Pick Index**: the streaming version, answered with reservoir sampling when the weights do not fit in memory.

---

## Q6. Most dissimilar pair of device ids · LC 421 — Maximum XOR of Two Numbers in an Array

**The problem (as an interviewer would say it)**
Every device on a network has a numeric id. A diagnostic tool measures how dissimilar two
ids are by their bitwise exclusive or. Find the largest such value over all pairs of devices.
There can be two hundred thousand devices, so comparing every pair is too slow.

**Input / Output**
- Input: `numbers`, a list of non-negative integers
- Output: the maximum exclusive or over all pairs
- Constraints: 1 <= n <= 2·10^5, values from 0 to 2^31 - 1

**Example**
```
Input:  numbers = [3,10,5,25,2,8]
Output: 28
Why:    5 xor 25 is 28, and no other pair reaches it.
```

**How to recognise it (under 2 minutes)**
- "maximise an exclusive or" -> decide the answer bit by bit from the top.
- Setting a higher bit always beats any set of lower bits, so greedy from the top is safe.
- "does some pair produce this bit pattern" -> a hash set of the masked prefixes answers it.
- Exclusive or is its own inverse, so one lookup per prefix suffices.

**The idea in plain words**
Build the answer from the highest bit down. Keep a mask of the bits considered so far and the
best value reachable using only those bits. At each bit, hypothesise that the bit can also be
set. Collect every value masked to the bits considered so far. The hypothesis holds when two
of those prefixes exclusive-or to the hypothesis, and you test that with one set lookup per
prefix.

**Approach step by step**
1. Start with `bestXor = 0` and `prefixMask = 0`.
2. For each bit from the highest down, add that bit to the mask.
3. Form the candidate by setting that bit on top of `bestXor`.
4. Build the set of all values masked by `prefixMask`.
5. If some prefix has `prefix xor candidate` in the set, accept the candidate.
6. Return `bestXor` after the last bit.

**Complexity**
- Time: O(31 n) because each bit does one pass to build the set and one to probe it.
- Space: O(n) for the prefix set.

**Edge cases to say out loud**
- One element -> 0, because no pair exists, and the set has no partner for any candidate.
- All values identical -> 0.
- A zero in the list is fine, since exclusive or with zero is the value itself.
- Values are non-negative here, so bit 30 is the highest that matters.
- With negative inputs you would handle the sign bit and reason in two's complement.
- Reserve the set's capacity, or rehashing dominates the runtime.

**Java solution**
```java
class Solution {
    private static final int HIGHEST_BIT = 30;    // inputs are non-negative

    public int findMaximumXOR(int[] numbers) {
        int bestXor = 0;
        int prefixMask = 0;

        for (int bit = HIGHEST_BIT; bit >= 0; --bit) {
            prefixMask |= (1 << bit);                      // consider one more high bit
            final int candidate = bestXor | (1 << bit);    // can this bit be set as well?
            if (somePairReaches(numbers, prefixMask, candidate)) bestXor = candidate;
        }
        return bestXor;
    }

    // Two prefixes give p xor q == candidate exactly when q == p xor candidate,
    // because exclusive or is its own inverse.
    private static boolean somePairReaches(int[] numbers, int prefixMask, int candidate) {
        Set<Integer> prefixes = new HashSet<>();
        for (int value : numbers) prefixes.add(value & prefixMask);

        for (int prefix : prefixes)
            if (prefixes.contains(prefix ^ candidate)) return true;
        return false;
    }
}
```

**State-wise dry run**
Input: `numbers = [3,10,5,25,2,8]`. Every value is below 32, so bits 30 down to 5 produce
empty candidates and change nothing. The table starts at bit 4.

| bit | prefixMask | Masked prefixes | candidate | Pair found? | bestXor | What happened |
|---|---|---|---|---|---|---|
| 4 | 16 | {0, 16} | 16 | yes, 0 xor 16 is 16 | 16 | Only 25 has bit 4 set |
| 3 | 24 | {0, 8, 24} | 24 | yes, 0 xor 24 is 24 | 24 | The prefix 24 pairs with 0 |
| 2 | 28 | {0, 4, 8, 24} | 28 | yes, 4 xor 28 is 24 | 28 | The prefix of 5 pairs with the prefix of 25 |
| 1 | 30 | {2, 4, 8, 10, 24} | 30 | no | 28 | No two prefixes reach 30 |
| 0 | 31 | {2, 3, 5, 8, 10, 25} | 29 | no | 28 | No two values reach 29 |

Answer: **28**, from `5 xor 25`, since `00101 xor 11001` is `11100`.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 208 — Implement Trie (Prefix Tree)**: the bitwise trie alternative starts here. Insert every number's bits, then walk each number preferring the opposite child.
- **LC 1707 — Maximum XOR With an Element From Array**: the trie version becomes necessary, because queries carry a cap and must be answered offline in sorted order.

---

## Q7. Which starting steps escape the array · LC 975 — Odd Even Jump

**The problem (as an interviewer would say it)**
You stand on some index of an array and jump forward. Odd-numbered jumps must land on the
smallest value that is at least the current value. Even-numbered jumps must land on the
largest value that is at most the current value. Ties go to the nearest such index. Count
the starting indices from which you can reach the last index.

**Input / Output**
- Input: `values`, the array
- Output: the number of good starting indices
- Constraints: 1 <= n <= 2·10^4, values from 0 to 10^5

**Example**
```
Input:  values = [10,13,12,14,15]
Output: 2
Why:    index 3 jumps to 15 and index 4 is already the end, and no earlier index works.
```

**How to recognise it (under 2 minutes)**
- "smallest value at least this one, to the right" -> a predecessor and successor search by value.
- "the nearest such index on a tie" -> an ordered map built right to left handles it for free.
- Whether an index is good depends only on its jump target -> DP from the right.
- Two parities of jump -> two boolean arrays, and each one refers to the other.

**The idea in plain words**
Sweep right to left, keeping an ordered map from value to index over the suffix already seen.
Because you insert while moving left, each value's stored index is the nearest one to the
right. For each index, find its odd target and its even target. An index is good on an odd
jump when its odd target is good on an even jump, and the mirror holds too.

*Key insight:* a journey always begins with jump number one, which is odd. So the answer
counts only the odd flags.

**Approach step by step**
1. Set both flags true at the last index, and start the count at one.
2. Insert the last value into the map.
3. Sweep from the second-to-last index down to zero.
4. Odd target: the smallest key at least this value, via `ceilingEntry`.
5. Even target: the largest key at most this value, via `floorEntry`.
6. Set the odd flag from the target's even flag, and the even flag from the target's odd flag.
7. Count the index when its odd flag is true, then insert its value, overwriting any older index.

**Complexity**
- Time: O(n log n) because each index does two ordered-map lookups and one insert.
- Space: O(n) for the map and the two flag arrays.

**Edge cases to say out loud**
- One element -> 1, because the last index is good by definition.
- All values equal -> every index can jump both ways, so the answer is n.
- Strictly increasing -> 2, since the even jump has no target anywhere.
- No target on one side -> that jump is impossible, so leave the flag false.
- Duplicate values -> the map overwrite keeps the nearest index automatically.
- Two monotonic stacks would need explicit tie handling, which the map avoids.

**Java solution**
```java
class Solution {
    private static final int NO_TARGET = -1;

    public int oddEvenJumps(int[] values) {
        final int n = values.length;
        boolean[] goodOnOddJump = new boolean[n], goodOnEvenJump = new boolean[n];
        goodOnOddJump[n - 1] = goodOnEvenJump[n - 1] = true;   // the end reaches itself

        TreeMap<Integer, Integer> nearestIndexByValue = new TreeMap<>();   // value -> nearest index to the right
        nearestIndexByValue.put(values[n - 1], n - 1);

        int goodStarts = 1;                        // the last index always counts
        for (int i = n - 2; i >= 0; --i) {
            final int oddTarget  = smallestAtLeast(nearestIndexByValue, values[i]);
            final int evenTarget = largestAtMost(nearestIndexByValue, values[i]);

            // the jump after an odd one is even, and the other way round
            if (oddTarget  != NO_TARGET) goodOnOddJump[i]  = goodOnEvenJump[oddTarget];
            if (evenTarget != NO_TARGET) goodOnEvenJump[i] = goodOnOddJump[evenTarget];

            if (goodOnOddJump[i]) ++goodStarts;    // a journey starts with jump one
            nearestIndexByValue.put(values[i], i); // overwrite keeps the nearest index
        }
        return goodStarts;
    }

    private static int smallestAtLeast(TreeMap<Integer, Integer> byValue, int value) {
        Map.Entry<Integer, Integer> found = byValue.ceilingEntry(value);
        return found == null ? NO_TARGET : found.getValue();
    }

    private static int largestAtMost(TreeMap<Integer, Integer> byValue, int value) {
        Map.Entry<Integer, Integer> found = byValue.floorEntry(value);
        return found == null ? NO_TARGET : found.getValue();
    }
}
```

**State-wise dry run**
Input: `values = [10,13,12,14,15]`

| i | values[i] | Odd target | Even target | goodOnOddJump[i] | goodOnEvenJump[i] | goodStarts | Map after (value:index) | What happened |
|---|---|---|---|---|---|---|---|---|
| 4 | 15 | - | - | 1 | 1 | 1 | 15:4 | The last index is good by definition |
| 3 | 14 | 15 at 3+1 | none | 1 | 0 | 2 | 14:3, 15:4 | The odd jump lands on the end |
| 2 | 12 | 14 at 3 | none | 0 | 0 | 2 | 12:2, 14:3, 15:4 | It needs the even flag of index 3, which is false |
| 1 | 13 | 14 at 3 | 12 at 2 | 0 | 0 | 2 | 12:2, 13:1, 14:3, 15:4 | Both continuations dead-end |
| 0 | 10 | 12 at 2 | none | 0 | 0 | 2 | 10:0 plus the rest | Nothing to the right is smaller |

Answer: **2**, namely indices 3 and 4. Row `i = 2` is the wiring check: the odd flag reads
the target's **even** flag, not its odd flag.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 496 — Next Greater Element I**: the same next-greater question, but by position, so a monotonic stack replaces the ordered map.
- **LC 739 — Daily Temperatures**: the plain monotonic stack. Use a stack for next-greater by position, and an ordered map for next-greater by value with a nearest-index tie-break.

---

## Q8. Longest repeated block in a log line · LC 1044 — Longest Duplicate Substring

**The problem (as an interviewer would say it)**
A deduplication tool scans one long string for the longest block of characters that occurs at
least twice. Occurrences may overlap. The string can be thirty thousand characters, so
comparing every pair of blocks is far too slow. Return one such longest block, or an empty
string when nothing repeats.

**Input / Output**
- Input: `text`, a string of lowercase letters
- Output: the longest substring that appears at least twice, or `""`
- Constraints: 2 <= length <= 3·10^4

**Example**
```
Input:  text = "banana"
Output: "ana"
Why:    "ana" appears at index 1 and index 3, and no four-character block repeats.
```

**How to recognise it (under 2 minutes)**
- "longest block that repeats" -> guess a length, then test it.
- The test is monotone: if a length repeats, so does every shorter length.
- Monotone test -> binary search on the answer's length.
- Testing one length over every window -> a rolling hash, with a real compare on a hit.

**The idea in plain words**
Binary search on the block length. For a fixed length, hash every window of that length with
a rolling hash and store the starts by hash. When a hash repeats, compare the actual
characters before believing it. A found duplicate means longer might work too, and no
duplicate means shorter.

*Key insight:* the character compare on a hash hit is what turns a probabilistic method into
a correct one. A random base makes the input harder to craft against as well.

**Approach step by step**
1. Binary search the length between one and the text length minus one.
2. For each candidate length, hash the first window, then roll across the string.
3. Rolling means: subtract the leaving character times the top power, then shift and add the new one.
4. Keep a map from hash to the list of starts already seen.
5. On a hash hit, compare characters, and return that start if they truly match.
6. Record the best start and length, then narrow the search range.

**Complexity**
- Time: O(n log n) expected, because each of the log n lengths does one linear pass.
- Space: O(n) for the map of hashes to starts.

**Edge cases to say out loud**
- No duplicate at all -> `""`.
- The whole string minus one character repeating -> the search's upper bound must be n minus one.
- Overlapping occurrences count here, and some variants forbid them.
- Hash collisions are rare but real, so the character compare is not optional.
- A random base is the second defence against crafted anti-hash inputs.
- Keep the arithmetic in `long` with a modulus near 10^9, so products stay below 2^63 and cannot overflow.
- Suffix automaton or suffix array with LCP is the deterministic alternative worth naming.

**Java solution**
```java
class Solution {
    // long arithmetic: BASE * modulus stays far below 2^63, so products cannot overflow.
    private static final long BASE = 256;
    private static final long MODULUS = 1000000007L;

    public String longestDupSubstring(String text) {
        int low = 1, high = text.length() - 1;
        int bestStart = -1, bestLength = 0;

        // monotone test: if a duplicate of this length exists, a shorter one does too
        while (low <= high) {
            final int middle = low + (high - low) / 2;
            final int start = findDuplicateOfLength(text, middle);
            if (start >= 0) {
                bestStart = start;
                bestLength = middle;
                low = middle + 1;                 // try longer
            } else {
                high = middle - 1;                // try shorter
            }
        }

        return bestLength == 0 ? "" : text.substring(bestStart, bestStart + bestLength);
    }

    // Returns the start of some duplicated substring of this length, or -1.
    private static int findDuplicateOfLength(String text, int length) {
        long rollingHash = 0;
        for (int i = 0; i < length; ++i)
            rollingHash = (rollingHash * BASE + text.charAt(i)) % MODULUS;

        long topPower = 1;                             // BASE to the power length - 1
        for (int i = 0; i < length - 1; ++i) topPower = topPower * BASE % MODULUS;

        Map<Long, List<Integer>> startsByHash = new HashMap<>();
        startsByHash.computeIfAbsent(rollingHash, h -> new ArrayList<>()).add(0);

        for (int end = length; end < text.length(); ++end) {
            rollingHash = rollAhead(text, rollingHash, topPower, end, length);
            final int start = end - length + 1;

            List<Integer> found = startsByHash.get(rollingHash);
            if (found != null) {
                for (int earlierStart : found)
                    // a hash hit is only a candidate, so compare the real characters
                    if (text.regionMatches(earlierStart, text, start, length))
                        return start;
            }
            startsByHash.computeIfAbsent(rollingHash, h -> new ArrayList<>()).add(start);
        }
        return -1;
    }

    private static long rollAhead(String text, long hash, long topPower, int end, int length) {
        final long leaving = (long) text.charAt(end - length) * topPower % MODULUS;
        hash = (hash + MODULUS - leaving) % MODULUS;         // drop the outgoing character
        return (hash * BASE + text.charAt(end)) % MODULUS;
    }
}
```

**State-wise dry run**
Input: `text = "banana"`, so the search range is one to five.

| Step | low | high | middle | Windows of that length | Duplicate found | bestLength / bestStart | What happened |
|---|---|---|---|---|---|---|---|
| 1 | 1 | 5 | 3 | ban, ana, nan, ana | yes, `"ana"` at 1 and 3 | 3 / 3 | A duplicate exists, so try longer |
| 2 | 4 | 5 | 4 | bana, anan, nana | no | 3 / 3 | Too long, so try shorter |
| 3 | 4 | 3 | - | - | - | 3 / 3 | The range is empty, so stop |

Answer: **"ana"**. Either occurrence is acceptable, because only the substring is compared.

Second dry run: `text = "abcd"`

| Step | low | high | middle | Windows of that length | Duplicate found | bestLength | What happened |
|---|---|---|---|---|---|---|---|
| 1 | 1 | 3 | 2 | ab, bc, cd | no | 0 | Shrink the range |
| 2 | 1 | 1 | 1 | a, b, c, d | no | 0 | Shrink again |
| 3 | 1 | 0 | - | - | - | 0 | The range is empty, so stop |

Answer: **""**, because nothing repeats at any length.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1062 — Longest Repeating Substring**: the same search, returning only the length.
- **LC 187 — Repeated DNA Sequences**: the length is fixed at ten, so there is no binary search, just one rolling hash or a bit encoding.
- **LC 718 — Maximum Length of Repeated Subarray**: the two-input version, solved exactly by O(mn) DP instead of hashing.

---

# 20-problem rapid recognition drill

Rules: two minutes each, spoken only, no coding and no notes. For each one say the pattern
family, the time and space complexity, and the single most likely edge case to break it.
Set a 40-minute timer. Score each as FAST if all three came in under a minute, OK if all
three came in under two minutes, and AGAIN otherwise. Every AGAIN goes into the 16:45 block.

Do not scroll to the answer key until all 20 are answered.

1. You may add one to any element, up to k times in total. Maximise how many elements end up equal. — **LC 1838**
2. Count the subarrays of a zero-one array whose sum is exactly a given goal. — **LC 930**
3. Count the subarrays whose sum divides evenly by k. — **LC 974**
4. Pick three numbers whose sum is closest to a target, and return that sum. — **LC 16**
5. Delete duplicate letters so each letter appears once and the result is alphabetically smallest. — **LC 316**
6. Search a rotated sorted array that may contain repeated values. — **LC 81**
7. Each bus takes a fixed time per trip. Find the earliest time a fleet finishes a required number of trips. — **LC 2187**
8. Swap every two adjacent nodes of a linked list. — **LC 24**
9. Print a binary tree level by level, alternating direction on each level. — **LC 103**
10. Each root-to-leaf path spells a number. Sum all of those numbers. — **LC 129**
11. Fill every empty room in a grid with its distance to the nearest gate. — **LC 286**
12. Count the connected groups in a symmetric city adjacency matrix. — **LC 547**
13. Change one gene letter at a time, staying inside a bank of valid genes. Find the fewest changes. — **LC 433**
14. Return the k most frequent values in an array. — **LC 347**
15. Insert one interval into a sorted list of disjoint intervals, merging whatever overlaps. — **LC 57**
16. Find the largest sum of a contiguous block in a circular array. — **LC 918**
17. Put a plus or a minus before each number so the total hits a target. Count the ways. — **LC 494**
18. Find the longest contiguous block that appears in both arrays in the same order. — **LC 718**
19. Two players take a number from either end. Decide whether the first player can avoid losing. — **LC 486**
20. Rebuild a queue from each person's height and how many taller people stand ahead of them. — **LC 406**

---

## 60-second recap

| Problem | The one thing to remember |
|---|---|
| **LC 843 — Guess the Word** | Elimination plus minimax. A guess splits the candidates into seven score groups, so pick the guess whose largest group is smallest. Then keep only the words matching the reply. Budget is ten calls. |
| **LC 407 — Trapping Rain Water II** | Min-heap flood from the border. The frontier minimum sets the water level, so add `max(0, wall - ground)` and push back `max(wall, ground)`. Mark settled on push. The 1-D two-pointer fails because water escapes diagonally. |
| **LC 315 — Count of Smaller Numbers After Self** | Inversion counting by merge sort over indices. Taking from the right increments the counter, taking from the left spends it. Use a strict comparison, and remember the left drain must also credit. |
| **LC 214 — Shortest Palindrome** | Find the longest palindromic prefix, then mirror the rest in front. That length is the last prefix-function value of `text + '#' + reverse(text)`, and the separator is mandatory. |
| **LC 528 — Random Pick with Weight** | Running totals plus a dart in `[1, total]`, found with `lowerBound`. Accumulate in `long`, and pick one boundary convention. |
| **LC 421 — Maximum XOR of Two Numbers** | Greedy from the top bit. A candidate is reachable when some masked prefix has `prefix xor candidate` in the same set, because exclusive or is self-inverse. |
| **LC 975 — Odd Even Jump** | Ordered map over the suffix, where overwriting keeps the nearest index, plus DP from the right. The odd flag reads the target's even flag. |
| **LC 1044 — Longest Duplicate Substring** | Binary search the length, since the test is monotone, then a rolling hash per length. Always verify a hash hit with a real character compare. |
| **Cross-cutting** | Min-heap on a bottleneck covers LC 407, LC 778 and LC 1631. The merge-sort counter covers LC 315, LC 493 and LC 327. The prefix function covers LC 214, LC 28, LC 459 and LC 1392. |

---

--- ANSWER KEY ---

Do not read this before finishing the drill. Each line is pattern, then complexity, then the
top edge case.

1. **LC 1838 — Frequency of the Most Frequent Element**: sort, then slide a window over the cost of raising everything to the right end. Shrink while that cost exceeds k. O(n log n) time from the sort, O(1) space. The cost needs `long`.
2. **LC 930 — Binary Subarrays With Sum**: exactly k equals at-most k minus at-most k minus one, with two sliding windows. O(n) time, O(1) space. A goal of zero must make the second term return zero.
3. **LC 974 — Subarray Sums Divisible by K**: count prefix-sum remainders in a map. O(n) time, O(k) space. Normalise negative remainders, and seed the count of remainder zero at one.
4. **LC 16 — 3Sum Closest**: sort, fix one index, then converge two pointers, tracking the closest sum. O(n²) time, O(1) space. Use `long` for the difference, and n equal to three must still answer.
5. **LC 316 — Remove Duplicate Letters**: greedy monotonic stack with a last-occurrence table and an in-stack flag. O(n) time, O(26) space. Never pop a letter's last occurrence.
6. **LC 81 — Search in Rotated Sorted Array II**: binary search on which half is sorted, plus shrinking both ends when the three values tie. O(log n) average and O(n) worst case. An all-equal array with the target absent forces the linear case.
7. **LC 2187 — Minimum Time to Complete Trips**: binary search on the answer time, testing whether the trips add up. O(n log(range)) time, O(1) space. The upper bound is the smallest time times the trips, and the sum needs `long`.
8. **LC 24 — Swap Nodes in Pairs**: dummy head plus a three-pointer relink. O(n) time, O(1) space. An odd-length list leaves the last node in place.
9. **LC 103 — Binary Tree Zigzag Level Order Traversal**: breadth-first by level, reversing alternate levels. O(n) time and space. Reverse the level's list, never the queue.
10. **LC 129 — Sum Root to Leaf Numbers**: depth-first carrying the accumulated number, adding only at leaves. O(n) time, O(h) space. A node with exactly one child is not a leaf.
11. **LC 286 — Walls and Gates**: multi-source breadth-first search from every gate at once. O(rows · cols) time and space. With no gates, everything stays at infinity.
12. **LC 547 — Number of Provinces**: union-find, or depth-first search over the matrix, counting distinct roots. O(n²) time, O(n) space. The matrix is symmetric with ones on the diagonal, so scan only above it.
13. **LC 433 — Minimum Genetic Mutation**: breadth-first search over a state space with a four-letter alphabet. O(bank · length · 4) time, O(bank) space. The end gene must be in the bank, and an equal start and end gives zero.
14. **LC 347 — Top K Frequent Elements**: a frequency map plus a size-k min-heap, or bucket sort by frequency for linear time. O(n log k) or O(n). Handle k equal to the number of distinct values.
15. **LC 57 — Insert Interval**: one pass in three phases, before, merging, and after, with no sort needed. O(n) time, O(1) extra space. Touching intervals count as overlapping.
16. **LC 918 — Maximum Sum Circular Subarray**: the larger of Kadane's maximum and the total minus Kadane's minimum. O(n) time, O(1) space. An all-negative array must return the plain maximum.
17. **LC 494 — Target Sum**: turn it into a subset-sum count, where the positive side is half of the total plus the target. O(n · sum) time, O(sum) space. Reject an odd total plus target, and zeros double each count.
18. **LC 718 — Maximum Length of Repeated Subarray**: two-dimensional DP that resets to zero on a mismatch, which is what makes it contiguous. O(mn) time, O(min(m,n)) space with a rolling row. The answer is the running maximum over all cells.
19. **LC 486 — Predict the Winner**: interval game DP on the score difference from the current player's view. O(n²) time and space, reducible to O(n). A tie counts as a win for the first player.
20. **LC 406 — Queue Reconstruction by Height**: sort by height descending and count ascending, then insert each person at their count. O(n²) with `ArrayList.add(index, x)`, or O(n log n) with a Fenwick tree finding the k-th empty slot. Equal heights make the count tie-break mandatory.
