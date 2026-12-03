# Dynamic Programming - Optimization Techniques

## Technique 1: Space Optimization (Rolling Array)

### When dp[i] only depends on dp[i-1]:

```python
# Before: O(n*m) space
dp = [[0] * m for _ in range(n)]
for i in range(1, n):
    for j in range(m):
        dp[i][j] = f(dp[i-1][...])

# After: O(m) space
dp = [0] * m
for i in range(1, n):
    ndp = [0] * m
    for j in range(m):
        ndp[j] = f(dp[...])
    dp = ndp

# Or: O(m) space with single array (if dependency allows)
# For 0/1 knapsack: reverse inner loop
for i in range(n):
    for j in range(W, w[i] - 1, -1):
        dp[j] = max(dp[j], dp[j-w[i]] + v[i])
```

### When dp[i] depends on dp[i-1] and dp[i-2]:
```python
prev2, prev1 = base0, base1
for i in range(2, n + 1):
    curr = f(prev1, prev2)
    prev2 = prev1
    prev1 = curr
```

### 2D with diagonal dependency (LCS pattern):
```python
dp = [0] * (n + 1)
for i in range(1, m + 1):
    prev = 0  # stores dp[i-1][j-1]
    for j in range(1, n + 1):
        temp = dp[j]  # save before overwrite (becomes prev for next j)
        if match:
            dp[j] = prev + 1
        else:
            dp[j] = max(dp[j], dp[j-1])
        prev = temp
```

---

## Technique 2: Monotonic Deque Optimization

### When: dp[i] = min/max(dp[j] + cost(j, i)) for j in [i-k, i-1]

Reduces per-state transition from O(k) to O(1) amortized.

```python
# dp[i] = max(dp[j]) + nums[i] for j in [i-k, i-1]
from collections import deque

dq = deque()  # decreasing deque of dp values (store indices)
for i in range(n):
    # Remove expired elements
    while dq and dq[0] < i - k:
        dq.popleft()

    # Transition
    dp[i] = nums[i] + (dp[dq[0]] if dq else 0)

    # Maintain monotone property
    while dq and dp[dq[-1]] <= dp[i]:
        dq.pop()
    dq.append(i)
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
```python
from collections import deque
from dataclasses import dataclass

@dataclass
class Line:
    m: int
    b: int

    def eval(self, x: int) -> int:
        return self.m * x + self.b

hull: deque[Line] = deque()

# Check if middle line is never optimal
# (Python ints are arbitrary precision, so no __int128 needed)
def bad(l1: Line, l2: Line, l3: Line) -> bool:
    return ((l3.b - l1.b) * (l1.m - l2.m) <=
            (l2.b - l1.b) * (l1.m - l3.m))

def addLine(m: int, b: int) -> None:
    l = Line(m, b)
    while len(hull) >= 2 and bad(hull[-2], hull[-1], l):
        hull.pop()
    hull.append(l)

def query(x: int) -> int:
    # If queries are sorted, use pointer/popleft
    while len(hull) >= 2 and hull[0].eval(x) >= hull[1].eval(x):
        hull.popleft()
    return hull[0].eval(x)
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

```python
# Store optimal split point
opt = [[0] * n for _ in range(n)]
for i in range(n):
    opt[i][i] = i

for length in range(2, n + 1):
    for i in range(0, n - length + 1):
        j = i + length - 1
        dp[i][j] = float('inf')
        # Only search in [opt[i][j-1], opt[i+1][j]]
        for k in range(opt[i][j-1], opt[i+1][j] + 1):
            val = dp[i][k] + dp[k+1][j] + cost(i, j)
            if val < dp[i][j]:
                dp[i][j] = val
                opt[i][j] = k
```

### Problems:
- Optimal BST
- Post Office placement

---

## Technique 5: Divide and Conquer Optimization

### When: dp[layer][j] = min over k < j of (dp[layer-1][k] + C(k+1, j))
And optimal k is monotone non-decreasing in j.

Reduces O(k * n^2) → O(k * n * log n).

```python
dp = [[0] * MAX_N for _ in range(MAX_K)]
cost = [[0] * MAX_N for _ in range(MAX_N)]  # precomputed

def solve(layer: int, lo: int, hi: int, optLo: int, optHi: int) -> None:
    if lo > hi:
        return
    mid = (lo + hi) // 2
    opt = optLo
    dp[layer][mid] = float('inf')

    for k in range(optLo, min(mid - 1, optHi) + 1):
        val = dp[layer - 1][k] + cost[k + 1][mid]
        if val < dp[layer][mid]:
            dp[layer][mid] = val
            opt = k

    solve(layer, lo, mid - 1, optLo, opt)
    solve(layer, mid + 1, hi, opt, optHi)

# Call: solve(layer, 1, n, 0, n-1)
```

