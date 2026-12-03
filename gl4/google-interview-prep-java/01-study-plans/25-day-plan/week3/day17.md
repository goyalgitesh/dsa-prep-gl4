# Day 17 (Fri Aug 28) — Knapsack Family — 5 problems

**Problems today:** LC 322, LC 518 (**SIM**), LC 416, LC 377, LC 983
**Concepts:** `concepts/dp-master-framework/03-knapsack-toolkit.md`
**Edge audit:** run `03-EDGE-CASE-MASTER.md` on each problem before calling it done.

| Q | LC | Official title | What it teaches |
|---|---|---|---|
| Q1 | 322 | Coin Change | unlimited copies, minimise the count |
| Q2 | 518 | Coin Change II | coins in the outer loop counts combinations |
| Q3 | 416 | Partition Equal Subset Sum | each item once, plus the bitset trick |
| Q4 | 377 | Combination Sum IV | target in the outer loop counts permutations |
| Q5 | 983 | Minimum Cost For Tickets | knapsack on the calendar |

---

## The loop order rule — today's centrepiece

Every problem today fills one array indexed by a running total. Two independent choices decide
the loops. Getting either one wrong gives a believable wrong number, not a crash.

| | inner total goes UP (`total = coin .. amount`) | inner total goes DOWN (`total = amount .. coin`) |
|---|---|---|
| **coins in the outer loop** | unlimited copies, counts COMBINATIONS: LC 518, LC 322 | each item once, counts COMBINATIONS: LC 416, LC 494, LC 1049 |
| **target in the outer loop** | counts PERMUTATIONS: LC 377 | each item once, ordered, almost never asked |

```java
// (A) COMBINATIONS. A bundle is a multiset, so {1,2} equals {2,1}.   LC 518
for (int coin : coins)                          // COINS OUTER
    for (int total = coin; total <= amount; ++total)
        waysToMake[total] += waysToMake[total - coin];

// (B) PERMUTATIONS. A sequence is ordered, so (1,2) differs from (2,1).   LC 377
for (int total = 1; total <= target; ++total)   // TARGET OUTER
    for (int value : numbers)
        if (value <= total) waysToMake[total] += waysToMake[total - value];
```

**Why (A) counts each bundle exactly once.** While the outer loop sits on one coin, the value it
reads was built only from coins already processed, plus more copies of the current coin. So each
bundle is assembled in exactly one order, by non-decreasing coin index. One order means one
count.

**Why (B) counts each ordering exactly once.** With the total in the outer loop, the value it
reads already counts every denomination. You are appending the current value as the last step of
a sequence. Each ordered sequence has exactly one last step, so each is counted once.

**The up-or-down axis is about reuse, not about order.** Going up means the cell you read was
already updated during this same coin's pass, so the coin can repeat. Going down means the cell
still holds the previous round's value, so each item is used at most once.

### Two-coin worked trace — exactly where the two differ

`coins = {1, 2}`, `amount = 3`. Both versions start at `waysToMake = [1,0,0,0]`. The 1 at index
0 says there is exactly one way to make 0: take nothing.

**(A) coins in the outer loop, LC 518**

| Step | Update | dp[0] | dp[1] | dp[2] | dp[3] | What happened |
|---|---|---|---|---|---|---|
| init | - | 1 | 0 | 0 | 0 | One way to make 0 |
| coin 1, total 1 | dp[1] += dp[0] | 1 | 1 | 0 | 0 | Bundle {1} |
| coin 1, total 2 | dp[2] += dp[1] | 1 | 1 | 1 | 0 | Bundle {1,1} |
| coin 1, total 3 | dp[3] += dp[2] | 1 | 1 | 1 | 1 | Bundle {1,1,1} |
| coin 2, total 2 | dp[2] += dp[0] | 1 | 1 | **2** | 1 | Bundle {2} added |
| coin 2, total 3 | dp[3] += dp[1] | 1 | 1 | 2 | **2** | Bundle {1,2} added |

Answer: **2**, the bundles {1,1,1} and {1,2}.

**(B) target in the outer loop, LC 377**

| Step | Update | dp[0] | dp[1] | dp[2] | dp[3] | What happened |
|---|---|---|---|---|---|---|
| init | - | 1 | 0 | 0 | 0 | One way to make 0 |
| total 1 | dp[1] += dp[0], value 1 | 1 | 1 | 0 | 0 | Sequence (1) |
| total 2 | dp[2] += dp[1], value 1 | 1 | 1 | 1 | 0 | Sequence (1,1) |
| total 2 | dp[2] += dp[0], value 2 | 1 | 1 | **2** | 0 | Sequence (2) |
| total 3 | dp[3] += dp[2], value 1 | 1 | 1 | 2 | 2 | Sequences (1,1,1) and (2,1) |
| total 3 | dp[3] += dp[1], value 2 | 1 | 1 | 2 | **3** | Sequence (1,2) |

Answer: **3**, the sequences (1,1,1), (2,1) and (1,2).

**The split is one single read: `dp[3] += dp[1]` with the value 2.**
- In (A) that read happens inside the coin-2 pass. There `dp[1] = 1` counts ways to make 1 using
  coin 1 only. Adding a 2 yields the single bundle {1,2}. The order 2 then 1 can never appear,
  because coin 1's pass is already over.
