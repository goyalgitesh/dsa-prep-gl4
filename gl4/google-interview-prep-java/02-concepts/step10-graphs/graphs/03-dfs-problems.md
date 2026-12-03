# Graphs - DFS Problems

## Problem 1: Clone Graph (LC 133)

```java
class Solution {
    Map<Node, Node> cloned = new HashMap<>();
    public Node cloneGraph(Node node) {
        if (node == null) return null;
        if (cloned.containsKey(node)) return cloned.get(node);
        Node copy = new Node(node.val);
        cloned.put(node, copy);
        for (Node neighbor : node.neighbors)
            copy.neighbors.add(cloneGraph(neighbor));
        return copy;
    }
}
```

---

## Problem 2: Course Schedule (LC 207)

**Pattern**: Cycle detection in directed graph using DFS coloring (white/gray/black).

```java
class Solution {
    public boolean canFinish(int numCourses, int[][] prerequisites) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < numCourses; i++) adj.add(new ArrayList<>());
        for (int[] p : prerequisites) adj.get(p[1]).add(p[0]);
        
        int[] color = new int[numCourses]; // 0=white, 1=gray, 2=black
        for (int i = 0; i < numCourses; i++)
            if (color[i] == 0 && hasCycle(adj, i, color)) return false;
        return true;
    }
    
    boolean hasCycle(List<List<Integer>> adj, int u, int[] color) {
        color[u] = 1;
        for (int v : adj.get(u)) {
            if (color[v] == 1) return true;
            if (color[v] == 0 && hasCycle(adj, v, color)) return true;
        }
        color[u] = 2;
        return false;
    }
}
```

---

## Problem 3: Pacific Atlantic Water Flow (LC 417)

**Pattern**: DFS from ocean borders inward (reverse flow direction).

```java
class Solution {
    public List<List<Integer>> pacificAtlantic(int[][] heights) {
        int m = heights.length, n = heights[0].length;
        boolean[][] pacific = new boolean[m][n], atlantic = new boolean[m][n];
        
        for (int i = 0; i < m; i++) { dfs(heights, pacific, i, 0); dfs(heights, atlantic, i, n-1); }
        for (int j = 0; j < n; j++) { dfs(heights, pacific, 0, j); dfs(heights, atlantic, m-1, j); }
        
        List<List<Integer>> result = new ArrayList<>();
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                if (pacific[i][j] && atlantic[i][j]) result.add(List.of(i, j));
        return result;
    }
    
    void dfs(int[][] h, boolean[][] visited, int r, int c) {
        visited[r][c] = true;
        int[] dirs = {0,1,0,-1,0};
        for (int d = 0; d < 4; d++) {
            int nr = r+dirs[d], nc = c+dirs[d+1];
            if (nr>=0 && nr<h.length && nc>=0 && nc<h[0].length 
                && !visited[nr][nc] && h[nr][nc] >= h[r][c])
                dfs(h, visited, nr, nc);
        }
    }
}
```

---

## Problem 4: Surrounded Regions (LC 130)

**Pattern**: DFS from border 'O's to mark safe cells, then flip remaining.

```java
class Solution {
    public void solve(char[][] board) {
        int m = board.length, n = board[0].length;
        for (int i = 0; i < m; i++) { mark(board, i, 0); mark(board, i, n-1); }
        for (int j = 0; j < n; j++) { mark(board, 0, j); mark(board, m-1, j); }
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++) {
                if (board[i][j] == 'O') board[i][j] = 'X';
                if (board[i][j] == 'S') board[i][j] = 'O';
            }
    }
    void mark(char[][] b, int r, int c) {
        if (r<0||r>=b.length||c<0||c>=b[0].length||b[r][c]!='O') return;
        b[r][c] = 'S';
        int[] dirs = {0,1,0,-1,0};
        for (int d = 0; d < 4; d++) mark(b, r+dirs[d], c+dirs[d+1]);
    }
}
```

---

## Problem 5: Number of Provinces (LC 547)

**Pattern**: Count connected components using DFS on adjacency matrix.

