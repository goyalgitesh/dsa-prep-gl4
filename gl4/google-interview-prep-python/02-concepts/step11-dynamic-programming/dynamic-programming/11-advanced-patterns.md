# Dynamic Programming - Advanced Patterns

## Pattern 1: DP on DAGs (Topological Order)

### When to use
When dependencies form a directed acyclic graph and you need longest/shortest path or counting.

### Template
```python
# Topological sort + DP
from collections import deque

inDegree = [0] * n
for to in ...:  # for each edge
    inDegree[to] += 1
q = deque(i for i in range(n) if inDegree[i] == 0)

while q:
    node = q.popleft()
    for nxt in adj[node]:
        dp[nxt] = optimize(dp[nxt], dp[node] + cost)
        inDegree[nxt] -= 1
        if inDegree[nxt] == 0:
            q.append(nxt)
```

### Problem: Longest Increasing Path in Matrix (LC 329)
Process cells in increasing value order (or DFS+memo on DAG).

---

## Pattern 2: Profile DP (Broken Profile)

### When to use
Tiling problems, placing items in grid where state of one row boundary matters.

### Problem: Domino Tiling (LC 790)

```python
class Solution:
    def numTilings(self, n: int) -> int:
        MOD = 10**9 + 7
        # States: both rows filled (f), top only (t), bottom only (b)
        f, t, b = 1, 0, 0

        for i in range(1, n + 1):
            nf = (f + t + b + (f if i >= 2 else 0)) % MOD
            # Actually use the full recurrence:
            # Let's use the standard approach
            nt = (f + b) % MOD  # was: prev_f + prev_b
            nb = (f + t) % MOD  # was: prev_f + prev_t
            nf = (f + t + b) % MOD  # was: prev_f + prev_t + prev_b

            # Correct recurrence for 2xN tiling with dominoes and trominoes:
            f, t, b = nf, nt, nb
        return f
```

Let me provide the correct solution:

```python
class Solution:
    def numTilings(self, n: int) -> int:
        MOD = 10**9 + 7
        if n <= 2:
            return n

        # dp[i] = number of ways to tile 2×i
        # Recurrence: dp[i] = 2*dp[i-1] + dp[i-3]
        # Or use states: full, top-missing, bottom-missing
        dp = [0] * (n + 1)
        dp[0], dp[1], dp[2] = 1, 1, 2

        for i in range(3, n + 1):
            dp[i] = (2 * dp[i-1] + dp[i-3]) % MOD
        return dp[n]
```

---

## Pattern 3: DP with Monotonic Queue Optimization

### When to use
When transition is dp[i] = min/max(dp[j] + cost) for j in sliding window [i-k, i-1].

### Template
```python
from collections import deque

dq = deque()
for i in range(n):
    while dq and dq[0] < i - k:
        dq.popleft()
    dp[i] = dp[dq[0]] + cost[i]  # use front (optimal in window)
    while dq and dp[dq[-1]] >= dp[i]:
        dq.pop()
    dq.append(i)
```

### Problem: Jump Game VI (LC 1696)
```python
from collections import deque

class Solution:
    def maxResult(self, nums: list[int], k: int) -> int:
        n = len(nums)
        dq = deque()
        dp = [0] * n
        dp[0] = nums[0]
        dq.append(0)

        for i in range(1, n):
            while dq and dq[0] < i - k:
                dq.popleft()
            dp[i] = dp[dq[0]] + nums[i]
            while dq and dp[dq[-1]] <= dp[i]:
                dq.pop()
            dq.append(i)
        return dp[n-1]
```

---

## Pattern 4: DP with Convex Hull Trick (CHT)

### When to use
Transition: dp[i] = min(dp[j] + a[i]*b[j]) where one of a[i], b[j] is monotonic.
Reduces O(n^2) → O(n).

### Template (when slopes are monotonic)
```python
from collections import deque
from dataclasses import dataclass

@dataclass
class Line:
    m: int  # y = mx + b
    b: int

    def eval(self, x: int) -> int:
        return self.m * x + self.b

hull: deque[Line] = deque()

def bad(l1: Line, l2: Line, l3: Line) -> bool:
    # l2 is never optimal if intersection of l1,l3 is below l2
    return ((l3.b - l1.b) / (l1.m - l3.m) <=
            (l2.b - l1.b) / (l1.m - l2.m))

def addLine(m: int, b: int) -> None:
    l = Line(m, b)
    while len(hull) >= 2 and bad(hull[-2], hull[-1], l):
        hull.pop()
    hull.append(l)

def query(x: int) -> int:
    while len(hull) >= 2 and hull[0].eval(x) >= hull[1].eval(x):
        hull.popleft()
    return hull[0].eval(x)
```

### Problem: Minimize dp[i] = dp[j] + (h[i] - h[j])^2 (Frog Jump variant)

---

## Pattern 5: Knuth's Optimization

### When to use
Interval DP where optimal split point is monotone: opt[i][j-1] <= opt[i][j] <= opt[i+1][j]
Reduces O(n^3) → O(n^2).

Condition: Cost function satisfies quadrangle inequality.

### Template
```python
dp = [[0] * n for _ in range(n)]
opt = [[0] * n for _ in range(n)]

# Base case
for i in range(n):
    opt[i][i] = i

for length in range(2, n + 1):
    for i in range(0, n - length + 1):
        j = i + length - 1
        dp[i][j] = float('inf')
        for k in range(opt[i][j-1], opt[i+1][j] + 1):
            val = dp[i][k] + dp[k+1][j] + cost(i, j)
            if val < dp[i][j]:
                dp[i][j] = val
                opt[i][j] = k
```

