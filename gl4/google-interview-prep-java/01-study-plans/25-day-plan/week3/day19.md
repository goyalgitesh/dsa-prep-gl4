# Day 19 (Sun Aug 30) — Interval, Game, Stock DP — 9 problems (weekend)

Concepts: `concepts/dp-master-framework/` (`05-interval-toolkit.md`, `06-state-machine-toolkit.md`)

**Warm-up (10 min):** re-derive LC 174's backward rule from memory. Say in one sentence why filling
forwards fails there. Then say the one line that differs between LC 1143 and LC 718.

**Today's three ideas**

1. **Interval DP.** When a choice's payoff depends on its neighbours, ask which thing happens
   **last** in the range, not first. Only then do the two sides come apart.
2. **State machines.** The whole stock family is one machine with three states. Learn the machine,
   not five problems.
3. **Finding a rule from scratch.** LC 790 has no template. You enumerate small cases, guess a
   rule, then justify it.

Order: **312 (SIM)** → 1043 → 131 → 122 → 309 → 123 → 877 → 790 → 1463.

This is also the weekly checkpoint. After the nine problems, spend 30 minutes on the AGAIN pile.
Then answer one question: can you state the rule out loud, in under three minutes, for each of
linear, knapsack, grid, string, interval, and game DP?

---

### 45-min SIM — do this one as a full timed interview

Clarify first: are the two boundary balloons worth 1, can the list be empty, and are zeros allowed.
Walk `[3,1,5,8]` by hand. State the "burst last" idea and why the natural framing fails, before
writing code. Then code, dry-run, and give the complexity.

## Q1. Popping balloons for the biggest score · LC 312 — Burst Balloons

**The problem (as an interviewer would say it)**
A row of balloons each carries a number. When you pop one, you score the product of its number and
the numbers of the balloons on its immediate left and right. The row then closes up, so the two
neighbours become adjacent. A missing neighbour past either end counts as 1. Pop every balloon in
some order and return the largest total score.

**Input / Output**
- Input: `numbers`, an array of ints
- Output: the largest total score from popping every balloon
- Constraints: 1 <= n <= 300, values 0..100

**Example**
```
Input:  numbers = [3,1,5,8]
Output: 167
Why:    pop 1, then 5, then 3, then 8, scoring 15 + 120 + 24 + 8.
```

**How to recognise it (under 2 minutes)**
- Popping a balloon changes the neighbours of other balloons, so choices are not independent.
- The row closing up is the tell. A plain split into left half and right half will not hold.
- The fix is to fill by widening range and ask which balloon inside goes **last**.
- Range size up to 300 and a rule that scans inside the range means an O(n^3) budget is fine.

**Why asking which balloon goes first does not work**
Say you pop balloon `k` first and score using its current neighbours. You then claim the problem
splits into the balloons left of `k` and the balloons right of `k`. It does not split. Once `k` is
gone, the left group and the right group become adjacent to each other. A later pop in the left
group can take its right neighbour from the right group. The two halves are still tangled, so they
are not subproblems.

**The idea in plain words**
Now flip the question. Let `k` be the **last** balloon popped strictly inside the range. At the
moment `k` pops, everything else inside is already gone. So its two neighbours are exactly the two
range endpoints, which never moved. Those endpoints are known and fixed, whatever order was used
inside. And every pop inside the left part happened while `k` was still standing, so it never
touched the right part. The two sides are now genuinely independent.

Let `best[left][right]` be the largest score from popping every balloon strictly between positions
`left` and `right`, with both endpoint balloons left standing. Pad the array with a 1 at each end,
so no balloon is ever missing a neighbour.

*Key insight:* the rule is
`best[left][right] = max over k of best[left][k] + best[k][right] + padded[left] * padded[k] * padded[right]`.

**Approach step by step**
1. Build `padded = [1] + numbers + [1]` and call its size `paddedSize`.
2. Make a `paddedSize` by `paddedSize` table of zeros.
3. Loop `gap` from 2 up to `paddedSize - 1`, where `gap` is `right - left`.
4. For each `left`, set `right = left + gap`, then try every `k` strictly between them.
5. Keep the largest candidate in `best[left][right]`.
6. Return `best[0][paddedSize - 1]`.

**Complexity**
- Time: O(n^3) because there are O(n^2) ranges and each scans O(n) split points.
- Space: O(n^2) for the table.

**Edge cases to say out loud**
- An empty list -> 0, since the loops never run.
- One balloon -> `1 * numbers[0] * 1`, which is the value itself.
- Zeros are allowed. A zero still occupies a position and still acts as a neighbour.
- With n at 300 and values at 100 the total stays inside a 32-bit int, but say you checked.
- The range is open at both ends. Say the word "open", it prevents double counting.

**Java solution**
```java
class Solution {
    // best[left][right] = largest score from popping every balloon STRICTLY
    // between left and right, leaving both endpoint balloons standing.
    public int maxCoins(int[] numbers) {
        final int n = numbers.length;

        int[] padded = new int[n + 2];             // a virtual 1 at each end
        Arrays.fill(padded, 1);
        for (int i = 0; i < n; ++i) padded[i + 1] = numbers[i];
        final int paddedSize = n + 2;

        int[][] best = new int[paddedSize][paddedSize];

        for (int gap = 2; gap < paddedSize; ++gap) {          // widening range
            for (int left = 0; left + gap < paddedSize; ++left) {
                int right = left + gap;
                for (int last = left + 1; last < right; ++last) {
                    // `last` pops last, so its neighbours are exactly left and right.
                    int scoreForLast = padded[left] * padded[last] * padded[right];
                    int candidate = best[left][last] + best[last][right] + scoreForLast;
                    best[left][right] = Math.max(best[left][right], candidate);
                }
            }
        }
        return best[0][paddedSize - 1];
    }
}
```

**State-wise dry run**
Input: `numbers = [3,1,5,8]`, so `padded = [1,3,1,5,8,1]` and `paddedSize = 6`.
Rows are `left`, columns are `right`. Only the upper triangle is used, and cells fill by widening gap.

| best | right 0 | right 1 | right 2 | right 3 | right 4 | right 5 |
|---|---|---|---|---|---|---|
| **left 0** (value 1) | - | 0 | 3 | 30 | 159 | **167** |
| **left 1** (value 3) | - | - | 0 | 15 | 135 | 159 |
| **left 2** (value 1) | - | - | - | 0 | 40 | 48 |
| **left 3** (value 5) | - | - | - | - | 0 | 40 |
| **left 4** (value 8) | - | - | - | - | - | 0 |
| **left 5** (value 1) | - | - | - | - | - | - |

Answer: **167**. The top-right cell spans the whole padded row. Its winning split was `last = 4`,
which is the balloon holding 8. So the 8 pops last, between the two padded 1s. That adds 8 to the
159 already banked in the cell at row 0, column 4.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1039 — Minimum Score Triangulation of Polygon**: the cleanest member of the family. Same
  rule with `min` instead of `max` and no padding. Write it right after LC 312 to lock the shape.
- **LC 546 — Remove Boxes**: the same "what happens last" instinct plus a third state dimension,
  how many same-coloured boxes are stuck to the right end.