- In (B) the same read has `dp[1] = 1` counting ways to make 1 with any coin. Appending 2 gives
  the ordered (1,2). The ordered (2,1) was already counted at total 3, when value 1 read dp[2].

Sanity-check your loop order at amount 3, never at amount 2. Both versions give `dp[2] = 2`, so
amount 2 hides the whole difference.

---

## Q1. Fewest coins that make an exact amount · LC 322 — Coin Change

**The problem (as an interviewer would say it)**
A vending machine holds unlimited coins of a few fixed denominations. A customer is owed an
exact amount of change. The machine wants to hand back as few coins as possible. Return that
smallest coin count, or -1 when the amount cannot be made exactly.

**Input / Output**
- Input: `coins` (array of distinct positive ints), `amount` (int)
- Output: the fewest coins summing to exactly `amount`, or -1
- Constraints: 1 <= coins.length <= 12, 1 <= coins[i] <= 2^31 - 1, 0 <= amount <= 10^4

**Example**
```
Input:  coins = [1,2,5], amount = 11
Output: 3
Why:    5 + 5 + 1 uses three coins, and no pair of coins reaches 11.
```

**How to recognise it (under 2 minutes)**
- "unlimited coins of each denomination" -> unbounded knapsack.
- "as few as possible" -> a minimise objective, so loop order does not matter here.
- "exact amount" -> unreachable totals must report -1, not a large number.
- Greedy largest-first fails. With `coins = [1,3,4]` and `amount = 6`, greedy gives 4+1+1, but
  3+3 is better.
- Only the counting cousins care about loop order. Those are LC 518 and LC 377.

**The idea in plain words**
Solve every smaller total first, from 1 up to the target. For one total, try each coin that
fits. Paying that coin leaves a smaller total, whose answer you already know. So the cost is one
coin plus the answer for the remainder. Take the cheapest option over all coins that fit.

*Key insight:* mark unreachable totals with `amount + 1`, not with `Integer.MAX_VALUE`. Every coin is at
least 1, so no real answer ever needs more than `amount` coins. That makes `amount + 1`
unreachable and safe to add 1 to. Adding 1 to `Integer.MAX_VALUE` overflows to a negative number, and that
negative then wins the minimum.

**Approach step by step**
1. Set `impossible = amount + 1` and fill the table with it.
2. Set `fewestCoins[0] = 0`, since zero coins make 0.
3. For each total from 1 upward, look at every coin.
4. Skip a coin larger than the total, so the subtraction never happens.
5. Compare `1 + fewestCoins[total - coin]` against the current best.
6. Return -1 when the final cell still holds the marker.

**Complexity**
- Time: O(amount * number of coins) because each total tries each coin once.
- Space: O(amount) for the table.

**Edge cases to say out loud**
- `amount == 0` -> 0, not -1, because the base cell is 0.
- Unreachable total, `coins = [2]` and `amount = 3` -> -1.
- A coin larger than the amount -> skipped by the size guard.
- Duplicate denominations -> harmless, only redundant work.
- A coin value near 2^31 -> never subtract before the guard, or the index goes negative.
- `coins = [1]` -> the answer is `amount` itself, which proves `amount + 1` is unreachable.

**Java solution**
`fewestCoins[total]` means the smallest number of coins that add up to exactly `total`.

```java
class Solution {
    public int coinChange(int[] coins, int amount) {
        // No real answer can need more than `amount` coins, since every coin is at least 1.
        // So amount + 1 is an unreachable marker, and adding 1 to it cannot overflow.
        final int impossible = amount + 1;

        int[] fewestCoins = new int[amount + 1];
        Arrays.fill(fewestCoins, impossible);
        fewestCoins[0] = 0;                       // zero coins make zero

        // The objective is a minimum, so either loop nesting gives the same answer.
        for (int total = 1; total <= amount; ++total) {
            for (int coin : coins) {
                if (coin > total) continue;       // guard BEFORE subtracting
                int candidate = fewestCoins[total - coin] + 1;
                fewestCoins[total] = Math.min(fewestCoins[total], candidate);
            }
        }
        return fewestCoins[amount] >= impossible ? -1 : fewestCoins[amount];
    }
}
```

**State-wise dry run**
Input: `coins = [1,2,5]`, `amount = 11`, marker `impossible = 12`

| total | 1 + dp[total-1] | 1 + dp[total-2] | 1 + dp[total-5] | dp[total] | What happened |
|---|---|---|---|---|---|
| 0 | - | - | - | 0 | Base cell |
| 1 | 1 | coin too big | coin too big | 1 | One 1-coin |
| 2 | 2 | 1 | coin too big | 1 | One 2-coin beats two 1-coins |
| 3 | 2 | 2 | coin too big | 2 | 2 + 1 |
| 4 | 3 | 2 | coin too big | 2 | 2 + 2 |
| 5 | 3 | 3 | 1 | 1 | One 5-coin |
| 6 | 2 | 3 | 2 | 2 | 5 + 1 |
| 7 | 3 | 2 | 2 | 2 | 5 + 2 |
| 8 | 3 | 3 | 3 | 3 | 5 + 2 + 1 |
| 9 | 4 | 3 | 3 | 3 | 5 + 2 + 2 |
| 10 | 4 | 4 | 2 | 2 | 5 + 5 |
| 11 | 3 | 4 | 3 | **3** | 5 + 5 + 1 |

