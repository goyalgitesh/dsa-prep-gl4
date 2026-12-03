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

```python
class Solution:
    def predictTheWinner(self, nums: list[int]) -> bool:
        n = len(nums)
        dp = nums[:]  # base: single element

        for length in range(2, n + 1):
            for i in range(0, n - length + 1):
                j = i + length - 1
                dp[i] = max(nums[i] - dp[i + 1], nums[j] - dp[i])
        return dp[0] >= 0
```

---

## Problem 2: Stone Game (LC 877)

Same as Predict the Winner. (First player always wins for even-length arrays with distinct sum halves.)

```python
class Solution:
    def stoneGame(self, piles: list[int]) -> bool:
        return True  # mathematical proof: first player always wins
```

---

## Problem 3: Stone Game II (LC 1140)

**State**: dp[i][m] = max stones current player can get from piles[i..] with current M value

```python
class Solution:
    def stoneGameII(self, piles: list[int]) -> int:
        n = len(piles)
        suffix = [0] * (n + 1)
        for i in range(n - 1, -1, -1):
            suffix[i] = suffix[i + 1] + piles[i]

        dp = [[0] * (n + 1) for _ in range(n)]

        for i in range(n - 1, -1, -1):
            for m in range(1, n + 1):
                if i + 2 * m >= n:
                    dp[i][m] = suffix[i]  # take all remaining
                else:
                    for x in range(1, 2 * m + 1):
                        # Take x piles, opponent gets dp[i+x][max(m,x)]
                        dp[i][m] = max(dp[i][m], suffix[i] - dp[i + x][max(m, x)])
        return dp[0][1]
```

---

## Problem 4: Stone Game III (LC 1406)

**State**: dp[i] = max score difference starting from pile i

```python
class Solution:
    def stoneGameIII(self, stoneValue: list[int]) -> str:
        n = len(stoneValue)
        dp = [0] * (n + 1)

        for i in range(n - 1, -1, -1):
            dp[i] = float('-inf')
            total = 0
            k = 1
            while k <= 3 and i + k <= n:
                total += stoneValue[i + k - 1]
                dp[i] = max(dp[i], total - dp[i + k])
                k += 1

        if dp[0] > 0:
            return "Alice"
        if dp[0] < 0:
            return "Bob"
        return "Tie"
```

---

## Problem 5: Stone Game IV (LC 1510)

**State**: dp[n] = can current player win with n stones?
**Move**: Remove a perfect square number of stones.

```python
class Solution:
    def winnerSquareGame(self, n: int) -> bool:
        dp = [False] * (n + 1)

        for i in range(1, n + 1):
            j = 1
            while j * j <= i:
                if not dp[i - j * j]:  # if opponent loses after this move
                    dp[i] = True
                    break
                j += 1
        return dp[n]
```

---

## Problem 6: Can I Win (LC 464)

**State**: dp[mask] = can current player force a win with available numbers in mask?

```python
class Solution:
    def canIWin(self, maxChoosableInteger: int, desiredTotal: int) -> bool:
        if maxChoosableInteger * (maxChoosableInteger + 1) // 2 < desiredTotal:
            return False
        if desiredTotal <= 0:
            return True

        memo = {}
        return self.solve(maxChoosableInteger, desiredTotal, 0, memo)

    def solve(self, mx: int, remaining: int, mask: int, memo: dict[int, bool]) -> bool:
        if mask in memo:
            return memo[mask]

        for i in range(1, mx + 1):
            if mask & (1 << i):
                continue  # already used
            if i >= remaining:
                memo[mask] = True  # win immediately
                return True

            newMask = mask | (1 << i)
            if not self.solve(mx, remaining - i, newMask, memo):
                memo[mask] = True  # opponent loses
                return True
        memo[mask] = False
        return False
```

---

## Problem 7: Flip Game II (LC 294)

**State**: Can current player force a win from this string state?

```python
class Solution:
    def canWin(self, currentState: str) -> bool:
        memo = {}
        return self.solve(list(currentState), memo)

    def solve(self, s: list[str], memo: dict[str, bool]) -> bool:
        key = "".join(s)
        if key in memo:
            return memo[key]

        for i in range(len(s) - 1):
            if s[i] == '+' and s[i+1] == '+':
                s[i] = s[i+1] = '-'
                opponentLoses = not self.solve(s, memo)
                s[i] = s[i+1] = '+'
                if opponentLoses:
                    memo[key] = True
                    return True
        memo[key] = False
        return False
```

