# Dynamic Programming - Hard Problems Walkthrough

## Problem 1: Word Break II (LC 140)

**Problem**: Return all sentences that can be formed by segmenting s into dictionary words.

**Pattern**: DP to check feasibility + Backtracking to reconstruct.

```cpp
class Solution {
public:
    vector<string> wordBreak(string s, vector<string>& wordDict) {
        unordered_set<string> dict(wordDict.begin(), wordDict.end());
        int n = s.size();
        
        // First check if segmentation is possible (avoid TLE)
        vector<bool> canBreak(n + 1, false);
        canBreak[0] = true;
        for (int i = 1; i <= n; i++)
            for (int j = 0; j < i; j++)
                if (canBreak[j] && dict.count(s.substr(j, i - j)))
                    canBreak[i] = true;
        
        vector<string> result;
        if (!canBreak[n]) return result;
        
        vector<string> path;
        backtrack(s, dict, 0, path, result);
        return result;
    }
    
    void backtrack(string& s, unordered_set<string>& dict, int start,
                   vector<string>& path, vector<string>& result) {
        if (start == s.size()) {
            string sentence;
            for (int i = 0; i < path.size(); i++) {
                if (i) sentence += " ";
                sentence += path[i];
            }
            result.push_back(sentence);
            return;
        }
        for (int end = start + 1; end <= s.size(); end++) {
            string word = s.substr(start, end - start);
            if (dict.count(word)) {
                path.push_back(word);
                backtrack(s, dict, end, path, result);
                path.pop_back();
            }
        }
    }
};
```

---

## Problem 2: Frog Jump (LC 403)

**Problem**: Frog crosses river by jumping on stones. If last jump was k, next can be k-1, k, or k+1.

**Pattern**: DP with states (position, last jump size). Use map for sparse positions.

```cpp
class Solution {
public:
    bool canCross(vector<int>& stones) {
        unordered_map<int, unordered_set<int>> dp; // position -> set of jump sizes that can reach it
        for (int s : stones) dp[s] = {};
        dp[0].insert(0);
        
        for (int stone : stones) {
            for (int k : dp[stone]) {
                for (int next : {k-1, k, k+1}) {
                    if (next > 0 && dp.count(stone + next)) {
                        dp[stone + next].insert(next);
                    }
                }
            }
        }
        return !dp[stones.back()].empty();
    }
};
```

---

## Problem 3: Minimum Window Subsequence (LC 727)

**Problem**: Find minimum window in s1 that contains s2 as subsequence.

**Pattern**: dp[i][j] = starting index in s1 of the shortest window ending at s1[i-1] containing s2[0..j-1].

```cpp
class Solution {
public:
    string minWindow(string s1, string s2) {
        int m = s1.size(), n = s2.size();
        // dp[j] = latest start index in s1 such that s2[0..j-1] is subsequence of s1[start..i-1]
        vector<int> dp(n + 1, -1);
        dp[0] = 0; // empty s2 matched starting at position 0 (doesn't matter)
        
        int minLen = INT_MAX, start = -1;
        
        for (int i = 1; i <= m; i++) {
            // Process in reverse to avoid using same position twice
            for (int j = n; j >= 1; j--) {
                if (s1[i-1] == s2[j-1] && dp[j-1] != -1) {
                    dp[j] = dp[j-1];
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
        
        return start == -1 ? "" : s1.substr(start, minLen);
    }
};
```

Better approach using forward DP:
```cpp
class Solution {
public:
    string minWindow(string S, string T) {
        int m = S.size(), n = T.size();
        vector<vector<int>> dp(m, vector<int>(n, -1));
        // dp[i][j] = start index of window in S ending at i, matching T[0..j]
        
        // Fill first column: T[0] matches
        for (int i = 0; i < m; i++) {
            if (S[i] == T[0]) dp[i][0] = i;
            else if (i > 0) dp[i][0] = dp[i-1][0];
        }
        
        // Fill rest
        for (int j = 1; j < n; j++) {
            for (int i = 1; i < m; i++) {
                if (S[i] == T[j]) dp[i][j] = dp[i-1][j-1];
                else dp[i][j] = dp[i-1][j];
            }
        }
        
        int minLen = INT_MAX, start = -1;
        for (int i = 0; i < m; i++) {
            if (dp[i][n-1] != -1) {
                int len = i - dp[i][n-1] + 1;
                if (len < minLen) { minLen = len; start = dp[i][n-1]; }
            }
        }
        return start == -1 ? "" : S.substr(start, minLen);
    }
};
```