- **LC 375 — Guess Number Higher or Lower II**: same widening-range loop, minimising a worst case.
- **LC 1000 — Minimum Cost to Merge Stones**: same loop shape with a divisibility guard on the ranges.
- **LC 1240 — Tiling a Rectangle with the Fewest Squares**: looks related but needs search, not a
  clean range rule. Worth knowing so you do not force the template onto it.

---

## Q2. Splitting a shift roster into blocks · LC 1043 — Partition Array for Maximum Sum

**The problem (as an interviewer would say it)**
A day's tasks are listed in order, each with a difficulty. You group them into back-to-back blocks,
and a block may hold at most `k` tasks. Everyone in a block is paid the difficulty of the hardest
task in that block. Choose the blocks to make the total payout as large as possible.

**Input / Output**
- Input: `difficulty` (array of positive ints), `k` (int)
- Output: the largest achievable total after replacing each block by its maximum
- Constraints: 1 <= n <= 500, 1 <= k <= n, values 1..1000000

**Example**
```
Input:  difficulty = [1,15,7,9,2,5,10], k = 3
Output: 84
Why:    blocks [1,15,7], [9], [2,5,10] pay 45, 9 and 30.
```

**How to recognise it (under 2 minutes)**
- "Back-to-back blocks" -> a partition of a prefix, so a one-dimensional table.
- A cap on block length -> the last block has only `k` possible starting points.
- The universal partition question is: where does the **final** block start?
- The block's own value depends only on the block, so no extra state is needed.

**The idea in plain words**
Let `bestTotal[i]` be the largest payout for the first `i` tasks. To fill it, guess the length of
the final block. That length runs from 1 up to `k`, and cannot exceed `i`. For each guess, the
payout is `bestTotal[i - length]` plus the block maximum times the length. Take the best guess.

*Key insight:* grow the block leftwards while the guess grows, keeping a running maximum. That
keeps the inner loop at `k` steps instead of `k` times `k`.

**Approach step by step**
1. Make `bestTotal` of size `n + 1`, with `bestTotal[0] = 0`.
2. For each `i` from 1 to `n`, start `blockMax` at 0.
3. For each `length` from 1 to `min(k, i)`, extend `blockMax` with `difficulty[i - length]`.
4. Compare `bestTotal[i - length] + blockMax * length` against the best so far.
5. Return `bestTotal[n]`.

**Complexity**
- Time: O(n * k) because each of `n` cells tries at most `k` block lengths.
- Space: O(n) for the table.

**Edge cases to say out loud**
- `k >= n` -> one block covering everything, so the answer is `max(difficulty) * n`.
- `n == 1` -> the answer is the single value.
- All values equal -> the answer is the plain sum, whatever the blocks are.
- `k == 1` -> also the plain sum, since every task is its own block.
- Values up to 1000000 times 500 tasks -> the total fits in a 32-bit int, but check the bound.

**Java solution**
```java
class Solution {
    // bestTotal[i] = largest payout achievable for the first i tasks.
    public int maxSumAfterPartitioning(int[] difficulty, int k) {
        final int n = difficulty.length;
        int[] bestTotal = new int[n + 1];

        for (int i = 1; i <= n; ++i) {
            int blockMax = 0;                       // hardest task in the final block
            for (int length = 1; length <= k && length <= i; ++length) {
                blockMax = Math.max(blockMax, difficulty[i - length]);   // grow leftwards
                int payoutForBlock = blockMax * length;
                int candidate = bestTotal[i - length] + payoutForBlock;
                bestTotal[i] = Math.max(bestTotal[i], candidate);
            }
        }
        return bestTotal[n];
    }
}
```

**State-wise dry run**
Input: `difficulty = [1,15,7,9,2,5,10]`, `k = 3`. One row per `i`, one column per block length tried.

| i | last block of 1 | last block of 2 | last block of 3 | bestTotal[i] | What happened |
|---|---|---|---|---|---|
| 1 | 0 + 1*1 = 1 | - | - | 1 | Only one task, one block |
| 2 | 1 + 15*1 = 16 | 0 + 15*2 = 30 | - | 30 | Pairing lifts the 1 up to 15 |
| 3 | 30 + 7*1 = 37 | 1 + 15*2 = 31 | 0 + 15*3 = 45 | 45 | One block of three, all paid 15 |
| 4 | 45 + 9*1 = 54 | 30 + 9*2 = 48 | 1 + 15*3 = 46 | 54 | The 9 stands alone |
| 5 | 54 + 2*1 = 56 | 45 + 9*2 = 63 | 30 + 9*3 = 57 | 63 | The 2 rides along with the 9 |
| 6 | 63 + 5*1 = 68 | 54 + 5*2 = 64 | 45 + 9*3 = 72 | 72 | Block [9,2,5] all paid 9 |
| 7 | 72 + 10*1 = 82 | 63 + 10*2 = 83 | 54 + 10*3 = 84 | **84** | Block [2,5,10] all paid 10 |

Answer: **84**. The last row won with a block of three. Reading the winning lengths backwards gives
`[2,5,10]` paying 30, then `[9]` paying 9, then `[1,15,7]` paying 45.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 813 — Largest Sum of Averages**: the same last-block loop with a second dimension, the
  number of blocks used so far, because the count is fixed at exactly `k`.
- **LC 1335 — Minimum Difficulty of a Job Schedule**: exactly `d` blocks, minimising the sum of
  block maxima. Same skeleton with `min`, plus a guard that `n >= d`.
- **LC 139 — Word Break**: the same "where does the last piece start" loop with a dictionary test
  on the piece instead of a maximum.
- **LC 132 — Palindrome Partitioning II**: the same loop with a palindrome test on the piece. It is
  written out in the next problem.

---

## Q3. Every way to cut a code into mirror pieces · LC 131 — Palindrome Partitioning

**The problem (as an interviewer would say it)**
A label printer only accepts a string when it is split into pieces. Each piece must read the same
forwards and backwards. Every character must land in exactly one piece, and the pieces stay in
order. List every valid way to split the string.

**Input / Output**
- Input: `label` (string)
- Output: a list of every split whose pieces all read the same both ways
- Constraints: 1 <= length <= 16, lowercase English letters

**Example**
```
Input:  label = "aab"
Output: [["a","a","b"], ["aa","b"]]
Why:    "aa" reads the same both ways, so it may stay whole or split into two.
```

**How to recognise it (under 2 minutes)**
- The ask is **every** split, not a count and not a minimum. That means backtracking.
- The output can be exponentially large, so exponential time is the right answer here.
- DP still has a job: precompute which pieces are valid, so the test inside the search is instant.
- Change the ask to "fewest pieces" and the backtracking disappears. That is LC 132.

**The idea in plain words**
Do it in two stages. First build a table, then search.

Let `isMirror[start][end]` be true when the piece from `start` to `end` reads the same both ways. A
piece is a mirror when its two outer characters match and the piece inside it is also a mirror.
Pieces of length 1 and 2 have nothing inside, so the inside test is skipped. Fill `start` from high
to low, so the inside piece is already known.