Answer: **3**. The last row picks the cheaper of `1 + dp[10]` and `1 + dp[6]`, both worth 3.

Second run, an unreachable amount. Input: `coins = [2]`, `amount = 3`, marker 4

| total | candidate | dp[total] | What happened |
|---|---|---|---|
| 1 | coin too big | 4 (marker) | 1 cannot be made |
| 2 | 1 + dp[0] = 1 | 1 | One 2-coin |
| 3 | 1 + dp[1] = 5 | 4 (marker) | 5 does not beat 4, so the marker stays |

Answer: **-1**, because the final cell still holds the marker. With `Integer.MAX_VALUE` as the marker, the
last row would compute `Integer.MAX_VALUE + 1`, which overflows to a negative number. That negative wins
the minimum, and the function returns garbage instead of -1.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 3592 — Inverse Coin Change**: sweep the totals from 1 upward, running the LC 518 counting
  DP over the denominations found so far. When your count matches the given count, move on. When
  it is short by exactly one, the current total must itself be a denomination, so add it and run
  its single relaxation pass. Any other mismatch means the input is inconsistent.
- **LC 518** and **LC 377**: the same table with a count instead of a minimum, which is where
  loop order starts to matter.

---

## Q2. Count the different coin bundles that make an amount · LC 518 — Coin Change II

### 45-min SIM — do this one as a full timed interview
- 0-5 min: clarify. Ask whether {1,2} and {2,1} count as one answer or two.
- 5-10 min: name the loop order you will write, and state both complexities.
- 10-22 min: write the code.
- 22-32 min: dry run `coins = {1,2}` with `amount = 3`, the smallest revealing input.
- 32-45 min: edge sweep, then contrast with LC 377 out loud.

**The problem (as an interviewer would say it)**
A cashier has unlimited notes of a few fixed denominations. A customer wants a given amount paid
out. The cashier wants to know how many different bundles of notes add up to it. Two bundles
differ only when the counts differ, so order never matters. Return the number of bundles.

**Input / Output**
- Input: `amount` (int), `coins` (array of distinct positive ints)
- Output: the number of distinct coin bundles summing to exactly `amount`
- Constraints: 1 <= coins.length <= 300, 1 <= coins[i] <= 5000, 0 <= amount <= 5000

**Example**
```
Input:  amount = 5, coins = [1,2,5]
Output: 4
Why:    {5}, {2,2,1}, {2,1,1,1} and {1,1,1,1,1}.
```

**How to recognise it (under 2 minutes)**
- "how many different bundles" -> counting DP, so add instead of taking a minimum.
- Order does not matter -> coins go in the outer loop.
- Unlimited copies -> the inner total goes upward.
- Unreachable amounts return 0 here, not -1 as in LC 322.
- The sibling LC 377 has the same body with the loops swapped.

**The idea in plain words**
Start from one known fact: there is exactly one way to make 0, by taking nothing. Then bring in
one denomination at a time. While that denomination is in play, each total gains the ways to
make the remainder after paying it once. Reading the remainder from the same pass lets the coin
repeat. Processing coins one at a time keeps each bundle counted once.

*Key insight:* the base cell of 1 is not a hack. It is the empty bundle, and every other count
grows out of it.

**Approach step by step**
1. Make `waysToMake` of size `amount + 1`, filled with 0.
2. Set `waysToMake[0] = 1` for the empty bundle.
3. Loop over the coins in the outer loop.
4. Loop the total upward from the coin's value to the amount.
5. Add `waysToMake[total - coin]` into `waysToMake[total]`.
6. Return the final cell.

**Complexity**
- Time: O(amount * number of coins) because each coin sweeps the table once.
- Space: O(amount) for the table.

**Edge cases to say out loud**
- `amount == 0` -> 1, the empty bundle. Interviewers probe this deliberately.
- No coins with a positive amount -> 0.
- A coin larger than the amount -> its inner loop never runs.
- Unreachable amount, `coins = [2]` and `amount = 3` -> 0.
- Duplicate denominations would double-count, so dedupe when they are not promised distinct.
- LC promises the answer fits in a signed 32-bit int, but accumulate in a wider type (`long`) anyway.

**Java solution**
`waysToMake[total]` means the number of distinct coin bundles that add up to exactly `total`.

```java
class Solution {
    public int change(int amount, int[] coins) {
        long[] waysToMake = new long[amount + 1];   // long: middle cells may pass int range
        waysToMake[0] = 1;                        // one way to make 0: the empty bundle

        for (int coin : coins) {                  // COINS OUTER -> bundles, {1,2} == {2,1}
            for (int total = coin; total <= amount; ++total) {
                // Reading the same pass lets this coin repeat, so copies are unlimited.
                waysToMake[total] += waysToMake[total - coin];
            }
        }
        return (int) waysToMake[amount];          // LC guarantees this fits in int
    }
}
```

**State-wise dry run**
Input: `coins = [1,2,5]`, `amount = 5`

