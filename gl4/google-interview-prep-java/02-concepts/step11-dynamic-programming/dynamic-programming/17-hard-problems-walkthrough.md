# Dynamic Programming - Hard Problems Walkthrough

## Problem 1: Word Break II (LC 140)

**Problem**: Return all sentences that can be formed by segmenting s into dictionary words.

**Pattern**: DP to check feasibility + Backtracking to reconstruct.

```java
class Solution {
    public List<String> wordBreak(String s, List<String> wordDict) {
        Set<String> dict = new HashSet<>(wordDict);
        int n = s.length();

        // First check if segmentation is possible (avoid TLE)
        boolean[] canBreak = new boolean[n + 1];
        canBreak[0] = true;
        for (int i = 1; i <= n; i++)
            for (int j = 0; j < i; j++)
                if (canBreak[j] && dict.contains(s.substring(j, i)))
                    canBreak[i] = true;

        List<String> result = new ArrayList<>();
        if (!canBreak[n]) return result;

        List<String> path = new ArrayList<>();
        backtrack(s, dict, 0, path, result);
        return result;
    }

    void backtrack(String s, Set<String> dict, int start,
                   List<String> path, List<String> result) {
        if (start == s.length()) {
            result.add(String.join(" ", path));
            return;
        }
        for (int end = start + 1; end <= s.length(); end++) {
            String word = s.substring(start, end);
            if (dict.contains(word)) {
                path.add(word);
                backtrack(s, dict, end, path, result);
                path.remove(path.size() - 1);
            }
        }
    }
}
```

---

## Problem 2: Frog Jump (LC 403)

**Problem**: Frog crosses river by jumping on stones. If last jump was k, next can be k-1, k, or k+1.

**Pattern**: DP with states (position, last jump size). Use map for sparse positions.

```java
class Solution {
    public boolean canCross(int[] stones) {
        Map<Integer, Set<Integer>> dp = new HashMap<>(); // position -> set of jump sizes that can reach it
        for (int s : stones) dp.put(s, new HashSet<>());
        dp.get(0).add(0);

        for (int stone : stones) {
            for (int k : dp.get(stone)) {
                for (int next : new int[]{k - 1, k, k + 1}) {
                    if (next > 0 && dp.containsKey(stone + next)) {
                        dp.get(stone + next).add(next);
                    }
                }
            }
        }
        return !dp.get(stones[stones.length - 1]).isEmpty();
    }
}
```

---

## Problem 3: Minimum Window Subsequence (LC 727)

**Problem**: Find minimum window in s1 that contains s2 as subsequence.

**Pattern**: dp[i][j] = starting index in s1 of the shortest window ending at s1[i-1] containing s2[0..j-1].

```java
class Solution {
    public String minWindow(String s1, String s2) {
        int m = s1.length(), n = s2.length();
        // dp[j] = latest start index in s1 such that s2[0..j-1] is subsequence of s1[start..i-1]
        int[] dp = new int[n + 1];
        Arrays.fill(dp, -1);
        dp[0] = 0; // empty s2 matched starting at position 0 (doesn't matter)

        int minLen = Integer.MAX_VALUE, start = -1;

        for (int i = 1; i <= m; i++) {
            // Process in reverse to avoid using same position twice
            for (int j = n; j >= 1; j--) {
                if (s1.charAt(i - 1) == s2.charAt(j - 1) && dp[j - 1] != -1) {
                    dp[j] = dp[j - 1];
                }
            }
            dp[0] = i; // update: empty s2 starts at current position

            if (dp[n] != -1) {
                int len = i - dp[n];
                if (len < minLen) {
                    minLen = len;
                    start = dp[n];
                }
            }
        }

        return start == -1 ? "" : s1.substring(start, start + minLen);
    }
}
```

Better approach using forward DP:
```java
class Solution {
    public String minWindow(String S, String T) {
        int m = S.length(), n = T.length();
        int[][] dp = new int[m][n];
        for (int[] row : dp) Arrays.fill(row, -1);
        // dp[i][j] = start index of window in S ending at i, matching T[0..j]

        // Fill first column: T[0] matches
        for (int i = 0; i < m; i++) {
            if (S.charAt(i) == T.charAt(0)) dp[i][0] = i;
            else if (i > 0) dp[i][0] = dp[i - 1][0];
        }

        // Fill rest
        for (int j = 1; j < n; j++) {
            for (int i = 1; i < m; i++) {
                if (S.charAt(i) == T.charAt(j)) dp[i][j] = dp[i - 1][j - 1];
                else dp[i][j] = dp[i - 1][j];
            }
        }

        int minLen = Integer.MAX_VALUE, start = -1;
        for (int i = 0; i < m; i++) {
            if (dp[i][n - 1] != -1) {
                int len = i - dp[i][n - 1] + 1;
                if (len < minLen) { minLen = len; start = dp[i][n - 1]; }
            }
        }
        return start == -1 ? "" : S.substring(start, start + minLen);
    }
}
```

