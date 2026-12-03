# Graphs - Shortest Path Algorithms

## Dijkstra's Algorithm

**Use when**: Weighted graph with non-negative edges. Single-source shortest path.

```java
static int[] dijkstra(List<List<int[]>> adj, int src) {
    int n = adj.size();
    int[] dist = new int[n];
    Arrays.fill(dist, Integer.MAX_VALUE);
    PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
    dist[src] = 0;
    pq.add(new int[]{0, src});
    
    while (!pq.isEmpty()) {
        int[] top = pq.poll();
        int d = top[0], u = top[1];
        if (d > dist[u]) continue; // stale entry
        for (int[] e : adj.get(u)) {
            int v = e[0], w = e[1];
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                pq.add(new int[]{dist[v], v});
            }
        }
    }
    return dist;
}
```
**Time**: O((V+E) log V)

---

## Problem: Network Delay Time (LC 743)

```java
class Solution {
    public int networkDelayTime(int[][] times, int n, int k) {
        List<List<int[]>> adj = new ArrayList<>();
        for (int i = 0; i <= n; i++) adj.add(new ArrayList<>());
        for (int[] t : times) adj.get(t[0]).add(new int[]{t[1], t[2]});
        
        int[] dist = new int[n + 1];
        Arrays.fill(dist, Integer.MAX_VALUE);
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
        dist[k] = 0; pq.add(new int[]{0, k});
        
        while (!pq.isEmpty()) {
            int[] top = pq.poll();
            int d = top[0], u = top[1];
            if (d > dist[u]) continue;
            for (int[] e : adj.get(u)) {
                int v = e[0], w = e[1];
                if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; pq.add(new int[]{dist[v], v}); }
            }
        }
        int ans = 0;
        for (int i = 1; i <= n; i++) ans = Math.max(ans, dist[i]);
        return ans == Integer.MAX_VALUE ? -1 : ans;
    }
}
```

---

## Bellman-Ford Algorithm

**Use when**: Graph may have negative edges. Detects negative cycles.

```java
static int[] bellmanFord(int n, List<int[]> edges, int src) {   // each edge {u, v, w}
    int[] dist = new int[n];
    Arrays.fill(dist, Integer.MAX_VALUE);
    dist[src] = 0;
    for (int i = 0; i < n - 1; i++)
        for (int[] e : edges) {
            int u = e[0], v = e[1], w = e[2];
            if (dist[u] != Integer.MAX_VALUE && dist[u] + w < dist[v])
                dist[v] = dist[u] + w;
        }
    return dist;
}
```
**Time**: O(V × E)

---

## Problem: Cheapest Flights Within K Stops (LC 787)

**Pattern**: Modified Bellman-Ford (run exactly k+1 iterations).

```java
class Solution {
    public int findCheapestPrice(int n, int[][] flights, int src, int dst, int k) {
        int[] dist = new int[n];
        Arrays.fill(dist, Integer.MAX_VALUE);
        dist[src] = 0;
        for (int i = 0; i <= k; i++) {
            int[] temp = dist.clone();
            for (int[] f : flights)
                if (dist[f[0]] != Integer.MAX_VALUE)
                    temp[f[1]] = Math.min(temp[f[1]], dist[f[0]] + f[2]);
            dist = temp;
        }
        return dist[dst] == Integer.MAX_VALUE ? -1 : dist[dst];
    }
}
```

---

## 0-1 BFS

**Use when**: Edge weights are only 0 or 1. Uses deque instead of priority queue.

```java
static int[] bfs01(List<List<int[]>> adj, int src) {
    int n = adj.size();
    int[] dist = new int[n];
    Arrays.fill(dist, Integer.MAX_VALUE);
    ArrayDeque<Integer> dq = new ArrayDeque<>();
    dist[src] = 0; dq.addFirst(src);
    
    while (!dq.isEmpty()) {
        int u = dq.pollFirst();
        for (int[] e : adj.get(u)) {
            int v = e[0], w = e[1];
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                if (w == 0) dq.addFirst(v);
                else dq.addLast(v);
            }
        }
    }
    return dist;
}
```
**Time**: O(V + E)

---

## Problem: Path With Minimum Effort (LC 1631)

**Pattern**: Dijkstra where edge weight = absolute height difference, path cost = max edge.

```java
class Solution {
    public int minimumEffortPath(int[][] heights) {
        int m = heights.length, n = heights[0].length;
        int[][] effort = new int[m][n];
        for (int[] row : effort) Arrays.fill(row, Integer.MAX_VALUE);
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
        effort[0][0] = 0; pq.add(new int[]{0, 0, 0});
        int[] dirs = {0,1,0,-1,0};
        
        while (!pq.isEmpty()) {
            int[] top = pq.poll();
            int e = top[0], r = top[1], c = top[2];
            if (r == m-1 && c == n-1) return e;
            if (e > effort[r][c]) continue;
            for (int d = 0; d < 4; d++) {
                int nr = r+dirs[d], nc = c+dirs[d+1];
                if (nr<0||nr>=m||nc<0||nc>=n) continue;
                int newEffort = Math.max(e, Math.abs(heights[nr][nc] - heights[r][c]));
                if (newEffort < effort[nr][nc]) {
                    effort[nr][nc] = newEffort;
                    pq.add(new int[]{newEffort, nr, nc});
                }
            }
        }
        return 0;
    }
}
```

---

## Problem: Swim in Rising Water (LC 778)

```java
class Solution {
    public int swimInWater(int[][] grid) {
        int n = grid.length;
        int[][] cost = new int[n][n];
        for (int[] row : cost) Arrays.fill(row, Integer.MAX_VALUE);
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
        cost[0][0] = grid[0][0]; pq.add(new int[]{grid[0][0], 0, 0});
        int[] dirs = {0,1,0,-1,0};
        while (!pq.isEmpty()) {
            int[] top = pq.poll();
            int t = top[0], r = top[1], c = top[2];
            if (r==n-1 && c==n-1) return t;
            if (t > cost[r][c]) continue;
            for (int d = 0; d < 4; d++) {
                int nr=r+dirs[d], nc=c+dirs[d+1];
                if (nr<0||nr>=n||nc<0||nc>=n) continue;
                int newCost = Math.max(t, grid[nr][nc]);
                if (newCost < cost[nr][nc]) { cost[nr][nc] = newCost; pq.add(new int[]{newCost, nr, nc}); }
            }
        }
        return -1;
    }
}
```
