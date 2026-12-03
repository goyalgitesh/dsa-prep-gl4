# Dynamic Programming - Advanced Patterns

## Pattern 1: DP on DAGs (Topological Order)

### When to use
When dependencies form a directed acyclic graph and you need longest/shortest path or counting.

### Template
```cpp
// Topological sort + DP
vector<int> inDegree(n, 0);
for (edges...) inDegree[to]++;
queue<int> q;
for (int i = 0; i < n; i++) if (inDegree[i] == 0) q.push(i);

while (!q.empty()) {
    int node = q.front(); q.pop();
    for (int next : adj[node]) {
        dp[next] = optimize(dp[next], dp[node] + cost);
        if (--inDegree[next] == 0) q.push(next);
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

```cpp
class Solution {
public:
    int numTilings(int n) {
        const int MOD = 1e9 + 7;
        // States: both rows filled (f), top only (t), bottom only (b)
        long long f = 1, t = 0, b = 0;
        
        for (int i = 1; i <= n; i++) {
            long long nf = (f + t + b + (i >= 2 ? f : 0)) % MOD;
            // Actually use the full recurrence:
            // Let's use the standard approach
            long long nt = (f + b) % MOD; // was: prev_f + prev_b
            long long nb = (f + t) % MOD; // was: prev_f + prev_t
            nf = (f + t + b) % MOD;       // was: prev_f + prev_t + prev_b
            
            // Correct recurrence for 2xN tiling with dominoes and trominoes:
            f = nf; t = nt; b = nb;
        }
        return f;
    }
};
```

Let me provide the correct solution:

```cpp
class Solution {
public:
    int numTilings(int n) {
        const int MOD = 1e9 + 7;
        if (n <= 2) return n;
        
        // dp[i] = number of ways to tile 2×i
        // Recurrence: dp[i] = 2*dp[i-1] + dp[i-3]
        // Or use states: full, top-missing, bottom-missing
        vector<long long> dp(n + 1);
        dp[0] = 1; dp[1] = 1; dp[2] = 2;
        
        for (int i = 3; i <= n; i++) {
            dp[i] = (2 * dp[i-1] + dp[i-3]) % MOD;
        }
        return dp[n];
    }
};
```

---

## Pattern 3: DP with Monotonic Queue Optimization

### When to use
When transition is dp[i] = min/max(dp[j] + cost) for j in sliding window [i-k, i-1].

### Template
```cpp
deque<int> dq;
for (int i = 0; i < n; i++) {
    while (!dq.empty() && dq.front() < i - k) dq.pop_front();
    dp[i] = dp[dq.front()] + cost[i]; // use front (optimal in window)
    while (!dq.empty() && dp[dq.back()] >= dp[i]) dq.pop_back();
    dq.push_back(i);
}
```

### Problem: Jump Game VI (LC 1696)
```cpp
class Solution {
public:
    int maxResult(vector<int>& nums, int k) {
        int n = nums.size();
        deque<int> dq;
        vector<int> dp(n);
        dp[0] = nums[0];
        dq.push_back(0);
        
        for (int i = 1; i < n; i++) {
            while (!dq.empty() && dq.front() < i - k) dq.pop_front();
            dp[i] = dp[dq.front()] + nums[i];
            while (!dq.empty() && dp[dq.back()] <= dp[i]) dq.pop_back();
            dq.push_back(i);
        }
        return dp[n-1];
    }
};
```

---

## Pattern 4: DP with Convex Hull Trick (CHT)

### When to use
Transition: dp[i] = min(dp[j] + a[i]*b[j]) where one of a[i], b[j] is monotonic.
Reduces O(n^2) → O(n).

### Template (when slopes are monotonic)
```cpp
struct Line {
    long long m, b; // y = mx + b
    long long eval(long long x) { return m * x + b; }
};

deque<Line> hull;

bool bad(Line l1, Line l2, Line l3) {
    // l2 is never optimal if intersection of l1,l3 is below l2
    return (double)(l3.b - l1.b) / (l1.m - l3.m) <= 
           (double)(l2.b - l1.b) / (l1.m - l2.m);
}

void addLine(long long m, long long b) {
    Line l = {m, b};
    while (hull.size() >= 2 && bad(hull[hull.size()-2], hull[hull.size()-1], l))
        hull.pop_back();
    hull.push_back(l);
}

