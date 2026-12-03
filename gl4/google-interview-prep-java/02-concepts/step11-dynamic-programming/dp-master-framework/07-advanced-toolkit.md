# Toolkit 07 — Advanced DP (Bitmask, Games, Optimizations)

> Covers: bitmask-over-subsets DP (assignment, partition-into-k, TSP/superstring, stickers),
> game theory DP (the difference trick), the optimization catalog (what to do when your
> correct DP is too slow), memo-on-integers, and contribution counting.

---

## 1. Bitmask DP — n ≤ ~20, subsets as states

```java
import java.util.*;

// PATTERN A: dp over subsets, "who's been used".
// LC 698 Partition to K Equal Sum Subsets (also 473 Matchsticks = k fixed at 4).
// dp[mask] = remainder of the CURRENT partial bucket, given `mask` items consumed
//            (-1 = unreachable). Filling buckets one at a time in order removes
//            the k! bucket symmetry.
static boolean canPartitionKSubsets(int[] nums, int k) {
    int total = Arrays.stream(nums).sum();
    if (total % k != 0) return false;
    int target = total / k, n = nums.length;
    Arrays.sort(nums);                              // big first: prunes hard (reverse ascending sort)
    for (int i = 0, j = n - 1; i < j; i++, j--) { int t = nums[i]; nums[i] = nums[j]; nums[j] = t; }
    if (nums[0] > target) return false;

    int[] dp = new int[1 << n];                     // dp[mask] = current bucket fill level
    Arrays.fill(dp, -1);
    dp[0] = 0;
    for (int mask = 0; mask < (1 << n); mask++) {
        if (dp[mask] < 0) continue;                 // unreachable
        for (int i = 0; i < n; i++) {
            if ((mask & (1 << i)) != 0) continue;   // already used
            if (dp[mask] + nums[i] > target) break; // sorted desc: everything after is <=,
                                                    // but still too big? then break is safe
                                                    // only because bigger came first — OK
            int nmask = mask | (1 << i);
            if (dp[nmask] < 0)
                dp[nmask] = (dp[mask] + nums[i]) % target;   // full bucket rolls to 0
        }
    }
    return dp[(1 << n) - 1] == 0;                   // all used, last bucket exactly full
}

// PATTERN B: dp[mask][last] — ordering problems (TSP family).
// LC 943 Shortest Superstring: cost(i, j) = added chars of j after i (overlap precomputed);
//   dp[mask][j] = min length ending at j; reconstruct with parent[][].
// LC 3149 Min Cost Permutation: dp[mask][last] with |perm[i] - perm[i-1]| costs; ties by
//   lexicographic reconstruction.
// CSES Hamiltonian Flights: COUNT version (in graph framework 06 §6 — same skeleton).
// CSES Elevator Rides: dp[mask] = pair {rides, weightOfLastRide} — minimize lexicographically:
static int[] combineRide(int[] cur, int w, int maxW) {   // cur = {rides, weightOfLastRide}
    // try to add weight w to the current last ride, else open a new ride
    if (cur[1] + w <= maxW) return new int[]{cur[0], cur[1] + w};
    return new int[]{cur[0] + 1, w};
}
// dp[mask | bit] = lexicographic min(dp[mask|bit], combineRide(dp[mask], weight[i], x)) — compare
// the int[2] pairs lexicographically (Java arrays have no built-in <), which is exactly
// (fewest rides, lightest last ride). Answer dp[full][0]
// (+1 if last ride nonempty counting convention — define dp[0] = {1, 0} to avoid it).

// PATTERN C: mask = which TARGET letters are covered (target small, supply big).
// LC 691 Stickers to Spell Word: dp[mask] = min stickers to cover `mask` of target.
static int minStickers(String[] stickers, String target) {
    int n = target.length();
    int[] dp = new int[1 << n];
    Arrays.fill(dp, Integer.MAX_VALUE / 2);
    dp[0] = 0;
    for (int mask = 0; mask < (1 << n); mask++) {
        if (dp[mask] >= Integer.MAX_VALUE / 2) continue;
        for (String st : stickers) {
            int nmask = mask;
            int[] cnt = new int[26];
            for (char c : st.toCharArray()) cnt[c - 'a']++;
            for (int i = 0; i < n; i++)             // greedily cover missing letters
                if ((nmask & (1 << i)) == 0 && cnt[target.charAt(i) - 'a'] > 0) {
                    cnt[target.charAt(i) - 'a']--;
                    nmask |= (1 << i);
                }
            dp[nmask] = Math.min(dp[nmask], dp[mask] + 1);
        }
    }
    return dp[(1 << n) - 1] >= Integer.MAX_VALUE / 2 ? -1 : dp[(1 << n) - 1];
}
// PATTERN D: SUBMASK enumeration — for (s = m; s != 0; s = (s-1) & m) — O(3^n) overall.
//   1494 Parallel Courses II, 1349 Students, 2002 Two Palindromic Subseq (mask + complement),
//   1723 Min Time Finish Jobs (or binary search + pruned DFS), 2572 Square-Free Subsets
//   (mask of primes {2..19}), 996 Squareful Arrays (dp[mask][last] with square-pair edges),
//   3283*, 2850 Spread Stones (permutation min-cost — small board), 1255 Max Score Words
//   (enumerate word subsets, check letter budget).
// Bit tricks you MUST know: mask & (-mask) lowest bit; Integer.bitCount; iterate set bits.
```

