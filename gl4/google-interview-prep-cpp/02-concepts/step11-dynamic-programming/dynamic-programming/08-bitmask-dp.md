# Dynamic Programming - Bitmask DP

## Pattern: Subset/State Compression

State: `dp[mask]` where mask is a bitmask representing which elements have been selected/visited.
**Use when**: n <= 20 (since 2^20 ≈ 10^6 states)

---

## Core Concept

A bitmask of n bits represents a subset of n elements:
- Bit i is 1 → element i is included
- Bit i is 0 → element i is not included

### Bit Manipulation Essentials

```cpp
// Check if bit i is set
bool isSet = (mask >> i) & 1;

// Set bit i
int newMask = mask | (1 << i);

// Clear bit i  
int newMask = mask & ~(1 << i);

// Count set bits
int count = __builtin_popcount(mask);

// Iterate over all subsets of mask
for (int sub = mask; sub > 0; sub = (sub - 1) & mask) {
    // sub is a subset of mask
}

// Iterate over all set bits
for (int temp = mask; temp; temp &= (temp - 1)) {
    int bit = __builtin_ctz(temp); // lowest set bit position
}
```

---

## Problem 1: Travelling Salesman Problem (TSP)

**State**: dp[mask][i] = min cost to visit all cities in mask, ending at city i
**Transition**: dp[mask][i] = min(dp[mask ^ (1<<i)][j] + dist[j][i]) for all j in mask

```cpp
int tsp(vector<vector<int>>& dist) {
    int n = dist.size();
    vector<vector<int>> dp(1 << n, vector<int>(n, INT_MAX));
    dp[1][0] = 0; // start at city 0
    
    for (int mask = 1; mask < (1 << n); mask++) {
        for (int i = 0; i < n; i++) {
            if (!(mask & (1 << i))) continue; // i must be in mask
            if (dp[mask][i] == INT_MAX) continue;
            
            for (int j = 0; j < n; j++) {
                if (mask & (1 << j)) continue; // j not yet visited
                int newMask = mask | (1 << j);
                dp[newMask][j] = min(dp[newMask][j], dp[mask][i] + dist[i][j]);
            }
        }
    }
    
    int fullMask = (1 << n) - 1;
    int ans = INT_MAX;
    for (int i = 0; i < n; i++) {
        ans = min(ans, dp[fullMask][i] + dist[i][0]);
    }
    return ans;
}
```

**Complexity**: O(2^n * n^2)

---

## Problem 2: Shortest Path Visiting All Nodes (LC 847)

**State**: dp[mask][i] = min edges to visit all nodes in mask, currently at node i
**Approach**: BFS with state (mask, node)

```cpp
class Solution {
public:
    int shortestPathLength(vector<vector<int>>& graph) {
        int n = graph.size();
        int fullMask = (1 << n) - 1;
        
        // BFS: {mask, node}
        vector<vector<bool>> visited(1 << n, vector<bool>(n, false));
        queue<tuple<int, int, int>> q; // mask, node, distance
        
        for (int i = 0; i < n; i++) {
            q.push({1 << i, i, 0});
            visited[1 << i][i] = true;
        }
        
        while (!q.empty()) {
            auto [mask, node, dist] = q.front(); q.pop();
            if (mask == fullMask) return dist;
            
            for (int next : graph[node]) {
                int newMask = mask | (1 << next);
                if (!visited[newMask][next]) {
                    visited[newMask][next] = true;
                    q.push({newMask, next, dist + 1});
                }
            }
        }
        return -1;
    }
};
```

---

## Problem 3: Parallel Courses II (LC 1494)

**State**: dp[mask] = min semesters to complete courses in mask
**Transition**: Try all valid subsets of size <= k from available courses

```cpp
class Solution {
public:
    int minNumberOfSemesters(int n, vector<vector<int>>& relations, int k) {
        vector<int> prereq(n, 0);
        for (auto& r : relations) {
            prereq[r[1] - 1] |= (1 << (r[0] - 1));
        }
        
        vector<int> dp(1 << n, n);
        dp[0] = 0;
        
        for (int mask = 0; mask < (1 << n); mask++) {
            if (dp[mask] == n) continue;
            
            // Find available courses (all prereqs satisfied)
            int available = 0;
            for (int i = 0; i < n; i++) {
                if (!(mask & (1 << i)) && (prereq[i] & mask) == prereq[i]) {
                    available |= (1 << i);
                }
            }
            
            // Try all subsets of available with size <= k
            for (int sub = available; sub > 0; sub = (sub - 1) & available) {
                if (__builtin_popcount(sub) <= k) {
                    dp[mask | sub] = min(dp[mask | sub], dp[mask] + 1);
                }
            }
        }
        return dp[(1 << n) - 1];
    }
};
```