---

## Problem 4: Tallest Billboard (LC 956)

**Problem**: Split rods into two groups with equal sum, maximize that sum.

**Pattern**: dp[diff] = max sum of the taller group when difference between groups is `diff`.

```cpp
class Solution {
public:
    int tallestBillboard(vector<int>& rods) {
        int totalSum = accumulate(rods.begin(), rods.end(), 0);
        // dp[diff] = max height of taller group with given diff
        vector<int> dp(totalSum + 1, -1);
        dp[0] = 0;
        
        for (int rod : rods) {
            vector<int> ndp = dp;
            for (int d = 0; d <= totalSum - rod; d++) {
                if (dp[d] < 0) continue;
                // Add rod to taller group: diff increases
                ndp[d + rod] = max(ndp[d + rod], dp[d] + rod);
                // Add rod to shorter group: diff decreases (or flips)
                int newDiff = abs(d - rod);
                int newTaller = dp[d] + max(0, rod - d); // taller grows if rod > diff
                ndp[newDiff] = max(ndp[newDiff], newTaller);
            }
            dp = ndp;
        }
        return dp[0];
    }
};
```

Simpler formulation using map:
```cpp
class Solution {
public:
    int tallestBillboard(vector<int>& rods) {
        unordered_map<int, int> dp;
        dp[0] = 0;
        
        for (int rod : rods) {
            unordered_map<int, int> ndp = dp;
            for (auto& [diff, taller] : dp) {
                // Add to taller
                ndp[diff + rod] = max(ndp[diff + rod], taller + rod);
                // Add to shorter
                int newDiff = diff - rod;
                if (newDiff >= 0) {
                    ndp[newDiff] = max(ndp[newDiff], taller);
                } else {
                    ndp[-newDiff] = max(ndp[-newDiff], taller + rod + diff); // shorter becomes taller
                }
            }
            dp = ndp;
        }
        return dp[0];
    }
};
```

---

## Problem 5: Minimum Number of Taps (LC 1326)

**Pattern**: Jump Game variant — interval covering problem.

```cpp
class Solution {
public:
    int minTaps(int n, vector<int>& ranges) {
        // Convert to jump game: maxReach[i] = farthest we can reach starting from i
        vector<int> maxReach(n + 1, 0);
        for (int i = 0; i <= n; i++) {
            int left = max(0, i - ranges[i]);
            int right = min(n, i + ranges[i]);
            maxReach[left] = max(maxReach[left], right);
        }
        
        // Jump Game II
        int taps = 0, currEnd = 0, farthest = 0;
        for (int i = 0; i <= n; i++) {
            if (i > farthest) return -1;
            farthest = max(farthest, maxReach[i]);
            if (i == currEnd && i < n) {
                taps++;
                currEnd = farthest;
            }
        }
        return taps;
    }
};
```

---

## Problem 6: Number of Ways to Stay in Same Place (LC 1269)

**State**: dp[pos][steps] = ways to be at position `pos` after `steps` steps.

```cpp
class Solution {
public:
    int numWays(int steps, int arrLen) {
        const int MOD = 1e9 + 7;
        int maxPos = min(arrLen - 1, steps / 2); // can't go further than steps/2
        
        vector<long long> dp(maxPos + 1, 0);
        dp[0] = 1;
        
        for (int step = 1; step <= steps; step++) {
            vector<long long> ndp(maxPos + 1, 0);
            for (int pos = 0; pos <= maxPos; pos++) {
                ndp[pos] = dp[pos]; // stay
                if (pos > 0) ndp[pos] = (ndp[pos] + dp[pos-1]) % MOD; // from left
                if (pos < maxPos) ndp[pos] = (ndp[pos] + dp[pos+1]) % MOD; // from right
            }
            dp = ndp;
        }
        return dp[0];
    }
};
```

---

## Problem 7: Minimum Cost to Make at Least One Valid Path (LC 1368)

**Pattern**: 0-1 BFS (Dijkstra with 0/1 weights). Not pure DP but uses DP-like state.

