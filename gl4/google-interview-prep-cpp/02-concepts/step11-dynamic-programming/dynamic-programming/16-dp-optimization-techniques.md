# Dynamic Programming - Optimization Techniques

## Technique 1: Space Optimization (Rolling Array)

### When dp[i] only depends on dp[i-1]:

```cpp
// Before: O(n*m) space
vector<vector<int>> dp(n, vector<int>(m, 0));
for (int i = 1; i < n; i++)
    for (int j = 0; j < m; j++)
        dp[i][j] = f(dp[i-1][...]);

// After: O(m) space
vector<int> dp(m, 0);
for (int i = 1; i < n; i++) {
    vector<int> ndp(m, 0);
    for (int j = 0; j < m; j++)
        ndp[j] = f(dp[...]);
    dp = ndp;
}

// Or: O(m) space with single array (if dependency allows)
// For 0/1 knapsack: reverse inner loop
for (int i = 0; i < n; i++)
    for (int j = W; j >= w[i]; j--)
        dp[j] = max(dp[j], dp[j-w[i]] + v[i]);
```

### When dp[i] depends on dp[i-1] and dp[i-2]:
```cpp
int prev2 = base0, prev1 = base1;
for (int i = 2; i <= n; i++) {
    int curr = f(prev1, prev2);
    prev2 = prev1;
    prev1 = curr;
}
```

### 2D with diagonal dependency (LCS pattern):
```cpp
vector<int> dp(n + 1, 0);
for (int i = 1; i <= m; i++) {
    int prev = 0; // stores dp[i-1][j-1]
    for (int j = 1; j <= n; j++) {
        int temp = dp[j]; // save before overwrite (becomes prev for next j)
        if (match) dp[j] = prev + 1;
        else dp[j] = max(dp[j], dp[j-1]);
        prev = temp;
    }
}
```

---

## Technique 2: Monotonic Deque Optimization

### When: dp[i] = min/max(dp[j] + cost(j, i)) for j in [i-k, i-1]

Reduces per-state transition from O(k) to O(1) amortized.

```cpp
// dp[i] = max(dp[j]) + nums[i] for j in [i-k, i-1]
deque<int> dq; // decreasing deque of dp values (store indices)
for (int i = 0; i < n; i++) {
    // Remove expired elements
    while (!dq.empty() && dq.front() < i - k) dq.pop_front();
    
    // Transition
    dp[i] = nums[i] + (dq.empty() ? 0 : dp[dq.front()]);
    
    // Maintain monotone property
    while (!dq.empty() && dp[dq.back()] <= dp[i]) dq.pop_back();
    dq.push_back(i);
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
```cpp
struct Line {
    long long m, b;
    long long eval(long long x) { return m * x + b; }
};

deque<Line> hull;

// Check if middle line is never optimal
bool bad(Line l1, Line l2, Line l3) {
    return (__int128)(l3.b - l1.b) * (l1.m - l2.m) <= 
           (__int128)(l2.b - l1.b) * (l1.m - l3.m);
}

void addLine(long long m, long long b) {
    Line l = {m, b};
    while (hull.size() >= 2 && bad(hull[hull.size()-2], hull.back(), l))
        hull.pop_back();
    hull.push_back(l);
}

