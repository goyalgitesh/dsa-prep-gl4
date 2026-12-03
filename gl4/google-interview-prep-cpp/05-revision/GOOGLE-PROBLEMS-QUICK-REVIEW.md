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
```cpp
vector<pair<int,int>> events;
for (auto& [s, e] : intervals) {
    events.push_back({s, +1});
    events.push_back({e, -1});
}
sort(events.begin(), events.end());
int active = 0, max_active = 0;
for (auto& [_, delta] : events) {
    active += delta;
    max_active = max(max_active, active);
}
```

### 2b. Multi-Source BFS
```cpp
queue<pair<int,int>> q;
for (auto& [r, c] : sources) {
    dist[r][c] = 0;
    q.push({r, c});
}
int dirs[4][2] = {{0,1},{0,-1},{1,0},{-1,0}};
while (!q.empty()) {
    auto [r, c] = q.front(); q.pop();
    for (auto& [dr, dc] : dirs) {
        int nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < R && nc >= 0 && nc < C && dist[nr][nc] == INF) {
            dist[nr][nc] = dist[r][c] + 1;
            q.push({nr, nc});
        }
    }
}
```

### 2c. Dijkstra with Minimax Cost
```cpp
vector<int> dist(n, INT_MAX);
dist[src] = 0;
priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
pq.push({0, src});
while (!pq.empty()) {
    auto [cost, u] = pq.top(); pq.pop();
    if (cost > dist[u]) continue;            // skip stale
    for (auto& [v, w] : graph[u]) {
        int new_cost = max(cost, w);         // minimax: max edge on path
        if (new_cost < dist[v]) {
            dist[v] = new_cost;
            pq.push({new_cost, v});
        }
    }
}
```

### 2d. Union-Find
```cpp
vector<int> parent(n), rank_(n, 0);
iota(parent.begin(), parent.end(), 0);
function<int(int)> find = [&](int x) {
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
};
auto unite = [&](int a, int b) -> bool {
    a = find(a); b = find(b);
    if (a == b) return false;
    if (rank_[a] < rank_[b]) swap(a, b);
    parent[b] = a;
    if (rank_[a] == rank_[b]) rank_[a]++;
    return true;
};
// NOTE: Union-Find cannot efficiently handle UNFRIEND/disconnect.
// If needed, process in reverse or use a different structure.
```

### 2e. Prefix Sum + HashMap (Subarray Sum = k)
```cpp
int count = 0, prefix = 0;
unordered_map<int,int> seen;
seen[0] = 1;
for (int num : nums) {
    prefix += num;
    count += seen[prefix - k];
    seen[prefix]++;
}
```

### 2f. Sliding Window (Shortest with K Distinct)
```cpp
unordered_map<char,int> freq;
int distinct = 0, left = 0, best = INT_MAX;
for (int right = 0; right < (int)s.size(); right++) {
    if (freq[s[right]]++ == 0) distinct++;
    while (distinct >= k) {
        best = min(best, right - left + 1);
        if (--freq[s[left]] == 0) distinct--;
        left++;
    }
}
```

### 2g. Two Heaps -- Meeting Rooms III
```cpp
priority_queue<int, vector<int>, greater<>> available;
for (int i = 0; i < n; i++) available.push(i);
priority_queue<pair<long long,int>, vector<pair<long long,int>>, greater<>> busy;
sort(meetings.begin(), meetings.end());
vector<int> count(n, 0);
for (auto& [start, end] : meetings) {
    while (!busy.empty() && busy.top().first <= start) {
        available.push(busy.top().second); busy.pop();
    }
    int room;
    if (!available.empty()) {
        room = available.top(); available.pop();
        busy.push({end, room});
    } else {
        auto [earliest_end, r] = busy.top(); busy.pop();
        room = r;
        long long duration = end - start;  // keep original DURATION
        busy.push({earliest_end + duration, room});
    }
    count[room]++;
}
```

### 2h. Stack-Based String Decoding
```cpp
stack<pair<string,int>> stk;
string cur_str;
int cur_num = 0;
for (char ch : s) {
    if (isdigit(ch)) {
        cur_num = cur_num * 10 + (ch - '0');
    } else if (ch == '[') {
        stk.push({cur_str, cur_num});
        cur_str.clear(); cur_num = 0;
    } else if (ch == ']') {
        auto [prev_str, num] = stk.top(); stk.pop();
        string repeated;
        for (int i = 0; i < num; i++) repeated += cur_str;
        cur_str = prev_str + repeated;
    } else {
        cur_str += ch;
    }
}
```

### 2i. Game of Life Bit Encoding
```cpp
// Encode next state in bit 1 (current state is bit 0)
for (int r = 0; r < R; r++) {
    for (int c = 0; c < C; c++) {
        int live = countLiveNeighbors(board, r, c); // read bit 0
        if (board[r][c] & 1) {                      // currently alive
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
```cpp
queue<int> enter_q, exit_q;
for (auto& [t, d] : arrivals)
    (d == 1 ? exit_q : enter_q).push(t);
int time = 0, last_dir = 1;  // exit has priority on tie at t=0
vector<int> result;
while (!enter_q.empty() || !exit_q.empty()) {
    int t_en = enter_q.empty() ? INT_MAX : enter_q.front();
    int t_ex = exit_q.empty()  ? INT_MAX : exit_q.front();
    time = max(time, min(t_en, t_ex));
    // Both queues ready at same time -> use last_dir priority
    if (t_en <= time && t_ex <= time) {
        if (last_dir == 1) { exit_q.pop(); last_dir = 1; }
        else               { enter_q.pop(); last_dir = 0; }
    } else if (t_ex <= time) {
        exit_q.pop(); last_dir = 1;
    } else {
        enter_q.pop(); last_dir = 0;
    }
    result.push_back(time);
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
