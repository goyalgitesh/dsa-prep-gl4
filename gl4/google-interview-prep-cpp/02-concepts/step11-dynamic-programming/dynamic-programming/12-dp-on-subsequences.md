# Dynamic Programming - Subsequence & Partition DP

## Pattern 1: Subsequence DP

---

## Problem 1: Longest Increasing Subsequence Variants

### Longest Bitonic Subsequence
LIS from left + LDS from right (or LIS from right).

```cpp
int longestBitonicSubsequence(vector<int>& nums) {
    int n = nums.size();
    vector<int> lis(n, 1), lds(n, 1);
    
    for (int i = 1; i < n; i++)
        for (int j = 0; j < i; j++)
            if (nums[j] < nums[i]) lis[i] = max(lis[i], lis[j] + 1);
    
    for (int i = n - 2; i >= 0; i--)
        for (int j = n - 1; j > i; j--)
            if (nums[j] < nums[i]) lds[i] = max(lds[i], lds[j] + 1);
    
    int ans = 0;
    for (int i = 0; i < n; i++)
        ans = max(ans, lis[i] + lds[i] - 1);
    return ans;
}
```

### Russian Doll Envelopes (LC 354)
Sort by width asc, then height desc. LIS on heights.

```cpp
class Solution {
public:
    int maxEnvelopes(vector<vector<int>>& envelopes) {
        sort(envelopes.begin(), envelopes.end(), [](auto& a, auto& b) {
            return a[0] != b[0] ? a[0] < b[0] : a[1] > b[1];
        });
        
        vector<int> tails;
        for (auto& e : envelopes) {
            auto it = lower_bound(tails.begin(), tails.end(), e[1]);
            if (it == tails.end()) tails.push_back(e[1]);
            else *it = e[1];
        }
        return tails.size();
    }
};
```

### Longest String Chain (LC 1048)

```cpp
class Solution {
public:
    int longestStrChain(vector<string>& words) {
        sort(words.begin(), words.end(), [](auto& a, auto& b) {
            return a.size() < b.size();
        });
        
        unordered_map<string, int> dp;
        int ans = 1;
        
        for (string& word : words) {
            dp[word] = 1;
            for (int i = 0; i < word.size(); i++) {
                string pred = word.substr(0, i) + word.substr(i + 1);
                if (dp.count(pred)) {
                    dp[word] = max(dp[word], dp[pred] + 1);
                }
            }
            ans = max(ans, dp[word]);
        }
        return ans;
    }
};
```

---

## Problem 2: Distinct Subsequences II (LC 940)

**Problem**: Count distinct subsequences of string s.

```cpp
class Solution {
public:
    int distinctSubseqII(string s) {
        const int MOD = 1e9 + 7;
        int n = s.size();
        vector<long long> dp(n + 1, 0);
        dp[0] = 1; // empty subsequence
        vector<int> last(26, -1);
        
        for (int i = 1; i <= n; i++) {
            dp[i] = (2 * dp[i-1]) % MOD;
            int c = s[i-1] - 'a';
            if (last[c] != -1) {
                dp[i] = (dp[i] - dp[last[c]] + MOD) % MOD;
            }
            last[c] = i - 1;
        }
        return (dp[n] - 1 + MOD) % MOD; // subtract empty subsequence
    }
};
```

---

## Pattern 2: Partition DP

State: dp[i] = optimal way to partition array[0..i-1]

---

## Problem 3: Palindrome Partitioning II (LC 132)

Already covered in interval DP. Linear DP approach:

```cpp
class Solution {
public:
    int minCut(string s) {
        int n = s.size();
        vector<int> dp(n, INT_MAX);
        
        // Expand palindromes from each center
        auto expand = [&](int l, int r) {
            while (l >= 0 && r < n && s[l] == s[r]) {
                dp[r] = (l == 0) ? 0 : min(dp[r], dp[l-1] + 1);
                l--; r++;
            }
        };
        
        for (int i = 0; i < n; i++) {
            expand(i, i);     // odd length
            expand(i, i + 1); // even length
        }
        return dp[n-1];
    }
};
```

---

## Problem 4: Partition Array for Maximum Sum (LC 1043)

**State**: dp[i] = max sum partitioning arr[0..i-1] into subarrays of length <= k

```cpp
class Solution {
public:
    int maxSumAfterPartitioning(vector<int>& arr, int k) {
        int n = arr.size();
        vector<int> dp(n + 1, 0);
        
        for (int i = 1; i <= n; i++) {
            int maxVal = 0;
            for (int j = 1; j <= min(i, k); j++) {
                maxVal = max(maxVal, arr[i - j]);
                dp[i] = max(dp[i], dp[i - j] + maxVal * j);
            }
        }
        return dp[n];
    }
};
```

---

## Problem 5: Split Array Largest Sum (LC 410)

**State**: dp[i][j] = minimize the largest sum when splitting first i elements into j groups
**Better approach**: Binary search on answer.

```cpp
class Solution {
public:
    int splitArray(vector<int>& nums, int k) {
        int lo = *max_element(nums.begin(), nums.end());
        int hi = accumulate(nums.begin(), nums.end(), 0);
        
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (canSplit(nums, k, mid)) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }
    
    bool canSplit(vector<int>& nums, int k, int maxSum) {
        int groups = 1, currSum = 0;
        for (int num : nums) {
            if (currSum + num > maxSum) {
                groups++;
                currSum = num;
            } else {
                currSum += num;
            }
        }
        return groups <= k;
    }
};
```

