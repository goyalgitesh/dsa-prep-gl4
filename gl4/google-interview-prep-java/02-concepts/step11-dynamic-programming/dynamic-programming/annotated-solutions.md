# Annotated DP Solutions with Inline Visualization

Eight key dynamic programming problems with heavily commented code, visual DP table construction, and complete dry runs showing exactly how each cell is computed.

---

## 1. House Robber (LC 198)

### Problem
Given an array of non-negative integers representing money at each house, find the maximum amount you can rob without robbing two adjacent houses.

### Visual Example
```
Houses:    [2, 7, 9, 3, 1]
Indices:    0  1  2  3  4

Decision at each house: INCLUDE (rob this house) or EXCLUDE (skip it)

House 0: Rob 2        → best so far = 2
House 1: Rob 7 (skip 2) or skip 7 (keep 2) → max(7, 2) = 7
House 2: Rob 9+2=11 or skip (keep 7) → max(11, 7) = 11
House 3: Rob 3+7=10 or skip (keep 11) → max(10, 11) = 11
House 4: Rob 1+11=12 or skip (keep 11) → max(12, 11) = 12
```

### State Definition (Plain English)
`dp[i]` = the maximum money we can rob considering houses 0 through i (we may or may not rob house i itself).

### Recurrence (Plain English)
At each house i, we have two choices:
- **Include house i**: Take nums[i] plus the best we could do up to house i-2 (since we cannot rob adjacent).
- **Exclude house i**: The best we could do up to house i-1 remains unchanged.

`dp[i] = max(dp[i-1], dp[i-2] + nums[i])`

### Heavily Commented Java

```java
class Solution {
    public int rob(int[] nums) {
        int n = nums.length;
        if (n == 0) return 0;
        if (n == 1) return nums[0];

        // dp[i] represents the maximum money robbed from houses 0..i
        int[] dp = new int[n];

        // Base case 1: Only one house available, rob it
        dp[0] = nums[0];

        // Base case 2: Two houses available, rob the richer one
        // We can't rob both (adjacent), so pick the max
        dp[1] = Math.max(nums[0], nums[1]);

        for (int i = 2; i < n; i++) {
            // CHOICE 1 (INCLUDE): Rob house i.
            //   If we rob house i, we get nums[i] money.
            //   But we CANNOT rob house i-1 (adjacent constraint).
            //   So the best prior result we can use is dp[i-2].
            //   Total if we include = dp[i-2] + nums[i]
            int include = dp[i - 2] + nums[i];

            // CHOICE 2 (EXCLUDE): Skip house i.
            //   We don't rob house i, so we keep whatever was
            //   the best answer up to house i-1.
            //   Total if we exclude = dp[i-1]
            int exclude = dp[i - 1];

            // Take the better of the two choices
            dp[i] = Math.max(include, exclude);
        }

        // The answer is the best we can do considering all houses
        return dp[n - 1];
    }
}
```

### DRY RUN

```
Input: nums = [2, 7, 9, 3, 1]

Step-by-step DP table construction:

Index:      0    1    2    3    4
nums:       2    7    9    3    1
           ─────────────────────────
dp:       [ 2    7   11   11   12 ]

Detailed trace:
┌───────┬──────────────────────────────────────────────────────────────┐
│ i = 0 │ dp[0] = nums[0] = 2  (base case: only house 0)             │
├───────┼──────────────────────────────────────────────────────────────┤
│ i = 1 │ dp[1] = max(nums[0], nums[1]) = max(2, 7) = 7              │
│       │ (base case: best of first two houses)                        │
├───────┼──────────────────────────────────────────────────────────────┤
│ i = 2 │ include = dp[0] + nums[2] = 2 + 9 = 11                     │
│       │ exclude = dp[1] = 7                                          │
│       │ dp[2] = max(11, 7) = 11  ← rob houses 0 and 2              │
├───────┼──────────────────────────────────────────────────────────────┤
│ i = 3 │ include = dp[1] + nums[3] = 7 + 3 = 10                     │
│       │ exclude = dp[2] = 11                                         │
│       │ dp[3] = max(10, 11) = 11  ← still best to rob 0,2          │
├───────┼──────────────────────────────────────────────────────────────┤
│ i = 4 │ include = dp[2] + nums[4] = 11 + 1 = 12                    │
│       │ exclude = dp[3] = 11                                         │
│       │ dp[4] = max(12, 11) = 12  ← rob houses 0, 2, and 4         │
└───────┴──────────────────────────────────────────────────────────────┘

Answer: dp[4] = 12 (rob houses at indices 0, 2, 4 → 2+9+1=12)
```

---

## 2. Coin Change (LC 322)

### Problem
Given coins of different denominations and a total amount, find the fewest number of coins needed to make up that amount. Return -1 if not possible.

### Visual Example
```
Coins: [1, 3, 4], Amount: 6

For each amount 0..6, find minimum coins needed:
Amount 0: 0 coins (base case)
Amount 1: use coin 1 → dp[0]+1 = 1
Amount 2: use coin 1 → dp[1]+1 = 2
Amount 3: use coin 3 → dp[0]+1 = 1  (better than coin 1 → dp[2]+1 = 3)
Amount 4: use coin 4 → dp[0]+1 = 1  (better than coin 3 → dp[1]+1 = 2)
Amount 5: use coin 4 → dp[1]+1 = 2  (better than coin 3 → dp[2]+1 = 3)
Amount 6: use coin 3 → dp[3]+1 = 2  (3+3=6, 2 coins!)
```