| Step | Update | dp[0] | dp[1] | dp[2] | dp[3] | dp[4] | dp[5] | What happened |
|---|---|---|---|---|---|---|---|---|
| init | - | 1 | 0 | 0 | 0 | 0 | 0 | Only the empty bundle exists |
| coin 1, total 1 | dp[1] += dp[0] | 1 | 1 | 0 | 0 | 0 | 0 | {1} |
| coin 1, total 2 | dp[2] += dp[1] | 1 | 1 | 1 | 0 | 0 | 0 | {1,1} |
| coin 1, total 3 | dp[3] += dp[2] | 1 | 1 | 1 | 1 | 0 | 0 | {1,1,1} |
| coin 1, total 4 | dp[4] += dp[3] | 1 | 1 | 1 | 1 | 1 | 0 | {1,1,1,1} |
| coin 1, total 5 | dp[5] += dp[4] | 1 | 1 | 1 | 1 | 1 | 1 | {1,1,1,1,1} |
| coin 2, total 2 | dp[2] += dp[0] | 1 | 1 | 2 | 1 | 1 | 1 | {2} joins |
| coin 2, total 3 | dp[3] += dp[1] | 1 | 1 | 2 | 2 | 1 | 1 | {2,1} joins |
| coin 2, total 4 | dp[4] += dp[2] | 1 | 1 | 2 | 2 | 3 | 1 | {2,2} and {2,1,1} join |
| coin 2, total 5 | dp[5] += dp[3] | 1 | 1 | 2 | 2 | 3 | 3 | {2,2,1} and {2,1,1,1} join |
| coin 5, total 5 | dp[5] += dp[0] | 1 | 1 | 2 | 2 | 3 | **4** | {5} joins |

Answer: **4**, matching {5}, {2,2,1}, {2,1,1,1} and {1,1,1,1,1}. Each coin's pass only ever adds
bundles whose largest denomination is that coin, which is why nothing is counted twice.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 377 — Combination Sum IV**: literally the same body with the loops swapped, so it counts
  ordered sequences instead. See Q4 below.
- **LC 279 — Perfect Squares** and **LC 1449 — Form Largest Integer With Digits That Add up to
  Target**: the same unbounded table, with a minimum and a longest-string objective in place of
  a count.

---

## Q3. Split the load between two trucks · LC 416 — Partition Equal Subset Sum

**The problem (as an interviewer would say it)**
A warehouse has a pile of crates, each with a whole-number weight. Two trucks are leaving and
every crate must go on one of them. The dock wants both trucks to carry exactly the same total
weight. Decide whether such a split exists. Return only true or false.

**Input / Output**
- Input: `numbers` (array of positive ints)
- Output: true when the array splits into two parts of equal sum
- Constraints: 1 <= n <= 200, 1 <= numbers[i] <= 100

**Example**
```
Input:  numbers = [1,5,11,5]
Output: true
Why:    {11} weighs 11 and {1,5,5} weighs 11, so both trucks match.
```

**How to recognise it (under 2 minutes)**
- "two equal halves" -> can any subset reach half of the total?
- That is subset-sum, which is knapsack with each item used at most once.
- Only true or false is asked -> a boolean table is enough.
- An odd total can never split evenly, so exit before any DP work.
- Any problem that balances two piles is this one, and any problem assigning plus and minus
  signs is this one after a small rearrangement.

**The idea in plain words**
Add everything up. An odd total cannot split into two equal parts, so answer false immediately.
Otherwise the goal is half the total. Track which totals are reachable using the crates seen so
far. Adding one crate makes a new total reachable when the total minus its weight was already
reachable. Sweep the totals downward so a crate is never used twice in the same pass.

*Key insight:* the sweep direction is the whole difference between the two knapsack kinds.
Downward reads the previous round's values, so each crate is used once. Upward reads this
round's values, which silently allows reuse.

**Approach step by step**
1. Sum the weights and return false when the sum is odd.
2. Set `half = total / 2`.
3. Make `reachable` of size `half + 1`, all false, then set `reachable[0] = true`.
4. For each weight, sweep the total from `half` down to that weight.
5. Mark a total reachable when the total minus the weight is already reachable.
6. Return `reachable[half]`.

**Complexity**
- Time: O(n * half), which is at most 200 * 10000, so about 2 million steps.
- Space: O(half) for the table.
- The bitset version has the same shape, with 64 totals updated per machine word.

**Edge cases to say out loud**
- Odd total, `[1,2,3,5]` -> false, decided before the DP runs.
- `n == 1` -> false, since one positive weight cannot fill both trucks.
- All equal with an even count, `[2,2,2,2]` -> true.
- All equal with an odd count, `[2,2,2]` -> total 6, half 3, unreachable, so false.
- The reuse detector, `[1,3]` -> false. Total 4, half 2, and the reachable sums are 1, 3 and 4.
  A buggy upward sweep reuses the 1 to make 2 and wrongly returns true.
- Bounds: n <= 200 and weights <= 100 cap the total at 20000, which sizes the bitset exactly.

**Java solution**
`reachable[total]` means some subset of the crates weighs exactly `total`.