Then walk the string with a recursive search. At each position, try every piece that starts there.
Skip pieces the table rejects. Push a valid piece, recurse past it, then pop it back off.

**Approach step by step**
1. Build the `isMirror` table with `start` descending and `end` ascending.
2. Start a search at position 0 with an empty list of pieces.
3. When the position reaches the end of the string, copy the current list into the results.
4. Otherwise, for each `end` from the position onwards, skip unless `isMirror[position][end]`.
5. Push the piece, recurse from `end + 1`, then pop the piece.
6. Return the results.

**Complexity**
- Time: O(n^2) for the table, plus O(n * 2^n) for the search, which matches the output size.
- Space: O(n^2) for the table, plus O(n) recursion depth.

**Edge cases to say out loud**
- A single character -> one result, holding one piece.
- All characters equal, `"aaa"` -> every split is valid, so 4 results for length 3.
- No multi-character mirror, `"abc"` -> exactly one result, all single characters.
- The results list must hold a **copy** of the current pieces, since that list keeps changing.
- Always pop after the recursive call, on every branch, or pieces leak into later results.

**Java solution**
```java
class Solution {
    private String label;
    private boolean[][] isMirror;
    private List<List<String>> results;
    private List<String> pieces;

    public List<List<String>> partition(String label) {
        this.label = label;
        final int n = label.length();

        // isMirror[start][end] = does label[start..end] read the same both ways?
        isMirror = new boolean[n][n];
        for (int start = n - 1; start >= 0; --start) {          // inside piece first
            for (int end = start; end < n; ++end) {
                boolean endsMatch = (label.charAt(start) == label.charAt(end));
                boolean insideIsMirror = (end - start < 2) || isMirror[start + 1][end - 1];
                isMirror[start][end] = endsMatch && insideIsMirror;
            }
        }

        results = new ArrayList<>();
        pieces = new ArrayList<>();

        search(0);
        return results;
    }

    private void search(int position) {
        final int n = label.length();
        if (position == n) {
            results.add(new ArrayList<>(pieces));   // copy the finished split
            return;
        }
        for (int end = position; end < n; ++end) {
            if (!isMirror[position][end]) continue;
            pieces.add(label.substring(position, end + 1));
            search(end + 1);
            pieces.remove(pieces.size() - 1);       // undo before trying a longer piece
        }
    }
}
```

**State-wise dry run**
Input: `label = "aab"`. First the table, with rows as `start` and columns as `end`.

| isMirror | end 0 (`a`) | end 1 (`a`) | end 2 (`b`) |
|---|---|---|---|
| **start 0** (`a`) | true (`"a"`) | true (`"aa"`) | false (`"aab"`) |
| **start 1** (`a`) | - | true (`"a"`) | false (`"ab"`) |
| **start 2** (`b`) | - | - | true (`"b"`) |

Then the search, one row per call:

| Step | position | piece tried | Table says | pieces so far | What happened |
|---|---|---|---|---|---|
| 1 | 0 | `"a"` | true | `["a"]` | Take one character, go deeper |
| 2 | 1 | `"a"` | true | `["a","a"]` | Take one character, go deeper |
| 3 | 2 | `"b"` | true | `["a","a","b"]` | Go deeper |
| 4 | 3 | - | - | `["a","a","b"]` | End of string, record this split |
| 5 | 1 | `"ab"` | false | `["a"]` | Rejected, so this branch ends |
| 6 | 0 | `"aa"` | true | `["aa"]` | Longer first piece, go deeper |
| 7 | 2 | `"b"` | true | `["aa","b"]` | Go deeper |
| 8 | 3 | - | - | `["aa","b"]` | End of string, record this split |
| 9 | 0 | `"aab"` | false | `[]` | Rejected, search ends |

Answer: **`[["a","a","b"], ["aa","b"]]`**. Steps 4 and 8 are the two recorded splits.

**The counting twin: LC 132 — Palindrome Partitioning II**
Same table, then a one-dimensional partition loop with exactly the shape of LC 1043.

```java
static int minCut(String label) {
    final int n = label.length();
    boolean[][] isMirror = new boolean[n][n];
    for (int start = n - 1; start >= 0; --start)
        for (int end = start; end < n; ++end) {
            boolean endsMatch = (label.charAt(start) == label.charAt(end));
            boolean insideIsMirror = (end - start < 2) || isMirror[start + 1][end - 1];
            isMirror[start][end] = endsMatch && insideIsMirror;
        }

    // fewestPieces[i] = fewest mirror pieces covering the first i characters.
    int[] fewestPieces = new int[n + 1];
    Arrays.fill(fewestPieces, Integer.MAX_VALUE);
    fewestPieces[0] = 0;
    for (int i = 1; i <= n; ++i)
        for (int start = 0; start < i; ++start) {        // last piece is [start, i-1]
            if (!isMirror[start][i - 1]) continue;
            if (fewestPieces[start] == Integer.MAX_VALUE) continue;
            fewestPieces[i] = Math.min(fewestPieces[i], fewestPieces[start] + 1);
        }
    return fewestPieces[n] - 1;                          // cuts are pieces minus one
}
```

The tell that separates them: "every split" means backtracking, "fewest" or "how many" means DP.
The precomputed table is the same either way.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1278 — Palindrome Partitioning III**: precompute a **cost** per piece, the characters you
  would have to change, instead of a true or false. Then run the same partition loop.
- **LC 1745 — Palindrome Partitioning IV**: the same table, then just check three pieces.
- **LC 140 — Word Break II**: the exact twin of this problem. LC 139 asks "can it be cut", so DP.
  LC 140 asks for every cut, so backtracking with the DP table as a pruner.

---

## The stock family — one state machine

Do not memorise five stock problems. Memorise one machine and its edges.

**Three states.** Each holds the best profit you can be sitting on, while in that state, at the end
of a day.

- **`holding`** — you own a share right now.
- **`justSold`** — you sold today, so a cooldown rule can still bite you.
- **`resting`** — you own nothing and you are free to buy.

**The edges, written once**
```
newHolding  = max(holding, buyFrom - price)   // keep holding, or buy today
newJustSold = holding + price                 // sell today, only reachable from holding
newResting  = max(resting, justSold)          // stay free, or yesterday's sale clears
```

Only two things change between problems. Which state funds `buyFrom`, and what the sell edge
subtracts.

| Problem | Extra rule | How the machine changes |
|---|---|---|
| **LC 122** | no limit on trades | Two states are enough. `holding = max(holding, resting - price)`, then `resting = max(resting, holding + price)`. Updating `holding` first allows buying again the same day. |
| **LC 714** | no limit, plus a fee per trade | LC 122 with `resting = max(resting, holding + price - fee)`. Charge the fee once, on the sell edge. |
| **LC 309** | one rest day after each sale | The full three states. `holding` may only be entered from `resting`, never from `justSold`. |
| **LC 123** | at most two trades | Unroll the machine twice into `firstBuy`, `firstSell`, `secondBuy`, `secondSell`. `secondBuy` is funded by `firstSell`. |
| **LC 188** | at most `k` trades | The same unrolling as arrays: `buy[t] = max(buy[t], sell[t-1] - price)`, then `sell[t] = max(sell[t], buy[t] + price)`. LC 122 is `k` unlimited, LC 123 is `k` equal to 2. |