---

## Problem 4: Maximum Students Taking Exam (LC 1349)

**State**: dp[row][mask] = max students in rows 0..row with current row having pattern mask
**Transition**: Check compatibility with previous row and broken seats

```cpp
class Solution {
public:
    int maxStudents(vector<vector<char>>& seats) {
        int m = seats.size(), n = seats[0].size();
        vector<int> valid(m, 0); // valid seats bitmask per row
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                if (seats[i][j] == '.') valid[i] |= (1 << j);
        
        vector<int> prev(1 << n, -1);
        prev[0] = 0;
        
        for (int row = 0; row < m; row++) {
            vector<int> curr(1 << n, -1);
            for (int mask = 0; mask < (1 << n); mask++) {
                // Check mask is valid for this row
                if ((mask & valid[row]) != mask) continue; // only sit in valid seats
                if (mask & (mask << 1)) continue; // no two adjacent in same row
                
                int students = __builtin_popcount(mask);
                
                for (int prevMask = 0; prevMask < (1 << n); prevMask++) {
                    if (prev[prevMask] == -1) continue;
                    // No cheating: no upper-left or upper-right diagonal
                    if ((mask & (prevMask << 1)) || (mask & (prevMask >> 1))) continue;
                    curr[mask] = max(curr[mask], prev[prevMask] + students);
                }
            }
            prev = curr;
        }
        
        return *max_element(prev.begin(), prev.end());
    }
};
```

---

## Problem 5: Minimum Cost to Connect Two Groups (LC 1595)

**State**: dp[i][mask] = min cost connecting first i points from group1, with mask of group2 connected

```cpp
class Solution {
public:
    int connectTwoGroups(vector<vector<int>>& cost) {
        int m = cost.size(), n = cost[0].size();
        
        // Precompute: min cost to connect each group2 point
        vector<int> minCost(n, INT_MAX);
        for (int j = 0; j < n; j++)
            for (int i = 0; i < m; i++)
                minCost[j] = min(minCost[j], cost[i][j]);
        
        vector<int> dp(1 << n, INT_MAX);
        dp[0] = 0;
        
        for (int i = 0; i < m; i++) {
            vector<int> ndp(1 << n, INT_MAX);
            for (int mask = 0; mask < (1 << n); mask++) {
                if (dp[mask] == INT_MAX) continue;
                // Connect point i to at least one point in group2
                for (int j = 0; j < n; j++) {
                    int newMask = mask | (1 << j);
                    ndp[newMask] = min(ndp[newMask], dp[mask] + cost[i][j]);
                }
            }
            dp = ndp;
        }
        
        // Ensure all group2 points are connected
        int ans = INT_MAX;
        for (int mask = 0; mask < (1 << n); mask++) {
            if (dp[mask] == INT_MAX) continue;
            int extra = 0;
            for (int j = 0; j < n; j++) {
                if (!(mask & (1 << j))) extra += minCost[j];
            }
            ans = min(ans, dp[mask] + extra);
        }
        return ans;
    }
};
```

---

## Problem 6: Number of Ways to Wear Hats (LC 1434)

**State**: dp[mask] = number of ways to assign hats such that people in mask have hats
**Key**: Iterate over hats (40 hats), not people (10 people)

```cpp
class Solution {
public:
    int numberWays(vector<vector<int>>& hats) {
        int n = hats.size();
        const int MOD = 1e9 + 7;
        
        // For each hat, which people can wear it?
        vector<vector<int>> hatToPeople(41);
        for (int i = 0; i < n; i++)
            for (int h : hats[i])
                hatToPeople[h].push_back(i);
        
        int fullMask = (1 << n) - 1;
        vector<int> dp(1 << n, 0);
        dp[0] = 1;
        
        for (int hat = 1; hat <= 40; hat++) {
            for (int mask = fullMask; mask >= 0; mask--) { // reverse to avoid reusing hat
                for (int person : hatToPeople[hat]) {
                    if (mask & (1 << person)) continue; // person already has a hat
                    dp[mask | (1 << person)] = (dp[mask | (1 << person)] + dp[mask]) % MOD;
                }
            }
        }
        return dp[fullMask];
    }
};
```