### State Definition (Plain English)
`dp[amount]` = the minimum number of coins needed to make exactly `amount` cents.

### Recurrence (Plain English)
For each amount, try every coin denomination. If the coin value does not exceed the amount, then using that coin means we need 1 coin plus the optimal solution for the remaining amount.

`dp[amount] = min over all coins c where c <= amount: (dp[amount - c] + 1)`

### Heavily Commented Java

```java
class Solution {
    public int coinChange(int[] coins, int amount) {
        // dp[i] = minimum coins to make amount i
        // Initialize with amount+1 (an impossible value acting as infinity)
        // Why amount+1? Because the max coins needed is at most 'amount'
        // (using all 1-cent coins), so amount+1 means "not achievable yet"
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, amount + 1);

        // Base case: 0 coins needed to make amount 0
        dp[0] = 0;

        // Fill dp table for each amount from 1 to target
        for (int i = 1; i <= amount; i++) {
            // Try every coin denomination
            for (int coin : coins) {
                // Only consider this coin if it doesn't exceed current amount
                if (coin <= i) {
                    // If we use this coin:
                    //   - We spend 1 coin (the current coin)
                    //   - We still need to make (i - coin) with minimum coins
                    //   - Total = dp[i - coin] + 1
                    // Keep the minimum across all coin choices
                    dp[i] = Math.min(dp[i], dp[i - coin] + 1);
                }
            }
        }

        // If dp[amount] was never updated from infinity, it's impossible
        return dp[amount] > amount ? -1 : dp[amount];
    }
}
```

### DRY RUN

```
Input: coins = [1, 3, 4], amount = 6

Step-by-step showing how each coin updates dp[i]:

Amount:     0    1    2    3    4    5    6
           ──────────────────────────────────
Initial:  [ 0   INF  INF  INF  INF  INF  INF ]  (INF = 7 here, since amount+1=7)

i=1: coin=1: dp[1] = min(INF, dp[1-1]+1) = min(INF, 0+1) = 1
     coin=3: 3>1, skip
     coin=4: 4>1, skip
dp:   [ 0    1   INF  INF  INF  INF  INF ]

i=2: coin=1: dp[2] = min(INF, dp[2-1]+1) = min(INF, 1+1) = 2
     coin=3: 3>2, skip
     coin=4: 4>2, skip
dp:   [ 0    1    2   INF  INF  INF  INF ]

i=3: coin=1: dp[3] = min(INF, dp[3-1]+1) = min(INF, 2+1) = 3
     coin=3: dp[3] = min(3,   dp[3-3]+1) = min(3, 0+1)   = 1  ← better!
     coin=4: 4>3, skip
dp:   [ 0    1    2    1   INF  INF  INF ]

i=4: coin=1: dp[4] = min(INF, dp[4-1]+1) = min(INF, 1+1) = 2
     coin=3: dp[4] = min(2,   dp[4-3]+1) = min(2, 1+1)   = 2  (tie)
     coin=4: dp[4] = min(2,   dp[4-4]+1) = min(2, 0+1)   = 1  ← better!
dp:   [ 0    1    2    1    1   INF  INF ]

i=5: coin=1: dp[5] = min(INF, dp[5-1]+1) = min(INF, 1+1) = 2
     coin=3: dp[5] = min(2,   dp[5-3]+1) = min(2, 2+1)   = 2  (no improvement)
     coin=4: dp[5] = min(2,   dp[5-4]+1) = min(2, 1+1)   = 2  (tie)
dp:   [ 0    1    2    1    1    2   INF ]

i=6: coin=1: dp[6] = min(INF, dp[6-1]+1) = min(INF, 2+1) = 3
     coin=3: dp[6] = min(3,   dp[6-3]+1) = min(3, 1+1)   = 2  ← better!
     coin=4: dp[6] = min(2,   dp[6-4]+1) = min(2, 2+1)   = 2  (no improvement)
dp:   [ 0    1    2    1    1    2    2  ]

Final dp table:
Amount:  0  1  2  3  4  5  6
Coins:  [0  1  2  1  1  2  2]

Answer: dp[6] = 2 (use two coins: 3 + 3 = 6)
```

---

## 3. Longest Increasing Subsequence (LC 300)

### Problem
Given an integer array, return the length of the longest strictly increasing subsequence.

### Visual Example
```
nums = [10, 9, 2, 5, 3, 7, 101, 18]

The LIS is [2, 3, 7, 101] or [2, 5, 7, 101] → length 4

O(n^2) approach: for each element, check all prior elements
O(n log n) approach: maintain a "tails" array using patience sorting
```

### State Definition (Plain English)

**O(n^2) DP:**
`dp[i]` = length of the longest increasing subsequence that ends at index i.

**O(n log n) Patience Sort:**
`tails[i]` = the smallest tail element among all increasing subsequences of length i+1 found so far.

### Recurrence (Plain English)

**O(n^2):**
For each element at index i, look at all prior elements j < i. If nums[j] < nums[i], then we can extend the subsequence ending at j by appending nums[i].

`dp[i] = max over all j < i where nums[j] < nums[i]: (dp[j] + 1)`

**O(n log n):**
For each new element, binary search in tails to find where it should go:
- If it is larger than all tails, append it (extends longest subsequence).
- Otherwise, replace the first tail that is >= it (keeps smallest possible tail).

### Heavily Commented Java