**Two rules that apply to all of them.** Every buying state starts at a large negative number, not
at `Integer.MIN_VALUE`, because you add a price to it. Every selling and resting state starts at 0.
Complexity is O(n) time and O(1) space, or O(n * k) and O(k) for LC 188.

---

## Q4. Trading a stock with no limit on trades · LC 122 — Best Time to Buy and Sell Stock II

**The problem (as an interviewer would say it)**
You have a day-by-day price history for one stock. You may buy and sell as many times as you like,
but you may hold at most one share at a time. You may also sell and buy again on the same day.
Find the largest total profit.

**Input / Output**
- Input: `prices`, an array of ints in day order
- Output: the largest total profit
- Constraints: 1 <= n <= 30000, prices 0..10000

**Example**
```
Input:  prices = [7,1,5,3,6,4]
Output: 7
Why:    buy at 1 and sell at 5 for 4, then buy at 3 and sell at 6 for 3.
```

**How to recognise it (under 2 minutes)**
- No cap on the number of trades and no fee means every rise is free money.
- One share at a time means the states are just "own one" and "own none".
- Two readings are both correct, a greedy sum of rises and the state machine.
- Lead with the greedy, then offer the machine, because the machine handles the follow-ups.

**The idea in plain words**
Greedy view: any profitable hold across several days is the sum of the daily changes inside it. So
collect every positive daily rise and skip every fall. The total is the same, and it is optimal.

State machine view: this is the machine with two states. `holding` is the best profit while owning
a share, and `resting` is the best while owning nothing. Update `holding` first, then let `resting`
read the fresh value. That ordering is what permits buying again the same day.

**Approach step by step**
1. For the greedy, walk from day 1 and add `max(0, prices[i] - prices[i-1])`.
2. For the machine, start `holding` at a large negative number and `resting` at 0.
3. For each price, set `holding = max(holding, resting - price)`.
4. Then set `resting = max(resting, holding + price)`.
5. Return `resting`.

**Complexity**
- Time: O(n) for both versions, one pass over the prices.
- Space: O(1) for both, only a few scalars.

**Edge cases to say out loud**
- One day or zero days -> the answer is 0.
- Prices only fall -> the answer is 0, so never buy.
- Prices only rise -> the answer is `prices[n-1] - prices[0]`.
- All prices equal -> the answer is 0.
- Update `holding` before `resting` reads it, or same-day rebuying is silently banned.

**Java solution**
```java
class Solution {
    // Greedy: collect every positive daily rise.
    public int maxProfit(int[] prices) {
        int profit = 0;
        for (int day = 1; day < prices.length; ++day) {
            int dailyRise = prices[day] - prices[day - 1];
            profit += Math.max(0, dailyRise);
        }
        return profit;
    }

    // The same answer from the state machine. This is the version that generalises.
    public int maxProfitStateMachine(int[] prices) {
        final int UNREACHABLE = Integer.MIN_VALUE / 2;   // safe to add a price to
        int holding = UNREACHABLE;             // best profit while owning a share
        int resting = 0;                       // best profit while owning nothing

        for (int price : prices) {
            holding = Math.max(holding, resting - price);   // buy today, or keep holding
            resting = Math.max(resting, holding + price);   // sell today, reading fresh holding
        }
        return resting;
    }
}
```

**State-wise dry run**
Input: `prices = [7,1,5,3,6,4]`. The greedy adds the rises 1 to 5 and 3 to 6, giving 4 plus 3.
The machine, one row per day:

| Day | price | holding | resting | What happened |
|---|---|---|---|---|
| 1 | 7 | -7 | 0 | Buying at 7 is the only option, selling gains nothing |
| 2 | 1 | -1 | 0 | Rebuy at 1, much cheaper than 7 |
| 3 | 5 | -1 | 4 | Sell at 5 for 4 profit |
| 4 | 3 | 1 | 4 | Buy again at 3, funded by the banked 4 |
| 5 | 6 | 1 | 7 | Sell at 6, total profit 7 |
| 6 | 4 | 3 | 7 | Buying at 4 is allowed but selling never beats 7 |

Answer: **7**. The final `resting` is 7, matching the greedy sum of the two rises.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 714 — Best Time to Buy and Sell Stock with Transaction Fee**: one token changes,
  `resting = max(resting, holding + price - fee)`. The greedy stops being simple, since a small
  rise may not cover the fee. That is where the machine earns its keep.
- **LC 121 — Best Time to Buy and Sell Stock**: the one-trade case. Track the lowest price so far
  and the best sale against it. Write it beside LC 122 to feel the trade-count axis.

---

## Q5. Trading with a one-day rest after each sale · LC 309 — Best Time to Buy and Sell With Cooldown

**The problem (as an interviewer would say it)**
Same day-by-day price history and the same one-share limit. There is one extra rule. The day right
after you sell, you are not allowed to buy. Find the largest total profit.

**Input / Output**
- Input: `prices`, an array of ints in day order
- Output: the largest total profit under the one-day cooldown
- Constraints: 1 <= n <= 5000, prices 0..1000

**Example**
```
Input:  prices = [1,2,3,0,2]
Output: 3
Why:    buy at 1, sell at 2, rest through the 3, buy at 0, sell at 2.
```

**How to recognise it (under 2 minutes)**
- "You must wait a day after selling" is a rule about your recent history, not about a price.
- "Own nothing" now splits in two, sold today and free to buy.
- Whenever a rule says "after doing X you must wait", add a state, not an index.
- The trade count is still unlimited, so the `k` axis is not involved.

**The idea in plain words**
Use all three states from the machine. `holding` means you own a share. `justSold` means you sold
today, so tomorrow you cannot buy. `resting` means you own nothing and are free to buy.

*Key insight:* the cooldown is exactly one edge. `holding` may only be entered from `resting`.
Nothing else in the machine changes. Yesterday's `justSold` becomes today's `resting`, which is how
the wait expires.

Compute all three new values into temporaries and assign them together. Reading a half-updated
state would let you sell and rebuy on the same day, which breaks the rule.

**Approach step by step**
1. Start `holding` at a large negative number, and `justSold` and `resting` at 0.
2. For each price, compute `newHolding = max(holding, resting - price)`.
3. Compute `newJustSold = holding + price`.
4. Compute `newResting = max(resting, justSold)`.
5. Assign all three at once, then move to the next day.
6. Return `max(justSold, resting)`, since you never want to finish owning a share.

**Complexity**
- Time: O(n), one pass over the prices.
- Space: O(1), three scalars.

**Edge cases to say out loud**
- One day or zero days -> the answer is 0.
- `[1,2]` -> the answer is 1, because the cooldown never gets a chance to bite.
- Prices only fall -> the answer is 0.
- The start value for `holding` must survive being added to a price without overflowing.
- Assign the three states together, or the cooldown edge quietly stops working.