---

## Problem 7: Find the Shortest Superstring (LC 943)

**State**: dp[mask][i] = min length superstring containing strings in mask, ending with string i

```cpp
class Solution {
public:
    string shortestSuperstring(vector<string>& words) {
        int n = words.size();
        
        // Precompute overlap[i][j] = overlap length when j follows i
        vector<vector<int>> overlap(n, vector<int>(n, 0));
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                if (i == j) continue;
                int maxOvlp = min(words[i].size(), words[j].size());
                for (int k = maxOvlp; k >= 0; k--) {
                    if (words[i].substr(words[i].size() - k) == words[j].substr(0, k)) {
                        overlap[i][j] = k;
                        break;
                    }
                }
            }
        }
        
        // dp[mask][i] = max total overlap for strings in mask ending at i
        vector<vector<int>> dp(1 << n, vector<int>(n, 0));
        vector<vector<int>> parent(1 << n, vector<int>(n, -1));
        
        for (int mask = 1; mask < (1 << n); mask++) {
            for (int i = 0; i < n; i++) {
                if (!(mask & (1 << i))) continue;
                int prevMask = mask ^ (1 << i);
                if (prevMask == 0) continue;
                
                for (int j = 0; j < n; j++) {
                    if (!(prevMask & (1 << j))) continue;
                    int val = dp[prevMask][j] + overlap[j][i];
                    if (val > dp[mask][i]) {
                        dp[mask][i] = val;
                        parent[mask][i] = j;
                    }
                }
            }
        }
        
        // Find best ending point
        int fullMask = (1 << n) - 1;
        int last = 0;
        for (int i = 1; i < n; i++)
            if (dp[fullMask][i] > dp[fullMask][last]) last = i;
        
        // Reconstruct
        vector<int> order;
        int mask = fullMask;
        while (last != -1) {
            order.push_back(last);
            int prev = parent[mask][last];
            mask ^= (1 << last);
            last = prev;
        }
        reverse(order.begin(), order.end());
        
        string result = words[order[0]];
        for (int i = 1; i < n; i++) {
            int ovlp = overlap[order[i-1]][order[i]];
            result += words[order[i]].substr(ovlp);
        }
        return result;
    }
};
```

---

## Problem 8: Minimum XOR Sum of Two Arrays (LC 1879)

**State**: dp[mask] = min XOR sum matching first popcount(mask) elements of nums1 to elements in mask from nums2

```cpp
class Solution {
public:
    int minimumXORSum(vector<int>& nums1, vector<int>& nums2) {
        int n = nums1.size();
        vector<int> dp(1 << n, INT_MAX);
        dp[0] = 0;
        
        for (int mask = 0; mask < (1 << n); mask++) {
            int i = __builtin_popcount(mask); // which element of nums1 we're assigning
            if (i >= n) continue;
            
            for (int j = 0; j < n; j++) {
                if (mask & (1 << j)) continue;
                dp[mask | (1 << j)] = min(dp[mask | (1 << j)], 
                    dp[mask] + (nums1[i] ^ nums2[j]));
            }
        }
        return dp[(1 << n) - 1];
    }
};
```

---

## Subset Enumeration Pattern

### Iterate all subsets of a given mask:
```cpp
for (int sub = mask; sub > 0; sub = (sub - 1) & mask) {
    // sub is a non-empty subset of mask
    int complement = mask ^ sub;
}
// Don't forget sub = 0 (empty subset) if needed
```

**Complexity**: Sum over all masks of number of subsets = 3^n (each element is in mask-only, sub-only, or neither)

---

## Bitmask DP Summary

| Problem Type | State | Complexity |
|-------------|-------|------------|
| TSP | dp[mask][last] | O(2^n * n^2) |
| Assignment | dp[mask] | O(2^n * n) |
| Set cover | dp[mask] | O(2^n * n) or O(3^n) |
| Row-by-row (grid) | dp[prevRowMask] | O(2^n * 2^n * rows) |
| Subset partition | dp[mask] with subset enum | O(3^n) |
| BFS on mask+pos | (mask, position) | O(2^n * n) |

### When to use:
- n <= 15-20 elements that can be "chosen" or "visited"
- Need to track exact subset of elements selected
- Assignment/matching problems
- Permutation-dependent problems