```java
// ===== APPROACH 1: O(n^2) DP =====
class Solution_N2 {
    public int lengthOfLIS(int[] nums) {
        int n = nums.length;
        // dp[i] = LIS length ending at index i
        // Every element by itself is a subsequence of length 1
        int[] dp = new int[n];
        Arrays.fill(dp, 1);

        int maxLen = 1; // Track global maximum

        for (int i = 1; i < n; i++) {
            // For each element nums[i], check all previous elements
            for (int j = 0; j < i; j++) {
                // Can we extend the subsequence ending at j?
                // Only if nums[j] < nums[i] (strictly increasing)
                if (nums[j] < nums[i]) {
                    // If extending from j gives a longer subsequence
                    // ending at i, update dp[i]
                    dp[i] = Math.max(dp[i], dp[j] + 1);
                }
            }
            // Update global maximum
            maxLen = Math.max(maxLen, dp[i]);
        }

        return maxLen;
    }
}

// ===== APPROACH 2: O(n log n) Patience Sort =====
class Solution_NlogN {
    public int lengthOfLIS(int[] nums) {
        // tails[i] = smallest tail of all increasing subsequences of length i+1
        // Key insight: tails is always sorted in increasing order!
        // This lets us binary search to find where to place each new element.
        // (Array + size counter instead of a growing list.)
        int[] tails = new int[nums.length];
        int size = 0;

        for (int num : nums) {
            // Binary search: find the first element in tails >= num
            // This is the position where num should go
            int lo = 0, hi = size;
            while (lo < hi) {
                int mid = lo + (hi - lo) / 2;
                if (tails[mid] < num) lo = mid + 1;
                else hi = mid;
            }

            if (lo == size) {
                // num is larger than all tails
                // → It extends the longest subsequence found so far
                // → Append to tails (new longest length discovered)
                tails[size++] = num;
            } else {
                // Found a tail that is >= num
                // → Replace it with num (smaller tail is always better,
                //   as it leaves more room for future elements to extend)
                tails[lo] = num;
            }
        }

        // The length of tails IS the length of the LIS
        // (Note: tails itself is NOT necessarily a valid subsequence,
        //  but its LENGTH equals the LIS length)
        return size;
    }
}
```

### DRY RUN

```
Input: nums = [10, 9, 2, 5, 3, 7, 101, 18]

═══════════════════════════════════════════════════════════
APPROACH 1: O(n^2) DP Table
═══════════════════════════════════════════════════════════

Index:    0    1    2    3    4    5    6    7
nums:    10    9    2    5    3    7  101   18
        ──────────────────────────────────────────
dp:    [  1    1    1    2    2    3    4    4 ]

Trace:
i=0: dp[0]=1 (base, no prior elements)
i=1: j=0: nums[0]=10 > nums[1]=9, can't extend. dp[1]=1
i=2: j=0: 10>2, skip. j=1: 9>2, skip. dp[2]=1
i=3: j=0: 10>5, skip. j=1: 9>5, skip.
     j=2: 2<5, dp[3]=max(1, dp[2]+1)=max(1,2)=2  ← extend [2] to [2,5]
i=4: j=0: 10>3, skip. j=1: 9>3, skip.
     j=2: 2<3, dp[4]=max(1, dp[2]+1)=max(1,2)=2  ← extend [2] to [2,3]
     j=3: 5>3, skip.
i=5: j=0: 10>7, skip. j=1: 9>7, skip.
     j=2: 2<7, dp[5]=max(1, dp[2]+1)=2
     j=3: 5<7, dp[5]=max(2, dp[3]+1)=max(2,3)=3  ← extend [2,5] to [2,5,7]
     j=4: 3<7, dp[5]=max(3, dp[4]+1)=max(3,3)=3  (tie)
i=6: j=0..5: all < 101
     Best: dp[6]=max(..., dp[5]+1)=4  ← extend [2,5,7] to [2,5,7,101]
i=7: j=0..5 checked, best from j=5: 7<18, dp[7]=max(.., dp[5]+1)=4
     j=6: 101>18, skip.

Answer: max(dp) = 4

═══════════════════════════════════════════════════════════
APPROACH 2: O(n log n) Patience Sort - Tails Array Evolution
═══════════════════════════════════════════════════════════

Processing each element:

num=10: tails=[], 10>all → append.        tails=[10]        LIS len=1
num=9:  lowerBound(9) → pos 0 (10>=9)
        Replace tails[0].                  tails=[9]         LIS len=1
num=2:  lowerBound(2) → pos 0 (9>=2)
        Replace tails[0].                  tails=[2]         LIS len=1
num=5:  lowerBound(5) → end (2<5)
        Append.                            tails=[2,5]       LIS len=2
num=3:  lowerBound(3) → pos 1 (5>=3)
        Replace tails[1].                  tails=[2,3]       LIS len=2
num=7:  lowerBound(7) → end (3<7)
        Append.                            tails=[2,3,7]     LIS len=3
num=101: lowerBound(101) → end (7<101)
        Append.                            tails=[2,3,7,101] LIS len=4
num=18: lowerBound(18) → pos 3 (101>=18)
        Replace tails[3].                  tails=[2,3,7,18]  LIS len=4

Final tails = [2, 3, 7, 18], length = 4

Answer: 4
```

---

## 4. Edit Distance (LC 72)

### Problem
Given two strings word1 and word2, return the minimum number of operations (insert, delete, replace) to convert word1 into word2.

### Visual Example
```
word1 = "horse", word2 = "ros"

Transformations: horse → rorse (replace h with r)
                 rorse → rose  (delete r at index 2)
                 rose  → ros   (delete e)
Total: 3 operations
```