**Java solution**
```java
class Solution {
    public int maxProfit(int[] prices) {
        final int UNREACHABLE = Integer.MIN_VALUE / 2;
        int holding  = UNREACHABLE;   // owning a share
        int justSold = 0;             // sold today, cannot buy tomorrow
        int resting  = 0;             // owning nothing and free to buy

        for (int price : prices) {
            int newHolding  = Math.max(holding, resting - price);  // buy only out of resting
            int newJustSold = holding + price;                     // sell what we held
            int newResting  = Math.max(resting, justSold);         // the wait expires

            holding  = newHolding;    // assign together, never mid-step
            justSold = newJustSold;
            resting  = newResting;
        }
        return Math.max(justSold, resting);   // never finish holding a share
    }
}
```

**State-wise dry run**
Input: `prices = [1,2,3,0,2]`. "none" means the state is not reachable yet.

| Day | price | holding | justSold | resting | What happened |
|---|---|---|---|---|---|
| 1 | 1 | -1 | none | 0 | Buy at 1; you cannot have sold anything yet |
| 2 | 2 | -1 | 1 | 0 | Sell at 2 for 1 profit; today is a cooldown day |
| 3 | 3 | -1 | 2 | 1 | Selling at 3 would pay 2, but that blocks the buy at 0 |
| 4 | 0 | 1 | -1 | 2 | The wait expired, so buy at 0 out of the banked 1 |
| 5 | 2 | 1 | **3** | 2 | Sell at 2, adding 2 to the earlier 1 |

Answer: **3**, which is `max(3, 2)` on the last day. The winning trades are buy at 1 and sell at 2,
then rest through day 3, then buy at 0 and sell at 2.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 714 — Best Time to Buy and Sell Stock with Transaction Fee**: the contrast worth stating. A
  fee changes an edge's weight. A cooldown changes which edges exist at all.
- **LC 3573**: a later variant with more allowed moves. Same machine, more states.
- A cooldown of `k` days: chain `k` resting states, or read `justSold` from `k` days back with a
  small queue. The lesson generalises. A new rule adds a state, not a loop.

---

## Q6. Trading with at most two round trips · LC 123 — Best Time to Buy and Sell Stock III

**The problem (as an interviewer would say it)**
Same day-by-day price history and the same one-share limit. This time you may complete at most two
buy-and-sell trades over the whole period. Find the largest total profit.

**Input / Output**
- Input: `prices`, an array of ints in day order
- Output: the largest total profit using at most two trades
- Constraints: 1 <= n <= 100000, prices 0..100000

**Example**
```
Input:  prices = [3,3,5,0,0,3,1,4]
Output: 6
Why:    buy at 3 and sell at 5 for 2, then buy at 0 and sell at 4 for 4.
```

**How to recognise it (under 2 minutes)**
- A hard cap on the trade count is the `k` axis of the same machine, with `k` equal to 2.
- With `k` this small you can unroll the machine into four plain numbers.
- The unrolled form makes the funding chain visible. The second buy is paid for by the first sale.
- "At most" is free, since each `max` keeps the option of doing nothing.

**The idea in plain words**
Keep four numbers. `firstBuy` is the best balance after buying once. `firstSell` is the best profit
after selling once. `secondBuy` is the best balance after buying a second time, funded by
`firstSell`. `secondSell` is the best profit after selling twice.

Update them in that exact order inside the loop. Reading a freshly updated `firstBuy` inside
`firstSell` means buying and selling on the same day, which earns nothing. So it can never produce
a wrong larger answer, and it is what keeps the whole thing O(1) space.

**Approach step by step**
1. Start both buy values at a large negative number and both sell values at 0.
2. For each price, set `firstBuy = max(firstBuy, -price)`.
3. Set `firstSell = max(firstSell, firstBuy + price)`.
4. Set `secondBuy = max(secondBuy, firstSell - price)`.
5. Set `secondSell = max(secondSell, secondBuy + price)`.
6. Return `secondSell`.

**Complexity**
- Time: O(n), one pass over the prices.
- Space: O(1), four scalars.

**Edge cases to say out loud**
- One day or zero days -> the answer is 0.
- Prices only fall -> the answer is 0, since every sell value stays at its start.
- Only one profitable rise, `[1,2,3,4,5]` -> the answer is 4, with `secondSell` matching `firstSell`.
- Two separate rises, `[1,5,1,5]` -> the answer is 8. This proves the second trade is wired up.
- `secondSell` is always at least `firstSell`, because a zero-profit second trade is always allowed.

**Java solution**
```java
class Solution {
    public int maxProfit(int[] prices) {
        final int UNREACHABLE = Integer.MIN_VALUE / 2;
        int firstBuy   = UNREACHABLE;   // balance after buying once
        int firstSell  = 0;             // profit after selling once
        int secondBuy  = UNREACHABLE;   // balance after buying a second time
        int secondSell = 0;             // profit after selling twice

        for (int price : prices) {
            firstBuy   = Math.max(firstBuy,   -price);              // funded from nothing
            firstSell  = Math.max(firstSell,  firstBuy + price);
            secondBuy  = Math.max(secondBuy,  firstSell - price);   // funded by firstSell
            secondSell = Math.max(secondSell, secondBuy + price);
        }
        return secondSell;              // "at most two" makes this the answer
    }
}
```

**State-wise dry run**
Input: `prices = [3,3,5,0,0,3,1,4]`.

| Day | price | firstBuy | firstSell | secondBuy | secondSell | What happened |
|---|---|---|---|---|---|---|
| 1 | 3 | -3 | 0 | -3 | 0 | Buy at 3; a same-day sale pays nothing |
| 2 | 3 | -3 | 0 | -3 | 0 | No change, the price stood still |
| 3 | 5 | -3 | 2 | -3 | 2 | First trade banks 2 |
| 4 | 0 | 0 | 2 | 2 | 2 | Rebuy at 0, funded by the banked 2 |
| 5 | 0 | 0 | 2 | 2 | 2 | Another zero, nothing better available |
| 6 | 3 | 0 | 3 | 2 | 5 | Sell the second share at 3, total 5 |
| 7 | 1 | 0 | 3 | 2 | 5 | The dip to 1 does not beat anything yet |
| 8 | 4 | 0 | 4 | 2 | **6** | Sell at 4 instead, so the total becomes 6 |

Answer: **6**. The final `secondSell` is 6, from buying at 3 and selling at 5, then buying at 0 and
selling at 4.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 188 — Best Time to Buy and Sell Stock IV**: the same unrolling for any `k`, held in arrays.

```java
static int maxProfit(int k, int[] prices) {
    final int n = prices.length;
    if (n < 2 || k == 0) return 0;

    // k at or above n/2 means the cap can never bind, so fall back to LC 122.
    if (k >= n / 2) {
        int profit = 0;
        for (int day = 1; day < n; ++day) profit += Math.max(0, prices[day] - prices[day - 1]);
        return profit;
    }

    final int UNREACHABLE = Integer.MIN_VALUE / 2;
    int[] buy = new int[k + 1];               // buy[t] = balance after the t-th buy
    Arrays.fill(buy, UNREACHABLE);
    int[] sell = new int[k + 1];              // sell[t] = profit after the t-th sale
    for (int price : prices)
        for (int trade = 1; trade <= k; ++trade) {
            buy[trade]  = Math.max(buy[trade],  sell[trade - 1] - price);
            sell[trade] = Math.max(sell[trade], buy[trade] + price);
        }
    return sell[k];
}
```

  The short circuit is mandatory, because `k` can be a billion.