```java
class Solution {
    // ---------- Clean version: subset-sum, each crate used at most once ----------
    public boolean canPartition(int[] numbers) {
        int total = 0;
        for (int w : numbers) total += w;
        if (total % 2 != 0) return false;          // an odd total cannot split evenly
        final int half = total / 2;

        boolean[] reachable = new boolean[half + 1];   // reachable[t]: some subset weighs t
        reachable[0] = true;                       // the empty subset weighs 0

        for (int weight : numbers) {
            // DOWNWARD, so reachable[t - weight] is still the previous round's value.
            // Sweeping upward here would let one crate be used twice.
            for (int t = half; t >= weight; --t) {
                if (reachable[t - weight]) reachable[t] = true;
            }
        }
        return reachable[half];
    }

    // ---------- Bit-set version: same DP, 64 totals per machine word ----------
    // java.util.BitSet has no shift, so BigInteger plays the role of bitset<20001>.
    public boolean canPartitionFast(int[] numbers) {
        int total = 0;
        for (int w : numbers) total += w;
        if (total % 2 != 0) return false;

        // n <= 200 and weights <= 100 give total <= 20000, so indices 0..20000.
        BigInteger reachable = BigInteger.ONE;     // bit 0 set

        for (int weight : numbers) {
            // The shift reads the pre-update snapshot, so each crate is used at most once.
            // There is no sweep direction to get wrong here.
            reachable = reachable.or(reachable.shiftLeft(weight));
        }
        return reachable.testBit(total / 2);
    }
}
```

**State-wise dry run**
Input: `numbers = [1,5,11,5]`, total 22, half 11. `T` means reachable, `.` means not.

| Pass | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | What happened |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| init | T | . | . | . | . | . | . | . | . | . | . | . | Only 0 is reachable |
| add 1 | T | T | . | . | . | . | . | . | . | . | . | . | 1 comes from 0 |
| add 5 | T | T | . | . | . | T | T | . | . | . | . | . | 5 from 0, and 6 from 1 |
| add 11 | T | T | . | . | . | T | T | . | . | . | . | **T** | 11 comes from 0 |
| add 5 | T | T | . | . | . | T | T | . | . | . | T | T | 10 comes from 5 |

Answer: **true**, because cell 11 is reachable. That is the {11} truck against the {1,5,5} truck.

Second run, the reuse detector with the correct downward sweep. Input: `numbers = [1,3]`,
total 4, half 2

| Pass | 0 | 1 | 2 | What happened |
|---|---|---|---|---|
| init | T | . | . | Only 0 is reachable |
| add 1 | T | T | . | Total 2 is checked first, and cell 1 is still false then |
| add 3 | T | T | . | The weight 3 is above 2, so the sweep never runs |

Answer: **false**, which is correct, since the subset sums are only 1, 3 and 4.

Third run, the same input with a buggy upward sweep.

| Pass | 0 | 1 | 2 | What happened |
|---|---|---|---|---|
| init | T | . | . | Only 0 is reachable |
| add 1, total 1 | T | T | . | Cell 1 comes from cell 0 |
| add 1, total 2 | T | T | **T** | Cell 2 reads cell 1, which already spent the 1 |

Answer: **true**, which is wrong. Run `[1,3]` mentally every time you write this loop.

**Same pattern, small change (submit these on LeetCode too)**

- **LC 494 — Target Sum**, which reduces to subset-sum with the target `(total + S) / 2`. Let
  `positives` be the numbers you give a plus sign, and let the rest be the negatives. Two facts
  hold. First, `sum(positives) + sum(negatives) = total`. Second,
  `sum(positives) - sum(negatives) = S`. Add the two lines and the negatives cancel, giving
  `2 * sum(positives) = total + S`. So the target is `sum(positives) = (total + S) / 2`.
  Two checks fall straight out of that formula. Parity: `total + S` must be even, or the target
  is not a whole number. Range: `|S|` must be at most `total`, or the target is negative or
  above the total. Then count subsets that hit the target, with `+=` in place of the boolean:
  ```java
  public int findTargetSumWays(int[] numbers, int S) {
      int total = 0;
      for (int v : numbers) total += v;
      if (Math.abs(S) > total) return 0;         // out of range even with all one sign
      if ((total + S) % 2 != 0) return 0;        // parity: the target must be a whole number
      final int target = (total + S) / 2;        // never negative, given the range check

      int[] waysToMake = new int[target + 1];
      waysToMake[0] = 1;                         // one way to make 0: pick nothing
      for (int value : numbers)
          for (int t = target; t >= value; --t)  // DOWNWARD: each number used once
              waysToMake[t] += waysToMake[t - value];
      return waysToMake[target];
  }
  ```
  A zero in the input needs no special case. With `value == 0` the sweep does
  `waysToMake[t] += waysToMake[t]`, which doubles every count. That is exactly right, since a
  zero can take either sign.
- **LC 1049 — Last Stone Weight II**, the same problem in disguise. Smashing two stones is just
  giving one a plus sign and the other a minus sign. So the leftover weight is
  `total - 2 * sum(positives)`. Minimise it by making `sum(positives)` as large as possible
  while staying at or below `total / 2`. Run the same reachability DP up to `total / 2`, then
  walk down from the half and return `total - 2 * t` at the first reachable `t`. Identical loop,
  different read-out.