```java
class Solution {
    public int findCircleNum(int[][] isConnected) {
        int n = isConnected.length, count = 0;
        boolean[] visited = new boolean[n];
        for (int i = 0; i < n; i++)
            if (!visited[i]) { dfs(isConnected, visited, i); count++; }
        return count;
    }
    void dfs(int[][] adj, boolean[] visited, int u) {
        visited[u] = true;
        for (int v = 0; v < adj.length; v++)
            if (adj[u][v] == 1 && !visited[v]) dfs(adj, visited, v);
    }
}
```

---

## Problem 6: Accounts Merge (LC 721)

**Pattern**: Build graph where emails in same account are connected. DFS/BFS to find components.

```java
class Solution {
    public List<List<String>> accountsMerge(List<List<String>> accounts) {
        Map<String, List<String>> graph = new HashMap<>();
        Map<String, String> emailToName = new HashMap<>();
        
        for (List<String> acc : accounts) {
            for (int i = 1; i < acc.size(); i++) {
                graph.computeIfAbsent(acc.get(1), k -> new ArrayList<>()).add(acc.get(i));
                graph.computeIfAbsent(acc.get(i), k -> new ArrayList<>()).add(acc.get(1));
                emailToName.put(acc.get(i), acc.get(0));
            }
        }
        
        Set<String> visited = new HashSet<>();
        List<List<String>> result = new ArrayList<>();
        for (String email : emailToName.keySet()) {
            if (visited.contains(email)) continue;
            List<String> component = new ArrayList<>();
            ArrayDeque<String> st = new ArrayDeque<>();
            st.push(email);
            while (!st.isEmpty()) {
                String e = st.pop();
                if (visited.contains(e)) continue;
                visited.add(e);
                component.add(e);
                for (String neighbor : graph.get(e))
                    if (!visited.contains(neighbor)) st.push(neighbor);
            }
            Collections.sort(component);
            component.add(0, emailToName.get(email));
            result.add(component);
        }
        return result;
    }
}
```

---

## Problem 7: Critical Connections in a Network (LC 1192) - Tarjan's Algorithm

**Pattern**: Find bridges using DFS discovery time and low values.

```java
class Solution {
    int timer = 0;
    List<List<Integer>> result = new ArrayList<>();
    
    public List<List<Integer>> criticalConnections(int n, List<List<Integer>> connections) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (List<Integer> c : connections) { adj.get(c.get(0)).add(c.get(1)); adj.get(c.get(1)).add(c.get(0)); }
        
        int[] disc = new int[n], low = new int[n];
        Arrays.fill(disc, -1);
        dfs(adj, 0, -1, disc, low);
        return result;
    }
    
    void dfs(List<List<Integer>> adj, int u, int parent, int[] disc, int[] low) {
        disc[u] = low[u] = timer++;
        for (int v : adj.get(u)) {
            if (v == parent) continue;
            if (disc[v] == -1) {
                dfs(adj, v, u, disc, low);
                low[u] = Math.min(low[u], low[v]);
                if (low[v] > disc[u]) result.add(List.of(u, v));
            } else {
                low[u] = Math.min(low[u], disc[v]);
            }
        }
    }
}
```

---

## Problem 8: Reconstruct Itinerary (LC 332)

**Pattern**: Euler path using Hierholzer's algorithm (DFS with edge removal).

```java
class Solution {
    public List<String> findItinerary(List<List<String>> tickets) {
        // PriorityQueue<String> per airport replaces multiset: smallest lexical destination first
        Map<String, PriorityQueue<String>> graph = new HashMap<>();
        for (List<String> t : tickets)
            graph.computeIfAbsent(t.get(0), k -> new PriorityQueue<>()).add(t.get(1));
        
        LinkedList<String> result = new LinkedList<>();
        dfs(graph, "JFK", result);
        return result;
    }
    
    void dfs(Map<String, PriorityQueue<String>> graph, String u, LinkedList<String> result) {
        PriorityQueue<String> out = graph.get(u);
        while (out != null && !out.isEmpty()) {
            String next = out.poll();
            dfs(graph, next, result);
        }
        result.addFirst(u);   // prepending replaces the final reverse()
    }
}
```
