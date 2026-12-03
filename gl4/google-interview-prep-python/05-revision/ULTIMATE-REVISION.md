# ULTIMATE ONE-DAY REVISION GUIDE — Google L4

**Time budget**: Tier 1 (2h) → Tier 2 (2h) → Tier 3 (1.5h) → Tier 4 (30min)

---

## TIER 1: MUST KNOW (70%+ of Google interviews)

### 1. BFS (Grid + Multi-source)

**When**: Shortest path in unweighted graph, level-by-level processing, min steps

**Template: Grid BFS**
```python
from collections import deque

# WHY: BFS guarantees shortest path in unweighted graphs
# Each cell is visited exactly once → O(m*n)
def bfs(grid: list[list[int]], startR: int, startC: int) -> list[list[int]]:
    m, n = len(grid), len(grid[0])
    dist = [[-1] * n for _ in range(m)]
    q = deque()

    # WHY: mark visited BEFORE pushing to prevent duplicates in queue
    dist[startR][startC] = 0
    q.append((startR, startC))

    dirs = (0, 1, 0, -1, 0)  # WHY: compact 4-direction encoding
    while q:
        r, c = q.popleft()
        for d in range(4):
            nr, nc = r + dirs[d], c + dirs[d + 1]
            # WHY: check bounds AND unvisited in one condition
            if 0 <= nr < m and 0 <= nc < n and dist[nr][nc] == -1:
                dist[nr][nc] = dist[r][c] + 1
                q.append((nr, nc))
    return dist
```

**Template: Multi-source BFS**
```python
# WHY: instead of running BFS from each source separately O(k*m*n),
# push ALL sources at distance 0 → single O(m*n) pass
def multiSourceBFS(grid: list[list[int]]) -> list[list[int]]:
    m, n = len(grid), len(grid[0])
    dist = [[-1] * n for _ in range(m)]
    q = deque()

    # WHY: all sources start at distance 0 simultaneously
    for i in range(m):
        for j in range(n):
            if grid[i][j] == 1:
                dist[i][j] = 0
                q.append((i, j))

    dirs = (0, 1, 0, -1, 0)
    while q:
        r, c = q.popleft()
        for d in range(4):
            nr, nc = r + dirs[d], c + dirs[d + 1]
            if 0 <= nr < m and 0 <= nc < n and dist[nr][nc] == -1:
                dist[nr][nc] = dist[r][c] + 1
                q.append((nr, nc))
    return dist
```

**Dry Run: Rotting Oranges [[2,1,1],[1,1,0],[0,1,1]]**
```
Initial queue: [(0,0)] at dist=0
Level 0 done. Queue: [(0,1), (1,0)]  dist=1
Level 1 done. Queue: [(0,2), (1,1)]  dist=2
Level 2 done. Queue: [(2,1), (1,2)]  dist=3  ← but (1,2) is 0, skip
Actually: (2,1) pushed at dist=3
Level 3 done. Queue: [(2,2)]  dist=4
Answer: 4 minutes
```

**Complexity**: O(m×n) time, O(m×n) space
**Gotcha**: Mark visited BEFORE pushing (not after popping) to avoid duplicates in queue

---

### 2. Dijkstra (Standard + Minimax)

**When**: Weighted graph with non-negative edges

**Template: Standard Dijkstra**
```python
import heapq

# WHY: greedy — always process the closest unfinished node
# Heap stores (distance, node); heapq is a min-heap, so the smallest distance comes out first
def dijkstra(adj: list[list[tuple[int, int]]], src: int, n: int) -> list[float]:
    dist = [float('inf')] * n
    # WHY: heapq is a min-heap (smallest distance on top)
    pq = []

    dist[src] = 0
    heapq.heappush(pq, (0, src))

    while pq:
        d, u = heapq.heappop(pq)

        # WHY: skip stale entries — this node was already processed with a shorter path
        if d > dist[u]:
            continue

        for v, w in adj[u]:
            # WHY: relaxation — found a shorter path to v through u
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                heapq.heappush(pq, (dist[v], v))
    return dist
```

