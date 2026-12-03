# Google Interview Quick Review (15-Minute Scan)

---

## 1. Pattern Recognition Signals

| Signal in Problem | Pattern | Template |
|--------------------|---------|----------|
| "Maximum number of overlapping intervals" | Sweep line | Sort events, track active count |
| "Shortest path, unweighted" | BFS | Standard BFS with visited set |
| "Shortest path, weighted, non-negative" | Dijkstra | Min-heap, skip stale entries |
| "Path minimizing the maximum edge" | Minimax Dijkstra | cost = max(cost_so_far, edge_weight) |
| "Connected components / union queries" | Union-Find | Path compression + union by rank |
| "Subarray sum equals k" | Prefix sum + hashmap | Map prefix_sum -> count |
| "Smallest window containing X" | Sliding window | Expand right, shrink left |
| "Assign rooms / resources over time" | Two heaps | Available (min-heap by room), Busy (min-heap by end time) |
| "Decode nested encoded string" | Stack | Push context on `[`, pop on `]` |
| "Simulate in-place with neighbor state" | Bit encoding | Encode next state in unused bits |
| "People arriving at turnstile" | Two-queue simulation | Separate enter/exit queues, track direction priority |
| "Rotten oranges / nearest 0" | Multi-source BFS | Push all sources at distance 0 |
| "Circular time / wrap-around" | Split interval | Break into two non-wrapping intervals |

---

## 2. The 10 Most-Asked Google Templates

### 2a. Sweep Line -- Meeting Rooms (Max Overlap)
```java
List<int[]> events = new ArrayList<>();
for (int[] iv : intervals) {
    events.add(new int[]{iv[0], +1});
    events.add(new int[]{iv[1], -1});
}
// sort by time, then delta (-1 before +1), like pair<int,int> ordering
events.sort((a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
int active = 0, maxActive = 0;
for (int[] ev : events) {
    active += ev[1];
    maxActive = Math.max(maxActive, active);
}
```

### 2b. Multi-Source BFS
```java
Deque<int[]> q = new ArrayDeque<>();
for (int[] src : sources) {
    dist[src[0]][src[1]] = 0;
    q.offer(new int[]{src[0], src[1]});
}
int[][] dirs = {{0,1},{0,-1},{1,0},{-1,0}};
while (!q.isEmpty()) {
    int[] cur = q.poll();
    int r = cur[0], c = cur[1];
    for (int[] d : dirs) {
        int nr = r + d[0], nc = c + d[1];
        if (nr >= 0 && nr < R && nc >= 0 && nc < C && dist[nr][nc] == INF) {
            dist[nr][nc] = dist[r][c] + 1;
            q.offer(new int[]{nr, nc});
        }
    }
}
```

### 2c. Dijkstra with Minimax Cost
```java
int[] dist = new int[n];
Arrays.fill(dist, Integer.MAX_VALUE);
dist[src] = 0;
PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
pq.offer(new int[]{0, src});
while (!pq.isEmpty()) {
    int[] top = pq.poll();
    int cost = top[0], u = top[1];
    if (cost > dist[u]) continue;            // skip stale
    for (int[] edge : graph.get(u)) {        // edge = {v, w}
        int v = edge[0], w = edge[1];
        int newCost = Math.max(cost, w);     // minimax: max edge on path
        if (newCost < dist[v]) {
            dist[v] = newCost;
            pq.offer(new int[]{newCost, v});
        }
    }
}
```

### 2d. Union-Find
```java
int[] parent = new int[n];
int[] rank = new int[n];
for (int i = 0; i < n; i++) parent[i] = i;

int find(int x) {
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}
boolean unite(int a, int b) {
    a = find(a); b = find(b);
    if (a == b) return false;
    if (rank[a] < rank[b]) { int t = a; a = b; b = t; }
    parent[b] = a;
    if (rank[a] == rank[b]) rank[a]++;
    return true;
}
// NOTE: Union-Find cannot efficiently handle UNFRIEND/disconnect.
// If needed, process in reverse or use a different structure.
```