- **LC 2035 — Partition Array Into Two Arrays to Minimize Sum Difference**: now you must take
  exactly n of 2n elements, so plain subset-sum is not enough. Split the array into two halves
  and enumerate all subsets of each half, bucketed by how many elements they took. Sort each
  bucket. For each count `k`, pair every left sum with the nearest right sum from bucket `n - k`
  via `lowerBound`, checking the neighbour below it too. With n at most 15 this is fast.

---

## Q4. Count the ordered ways to climb to a total · LC 377 — Combination Sum IV

**The problem (as an interviewer would say it)**
A staircase machine accepts a few fixed step sizes and you may use each size as often as you
like. You want to travel an exact total distance. Two runs differ when the order of the steps
differs, so a 1 then a 2 is not the same run as a 2 then a 1. Count the distinct runs that hit
the total exactly.

**Input / Output**
- Input: `numbers` (array of distinct positive ints), `target` (int)
- Output: the number of ordered sequences summing to exactly `target`
- Constraints: 1 <= n <= 200, 1 <= numbers[i] <= 1000, 1 <= target <= 1000

**Example**
```
Input:  numbers = [1,2,3], target = 4
Output: 7
Why:    (1,1,1,1) (1,1,2) (1,2,1) (2,1,1) (2,2) (1,3) (3,1).
```

**How to recognise it (under 2 minutes)**
- The title says combinations, but the examples count orders. Trust the examples.
- Order matters plus unlimited reuse -> the target goes in the outer loop.
- "how many" -> counting DP, so add.
- It is LC 518 with the loops swapped, and saying that sentence is the recognition.
- Negative step sizes would make the count infinite, so ask before assuming.

**The idea in plain words**
Build the totals upward from 1. For one total, ask which step was taken last. Any step size that
fits could be the last one, and the ways to cover the rest are already known. Add those up.
Every ordered run has exactly one last step, so nothing is counted twice.

*Key insight:* the final answer fits in a signed 32-bit int, but the middle cells do not. Store
the counts as unsigned, where wraparound is defined behaviour and the wrapped values cancel back
to the correct answer.

**Approach step by step**
1. Make `waysToMake` of size `target + 1`, filled with 0.
2. Set `waysToMake[0] = 1` for the empty run.
3. Loop the total from 1 up to the target in the outer loop.
4. Inside, loop over the step sizes.
5. Skip a step larger than the total, then add `waysToMake[total - value]`.
6. Return the final cell, cast back to `int`.

**Complexity**
- Time: O(target * number of step sizes).
- Space: O(target) for the table.

**Edge cases to say out loud**
- `target == 0` -> 1, the empty run, matching LC 518's base cell.
- Every step size above the target -> 0.
- `numbers = [1]` -> 1 for any target, since only one run exists.
- `numbers = [1,2]` with `target = 3` -> 3, while LC 518 says 2 on the same input.
- `numbers = [3,33,333,3333]` with `target = 10000` -> 0, and this is the case that punishes a
  signed accumulator.
- Step sizes are distinct here, and duplicates would double-count.
- Follow-up: with negatives allowed the count is infinite, because a plus-x and minus-x pair can
  repeat forever. You would need a length cap, making it a two-dimensional table.

**Java solution**
`waysToMake[total]` means the number of ordered step sequences that add up to exactly `total`.

```java
class Solution {
    public int combinationSum4(int[] numbers, int target) {
        // Middle cells can pass Integer.MAX_VALUE even though the final answer fits in int.
        // Java int overflow wraps silently (defined behaviour, like C++ unsigned), and
        // the wrap cancels out, so plain int is fine here.
        int[] waysToMake = new int[target + 1];
        waysToMake[0] = 1;                        // one empty run makes 0

        for (int total = 1; total <= target; ++total) {   // TARGET OUTER -> order matters
            for (int value : numbers) {                  // value is the LAST step taken
                if (value > total) continue;
                waysToMake[total] += waysToMake[total - value];
            }
        }
        return waysToMake[target];
    }
}
```

**State-wise dry run**
Input: `numbers = [1,2,3]`, `target = 4`

| total | cells read | dp[0] | dp[1] | dp[2] | dp[3] | dp[4] | What happened |
|---|---|---|---|---|---|---|---|
| init | - | 1 | 0 | 0 | 0 | 0 | One empty run |
| 1 | dp[0] | 1 | 1 | 0 | 0 | 0 | Only the run (1) |
| 2 | dp[1] + dp[0] | 1 | 1 | 2 | 0 | 0 | (1,1) and (2) |
| 3 | dp[2] + dp[1] + dp[0] | 1 | 1 | 2 | 4 | 0 | 2 + 1 + 1 runs |
| 4 | dp[3] + dp[2] + dp[1] | 1 | 1 | 2 | 4 | **7** | 4 + 2 + 1 runs |

Answer: **7**. On this same input LC 518 reports 4, because it merges runs that differ only in
order.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 518 — Coin Change II**: the same body with the coins in the outer loop, which merges runs
  into bundles.
