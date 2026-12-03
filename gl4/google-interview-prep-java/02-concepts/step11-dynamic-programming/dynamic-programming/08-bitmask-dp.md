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

```java
// Check if bit i is set
boolean isSet = ((mask >> i) & 1) == 1;

// Set bit i
int newMask = mask | (1 << i);

// Clear bit i
int newMask = mask & ~(1 << i);

// Count set bits
int count = Integer.bitCount(mask);

// Iterate over all subsets of mask
for (int sub = mask; sub > 0; sub = (sub - 1) & mask) {
    // sub is a subset of mask
}

// Iterate over all set bits
for (int temp = mask; temp != 0; temp &= (temp - 1)) {
    int bit = Integer.numberOfTrailingZeros(temp); // lowest set bit position
}
```

---

## Problem 1: Travelling Salesman Problem (TSP)

**State**: dp[mask][i] = min cost to visit all cities in mask, ending at city i
**Transition**: dp[mask][i] = min(dp[mask ^ (1<<i)][j] + dist[j][i]) for all j in mask

```java
static int tsp(int[][] dist) {
    int n = dist.length;
    int[][] dp = new int[1 << n][n];
    for (int[] row : dp) Arrays.fill(row, Integer.MAX_VALUE);
    dp[1][0] = 0; // start at city 0

    for (int mask = 1; mask < (1 << n); mask++) {
        for (int i = 0; i < n; i++) {
            if ((mask & (1 << i)) == 0) continue; // i must be in mask
            if (dp[mask][i] == Integer.MAX_VALUE) continue;

            for (int j = 0; j < n; j++) {
                if ((mask & (1 << j)) != 0) continue; // j not yet visited
                int newMask = mask | (1 << j);
                dp[newMask][j] = Math.min(dp[newMask][j], dp[mask][i] + dist[i][j]);
            }
        }
    }

    int fullMask = (1 << n) - 1;
    int ans = Integer.MAX_VALUE;
    for (int i = 0; i < n; i++) {
        ans = Math.min(ans, dp[fullMask][i] + dist[i][0]);
    }
    return ans;
}
```

**Complexity**: O(2^n * n^2)

---

## Problem 2: Shortest Path Visiting All Nodes (LC 847)

**State**: dp[mask][i] = min edges to visit all nodes in mask, currently at node i
**Approach**: BFS with state (mask, node)

```java
class Solution {
    public int shortestPathLength(int[][] graph) {
        int n = graph.length;
        int fullMask = (1 << n) - 1;

        // BFS: {mask, node, distance}
        boolean[][] visited = new boolean[1 << n][n];
        Deque<int[]> q = new ArrayDeque<>();

        for (int i = 0; i < n; i++) {
            q.offer(new int[]{1 << i, i, 0});
            visited[1 << i][i] = true;
        }

        while (!q.isEmpty()) {
            int[] cur = q.poll();
            int mask = cur[0], node = cur[1], dist = cur[2];
            if (mask == fullMask) return dist;

            for (int next : graph[node]) {
                int newMask = mask | (1 << next);
                if (!visited[newMask][next]) {
                    visited[newMask][next] = true;
                    q.offer(new int[]{newMask, next, dist + 1});
                }
            }
        }
        return -1;
    }
}
```

---

## Problem 3: Parallel Courses II (LC 1494)

**State**: dp[mask] = min semesters to complete courses in mask
**Transition**: Try all valid subsets of size <= k from available courses

```java
class Solution {
    public int minNumberOfSemesters(int n, int[][] relations, int k) {
        int[] prereq = new int[n];
        for (int[] r : relations) {
            prereq[r[1] - 1] |= (1 << (r[0] - 1));
        }

        int[] dp = new int[1 << n];
        Arrays.fill(dp, n);
        dp[0] = 0;

        for (int mask = 0; mask < (1 << n); mask++) {
            if (dp[mask] == n) continue;

            // Find available courses (all prereqs satisfied)
            int available = 0;
            for (int i = 0; i < n; i++) {
                if ((mask & (1 << i)) == 0 && (prereq[i] & mask) == prereq[i]) {
                    available |= (1 << i);
                }
            }

            // Try all subsets of available with size <= k
            for (int sub = available; sub > 0; sub = (sub - 1) & available) {
                if (Integer.bitCount(sub) <= k) {
                    dp[mask | sub] = Math.min(dp[mask | sub], dp[mask] + 1);
                }
            }
        }
        return dp[(1 << n) - 1];
    }
}
```