---

## 2. Game theory DP — the difference trick

One template covers nearly every "two players alternate, both optimal" array game:
**dp = best (current player's score − opponent's score) from this state.**
No "whose turn" dimension needed — the subtraction flips perspective automatically.

```java
// LC 877 Stone Game / 486 Predict the Winner / CSES Removal Game — take from either end.
// dp[l][r] = max score difference the mover can force on a[l..r].
static long stoneGameDiff(int[] a) {
    int n = a.length;
    long[][] dp = new long[n][n];
    for (int l = n - 1; l >= 0; l--) {
        dp[l][l] = a[l];                            // one pile: take it
        for (int r = l + 1; r < n; r++)
            dp[l][r] = Math.max((long) a[l] - dp[l+1][r],   // take left; opponent leads the rest
                                (long) a[r] - dp[l][r-1]);  // take right
    }
    return dp[0][n-1];                              // > 0 => first player wins
    // CSES Removal Game asks first player's SCORE: (total + diff) / 2.
}

// LC 1406 Stone Game III: same trick on a SUFFIX (take 1..3 from front):
//   dp[i] = max over t in {1,2,3} of (sum a[i..i+t-1] - dp[i+t]).
// LC 1140 Stone Game II: state (i, M); take 1..2M piles; suffix sums make it
//   dp[i][M] = suffix[i] - min dp[i+x][max(M, x)].
// LC 1690 Stone Game VII: dp[l][r] = max(sum(l+1..r) - dp[l+1][r], sum(l..r-1) - dp[l][r-1])
//   (score = remaining sum when you remove an end).
// LC 1563 Stone Game V: different scoring — dp[l][r] with prefix sums + (optimizable) splits.
// LC 464 Can I Win: bitmask memo — win if ANY move forces opponent's loss:
//   memo[mask] = exists choice c: total + c >= target || !win(mask | bit(c)).
//   Guard: sum of all choices < target -> nobody wins -> false.
// LC 1025 Divisor Game: parity (even wins) — always check for the closed form first!
// LC 1027-style / 913 / 1728 (cycles, draws possible): NOT this template —
//   retrograde analysis in graph framework 06 §10.
// LC 1900: bracket enumeration memo, "both cooperate/compete" — enumerate meeting rounds.
```

---

## 3. The optimization catalog — correct but too slow? Match the bottleneck:

| Bottleneck in transition | Fix | Problems |
|---|---|---|
| max/min over last k | monotonic deque O(1) | 1425, 1696, 2944 |
| sum over a range of prev states | prefix sums | 629, 837, 2327, 3129, 3250, 1420 |
| max over prev row except same column | keep top-2 (+argmax) | 1289, 265, 1937-variant |
| |i−j| distance penalty | two directional sweeps carrying best±index | 1937 |
| best over all smaller VALUES | BIT / segment tree indexed by value | 2407, CSES Inc. Subseq II, 3287-flavor |
| dp over prefixes × monotone argmin | divide & conquer opt / Knuth | 410-hard variants, 1478 |
| convex cost, "add slope" | slope trick (heap of breakpoints) | 2263, 3229-style |
| linear recurrence, huge n | matrix power (toolkit 06 §2) | 2851, 3335, 3337 |
| independent per-position products | contribution counting (§5) | 907, 2262, 828 |
| dp on segments with updates | segment tree of DP matrices | 3165 |