### State Definition (Plain English)
`dp[i][j]` = the minimum number of edit operations to convert the first i characters of word1 into the first j characters of word2.

### Recurrence (Plain English)
If characters match (word1[i-1] == word2[j-1]):
- No operation needed, carry forward diagonal: `dp[i][j] = dp[i-1][j-1]`

If characters differ:
- **Replace** word1[i-1] with word2[j-1]: cost = `dp[i-1][j-1] + 1`
- **Delete** word1[i-1]: cost = `dp[i-1][j] + 1`
- **Insert** word2[j-1] after position i: cost = `dp[i][j-1] + 1`
- Take the minimum of all three.

### Heavily Commented Java

```java
class Solution {
    public int minDistance(String word1, String word2) {
        int m = word1.length(); // length of source word
        int n = word2.length(); // length of target word

        // dp[i][j] = min edits to convert word1[0..i-1] to word2[0..j-1]
        // Size is (m+1) x (n+1) to include empty string cases
        int[][] dp = new int[m + 1][n + 1];

        // Base case: converting word1[0..i-1] to empty string ""
        // requires i deletions
        for (int i = 0; i <= m; i++) {
            dp[i][0] = i; // delete all i characters
        }

        // Base case: converting empty string "" to word2[0..j-1]
        // requires j insertions
        for (int j = 0; j <= n; j++) {
            dp[0][j] = j; // insert all j characters
        }

        // Fill the table row by row
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                // Compare current characters (1-indexed dp, 0-indexed strings)
                if (word1.charAt(i - 1) == word2.charAt(j - 1)) {
                    // Characters match! No operation needed.
                    // Just carry forward the result from converting
                    // word1[0..i-2] to word2[0..j-2]
                    dp[i][j] = dp[i - 1][j - 1];
                } else {
                    // Characters don't match. Try all three operations:
                    //
                    // 1. REPLACE word1[i-1] with word2[j-1]:
                    //    After replacing, we've matched position j,
                    //    and we need dp[i-1][j-1] edits for the rest.
                    //    Cost = dp[i-1][j-1] + 1
                    //
                    // 2. DELETE word1[i-1]:
                    //    We remove a character from word1, so now we
                    //    need to convert word1[0..i-2] to word2[0..j-1].
                    //    Cost = dp[i-1][j] + 1
                    //
                    // 3. INSERT word2[j-1] into word1:
                    //    After inserting, we've matched position j,
                    //    but word1[0..i-1] still needs to match word2[0..j-2].
                    //    Cost = dp[i][j-1] + 1

                    dp[i][j] = 1 + Math.min(
                        dp[i - 1][j - 1],                    // replace
                        Math.min(dp[i - 1][j],               // delete
                                 dp[i][j - 1])               // insert
                    );
                }
            }
        }

        return dp[m][n];
    }
}
```

### DRY RUN

```
Input: word1 = "horse", word2 = "ros"

2D DP Table (rows = word1 chars, cols = word2 chars):

           ""   r    o    s
     ""  [ 0    1    2    3  ]
      h  [ 1    1    2    3  ]  ← h!=r, min(diag+1, up+1, left+1) = min(0+1, 0+1, 1+1) = 1
      o  [ 2    2    1    2  ]  ← o==o at [2][2], take diagonal = 1
      r  [ 3    2    2    2  ]  ← r==r at [3][1], take diagonal = 2
      s  [ 4    3    3    2  ]  ← s==s at [4][3], take diagonal = 2
      e  [ 5    4    4    3  ]  ← e!=s, min(diag+1, up+1, left+1) = min(2+1, 2+1, 4+1) = 3

Detailed cell-by-cell trace (selected key cells):

dp[1][1]: word1[0]='h', word2[0]='r' → h != r
          replace: dp[0][0]+1 = 0+1 = 1
          delete:  dp[0][1]+1 = 1+1 = 2
          insert:  dp[1][0]+1 = 1+1 = 2
          dp[1][1] = min(1,2,2) = 1

dp[2][2]: word1[1]='o', word2[1]='o' → o == o
          dp[2][2] = dp[1][1] = 1  (no operation, take diagonal)

dp[3][1]: word1[2]='r', word2[0]='r' → r == r
          dp[3][1] = dp[2][0] = 2  (no operation, take diagonal)

dp[3][2]: word1[2]='r', word2[1]='o' → r != o
          replace: dp[2][1]+1 = 2+1 = 3
          delete:  dp[2][2]+1 = 1+1 = 2
          insert:  dp[3][1]+1 = 2+1 = 3
          dp[3][2] = min(3,2,3) = 2

dp[4][3]: word1[3]='s', word2[2]='s' → s == s
          dp[4][3] = dp[3][2] = 2  (no operation, take diagonal)

dp[5][3]: word1[4]='e', word2[2]='s' → e != s
          replace: dp[4][2]+1 = 3+1 = 4  ... wait, let me recompute:
          replace: dp[4][2]+1 = 3+1 = 4
          delete:  dp[4][3]+1 = 2+1 = 3
          insert:  dp[5][2]+1 = 4+1 = 5
          dp[5][3] = min(4,3,5) = 3

Answer: dp[5][3] = 3 (replace h→r, delete second r, delete e)
```

---

## 5. Partition Equal Subset Sum (LC 416)

### Problem
Given a non-empty array of positive integers, determine if the array can be partitioned into two subsets such that the sum of elements in both subsets is equal.

