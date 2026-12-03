# Graphs - Union-Find (Disjoint Set Union)

## Template: Union-Find with Path Compression + Union by Rank

```cpp
class UnionFind {
    vector<int> parent, rank_;
public:
    int components;
    UnionFind(int n) : parent(n), rank_(n, 0), components(n) {
        iota(parent.begin(), parent.end(), 0);
    }
    int find(int x) {
        if (parent[x] != x) parent[x] = find(parent[x]); // path compression
        return parent[x];
    }
    bool unite(int x, int y) {
        int px = find(x), py = find(y);
        if (px == py) return false;
        if (rank_[px] < rank_[py]) swap(px, py);
        parent[py] = px;
        if (rank_[px] == rank_[py]) rank_[px]++;
        components--;
        return true;
    }
    bool connected(int x, int y) { return find(x) == find(y); }
};
```

**Time**: O(α(n)) per operation ≈ O(1) amortized.

---

## Problem 1: Redundant Connection (LC 684)

**Problem**: Find the edge that creates a cycle in an undirected graph.

```cpp
class Solution {
public:
    vector<int> findRedundantConnection(vector<vector<int>>& edges) {
        int n = edges.size();
        UnionFind uf(n + 1);
        for (auto& e : edges)
            if (!uf.unite(e[0], e[1])) return e;
        return {};
    }
};
```

---

## Problem 2: Number of Connected Components (LC 323)

```cpp
class Solution {
public:
    int countComponents(int n, vector<vector<int>>& edges) {
        UnionFind uf(n);
        for (auto& e : edges) uf.unite(e[0], e[1]);
        return uf.components;
    }
};
```

---

## Problem 3: Accounts Merge (LC 721) - Union-Find Approach

```cpp
class Solution {
public:
    vector<vector<string>> accountsMerge(vector<vector<string>>& accounts) {
        unordered_map<string, int> emailToId;
        unordered_map<string, string> emailToName;
        int id = 0;
        
        for (auto& acc : accounts)
            for (int i = 1; i < acc.size(); i++) {
                if (!emailToId.count(acc[i])) emailToId[acc[i]] = id++;
                emailToName[acc[i]] = acc[0];
            }
        
        UnionFind uf(id);
        for (auto& acc : accounts)
            for (int i = 2; i < acc.size(); i++)
                uf.unite(emailToId[acc[1]], emailToId[acc[i]]);
        
        unordered_map<int, vector<string>> groups;
        for (auto& [email, eid] : emailToId)
            groups[uf.find(eid)].push_back(email);
        
        vector<vector<string>> result;
        for (auto& [_, emails] : groups) {
            sort(emails.begin(), emails.end());
            emails.insert(emails.begin(), emailToName[emails[0]]);
            result.push_back(emails);
        }
        return result;
    }
};
```

---

## Problem 4: Smallest String With Swaps (LC 1202)

**Pattern**: Characters in same connected component can be freely rearranged.

```cpp
class Solution {
public:
    string smallestStringWithSwaps(string s, vector<vector<int>>& pairs) {
        int n = s.size();
        UnionFind uf(n);
        for (auto& p : pairs) uf.unite(p[0], p[1]);
        
        unordered_map<int, vector<int>> groups;
        for (int i = 0; i < n; i++) groups[uf.find(i)].push_back(i);
        
        string result = s;
        for (auto& [_, indices] : groups) {
            string chars;
            for (int i : indices) chars += s[i];
            sort(chars.begin(), chars.end());
            sort(indices.begin(), indices.end());
            for (int i = 0; i < indices.size(); i++)
                result[indices[i]] = chars[i];
        }
        return result;
    }
};
```

---

## Problem 5: Making A Large Island (LC 827)

**Pattern**: Union-Find to precompute island sizes, then try flipping each 0.

```cpp
class Solution {
public:
    int largestIsland(vector<vector<int>>& grid) {
        int n = grid.size();
        UnionFind uf(n * n);
        int dirs[] = {0,1,0,-1,0};
        
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                if (grid[i][j] == 1)
                    for (int d = 0; d < 4; d++) {
                        int ni = i+dirs[d], nj = j+dirs[d+1];
                        if (ni>=0 && ni<n && nj>=0 && nj<n && grid[ni][nj]==1)
                            uf.unite(i*n+j, ni*n+nj);
                    }
        
        // Compute sizes
        unordered_map<int, int> size;
        for (int i = 0; i < n*n; i++)
            if (grid[i/n][i%n] == 1) size[uf.find(i)]++;
        
        int result = 0;
        for (auto& [_, s] : size) result = max(result, s);
        
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                if (grid[i][j] == 0) {
                    unordered_set<int> neighbors;
                    for (int d = 0; d < 4; d++) {
                        int ni = i+dirs[d], nj = j+dirs[d+1];
                        if (ni>=0 && ni<n && nj>=0 && nj<n && grid[ni][nj]==1)
                            neighbors.insert(uf.find(ni*n+nj));
                    }
                    int total = 1;
                    for (int root : neighbors) total += size[root];
                    result = max(result, total);
                }
        return result == 0 ? 1 : result;
    }
};
```
