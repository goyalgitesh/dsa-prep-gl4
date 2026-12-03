# Dynamic Programming - Game Theory DP

## Pattern: Two-Player Games

**Key Insight**: Both players play optimally. Model as "current player maximizes their advantage."

---

## Minimax Framework

```
dp[state] = best score difference (current player - opponent) from this state

If current player wins, dp > 0
If opponent wins, dp < 0
If tie, dp == 0

Transition: dp[state] = max(-dp[next_state]) for all valid moves
            (negative because opponent's advantage is our disadvantage)
```

---

## Problem 1: Predict the Winner (LC 486)

**State**: dp[i][j] = max score difference for current player in nums[i..j]

```cpp
class Solution {
public:
    bool predictTheWinner(vector<int>& nums) {
        int n = nums.size();
        vector<int> dp(n);
        for (int i = 0; i < n; i++) dp[i] = nums[i]; // base: single element
        
        for (int len = 2; len <= n; len++) {
            for (int i = 0; i + len - 1 < n; i++) {
                int j = i + len - 1;
                dp[i] = max(nums[i] - dp[i + 1], nums[j] - dp[i]);
            }
        }
        return dp[0] >= 0;
    }
};
```

---

## Problem 2: Stone Game (LC 877)

Same as Predict the Winner. (First player always wins for even-length arrays with distinct sum halves.)

```cpp
class Solution {
public:
    bool stoneGame(vector<int>& piles) {
        return true; // mathematical proof: first player always wins
    }
};
```

---

## Problem 3: Stone Game II (LC 1140)

**State**: dp[i][m] = max stones current player can get from piles[i..] with current M value

```cpp
class Solution {
public:
    int stoneGameII(vector<int>& piles) {
        int n = piles.size();
        vector<int> suffix(n + 1, 0);
        for (int i = n - 1; i >= 0; i--) suffix[i] = suffix[i + 1] + piles[i];
        
        vector<vector<int>> dp(n, vector<int>(n + 1, 0));
        
        for (int i = n - 1; i >= 0; i--) {
            for (int m = 1; m <= n; m++) {
                if (i + 2 * m >= n) {
                    dp[i][m] = suffix[i]; // take all remaining
                } else {
                    for (int x = 1; x <= 2 * m; x++) {
                        // Take x piles, opponent gets dp[i+x][max(m,x)]
                        dp[i][m] = max(dp[i][m], suffix[i] - dp[i + x][max(m, x)]);
                    }
                }
            }
        }
        return dp[0][1];
    }
};
```

---

## Problem 4: Stone Game III (LC 1406)

**State**: dp[i] = max score difference starting from pile i

```cpp
class Solution {
public:
    string stoneGameIII(vector<int>& stoneValue) {
        int n = stoneValue.size();
        vector<int> dp(n + 1, 0);
        
        for (int i = n - 1; i >= 0; i--) {
            dp[i] = INT_MIN;
            int sum = 0;
            for (int k = 1; k <= 3 && i + k <= n; k++) {
                sum += stoneValue[i + k - 1];
                dp[i] = max(dp[i], sum - dp[i + k]);
            }
        }
        
        if (dp[0] > 0) return "Alice";
        if (dp[0] < 0) return "Bob";
        return "Tie";
    }
};
```

---

## Problem 5: Stone Game IV (LC 1510)

**State**: dp[n] = can current player win with n stones?
**Move**: Remove a perfect square number of stones.

```cpp
class Solution {
public:
    bool winnerSquareGame(int n) {
        vector<bool> dp(n + 1, false);
        
        for (int i = 1; i <= n; i++) {
            for (int j = 1; j * j <= i; j++) {
                if (!dp[i - j * j]) { // if opponent loses after this move
                    dp[i] = true;
                    break;
                }
            }
        }
        return dp[n];
    }
};
```

---

## Problem 6: Can I Win (LC 464)

**State**: dp[mask] = can current player force a win with available numbers in mask?

```cpp
class Solution {
public:
    bool canIWin(int maxChoosableInteger, int desiredTotal) {
        if (maxChoosableInteger * (maxChoosableInteger + 1) / 2 < desiredTotal) return false;
        if (desiredTotal <= 0) return true;
        
        unordered_map<int, bool> memo;
        return solve(maxChoosableInteger, desiredTotal, 0, memo);
    }
    
    bool solve(int max, int remaining, int mask, unordered_map<int, bool>& memo) {
        if (memo.count(mask)) return memo[mask];
        
        for (int i = 1; i <= max; i++) {
            if (mask & (1 << i)) continue; // already used
            if (i >= remaining) return memo[mask] = true; // win immediately
            
            int newMask = mask | (1 << i);
            if (!solve(max, remaining - i, newMask, memo)) {
                return memo[mask] = true; // opponent loses
            }
        }
        return memo[mask] = false;
    }
};
```

---

## Problem 7: Flip Game II (LC 294)

**State**: Can current player force a win from this string state?

```cpp
class Solution {
public:
    bool canWin(string currentState) {
        unordered_map<string, bool> memo;
        return solve(currentState, memo);
    }
    
    bool solve(string& s, unordered_map<string, bool>& memo) {
        if (memo.count(s)) return memo[s];
        
        for (int i = 0; i + 1 < s.size(); i++) {
            if (s[i] == '+' && s[i+1] == '+') {
                s[i] = s[i+1] = '-';
                bool opponentLoses = !solve(s, memo);
                s[i] = s[i+1] = '+';
                if (opponentLoses) return memo[s] = true;
            }
        }
        return memo[s] = false;
    }
};
```