### Visual Example
```
nums = [1, 5, 11, 5]
Total sum = 22, target = 22/2 = 11

Can we find a subset that sums to 11?
- {11} = 11 ✓  → other subset {1, 5, 5} = 11 ✓

This is essentially a 0/1 knapsack: can we fill a "knapsack" of capacity 11?
```

### State Definition (Plain English)
`dp[j]` = true if we can form sum j using some subset of the elements we have processed so far.

### Recurrence (Plain English)
For each number num, update dp from right to left (to avoid using same element twice):
- `dp[j] = dp[j] OR dp[j - num]`
- Meaning: sum j is achievable if it was already achievable (without this num) OR if (j - num) was achievable (and we add this num).

### Heavily Commented Java

```java
class Solution {
    public boolean canPartition(int[] nums) {
        int totalSum = 0;
        for (int num : nums) totalSum += num;

        // If total is odd, impossible to split into two equal halves
        if (totalSum % 2 != 0) return false;

        int target = totalSum / 2;

        // dp[j] = can we form sum j from the elements seen so far?
        // This is a 1D knapsack: we use boolean instead of value
        boolean[] dp = new boolean[target + 1];

        // Base case: sum of 0 is always achievable (empty subset)
        dp[0] = true;

        // Process each number one by one
        for (int num : nums) {
            // CRITICAL: iterate from RIGHT to LEFT
            // Why? Because we process each num only once (0/1 knapsack).
            // If we went left-to-right, dp[j-num] might already reflect
            // using 'num' in this round, effectively using it multiple times.
            // Right-to-left ensures dp[j-num] is from the PREVIOUS round.
            for (int j = target; j >= num; j--) {
                // dp[j] becomes true if:
                // 1. It was already true (we could form sum j without this num), OR
                // 2. dp[j-num] was true (we could form j-num, and adding num gives j)
                dp[j] = dp[j] || dp[j - num];
            }
        }

        // Can we form exactly the target sum?
        return dp[target];
    }
}
```

### DRY RUN

```
Input: nums = [1, 5, 11, 5], total = 22, target = 11

dp array evolution (T=true, .=false):

Index:       0  1  2  3  4  5  6  7  8  9  10  11
            ─────────────────────────────────────────
Initial:   [ T  .  .  .  .  .  .  .  .  .   .   . ]

After num=1 (iterate j=11 down to 1):
  j=1: dp[1] = dp[1] || dp[1-1] = F || dp[0] = F || T = T
dp:        [ T  T  .  .  .  .  .  .  .  .   .   . ]
            ↑  ↑
           (0)(+1)  → can form sums {0, 1}

After num=5 (iterate j=11 down to 5):
  j=6: dp[6] = dp[6] || dp[6-5] = F || dp[1] = F || T = T
  j=5: dp[5] = dp[5] || dp[5-5] = F || dp[0] = F || T = T
dp:        [ T  T  .  .  .  T  T  .  .  .   .   . ]
                          (+5)(1+5) → can form sums {0, 1, 5, 6}

After num=11 (iterate j=11 down to 11):
  j=11: dp[11] = dp[11] || dp[11-11] = F || dp[0] = F || T = T  ← FOUND IT!
dp:        [ T  T  .  .  .  T  T  .  .  .   .   T ]
                                                 (+11) → can form sum 11!

(We could stop here, but let's continue for completeness)

After num=5 (iterate j=11 down to 5):
  j=11: dp[11] = T || dp[6] = T || T = T  (already true)
  j=10: dp[10] = F || dp[5] = F || T = T
  j=6:  dp[6]  = T (already true)
  j=5:  dp[5]  = T (already true)
dp:        [ T  T  .  .  .  T  T  .  .  .   T   T ]

Answer: dp[11] = true → partition is possible
        One valid partition: {11} and {1, 5, 5}
```

---

## 6. Word Break (LC 139)

### Problem
Given a string s and a dictionary of words, determine if s can be segmented into a space-separated sequence of one or more dictionary words.

### Visual Example
```
s = "leetcode", wordDict = ["leet", "code"]

Check positions left to right:
Position 0: start of string (true by default)
Position 4: s[0..3] = "leet" is in dict AND dp[0]=true → dp[4]=true
Position 8: s[4..7] = "code" is in dict AND dp[4]=true → dp[8]=true

Result: dp[8] = true → "leet code" is a valid segmentation
```

### State Definition (Plain English)
`dp[i]` = true if the substring s[0..i-1] (first i characters) can be segmented into valid dictionary words.

### Recurrence (Plain English)
`dp[i]` is true if there exists some split point j (0 <= j < i) such that:
1. `dp[j]` is true (the first j characters can be validly segmented), AND
2. `s[j..i-1]` is a word in the dictionary (the remaining portion is a valid word).

### Heavily Commented Java

```java
class Solution {
    public boolean wordBreak(String s, List<String> wordDict) {
        int n = s.length();

        // Convert wordDict to a set for O(1) lookup
        Set<String> dict = new HashSet<>(wordDict);

        // dp[i] = true if s[0..i-1] can be segmented into dict words
        // dp has size n+1; dp[0] represents empty prefix
        boolean[] dp = new boolean[n + 1];

        // Base case: empty string is trivially "segmented"
        dp[0] = true;

        // For each position i (end of a potential segment)
        for (int i = 1; i <= n; i++) {
            // Try every possible split point j
            // j splits s[0..i-1] into s[0..j-1] and s[j..i-1]
            for (int j = 0; j < i; j++) {
                // Two conditions must both be true:
                // 1. dp[j] is true: the prefix s[0..j-1] is valid
                // 2. s[j..i-1] is in the dictionary
                if (dp[j] && dict.contains(s.substring(j, i))) {
                    dp[i] = true;
                    break; // Found one valid split, no need to check more
                }
            }
        }

        // Can the entire string be segmented?
        return dp[n];
    }
}
```

