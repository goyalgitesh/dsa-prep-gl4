# 02 - Parentheses Problems

## Problem 1: Valid Parentheses (LC 20) - Easy

Given a string containing just `()[]{}`, determine if the input string is valid.

```java
boolean isValid(String s) {
    Deque<Character> st = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
        if (c == '(') st.push(')');
        else if (c == '[') st.push(']');
        else if (c == '{') st.push('}');
        else {
            if (st.isEmpty() || st.peek() != c) return false;
            st.pop();
        }
    }
    return st.isEmpty();
}
```

**Key insight**: Push the expected closing bracket. On close, just check equality with top.

**Time**: O(n), **Space**: O(n)

---

## Problem 2: Minimum Add to Make Parentheses Valid (LC 921) - Medium

Return the minimum number of parentheses to add to make the string valid.

```java
int minAddToMakeValid(String s) {
    int open = 0, close = 0;  // Unmatched counts
    for (char c : s.toCharArray()) {
        if (c == '(') {
            open++;
        } else {
            if (open > 0) open--;
            else close++;
        }
    }
    return open + close;
}
```

**Key insight**: No actual stack needed. Track unmatched open and unmatched close counts. Each `)` either matches a pending `(` or is itself unmatched.

**Time**: O(n), **Space**: O(1)

---

## Problem 3: Score of Parentheses (LC 856) - Medium

`()` has score 1. `AB` has score A+B. `(A)` has score 2*A.

```java
int scoreOfParentheses(String s) {
    Deque<Integer> st = new ArrayDeque<>();
    st.push(0);  // Base score for current depth

    for (char c : s.toCharArray()) {
        if (c == '(') {
            st.push(0);  // New depth level starts at 0
        } else {
            int inner = st.pop();
            int outer = st.pop();
            // () = 1, (A) = 2*A
            st.push(outer + Math.max(2 * inner, 1));
        }
    }
    return st.peek();
}
```

**Key insight**: Stack stores the score at each nesting depth. On `)`, pop inner score, double it (minimum 1 for empty `()`), add to outer score.

**Alternative O(1) space approach** - Track depth, `()` contributes `2^depth`:

```java
int scoreOfParentheses(String s) {
    int depth = 0, result = 0;
    for (int i = 0; i < s.length(); i++) {
        if (s.charAt(i) == '(') depth++;
        else {
            depth--;
            if (s.charAt(i - 1) == '(')  // Only leaf () contributes
                result += (1 << depth);
        }
    }
    return result;
}
```

**Time**: O(n), **Space**: O(n) stack / O(1) bit trick

---

## Problem 4: Longest Valid Parentheses (LC 32) - Hard

Find the length of the longest valid (well-formed) parentheses substring.

```java
int longestValidParentheses(String s) {
    Deque<Integer> st = new ArrayDeque<>();
    st.push(-1);  // Boundary marker
    int maxLen = 0;

    for (int i = 0; i < s.length(); i++) {
        if (s.charAt(i) == '(') {
            st.push(i);
        } else {
            st.pop();
            if (st.isEmpty()) {
                st.push(i);  // New boundary marker
            } else {
                maxLen = Math.max(maxLen, i - st.peek());
            }
        }
    }
    return maxLen;
}
```

**Key insight**: Stack stores indices. The bottom of stack is always the boundary (last unmatched `)` index or -1). Valid length = current index - stack top after pop.

**Why push -1 initially**: It acts as a boundary for the case where the valid substring starts from index 0.

**Alternative DP approach**:
```java
int longestValidParentheses(String s) {
    int n = s.length(), maxLen = 0;
    int[] dp = new int[n];  // dp[i] = length of valid substring ending at i

    for (int i = 1; i < n; i++) {
        if (s.charAt(i) == ')') {
            if (s.charAt(i - 1) == '(') {
                dp[i] = (i >= 2 ? dp[i - 2] : 0) + 2;
            } else if (i - dp[i - 1] - 1 >= 0 && s.charAt(i - dp[i - 1] - 1) == '(') {
                dp[i] = dp[i - 1] + 2 +
                         (i - dp[i - 1] - 2 >= 0 ? dp[i - dp[i - 1] - 2] : 0);
            }
            maxLen = Math.max(maxLen, dp[i]);
        }
    }
    return maxLen;
}
```

**Time**: O(n), **Space**: O(n)

---

## Problem 5: Remove Invalid Parentheses (LC 301) - Hard

Remove the minimum number of invalid parentheses to make the string valid. Return all unique results.

**Approach**: BFS level by level. First level that produces valid strings is the answer.

