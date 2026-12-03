# 02 - Parentheses Problems

## Problem 1: Valid Parentheses (LC 20) - Easy

Given a string containing just `()[]{}`, determine if the input string is valid.

```python
def isValid(s: str) -> bool:
    st = []
    for c in s:
        if c == '(':
            st.append(')')
        elif c == '[':
            st.append(']')
        elif c == '{':
            st.append('}')
        else:
            if not st or st[-1] != c:
                return False
            st.pop()
    return not st
```

**Key insight**: Push the expected closing bracket. On close, just check equality with top.

**Time**: O(n), **Space**: O(n)

---

## Problem 2: Minimum Add to Make Parentheses Valid (LC 921) - Medium

Return the minimum number of parentheses to add to make the string valid.

```python
def minAddToMakeValid(s: str) -> int:
    open_, close = 0, 0  # Unmatched counts
    for c in s:
        if c == '(':
            open_ += 1
        else:
            if open_ > 0:
                open_ -= 1
            else:
                close += 1
    return open_ + close
```

**Key insight**: No actual stack needed. Track unmatched open and unmatched close counts. Each `)` either matches a pending `(` or is itself unmatched.

**Time**: O(n), **Space**: O(1)

---

## Problem 3: Score of Parentheses (LC 856) - Medium

`()` has score 1. `AB` has score A+B. `(A)` has score 2*A.

```python
def scoreOfParentheses(s: str) -> int:
    st = [0]  # Base score for current depth

    for c in s:
        if c == '(':
            st.append(0)  # New depth level starts at 0
        else:
            inner = st.pop()
            outer = st.pop()
            # () = 1, (A) = 2*A
            st.append(outer + max(2 * inner, 1))
    return st[-1]
```

**Key insight**: Stack stores the score at each nesting depth. On `)`, pop inner score, double it (minimum 1 for empty `()`), add to outer score.

**Alternative O(1) space approach** - Track depth, `()` contributes `2^depth`:

```python
def scoreOfParentheses(s: str) -> int:
    depth = result = 0
    for i in range(len(s)):
        if s[i] == '(':
            depth += 1
        else:
            depth -= 1
            if s[i - 1] == '(':  # Only leaf () contributes
                result += (1 << depth)
    return result
```

**Time**: O(n), **Space**: O(n) stack / O(1) bit trick

---

## Problem 4: Longest Valid Parentheses (LC 32) - Hard

Find the length of the longest valid (well-formed) parentheses substring.

```python
def longestValidParentheses(s: str) -> int:
    st = [-1]  # Boundary marker
    maxLen = 0

    for i in range(len(s)):
        if s[i] == '(':
            st.append(i)
        else:
            st.pop()
            if not st:
                st.append(i)  # New boundary marker
            else:
                maxLen = max(maxLen, i - st[-1])
    return maxLen
```

**Key insight**: Stack stores indices. The bottom of stack is always the boundary (last unmatched `)` index or -1). Valid length = current index - stack top after pop.

**Why push -1 initially**: It acts as a boundary for the case where the valid substring starts from index 0.

**Alternative DP approach**:
```python
def longestValidParentheses(s: str) -> int:
    n, maxLen = len(s), 0
    dp = [0] * n  # dp[i] = length of valid substring ending at i

    for i in range(1, n):
        if s[i] == ')':
            if s[i - 1] == '(':
                dp[i] = (dp[i - 2] if i >= 2 else 0) + 2
            elif i - dp[i - 1] - 1 >= 0 and s[i - dp[i - 1] - 1] == '(':
                dp[i] = (dp[i - 1] + 2 +
                         (dp[i - dp[i - 1] - 2] if i - dp[i - 1] - 2 >= 0 else 0))
            maxLen = max(maxLen, dp[i])
    return maxLen
```

**Time**: O(n), **Space**: O(n)

---

## Problem 5: Remove Invalid Parentheses (LC 301) - Hard

Remove the minimum number of invalid parentheses to make the string valid. Return all unique results.

**Approach**: BFS level by level. First level that produces valid strings is the answer.

```python
from collections import deque


def removeInvalidParentheses(s: str) -> List[str]:
    result = []
    visited = {s}
    q = deque([s])
    found = False

    while q:
        size = len(q)
        for _ in range(size):
            curr = q.popleft()
            if isValid(curr):
                result.append(curr)
                found = True
            if found:
                continue  # Don't go deeper
            # Try removing each parenthesis
            for j in range(len(curr)):
                if curr[j] != '(' and curr[j] != ')':
                    continue
                nxt = curr[:j] + curr[j + 1:]
                if nxt not in visited:
                    visited.add(nxt)
                    q.append(nxt)
        if found:
            break
    return result


def isValid(s: str) -> bool:
    count = 0
    for c in s:
        if c == '(':
            count += 1
        elif c == ')':
            count -= 1
            if count < 0:
                return False
    return count == 0
```