### 2e. Prefix Sum + HashMap (Subarray Sum = k)
```java
int count = 0, prefix = 0;
Map<Integer, Integer> seen = new HashMap<>();
seen.put(0, 1);
for (int num : nums) {
    prefix += num;
    count += seen.getOrDefault(prefix - k, 0);
    seen.merge(prefix, 1, Integer::sum);
}
```

### 2f. Sliding Window (Shortest with K Distinct)
```java
Map<Character, Integer> freq = new HashMap<>();
int distinct = 0, left = 0, best = Integer.MAX_VALUE;
for (int right = 0; right < s.length(); right++) {
    char rc = s.charAt(right);
    if (freq.merge(rc, 1, Integer::sum) == 1) distinct++;
    while (distinct >= k) {
        best = Math.min(best, right - left + 1);
        char lc = s.charAt(left);
        if (freq.merge(lc, -1, Integer::sum) == 0) distinct--;
        left++;
    }
}
```

### 2g. Two Heaps -- Meeting Rooms III
```java
PriorityQueue<Integer> available = new PriorityQueue<>();
for (int i = 0; i < n; i++) available.offer(i);
PriorityQueue<long[]> busy = new PriorityQueue<>((a, b) ->
    a[0] != b[0] ? Long.compare(a[0], b[0]) : Long.compare(a[1], b[1]));  // {endTime, room}
Arrays.sort(meetings, (a, b) -> Integer.compare(a[0], b[0]));
int[] count = new int[n];
for (int[] m : meetings) {
    int start = m[0], end = m[1];
    while (!busy.isEmpty() && busy.peek()[0] <= start) {
        available.offer((int) busy.poll()[1]);
    }
    int room;
    if (!available.isEmpty()) {
        room = available.poll();
        busy.offer(new long[]{end, room});
    } else {
        long[] top = busy.poll();
        long earliestEnd = top[0];
        room = (int) top[1];
        long duration = end - start;  // keep original DURATION
        busy.offer(new long[]{earliestEnd + duration, room});
    }
    count[room]++;
}
```

### 2h. Stack-Based String Decoding
```java
Deque<Object[]> stk = new ArrayDeque<>();   // {String prevStr, Integer num}
StringBuilder curStr = new StringBuilder();
int curNum = 0;
for (char ch : s.toCharArray()) {
    if (Character.isDigit(ch)) {
        curNum = curNum * 10 + (ch - '0');
    } else if (ch == '[') {
        stk.push(new Object[]{curStr.toString(), curNum});
        curStr = new StringBuilder(); curNum = 0;
    } else if (ch == ']') {
        Object[] top = stk.pop();
        String prevStr = (String) top[0];
        int num = (Integer) top[1];
        StringBuilder repeated = new StringBuilder();
        for (int i = 0; i < num; i++) repeated.append(curStr);
        curStr = new StringBuilder(prevStr).append(repeated);
    } else {
        curStr.append(ch);
    }
}
```

### 2i. Game of Life Bit Encoding
```java
// Encode next state in bit 1 (current state is bit 0)
for (int r = 0; r < R; r++) {
    for (int c = 0; c < C; c++) {
        int live = countLiveNeighbors(board, r, c); // read bit 0
        if ((board[r][c] & 1) != 0) {               // currently alive
            if (live == 2 || live == 3)
                board[r][c] |= 2;                   // set bit 1 = alive next
        } else {                                     // currently dead
            if (live == 3)
                board[r][c] |= 2;
        }
    }
}
for (int r = 0; r < R; r++)
    for (int c = 0; c < C; c++)
        board[r][c] >>= 1;                          // shift bit 1 into bit 0
```