```java
List<String> removeInvalidParentheses(String s) {
    List<String> result = new ArrayList<>();
    Set<String> visited = new HashSet<>();
    Queue<String> q = new ArrayDeque<>();
    q.offer(s);
    visited.add(s);
    boolean found = false;

    while (!q.isEmpty()) {
        int size = q.size();
        for (int i = 0; i < size; i++) {
            String curr = q.poll();
            if (isValid(curr)) {
                result.add(curr);
                found = true;
            }
            if (found) continue;  // Don't go deeper
            // Try removing each parenthesis
            for (int j = 0; j < curr.length(); j++) {
                if (curr.charAt(j) != '(' && curr.charAt(j) != ')') continue;
                String next = curr.substring(0, j) + curr.substring(j + 1);
                if (!visited.contains(next)) {
                    visited.add(next);
                    q.offer(next);
                }
            }
        }
        if (found) break;
    }
    return result;
}

boolean isValid(String s) {
    int count = 0;
    for (char c : s.toCharArray()) {
        if (c == '(') count++;
        else if (c == ')') {
            count--;
            if (count < 0) return false;
        }
    }
    return count == 0;
}
```

**Key insight**: BFS guarantees minimum removals. Each BFS level removes exactly one more character. Stop at the first level that produces valid strings.

**Optimization**: Calculate how many `(` and `)` to remove upfront, then use DFS with pruning:

```java
List<String> removeInvalidParentheses(String s) {
    int rmL = 0, rmR = 0;
    for (char c : s.toCharArray()) {
        if (c == '(') rmL++;
        else if (c == ')') {
            if (rmL > 0) rmL--;
            else rmR++;
        }
    }

    List<String> result = new ArrayList<>();
    dfs(s, 0, rmL, rmR, 0, "", result);
    return result;
}

void dfs(String s, int i, int rmL, int rmR, int open, String path, List<String> result) {
    if (i == s.length()) {
        if (rmL == 0 && rmR == 0 && open == 0)
            result.add(path);
        return;
    }
    char c = s.charAt(i);
    // Skip duplicates
    if (c == '(' && rmL > 0) {
        int k = i;
        while (k < s.length() && s.charAt(k) == '(') k++;
        // Remove current '(' - skip consecutive
        dfs(s, i + 1, rmL - 1, rmR, open, path, result);
    }
    if (c == ')' && rmR > 0) {
        dfs(s, i + 1, rmL, rmR - 1, open, path, result);
    }
    // Keep current character
    if (c == '(') dfs(s, i + 1, rmL, rmR, open + 1, path + c, result);
    else if (c == ')') {
        if (open > 0) dfs(s, i + 1, rmL, rmR, open - 1, path + c, result);
    } else {
        dfs(s, i + 1, rmL, rmR, open, path + c, result);
    }
}
```

**Time**: O(2^n) worst case, **Space**: O(n) recursion depth

---

## Problem 6: Generate Parentheses (LC 22) - Medium

Generate all combinations of n pairs of well-formed parentheses.

```java
List<String> generateParenthesis(int n) {
    List<String> result = new ArrayList<>();
    backtrack(result, "", 0, 0, n);
    return result;
}

void backtrack(List<String> result, String current, int open, int close, int n) {
    if (current.length() == 2 * n) {
        result.add(current);
        return;
    }
    if (open < n)
        backtrack(result, current + "(", open + 1, close, n);
    if (close < open)
        backtrack(result, current + ")", open, close + 1, n);
}
```

**Key insight**: At each position, we can place `(` if we haven't used all n, and `)` if it wouldn't make the string invalid (close < open).

**Why this is a "stack" problem**: The validity check is the same stack invariant - never more closing than opening at any prefix.

**Time**: O(4^n / sqrt(n)) - Catalan number, **Space**: O(n)

---

## Problem 7: Minimum Remove to Make Valid Parentheses (LC 1249) - Medium

Remove the minimum number of parentheses to make the string valid. Return any valid result.

```java
String minRemoveToMakeValid(String s) {
    // Pass 1: Mark invalid ')'
    Deque<Integer> st = new ArrayDeque<>();
    Set<Integer> toRemove = new HashSet<>();

    for (int i = 0; i < s.length(); i++) {
        if (s.charAt(i) == '(') {
            st.push(i);
        } else if (s.charAt(i) == ')') {
            if (st.isEmpty()) {
                toRemove.add(i);
            } else {
                st.pop();
            }
        }
    }

    // Remaining in stack are unmatched '('
    while (!st.isEmpty()) {
        toRemove.add(st.pop());
    }

    // Build result
    StringBuilder result = new StringBuilder();
    for (int i = 0; i < s.length(); i++) {
        if (!toRemove.contains(i))
            result.append(s.charAt(i));
    }
    return result.toString();
}
```

**Alternative without extra set** - Two pass approach:

```java
String minRemoveToMakeValid(String s) {
    // Pass 1: Remove invalid ')'
    StringBuilder temp = new StringBuilder();
    int open = 0;
    for (char c : s.toCharArray()) {
        if (c == '(') { open++; temp.append(c); }
        else if (c == ')') {
            if (open > 0) { open--; temp.append(c); }
            // else skip this ')'
        } else {
            temp.append(c);
        }
    }

    // Pass 2: Remove excess '(' from right
    StringBuilder result = new StringBuilder();
    int removeOpen = open;  // This many '(' need removal
    for (int i = temp.length() - 1; i >= 0; i--) {
        if (temp.charAt(i) == '(' && removeOpen > 0) {
            removeOpen--;
        } else {
            result.append(temp.charAt(i));
        }
    }
    return result.reverse().toString();
}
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