**Template: Minimax Dijkstra (minimize maximum along path)**
```python
# WHY: same structure as Dijkstra but cost = max(cost_so_far, edge_weight)
# Used for: Swim in Rising Water, Path With Minimum Effort
def minimaxPath(grid: list[list[int]]) -> int:
    m, n = len(grid), len(grid[0])
    cost = [[float('inf')] * n for _ in range(m)]
    # WHY: stores (max_value_on_path_so_far, row, col)
    pq = []

    cost[0][0] = grid[0][0]
    heapq.heappush(pq, (grid[0][0], 0, 0))
    dirs = (0, 1, 0, -1, 0)

    while pq:
        maxSoFar, r, c = heapq.heappop(pq)
        if r == m - 1 and c == n - 1:
            return maxSoFar  # WHY: first time we reach dest = optimal
        if maxSoFar > cost[r][c]:
            continue  # WHY: stale entry

        for d in range(4):
            nr, nc = r + dirs[d], c + dirs[d + 1]
            if 0 <= nr < m and 0 <= nc < n:
                # WHY: cost to reach neighbor = max of (cost to reach here, neighbor's value)
                newCost = max(maxSoFar, grid[nr][nc])
                if newCost < cost[nr][nc]:
                    cost[nr][nc] = newCost
                    heapq.heappush(pq, (newCost, nr, nc))
    return -1
```

**Dry Run: graph with edges 0→1(2), 0→2(10), 1→2(3), 2→3(1), src=0**
```
Initial: dist=[0, ∞, ∞, ∞], pq={(0,0)}

Pop (0,0): relax 0→1: dist[1]=2, 0→2: dist[2]=10
  pq={(2,1), (10,2)}

Pop (2,1): relax 1→2: dist[2]=min(10,2+3)=5
  pq={(5,2), (10,2)}

Pop (5,2): relax 2→3: dist[3]=6
  pq={(6,3), (10,2)}

Pop (6,3): destination. Answer=6
Pop (10,2): 10 > dist[2]=5, SKIP (stale)
```

**Complexity**: O((V+E) log V) time, O(V) space
**Gotcha**: MUST skip stale entries. Never use Dijkstra with negative weights.

---

### 3. Interval Scheduling (Sweep Line + Two Heaps)

**When**: Meeting rooms, maximum overlap, resource allocation

**Template: Sweep Line (count max overlap)**
```python
# WHY: convert intervals to events, sort, sweep to find max concurrent
def minRooms(intervals: list[list[int]]) -> int:
    events = []
    for iv in intervals:
        events.append((iv[0], +1))  # WHY: +1 = interval starts
        events.append((iv[1], -1))  # WHY: -1 = interval ends
    # WHY: sort by time; at same time, end (-1) before start (+1)
    # This handles half-open intervals [start, end) — touching is NOT overlap
    events.sort()

    current = maxRooms = 0
    for time, delta in events:
        current += delta
        maxRooms = max(maxRooms, current)
    return maxRooms
```

**Template: Meeting Rooms III (assign to specific rooms with delays)**
```python
# WHY: two heaps — free rooms (by index) and busy rooms (by end time)
def mostBooked(n: int, meetings: list[list[int]]) -> int:
    meetings.sort()  # WHY: process in start-time order

    # WHY: min-heap of room indices (smallest index = highest priority)
    freeRooms = list(range(n))  # already a valid min-heap
    heapq.heapify(freeRooms)

    # WHY: min-heap of (end_time, room_id) — earliest available first
    busyRooms = []

    count = [0] * n

    for m in meetings:
        start, duration = m[0], m[1] - m[0]  # Python ints don't overflow

        # WHY: release all rooms that are free by this meeting's start time
        while busyRooms and busyRooms[0][0] <= start:
            heapq.heappush(freeRooms, heapq.heappop(busyRooms)[1])

        if freeRooms:
            # WHY: assign to smallest-index free room
            room = heapq.heappop(freeRooms)
            heapq.heappush(busyRooms, (start + duration, room))
            count[room] += 1
        else:
            # WHY: no free room — wait for the earliest one
            endTime, room = heapq.heappop(busyRooms)
            # WHY: delayed meeting keeps same DURATION (not same end time!)
            heapq.heappush(busyRooms, (endTime + duration, room))
            count[room] += 1
    return count.index(max(count))
```

