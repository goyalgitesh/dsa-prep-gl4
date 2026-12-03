# Graphs - DFS Problems

## Problem 1: Clone Graph (LC 133)

```cpp
class Solution {
public:
    unordered_map<Node*, Node*> cloned;
    Node* cloneGraph(Node* node) {
        if (!node) return nullptr;
        if (cloned.count(node)) return cloned[node];
        Node* copy = new Node(node->val);
        cloned[node] = copy;
        for (auto* neighbor : node->neighbors)
            copy->neighbors.push_back(cloneGraph(neighbor));
        return copy;
    }
};
```

---

## Problem 2: Course Schedule (LC 207)

**Pattern**: Cycle detection in directed graph using DFS coloring (white/gray/black).

```cpp
class Solution {
public:
    bool canFinish(int numCourses, vector<vector<int>>& prerequisites) {
        vector<vector<int>> adj(numCourses);
        for (auto& p : prerequisites) adj[p[1]].push_back(p[0]);
        
        vector<int> color(numCourses, 0); // 0=white, 1=gray, 2=black
        for (int i = 0; i < numCourses; i++)
            if (color[i] == 0 && hasCycle(adj, i, color)) return false;
        return true;
    }
    
    bool hasCycle(vector<vector<int>>& adj, int u, vector<int>& color) {
        color[u] = 1;
        for (int v : adj[u]) {
            if (color[v] == 1) return true;
            if (color[v] == 0 && hasCycle(adj, v, color)) return true;
        }
        color[u] = 2;
        return false;
    }
};
```

---

## Problem 3: Pacific Atlantic Water Flow (LC 417)

**Pattern**: DFS from ocean borders inward (reverse flow direction).

```cpp
class Solution {
public:
    vector<vector<int>> pacificAtlantic(vector<vector<int>>& heights) {
        int m = heights.size(), n = heights[0].size();
        vector<vector<bool>> pacific(m, vector<bool>(n)), atlantic(m, vector<bool>(n));
        
        for (int i = 0; i < m; i++) { dfs(heights, pacific, i, 0); dfs(heights, atlantic, i, n-1); }
        for (int j = 0; j < n; j++) { dfs(heights, pacific, 0, j); dfs(heights, atlantic, m-1, j); }
        
        vector<vector<int>> result;
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                if (pacific[i][j] && atlantic[i][j]) result.push_back({i, j});
        return result;
    }
    
    void dfs(vector<vector<int>>& h, vector<vector<bool>>& visited, int r, int c) {
        visited[r][c] = true;
        int dirs[] = {0,1,0,-1,0};
        for (int d = 0; d < 4; d++) {
            int nr = r+dirs[d], nc = c+dirs[d+1];
            if (nr>=0 && nr<h.size() && nc>=0 && nc<h[0].size() 
                && !visited[nr][nc] && h[nr][nc] >= h[r][c])
                dfs(h, visited, nr, nc);
        }
    }
};
```

---

## Problem 4: Surrounded Regions (LC 130)

**Pattern**: DFS from border 'O's to mark safe cells, then flip remaining.

```cpp
class Solution {
public:
    void solve(vector<vector<char>>& board) {
        int m = board.size(), n = board[0].size();
        for (int i = 0; i < m; i++) { mark(board, i, 0); mark(board, i, n-1); }
        for (int j = 0; j < n; j++) { mark(board, 0, j); mark(board, m-1, j); }
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++) {
                if (board[i][j] == 'O') board[i][j] = 'X';
                if (board[i][j] == 'S') board[i][j] = 'O';
            }
    }
    void mark(vector<vector<char>>& b, int r, int c) {
        if (r<0||r>=b.size()||c<0||c>=b[0].size()||b[r][c]!='O') return;
        b[r][c] = 'S';
        int dirs[] = {0,1,0,-1,0};
        for (int d = 0; d < 4; d++) mark(b, r+dirs[d], c+dirs[d+1]);
    }
};
```