---

## Problem 4: Maximum Students Taking Exam (LC 1349)

**State**: dp[row][mask] = max students in rows 0..row with current row having pattern mask
**Transition**: Check compatibility with previous row and broken seats

```java
class Solution {
    public int maxStudents(char[][] seats) {
        int m = seats.length, n = seats[0].length;
        int[] valid = new int[m]; // valid seats bitmask per row
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                if (seats[i][j] == '.') valid[i] |= (1 << j);

        int[] prev = new int[1 << n];
        Arrays.fill(prev, -1);
        prev[0] = 0;

        for (int row = 0; row < m; row++) {
            int[] curr = new int[1 << n];
            Arrays.fill(curr, -1);
            for (int mask = 0; mask < (1 << n); mask++) {
                // Check mask is valid for this row
                if ((mask & valid[row]) != mask) continue; // only sit in valid seats
                if ((mask & (mask << 1)) != 0) continue; // no two adjacent in same row

                int students = Integer.bitCount(mask);

                for (int prevMask = 0; prevMask < (1 << n); prevMask++) {
                    if (prev[prevMask] == -1) continue;
                    // No cheating: no upper-left or upper-right diagonal
                    if ((mask & (prevMask << 1)) != 0 || (mask & (prevMask >> 1)) != 0) continue;
                    curr[mask] = Math.max(curr[mask], prev[prevMask] + students);
                }
            }
            prev = curr;
        }

        int best = 0;
        for (int v : prev) best = Math.max(best, v);
        return best;
    }
}
```

---

## Problem 5: Minimum Cost to Connect Two Groups (LC 1595)

**State**: dp[i][mask] = min cost connecting first i points from group1, with mask of group2 connected

```java
class Solution {
    public int connectTwoGroups(List<List<Integer>> cost) {
        int m = cost.size(), n = cost.get(0).size();

        // Precompute: min cost to connect each group2 point
        int[] minCost = new int[n];
        Arrays.fill(minCost, Integer.MAX_VALUE);
        for (int j = 0; j < n; j++)
            for (int i = 0; i < m; i++)
                minCost[j] = Math.min(minCost[j], cost.get(i).get(j));

        int[] dp = new int[1 << n];
        Arrays.fill(dp, Integer.MAX_VALUE);
        dp[0] = 0;

        for (int i = 0; i < m; i++) {
            int[] ndp = new int[1 << n];
            Arrays.fill(ndp, Integer.MAX_VALUE);
            for (int mask = 0; mask < (1 << n); mask++) {
                if (dp[mask] == Integer.MAX_VALUE) continue;
                // Connect point i to at least one point in group2
                for (int j = 0; j < n; j++) {
                    int newMask = mask | (1 << j);
                    ndp[newMask] = Math.min(ndp[newMask], dp[mask] + cost.get(i).get(j));
                }
            }
            dp = ndp;
        }

        // Ensure all group2 points are connected
        int ans = Integer.MAX_VALUE;
        for (int mask = 0; mask < (1 << n); mask++) {
            if (dp[mask] == Integer.MAX_VALUE) continue;
            int extra = 0;
            for (int j = 0; j < n; j++) {
                if ((mask & (1 << j)) == 0) extra += minCost[j];
            }
            ans = Math.min(ans, dp[mask] + extra);
        }
        return ans;
    }
}
```

---

## Problem 6: Number of Ways to Wear Hats (LC 1434)