---

## Pattern 6: Divide and Conquer Optimization

### When to use
dp[i][j] = min(dp[i-1][k] + C(k+1, j)) where optimal k is monotone in j.
Reduces O(n*m*n) → O(n*m*log n).

### Template
```python
def solve(layer: int, lo: int, hi: int, optLo: int, optHi: int) -> None:
    if lo > hi:
        return
    mid = (lo + hi) // 2
    opt = optLo
    dp[layer][mid] = float('inf')

    for k in range(optLo, min(mid - 1, optHi) + 1):
        val = dp[layer-1][k] + cost(k + 1, mid)
        if val < dp[layer][mid]:
            dp[layer][mid] = val
            opt = k

    solve(layer, lo, mid - 1, optLo, opt)
    solve(layer, mid + 1, hi, opt, optHi)
```

---

## Pattern 7: SOS DP (Sum over Subsets)

### When to use
For each mask, compute sum/count over all submasks: F[mask] = Σ A[sub] for all sub ⊆ mask

### Template (O(n * 2^n))
```python
# F[mask] = sum of A[sub] for all submasks sub of mask
F = A[:]  # copy initial values

for i in range(n):
    for mask in range(1 << n):
        if mask & (1 << i):
            F[mask] += F[mask ^ (1 << i)]
```

### Problem: Count pairs where a & b == 0
```python
# For each mask, F[mask] = count of elements that are submasks of mask
# Answer for element x = F[complement of x]
```

---

## Pattern 8: DP on Broken Profile (Plug DP)

### When to use
Grid tiling, Hamiltonian path in grid, where you process cell by cell tracking the boundary.

### Problem: Number of Ways to Tile 2×N (Simple case)
Already covered. For complex grids, maintain bitmask of the "plug" boundary.

---

## Pattern 9: Probability / Expected Value DP

### Problem: Soup Servings (LC 808)

```python
class Solution:
    def soupServings(self, n: int) -> float:
        n = (n + 24) // 25  # scale down
        if n >= 500:
            return 1.0  # converges to 1

        dp = [[0.0] * (n + 1) for _ in range(n + 1)]

        for a in range(n + 1):
            for b in range(n + 1):
                if a == 0 and b == 0:
                    dp[a][b] = 0.5
                elif a == 0:
                    dp[a][b] = 1.0
                elif b == 0:
                    dp[a][b] = 0.0

        for a in range(1, n + 1):
            for b in range(1, n + 1):
                dp[a][b] = 0.25 * (
                    dp[max(0, a-4)][b] +
                    dp[max(0, a-3)][max(0, b-1)] +
                    dp[max(0, a-2)][max(0, b-2)] +
                    dp[max(0, a-1)][max(0, b-3)]
                )
        return dp[n][n]
```

### Problem: Knight Probability (LC 688)

```python
class Solution:
    def knightProbability(self, n: int, k: int, row: int, column: int) -> float:
        dp = [[0.0] * n for _ in range(n)]
        dp[row][column] = 1.0
        dirs = [(-2,-1),(-2,1),(-1,-2),(-1,2),(1,-2),(1,2),(2,-1),(2,1)]

        for step in range(k):
            ndp = [[0.0] * n for _ in range(n)]
            for i in range(n):
                for j in range(n):
                    if dp[i][j] == 0:
                        continue
                    for di, dj in dirs:
                        ni, nj = i + di, j + dj
                        if 0 <= ni < n and 0 <= nj < n:
                            ndp[ni][nj] += dp[i][j] / 8.0
            dp = ndp

        prob = 0.0
        for i in range(n):
            for j in range(n):
                prob += dp[i][j]
        return prob
```

---

## Pattern 10: Counting DP with Combinatorics

### Problem: Unique BSTs (LC 96) - Catalan Numbers

```python
class Solution:
    def numTrees(self, n: int) -> int:
        dp = [0] * (n + 1)
        dp[0] = dp[1] = 1
        for i in range(2, n + 1):
            for j in range(i):
                dp[i] += dp[j] * dp[i - 1 - j]
        return dp[n]
```

### Problem: Count All Valid Pickup and Delivery Options (LC 1359)

```python
class Solution:
    def countOrders(self, n: int) -> int:
        MOD = 10**9 + 7
        result = 1
        for i in range(2, n + 1):
            # Insert pair i: (2i-1) positions for pickup, then delivery after it
            # = (2i-1) * (2i) / 2 = (2i-1) * i ways...
            # Actually: (2i-1) choices for pickup position × i valid delivery positions
            # Simpler: there are (2i-1) gaps, delivery must be after pickup
            # = (2i-1) * (2i-1 + 1) / 2 = (2i-1) * i
            result = result * (2 * i - 1) % MOD * i % MOD
        return result
```

---

## Advanced DP Summary

| Technique | Reduces | Condition |
|-----------|---------|-----------|
| Monotonic Queue | O(nk) → O(n) | Min/max in sliding window |
| Convex Hull Trick | O(n²) → O(n) | dp[i] = min(dp[j] + a[i]*b[j]) |
| Knuth's Opt | O(n³) → O(n²) | Quadrangle inequality |
| D&C Opt | O(n²k) → O(nk log n) | Monotone optimal split |
| SOS | O(3^n) → O(n*2^n) | Sum over all submasks |
| Profile DP | Handles grid constraints | Small grid width |