**Key insight**: BFS guarantees minimum removals. Each BFS level removes exactly one more character. Stop at the first level that produces valid strings.

**Optimization**: Calculate how many `(` and `)` to remove upfront, then use DFS with pruning:

```python
def removeInvalidParentheses(s: str) -> List[str]:
    rmL = rmR = 0
    for c in s:
        if c == '(':
            rmL += 1
        elif c == ')':
            if rmL > 0:
                rmL -= 1
            else:
                rmR += 1

    result = []
    dfs(s, 0, rmL, rmR, 0, "", result)
    return result


def dfs(s: str, i: int, rmL: int, rmR: int, open_: int, path: str, result: List[str]) -> None:
    if i == len(s):
        if rmL == 0 and rmR == 0 and open_ == 0:
            result.append(path)
        return
    c = s[i]
    # Skip duplicates
    if c == '(' and rmL > 0:
        k = i
        while k < len(s) and s[k] == '(':
            k += 1
        # Remove current '(' - skip consecutive
        dfs(s, i + 1, rmL - 1, rmR, open_, path, result)
    if c == ')' and rmR > 0:
        dfs(s, i + 1, rmL, rmR - 1, open_, path, result)
    # Keep current character
    if c == '(':
        dfs(s, i + 1, rmL, rmR, open_ + 1, path + c, result)
    elif c == ')':
        if open_ > 0:
            dfs(s, i + 1, rmL, rmR, open_ - 1, path + c, result)
    else:
        dfs(s, i + 1, rmL, rmR, open_, path + c, result)
```

**Time**: O(2^n) worst case, **Space**: O(n) recursion depth

---

## Problem 6: Generate Parentheses (LC 22) - Medium

Generate all combinations of n pairs of well-formed parentheses.

```python
def generateParenthesis(n: int) -> List[str]:
    result = []
    backtrack(result, "", 0, 0, n)
    return result


def backtrack(result: List[str], current: str, open_: int, close: int, n: int) -> None:
    if len(current) == 2 * n:
        result.append(current)
        return
    if open_ < n:
        backtrack(result, current + "(", open_ + 1, close, n)
    if close < open_:
        backtrack(result, current + ")", open_, close + 1, n)
```

**Key insight**: At each position, we can place `(` if we haven't used all n, and `)` if it wouldn't make the string invalid (close < open).

**Why this is a "stack" problem**: The validity check is the same stack invariant - never more closing than opening at any prefix.

**Time**: O(4^n / sqrt(n)) - Catalan number, **Space**: O(n)

---

## Problem 7: Minimum Remove to Make Valid Parentheses (LC 1249) - Medium

Remove the minimum number of parentheses to make the string valid. Return any valid result.

```python
def minRemoveToMakeValid(s: str) -> str:
    # Pass 1: Mark invalid ')'
    st = []
    toRemove = set()

    for i in range(len(s)):
        if s[i] == '(':
            st.append(i)
        elif s[i] == ')':
            if not st:
                toRemove.add(i)
            else:
                st.pop()

    # Remaining in stack are unmatched '('
    while st:
        toRemove.add(st.pop())

    # Build result
    result = []
    for i in range(len(s)):
        if i not in toRemove:
            result.append(s[i])
    return "".join(result)
```

**Alternative without extra set** - Two pass approach:

```python
def minRemoveToMakeValid(s: str) -> str:
    # Pass 1: Remove invalid ')'
    temp = []
    open_ = 0
    for c in s:
        if c == '(':
            open_ += 1
            temp.append(c)
        elif c == ')':
            if open_ > 0:
                open_ -= 1
                temp.append(c)
            # else skip this ')'
        else:
            temp.append(c)

    # Pass 2: Remove excess '(' from right
    result = []
    removeOpen = open_  # This many '(' need removal
    for i in range(len(temp) - 1, -1, -1):
        if temp[i] == '(' and removeOpen > 0:
            removeOpen -= 1
        else:
            result.append(temp[i])
    result.reverse()
    return "".join(result)
```

**Key insight**: First pass left-to-right removes invalid `)`. Second pass right-to-left removes excess `(`.

**Time**: O(n), **Space**: O(n)

---

## Summary Pattern

| Problem | Core Technique |
|---|---|
| Valid Parentheses | Push expected close, match on close |
| Min Add | Count unmatched open/close |
| Score | Stack of scores per depth level |
| Longest Valid | Stack of indices with boundary marker |
| Remove Invalid (all results) | BFS by removal count |
| Generate | Backtracking with open/close counts |
| Min Remove (any result) | Two-pass: mark then rebuild |