- **LC 2400 — Number of Ways to Reach a Position After Exactly k Steps**: ordered plus-one and
  minus-one steps with a fixed budget. That is the target-outer shape with a second dimension,
  `dp[step][position]`. The closed form is `C(k, (k + d) / 2)` where `d` is the distance. It
  needs the same two checks as LC 494: parity on `k - d`, and range when `d` is above `k`.
- **LC 70 — Climbing Stairs** and **LC 1137 — Tribonacci**: the same target-outer count with a
  fixed step set of {1,2} or {1,2,3}.

---

## Q5. Buy the cheapest set of transit passes · LC 983 — Minimum Cost For Tickets

**The problem (as an interviewer would say it)**
You have a year's travel plan as a sorted list of calendar days. The transit agency sells three
passes: one covering 1 day, one covering 7 consecutive days, and one covering 30 consecutive
days, each at a fixed price. A pass starts on the day you buy it. Find the cheapest way to cover
every planned travel day.

**Input / Output**
- Input: `days` (strictly increasing ints), `costs` (three prices, for 1, 7 and 30 days)
- Output: the smallest total price covering all travel days
- Constraints: 1 <= days.length <= 365, each day in 1..365, three positive costs

**Example**
```
Input:  days = [1,4,6,7,8,20], costs = [2,7,15]
Output: 11
Why:    a 1-day pass on day 1, a 7-day pass on day 2, and a 1-day pass on day 20.
```

**How to recognise it (under 2 minutes)**
- Passes cover a span of days -> knapsack where an item's weight is how many days it covers.
- The table index is the calendar day, not an item index.
- The travel days are sparse -> non-travel days need no purchase.
- Greedy by best price per covered day fails, so mention it and move on.
- Costs are not guaranteed to increase with pass length, so never assume an order.

**The idea in plain words**
Walk the calendar one day at a time and keep the cheapest way to cover every travel day so far.
On a day with no travel, buying nothing is never worse, so copy yesterday's value. On a travel
day, some pass must cover it. That pass started at the latest today, or 6 days ago, or 29 days
ago. Each choice costs its price plus the cheapest cover up to the day before the pass began.

*Key insight:* stop the loop at the final travel day. Days after it never need covering, and the
copy-forward rule carries any long gap for free.

**Approach step by step**
1. Mark which calendar days are travel days.
2. Make `minCost` over days 0 up to the last travel day, with `minCost[0] = 0`.
3. For a non-travel day, copy the previous day's value and continue.
4. For a travel day, price all three passes.
5. Each price is the pass cost plus `minCost` at the day before the pass started, clamped at 0.
6. Take the smallest of the three, then return the last cell.

**Complexity**
- Time: O(last travel day) because each calendar day does constant work.
- Space: O(last travel day) for the table.
- The index-space variant below is O(n log n) in the number of travel days, which answers "what
  if the plan spanned ten years".

**Edge cases to say out loud**
- One travel day -> the cheapest of the three prices, which may well be the 30-day pass.
- A pass reaching before day 1 -> clamp the lookup at 0, or the read goes out of bounds.
- Wide gaps, `days = [1,365]` -> the copy-forward rule carries the value, and two 1-day passes
  win.
- One 30-day pass covering everything -> found through the clamped lookup at day 0.
- Travel days are strictly increasing, so no dedupe is needed.
- All costs are positive, so buying more can never reduce the total.

**Java solution**
`minCost[day]` means the cheapest total price that covers every travel day up to and including
`day`.

```java
class Solution {
    public int mincostTickets(int[] days, int[] costs) {
        final int lastDay = days[days.length - 1];   // never plan past the final travel day

        boolean[] travelling = new boolean[lastDay + 1];
        for (int day : days) travelling[day] = true;

        int[] minCost = new int[lastDay + 1];        // minCost[d]: cheapest cover through day d

        for (int day = 1; day <= lastDay; ++day) {
            if (!travelling[day]) {
                minCost[day] = minCost[day - 1];     // no travel today, so buy nothing
                continue;
            }
            minCost[day] = Math.min(priceWithPass(minCost, day, 1,  costs[0]),
                           Math.min(priceWithPass(minCost, day, 7,  costs[1]),
                                    priceWithPass(minCost, day, 30, costs[2])));
        }
        return minCost[lastDay];
    }

    private int priceWithPass(int[] minCost, int day, int passLength, int passPrice) {
        int dayBeforePass = Math.max(0, day - passLength);   // the pass may start before day 1
        return minCost[dayBeforePass] + passPrice;
    }

    // ---------- Variant: one cell per travel day, so the calendar length stops mattering ----
    public int mincostTicketsIndexed(int[] days, int[] costs) {
        final int n = days.length;
        final int[] passLength = {1, 7, 30};

        int[] minCost = new int[n + 1];   // minCost[i]: cheapest cover of the first i days
        Arrays.fill(minCost, Integer.MAX_VALUE);
        minCost[0] = 0;

        for (int i = 0; i < n; ++i) {
            for (int pass = 0; pass < 3; ++pass) {
                // A pass bought on days[i] covers up to days[i] + length - 1, so jump
                // straight to the first travel day it does not cover.
                int firstDayNotCovered = days[i] + passLength[pass];
                int nextIndex = lowerBound(days, firstDayNotCovered);
                minCost[nextIndex] = Math.min(minCost[nextIndex], minCost[i] + costs[pass]);
            }
        }
        return minCost[n];
    }

    // First index with days[index] >= target (days.length if none).
    private int lowerBound(int[] arr, int target) {
        int lo = 0, hi = arr.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (arr[mid] < target) lo = mid + 1;
            else                   hi = mid;
        }
        return lo;
    }
}
```

