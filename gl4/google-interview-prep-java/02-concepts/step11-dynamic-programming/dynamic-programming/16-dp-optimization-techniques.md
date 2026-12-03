# Dynamic Programming - Optimization Techniques

## Technique 1: Space Optimization (Rolling Array)

### When dp[i] only depends on dp[i-1]:

```java
// Before: O(n*m) space
int[][] dp = new int[n][m];
for (int i = 1; i < n; i++)
    for (int j = 0; j < m; j++)
        dp[i][j] = f(dp[i - 1][/*...*/]);

// After: O(m) space
int[] dp = new int[m];
for (int i = 1; i < n; i++) {
    int[] ndp = new int[m];
    for (int j = 0; j < m; j++)
        ndp[j] = f(dp[/*...*/]);
    dp = ndp;
}

// Or: O(m) space with single array (if dependency allows)
// For 0/1 knapsack: reverse inner loop
for (int i = 0; i < n; i++)
    for (int j = W; j >= w[i]; j--)
        dp[j] = Math.max(dp[j], dp[j - w[i]] + v[i]);
```

### When dp[i] depends on dp[i-1] and dp[i-2]:
```java
int prev2 = base0, prev1 = base1;
for (int i = 2; i <= n; i++) {
    int curr = f(prev1, prev2);
    prev2 = prev1;
    prev1 = curr;
}
```

### 2D with diagonal dependency (LCS pattern):
```java
int[] dp = new int[n + 1];
for (int i = 1; i <= m; i++) {
    int prev = 0; // stores dp[i-1][j-1]
    for (int j = 1; j <= n; j++) {
        int temp = dp[j]; // save before overwrite (becomes prev for next j)
        if (match) dp[j] = prev + 1;
        else dp[j] = Math.max(dp[j], dp[j - 1]);
        prev = temp;
    }
}
```

---

## Technique 2: Monotonic Deque Optimization

### When: dp[i] = min/max(dp[j] + cost(j, i)) for j in [i-k, i-1]

Reduces per-state transition from O(k) to O(1) amortized.

```java
// dp[i] = max(dp[j]) + nums[i] for j in [i-k, i-1]
Deque<Integer> dq = new ArrayDeque<>(); // decreasing deque of dp values (store indices)
for (int i = 0; i < n; i++) {
    // Remove expired elements
    while (!dq.isEmpty() && dq.peekFirst() < i - k) dq.pollFirst();

    // Transition
    dp[i] = nums[i] + (dq.isEmpty() ? 0 : dp[dq.peekFirst()]);

    // Maintain monotone property
    while (!dq.isEmpty() && dp[dq.peekLast()] <= dp[i]) dq.pollLast();
    dq.offerLast(i);
}
```

### Problems:
- Jump Game VI (LC 1696)
- Constrained Subsequence Sum (LC 1425)
- Sliding Window Maximum (LC 239)
- Shortest Subarray with Sum at Least K (LC 862)

---

## Technique 3: Convex Hull Trick (Li Chao Tree)

### When: dp[i] = min/max(dp[j] + f(i) * g(j) + h(i) + k(j))
That can be rearranged as: dp[i] = min(m_j * x_i + b_j) + c_i

Where lines are y = m_j * x + b_j.

### Simple case (slopes monotonic):
```java
static class Line {
    long m, b;
    Line(long m, long b) { this.m = m; this.b = b; }
    long eval(long x) { return m * x + b; }
}

// ArrayList + head index (ArrayDeque has no random access)
List<Line> hull = new ArrayList<>();
int head = 0;

// Check if middle line is never optimal
// Java has no __int128; BigInteger avoids overflow of the cross-multiplication
static boolean bad(Line l1, Line l2, Line l3) {
    BigInteger lhs = BigInteger.valueOf(l3.b - l1.b).multiply(BigInteger.valueOf(l1.m - l2.m));
    BigInteger rhs = BigInteger.valueOf(l2.b - l1.b).multiply(BigInteger.valueOf(l1.m - l3.m));
    return lhs.compareTo(rhs) <= 0;
}

void addLine(long m, long b) {
    Line l = new Line(m, b);
    while (hull.size() - head >= 2 && bad(hull.get(hull.size() - 2), hull.get(hull.size() - 1), l))
        hull.remove(hull.size() - 1);
    hull.add(l);
}

long query(long x) {
    // If queries are sorted, use pointer/pollFirst
    while (hull.size() - head >= 2 && hull.get(head).eval(x) >= hull.get(head + 1).eval(x))
        head++; // pollFirst
    return hull.get(head).eval(x);
}
```

