# Dynamic Programming - Advanced Patterns

## Pattern 1: DP on DAGs (Topological Order)

### When to use
When dependencies form a directed acyclic graph and you need longest/shortest path or counting.

### Template
```java
// Topological sort + DP
int[] inDegree = new int[n];
for (/* edges... */) inDegree[to]++;
Deque<Integer> q = new ArrayDeque<>();
for (int i = 0; i < n; i++) if (inDegree[i] == 0) q.offer(i);

while (!q.isEmpty()) {
    int node = q.poll();
    for (int next : adj.get(node)) {
        dp[next] = optimize(dp[next], dp[node] + cost);
        if (--inDegree[next] == 0) q.offer(next);
    }
}
```

### Problem: Longest Increasing Path in Matrix (LC 329)
Process cells in increasing value order (or DFS+memo on DAG).

---

## Pattern 2: Profile DP (Broken Profile)

### When to use
Tiling problems, placing items in grid where state of one row boundary matters.

### Problem: Domino Tiling (LC 790)

```java
class Solution {
    public int numTilings(int n) {
        final int MOD = 1_000_000_007;
        // States: both rows filled (f), top only (t), bottom only (b)
        long f = 1, t = 0, b = 0;

        for (int i = 1; i <= n; i++) {
            long nf = (f + t + b + (i >= 2 ? f : 0)) % MOD;
            // Actually use the full recurrence:
            // Let's use the standard approach
            long nt = (f + b) % MOD; // was: prev_f + prev_b
            long nb = (f + t) % MOD; // was: prev_f + prev_t
            nf = (f + t + b) % MOD;  // was: prev_f + prev_t + prev_b

            // Correct recurrence for 2xN tiling with dominoes and trominoes:
            f = nf; t = nt; b = nb;
        }
        return (int) f;
    }
}
```

Let me provide the correct solution:

```java
class Solution {
    public int numTilings(int n) {
        final int MOD = 1_000_000_007;
        if (n <= 2) return n;

        // dp[i] = number of ways to tile 2×i
        // Recurrence: dp[i] = 2*dp[i-1] + dp[i-3]
        // Or use states: full, top-missing, bottom-missing
        long[] dp = new long[n + 1];
        dp[0] = 1; dp[1] = 1; dp[2] = 2;

        for (int i = 3; i <= n; i++) {
            dp[i] = (2 * dp[i - 1] + dp[i - 3]) % MOD;
        }
        return (int) dp[n];
    }
}
```

---

## Pattern 3: DP with Monotonic Queue Optimization

### When to use
When transition is dp[i] = min/max(dp[j] + cost) for j in sliding window [i-k, i-1].

### Template
```java
Deque<Integer> dq = new ArrayDeque<>();
for (int i = 0; i < n; i++) {
    while (!dq.isEmpty() && dq.peekFirst() < i - k) dq.pollFirst();
    dp[i] = dp[dq.peekFirst()] + cost[i]; // use front (optimal in window)
    while (!dq.isEmpty() && dp[dq.peekLast()] >= dp[i]) dq.pollLast();
    dq.offerLast(i);
}
```

### Problem: Jump Game VI (LC 1696)
```java
class Solution {
    public int maxResult(int[] nums, int k) {
        int n = nums.length;
        Deque<Integer> dq = new ArrayDeque<>();
        int[] dp = new int[n];
        dp[0] = nums[0];
        dq.offerLast(0);

        for (int i = 1; i < n; i++) {
            while (!dq.isEmpty() && dq.peekFirst() < i - k) dq.pollFirst();
            dp[i] = dp[dq.peekFirst()] + nums[i];
            while (!dq.isEmpty() && dp[dq.peekLast()] <= dp[i]) dq.pollLast();
            dq.offerLast(i);
        }
        return dp[n - 1];
    }
}
```

---

## Pattern 4: DP with Convex Hull Trick (CHT)

### When to use
Transition: dp[i] = min(dp[j] + a[i]*b[j]) where one of a[i], b[j] is monotonic.
Reduces O(n^2) → O(n).

### Template (when slopes are monotonic)
```java
static class Line {
    long m, b; // y = mx + b
    Line(long m, long b) { this.m = m; this.b = b; }
    long eval(long x) { return m * x + b; }
}

// ArrayDeque has no index access; use an ArrayList with a head pointer
// (or a plain array-backed deque) so hull[size-2] / hull[size-1] are reachable.
List<Line> hull = new ArrayList<>();
int head = 0; // index of the front of the hull

static boolean bad(Line l1, Line l2, Line l3) {
    // l2 is never optimal if intersection of l1,l3 is below l2
    return (double) (l3.b - l1.b) / (l1.m - l3.m) <=
           (double) (l2.b - l1.b) / (l1.m - l2.m);
}

void addLine(long m, long b) {
    Line l = new Line(m, b);
    while (hull.size() - head >= 2 && bad(hull.get(hull.size() - 2), hull.get(hull.size() - 1), l))
        hull.remove(hull.size() - 1);
    hull.add(l);
}

long query(long x) {
    while (hull.size() - head >= 2 && hull.get(head).eval(x) >= hull.get(head + 1).eval(x))
        head++; // pollFirst
    return hull.get(head).eval(x);
}
```

### Problem: Minimize dp[i] = dp[j] + (h[i] - h[j])^2 (Frog Jump variant)

---

## Pattern 5: Knuth's Optimization

