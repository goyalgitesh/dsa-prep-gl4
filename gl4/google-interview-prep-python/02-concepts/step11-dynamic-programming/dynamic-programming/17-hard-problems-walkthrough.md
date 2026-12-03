# Dynamic Programming - Hard Problems Walkthrough

## Problem 1: Word Break II (LC 140)

**Problem**: Return all sentences that can be formed by segmenting s into dictionary words.

**Pattern**: DP to check feasibility + Backtracking to reconstruct.

```python
class Solution:
    def wordBreak(self, s: str, wordDict: list[str]) -> list[str]:
        dict_ = set(wordDict)
        n = len(s)

        # First check if segmentation is possible (avoid TLE)
        canBreak = [False] * (n + 1)
        canBreak[0] = True
        for i in range(1, n + 1):
            for j in range(i):
                if canBreak[j] and s[j:i] in dict_:
                    canBreak[i] = True

        result = []
        if not canBreak[n]:
            return result

        path = []
        self.backtrack(s, dict_, 0, path, result)
        return result

    def backtrack(self, s: str, dict_: set[str], start: int,
                  path: list[str], result: list[str]) -> None:
        if start == len(s):
            result.append(" ".join(path))
            return
        for end in range(start + 1, len(s) + 1):
            word = s[start:end]
            if word in dict_:
                path.append(word)
                self.backtrack(s, dict_, end, path, result)
                path.pop()
```

---

## Problem 2: Frog Jump (LC 403)

**Problem**: Frog crosses river by jumping on stones. If last jump was k, next can be k-1, k, or k+1.

**Pattern**: DP with states (position, last jump size). Use map for sparse positions.

```python
from collections import defaultdict

class Solution:
    def canCross(self, stones: list[int]) -> bool:
        dp = defaultdict(set)  # position -> set of jump sizes that can reach it
        for s in stones:
            dp[s] = set()
        dp[0].add(0)

        for stone in stones:
            for k in list(dp[stone]):
                for nxt in (k - 1, k, k + 1):
                    if nxt > 0 and (stone + nxt) in dp:
                        dp[stone + nxt].add(nxt)
        return len(dp[stones[-1]]) > 0
```

---

## Problem 3: Minimum Window Subsequence (LC 727)

**Problem**: Find minimum window in s1 that contains s2 as subsequence.

**Pattern**: dp[i][j] = starting index in s1 of the shortest window ending at s1[i-1] containing s2[0..j-1].

```python
class Solution:
    def minWindow(self, s1: str, s2: str) -> str:
        m, n = len(s1), len(s2)
        # dp[j] = latest start index in s1 such that s2[0..j-1] is subsequence of s1[start..i-1]
        dp = [-1] * (n + 1)
        dp[0] = 0  # empty s2 matched starting at position 0 (doesn't matter)

        minLen, start = float('inf'), -1

        for i in range(1, m + 1):
            # Process in reverse to avoid using same position twice
            for j in range(n, 0, -1):
                if s1[i-1] == s2[j-1] and dp[j-1] != -1:
                    dp[j] = dp[j-1]
            dp[0] = i  # update: empty s2 starts at current position

            if dp[n] != -1:
                length = i - dp[n]
                if length < minLen:
                    minLen = length
                    start = dp[n]

        return "" if start == -1 else s1[start:start + minLen]
```

Better approach using forward DP:
```python
class Solution:
    def minWindow(self, S: str, T: str) -> str:
        m, n = len(S), len(T)
        dp = [[-1] * n for _ in range(m)]
        # dp[i][j] = start index of window in S ending at i, matching T[0..j]

        # Fill first column: T[0] matches
        for i in range(m):
            if S[i] == T[0]:
                dp[i][0] = i
            elif i > 0:
                dp[i][0] = dp[i-1][0]

        # Fill rest
        for j in range(1, n):
            for i in range(1, m):
                if S[i] == T[j]:
                    dp[i][j] = dp[i-1][j-1]
                else:
                    dp[i][j] = dp[i-1][j]

        minLen, start = float('inf'), -1
        for i in range(m):
            if dp[i][n-1] != -1:
                length = i - dp[i][n-1] + 1
                if length < minLen:
                    minLen = length
                    start = dp[i][n-1]
        return "" if start == -1 else S[start:start + minLen]
```