**Dry Run: n=2, meetings=[[0,10],[1,5],[2,7],[3,4]]**
```
Meeting [0,10]: freeRooms={0,1}. Assign room 0. busy={(10,0)}, free={1}
Meeting [1,5]:  No rooms freed (10>1). Assign room 1. busy={(5,1),(10,0)}, free={}
Meeting [2,7]:  No rooms freed (5>2). No free room! Wait for (5,1).
                Delayed: starts at 5, duration=5, ends at 10. busy={(10,0),(10,1)}
                count=[1,2]
Meeting [3,4]:  No rooms freed (10>3). No free room! Wait for (10,0).
                Delayed: starts at 10, duration=1, ends at 11. busy={(10,1),(11,0)}
                count=[2,2]
Result: tie → smallest index → room 0
```

**Complexity**: O(n log n) time (sort + heap ops), O(n) space
**Gotcha**: Half-open [start,end) means end==start of next is NOT overlap. Delayed meetings keep same duration.

---

### 4. Prefix Sum + HashMap

**When**: Subarray sum equals k, divisible by k, longest with sum k

**Template: Count subarrays with sum = k**
```python
from collections import defaultdict

# WHY: prefix[j] - prefix[i] = k means subarray (i,j] has sum k
# Rearranged: prefix[i] = prefix[j] - k → count how many previous prefixes equal this
def subarraySum(nums: list[int], k: int) -> int:
    count = defaultdict(int)
    # WHY: empty prefix (sum=0 before any element) exists once
    # Without this, we'd miss subarrays starting from index 0
    count[0] = 1

    prefix = result = 0
    for num in nums:
        prefix += num
        # WHY: how many previous prefix sums equal (current - k)?
        # Each one represents a valid subarray ending here
        result += count[prefix - k]
        count[prefix] += 1
    return result
```

**Template: Longest subarray with sum = k**
```python
# WHY: same idea but store FIRST occurrence (for maximum length)
def maxSubArrayLen(nums: list[int], k: int) -> int:
    first = {}  # prefix_sum → first_index
    first[0] = -1  # WHY: empty prefix at virtual index -1
    prefix = result = 0
    for i in range(len(nums)):
        prefix += nums[i]
        if prefix - k in first:
            result = max(result, i - first[prefix - k])
        # WHY: only store first occurrence (don't overwrite!)
        if prefix not in first:
            first[prefix] = i
    return result
```

**Dry Run: nums=[1,1,1], k=2**
```
count={0:1}, prefix=0, result=0

i=0: prefix=1. Look for 1-2=-1 → count[-1]=0. result=0. count={0:1, 1:1}
i=1: prefix=2. Look for 2-2=0  → count[0]=1.  result=1. count={0:1, 1:1, 2:1}
i=2: prefix=3. Look for 3-2=1  → count[1]=1.  result=2. count={0:1, 1:1, 2:1, 3:1}

Answer: 2 (subarrays [1,1] at positions 0-1 and 1-2)
```

**Complexity**: O(n) time, O(n) space
**Gotcha**: ALWAYS init count[0]=1. For modular: use ((prefix%k)+k)%k to handle negatives.

---

### 5. Sliding Window

**When**: Contiguous subarray/substring optimizing length or counting valid subarrays

**Template: Longest valid window (shrink while invalid)**
```python
def longestWithAtMostKDistinct(nums: list[int], k: int) -> int:
    freq = defaultdict(int)
    left = result = 0
    for right in range(len(nums)):
        freq[nums[right]] += 1
        # WHY: shrink from left until window becomes valid again
        while len(freq) > k:
            freq[nums[left]] -= 1
            if freq[nums[left]] == 0:
                del freq[nums[left]]
            left += 1
        # WHY: window [left, right] is now valid — check if it's the longest
        result = max(result, right - left + 1)
    return result
```

