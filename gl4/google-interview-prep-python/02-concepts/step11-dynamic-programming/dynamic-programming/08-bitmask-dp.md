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

```python
# Check if bit i is set
isSet = (mask >> i) & 1

# Set bit i
newMask = mask | (1 << i)

# Clear bit i
newMask = mask & ~(1 << i)

# Count set bits
count = mask.bit_count()  # Python 3.10+; or bin(mask).count('1')

# Iterate over all subsets of mask
sub = mask
while sub > 0:
    # sub is a subset of mask
    sub = (sub - 1) & mask

# Iterate over all set bits
temp = mask
while temp:
    bit = (temp & -temp).bit_length() - 1  # lowest set bit position
    temp &= temp - 1
```

---

## Problem 1: Travelling Salesman Problem (TSP)

**State**: dp[mask][i] = min cost to visit all cities in mask, ending at city i
**Transition**: dp[mask][i] = min(dp[mask ^ (1<<i)][j] + dist[j][i]) for all j in mask

```python
def tsp(dist: list[list[int]]) -> int:
    n = len(dist)
    INF = float('inf')
    dp = [[INF] * n for _ in range(1 << n)]
    dp[1][0] = 0  # start at city 0

    for mask in range(1, 1 << n):
        for i in range(n):
            if not (mask & (1 << i)):
                continue  # i must be in mask
            if dp[mask][i] == INF:
                continue

            for j in range(n):
                if mask & (1 << j):
                    continue  # j not yet visited
                newMask = mask | (1 << j)
                dp[newMask][j] = min(dp[newMask][j], dp[mask][i] + dist[i][j])

    fullMask = (1 << n) - 1
    ans = INF
    for i in range(n):
        ans = min(ans, dp[fullMask][i] + dist[i][0])
    return ans
```

**Complexity**: O(2^n * n^2)

---

## Problem 2: Shortest Path Visiting All Nodes (LC 847)

**State**: dp[mask][i] = min edges to visit all nodes in mask, currently at node i
**Approach**: BFS with state (mask, node)

```python
from collections import deque

class Solution:
    def shortestPathLength(self, graph: list[list[int]]) -> int:
        n = len(graph)
        fullMask = (1 << n) - 1

        # BFS: (mask, node, distance)
        visited = [[False] * n for _ in range(1 << n)]
        q = deque()

        for i in range(n):
            q.append((1 << i, i, 0))
            visited[1 << i][i] = True

        while q:
            mask, node, dist = q.popleft()
            if mask == fullMask:
                return dist

            for nxt in graph[node]:
                newMask = mask | (1 << nxt)
                if not visited[newMask][nxt]:
                    visited[newMask][nxt] = True
                    q.append((newMask, nxt, dist + 1))
        return -1
```

---

## Problem 3: Parallel Courses II (LC 1494)

**State**: dp[mask] = min semesters to complete courses in mask
**Transition**: Try all valid subsets of size <= k from available courses

```python
class Solution:
    def minNumberOfSemesters(self, n: int, relations: list[list[int]], k: int) -> int:
        prereq = [0] * n
        for a, b in relations:
            prereq[b - 1] |= (1 << (a - 1))

        dp = [n] * (1 << n)
        dp[0] = 0

        for mask in range(1 << n):
            if dp[mask] == n:
                continue

            # Find available courses (all prereqs satisfied)
            available = 0
            for i in range(n):
                if not (mask & (1 << i)) and (prereq[i] & mask) == prereq[i]:
                    available |= (1 << i)

            # Try all subsets of available with size <= k
            sub = available
            while sub > 0:
                if sub.bit_count() <= k:
                    dp[mask | sub] = min(dp[mask | sub], dp[mask] + 1)
                sub = (sub - 1) & available
        return dp[(1 << n) - 1]
```

---

## Problem 4: Maximum Students Taking Exam (LC 1349)

**State**: dp[row][mask] = max students in rows 0..row with current row having pattern mask
**Transition**: Check compatibility with previous row and broken seats

```python
class Solution:
    def maxStudents(self, seats: list[list[str]]) -> int:
        m, n = len(seats), len(seats[0])
        valid = [0] * m  # valid seats bitmask per row
        for i in range(m):
            for j in range(n):
                if seats[i][j] == '.':
                    valid[i] |= (1 << j)

        prev = [-1] * (1 << n)
        prev[0] = 0

        for row in range(m):
            curr = [-1] * (1 << n)
            for mask in range(1 << n):
                # Check mask is valid for this row
                if (mask & valid[row]) != mask:
                    continue  # only sit in valid seats
                if mask & (mask << 1):
                    continue  # no two adjacent in same row

                students = mask.bit_count()

                for prevMask in range(1 << n):
                    if prev[prevMask] == -1:
                        continue
                    # No cheating: no upper-left or upper-right diagonal
                    if (mask & (prevMask << 1)) or (mask & (prevMask >> 1)):
                        continue
                    curr[mask] = max(curr[mask], prev[prevMask] + students)
            prev = curr

        return max(prev)
```

---

## Problem 5: Minimum Cost to Connect Two Groups (LC 1595)