- **LC 121 — Best Time to Buy and Sell Stock**: the `k` equal to 1 case. Read the axis end to end.
  LC 121 is one trade, LC 123 is two, LC 188 is `k`, LC 122 is unlimited, LC 714 adds a fee, and
  LC 309 adds a cooldown. One machine, six problems.

---

## Q7. Two players taking crates from either end · LC 877 — Stone Game

**The problem (as an interviewer would say it)**
A row of crates sits on a dock, each holding a number of parts. Two workers take turns. On a turn
you must take the crate at the far left or the crate at the far right. Both workers play as well as
possible to maximise their own parts. The first worker starts. Decide whether the first worker wins.

**Input / Output**
- Input: `crates`, an array of positive ints
- Output: `true` when the first worker ends with more parts
- Constraints: 2 <= n <= 500, n is **even**, the total is **odd**, values 1..1000

**Example**
```
Input:  crates = [5,3,4,5]
Output: true
Why:    taking the left 5 leaves the first worker ahead by 1 whatever the second does.
```

**How to recognise it (under 2 minutes)**
- Two players, alternating, both optimal, taking from either end -> a range table.
- Store the **score difference** from the view of whoever is about to move.
- One signed number removes the need for a whose-turn dimension.
- Then read the constraints. An even crate count and an odd total is a parity gift.

**The idea in plain words**
Let `leadFor[left][right]` be the best score difference the player about to move can force on the
crates from `left` to `right`. Difference means my parts minus my opponent's parts, counting only
crates in that range.

You either take the left crate or the right crate. After you take one, your opponent faces the
smaller range with the same table. Their best difference is measured **against** you, so you
subtract it.

*Key insight:* that subtraction is the whole minimax fold. There is no separate minimising layer,
because a minus sign already flips the point of view.

The answer is whether `leadFor[0][n-1]` is above zero.

**The parity shortcut, and why it works**
The crate count is even, so the two ends have different index parity. The first worker can decide
up front to take only even-numbered crates, or only odd-numbered ones. Say she wants the evens. She
takes crate 0. The remaining range has an odd length, so both its ends are odd-numbered. Whichever
one the second worker takes, an even-numbered crate is exposed again. So she can hold that choice
all game. The total is odd, so the even group and the odd group cannot tie. She takes the larger
group and wins, which means the answer is always `true`.

Lead with the table, then offer this shortcut. The table is the transferable answer.

**Approach step by step**
1. Make an `n` by `n` table and set `leadFor[i][i] = crates[i]`.
2. Loop `length` from 2 up to `n`.
3. For each `left`, set `right = left + length - 1`.
4. Compute `takeLeft = crates[left] - leadFor[left+1][right]`.
5. Compute `takeRight = crates[right] - leadFor[left][right-1]`, and store the larger.
6. Return `leadFor[0][n-1] > 0`.

**Complexity**
- Time: O(n^2) because each of the O(n^2) ranges does constant work.
- Space: O(n^2) for the table, or O(n) with one rolling row.

**Edge cases to say out loud**
- Two crates -> the first worker takes the larger one and always wins.
- All crates equal is impossible here, since an even count of equal values gives an even total.
- With an odd total a tie cannot happen, so `> 0` and `>= 0` agree on this problem.
- In LC 486 the guarantees are gone, and the first player wins on `>= 0`.
- Values up to 1000 times 500 crates fits an int comfortably.

**Java solution**
```java
class Solution {
    // leadFor[left][right] = best (my parts - opponent's parts) the mover can force
    // on crates[left..right].
    public boolean stoneGame(int[] crates) {
        final int n = crates.length;
        int[][] leadFor = new int[n][n];

        for (int i = 0; i < n; ++i) leadFor[i][i] = crates[i];   // one crate left

        for (int length = 2; length <= n; ++length) {
            for (int left = 0; left + length - 1 < n; ++left) {
                int right = left + length - 1;
                // Subtract the opponent's best lead on what remains.
                int takeLeft  = crates[left]  - leadFor[left + 1][right];
                int takeRight = crates[right] - leadFor[left][right - 1];
                leadFor[left][right] = Math.max(takeLeft, takeRight);
            }
        }
        return leadFor[0][n - 1] > 0;
    }

    // Shortcut for THIS problem only: even count plus odd total means the first
    // worker pre-commits to all even or all odd positions and cannot tie.
    public boolean stoneGameByParity(int[] crates) { return true; }
}
```

**State-wise dry run**
Input: `crates = [5,3,4,5]`. Rows are `left`, columns are `right`. Cells fill by growing length.

| leadFor | right 0 (5) | right 1 (3) | right 2 (4) | right 3 (5) |
|---|---|---|---|---|
| **left 0** (5) | 5 | 2 | 4 | **1** |
| **left 1** (3) | - | 3 | 1 | 4 |
| **left 2** (4) | - | - | 4 | 1 |
| **left 3** (5) | - | - | - | 5 |

Answer: **true**. The top-right cell is 1, which is above zero, so the first worker ends 1 part
ahead. The parity check agrees: the even positions hold 5 plus 4 equals 9, the odd positions hold
3 plus 5 equals 8.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 486 — Predict the Winner**: the same table with no parity guarantees, so the shortcut dies.
  The first player wins on `>= 0`. Do this one straight after LC 877.
- **LC 1140 — Stone Game II**: you may take 1 up to `2 * M` piles from the front, and `M` grows.
  The state becomes position plus `M`, and you maximise your share of the suffix.
- **LC 1406 — Stone Game III**: take 1, 2, or 3 from the front. A one-dimensional table,
  `lead[i] = max over t of (sum of the taken piles - lead[i + t])`. The cleanest version of the idea.
- **LC 1510 — Stone Game IV**: the cells hold win or lose instead of a score.
  `canWin[n]` is true when some square `k` makes `canWin[n - k]` false.
- **LC 2029 — Stone Game IX**: the same "both play optimally" prompt with a counting argument
  instead of a table. Worth seeing so you do not force the table onto everything.

---

## Q8. Counting ways to tile a two-row strip · LC 790 — Domino and Tromino Tiling

**The problem (as an interviewer would say it)**
A conveyor belt is two cells tall and `n` cells long. You cover it with two kinds of tile. A domino
covers two cells in a straight line. A tromino covers three cells in an L shape. Tiles may be
rotated but not overlapped, and every cell must be covered. Count the coverings, modulo
1000000007.

**Input / Output**
- Input: `n` (int), the length of the strip
- Output: the number of full coverings, modulo 1000000007
- Constraints: 1 <= n <= 1000

**Example**
```
Input:  n = 3
Output: 5
Why:    one covering uses three dominoes; four more use a pair of trominoes.
```

**How to recognise it (under 2 minutes)**
- Counting tilings of a fixed-height strip, with a modulus, so the answer grows fast.
- No standard template fits. This is a rule you have to find, not recall.
- The drill is the process: enumerate small cases, guess a rule, then justify the guess.
- Practise the process here so it is available on a problem you have never seen.