**Template: Shortest valid window (shrink while valid)**
```python
def shortestWithSumAtLeast(nums: list[int], target: int) -> int:
    left = total = 0
    result = float('inf')
    for right in range(len(nums)):
        total += nums[right]
        # WHY: shrink while window SATISFIES condition (find minimum)
        while total >= target:
            result = min(result, right - left + 1)  # WHY: update BEFORE shrinking
            total -= nums[left]
            left += 1
    return 0 if result == float('inf') else result
```

**Template: Exactly K = atMost(K) - atMost(K-1)**
```python
# WHY: "exactly K distinct" isn't directly slideable, but atMost is
def subarraysWithExactlyK(nums: list[int], k: int) -> int:
    return atMost(nums, k) - atMost(nums, k - 1)

def atMost(nums: list[int], k: int) -> int:
    freq = defaultdict(int)
    left = count = 0
    for right in range(len(nums)):
        freq[nums[right]] += 1
        if freq[nums[right]] == 1:
            k -= 1  # new distinct element
        while k < 0:
            freq[nums[left]] -= 1
            if freq[nums[left]] == 0:
                k += 1
            left += 1
        count += right - left + 1  # WHY: all subarrays ending at right are valid
    return count
```

**Complexity**: O(n) time (each element enters/leaves once), O(k) space
**Gotcha**: For "longest" → shrink while INVALID. For "shortest" → shrink while VALID. count += right-left+1 for counting subarrays.

---

### 6. Union-Find

**When**: Dynamic connectivity, connected components, cycle detection in undirected graph

**Template: Complete Union-Find**
```python
class UnionFind:
    def __init__(self, n: int):
        self.parent = list(range(n))  # WHY: each node is its own root initially
        self.rank_ = [0] * n
        self.components = n

    def find(self, x: int) -> int:
        # WHY: path compression — make every node point directly to root
        # Amortizes future finds to nearly O(1)
        # (recursive; for very deep chains use an iterative loop or raise sys.setrecursionlimit)
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])
        return self.parent[x]

    def unite(self, x: int, y: int) -> bool:
        px, py = self.find(x), self.find(y)
        if px == py:
            return False  # WHY: already connected — would create cycle
        # WHY: union by rank — attach shorter tree under taller tree
        if self.rank_[px] < self.rank_[py]:
            px, py = py, px
        self.parent[py] = px
        if self.rank_[px] == self.rank_[py]:
            self.rank_[px] += 1
        self.components -= 1
        return True

    def connected(self, x: int, y: int) -> bool:
        return self.find(x) == self.find(y)
```

**Dry Run: edges [(0,1), (1,2), (3,4), (2,4)]**
```
Initial: parent=[0,1,2,3,4], components=5

unite(0,1): px=0, py=1 → parent=[0,0,2,3,4], components=4
unite(1,2): find(1)=0, px=0, py=2 → parent=[0,0,0,3,4], components=3
unite(3,4): px=3, py=4 → parent=[0,0,0,3,3], components=2
unite(2,4): find(2)=0, find(4)=3 → parent=[0,0,0,0,3], components=1
```

**Complexity**: O(α(n)) ≈ O(1) per operation
**Gotcha**: Cannot efficiently handle deletions. For UNFRIEND-type problems, need rebuild or different approach.

---

### 7. Topological Sort (Kahn's BFS)

**When**: Dependencies, ordering, detect cycles in directed graph

**Template:**
```python
def topoSort(n: int, adj: list[list[int]]) -> list[int]:
    indegree = [0] * n
    # WHY: count incoming edges for each node
    for u in range(n):
        for v in adj[u]:
            indegree[v] += 1

    q = deque()
    # WHY: nodes with no dependencies can be processed immediately
    for i in range(n):
        if indegree[i] == 0:
            q.append(i)

    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            # WHY: removing u removes its outgoing edges
            indegree[v] -= 1
            if indegree[v] == 0:
                q.append(v)  # all deps satisfied
    # WHY: if we couldn't process all nodes, there's a cycle
    return order if len(order) == n else []
```