---

## Problem 5: Number of Provinces (LC 547)

**Pattern**: Count connected components using DFS on adjacency matrix.

```cpp
class Solution {
public:
    int findCircleNum(vector<vector<int>>& isConnected) {
        int n = isConnected.size(), count = 0;
        vector<bool> visited(n, false);
        for (int i = 0; i < n; i++)
            if (!visited[i]) { dfs(isConnected, visited, i); count++; }
        return count;
    }
    void dfs(vector<vector<int>>& adj, vector<bool>& visited, int u) {
        visited[u] = true;
        for (int v = 0; v < adj.size(); v++)
            if (adj[u][v] && !visited[v]) dfs(adj, visited, v);
    }
};
```

---

## Problem 6: Accounts Merge (LC 721)

**Pattern**: Build graph where emails in same account are connected. DFS/BFS to find components.

```cpp
class Solution {
public:
    vector<vector<string>> accountsMerge(vector<vector<string>>& accounts) {
        unordered_map<string, vector<string>> graph;
        unordered_map<string, string> emailToName;
        
        for (auto& acc : accounts) {
            for (int i = 1; i < acc.size(); i++) {
                graph[acc[1]].push_back(acc[i]);
                graph[acc[i]].push_back(acc[1]);
                emailToName[acc[i]] = acc[0];
            }
        }
        
        unordered_set<string> visited;
        vector<vector<string>> result;
        for (auto& [email, _] : emailToName) {
            if (visited.count(email)) continue;
            vector<string> component;
            stack<string> st;
            st.push(email);
            while (!st.empty()) {
                string e = st.top(); st.pop();
                if (visited.count(e)) continue;
                visited.insert(e);
                component.push_back(e);
                for (auto& neighbor : graph[e])
                    if (!visited.count(neighbor)) st.push(neighbor);
            }
            sort(component.begin(), component.end());
            component.insert(component.begin(), emailToName[email]);
            result.push_back(component);
        }
        return result;
    }
};
```

---

## Problem 7: Critical Connections in a Network (LC 1192) - Tarjan's Algorithm

**Pattern**: Find bridges using DFS discovery time and low values.

```cpp
class Solution {
public:
    int timer = 0;
    vector<vector<int>> result;
    
    vector<vector<int>> criticalConnections(int n, vector<vector<int>>& connections) {
        vector<vector<int>> adj(n);
        for (auto& c : connections) { adj[c[0]].push_back(c[1]); adj[c[1]].push_back(c[0]); }
        
        vector<int> disc(n, -1), low(n);
        dfs(adj, 0, -1, disc, low);
        return result;
    }
    
    void dfs(vector<vector<int>>& adj, int u, int parent, vector<int>& disc, vector<int>& low) {
        disc[u] = low[u] = timer++;
        for (int v : adj[u]) {
            if (v == parent) continue;
            if (disc[v] == -1) {
                dfs(adj, v, u, disc, low);
                low[u] = min(low[u], low[v]);
                if (low[v] > disc[u]) result.push_back({u, v});
            } else {
                low[u] = min(low[u], disc[v]);
            }
        }
    }
};
```

---

## Problem 8: Reconstruct Itinerary (LC 332)

**Pattern**: Euler path using Hierholzer's algorithm (DFS with edge removal).

```cpp
class Solution {
public:
    vector<string> findItinerary(vector<vector<string>>& tickets) {
        unordered_map<string, multiset<string>> graph;
        for (auto& t : tickets) graph[t[0]].insert(t[1]);
        
        vector<string> result;
        dfs(graph, "JFK", result);
        reverse(result.begin(), result.end());
        return result;
    }
    
    void dfs(unordered_map<string, multiset<string>>& graph, string u, vector<string>& result) {
        while (!graph[u].empty()) {
            string next = *graph[u].begin();
            graph[u].erase(graph[u].begin());
            dfs(graph, next, result);
        }
        result.push_back(u);
    }
};
```