---

## Problem 8: Nim Game Variants

### Standard Nim
```python
# With multiple piles: XOR all pile sizes
# If XOR == 0: current player loses. Else: wins.
def nimWinner(piles: list[int]) -> bool:
    xorSum = 0
    for p in piles:
        xorSum ^= p
    return xorSum != 0  # True = first player wins
```

### Sprague-Grundy Theorem
Every impartial game position has a Grundy number (nimber).
- Losing position: Grundy = 0
- Grundy(pos) = mex({Grundy(next_pos) for all moves})
- Multiple independent games: XOR their Grundy numbers

```python
def grundy(state, memo: dict) -> int:
    if state in memo:
        return memo[state]

    reachable = set()
    for next_state in ...:  # each move from state
        reachable.add(grundy(next_state, memo))

    # MEX: minimum excludant
    mex = 0
    while mex in reachable:
        mex += 1
    memo[state] = mex
    return mex
```

---

## Problem 9: Optimal Division (LC 553)

**Insight**: To maximize a/b/c/d..., we want a/(b/c/d...) = a*c*d.../b

```python
class Solution:
    def optimalDivision(self, nums: list[int]) -> str:
        n = len(nums)
        if n == 1:
            return str(nums[0])
        if n == 2:
            return str(nums[0]) + "/" + str(nums[1])

        result = [str(nums[0]), "/("]
        for i in range(1, n):
            result.append(str(nums[i]))
            if i < n - 1:
                result.append("/")
        result.append(")")
        return "".join(result)
```

---

## Problem 10: Cat and Mouse (LC 913)

**State**: dp[mouse_pos][cat_pos][turn] = outcome (0=draw, 1=mouse wins, 2=cat wins)
**Approach**: BFS from known terminal states, propagate backwards.

```python
from collections import deque

class Solution:
    def catMouseGame(self, graph: list[list[int]]) -> int:
        n = len(graph)
        # state: [mouse][cat][turn] where turn: 0=mouse, 1=cat
        result = [[[0] * 2 for _ in range(n)] for _ in range(n)]
        degree = [[[0] * 2 for _ in range(n)] for _ in range(n)]

        # Count moves for each state
        for m in range(n):
            for c in range(n):
                degree[m][c][0] = len(graph[m])
                degree[m][c][1] = len(graph[c])
                for nxt in graph[c]:
                    if nxt == 0:
                        degree[m][c][1] -= 1  # cat can't go to hole

        # BFS from terminal states
        q = deque()
        for i in range(n):
            for t in range(2):
                # Mouse at hole: mouse wins
                if i != 0:
                    result[0][i][t] = 1
                    q.append((0, i, t))
                # Cat catches mouse: cat wins
                if i != 0:
                    result[i][i][t] = 2
                    q.append((i, i, t))

        while q:
            m, c, t = q.popleft()
            res = result[m][c][t]
            prevTurn = 1 - t

            # Find all predecessor states
            if prevTurn == 0:  # mouse moved to reach (m, c)
                for pm in graph[m]:
                    if result[pm][c][0] != 0:
                        continue
                    if res == 1:  # mouse wins: good for mouse
                        result[pm][c][0] = 1
                        q.append((pm, c, 0))
                    else:  # cat wins: bad for mouse
                        degree[pm][c][0] -= 1
                        if degree[pm][c][0] == 0:
                            result[pm][c][0] = 2
                            q.append((pm, c, 0))
            else:  # cat moved to reach (m, c)
                for pc in graph[c]:
                    if pc == 0:
                        continue  # cat can't be at hole
                    if result[m][pc][1] != 0:
                        continue
                    if res == 2:  # cat wins: good for cat
                        result[m][pc][1] = 2
                        q.append((m, pc, 1))
                    else:  # mouse wins: bad for cat
                        degree[m][pc][1] -= 1
                        if degree[m][pc][1] == 0:
                            result[m][pc][1] = 1
                            q.append((m, pc, 1))
        return result[1][2][0]  # mouse at 1, cat at 2, mouse's turn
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