### Example: dp[i] = min(dp[j] + (a[i] - a[j])^2)
Expand: dp[i] = min(dp[j] + a[j]^2 - 2*a[i]*a[j]) + a[i]^2
This is: min(m_j * x + b_j) where m_j = -2*a[j], b_j = dp[j] + a[j]^2, x = a[i]

---

## Technique 4: Knuth's Optimization

### When: Interval DP with monotone optimal split point
Condition: opt[i][j-1] <= opt[i][j] <= opt[i+1][j]
(Satisfied when cost is the "Quadrangle Inequality": C[a][c] + C[b][d] <= C[a][d] + C[b][c] for a<=b<=c<=d)

Reduces O(n^3) → O(n^2).

```java
// Store optimal split point
int[][] opt = new int[n][n];
for (int i = 0; i < n; i++) opt[i][i] = i;

for (int len = 2; len <= n; len++) {
    for (int i = 0; i + len - 1 < n; i++) {
        int j = i + len - 1;
        dp[i][j] = Integer.MAX_VALUE;
        // Only search in [opt[i][j-1], opt[i+1][j]]
        for (int k = opt[i][j - 1]; k <= opt[i + 1][j]; k++) {
            int val = dp[i][k] + dp[k + 1][j] + cost(i, j);
            if (val < dp[i][j]) {
                dp[i][j] = val;
                opt[i][j] = k;
            }
        }
    }
}
```

### Problems:
- Optimal BST
- Post Office placement

---

## Technique 5: Divide and Conquer Optimization

### When: dp[layer][j] = min over k < j of (dp[layer-1][k] + C(k+1, j))
And optimal k is monotone non-decreasing in j.

Reduces O(k * n^2) → O(k * n * log n).

```java
int[][] dp = new int[MAX_K][MAX_N];
int[][] cost = new int[MAX_N][MAX_N]; // precomputed

void solve(int layer, int lo, int hi, int optLo, int optHi) {
    if (lo > hi) return;
    int mid = (lo + hi) / 2;
    int opt = optLo;
    dp[layer][mid] = Integer.MAX_VALUE;

    for (int k = optLo; k <= Math.min(mid - 1, optHi); k++) {
        int val = dp[layer - 1][k] + cost[k + 1][mid];
        if (val < dp[layer][mid]) {
            dp[layer][mid] = val;
            opt = k;
        }
    }

    solve(layer, lo, mid - 1, optLo, opt);
    solve(layer, mid + 1, hi, opt, optHi);
}

// Call: solve(layer, 1, n, 0, n-1);
```

### Problems:
- COCI Nivnica
- Split array into k groups minimizing cost

---

## Technique 6: Binary Search on DP Transition

### When: Transition involves finding threshold/boundary

### LIS in O(n log n):
```java
// tails[i] = smallest ending element for LIS of length i+1
int[] tails = new int[nums.length];
int size = 0;
for (int num : nums) {
    // lower_bound equivalent: first index in [0, size) with tails[idx] >= num
    int lo = 0, hi = size;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (tails[mid] < num) lo = mid + 1;
        else hi = mid;
    }
    tails[lo] = num;
    if (lo == size) size++;
}
```

### Binary search on answer + DP feasibility check:
```java
// Split Array Largest Sum: binary search on max sum, greedy check
int lo = maxElement, hi = totalSum;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (canSplitWithMaxSum(nums, k, mid)) hi = mid;
    else lo = mid + 1;
}
```

---

## Technique 7: Matrix Exponentiation

### When: Linear recurrence with very large n

dp[n] = a1*dp[n-1] + a2*dp[n-2] + ... + ak*dp[n-k]

Can be computed in O(k^3 * log n) using matrix power.

```java
// Matrix = long[][]
static long[][] multiply(long[][] A, long[][] B, long mod) {
    int n = A.length;
    long[][] C = new long[n][n];
    for (int i = 0; i < n; i++)
        for (int k = 0; k < n; k++)
            for (int j = 0; j < n; j++)
                C[i][j] = (C[i][j] + A[i][k] * B[k][j]) % mod;
    return C;
}

static long[][] matPow(long[][] A, long p, long mod) {
    int n = A.length;
    long[][] result = new long[n][n];
    for (int i = 0; i < n; i++) result[i][i] = 1; // identity

    while (p > 0) {
        if ((p & 1) == 1) result = multiply(result, A, mod);
        A = multiply(A, A, mod);
        p >>= 1;
    }
    return result;
}

// Fibonacci in O(log n):
// [F(n+1)] = [1 1]^n * [1]
// [F(n)  ]   [1 0]     [0]
```