---

## Problem 4: Tallest Billboard (LC 956)

**Problem**: Split rods into two groups with equal sum, maximize that sum.

**Pattern**: dp[diff] = max sum of the taller group when difference between groups is `diff`.

```java
class Solution {
    public int tallestBillboard(int[] rods) {
        int totalSum = Arrays.stream(rods).sum();
        // dp[diff] = max height of taller group with given diff
        int[] dp = new int[totalSum + 1];
        Arrays.fill(dp, -1);
        dp[0] = 0;

        for (int rod : rods) {
            int[] ndp = dp.clone();
            for (int d = 0; d <= totalSum - rod; d++) {
                if (dp[d] < 0) continue;
                // Add rod to taller group: diff increases
                ndp[d + rod] = Math.max(ndp[d + rod], dp[d] + rod);
                // Add rod to shorter group: diff decreases (or flips)
                int newDiff = Math.abs(d - rod);
                int newTaller = dp[d] + Math.max(0, rod - d); // taller grows if rod > diff
                ndp[newDiff] = Math.max(ndp[newDiff], newTaller);
            }
            dp = ndp;
        }
        return dp[0];
    }
}
```

Simpler formulation using map:
```java
class Solution {
    public int tallestBillboard(int[] rods) {
        Map<Integer, Integer> dp = new HashMap<>();
        dp.put(0, 0);

        for (int rod : rods) {
            Map<Integer, Integer> ndp = new HashMap<>(dp);
            for (Map.Entry<Integer, Integer> entry : dp.entrySet()) {
                int diff = entry.getKey(), taller = entry.getValue();
                // Add to taller
                ndp.merge(diff + rod, taller + rod, Math::max);
                // Add to shorter
                int newDiff = diff - rod;
                if (newDiff >= 0) {
                    ndp.merge(newDiff, taller, Math::max);
                } else {
                    ndp.merge(-newDiff, taller + rod + diff, Math::max); // shorter becomes taller
                }
            }
            dp = ndp;
        }
        return dp.get(0);
    }
}
```

---

## Problem 5: Minimum Number of Taps (LC 1326)

**Pattern**: Jump Game variant — interval covering problem.

```java
class Solution {
    public int minTaps(int n, int[] ranges) {
        // Convert to jump game: maxReach[i] = farthest we can reach starting from i
        int[] maxReach = new int[n + 1];
        for (int i = 0; i <= n; i++) {
            int left = Math.max(0, i - ranges[i]);
            int right = Math.min(n, i + ranges[i]);
            maxReach[left] = Math.max(maxReach[left], right);
        }

        // Jump Game II
        int taps = 0, currEnd = 0, farthest = 0;
        for (int i = 0; i <= n; i++) {
            if (i > farthest) return -1;
            farthest = Math.max(farthest, maxReach[i]);
            if (i == currEnd && i < n) {
                taps++;
                currEnd = farthest;
            }
        }
        return taps;
    }
}
```

---

## Problem 6: Number of Ways to Stay in Same Place (LC 1269)

**State**: dp[pos][steps] = ways to be at position `pos` after `steps` steps.

```java
class Solution {
    public int numWays(int steps, int arrLen) {
        final int MOD = 1_000_000_007;
        int maxPos = Math.min(arrLen - 1, steps / 2); // can't go further than steps/2

        long[] dp = new long[maxPos + 1];
        dp[0] = 1;

        for (int step = 1; step <= steps; step++) {
            long[] ndp = new long[maxPos + 1];
            for (int pos = 0; pos <= maxPos; pos++) {
                ndp[pos] = dp[pos]; // stay
                if (pos > 0) ndp[pos] = (ndp[pos] + dp[pos - 1]) % MOD; // from left
                if (pos < maxPos) ndp[pos] = (ndp[pos] + dp[pos + 1]) % MOD; // from right
            }
            dp = ndp;
        }
        return (int) dp[0];
    }
}
```

---

## Problem 7: Minimum Cost to Make at Least One Valid Path (LC 1368)

**Pattern**: 0-1 BFS (Dijkstra with 0/1 weights). Not pure DP but uses DP-like state.