```java
// Example of "segment tree of DP matrices" (LC 3165 Max Sum Non-adjacent + updates):
// each node stores a 2x2 table: best sum in its range given (left endpoint used?,
// right endpoint used?). Merge = combine at the boundary (can't use both boundary cells).
static class NodeDP {
    long[][] v = new long[2][2];                    // [leftUsed][rightUsed] -> best sum
}
static NodeDP mergeNode(NodeDP A, NodeDP B) {
    NodeDP C = new NodeDP();
    for (int a = 0; a < 2; a++)
        for (int b = 0; b < 2; b++) {
            long best = 0;
            for (int x = 0; x < 2; x++)             // A's right-boundary usage
                for (int y = 0; y < 2; y++)         // B's left-boundary usage
                    if (!(x == 1 && y == 1))         // adjacent cells not both taken
                        best = Math.max(best, A.v[a][x] + B.v[y][b]);
            C.v[a][b] = best;
        }
    return C;
}
// Leaves: v[1][1] = max(0, value), v[0][0] = 0, mixed = impossible-as-0 for length 1
// (set v[0][1] = v[1][0] = 0 and treat "used" as "may use"). Point update -> O(log n) re-merge.
```

---

## 4. Memo-on-integers — states are numbers, not indices

When n is huge but the recursion only touches O(polylog) distinct values, memoize a map.

```java
// LC 1553 Minimum Days to Eat N Oranges.
// Key insight: eating 1-by-1 only makes sense to REACH divisibility -> from n you
// really go to n/2 (paying n%2 + 1) or n/3 (paying n%3 + 1). O(log^2 n) states.
static Map<Long, Integer> memoOranges = new HashMap<>();
static int minDays(long n) {
    if (n <= 1) return (int) n;
    Integer cached = memoOranges.get(n);   // (no computeIfAbsent: recursive modification throws)
    if (cached != null) return cached;
    int res = 1 + Math.min(
        (int) (n % 2) + minDays(n / 2),             // waste n%2 days, then halve
        (int) (n % 3) + minDays(n / 3));            // waste n%3 days, then third
    memoOranges.put(n, res);
    return res;
}
// Same species: 397 Integer Replacement (n odd: n+1 or n-1; watch INT overflow at n+1 —
//   use long), 2571 (bit greedy/dp), 1387 Sort by Power (memo Collatz lengths),
//   818 Race Car (BFS/DP on (pos, speed) — bounded by 2*target), 650 Two Keys (factor sum),
//   1611 (Gray code closed form — check for formulas before DP-ing!).
```

---

## 5. Contribution counting — "sum over all subarrays/subsequences of f(...)"

Don't enumerate subarrays; count each ELEMENT's contribution.

```java
// LC 907 Sum of Subarray Minimums.
// a[i] is the min of subarrays where it's the smallest — span found by monotonic stacks:
// left[i] = distance to previous STRICTLY smaller, right[i] = distance to next smaller-or-equal
// (one strict, one non-strict => ties counted exactly once).
static int sumSubarrayMins(int[] arr) {
    final long MOD = 1_000_000_007L;
    int n = arr.length;
    int[] left = new int[n], right = new int[n];
    ArrayDeque<Integer> st = new ArrayDeque<>();
    for (int i = 0; i < n; i++) {                   // previous strictly smaller
        while (!st.isEmpty() && arr[st.peek()] >= arr[i]) st.pop();
        left[i] = st.isEmpty() ? i + 1 : i - st.peek();
        st.push(i);
    }
    st.clear();
    for (int i = n - 1; i >= 0; i--) {              // next smaller OR EQUAL
        while (!st.isEmpty() && arr[st.peek()] > arr[i]) st.pop();
        right[i] = st.isEmpty() ? n - i : st.peek() - i;
        st.push(i);
    }
    long ans = 0;
    for (int i = 0; i < n; i++)
        ans = (ans + (long) arr[i] * left[i] % MOD * right[i]) % MOD;
    return (int) ans;
}
// LC 2262 Total Appeal: char c contributes to substrings where it appears — position i's
//   NEW contribution = (i - last[c]) * (n - i); accumulate running total.
// LC 828-style unique chars, 1524 odd-sum subarrays (parity prefix counting),
// 2110 descent periods (run lengths), 413 slices — all "count per position, don't enumerate".
// LC 1526 Min Increments to Target: cost = a[0] + Σ max(0, a[i] - a[i-1]) — each "rise" paid once.
```

---

## Recall table

| Signal | Template |
|---|---|
| assign/partition/order n ≤ 20 | §1 bitmask (A: buckets, B: mask+last, C: cover-target, D: submasks) |
| two players, array/interval game | §2 difference trick |
| right idea, TLE | §3 catalog — name the bottleneck first |
| recursion on n via /2, /3, bit ops | §4 map memo |
| "sum of X over all subarrays" | §5 contribution + monotonic stack |
