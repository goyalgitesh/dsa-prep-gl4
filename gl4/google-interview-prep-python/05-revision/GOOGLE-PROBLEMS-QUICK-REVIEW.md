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
```python
events = []
for s, e in intervals:
    events.append((s, +1))
    events.append((e, -1))
events.sort()
active = max_active = 0
for _, delta in events:
    active += delta
    max_active = max(max_active, active)
```

### 2b. Multi-Source BFS
```python
from collections import deque

q = deque()
for r, c in sources:
    dist[r][c] = 0
    q.append((r, c))
dirs = [(0, 1), (0, -1), (1, 0), (-1, 0)]
while q:
    r, c = q.popleft()
    for dr, dc in dirs:
        nr, nc = r + dr, c + dc
        if 0 <= nr < R and 0 <= nc < C and dist[nr][nc] == INF:
            dist[nr][nc] = dist[r][c] + 1
            q.append((nr, nc))
```

### 2c. Dijkstra with Minimax Cost
```python
import heapq

dist = [float('inf')] * n
dist[src] = 0
pq = [(0, src)]
while pq:
    cost, u = heapq.heappop(pq)
    if cost > dist[u]:
        continue                             # skip stale
    for v, w in graph[u]:
        new_cost = max(cost, w)              # minimax: max edge on path
        if new_cost < dist[v]:
            dist[v] = new_cost
            heapq.heappush(pq, (new_cost, v))
```

### 2d. Union-Find
```python
parent = list(range(n))
rank_ = [0] * n

def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x

def unite(a, b) -> bool:
    a, b = find(a), find(b)
    if a == b:
        return False
    if rank_[a] < rank_[b]:
        a, b = b, a
    parent[b] = a
    if rank_[a] == rank_[b]:
        rank_[a] += 1
    return True

# NOTE: Union-Find cannot efficiently handle UNFRIEND/disconnect.
# If needed, process in reverse or use a different structure.
```

### 2e. Prefix Sum + HashMap (Subarray Sum = k)
```python
from collections import defaultdict

count = prefix = 0
seen = defaultdict(int)
seen[0] = 1
for num in nums:
    prefix += num
    count += seen[prefix - k]
    seen[prefix] += 1
```

### 2f. Sliding Window (Shortest with K Distinct)
```python
from collections import defaultdict

freq = defaultdict(int)
distinct = left = 0
best = float('inf')
for right in range(len(s)):
    if freq[s[right]] == 0:
        distinct += 1
    freq[s[right]] += 1
    while distinct >= k:
        best = min(best, right - left + 1)
        freq[s[left]] -= 1
        if freq[s[left]] == 0:
            distinct -= 1
        left += 1
```

### 2g. Two Heaps -- Meeting Rooms III
```python
import heapq

available = list(range(n))        # already a valid min-heap
heapq.heapify(available)
busy = []                         # min-heap of (end_time, room); Python ints don't overflow
meetings.sort()
count = [0] * n
for start, end in meetings:
    while busy and busy[0][0] <= start:
        heapq.heappush(available, heapq.heappop(busy)[1])
    if available:
        room = heapq.heappop(available)
        heapq.heappush(busy, (end, room))
    else:
        earliest_end, room = heapq.heappop(busy)
        duration = end - start  # keep original DURATION
        heapq.heappush(busy, (earliest_end + duration, room))
    count[room] += 1
```

### 2h. Stack-Based String Decoding
```python
stk = []  # list used as a stack of (str, int)
cur_str = ""
cur_num = 0
for ch in s:
    if ch.isdigit():
        cur_num = cur_num * 10 + int(ch)
    elif ch == '[':
        stk.append((cur_str, cur_num))
        cur_str, cur_num = "", 0
    elif ch == ']':
        prev_str, num = stk.pop()
        cur_str = prev_str + cur_str * num
    else:
        cur_str += ch
```

### 2i. Game of Life Bit Encoding
```python
# Encode next state in bit 1 (current state is bit 0)
for r in range(R):
    for c in range(C):
        live = count_live_neighbors(board, r, c)  # read bit 0
        if board[r][c] & 1:                       # currently alive
            if live == 2 or live == 3:
                board[r][c] |= 2                  # set bit 1 = alive next
        else:                                     # currently dead
            if live == 3:
                board[r][c] |= 2
for r in range(R):
    for c in range(C):
        board[r][c] >>= 1                         # shift bit 1 into bit 0
```

### 2j. Turnstile Simulation (Two-Queue Approach)
```python
from collections import deque

enter_q, exit_q = deque(), deque()
for t, d in arrivals:
    (exit_q if d == 1 else enter_q).append(t)
time = 0
last_dir = 1  # exit has priority on tie at t=0
result = []
while enter_q or exit_q:
    t_en = enter_q[0] if enter_q else float('inf')
    t_ex = exit_q[0] if exit_q else float('inf')
    time = max(time, min(t_en, t_ex))
    # Both queues ready at same time -> use last_dir priority
    if t_en <= time and t_ex <= time:
        if last_dir == 1:
            exit_q.popleft(); last_dir = 1
        else:
            enter_q.popleft(); last_dir = 0
    elif t_ex <= time:
        exit_q.popleft(); last_dir = 1
    else:
        enter_q.popleft(); last_dir = 0
    result.append(time)
    time += 1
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