### DRY RUN

```
Input: s = "leetcode", wordDict = ["leet", "code"]

String positions:
Index:  0  1  2  3  4  5  6  7
Char:   l  e  e  t  c  o  d  e

dp array (size 9, representing positions 0..8):

Position: 0    1    2    3    4    5    6    7    8
         ───────────────────────────────────────────
dp:     [ T    F    F    F    T    F    F    F    T ]

Detailed trace:

dp[0] = true (base case: empty prefix)

i=1: Check all j from 0 to 0:
     j=0: dp[0]=T, s[0..0]="l" in dict? NO
     dp[1] = false

i=2: j=0: dp[0]=T, s[0..1]="le" in dict? NO
     j=1: dp[1]=F, skip
     dp[2] = false

i=3: j=0: dp[0]=T, s[0..2]="lee" in dict? NO
     j=1: dp[1]=F, skip
     j=2: dp[2]=F, skip
     dp[3] = false

i=4: j=0: dp[0]=T, s[0..3]="leet" in dict? YES!  ← "leet" found!
     dp[4] = true  (break)

i=5: j=0: dp[0]=T, s[0..4]="leetc" in dict? NO
     j=1..3: dp[j]=F, skip
     j=4: dp[4]=T, s[4..4]="c" in dict? NO
     dp[5] = false

i=6: j=0: dp[0]=T, s[0..5]="leetco" in dict? NO
     j=1..3: dp[j]=F, skip
     j=4: dp[4]=T, s[4..5]="co" in dict? NO
     j=5: dp[5]=F, skip
     dp[6] = false

i=7: j=0: dp[0]=T, s[0..6]="leetcod" in dict? NO
     j=1..3: dp[j]=F, skip
     j=4: dp[4]=T, s[4..6]="cod" in dict? NO
     j=5..6: dp[j]=F, skip
     dp[7] = false

i=8: j=0: dp[0]=T, s[0..7]="leetcode" in dict? NO
     j=1..3: dp[j]=F, skip
     j=4: dp[4]=T, s[4..7]="code" in dict? YES!  ← "code" found!
     dp[8] = true  (break)

Answer: dp[8] = true → "leetcode" = "leet" + "code"

Visual of which positions became true and why:
Position 0: BASE CASE (empty prefix always valid)
Position 4: dp[0]=T AND s[0..3]="leet" is a word  → "leet" | ...
Position 8: dp[4]=T AND s[4..7]="code" is a word  → "leet" | "code"
```

---

## 7. Best Time to Buy and Sell Stock with Cooldown (LC 309)

### Problem
You can buy/sell stocks multiple times, but after selling you must wait one day (cooldown) before buying again. Find maximum profit.

### Visual Example
```
prices = [1, 2, 3, 0, 2]

State machine with 3 states:
  HOLD: You own a stock (bought previously, haven't sold yet)
  SOLD: You just sold a stock today (must cooldown tomorrow)
  REST: You don't own a stock and didn't just sell (can buy tomorrow)

Day 0: price=1  Buy → HOLD profit=-1
Day 1: price=2  Hold → HOLD profit=-1, or Sell → SOLD profit=1
Day 2: price=3  Sell from HOLD → SOLD profit=2
Day 3: price=0  Cooldown (REST), then Buy → HOLD profit=2-0=2
Day 4: price=2  Sell → SOLD profit=2+2=4? Let's trace carefully...
```