**Dry Run: 4 nodes, edges: 0→1, 0→2, 1→3, 2→3**
```
indegree = [0, 1, 1, 2]
Queue: [0] (only node with indegree 0)

Pop 0: order=[0]. Reduce indegree of 1→0, 2→0. Push both.
  indegree=[0,0,0,2], queue=[1,2]

Pop 1: order=[0,1]. Reduce indegree of 3→1.
  indegree=[0,0,0,1], queue=[2]

Pop 2: order=[0,1,2]. Reduce indegree of 3→0. Push 3.
  indegree=[0,0,0,0], queue=[3]

Pop 3: order=[0,1,2,3]. Done!
```

**Complexity**: O(V+E) time, O(V) space
**Gotcha**: Empty result means CYCLE exists. Use for "parallel courses" → answer = number of BFS levels.

---

### 8. Binary Search on Answer

**When**: Minimize/maximize value where feasibility is monotonic

**Template: Minimize answer**
```python
# WHY: search space = [lo, hi] of possible answers
# Predicate: feasible(mid) is monotonic (F,F,...,F,T,T,...,T)
# We find the leftmost TRUE
def binarySearchOnAnswer(data: list[int], constraint: int) -> int:
    lo, hi = MIN_POSSIBLE, MAX_POSSIBLE
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if feasible(data, mid, constraint):
            hi = mid       # WHY: mid works, try smaller
        else:
            lo = mid + 1   # WHY: mid doesn't work, need larger
    return lo

# WHY: check function is always greedy O(n) simulation
def feasible(piles: list[int], speed: int, hours: int) -> bool:
    totalHours = 0
    for pile in piles:
        totalHours += (pile + speed - 1) // speed  # WHY: ceil division
    return totalHours <= hours
```

**Template: Maximize answer (round UP mid)**
```python
lo, hi = MIN_POSSIBLE, MAX_POSSIBLE
while lo < hi:
    mid = lo + (hi - lo + 1) // 2  # WHY: round UP to avoid infinite loop
    if feasible(mid):
        lo = mid       # WHY: mid works, try larger
    else:
        hi = mid - 1   # WHY: mid doesn't work, need smaller
return lo  # (inside a function)
```

**Dry Run: Koko Bananas, piles=[3,6,7,11], h=8**
```
lo=1, hi=11

mid=6: hours=ceil(3/6)+ceil(6/6)+ceil(7/6)+ceil(11/6)=1+1+2+2=6 ≤ 8 ✓ → hi=6
mid=3: hours=1+2+3+4=10 > 8 ✗ → lo=4
mid=5: hours=1+2+2+3=8 ≤ 8 ✓ → hi=5
mid=4: hours=1+2+2+3=8 ≤ 8 ✓ → hi=4
lo==hi==4 → answer=4
```

**Complexity**: O(log(range) × check_cost) time, O(1) space
**The 3 Questions**: What's the search space? What's the predicate? Which boundary (leftmost TRUE or rightmost TRUE)?

---

## TIER 2: HIGH VALUE (40%+ of interviews)

### 9. Monotonic Stack

**When**: Next/Previous Greater/Smaller Element, boundaries, contributions

**Template: Next Greater Element (decreasing stack)**
```python
def nextGreater(nums: list[int]) -> list[int]:
    n = len(nums)
    result = [-1] * n
    st = []  # WHY: stores INDICES, not values

    for i in range(n):
        # WHY: pop elements smaller than current — current IS their next greater
        while st and nums[st[-1]] < nums[i]:
            result[st.pop()] = nums[i]
        st.append(i)
    return result
```