**State**: dp[mask] = number of ways to assign hats such that people in mask have hats
**Key**: Iterate over hats (40 hats), not people (10 people)

```java
class Solution {
    public int numberWays(List<List<Integer>> hats) {
        int n = hats.size();
        final int MOD = 1_000_000_007;

        // For each hat, which people can wear it?
        List<List<Integer>> hatToPeople = new ArrayList<>();
        for (int h = 0; h <= 40; h++) hatToPeople.add(new ArrayList<>());
        for (int i = 0; i < n; i++)
            for (int h : hats.get(i))
                hatToPeople.get(h).add(i);

        int fullMask = (1 << n) - 1;
        int[] dp = new int[1 << n];
        dp[0] = 1;

        for (int hat = 1; hat <= 40; hat++) {
            for (int mask = fullMask; mask >= 0; mask--) { // reverse to avoid reusing hat
                for (int person : hatToPeople.get(hat)) {
                    if ((mask & (1 << person)) != 0) continue; // person already has a hat
                    dp[mask | (1 << person)] = (dp[mask | (1 << person)] + dp[mask]) % MOD;
                }
            }
        }
        return dp[fullMask];
    }
}
```

---

## Problem 7: Find the Shortest Superstring (LC 943)

**State**: dp[mask][i] = min length superstring containing strings in mask, ending with string i

```java
class Solution {
    public String shortestSuperstring(String[] words) {
        int n = words.length;

        // Precompute overlap[i][j] = overlap length when j follows i
        int[][] overlap = new int[n][n];
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                if (i == j) continue;
                int maxOvlp = Math.min(words[i].length(), words[j].length());
                for (int k = maxOvlp; k >= 0; k--) {
                    if (words[i].substring(words[i].length() - k).equals(words[j].substring(0, k))) {
                        overlap[i][j] = k;
                        break;
                    }
                }
            }
        }

        // dp[mask][i] = max total overlap for strings in mask ending at i
        int[][] dp = new int[1 << n][n];
        int[][] parent = new int[1 << n][n];
        for (int[] row : parent) Arrays.fill(row, -1);

        for (int mask = 1; mask < (1 << n); mask++) {
            for (int i = 0; i < n; i++) {
                if ((mask & (1 << i)) == 0) continue;
                int prevMask = mask ^ (1 << i);
                if (prevMask == 0) continue;

                for (int j = 0; j < n; j++) {
                    if ((prevMask & (1 << j)) == 0) continue;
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
        List<Integer> order = new ArrayList<>();
        int mask = fullMask;
        while (last != -1) {
            order.add(last);
            int prev = parent[mask][last];
            mask ^= (1 << last);
            last = prev;
        }
        Collections.reverse(order);

        StringBuilder result = new StringBuilder(words[order.get(0)]);
        for (int i = 1; i < n; i++) {
            int ovlp = overlap[order.get(i - 1)][order.get(i)];
            result.append(words[order.get(i)].substring(ovlp));
        }
        return result.toString();
    }
}
```

---

## Problem 8: Minimum XOR Sum of Two Arrays (LC 1879)

**State**: dp[mask] = min XOR sum matching first popcount(mask) elements of nums1 to elements in mask from nums2

```java
class Solution {
    public int minimumXORSum(int[] nums1, int[] nums2) {
        int n = nums1.length;
        int[] dp = new int[1 << n];
        Arrays.fill(dp, Integer.MAX_VALUE);
        dp[0] = 0;

        for (int mask = 0; mask < (1 << n); mask++) {
            int i = Integer.bitCount(mask); // which element of nums1 we're assigning
            if (i >= n) continue;

            for (int j = 0; j < n; j++) {
                if ((mask & (1 << j)) != 0) continue;
                dp[mask | (1 << j)] = Math.min(dp[mask | (1 << j)],
                    dp[mask] + (nums1[i] ^ nums2[j]));
            }
        }
        return dp[(1 << n) - 1];
    }
}
```

---

## Subset Enumeration Pattern

### Iterate all subsets of a given mask:
```java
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