---

## Technique 8: Prefix Sum Optimization

### When: Transition sums a range of dp values

```java
// Instead of: dp[i] = sum(dp[j] for j in [i-k, i-1])
// Use prefix sum: dp[i] = prefix[i-1] - prefix[i-k-1]

long[] dp = new long[n + 1], prefix = new long[n + 1];
dp[0] = 1; prefix[0] = 1;
for (int i = 1; i <= n; i++) {
    int lo = Math.max(0, i - k);
    dp[i] = prefix[i - 1] - (lo > 0 ? prefix[lo - 1] : 0);
    prefix[i] = prefix[i - 1] + dp[i];
}
```

---

## Technique 9: Meet in the Middle

### When: n is too large for 2^n but small enough for 2 × 2^(n/2)

Split problem into two halves, enumerate all 2^(n/2) possibilities for each, combine.

```java
// Example: Count subsets with sum = target
// Split array into two halves, enumerate each, combine with binary search/map
static void meetInMiddle(int[] nums, int target) {
    int n = nums.length;
    int half = n / 2;

    // Generate all subset sums for first half
    int[] left = new int[1 << half];
    for (int mask = 0; mask < (1 << half); mask++) {
        int sum = 0;
        for (int i = 0; i < half; i++)
            if ((mask & (1 << i)) != 0) sum += nums[i];
        left[mask] = sum;
    }
    Arrays.sort(left);

    // For each subset of second half, binary search complement in left
    int count = 0;
    for (int mask = 0; mask < (1 << (n - half)); mask++) {
        int sum = 0;
        for (int i = 0; i < n - half; i++)
            if ((mask & (1 << i)) != 0) sum += nums[half + i];
        int need = target - sum;
        // upperBound/lowerBound: hand-written helpers (Arrays.binarySearch
        // returns an arbitrary index among duplicates, so don't use it for counting)
        count += upperBound(left, need) - lowerBound(left, need);
    }
}

static int lowerBound(int[] a, int x) { // first index with a[idx] >= x
    int lo = 0, hi = a.length;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < x) lo = mid + 1; else hi = mid;
    }
    return lo;
}

static int upperBound(int[] a, int x) { // first index with a[idx] > x
    int lo = 0, hi = a.length;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] <= x) lo = mid + 1; else hi = mid;
    }
    return lo;
}
```

---

## Technique 10: DP on Subsets (SOS)

### Subset Sum over Subsets: F[mask] = Σ A[sub] for all sub ⊆ mask

```java
long[] F = new long[1 << n];
// Initialize F[mask] = A[mask]

// SOS DP: O(n * 2^n)
for (int i = 0; i < n; i++) {
    for (int mask = 0; mask < (1 << n); mask++) {
        if ((mask & (1 << i)) != 0) {
            F[mask] += F[mask ^ (1 << i)];
        }
    }
}
// Now F[mask] = sum of A[sub] for all sub that are submasks of mask
```

### Superset Sum (Zeta transform):
```java
for (int i = 0; i < n; i++) {
    for (int mask = (1 << n) - 1; mask >= 0; mask--) {
        if ((mask & (1 << i)) == 0) {
            F[mask] += F[mask | (1 << i)];
        }
    }
}
// Now F[mask] = sum of A[sup] for all sup that are supermasks of mask
```

---

## Optimization Summary

| Technique | Original | Optimized | Condition |
|-----------|----------|-----------|-----------|
| Rolling array | O(n*m) space | O(m) space | Only need prev row |
| Monotonic deque | O(nk) time | O(n) time | Sliding window min/max |
| Convex Hull Trick | O(n²) time | O(n) time | Linear function optimization |
| Knuth's | O(n³) time | O(n²) time | Quadrangle inequality |
| D&C optimization | O(kn²) time | O(kn log n) time | Monotone opt split |
| Binary search | O(n²) time | O(n log n) time | Monotone transition |
| Matrix expo | O(n) time | O(k³ log n) time | Linear recurrence, huge n |
| Prefix sum | O(nk) time | O(n) time | Range sum transition |
| Meet in middle | O(2^n) | O(2^(n/2) log) | Subset enumeration |
| SOS | O(3^n) | O(n * 2^n) | Sum over all submasks |