**Template: Sum of Subarray Minimums (contribution technique)**
```python
# WHY: for each element, count how many subarrays it's the minimum of
# Answer = sum of (nums[i] * leftCount * rightCount)
def sumSubarrayMins(arr: list[int]) -> int:
    n = len(arr)
    MOD = 10**9 + 7
    left = [0] * n
    right = [0] * n  # distances to previous/next smaller
    st = []

    # WHY: find Previous Smaller Element distances
    for i in range(n):
        while st and arr[st[-1]] >= arr[i]:
            st.pop()
        left[i] = i + 1 if not st else i - st[-1]
        st.append(i)
    st.clear()

    # WHY: find Next Smaller Element distances (strict < to handle duplicates)
    for i in range(n - 1, -1, -1):
        while st and arr[st[-1]] > arr[i]:
            st.pop()
        right[i] = n - i if not st else st[-1] - i
        st.append(i)

    result = 0
    for i in range(n):
        # Python ints are arbitrary precision: no (long long) cast needed
        result = (result + arr[i] * left[i] * right[i]) % MOD
    return result
```

**Complexity**: O(n) time (each element pushed/popped once), O(n) space
**Key insight**: When element is popped: incoming element = next answer, element below = previous answer.

---

### 10. Two Pointers

**Template: 3Sum**
```python
def threeSum(nums: list[int]) -> list[list[int]]:
    nums.sort()
    result = []
    for i in range(len(nums) - 2):
        if i > 0 and nums[i] == nums[i - 1]:
            continue  # WHY: skip duplicate i
        left, right = i + 1, len(nums) - 1
        while left < right:
            s = nums[i] + nums[left] + nums[right]
            if s == 0:
                result.append([nums[i], nums[left], nums[right]])
                while left < right and nums[left] == nums[left + 1]:
                    left += 1
                while left < right and nums[right] == nums[right - 1]:
                    right -= 1
                left += 1
                right -= 1
            elif s < 0:
                left += 1
            else:
                right -= 1
    return result
```