### When to use
Interval DP where optimal split point is monotone: opt[i][j-1] <= opt[i][j] <= opt[i+1][j]
Reduces O(n^3) → O(n^2).

Condition: Cost function satisfies quadrangle inequality.

### Template
```java
int[][] dp = new int[n][n];
int[][] opt = new int[n][n];

// Base case
for (int i = 0; i < n; i++) opt[i][i] = i;

for (int len = 2; len <= n; len++) {
    for (int i = 0; i + len - 1 < n; i++) {
        int j = i + len - 1;
        dp[i][j] = Integer.MAX_VALUE;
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

---

## Pattern 6: Divide and Conquer Optimization

### When to use
dp[i][j] = min(dp[i-1][k] + C(k+1, j)) where optimal k is monotone in j.
Reduces O(n*m*n) → O(n*m*log n).

### Template
```java
void solve(int layer, int lo, int hi, int optLo, int optHi) {
    if (lo > hi) return;
    int mid = (lo + hi) / 2;
    int opt = optLo;
    dp[layer][mid] = Integer.MAX_VALUE;

    for (int k = optLo; k <= Math.min(mid - 1, optHi); k++) {
        int val = dp[layer - 1][k] + cost(k + 1, mid);
        if (val < dp[layer][mid]) {
            dp[layer][mid] = val;
            opt = k;
        }
    }

    solve(layer, lo, mid - 1, optLo, opt);
    solve(layer, mid + 1, hi, opt, optHi);
}
```

---

## Pattern 7: SOS DP (Sum over Subsets)

### When to use
For each mask, compute sum/count over all submasks: F[mask] = Σ A[sub] for all sub ⊆ mask

### Template (O(n * 2^n))
```java
// F[mask] = sum of A[sub] for all submasks sub of mask
int[] F = A.clone(); // copy initial values

for (int i = 0; i < n; i++) {
    for (int mask = 0; mask < (1 << n); mask++) {
        if ((mask & (1 << i)) != 0) {
            F[mask] += F[mask ^ (1 << i)];
        }
    }
}
```

### Problem: Count pairs where a & b == 0
```java
// For each mask, F[mask] = count of elements that are submasks of mask
// Answer for element x = F[complement of x]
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

```java
class Solution {
    public double soupServings(int n) {
        n = (n + 24) / 25; // scale down
        if (n >= 500) return 1.0; // converges to 1

        double[][] dp = new double[n + 1][n + 1];

        for (int a = 0; a <= n; a++) {
            for (int b = 0; b <= n; b++) {
                if (a == 0 && b == 0) dp[a][b] = 0.5;
                else if (a == 0) dp[a][b] = 1.0;
                else if (b == 0) dp[a][b] = 0.0;
            }
        }

        for (int a = 1; a <= n; a++) {
            for (int b = 1; b <= n; b++) {
                dp[a][b] = 0.25 * (
                    dp[Math.max(0, a - 4)][b] +
                    dp[Math.max(0, a - 3)][Math.max(0, b - 1)] +
                    dp[Math.max(0, a - 2)][Math.max(0, b - 2)] +
                    dp[Math.max(0, a - 1)][Math.max(0, b - 3)]
                );
            }
        }
        return dp[n][n];
    }
}
```

### Problem: Knight Probability (LC 688)

```java
class Solution {
    public double knightProbability(int n, int k, int row, int column) {
        double[][] dp = new double[n][n];
        dp[row][column] = 1.0;
        int[][] dirs = {{-2,-1},{-2,1},{-1,-2},{-1,2},{1,-2},{1,2},{2,-1},{2,1}};

        for (int step = 0; step < k; step++) {
            double[][] ndp = new double[n][n];
            for (int i = 0; i < n; i++) {
                for (int j = 0; j < n; j++) {
                    if (dp[i][j] == 0) continue;
                    for (int[] d : dirs) {
                        int ni = i + d[0], nj = j + d[1];
                        if (ni >= 0 && ni < n && nj >= 0 && nj < n) {
                            ndp[ni][nj] += dp[i][j] / 8.0;
                        }
                    }
                }
            }
            dp = ndp;
        }

        double prob = 0;
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                prob += dp[i][j];
        return prob;
    }
}
```

---

## Pattern 10: Counting DP with Combinatorics

### Problem: Unique BSTs (LC 96) - Catalan Numbers

```java
class Solution {
    public int numTrees(int n) {
        int[] dp = new int[n + 1];
        dp[0] = dp[1] = 1;
        for (int i = 2; i <= n; i++) {
            for (int j = 0; j < i; j++) {
                dp[i] += dp[j] * dp[i - 1 - j];
            }
        }
        return dp[n];
    }
}
```

### Problem: Count All Valid Pickup and Delivery Options (LC 1359)

```java
class Solution {
    public int countOrders(int n) {
        final int MOD = 1_000_000_007;
        long result = 1;
        for (int i = 2; i <= n; i++) {
            // Insert pair i: (2i-1) positions for pickup, then delivery after it
            // = (2i-1) * (2i) / 2 = (2i-1) * i ways...
            // Actually: (2i-1) choices for pickup position × i valid delivery positions
            // Simpler: there are (2i-1) gaps, delivery must be after pickup
            // = (2i-1) * (2i-1 + 1) / 2 = (2i-1) * i
            result = result * (2 * i - 1) % MOD * i % MOD;
        }
        return (int) result;
    }
}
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