long long query(long long x) {
    while (hull.size() >= 2 && hull[0].eval(x) >= hull[1].eval(x))
        hull.pop_front();
    return hull[0].eval(x);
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
```cpp
vector<vector<int>> dp(n, vector<int>(n, 0));
vector<vector<int>> opt(n, vector<int>(n, 0));

// Base case
for (int i = 0; i < n; i++) opt[i][i] = i;

for (int len = 2; len <= n; len++) {
    for (int i = 0; i + len - 1 < n; i++) {
        int j = i + len - 1;
        dp[i][j] = INT_MAX;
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

---

## Pattern 6: Divide and Conquer Optimization

### When to use
dp[i][j] = min(dp[i-1][k] + C(k+1, j)) where optimal k is monotone in j.
Reduces O(n*m*n) → O(n*m*log n).

### Template
```cpp
void solve(int layer, int lo, int hi, int optLo, int optHi) {
    if (lo > hi) return;
    int mid = (lo + hi) / 2;
    int opt = optLo;
    dp[layer][mid] = INT_MAX;
    
    for (int k = optLo; k <= min(mid - 1, optHi); k++) {
        int val = dp[layer-1][k] + cost(k + 1, mid);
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
```cpp
// F[mask] = sum of A[sub] for all submasks sub of mask
vector<int> F = A; // copy initial values

for (int i = 0; i < n; i++) {
    for (int mask = 0; mask < (1 << n); mask++) {
        if (mask & (1 << i)) {
            F[mask] += F[mask ^ (1 << i)];
        }
    }
}
```

### Problem: Count pairs where a & b == 0
```cpp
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

```cpp
class Solution {
public:
    double soupServings(int n) {
        n = (n + 24) / 25; // scale down
        if (n >= 500) return 1.0; // converges to 1
        
        vector<vector<double>> dp(n + 1, vector<double>(n + 1, 0));
        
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
                    dp[max(0, a-4)][b] +
                    dp[max(0, a-3)][max(0, b-1)] +
                    dp[max(0, a-2)][max(0, b-2)] +
                    dp[max(0, a-1)][max(0, b-3)]
                );
            }
        }
        return dp[n][n];
    }
};
```

### Problem: Knight Probability (LC 688)

```cpp
class Solution {
public:
    double knightProbability(int n, int k, int row, int column) {
        vector<vector<double>> dp(n, vector<double>(n, 0));
        dp[row][column] = 1.0;
        int dirs[8][2] = {{-2,-1},{-2,1},{-1,-2},{-1,2},{1,-2},{1,2},{2,-1},{2,1}};
        
        for (int step = 0; step < k; step++) {
            vector<vector<double>> ndp(n, vector<double>(n, 0));
            for (int i = 0; i < n; i++) {
                for (int j = 0; j < n; j++) {
                    if (dp[i][j] == 0) continue;
                    for (auto& d : dirs) {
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
};
```

---

## Pattern 10: Counting DP with Combinatorics

### Problem: Unique BSTs (LC 96) - Catalan Numbers

```cpp
class Solution {
public:
    int numTrees(int n) {
        vector<int> dp(n + 1, 0);
        dp[0] = dp[1] = 1;
        for (int i = 2; i <= n; i++) {
            for (int j = 0; j < i; j++) {
                dp[i] += dp[j] * dp[i - 1 - j];
            }
        }
        return dp[n];
    }
};
```

### Problem: Count All Valid Pickup and Delivery Options (LC 1359)

```cpp
class Solution {
public:
    int countOrders(int n) {
        const int MOD = 1e9 + 7;
        long long result = 1;
        for (int i = 2; i <= n; i++) {
            // Insert pair i: (2i-1) positions for pickup, then delivery after it
            // = (2i-1) * (2i) / 2 = (2i-1) * i ways... 
            // Actually: (2i-1) choices for pickup position × i valid delivery positions
            // Simpler: there are (2i-1) gaps, delivery must be after pickup
            // = (2i-1) * (2i-1 + 1) / 2 = (2i-1) * i
            result = result * (2 * i - 1) % MOD * i % MOD;
        }
        return result;
    }
};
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