---

## Problem 4: Tallest Billboard (LC 956)

**Problem**: Split rods into two groups with equal sum, maximize that sum.

**Pattern**: dp[diff] = max sum of the taller group when difference between groups is `diff`.

```python
class Solution:
    def tallestBillboard(self, rods: list[int]) -> int:
        totalSum = sum(rods)
        # dp[diff] = max height of taller group with given diff
        dp = [-1] * (totalSum + 1)
        dp[0] = 0

        for rod in rods:
            ndp = dp[:]
            for d in range(0, totalSum - rod + 1):
                if dp[d] < 0:
                    continue
                # Add rod to taller group: diff increases
                ndp[d + rod] = max(ndp[d + rod], dp[d] + rod)
                # Add rod to shorter group: diff decreases (or flips)
                newDiff = abs(d - rod)
                newTaller = dp[d] + max(0, rod - d)  # taller grows if rod > diff
                ndp[newDiff] = max(ndp[newDiff], newTaller)
            dp = ndp
        return dp[0]
```

Simpler formulation using map:
```python
class Solution:
    def tallestBillboard(self, rods: list[int]) -> int:
        dp = {0: 0}

        for rod in rods:
            ndp = dict(dp)
            for diff, taller in dp.items():
                # Add to taller
                ndp[diff + rod] = max(ndp.get(diff + rod, 0), taller + rod)
                # Add to shorter
                newDiff = diff - rod
                if newDiff >= 0:
                    ndp[newDiff] = max(ndp.get(newDiff, 0), taller)
                else:
                    # shorter becomes taller
                    ndp[-newDiff] = max(ndp.get(-newDiff, 0), taller + rod + diff)
            dp = ndp
        return dp[0]
```

---

## Problem 5: Minimum Number of Taps (LC 1326)

**Pattern**: Jump Game variant — interval covering problem.

```python
class Solution:
    def minTaps(self, n: int, ranges: list[int]) -> int:
        # Convert to jump game: maxReach[i] = farthest we can reach starting from i
        maxReach = [0] * (n + 1)
        for i in range(n + 1):
            left = max(0, i - ranges[i])
            right = min(n, i + ranges[i])
            maxReach[left] = max(maxReach[left], right)

        # Jump Game II
        taps = currEnd = farthest = 0
        for i in range(n + 1):
            if i > farthest:
                return -1
            farthest = max(farthest, maxReach[i])
            if i == currEnd and i < n:
                taps += 1
                currEnd = farthest
        return taps
```

---

## Problem 6: Number of Ways to Stay in Same Place (LC 1269)

**State**: dp[pos][steps] = ways to be at position `pos` after `steps` steps.

```python
class Solution:
    def numWays(self, steps: int, arrLen: int) -> int:
        MOD = 10**9 + 7
        maxPos = min(arrLen - 1, steps // 2)  # can't go further than steps/2

        dp = [0] * (maxPos + 1)
        dp[0] = 1

        for step in range(1, steps + 1):
            ndp = [0] * (maxPos + 1)
            for pos in range(maxPos + 1):
                ndp[pos] = dp[pos]  # stay
                if pos > 0:
                    ndp[pos] = (ndp[pos] + dp[pos-1]) % MOD  # from left
                if pos < maxPos:
                    ndp[pos] = (ndp[pos] + dp[pos+1]) % MOD  # from right
            dp = ndp
        return dp[0]
```

---

## Problem 7: Minimum Cost to Make at Least One Valid Path (LC 1368)

**Pattern**: 0-1 BFS (Dijkstra with 0/1 weights). Not pure DP but uses DP-like state.