```cpp
class Solution {
public:
    int minCost(vector<vector<int>>& grid) {
        int m = grid.size(), n = grid[0].size();
        vector<vector<int>> dist(m, vector<int>(n, INT_MAX));
        deque<pair<int,int>> dq;
        dist[0][0] = 0;
        dq.push_front({0, 0});
        
        int dx[] = {0, 0, 0, 1, -1}; // 1=right, 2=left, 3=down, 4=up
        int dy[] = {0, 1, -1, 0, 0};
        
        while (!dq.empty()) {
            auto [x, y] = dq.front(); dq.pop_front();
            int r = x / n, c = x % n; // oops, let me fix
        }
        // Let me rewrite properly:
        
        dist[0][0] = 0;
        dq.push_front({0, 0});
        
        while (!dq.empty()) {
            auto [r, c] = dq.front(); dq.pop_front();
            
            for (int d = 1; d <= 4; d++) {
                int nr = r + dx[d], nc = c + dy[d];
                if (nr < 0 || nr >= m || nc < 0 || nc >= n) continue;
                int cost = (grid[r][c] == d) ? 0 : 1;
                if (dist[r][c] + cost < dist[nr][nc]) {
                    dist[nr][nc] = dist[r][c] + cost;
                    if (cost == 0) dq.push_front({nr, nc});
                    else dq.push_back({nr, nc});
                }
            }
        }
        return dist[m-1][n-1];
    }
};
```

---

## Problem 8: Count Vowels Permutation (LC 1220)

**State Machine**: Each vowel can only be followed by certain vowels.

```cpp
class Solution {
public:
    int countVowelPermutation(int n) {
        const int MOD = 1e9 + 7;
        // a=0, e=1, i=2, o=3, u=4
        vector<long long> dp(5, 1); // each vowel: 1 way for length 1
        
        for (int len = 2; len <= n; len++) {
            vector<long long> ndp(5, 0);
            ndp[0] = (dp[1] + dp[2] + dp[4]) % MOD;   // a follows e, i, u
            ndp[1] = (dp[0] + dp[2]) % MOD;             // e follows a, i
            ndp[2] = (dp[1] + dp[3]) % MOD;             // i follows e, o
            ndp[3] = dp[2];                              // o follows i
            ndp[4] = (dp[2] + dp[3]) % MOD;             // u follows i, o
            dp = ndp;
        }
        
        long long ans = 0;
        for (int i = 0; i < 5; i++) ans = (ans + dp[i]) % MOD;
        return ans;
    }
};
```

---

## Problem 9: Number of Music Playlists (LC 920)

**State**: dp[i][j] = number of playlists of length i using exactly j unique songs.

```cpp
class Solution {
public:
    int numMusicPlaylists(int n, int goal, int k) {
        const int MOD = 1e9 + 7;
        vector<vector<long long>> dp(goal + 1, vector<long long>(n + 1, 0));
        dp[0][0] = 1;
        
        for (int i = 1; i <= goal; i++) {
            for (int j = 1; j <= min(i, n); j++) {
                // Add new song: (n - j + 1) choices
                dp[i][j] = dp[i-1][j-1] * (n - j + 1) % MOD;
                // Replay old song: max(j - k, 0) choices
                if (j > k) dp[i][j] = (dp[i][j] + dp[i-1][j] * (j - k)) % MOD;
            }
        }
        return dp[goal][n];
    }
};
```

---

## Problem 10: Freedom Trail (LC 514)

**State**: dp[i][j] = min steps to spell ring[i..] when ring pointer is at position j.

```cpp
class Solution {
public:
    int findRotateSteps(string ring, string key) {
        int m = ring.size(), n = key.size();
        
        vector<vector<int>> pos(26);
        for (int i = 0; i < m; i++) pos[ring[i] - 'a'].push_back(i);
        
        vector<int> dp(m, INT_MAX);
        // Base: first character of key
        for (int p : pos[key[0] - 'a']) {
            dp[p] = min((int)p, m - p) + 1; // min rotation + 1 button press
        }
        
        for (int i = 1; i < n; i++) {
            vector<int> ndp(m, INT_MAX);
            for (int p : pos[key[i] - 'a']) {
                for (int q : pos[key[i-1] - 'a']) {
                    if (dp[q] == INT_MAX) continue;
                    int dist = abs(p - q);
                    dist = min(dist, m - dist); // can go either direction
                    ndp[p] = min(ndp[p], dp[q] + dist + 1);
                }
            }
            dp = ndp;
        }
        
        int ans = INT_MAX;
        for (int p : pos[key[n-1] - 'a']) ans = min(ans, dp[p]);
        return ans;
    }
};
```