long long query(long long x) {
    // If queries are sorted, use pointer/pop_front
    while (hull.size() >= 2 && hull[0].eval(x) >= hull[1].eval(x))
        hull.pop_front();
    return hull.front().eval(x);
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

```cpp
// Store optimal split point
vector<vector<int>> opt(n, vector<int>(n));
for (int i = 0; i < n; i++) opt[i][i] = i;

for (int len = 2; len <= n; len++) {
    for (int i = 0; i + len - 1 < n; i++) {
        int j = i + len - 1;
        dp[i][j] = INT_MAX;
        // Only search in [opt[i][j-1], opt[i+1][j]]
        for (int k = opt[i][j-1]; k <= opt[i+1][j]; k++) {
            int val = dp[i][k] + dp[k+1][j] + cost(i, j);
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

```cpp
int dp[MAX_K][MAX_N];
int cost[MAX_N][MAX_N]; // precomputed

void solve(int layer, int lo, int hi, int optLo, int optHi) {
    if (lo > hi) return;
    int mid = (lo + hi) / 2;
    int opt = optLo;
    dp[layer][mid] = INT_MAX;
    
    for (int k = optLo; k <= min(mid - 1, optHi); k++) {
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
```cpp
vector<int> tails; // tails[i] = smallest ending element for LIS of length i+1
for (int num : nums) {
    auto it = lower_bound(tails.begin(), tails.end(), num);
    if (it == tails.end()) tails.push_back(num);
    else *it = num;
}
```

### Binary search on answer + DP feasibility check:
```cpp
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

```cpp
typedef vector<vector<long long>> Matrix;

Matrix multiply(Matrix& A, Matrix& B, long long mod) {
    int n = A.size();
    Matrix C(n, vector<long long>(n, 0));
    for (int i = 0; i < n; i++)
        for (int k = 0; k < n; k++)
            for (int j = 0; j < n; j++)
                C[i][j] = (C[i][j] + A[i][k] * B[k][j]) % mod;
    return C;
}

Matrix matPow(Matrix A, long long p, long long mod) {
    int n = A.size();
    Matrix result(n, vector<long long>(n, 0));
    for (int i = 0; i < n; i++) result[i][i] = 1; // identity
    
    while (p > 0) {
        if (p & 1) result = multiply(result, A, mod);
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

```cpp
// Instead of: dp[i] = sum(dp[j] for j in [i-k, i-1])
// Use prefix sum: dp[i] = prefix[i-1] - prefix[i-k-1]

vector<long long> dp(n + 1, 0), prefix(n + 1, 0);
dp[0] = 1; prefix[0] = 1;
for (int i = 1; i <= n; i++) {
    int lo = max(0, i - k);
    dp[i] = prefix[i-1] - (lo > 0 ? prefix[lo-1] : 0);
    prefix[i] = prefix[i-1] + dp[i];
}
```

---

## Technique 9: Meet in the Middle

### When: n is too large for 2^n but small enough for 2 × 2^(n/2)

Split problem into two halves, enumerate all 2^(n/2) possibilities for each, combine.

```cpp
// Example: Count subsets with sum = target
// Split array into two halves, enumerate each, combine with binary search/map
void meetInMiddle(vector<int>& nums, int target) {
    int n = nums.size();
    int half = n / 2;
    
    // Generate all subset sums for first half
    vector<int> left;
    for (int mask = 0; mask < (1 << half); mask++) {
        int sum = 0;
        for (int i = 0; i < half; i++)
            if (mask & (1 << i)) sum += nums[i];
        left.push_back(sum);
    }
    sort(left.begin(), left.end());
    
    // For each subset of second half, binary search complement in left
    int count = 0;
    for (int mask = 0; mask < (1 << (n - half)); mask++) {
        int sum = 0;
        for (int i = 0; i < n - half; i++)
            if (mask & (1 << i)) sum += nums[half + i];
        int need = target - sum;
        count += upper_bound(left.begin(), left.end(), need) - 
                 lower_bound(left.begin(), left.end(), need);
    }
}
```

---

## Technique 10: DP on Subsets (SOS)

### Subset Sum over Subsets: F[mask] = Σ A[sub] for all sub ⊆ mask

```cpp
vector<long long> F(1 << n);
// Initialize F[mask] = A[mask]

// SOS DP: O(n * 2^n)
for (int i = 0; i < n; i++) {
    for (int mask = 0; mask < (1 << n); mask++) {
        if (mask & (1 << i)) {
            F[mask] += F[mask ^ (1 << i)];
        }
    }
}
// Now F[mask] = sum of A[sub] for all sub that are submasks of mask
```

### Superset Sum (Zeta transform):
```cpp
for (int i = 0; i < n; i++) {
    for (int mask = (1 << n) - 1; mask >= 0; mask--) {
        if (!(mask & (1 << i))) {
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