**Template: Fast-Slow Cycle Detection (Floyd's)**
```python
def detectCycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            slow = head  # WHY: math proves distance from head = distance from meeting point
            while slow is not fast:
                slow = slow.next
                fast = fast.next
            return slow
    return None
```

**Complexity**: O(n) for two-pointer, O(n²) for 3Sum (n iterations × n two-pointer)

---

### 11. DFS on Trees

**Template: Bottom-up (return info to parent)**
```python
# Example: diameter — return height, update global with left+right
class Solution:
    def diameterOfBinaryTree(self, root) -> int:
        self.diameter = 0
        self.height(root)
        return self.diameter

    def height(self, node) -> int:
        if not node:
            return 0
        left = self.height(node.left)
        right = self.height(node.right)
        self.diameter = max(self.diameter, left + right)  # WHY: path through this node
        return 1 + max(left, right)  # WHY: return height to parent
```

**Template: Rerooting (Sum of Distances in Tree)**
```python
# Pass 1: compute answer for root 0 (bottom-up)
# Pass 2: propagate to all children (top-down)
# (deep trees: sys.setrecursionlimit(...) or convert to iterative)
def dfs1(u, parent):  # bottom-up: compute subtree sizes + root's answer
    for v in adj[u]:
        if v != parent:
            dfs1(v, u)
            count[u] += count[v]
            result[u] += result[v] + count[v]  # WHY: each node in v's subtree contributes 1 more distance

def dfs2(u, parent):  # top-down: derive child's answer from parent's
    for v in adj[u]:
        if v != parent:
            # WHY: moving root from u to v:
            # count[v] nodes get 1 closer, (n - count[v]) nodes get 1 farther
            result[v] = result[u] - count[v] + (n - count[v])
            dfs2(v, u)
```

---

### 12. Backtracking

**Template: Subsets**
```python
def backtrack(nums, start, current, result):
    result.append(current[:])  # WHY: every state is a valid subset
    for i in range(start, len(nums)):
        if i > start and nums[i] == nums[i - 1]:
            continue  # WHY: skip duplicates
        current.append(nums[i])
        backtrack(nums, i + 1, current, result)  # WHY: i+1 prevents reuse
        current.pop()  # WHY: undo choice (backtrack)
```

**Template: Permutations**
```python
def permute(nums, used, current, result):
    if len(current) == len(nums):
        result.append(current[:])
        return
    for i in range(len(nums)):
        if used[i]:
            continue
        if i > 0 and nums[i] == nums[i - 1] and not used[i - 1]:
            continue  # WHY: skip duplicate permutations
        used[i] = True
        current.append(nums[i])
        permute(nums, used, current, result)
        current.pop()
        used[i] = False
```

---

### 13. Dynamic Programming (Core Patterns)

**Template: LIS O(n log n)**
```python
from bisect import bisect_left

def lengthOfLIS(nums: list[int]) -> int:
    tails = []  # WHY: tails[i] = smallest tail element for LIS of length i+1
    for num in nums:
        # WHY: find first tail >= num (where num can extend or replace)
        i = bisect_left(tails, num)
        if i == len(tails):
            tails.append(num)  # WHY: extends longest LIS
        else:
            tails[i] = num  # WHY: makes existing LIS length achievable with smaller tail
    return len(tails)
```

**Template: Edit Distance**
```python
def minDistance(word1: str, word2: str) -> int:
    m, n = len(word1), len(word2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i  # WHY: delete all chars
    for j in range(n + 1):
        dp[0][j] = j  # WHY: insert all chars

    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if word1[i - 1] == word2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]  # WHY: chars match, no operation needed
            else:
                dp[i][j] = 1 + min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1])
                #                  replace          delete        insert
    return dp[m][n]
```

---

### 14. Design (LRU Cache)

**Template:**
```python
from collections import OrderedDict

class LRUCache:
    def __init__(self, cap: int):
        self.capacity = cap
        # WHY: OrderedDict = hash map + doubly linked list; O(1) move-to-end and eviction
        # (front of the order = least recently used, end = most recently used)
        self.cache = OrderedDict()

    def get(self, key: int) -> int:
        if key not in self.cache:
            return -1
        # WHY: move to end = most recently used
        self.cache.move_to_end(key)
        return self.cache[key]

    def put(self, key: int, value: int) -> None:
        if key in self.cache:
            self.cache.move_to_end(key)
            self.cache[key] = value
            return
        if len(self.cache) == self.capacity:
            # WHY: evict from front = least recently used
            self.cache.popitem(last=False)
        self.cache[key] = value
```

---

## COMPLEXITY CHEAT SHEET

| Algorithm | Time | Space | Signal |
|-----------|------|-------|--------|
| BFS/DFS | O(V+E) | O(V) | Shortest unweighted, components |
| Dijkstra | O((V+E)logV) | O(V) | Weighted non-negative |
| Bellman-Ford | O(VE) | O(V) | Negative edges, K stops |
| Union-Find | O(α(n))≈O(1) | O(n) | Dynamic connectivity |
| Topo Sort | O(V+E) | O(V) | Dependencies, ordering |
| Binary Search | O(log n) | O(1) | Monotonic predicate |
| Sweep Line | O(n log n) | O(n) | Max overlap, intervals |
| Prefix+HashMap | O(n) | O(n) | Subarray sum = k |
| Sliding Window | O(n) | O(k) | Contiguous + constraint |
| Monotonic Stack | O(n) | O(n) | Next/prev greater/smaller |
| LIS (patience) | O(n log n) | O(n) | Longest increasing |
| KMP | O(n+m) | O(m) | Pattern matching |
| Merge Sort | O(n log n) | O(n) | Stable sort, inversions |

---

## INTERVIEW EXECUTION

```
1. READ (2 min): Restate. Clarify edge cases. Ask about constraints.
2. THINK (5 min): Pattern → Approach → Complexity. Say it out loud.
3. CODE (25 min): Template first. Fill in details. Meaningful names.
4. TEST (5 min): Trace given example. Try empty/single/boundary.
5. OPTIMIZE (3 min): Only if asked. Usually: hashmap or binary search.
```

**When stuck**:
- "What data structure gives O(1) for [the bottleneck operation]?"
- "What if I sort first?"
- "Can I reduce this to a problem I know?"
- "What's the brute force? Where's the repeated work?"
