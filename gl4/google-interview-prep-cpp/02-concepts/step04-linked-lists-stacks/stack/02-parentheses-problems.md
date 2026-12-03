# 02 - Parentheses Problems

## Problem 1: Valid Parentheses (LC 20) - Easy

Given a string containing just `()[]{}`, determine if the input string is valid.

```cpp
bool isValid(string s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(') st.push(')');
        else if (c == '[') st.push(']');
        else if (c == '{') st.push('}');
        else {
            if (st.empty() || st.top() != c) return false;
            st.pop();
        }
    }
    return st.empty();
}
```

**Key insight**: Push the expected closing bracket. On close, just check equality with top.

**Time**: O(n), **Space**: O(n)

---

## Problem 2: Minimum Add to Make Parentheses Valid (LC 921) - Medium

Return the minimum number of parentheses to add to make the string valid.

```cpp
int minAddToMakeValid(string s) {
    int open = 0, close = 0;  // Unmatched counts
    for (char c : s) {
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

```cpp
int scoreOfParentheses(string s) {
    stack<int> st;
    st.push(0);  // Base score for current depth
    
    for (char c : s) {
        if (c == '(') {
            st.push(0);  // New depth level starts at 0
        } else {
            int inner = st.top(); st.pop();
            int outer = st.top(); st.pop();
            // () = 1, (A) = 2*A
            st.push(outer + max(2 * inner, 1));
        }
    }
    return st.top();
}
```

**Key insight**: Stack stores the score at each nesting depth. On `)`, pop inner score, double it (minimum 1 for empty `()`), add to outer score.

**Alternative O(1) space approach** - Track depth, `()` contributes `2^depth`:

```cpp
int scoreOfParentheses(string s) {
    int depth = 0, result = 0;
    for (int i = 0; i < s.size(); i++) {
        if (s[i] == '(') depth++;
        else {
            depth--;
            if (s[i-1] == '(')  // Only leaf () contributes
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

```cpp
int longestValidParentheses(string s) {
    stack<int> st;
    st.push(-1);  // Boundary marker
    int maxLen = 0;
    
    for (int i = 0; i < s.size(); i++) {
        if (s[i] == '(') {
            st.push(i);
        } else {
            st.pop();
            if (st.empty()) {
                st.push(i);  // New boundary marker
            } else {
                maxLen = max(maxLen, i - st.top());
            }
        }
    }
    return maxLen;
}
```

**Key insight**: Stack stores indices. The bottom of stack is always the boundary (last unmatched `)` index or -1). Valid length = current index - stack top after pop.

**Why push -1 initially**: It acts as a boundary for the case where the valid substring starts from index 0.

**Alternative DP approach**:
```cpp
int longestValidParentheses(string s) {
    int n = s.size(), maxLen = 0;
    vector<int> dp(n, 0);  // dp[i] = length of valid substring ending at i
    
    for (int i = 1; i < n; i++) {
        if (s[i] == ')') {
            if (s[i-1] == '(') {
                dp[i] = (i >= 2 ? dp[i-2] : 0) + 2;
            } else if (i - dp[i-1] - 1 >= 0 && s[i - dp[i-1] - 1] == '(') {
                dp[i] = dp[i-1] + 2 + 
                         (i - dp[i-1] - 2 >= 0 ? dp[i - dp[i-1] - 2] : 0);
            }
            maxLen = max(maxLen, dp[i]);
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

```cpp
vector<string> removeInvalidParentheses(string s) {
    vector<string> result;
    unordered_set<string> visited;
    queue<string> q;
    q.push(s);
    visited.insert(s);
    bool found = false;
    
    while (!q.empty()) {
        int size = q.size();
        for (int i = 0; i < size; i++) {
            string curr = q.front(); q.pop();
            if (isValid(curr)) {
                result.push_back(curr);
                found = true;
            }
            if (found) continue;  // Don't go deeper
            // Try removing each parenthesis
            for (int j = 0; j < curr.size(); j++) {
                if (curr[j] != '(' && curr[j] != ')') continue;
                string next = curr.substr(0, j) + curr.substr(j + 1);
                if (!visited.count(next)) {
                    visited.insert(next);
                    q.push(next);
                }
            }
        }
        if (found) break;
    }
    return result;
}

bool isValid(const string& s) {
    int count = 0;
    for (char c : s) {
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

```cpp
vector<string> removeInvalidParentheses(string s) {
    int rmL = 0, rmR = 0;
    for (char c : s) {
        if (c == '(') rmL++;
        else if (c == ')') {
            if (rmL > 0) rmL--;
            else rmR++;
        }
    }
    
    vector<string> result;
    dfs(s, 0, rmL, rmR, 0, "", result);
    return result;
}

void dfs(const string& s, int i, int rmL, int rmR, int open, string path, vector<string>& result) {
    if (i == s.size()) {
        if (rmL == 0 && rmR == 0 && open == 0)
            result.push_back(path);
        return;
    }
    char c = s[i];
    // Skip duplicates
    if (c == '(' && rmL > 0) {
        int k = i;
        while (k < s.size() && s[k] == '(') k++;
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

```cpp
vector<string> generateParenthesis(int n) {
    vector<string> result;
    backtrack(result, "", 0, 0, n);
    return result;
}

void backtrack(vector<string>& result, string current, int open, int close, int n) {
    if (current.size() == 2 * n) {
        result.push_back(current);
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

```cpp
string minRemoveToMakeValid(string s) {
    // Pass 1: Mark invalid ')' 
    stack<int> st;
    unordered_set<int> toRemove;
    
    for (int i = 0; i < s.size(); i++) {
        if (s[i] == '(') {
            st.push(i);
        } else if (s[i] == ')') {
            if (st.empty()) {
                toRemove.insert(i);
            } else {
                st.pop();
            }
        }
    }
    
    // Remaining in stack are unmatched '('
    while (!st.empty()) {
        toRemove.insert(st.top());
        st.pop();
    }
    
    // Build result
    string result;
    for (int i = 0; i < s.size(); i++) {
        if (!toRemove.count(i))
            result += s[i];
    }
    return result;
}
```

**Alternative without extra set** - Two pass approach:

```cpp
string minRemoveToMakeValid(string s) {
    // Pass 1: Remove invalid ')'
    string temp;
    int open = 0;
    for (char c : s) {
        if (c == '(') { open++; temp += c; }
        else if (c == ')') {
            if (open > 0) { open--; temp += c; }
            // else skip this ')'
        } else {
            temp += c;
        }
    }
    
    // Pass 2: Remove excess '(' from right
    string result;
    int removeOpen = open;  // This many '(' need removal
    for (int i = temp.size() - 1; i >= 0; i--) {
        if (temp[i] == '(' && removeOpen > 0) {
            removeOpen--;
        } else {
            result += temp[i];
        }
    }
    reverse(result.begin(), result.end());
    return result;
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