```python
from collections import deque

class Solution:
    def minCost(self, grid: list[list[int]]) -> int:
        m, n = len(grid), len(grid[0])
        dist = [[float('inf')] * n for _ in range(m)]
        dq = deque()
        dist[0][0] = 0
        dq.appendleft((0, 0))

        dx = [0, 0, 0, 1, -1]  # 1=right, 2=left, 3=down, 4=up
        dy = [0, 1, -1, 0, 0]

        while dq:
            x, y = dq.popleft()
            r, c = x // n, x % n  # oops, let me fix
        # Let me rewrite properly:

        dist[0][0] = 0
        dq.appendleft((0, 0))

        while dq:
            r, c = dq.popleft()

            for d in range(1, 5):
                nr, nc = r + dx[d], c + dy[d]
                if nr < 0 or nr >= m or nc < 0 or nc >= n:
                    continue
                cost = 0 if grid[r][c] == d else 1
                if dist[r][c] + cost < dist[nr][nc]:
                    dist[nr][nc] = dist[r][c] + cost
                    if cost == 0:
                        dq.appendleft((nr, nc))
                    else:
                        dq.append((nr, nc))
        return dist[m-1][n-1]
```

---

## Problem 8: Count Vowels Permutation (LC 1220)

**State Machine**: Each vowel can only be followed by certain vowels.

```python
class Solution:
    def countVowelPermutation(self, n: int) -> int:
        MOD = 10**9 + 7
        # a=0, e=1, i=2, o=3, u=4
        dp = [1] * 5  # each vowel: 1 way for length 1

        for length in range(2, n + 1):
            ndp = [0] * 5
            ndp[0] = (dp[1] + dp[2] + dp[4]) % MOD   # a follows e, i, u
            ndp[1] = (dp[0] + dp[2]) % MOD             # e follows a, i
            ndp[2] = (dp[1] + dp[3]) % MOD             # i follows e, o
            ndp[3] = dp[2]                              # o follows i
            ndp[4] = (dp[2] + dp[3]) % MOD             # u follows i, o
            dp = ndp

        ans = 0
        for i in range(5):
            ans = (ans + dp[i]) % MOD
        return ans
```

---

## Problem 9: Number of Music Playlists (LC 920)

**State**: dp[i][j] = number of playlists of length i using exactly j unique songs.

```python
class Solution:
    def numMusicPlaylists(self, n: int, goal: int, k: int) -> int:
        MOD = 10**9 + 7
        dp = [[0] * (n + 1) for _ in range(goal + 1)]
        dp[0][0] = 1

        for i in range(1, goal + 1):
            for j in range(1, min(i, n) + 1):
                # Add new song: (n - j + 1) choices
                dp[i][j] = dp[i-1][j-1] * (n - j + 1) % MOD
                # Replay old song: max(j - k, 0) choices
                if j > k:
                    dp[i][j] = (dp[i][j] + dp[i-1][j] * (j - k)) % MOD
        return dp[goal][n]
```

---

## Problem 10: Freedom Trail (LC 514)

**State**: dp[i][j] = min steps to spell ring[i..] when ring pointer is at position j.

```python
class Solution:
    def findRotateSteps(self, ring: str, key: str) -> int:
        m, n = len(ring), len(key)

        pos = [[] for _ in range(26)]
        for i in range(m):
            pos[ord(ring[i]) - ord('a')].append(i)

        INF = float('inf')
        dp = [INF] * m
        # Base: first character of key
        for p in pos[ord(key[0]) - ord('a')]:
            dp[p] = min(p, m - p) + 1  # min rotation + 1 button press

        for i in range(1, n):
            ndp = [INF] * m
            for p in pos[ord(key[i]) - ord('a')]:
                for q in pos[ord(key[i-1]) - ord('a')]:
                    if dp[q] == INF:
                        continue
                    dist = abs(p - q)
                    dist = min(dist, m - dist)  # can go either direction
                    ndp[p] = min(ndp[p], dp[q] + dist + 1)
            dp = ndp

        ans = INF
        for p in pos[ord(key[n-1]) - ord('a')]:
            ans = min(ans, dp[p])
        return ans
```