**State-wise dry run**
Input: `days = [1,4,6,7,8,20]`, `costs = [2,7,15]`

| day | travel? | 1-day option | 7-day option | 30-day option | minCost[day] | What happened |
|---|---|---|---|---|---|---|
| 0 | - | - | - | - | 0 | Base cell |
| 1 | yes | 0 + 2 = 2 | 0 + 7 = 7 | 0 + 15 = 15 | 2 | One 1-day pass |
| 2 | no | - | - | - | 2 | Copy forward |
| 3 | no | - | - | - | 2 | Copy forward |
| 4 | yes | 2 + 2 = 4 | 0 + 7 = 7 | 0 + 15 = 15 | 4 | A second 1-day pass |
| 5 | no | - | - | - | 4 | Copy forward |
| 6 | yes | 4 + 2 = 6 | 0 + 7 = 7 | 0 + 15 = 15 | 6 | A third 1-day pass, still cheapest |
| 7 | yes | 6 + 2 = 8 | 0 + 7 = 7 | 0 + 15 = 15 | 7 | The 7-day pass finally wins |
| 8 | yes | 7 + 2 = 9 | 2 + 7 = 9 | 0 + 15 = 15 | 9 | A tie, both worth 9 |
| 9 | no | - | - | - | 9 | Copy forward |
| 10 | no | - | - | - | 9 | Copy forward |
| 11 | no | - | - | - | 9 | Copy forward |
| 12 | no | - | - | - | 9 | Copy forward |
| 13 | no | - | - | - | 9 | Copy forward |
| 14 | no | - | - | - | 9 | Copy forward |
| 15 | no | - | - | - | 9 | Copy forward |
| 16 | no | - | - | - | 9 | Copy forward |
| 17 | no | - | - | - | 9 | Copy forward |
| 18 | no | - | - | - | 9 | Copy forward |
| 19 | no | - | - | - | 9 | Copy forward |
| 20 | yes | 9 + 2 = 11 | 9 + 7 = 16 | 0 + 15 = 15 | **11** | A 1-day pass closes it out |

Answer: **11**. The plan behind it is a 1-day pass on day 1, then a 7-day pass starting day 2
that sweeps up travel days 4, 6, 7 and 8, then a 1-day pass on day 20. Day 7 is the row to
notice, where the 7-day option first beats stacking 1-day passes, and that saving rides forward
through the copied days.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 2140 — Solving Questions With Brainpower**: the same "pay now, then jump past what you
  consumed" shape. LC 983 jumps by a pass length and LC 2140 jumps by a brainpower value. Both
  are cleanest written as "from state i, pick an item, land on a state past i".
- **LC 1235 — Maximum Profit in Job Scheduling**: the same forward-jump idea with intervals, so
  sort by end time and binary search for the last compatible job.

---

## 60-second recap

```text
+--------------------------------------------------------------------------+
| KNAPSACK FAMILY - Day 17                                                 |
|                                                                          |
| LOOP ORDER (the whole day):                                              |
|   coins  OUTER + total UP    -> unlimited copies, BUNDLES     LC 518     |
|   coins  OUTER + total DOWN  -> each item once,  BUNDLES      LC 416 494 |
|                                                               LC 1049    |
|   target OUTER + inner items -> ORDERED sequences             LC 377     |
|   a minimum objective (LC 322) is order-free; only counts care           |
|   proof: coins {1,2} with amount 3 gives 518 = 2 and 377 = 3             |
|   the split is one read: dp[3] += dp[1] with the value 2                 |
|                                                                          |
| LC 322 fewestCoins[t] = 1 + min over coins of fewestCoins[t - coin]      |
|        marker = amount + 1, never Integer.MAX_VALUE (adding 1 overflows)           |
|        amount 0 -> 0, unreachable -> -1                                  |
|                                                                          |
| LC 518 waysToMake[0] = 1; coins outer, total upward, +=                  |
|        amount 0 -> 1 (the empty bundle)                                   |
|                                                                          |
| LC 416 odd total -> false FIRST; sweep the total DOWNWARD                |
|        bitset<20001> version: reachable |= reachable << weight           |
|        reuse detector: [1,3] must be false                               |
|        LC 494: target = (total + S) / 2, need even sum AND |S| <= total   |
|        LC 1049: minimise total - 2 * best reachable at or below half     |
|                                                                          |
| LC 377 total OUTER, items inner; use unsigned counters                   |
|        [3,33,333,3333] with target 10000 breaks a signed accumulator     |
|                                                                          |
| LC 983 minCost over CALENDAR days; no travel -> copy yesterday           |
|        travel -> min over minCost[max(0, d - {1,7,30})] + costs          |
|        loop to the last travel day only                                  |
|                                                                          |
| ASK FIRST: "is {1,2} the same as {2,1}?" Then name your loop order.      |
+--------------------------------------------------------------------------+
```
