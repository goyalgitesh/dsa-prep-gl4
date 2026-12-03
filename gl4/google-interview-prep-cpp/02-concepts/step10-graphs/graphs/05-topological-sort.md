# Graphs - Topological Sort

## Kahn's Algorithm (BFS)

```cpp
vector<int> topoSort(int n, vector<vector<int>>& adj) {
    vector<int> indegree(n, 0);
    for (int u = 0; u < n; u++)
        for (int v : adj[u]) indegree[v]++;
    
    queue<int> q;
    for (int i = 0; i < n; i++)
        if (indegree[i] == 0) q.push(i);
    
    vector<int> order;
    while (!q.empty()) {
        int u = q.front(); q.pop();
        order.push_back(u);
        for (int v : adj[u])
            if (--indegree[v] == 0) q.push(v);
    }
    return order.size() == n ? order : vector<int>{}; // empty = cycle
}
```

## DFS-Based Topological Sort

```cpp
vector<int> topoSortDFS(int n, vector<vector<int>>& adj) {
    vector<int> color(n, 0), order;
    bool hasCycle = false;
    for (int i = 0; i < n; i++)
        if (color[i] == 0) dfs(adj, i, color, order, hasCycle);
    if (hasCycle) return {};
    reverse(order.begin(), order.end());
    return order;
}
void dfs(vector<vector<int>>& adj, int u, vector<int>& color, vector<int>& order, bool& hasCycle) {
    color[u] = 1;
    for (int v : adj[u]) {
        if (color[v] == 1) { hasCycle = true; return; }
        if (color[v] == 0) dfs(adj, v, color, order, hasCycle);
    }
    color[u] = 2;
    order.push_back(u);
}
```

---

## Problem 1: Course Schedule II (LC 210)

```cpp
class Solution {
public:
    vector<int> findOrder(int numCourses, vector<vector<int>>& prerequisites) {
        vector<vector<int>> adj(numCourses);
        vector<int> indegree(numCourses, 0);
        for (auto& p : prerequisites) { adj[p[1]].push_back(p[0]); indegree[p[0]]++; }
        
        queue<int> q;
        for (int i = 0; i < numCourses; i++) if (indegree[i] == 0) q.push(i);
        
        vector<int> order;
        while (!q.empty()) {
            int u = q.front(); q.pop(); order.push_back(u);
            for (int v : adj[u]) if (--indegree[v] == 0) q.push(v);
        }
        return order.size() == numCourses ? order : vector<int>{};
    }
};
```

---

## Problem 2: Alien Dictionary (LC 269)

```cpp
class Solution {
public:
    string alienOrder(vector<string>& words) {
        unordered_map<char, unordered_set<char>> adj;
        unordered_map<char, int> indegree;
        for (auto& w : words) for (char c : w) indegree[c] = 0;
        
        for (int i = 0; i + 1 < words.size(); i++) {
            string& w1 = words[i], &w2 = words[i+1];
            int minLen = min(w1.size(), w2.size());
            if (w1.size() > w2.size() && w1.substr(0, minLen) == w2.substr(0, minLen))
                return "";
            for (int j = 0; j < minLen; j++) {
                if (w1[j] != w2[j]) {
                    if (!adj[w1[j]].count(w2[j])) {
                        adj[w1[j]].insert(w2[j]);
                        indegree[w2[j]]++;
                    }
                    break;
                }
            }
        }
        
        queue<char> q;
        for (auto& [c, deg] : indegree) if (deg == 0) q.push(c);
        string result;
        while (!q.empty()) {
            char c = q.front(); q.pop(); result += c;
            for (char next : adj[c]) if (--indegree[next] == 0) q.push(next);
        }
        return result.size() == indegree.size() ? result : "";
    }
};
```

---

## Problem 3: Longest Increasing Path in a Matrix (LC 329)

**Pattern**: DFS with memoization (equivalent to topological sort on DAG).

```cpp
class Solution {
public:
    int longestIncreasingPath(vector<vector<int>>& matrix) {
        int m = matrix.size(), n = matrix[0].size();
        vector<vector<int>> memo(m, vector<int>(n, 0));
        int result = 0;
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                result = max(result, dfs(matrix, memo, i, j));
        return result;
    }
    
    int dfs(vector<vector<int>>& mat, vector<vector<int>>& memo, int r, int c) {
        if (memo[r][c]) return memo[r][c];
        int dirs[] = {0,1,0,-1,0};
        int best = 1;
        for (int d = 0; d < 4; d++) {
            int nr = r+dirs[d], nc = c+dirs[d+1];
            if (nr>=0 && nr<mat.size() && nc>=0 && nc<mat[0].size() && mat[nr][nc] > mat[r][c])
                best = max(best, 1 + dfs(mat, memo, nr, nc));
        }
        return memo[r][c] = best;
    }
};
```

---

## Problem 4: Parallel Courses (LC 1136)

**Pattern**: Topological sort in levels (BFS). Answer = number of levels.

```cpp
class Solution {
public:
    int minimumSemesters(int n, vector<vector<int>>& relations) {
        vector<vector<int>> adj(n + 1);
        vector<int> indegree(n + 1, 0);
        for (auto& r : relations) { adj[r[0]].push_back(r[1]); indegree[r[1]]++; }
        
        queue<int> q;
        for (int i = 1; i <= n; i++) if (indegree[i] == 0) q.push(i);
        
        int semesters = 0, taken = 0;
        while (!q.empty()) {
            semesters++;
            int sz = q.size();
            while (sz--) {
                int u = q.front(); q.pop(); taken++;
                for (int v : adj[u]) if (--indegree[v] == 0) q.push(v);
            }
        }
        return taken == n ? semesters : -1;
    }
};
```