**The idea in plain words**
Let `tilings[n]` be the number of ways to cover a strip of length `n`. Find the rule in three
stages.

**Stage 1, enumerate small cases by hand.**

| n | tilings | The coverings |
|---|---|---|
| 1 | 1 | one upright domino |
| 2 | 2 | two uprights, or two flat dominoes stacked |
| 3 | 5 | one all-domino covering, plus four coverings using a tromino pair |
| 4 | 11 | draw this one, it is the case that kills the wrong guess |

**Stage 2, guess and test.** The sequence starts 1, 2, 5, 11, 24, 53. Try Fibonacci first,
`tilings[n] = tilings[n-1] + tilings[n-2]`. That gives 5 plus 2 equals 7, but the answer is 11, so
it is wrong. Try `2 * tilings[n-1] + tilings[n-3]`. That gives 11, then 24, then 53. All three
match.

**Stage 3, justify it.** Never ship an unjustified guess. Split by what covers the last column.

- One upright domino added to a strip of length `n-1`.
- Two flat dominoes added to a strip of length `n-2`.
- A tromino always leaves a jagged edge, so it needs a second tromino to close it. Such a pair
  spans some `k` columns with `k` at least 3, in two orientations.

That gives `tilings[n] = tilings[n-1] + tilings[n-2] + 2 * (tilings[n-3] + tilings[n-4] + ...)`.
Write the same identity for `n-1`, subtract one from the other, and the long tail cancels. What
remains is `tilings[n] = 2 * tilings[n-1] + tilings[n-3]`.

*The mechanical alternative:* track two numbers per column boundary. `flush[i]` counts coverings
where both cells of column `i` are filled level, and `jagged[i]` counts those where one cell sticks
out. Then `flush[i] = flush[i-1] + flush[i-2] + 2 * jagged[i-1]` and
`jagged[i] = jagged[i-1] + flush[i-2]`. It gives the same numbers with no algebra, so reach for it
under time pressure.

**Approach step by step**
1. Return the hand-enumerated answer directly for `n` of 1, 2, or 3.
2. Keep three rolling numbers, holding `tilings[1]`, `tilings[2]` and `tilings[3]` as 1, 2, 5.
3. For each `i` from 4 to `n`, compute `2 * tilings[i-1] + tilings[i-3]`, then take the modulus.
4. Slide the three numbers forward one step.
5. Return the last one.

**Complexity**
- Time: O(n), one pass.
- Space: O(1), three rolling numbers.

**Edge cases to say out loud**
- `n = 1` -> 1, `n = 2` -> 2, `n = 3` -> 5. The rule needs three seeds, so hard-code them.
- The rule reaches back three steps, so it cannot start before `n = 4`.
- Take the modulus on every step, since the count grows exponentially and `n` reaches 1000.
- Do the arithmetic in `long` before the modulus, so `2 * tilings[i-1]` cannot overflow.
- Everything is addition, so no negative fixup is needed after the modulus. Say why you skipped it.

**Java solution**
```java
class Solution {
    public int numTilings(int n) {
        final long MOD = 1000000007L;
        if (n == 1) return 1;                 // hand-enumerated seeds
        if (n == 2) return 2;
        if (n == 3) return 5;

        long twoBack = 1;                     // tilings[1]
        long oneBack = 2;                     // tilings[2]
        long current = 5;                     // tilings[3]

        for (int length = 4; length <= n; ++length) {
            // tilings[i] = 2 * tilings[i-1] + tilings[i-3]
            long next = (2 * current + twoBack) % MOD;
            twoBack = oneBack;                // slide the window forward
            oneBack = current;
            current = next;
        }
        return (int) current;
    }
}
```

**State-wise dry run**
Input: `n = 5`. The seeds are `tilings[1]`, `tilings[2]` and `tilings[3]`, equal to 1, 2 and 5.

| length | 2 * tilings[length-1] | tilings[length-3] | tilings[length] | What happened |
|---|---|---|---|---|
| 4 | 2 * 5 = 10 | 1 | 11 | Beats the Fibonacci guess of 7 |
| 5 | 2 * 11 = 22 | 2 | **24** | Matches the hand count 1, 2, 5, 11, 24 |

Answer: **24**. The final row holds `tilings[5]`. Draw the 11 coverings for length 4 once. That is
the case that proves the tromino-pair term is real.

**Same pattern, small change (submit these on LeetCode too)**
- The procedure itself, which is the real prize. Hand-enumerate four or five cases, guess a linear
  rule, justify it by cases on the last piece, then seed and roll. Use it on any unfamiliar
  counting problem, including the novelties in the LC 3699 and 3700 range.
- Taller strips and broken-profile tilings: the `flush` and `jagged` pair above is the entry point
  to one-bitmask-per-column DP.

---

## Q9. Two harvesters walking down a field together · LC 1463 — Cherry Pickup II

**The problem (as an interviewer would say it)**
A field is a grid of plots, each holding some cherries. Two harvesters start at the top-left plot
and the top-right plot. Each moves down one row per step, and may shift one column left, stay, or
shift one column right. They move at the same time. A plot's cherries are collected once, even when
both harvesters stand on it. Maximise the cherries collected by the time they reach the last row.

**Input / Output**
- Input: `field`, a grid of non-negative ints
- Output: the largest number of cherries the two harvesters can collect together
- Constraints: 1 <= rows <= 70, 2 <= cols <= 70, values 0..100

**Example**
```
Input:  field = [[3,1,1],
                 [2,5,1],
                 [1,5,5],
                 [2,1,1]]
Output: 24
Why:    one harvester walks 3, 2, 5, 2 and the other walks 1, 1, 5, 1.
```

**How to recognise it (under 2 minutes)**
- Two movers on one grid, and a plot's value is shared, so the two routes interact.
- Running one harvester optimally and then the other is wrong. The first can strand the second.
- Both move down exactly one row per step, so the row index is a shared clock.
- A shared clock means the state is row, first column, second column. Not four coordinates.

**The idea in plain words**
Let `bestCherries[col1][col2]` be the most cherries collected with the first harvester at column
`col1` and the second at column `col2`, both on the current row. Because they always share a row,
one row index covers both. That is the whole reduction.

From one state each harvester independently shifts by -1, 0, or +1. So there are three times three,
that is nine, successor states. The gain on arriving is the two new plots added together, except
when both land on the same plot. Then count it once. Forgetting that is the most common bug here.

**Approach step by step**
1. Make a `cols` by `cols` table marked unreachable, then set the corner start state.
2. The start state is `bestCherries[0][cols-1]`, worth the two top-corner plots.
3. For each row below the first, build a fresh table of unreachable cells.
4. For every reachable state, try all nine moves and skip any that leaves the grid.
5. Add the arriving gain, counting a shared plot once, and keep the larger value.
6. After the last row, return the largest cell in the table.

**Complexity**
- Time: O(rows * cols^2 * 9) because each state tries nine moves.
- Space: O(cols^2), keeping one row's table plus the next one.