### State Definition (Plain English)
Three states at end of day i:
- `hold[i]` = max profit at end of day i if we currently HOLD a stock
- `sold[i]` = max profit at end of day i if we just SOLD a stock today
- `rest[i]` = max profit at end of day i if we are in REST (no stock, didn't sell today)

### Recurrence (Plain English)
State transitions (what can happen on day i):
- `hold[i]`: Either we held from yesterday, OR we were resting yesterday and bought today.
  - `hold[i] = max(hold[i-1], rest[i-1] - prices[i])`
- `sold[i]`: We must have been holding yesterday and sell today.
  - `sold[i] = hold[i-1] + prices[i]`
- `rest[i]`: Either we were resting yesterday (continue rest), OR we sold yesterday (cooldown done).
  - `rest[i] = max(rest[i-1], sold[i-1])`

### Heavily Commented Java

```java
class Solution {
    public int maxProfit(int[] prices) {
        int n = prices.length;
        if (n <= 1) return 0;

        // State variables (only need previous day's values)
        // hold = max profit if we HOLD a stock at end of today
        // sold = max profit if we just SOLD today
        // rest = max profit if we are at REST today (no stock, no sale today)

        // Day 0 initialization:
        int hold = -prices[0];  // Bought on day 0, spent prices[0]
        int sold = 0;           // Can't sell on day 0 without buying first
                                // (impossible state, but 0 works since we take max)
        int rest = 0;           // Do nothing on day 0, profit = 0

        for (int i = 1; i < n; i++) {
            // Save previous values before overwriting
            int prev_hold = hold;
            int prev_sold = sold;
            int prev_rest = rest;

            // HOLD today: either continue holding, or buy today from rest
            // Why rest and not sold? Because after selling we MUST cooldown!
            // So only from REST state can we buy.
            hold = Math.max(prev_hold, prev_rest - prices[i]);

            // SOLD today: must have been holding yesterday, sell today
            // Gain = previous hold profit + today's selling price
            sold = prev_hold + prices[i];

            // REST today: either was resting (do nothing) or was in sold state
            // (sold yesterday, today is the mandatory cooldown → now resting)
            rest = Math.max(prev_rest, prev_sold);
        }

        // At the end, we want maximum profit WITHOUT holding any stock
        // That means either we just sold (sold) or we're resting (rest)
        return Math.max(sold, rest);
    }
}
```

### DRY RUN

```
Input: prices = [1, 2, 3, 0, 2]

State machine transitions at each day:

        ┌──────────────────────────────────────────────────────┐
        │   State Machine:                                     │
        │                                                      │
        │    ┌──────┐  sell   ┌──────┐  cooldown  ┌──────┐   │
        │    │ HOLD │───────→ │ SOLD │──────────→ │ REST │   │
        │    └──────┘         └──────┘            └──────┘   │
        │      ↑ │              ↑                    │ ↑      │
        │      │ │hold          │                buy │ │rest  │
        │      └─┘              └────────────────────┘ └──┘   │
        └──────────────────────────────────────────────────────┘

Day-by-day trace:

Day     Price   hold            sold            rest
─────── ─────── ─────────────── ─────────────── ───────────────
  0       1     -1              0               0
                (buy at 1)      (impossible)    (do nothing)

  1       2     max(-1,         -1+2 = 1        max(0, 0) = 0
                  0-2=-2) = -1  (sell: held→    (rest or cooldown
                (keep holding)   sell at 2)      from prev sold)

  2       3     max(-1,         -1+3 = 2        max(0, 1) = 1
                  0-3=-3) = -1  (sell: held→    (prev sold=1 >
                (keep holding)   sell at 3)      prev rest=0)

  3       0     max(-1,         -1+0 = -1       max(1, 2) = 2
                  1-0=1) = 1    (sell at 0,     (prev sold=2 >
                (buy! rest was   loss)           prev rest=1)
                 1, buy at 0)

  4       2     max(1,          1+2 = 3         max(2, -1) = 2
                  2-2=0) = 1    (sell the stock (keep resting)
                (keep holding)   bought at 0)

Summary table:
Day:    0     1     2     3     4
       ───── ───── ───── ───── ─────
hold:  -1    -1    -1     1     1
sold:   0     1     2    -1     3
rest:   0     0     1     2     2

Answer: max(sold, rest) = max(3, 2) = 3

Interpretation: Buy at price 1 (day 0), sell at price 2 (day 1),
               cooldown (day 2... wait that gives profit 1)
Actually: Buy at 1, sell at 3 (profit 2), cooldown day 3, buy at 0, sell at 2 (profit 2)
          Total = 2 + ... Hmm, let me retrace.

Correct path for profit 3:
- Day 0: Buy at 1 (hold=-1)
- Day 1: Hold (hold=-1)
- Day 2: Sell at 3 (sold=2, profit = 3-1 = 2)
- Day 3: Cooldown → rest (rest=2), then buy at 0 (hold = rest-price = 2-0 = 2)
  Wait, rest happens BEFORE buy in same day? No - let me re-read the trace.
  
  Day 3: hold = max(prev_hold=-1, prev_rest=1 - price=0) = max(-1, 1) = 1
         This means: we were resting (profit 1 from cooldown after day1's sell? No...)
         
Let me retrace more carefully:
- Path giving sold=3 on day 4:
  sold[4] = hold[3] + prices[4] = 1 + 2 = 3
  hold[3] = rest[2] - prices[3] = 1 - 0 = 1
  rest[2] = sold[1] = 1
  sold[1] = hold[0] + prices[1] = -1 + 2 = 1
  hold[0] = -prices[0] = -1

  Decoded: Buy day 0 (cost 1), sell day 1 (gain 2, profit 1),
           cooldown day 2, buy day 3 (cost 0, net profit 1-0=1),
           sell day 4 (gain 2, net profit 1+2=3) ✓

Answer: 3
```

---

## 8. Longest Common Subsequence (LC 1143)

### Problem
Given two strings, return the length of their longest common subsequence. A subsequence is a sequence that appears in the same relative order but not necessarily contiguous.

### Visual Example
```
text1 = "abcde", text2 = "ace"

Common subsequences: "a", "c", "e", "ac", "ae", "ce", "ace"
Longest: "ace" → length 3

Matching:  a b c d e
           ↕   ↕   ↕
           a   c   e
```

### State Definition (Plain English)
`dp[i][j]` = the length of the longest common subsequence of text1[0..i-1] and text2[0..j-1] (first i chars of text1, first j chars of text2).

### Recurrence (Plain English)
If the current characters match (text1[i-1] == text2[j-1]):
- This character is part of the LCS. Take the diagonal + 1: `dp[i][j] = dp[i-1][j-1] + 1`

If they don't match:
- Either skip the current char from text1, or skip from text2, take the better one:
- `dp[i][j] = max(dp[i-1][j], dp[i][j-1])`

### Heavily Commented Java

```java
class Solution {
    public int longestCommonSubsequence(String text1, String text2) {
        int m = text1.length();
        int n = text2.length();

        // dp[i][j] = LCS length of text1[0..i-1] and text2[0..j-1]
        // Row 0 and col 0 represent empty strings → all zeros (base case)
        int[][] dp = new int[m + 1][n + 1];

        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (text1.charAt(i - 1) == text2.charAt(j - 1)) {
                    // Characters match!
                    // This character extends the LCS of the prefixes
                    // without these characters (diagonal cell)
                    dp[i][j] = dp[i - 1][j - 1] + 1;
                } else {
                    // Characters don't match.
                    // The LCS must come from either:
                    //   - Skipping text1[i-1]: use dp[i-1][j] (cell above)
                    //   - Skipping text2[j-1]: use dp[i][j-1] (cell to left)
                    // Take the better of the two
                    dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
                }
            }
        }

        return dp[m][n];
    }
}
```

### DRY RUN

```
Input: text1 = "abcde", text2 = "ace"

2D DP Table with arrows showing where each value came from:
  (↖ = diagonal/match, ← = left, ↑ = up)

           ""   a    c    e
     ""  [ 0    0    0    0  ]
      a  [ 0    1↖   1←   1← ]   a==a at [1][1], diagonal+1 = 0+1 = 1
      b  [ 0    1↑   1↑   1↑ ]   b!=a,c,e everywhere, take max(up,left)
      c  [ 0    1↑   2↖   2← ]   c==c at [3][2], diagonal+1 = 1+1 = 2
      d  [ 0    1↑   2↑   2↑ ]   d!=a,c,e everywhere, take max(up,left)
      e  [ 0    1↑   2↑   3↖ ]   e==e at [5][3], diagonal+1 = 2+1 = 3

Detailed cell-by-cell trace:

dp[1][1]: text1[0]='a', text2[0]='a' → MATCH
          dp[1][1] = dp[0][0] + 1 = 0 + 1 = 1  ↖

dp[1][2]: text1[0]='a', text2[1]='c' → NO MATCH
          dp[1][2] = max(dp[0][2], dp[1][1]) = max(0, 1) = 1  ←

dp[1][3]: text1[0]='a', text2[2]='e' → NO MATCH
          dp[1][3] = max(dp[0][3], dp[1][2]) = max(0, 1) = 1  ←

dp[2][1]: text1[1]='b', text2[0]='a' → NO MATCH
          dp[2][1] = max(dp[1][1], dp[2][0]) = max(1, 0) = 1  ↑

dp[2][2]: text1[1]='b', text2[1]='c' → NO MATCH
          dp[2][2] = max(dp[1][2], dp[2][1]) = max(1, 1) = 1  ↑ (tie)

dp[2][3]: text1[1]='b', text2[2]='e' → NO MATCH
          dp[2][3] = max(dp[1][3], dp[2][2]) = max(1, 1) = 1  ↑ (tie)

dp[3][1]: text1[2]='c', text2[0]='a' → NO MATCH
          dp[3][1] = max(dp[2][1], dp[3][0]) = max(1, 0) = 1  ↑

dp[3][2]: text1[2]='c', text2[1]='c' → MATCH
          dp[3][2] = dp[2][1] + 1 = 1 + 1 = 2  ↖

dp[3][3]: text1[2]='c', text2[2]='e' → NO MATCH
          dp[3][3] = max(dp[2][3], dp[3][2]) = max(1, 2) = 2  ←

dp[4][1]: text1[3]='d', text2[0]='a' → NO MATCH
          dp[4][1] = max(dp[3][1], dp[4][0]) = max(1, 0) = 1  ↑

dp[4][2]: text1[3]='d', text2[1]='c' → NO MATCH
          dp[4][2] = max(dp[3][2], dp[4][1]) = max(2, 1) = 2  ↑

dp[4][3]: text1[3]='d', text2[2]='e' → NO MATCH
          dp[4][3] = max(dp[3][3], dp[4][2]) = max(2, 2) = 2  ↑ (tie)

dp[5][1]: text1[4]='e', text2[0]='a' → NO MATCH
          dp[5][1] = max(dp[4][1], dp[5][0]) = max(1, 0) = 1  ↑

dp[5][2]: text1[4]='e', text2[1]='c' → NO MATCH
          dp[5][2] = max(dp[4][2], dp[5][1]) = max(2, 1) = 2  ↑

dp[5][3]: text1[4]='e', text2[2]='e' → MATCH
          dp[5][3] = dp[4][2] + 1 = 2 + 1 = 3  ↖

Answer: dp[5][3] = 3

Reconstructing the LCS by following arrows from dp[5][3]:
  dp[5][3]=3 ↖ match 'e' → dp[4][2]
  dp[4][2]=2 ↑ → dp[3][2]
  dp[3][2]=2 ↖ match 'c' → dp[2][1]
  dp[2][1]=1 ↑ → dp[1][1]
  dp[1][1]=1 ↖ match 'a' → dp[0][0]

LCS (read matches in order) = "ace"
```

---

## Summary of Patterns

| Problem | DP Type | Space | Time | Key Insight |
|---------|---------|-------|------|-------------|
| House Robber | Linear 1D | O(1)* | O(n) | Include/exclude at each step |
| Coin Change | Unbounded knapsack | O(amount) | O(amount * coins) | Try every coin at each amount |
| LIS | Linear 1D / Binary Search | O(n) | O(n^2) / O(n log n) | Tails array stays sorted |
| Edit Distance | 2D two-string | O(m*n) | O(m*n) | Three operations map to three neighbors |
| Partition Subset | 0/1 Knapsack | O(target) | O(n * target) | Right-to-left prevents reuse |
| Word Break | Linear with substring | O(n) | O(n^2) | Every true position can start new word |
| Stock Cooldown | State machine | O(1)* | O(n) | Transitions encode constraints |
| LCS | 2D two-string | O(m*n) | O(m*n) | Match=diagonal+1, else max(up,left) |

*O(1) with space optimization (only need previous values, not full array)
