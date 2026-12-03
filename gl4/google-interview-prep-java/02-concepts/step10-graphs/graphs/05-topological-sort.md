# Graphs - Topological Sort

## Kahn's Algorithm (BFS)

```java
static List<Integer> topoSort(int n, List<List<Integer>> adj) {
    int[] indegree = new int[n];
    for (int u = 0; u < n; u++)
        for (int v : adj.get(u)) indegree[v]++;
    
    ArrayDeque<Integer> q = new ArrayDeque<>();
    for (int i = 0; i < n; i++)
        if (indegree[i] == 0) q.add(i);
    
    List<Integer> order = new ArrayList<>();
    while (!q.isEmpty()) {
        int u = q.poll();
        order.add(u);
        for (int v : adj.get(u))
            if (--indegree[v] == 0) q.add(v);
    }
    return order.size() == n ? order : new ArrayList<>(); // empty = cycle
}
```

## DFS-Based Topological Sort

```java
static boolean hasCycle;   // Java has no reference parameters for primitives, so use a field

static List<Integer> topoSortDFS(int n, List<List<Integer>> adj) {
    int[] color = new int[n];
    List<Integer> order = new ArrayList<>();
    hasCycle = false;
    for (int i = 0; i < n; i++)
        if (color[i] == 0) dfs(adj, i, color, order);
    if (hasCycle) return new ArrayList<>();
    Collections.reverse(order);
    return order;
}
static void dfs(List<List<Integer>> adj, int u, int[] color, List<Integer> order) {
    color[u] = 1;
    for (int v : adj.get(u)) {
        if (color[v] == 1) { hasCycle = true; return; }
        if (color[v] == 0) dfs(adj, v, color, order);
    }
    color[u] = 2;
    order.add(u);
}
```

---

## Problem 1: Course Schedule II (LC 210)

```java
class Solution {
    public int[] findOrder(int numCourses, int[][] prerequisites) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < numCourses; i++) adj.add(new ArrayList<>());
        int[] indegree = new int[numCourses];
        for (int[] p : prerequisites) { adj.get(p[1]).add(p[0]); indegree[p[0]]++; }
        
        ArrayDeque<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < numCourses; i++) if (indegree[i] == 0) q.add(i);
        
        List<Integer> order = new ArrayList<>();
        while (!q.isEmpty()) {
            int u = q.poll(); order.add(u);
            for (int v : adj.get(u)) if (--indegree[v] == 0) q.add(v);
        }
        if (order.size() != numCourses) return new int[0];
        return order.stream().mapToInt(Integer::intValue).toArray();
    }
}
```

---

## Problem 2: Alien Dictionary (LC 269)

```java
class Solution {
    public String alienOrder(String[] words) {
        Map<Character, Set<Character>> adj = new HashMap<>();
        Map<Character, Integer> indegree = new HashMap<>();
        for (String w : words) for (char c : w.toCharArray()) indegree.put(c, 0);
        
        for (int i = 0; i + 1 < words.length; i++) {
            String w1 = words[i], w2 = words[i+1];
            int minLen = Math.min(w1.length(), w2.length());
            if (w1.length() > w2.length() && w1.substring(0, minLen).equals(w2.substring(0, minLen)))
                return "";
            for (int j = 0; j < minLen; j++) {
                if (w1.charAt(j) != w2.charAt(j)) {
                    Set<Character> out = adj.computeIfAbsent(w1.charAt(j), k -> new HashSet<>());
                    if (!out.contains(w2.charAt(j))) {
                        out.add(w2.charAt(j));
                        indegree.merge(w2.charAt(j), 1, Integer::sum);
                    }
                    break;
                }
            }
        }
        
        ArrayDeque<Character> q = new ArrayDeque<>();
        for (Map.Entry<Character, Integer> e : indegree.entrySet()) if (e.getValue() == 0) q.add(e.getKey());
        StringBuilder result = new StringBuilder();
        while (!q.isEmpty()) {
            char c = q.poll(); result.append(c);
            for (char next : adj.getOrDefault(c, Set.of()))
                if (indegree.merge(next, -1, Integer::sum) == 0) q.add(next);
        }
        return result.length() == indegree.size() ? result.toString() : "";
    }
}
```

---

## Problem 3: Longest Increasing Path in a Matrix (LC 329)

**Pattern**: DFS with memoization (equivalent to topological sort on DAG).

```java
class Solution {
    public int longestIncreasingPath(int[][] matrix) {
        int m = matrix.length, n = matrix[0].length;
        int[][] memo = new int[m][n];
        int result = 0;
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                result = Math.max(result, dfs(matrix, memo, i, j));
        return result;
    }
    
    int dfs(int[][] mat, int[][] memo, int r, int c) {
        if (memo[r][c] != 0) return memo[r][c];
        int[] dirs = {0,1,0,-1,0};
        int best = 1;
        for (int d = 0; d < 4; d++) {
            int nr = r+dirs[d], nc = c+dirs[d+1];
            if (nr>=0 && nr<mat.length && nc>=0 && nc<mat[0].length && mat[nr][nc] > mat[r][c])
                best = Math.max(best, 1 + dfs(mat, memo, nr, nc));
        }
        return memo[r][c] = best;
    }
}
```

---

## Problem 4: Parallel Courses (LC 1136)

**Pattern**: Topological sort in levels (BFS). Answer = number of levels.

```java
class Solution {
    public int minimumSemesters(int n, int[][] relations) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i <= n; i++) adj.add(new ArrayList<>());
        int[] indegree = new int[n + 1];
        for (int[] r : relations) { adj.get(r[0]).add(r[1]); indegree[r[1]]++; }
        
        ArrayDeque<Integer> q = new ArrayDeque<>();
        for (int i = 1; i <= n; i++) if (indegree[i] == 0) q.add(i);
        
        int semesters = 0, taken = 0;
        while (!q.isEmpty()) {
            semesters++;
            int sz = q.size();
            while (sz-- > 0) {
                int u = q.poll(); taken++;
                for (int v : adj.get(u)) if (--indegree[v] == 0) q.add(v);
            }
        }
        return taken == n ? semesters : -1;
    }
}
```
