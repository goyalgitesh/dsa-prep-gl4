# Graphs - Union-Find (Disjoint Set Union)

## Template: Union-Find with Path Compression + Union by Rank

```java
class UnionFind {
    private int[] parent, rank;
    public int components;
    UnionFind(int n) {
        parent = new int[n];
        rank = new int[n];
        components = n;
        for (int i = 0; i < n; i++) parent[i] = i;
    }
    int find(int x) {
        if (parent[x] != x) parent[x] = find(parent[x]); // path compression
        return parent[x];
    }
    boolean unite(int x, int y) {
        int px = find(x), py = find(y);
        if (px == py) return false;
        if (rank[px] < rank[py]) { int t = px; px = py; py = t; }
        parent[py] = px;
        if (rank[px] == rank[py]) rank[px]++;
        components--;
        return true;
    }
    boolean connected(int x, int y) { return find(x) == find(y); }
}
```

**Time**: O(α(n)) per operation ≈ O(1) amortized.

---

## Problem 1: Redundant Connection (LC 684)

**Problem**: Find the edge that creates a cycle in an undirected graph.

```java
class Solution {
    public int[] findRedundantConnection(int[][] edges) {
        int n = edges.length;
        UnionFind uf = new UnionFind(n + 1);
        for (int[] e : edges)
            if (!uf.unite(e[0], e[1])) return e;
        return new int[0];
    }
}
```

---

## Problem 2: Number of Connected Components (LC 323)

```java
class Solution {
    public int countComponents(int n, int[][] edges) {
        UnionFind uf = new UnionFind(n);
        for (int[] e : edges) uf.unite(e[0], e[1]);
        return uf.components;
    }
}
```

---

## Problem 3: Accounts Merge (LC 721) - Union-Find Approach

```java
class Solution {
    public List<List<String>> accountsMerge(List<List<String>> accounts) {
        Map<String, Integer> emailToId = new HashMap<>();
        Map<String, String> emailToName = new HashMap<>();
        int id = 0;
        
        for (List<String> acc : accounts)
            for (int i = 1; i < acc.size(); i++) {
                if (!emailToId.containsKey(acc.get(i))) emailToId.put(acc.get(i), id++);
                emailToName.put(acc.get(i), acc.get(0));
            }
        
        UnionFind uf = new UnionFind(id);
        for (List<String> acc : accounts)
            for (int i = 2; i < acc.size(); i++)
                uf.unite(emailToId.get(acc.get(1)), emailToId.get(acc.get(i)));
        
        Map<Integer, List<String>> groups = new HashMap<>();
        for (Map.Entry<String, Integer> entry : emailToId.entrySet())
            groups.computeIfAbsent(uf.find(entry.getValue()), k -> new ArrayList<>()).add(entry.getKey());
        
        List<List<String>> result = new ArrayList<>();
        for (List<String> emails : groups.values()) {
            Collections.sort(emails);
            emails.add(0, emailToName.get(emails.get(0)));
            result.add(emails);
        }
        return result;
    }
}
```

---

## Problem 4: Smallest String With Swaps (LC 1202)

**Pattern**: Characters in same connected component can be freely rearranged.

```java
class Solution {
    public String smallestStringWithSwaps(String s, List<List<Integer>> pairs) {
        int n = s.length();
        UnionFind uf = new UnionFind(n);
        for (List<Integer> p : pairs) uf.unite(p.get(0), p.get(1));
        
        Map<Integer, List<Integer>> groups = new HashMap<>();
        for (int i = 0; i < n; i++)
            groups.computeIfAbsent(uf.find(i), k -> new ArrayList<>()).add(i);
        
        char[] result = s.toCharArray();
        for (List<Integer> indices : groups.values()) {
            char[] chars = new char[indices.size()];
            for (int k = 0; k < chars.length; k++) chars[k] = s.charAt(indices.get(k));
            Arrays.sort(chars);
            Collections.sort(indices);
            for (int i = 0; i < indices.size(); i++)
                result[indices.get(i)] = chars[i];
        }
        return new String(result);
    }
}
```

---

## Problem 5: Making A Large Island (LC 827)

**Pattern**: Union-Find to precompute island sizes, then try flipping each 0.

```java
class Solution {
    public int largestIsland(int[][] grid) {
        int n = grid.length;
        UnionFind uf = new UnionFind(n * n);
        int[] dirs = {0,1,0,-1,0};
        
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                if (grid[i][j] == 1)
                    for (int d = 0; d < 4; d++) {
                        int ni = i+dirs[d], nj = j+dirs[d+1];
                        if (ni>=0 && ni<n && nj>=0 && nj<n && grid[ni][nj]==1)
                            uf.unite(i*n+j, ni*n+nj);
                    }
        
        // Compute sizes
        Map<Integer, Integer> size = new HashMap<>();
        for (int i = 0; i < n*n; i++)
            if (grid[i/n][i%n] == 1) size.merge(uf.find(i), 1, Integer::sum);
        
        int result = 0;
        for (int s : size.values()) result = Math.max(result, s);
        
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                if (grid[i][j] == 0) {
                    Set<Integer> neighbors = new HashSet<>();
                    for (int d = 0; d < 4; d++) {
                        int ni = i+dirs[d], nj = j+dirs[d+1];
                        if (ni>=0 && ni<n && nj>=0 && nj<n && grid[ni][nj]==1)
                            neighbors.add(uf.find(ni*n+nj));
                    }
                    int total = 1;
                    for (int root : neighbors) total += size.get(root);
                    result = Math.max(result, total);
                }
        return result == 0 ? 1 : result;
    }
}
```