**DP approach** (for interview discussion):
```cpp
int splitArray(vector<int>& nums, int k) {
    int n = nums.size();
    vector<int> prefix(n + 1, 0);
    for (int i = 0; i < n; i++) prefix[i+1] = prefix[i] + nums[i];
    
    vector<vector<int>> dp(n + 1, vector<int>(k + 1, INT_MAX));
    dp[0][0] = 0;
    
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= min(i, k); j++) {
            for (int m = j - 1; m < i; m++) {
                dp[i][j] = min(dp[i][j], max(dp[m][j-1], prefix[i] - prefix[m]));
            }
        }
    }
    return dp[n][k];
}
```

---

## Problem 6: Minimum Difficulty of Job Schedule (LC 1335)

**State**: dp[i][d] = min difficulty scheduling first i jobs in d days

```cpp
class Solution {
public:
    int minDifficulty(vector<int>& jobDifficulty, int d) {
        int n = jobDifficulty.size();
        if (n < d) return -1;
        
        vector<vector<int>> dp(d + 1, vector<int>(n + 1, INT_MAX));
        dp[0][0] = 0;
        
        for (int day = 1; day <= d; day++) {
            for (int i = day; i <= n; i++) {
                int maxDiff = 0;
                for (int j = i; j >= day; j--) {
                    maxDiff = max(maxDiff, jobDifficulty[j - 1]);
                    if (dp[day-1][j-1] != INT_MAX) {
                        dp[day][i] = min(dp[day][i], dp[day-1][j-1] + maxDiff);
                    }
                }
            }
        }
        return dp[d][n];
    }
};
```

---

## Problem 7: Largest Sum of Averages (LC 813)

**State**: dp[i][k] = max sum of averages partitioning first i elements into k groups

```cpp
class Solution {
public:
    double largestSumOfAverages(vector<int>& nums, int k) {
        int n = nums.size();
        vector<double> prefix(n + 1, 0);
        for (int i = 0; i < n; i++) prefix[i+1] = prefix[i] + nums[i];
        
        vector<double> dp(n + 1, 0);
        for (int i = 1; i <= n; i++) dp[i] = prefix[i] / i;
        
        for (int groups = 2; groups <= k; groups++) {
            vector<double> ndp(n + 1, 0);
            for (int i = groups; i <= n; i++) {
                for (int j = groups - 1; j < i; j++) {
                    double avg = (prefix[i] - prefix[j]) / (i - j);
                    ndp[i] = max(ndp[i], dp[j] + avg);
                }
            }
            dp = ndp;
        }
        return dp[n];
    }
};
```

---

## Problem 8: Minimum Cost to Cut a Stick (LC 1547)

**State**: dp[i][j] = min cost to make all cuts between cut[i] and cut[j]

```cpp
class Solution {
public:
    int minCost(int n, vector<int>& cuts) {
        cuts.push_back(0);
        cuts.push_back(n);
        sort(cuts.begin(), cuts.end());
        
        int m = cuts.size();
        vector<vector<int>> dp(m, vector<int>(m, 0));
        
        for (int len = 2; len < m; len++) {
            for (int i = 0; i + len < m; i++) {
                int j = i + len;
                dp[i][j] = INT_MAX;
                for (int k = i + 1; k < j; k++) {
                    dp[i][j] = min(dp[i][j], dp[i][k] + dp[k][j] + cuts[j] - cuts[i]);
                }
            }
        }
        return dp[0][m - 1];
    }
};
```

---

## Problem 9: Maximum Number of Events That Can Be Attended II (LC 1751)

**State**: dp[i][j] = max value attending j events from events[i..n-1]
**Optimization**: Binary search for next non-overlapping event.

```cpp
class Solution {
public:
    int maxValue(vector<vector<int>>& events, int k) {
        sort(events.begin(), events.end());
        int n = events.size();
        vector<vector<int>> dp(n + 1, vector<int>(k + 1, 0));
        
        for (int i = n - 1; i >= 0; i--) {
            // Binary search for next event starting after events[i] ends
            int next = upper_bound(events.begin() + i, events.end(), 
                                   vector<int>{events[i][1], INT_MAX, INT_MAX}) - events.begin();
            
            for (int j = 1; j <= k; j++) {
                dp[i][j] = max(dp[i+1][j], // skip this event
                              dp[next][j-1] + events[i][2]); // attend this event
            }
        }
        return dp[0][k];
    }
};
```

---

## Problem 10: Number of Ways to Divide Array into Increasing Subsequences

### Minimum Operations to Make Array Non-Decreasing (Partitioning variant)

---

## Partition DP Summary

| Problem Type | State | Transition |
|-------------|-------|------------|
| Min cuts/cost | dp[i] | Try all last partition endpoints |
| k partitions | dp[i][k] | Try all split points for last group |
| Partition + constraint | dp[i] | Only valid partition points |
| Interval partition | dp[i][j] | Try all cut points in range |

### Key Optimization Techniques for Partition DP:
1. **Binary search on answer** (Split Array Largest Sum)
2. **Monotonic queue** when partition cost has sliding window structure
3. **Knuth's optimization** when optimal split is monotone
4. **Convex Hull Trick** when cost decomposes into products