---

## Problem 8: Nim Game Variants

### Standard Nim
```cpp
// With multiple piles: XOR all pile sizes
// If XOR == 0: current player loses. Else: wins.
bool nimWinner(vector<int>& piles) {
    int xorSum = 0;
    for (int p : piles) xorSum ^= p;
    return xorSum != 0; // true = first player wins
}
```

### Sprague-Grundy Theorem
Every impartial game position has a Grundy number (nimber).
- Losing position: Grundy = 0
- Grundy(pos) = mex({Grundy(next_pos) for all moves})
- Multiple independent games: XOR their Grundy numbers

```cpp
int grundy(int state, vector<int>& memo) {
    if (memo[state] != -1) return memo[state];
    
    set<int> reachable;
    for (each move from state) {
        reachable.insert(grundy(next_state, memo));
    }
    
    // MEX: minimum excludant
    int mex = 0;
    while (reachable.count(mex)) mex++;
    return memo[state] = mex;
}
```

---

## Problem 9: Optimal Division (LC 553)

**Insight**: To maximize a/b/c/d..., we want a/(b/c/d...) = a*c*d.../b

```cpp
class Solution {
public:
    string optimalDivision(vector<int>& nums) {
        int n = nums.size();
        if (n == 1) return to_string(nums[0]);
        if (n == 2) return to_string(nums[0]) + "/" + to_string(nums[1]);
        
        string result = to_string(nums[0]) + "/(";
        for (int i = 1; i < n; i++) {
            result += to_string(nums[i]);
            if (i < n - 1) result += "/";
        }
        result += ")";
        return result;
    }
};
```

---

## Problem 10: Cat and Mouse (LC 913)

**State**: dp[mouse_pos][cat_pos][turn] = outcome (0=draw, 1=mouse wins, 2=cat wins)
**Approach**: BFS from known terminal states, propagate backwards.

```cpp
class Solution {
public:
    int catMouseGame(vector<vector<int>>& graph) {
        int n = graph.size();
        // state: [mouse][cat][turn] where turn: 0=mouse, 1=cat
        vector<vector<vector<int>>> result(n, vector<vector<int>>(n, vector<int>(2, 0)));
        vector<vector<vector<int>>> degree(n, vector<vector<int>>(n, vector<int>(2, 0)));
        
        // Count moves for each state
        for (int m = 0; m < n; m++)
            for (int c = 0; c < n; c++) {
                degree[m][c][0] = graph[m].size();
                degree[m][c][1] = graph[c].size();
                for (int next : graph[c])
                    if (next == 0) degree[m][c][1]--; // cat can't go to hole
            }
        
        // BFS from terminal states
        queue<tuple<int,int,int>> q;
        for (int i = 0; i < n; i++) {
            for (int t = 0; t < 2; t++) {
                // Mouse at hole: mouse wins
                if (i != 0) {
                    result[0][i][t] = 1;
                    q.push({0, i, t});
                }
                // Cat catches mouse: cat wins
                if (i != 0) {
                    result[i][i][t] = 2;
                    q.push({i, i, t});
                }
            }
        }
        
        while (!q.empty()) {
            auto [m, c, t] = q.front(); q.pop();
            int res = result[m][c][t];
            int prevTurn = 1 - t;
            
            // Find all predecessor states
            if (prevTurn == 0) { // mouse moved to reach (m, c)
                for (int pm : graph[m]) {
                    if (result[pm][c][0] != 0) continue;
                    if (res == 1) { // mouse wins: good for mouse
                        result[pm][c][0] = 1;
                        q.push({pm, c, 0});
                    } else { // cat wins: bad for mouse
                        if (--degree[pm][c][0] == 0) {
                            result[pm][c][0] = 2;
                            q.push({pm, c, 0});
                        }
                    }
                }
            } else { // cat moved to reach (m, c)
                for (int pc : graph[c]) {
                    if (pc == 0) continue; // cat can't be at hole
                    if (result[m][pc][1] != 0) continue;
                    if (res == 2) { // cat wins: good for cat
                        result[m][pc][1] = 2;
                        q.push({m, pc, 1});
                    } else { // mouse wins: bad for cat
                        if (--degree[m][pc][1] == 0) {
                            result[m][pc][1] = 1;
                            q.push({m, pc, 1});
                        }
                    }
                }
            }
        }
        return result[1][2][0]; // mouse at 1, cat at 2, mouse's turn
    }
};
```

---

## Game Theory DP Summary

| Game Type | DP Approach | Key Formula |
|-----------|-------------|-------------|
| Take from ends | dp[i][j] = score diff | max(take_left - dp, take_right - dp) |
| Take 1 to k | dp[i] = score diff | max over all valid takes |
| Win/Lose | dp[state] = bool | True if any move leads to opponent losing |
| Grundy/Nim | dp[state] = grundy number | mex of reachable grundy numbers |
| Cat-Mouse | BFS from terminals | Propagate known outcomes backwards |

### Golden Rule:
**dp[state] = max(-dp[next_state])** captures "I maximize, opponent minimizes" in a single formula by negating (my advantage = negative of opponent's advantage).