**Edge cases to say out loud**
- `cols == 2` -> the harvesters start next to each other, and the bounds checks handle it.
- Both harvesters on the same plot -> count that plot once, not twice.
- The harvesters may cross each other, so do not add a rule that the first stays left.
- One row only -> the answer is just the two starting plots.
- Every plot empty -> the answer is 0, which the unreachable marker must not turn negative.

**Java solution**
```java
class Solution {
    // bestCherries[col1][col2] = most cherries collected with harvester one at
    // column col1 and harvester two at column col2, both on the current row.
    public int cherryPickup(int[][] field) {
        final int rows = field.length;
        final int cols = field[0].length;
        final int UNREACHABLE = -1;

        int[][] bestCherries = new int[cols][cols];
        for (int[] r : bestCherries) Arrays.fill(r, UNREACHABLE);
        bestCherries[0][cols - 1] = field[0][0] + field[0][cols - 1];   // cols >= 2

        for (int row = 1; row < rows; ++row) {
            int[][] nextRow = new int[cols][cols];
            for (int[] r : nextRow) Arrays.fill(r, UNREACHABLE);

            for (int col1 = 0; col1 < cols; ++col1) {
                for (int col2 = 0; col2 < cols; ++col2) {
                    if (bestCherries[col1][col2] == UNREACHABLE) continue;

                    // Nine moves: each harvester shifts left, stays, or shifts right.
                    for (int shift1 = -1; shift1 <= 1; ++shift1) {
                        for (int shift2 = -1; shift2 <= 1; ++shift2) {
                            int next1 = col1 + shift1;
                            int next2 = col2 + shift2;
                            if (next1 < 0 || next1 >= cols) continue;
                            if (next2 < 0 || next2 >= cols) continue;

                            boolean samePlot = (next1 == next2);
                            int gain = field[row][next1];
                            if (!samePlot) gain += field[row][next2];

                            int candidate = bestCherries[col1][col2] + gain;
                            nextRow[next1][next2] = Math.max(nextRow[next1][next2], candidate);
                        }
                    }
                }
            }
            bestCherries = nextRow;
        }

        int best = 0;                          // the harvesters may end anywhere
        for (int col1 = 0; col1 < cols; ++col1)
            for (int col2 = 0; col2 < cols; ++col2)
                best = Math.max(best, bestCherries[col1][col2]);
        return best;
    }
}
```

**State-wise dry run**
Input: `field = [[3,1,1],[2,5,1],[1,5,5],[2,1,1]]`. One table per row, rows of the table are
`col1` and columns are `col2`. A dash means unreachable.

Row 0, the start. Only the two corners are occupied.

| bestCherries | col2 = 0 | col2 = 1 | col2 = 2 |
|---|---|---|---|
| **col1 = 0** | - | - | 4 |
| **col1 = 1** | - | - | - |
| **col1 = 2** | - | - | - |

Row 0's cherries are 3 plus 1, so 4.

Row 1, using `field[1] = [2,5,1]`. Four states are reachable from `(0, 2)`.

| bestCherries | col2 = 0 | col2 = 1 | col2 = 2 |
|---|---|---|---|
| **col1 = 0** | - | 11 | 7 |
| **col1 = 1** | - | 9 | 10 |
| **col1 = 2** | - | - | - |

The 11 is `4 + 2 + 5`. The 9 is `4 + 5` only, because both harvesters share plot 1.

Row 2, using `field[2] = [1,5,5]`. Every state is now reachable.

| bestCherries | col2 = 0 | col2 = 1 | col2 = 2 |
|---|---|---|---|
| **col1 = 0** | 12 | 17 | 17 |
| **col1 = 1** | 17 | 16 | **21** |
| **col1 = 2** | 15 | 20 | 15 |

The 21 is the 11 from row 1 plus 5 plus 5.

Row 3, using `field[3] = [2,1,1]`.

| bestCherries | col2 = 0 | col2 = 1 | col2 = 2 |
|---|---|---|---|
| **col1 = 0** | 19 | **24** | 24 |
| **col1 = 1** | 23 | 22 | 23 |
| **col1 = 2** | 23 | 23 | 22 |

Answer: **24**. The largest cell in the last table is 24, reached from the 21 at row 2 plus the
plots holding 2 and 1. The two routes are 3, 2, 5, 2 and 1, 1, 5, 1, which is 12 each.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 741 — Cherry Pickup**: the same trick on one grid. A trip down and back is the same as two
  simultaneous trips down. The shared clock is the step count `k`, equal to `row + col` for both
  movers, so the state is `k`, first row, second row. Thorny cells make a state unreachable, and a
  shared cell still counts once. When neither mover can finish, the answer is 0, not a negative.
- **LC 97 — Interleaving String**: the same reduction in string form. Two movers in lockstep let you
  drop one index, because it is implied by the others.

---

## 60-second recap

> **Interval DP: ask what happens LAST.**
> LC 312: `best[left][right] = max over k of best[left][k] + best[k][right] + padded[left] *
> padded[k] * padded[right]`, over the open range, filled by widening gap. "First" fails because
> the row closes up and the halves stay tangled. "Last" pins `k`'s neighbours to the two endpoints.
> LC 1039 is the same shape with `min`.
>
> **Partition DP: ask where the LAST piece starts.**
> LC 1043: try each final block length up to `k`, growing the block maximum as you go.
> LC 131: precompute a mirror table, then backtrack, because the ask is every split.
> LC 132: the same table, then `fewestPieces[i] = min(fewestPieces[start] + 1)`.
> Every split means backtracking. Fewest or how many means DP.
>
> **The stock family: one machine, not five problems.**
> `newHolding = max(holding, buyFrom - price)`, `newJustSold = holding + price`,
> `newResting = max(resting, justSold)`. Buying states start at a large negative, selling at 0.
> LC 121 is one trade, LC 123 is two, LC 188 is `k` with a short circuit at `k >= n/2`, LC 122 is
> unlimited, LC 714 adds a fee to the sell edge, LC 309 lets you buy only from `resting`.
> A new rule adds a state, not a loop.
>
> **Game DP: store the score difference from the mover's view.**
> `leadFor[left][right] = max(crates[left] - leadFor[left+1][right], crates[right] -
> leadFor[left][right-1])`. The minus sign is the minimax. LC 877 also has a parity answer, since
> an even count with an odd total lets the first player pre-commit to one parity. LC 486 is the
> version without the guarantees. LC 1140, LC 1406, LC 1510 and LC 2029 vary the move set.
>
> **Finding a rule (LC 790):** hand-enumerate 1, 2, 5, 11, 24, guess, then justify by cases on the
> last piece, giving `tilings[n] = 2 * tilings[n-1] + tilings[n-3]`. Take the modulus every step.
> The `flush` and `jagged` pair is the mechanical fallback.
>
> **Two movers in lockstep (LC 1463):** a shared row index means the state is row, `col1`, `col2`,
> with nine moves, a shared plot counted once, and the answer as the largest cell in the last row.
> LC 741 is the same trick with `row + col` as the clock.
>
> **Weekly checkpoint, do this before bed.** Clear the AGAIN pile in 30 minutes. Then for each of
> linear, knapsack, grid, string, interval and game DP, state the rule out loud in under three
> minutes. Any family you cannot goes on the pile for Day 20's warm-up.