### Problems:
- COCI Nivnica
- Split array into k groups minimizing cost

---

## Technique 6: Binary Search on DP Transition

### When: Transition involves finding threshold/boundary

### LIS in O(n log n):
```python
from bisect import bisect_left

tails = []  # tails[i] = smallest ending element for LIS of length i+1
for num in nums:
    idx = bisect_left(tails, num)
    if idx == len(tails):
        tails.append(num)
    else:
        tails[idx] = num
```

### Binary search on answer + DP feasibility check:
```python
# Split Array Largest Sum: binary search on max sum, greedy check
lo, hi = maxElement, totalSum
while lo < hi:
    mid = lo + (hi - lo) // 2
    if canSplitWithMaxSum(nums, k, mid):
        hi = mid
    else:
        lo = mid + 1
```

---

## Technique 7: Matrix Exponentiation

### When: Linear recurrence with very large n

dp[n] = a1*dp[n-1] + a2*dp[n-2] + ... + ak*dp[n-k]

Can be computed in O(k^3 * log n) using matrix power.

```python
Matrix = list[list[int]]

def multiply(A: Matrix, B: Matrix, mod: int) -> Matrix:
    n = len(A)
    C = [[0] * n for _ in range(n)]
    for i in range(n):
        for k in range(n):
            for j in range(n):
                C[i][j] = (C[i][j] + A[i][k] * B[k][j]) % mod
    return C

def matPow(A: Matrix, p: int, mod: int) -> Matrix:
    n = len(A)
    result = [[0] * n for _ in range(n)]
    for i in range(n):
        result[i][i] = 1  # identity

    while p > 0:
        if p & 1:
            result = multiply(result, A, mod)
        A = multiply(A, A, mod)
        p >>= 1
    return result

# Fibonacci in O(log n):
# [F(n+1)] = [1 1]^n * [1]
# [F(n)  ]   [1 0]     [0]
```

---

## Technique 8: Prefix Sum Optimization

### When: Transition sums a range of dp values

```python
# Instead of: dp[i] = sum(dp[j] for j in [i-k, i-1])
# Use prefix sum: dp[i] = prefix[i-1] - prefix[i-k-1]

dp = [0] * (n + 1)
prefix = [0] * (n + 1)
dp[0] = 1
prefix[0] = 1
for i in range(1, n + 1):
    lo = max(0, i - k)
    dp[i] = prefix[i-1] - (prefix[lo-1] if lo > 0 else 0)
    prefix[i] = prefix[i-1] + dp[i]
```

---

## Technique 9: Meet in the Middle

### When: n is too large for 2^n but small enough for 2 × 2^(n/2)

Split problem into two halves, enumerate all 2^(n/2) possibilities for each, combine.

```python
# Example: Count subsets with sum = target
# Split array into two halves, enumerate each, combine with binary search/map
from bisect import bisect_left, bisect_right

def meetInMiddle(nums: list[int], target: int) -> None:
    n = len(nums)
    half = n // 2

    # Generate all subset sums for first half
    left = []
    for mask in range(1 << half):
        total = 0
        for i in range(half):
            if mask & (1 << i):
                total += nums[i]
        left.append(total)
    left.sort()

    # For each subset of second half, binary search complement in left
    count = 0
    for mask in range(1 << (n - half)):
        total = 0
        for i in range(n - half):
            if mask & (1 << i):
                total += nums[half + i]
        need = target - total
        count += bisect_right(left, need) - bisect_left(left, need)
```

---

## Technique 10: DP on Subsets (SOS)

### Subset Sum over Subsets: F[mask] = Σ A[sub] for all sub ⊆ mask

```python
F = [0] * (1 << n)
# Initialize F[mask] = A[mask]

# SOS DP: O(n * 2^n)
for i in range(n):
    for mask in range(1 << n):
        if mask & (1 << i):
            F[mask] += F[mask ^ (1 << i)]
# Now F[mask] = sum of A[sub] for all sub that are submasks of mask
```

### Superset Sum (Zeta transform):
```python
for i in range(n):
    for mask in range((1 << n) - 1, -1, -1):
        if not (mask & (1 << i)):
            F[mask] += F[mask | (1 << i)]
# Now F[mask] = sum of A[sup] for all sup that are supermasks of mask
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