```java
class Solution {
    public int minCost(int[][] grid) {
        int m = grid.length, n = grid[0].length;
        int[][] dist = new int[m][n];
        for (int[] row : dist) Arrays.fill(row, Integer.MAX_VALUE);
        Deque<int[]> dq = new ArrayDeque<>();
        dist[0][0] = 0;
        dq.offerFirst(new int[]{0, 0});

        int[] dx = {0, 0, 0, 1, -1}; // 1=right, 2=left, 3=down, 4=up
        int[] dy = {0, 1, -1, 0, 0};

        while (!dq.isEmpty()) {
            int[] cur = dq.pollFirst();
            int x = cur[0], y = cur[1];
            int r = x / n, c = x % n; // oops, let me fix
        }
        // Let me rewrite properly:

        dist[0][0] = 0;
        dq.offerFirst(new int[]{0, 0});

        while (!dq.isEmpty()) {
            int[] cur = dq.pollFirst();
            int r = cur[0], c = cur[1];

            for (int d = 1; d <= 4; d++) {
                int nr = r + dx[d], nc = c + dy[d];
                if (nr < 0 || nr >= m || nc < 0 || nc >= n) continue;
                int cost = (grid[r][c] == d) ? 0 : 1;
                if (dist[r][c] + cost < dist[nr][nc]) {
                    dist[nr][nc] = dist[r][c] + cost;
                    if (cost == 0) dq.offerFirst(new int[]{nr, nc});
                    else dq.offerLast(new int[]{nr, nc});
                }
            }
        }
        return dist[m - 1][n - 1];
    }
}
```

---

## Problem 8: Count Vowels Permutation (LC 1220)

**State Machine**: Each vowel can only be followed by certain vowels.

```java
class Solution {
    public int countVowelPermutation(int n) {
        final int MOD = 1_000_000_007;
        // a=0, e=1, i=2, o=3, u=4
        long[] dp = new long[5];
        Arrays.fill(dp, 1); // each vowel: 1 way for length 1

        for (int len = 2; len <= n; len++) {
            long[] ndp = new long[5];
            ndp[0] = (dp[1] + dp[2] + dp[4]) % MOD;   // a follows e, i, u
            ndp[1] = (dp[0] + dp[2]) % MOD;             // e follows a, i
            ndp[2] = (dp[1] + dp[3]) % MOD;             // i follows e, o
            ndp[3] = dp[2];                              // o follows i
            ndp[4] = (dp[2] + dp[3]) % MOD;             // u follows i, o
            dp = ndp;
        }

        long ans = 0;
        for (int i = 0; i < 5; i++) ans = (ans + dp[i]) % MOD;
        return (int) ans;
    }
}
```

---

## Problem 9: Number of Music Playlists (LC 920)

**State**: dp[i][j] = number of playlists of length i using exactly j unique songs.

```java
class Solution {
    public int numMusicPlaylists(int n, int goal, int k) {
        final int MOD = 1_000_000_007;
        long[][] dp = new long[goal + 1][n + 1];
        dp[0][0] = 1;

        for (int i = 1; i <= goal; i++) {
            for (int j = 1; j <= Math.min(i, n); j++) {
                // Add new song: (n - j + 1) choices
                dp[i][j] = dp[i - 1][j - 1] * (n - j + 1) % MOD;
                // Replay old song: max(j - k, 0) choices
                if (j > k) dp[i][j] = (dp[i][j] + dp[i - 1][j] * (j - k)) % MOD;
            }
        }
        return (int) dp[goal][n];
    }
}
```

---

## Problem 10: Freedom Trail (LC 514)

**State**: dp[i][j] = min steps to spell ring[i..] when ring pointer is at position j.

```java
class Solution {
    public int findRotateSteps(String ring, String key) {
        int m = ring.length(), n = key.length();

        List<List<Integer>> pos = new ArrayList<>();
        for (int i = 0; i < 26; i++) pos.add(new ArrayList<>());
        for (int i = 0; i < m; i++) pos.get(ring.charAt(i) - 'a').add(i);

        int[] dp = new int[m];
        Arrays.fill(dp, Integer.MAX_VALUE);
        // Base: first character of key
        for (int p : pos.get(key.charAt(0) - 'a')) {
            dp[p] = Math.min(p, m - p) + 1; // min rotation + 1 button press
        }

        for (int i = 1; i < n; i++) {
            int[] ndp = new int[m];
            Arrays.fill(ndp, Integer.MAX_VALUE);
            for (int p : pos.get(key.charAt(i) - 'a')) {
                for (int q : pos.get(key.charAt(i - 1) - 'a')) {
                    if (dp[q] == Integer.MAX_VALUE) continue;
                    int dist = Math.abs(p - q);
                    dist = Math.min(dist, m - dist); // can go either direction
                    ndp[p] = Math.min(ndp[p], dp[q] + dist + 1);
                }
            }
            dp = ndp;
        }

        int ans = Integer.MAX_VALUE;
        for (int p : pos.get(key.charAt(n - 1) - 'a')) ans = Math.min(ans, dp[p]);
        return ans;
    }
}
```