### 2j. Turnstile Simulation (Two-Queue Approach)
```java
Deque<Integer> enterQ = new ArrayDeque<>(), exitQ = new ArrayDeque<>();
for (int[] a : arrivals)              // a = {t, d}
    (a[1] == 1 ? exitQ : enterQ).offer(a[0]);
int time = 0, lastDir = 1;  // exit has priority on tie at t=0
List<Integer> result = new ArrayList<>();
while (!enterQ.isEmpty() || !exitQ.isEmpty()) {
    int tEn = enterQ.isEmpty() ? Integer.MAX_VALUE : enterQ.peekFirst();
    int tEx = exitQ.isEmpty()  ? Integer.MAX_VALUE : exitQ.peekFirst();
    time = Math.max(time, Math.min(tEn, tEx));
    // Both queues ready at same time -> use lastDir priority
    if (tEn <= time && tEx <= time) {
        if (lastDir == 1) { exitQ.poll(); lastDir = 1; }
        else              { enterQ.poll(); lastDir = 0; }
    } else if (tEx <= time) {
        exitQ.poll(); lastDir = 1;
    } else {
        enterQ.poll(); lastDir = 0;
    }
    result.add(time);
    time++;
}
```

---

## 3. Common Gotchas at Google

- **Half-open intervals:** `[start, end)` means `end` touching next `start` is NOT an overlap.
- **Circular time:** Split wrap-around intervals into two non-wrapping intervals before processing.
- **Turnstile "same direction priority":** When both queues compete at the same second, the person going in the same direction as the last person gets priority. Track `lastDirection`.
- **Meeting Rooms III delayed meetings:** A delayed meeting keeps its original DURATION, not its original end time. `new_end = earliest_free + (original_end - original_start)`.
- **Union-Find cannot handle UNFRIEND:** There is no efficient disconnect in Union-Find. Workarounds: process queries in reverse (turning deletes into adds) or use a different structure.
- **Multi-source BFS:** Push ALL sources into the queue at distance 0 before starting. Do not BFS from each source separately.
- **Dijkstra stale entries:** Always check `if cost > dist[u]: continue` after popping. Skipping this causes TLE or wrong answers.
- **Minimax Dijkstra:** The path cost is `max(cost_so_far, edge_weight)`, NOT the sum. Relaxation: `new_cost < dist[v]`, not `cost + w < dist[v]`.

---

## 4. Complexity Quick Reference

| Algorithm | Time | Space | When to Use |
|-----------|------|-------|-------------|
| BFS / DFS | O(V+E) | O(V) | Unweighted shortest path, traversal |
| Dijkstra | O((V+E) log V) | O(V) | Non-negative weighted shortest path |
| Bellman-Ford | O(VE) | O(V) | Negative edges, at most k stops |
| Union-Find | O(a(n)) per op | O(n) | Dynamic connectivity (add only) |
| Sweep line | O(n log n) | O(n) | Max overlap, interval scheduling |
| Prefix + HashMap | O(n) | O(n) | Subarray sum = k, count subarrays |
| Sliding window | O(n) | O(k) | Min/max window with a property |
| Topo sort (Kahn) | O(V+E) | O(V) | DAG ordering, cycle detection |
| Binary search | O(log n) | O(1) | Monotonic predicate on answer |
| Trie | O(L) per op | O(sigma * L * n) | Prefix matching, autocomplete |

---

## 5. Interview Execution Checklist

- [ ] Read the problem fully. Restate it in your own words.
- [ ] Identify the pattern within 2 minutes (use Section 1 above).
- [ ] State your approach AND time/space complexity BEFORE coding.
- [ ] Code with meaningful variable names (not `i`, `j` for everything).
- [ ] Handle edge cases: empty input, single element, wrap-around, all same values.
- [ ] Dry run your code on the given example, step by step.
- [ ] If time remains: test one edge case verbally.

---

## 6. What To Say When Stuck

- "Let me think about what data structure gives me efficient [lookup / insertion / deletion]."
- "Can I reduce this to a known problem?"
- "What if I sort the input first? What property does sorting give me?"
- "What is the brute force solution? Where is the repeated work I can optimize?"
- "What invariant does the optimal solution maintain?"
- "Let me consider the problem from the output's perspective -- what does a valid answer look like?"