**State**: dp[i][mask] = min cost connecting first i points from group1, with mask of group2 connected

```python
class Solution:
    def connectTwoGroups(self, cost: list[list[int]]) -> int:
        m, n = len(cost), len(cost[0])
        INF = float('inf')

        # Precompute: min cost to connect each group2 point
        minCost = [INF] * n
        for j in range(n):
            for i in range(m):
                minCost[j] = min(minCost[j], cost[i][j])

        dp = [INF] * (1 << n)
        dp[0] = 0

        for i in range(m):
            ndp = [INF] * (1 << n)
            for mask in range(1 << n):
                if dp[mask] == INF:
                    continue
                # Connect point i to at least one point in group2
                for j in range(n):
                    newMask = mask | (1 << j)
                    ndp[newMask] = min(ndp[newMask], dp[mask] + cost[i][j])
            dp = ndp

        # Ensure all group2 points are connected
        ans = INF
        for mask in range(1 << n):
            if dp[mask] == INF:
                continue
            extra = 0
            for j in range(n):
                if not (mask & (1 << j)):
                    extra += minCost[j]
            ans = min(ans, dp[mask] + extra)
        return ans
```

---

## Problem 6: Number of Ways to Wear Hats (LC 1434)

**State**: dp[mask] = number of ways to assign hats such that people in mask have hats
**Key**: Iterate over hats (40 hats), not people (10 people)

```python
class Solution:
    def numberWays(self, hats: list[list[int]]) -> int:
        n = len(hats)
        MOD = 10**9 + 7

        # For each hat, which people can wear it?
        hatToPeople = [[] for _ in range(41)]
        for i in range(n):
            for h in hats[i]:
                hatToPeople[h].append(i)

        fullMask = (1 << n) - 1
        dp = [0] * (1 << n)
        dp[0] = 1

        for hat in range(1, 41):
            for mask in range(fullMask, -1, -1):  # reverse to avoid reusing hat
                for person in hatToPeople[hat]:
                    if mask & (1 << person):
                        continue  # person already has a hat
                    dp[mask | (1 << person)] = (dp[mask | (1 << person)] + dp[mask]) % MOD
        return dp[fullMask]
```

---

## Problem 7: Find the Shortest Superstring (LC 943)

**State**: dp[mask][i] = min length superstring containing strings in mask, ending with string i

```python
class Solution:
    def shortestSuperstring(self, words: list[str]) -> str:
        n = len(words)

        # Precompute overlap[i][j] = overlap length when j follows i
        overlap = [[0] * n for _ in range(n)]
        for i in range(n):
            for j in range(n):
                if i == j:
                    continue
                maxOvlp = min(len(words[i]), len(words[j]))
                for k in range(maxOvlp, -1, -1):
                    if words[i][len(words[i]) - k:] == words[j][:k]:
                        overlap[i][j] = k
                        break

        # dp[mask][i] = max total overlap for strings in mask ending at i
        dp = [[0] * n for _ in range(1 << n)]
        parent = [[-1] * n for _ in range(1 << n)]

        for mask in range(1, 1 << n):
            for i in range(n):
                if not (mask & (1 << i)):
                    continue
                prevMask = mask ^ (1 << i)
                if prevMask == 0:
                    continue

                for j in range(n):
                    if not (prevMask & (1 << j)):
                        continue
                    val = dp[prevMask][j] + overlap[j][i]
                    if val > dp[mask][i]:
                        dp[mask][i] = val
                        parent[mask][i] = j

        # Find best ending point
        fullMask = (1 << n) - 1
        last = 0
        for i in range(1, n):
            if dp[fullMask][i] > dp[fullMask][last]:
                last = i

        # Reconstruct
        order = []
        mask = fullMask
        while last != -1:
            order.append(last)
            prev = parent[mask][last]
            mask ^= (1 << last)
            last = prev
        order.reverse()

        result = [words[order[0]]]
        for i in range(1, n):
            ovlp = overlap[order[i-1]][order[i]]
            result.append(words[order[i]][ovlp:])
        return "".join(result)
```

---

## Problem 8: Minimum XOR Sum of Two Arrays (LC 1879)

**State**: dp[mask] = min XOR sum matching first popcount(mask) elements of nums1 to elements in mask from nums2

```python
class Solution:
    def minimumXORSum(self, nums1: list[int], nums2: list[int]) -> int:
        n = len(nums1)
        dp = [float('inf')] * (1 << n)
        dp[0] = 0

        for mask in range(1 << n):
            i = mask.bit_count()  # which element of nums1 we're assigning
            if i >= n:
                continue

            for j in range(n):
                if mask & (1 << j):
                    continue
                dp[mask | (1 << j)] = min(dp[mask | (1 << j)],
                    dp[mask] + (nums1[i] ^ nums2[j]))
        return dp[(1 << n) - 1]
```

---

## Subset Enumeration Pattern

### Iterate all subsets of a given mask:
```python
sub = mask
while sub > 0:
    # sub is a non-empty subset of mask
    complement = mask ^ sub
    sub = (sub - 1) & mask
# Don't forget sub = 0 (empty subset) if needed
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
