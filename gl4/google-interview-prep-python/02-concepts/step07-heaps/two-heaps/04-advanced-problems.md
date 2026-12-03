# Two Heaps - Advanced Problems

## Problem 1: Merge K Sorted Lists (LC 23)

**Problem**: Merge k sorted linked lists into one sorted list.

**Pattern**: Min-heap of k list heads.

```python
class Solution:
    def mergeKLists(self, lists: list[Optional[ListNode]]) -> Optional[ListNode]:
        # index i is a tie-breaker so ListNode objects are never compared
        pq = [(node.val, i, node) for i, node in enumerate(lists) if node]
        heapq.heapify(pq)

        dummy = ListNode(0)
        tail = dummy
        while pq:
            _, i, node = heapq.heappop(pq)
            tail.next = node
            tail = tail.next
            if tail.next:
                heapq.heappush(pq, (tail.next.val, i, tail.next))
        return dummy.next
```

---

## Problem 2: Course Schedule III (LC 630)

**Problem**: Take maximum courses, each with duration and deadline.

**Pattern**: Sort by deadline. Greedily take each course; if total time exceeds deadline, drop the longest course (max-heap).

```python
class Solution:
    def scheduleCourse(self, courses: list[list[int]]) -> int:
        courses.sort(key=lambda c: c[1])

        pq = []  # max-heap of durations taken (negated)
        time = 0
        for dur, last_day in courses:
            time += dur
            heapq.heappush(pq, -dur)
            if time > last_day:
                time += heapq.heappop(pq)  # popped value is negated
        return len(pq)
```

---

## Problem 3: Minimum Number of Refueling Stops (LC 871)

**Problem**: Start with fuel, stations along the way. Minimum stops to reach target.

**Pattern**: Greedy — pass stations, add their fuel to a max-heap. When fuel runs out, use the biggest available.

```python
class Solution:
    def minRefuelStops(self, target: int, startFuel: int, stations: list[list[int]]) -> int:
        pq = []  # max-heap of available fuel (negated)
        fuel, stops, i = startFuel, 0, 0
        pos = 0

        while pos + fuel < target:
            while i < len(stations) and stations[i][0] <= pos + fuel:
                heapq.heappush(pq, -stations[i][1])
                i += 1
            if not pq:
                return -1
            fuel += -heapq.heappop(pq)
            stops += 1
        return stops
```

---

## Problem 4: Trapping Rain Water II (LC 407)

**Problem**: 3D elevation map (matrix), compute trapped water.

**Pattern**: BFS from boundaries using min-heap (process lowest boundary first).

```python
class Solution:
    def trapRainWater(self, heightMap: list[list[int]]) -> int:
        m, n = len(heightMap), len(heightMap[0])
        pq = []
        visited = [[False] * n for _ in range(m)]

        for i in range(m):
            for j in range(n):
                if i == 0 or i == m - 1 or j == 0 or j == n - 1:
                    heapq.heappush(pq, (heightMap[i][j], i, j))
                    visited[i][j] = True

        water = 0
        dirs = [0, 1, 0, -1, 0]
        while pq:
            h, r, c = heapq.heappop(pq)
            for d in range(4):
                nr, nc = r + dirs[d], c + dirs[d + 1]
                if nr < 0 or nr >= m or nc < 0 or nc >= n or visited[nr][nc]:
                    continue
                visited[nr][nc] = True
                water += max(0, h - heightMap[nr][nc])
                heapq.heappush(pq, (max(h, heightMap[nr][nc]), nr, nc))
        return water
```

---

## Problem 5: Swim in Rising Water (LC 778)

**Problem**: Grid fills with water over time. Find minimum time to reach bottom-right.

**Pattern**: Modified Dijkstra with min-heap (time = max elevation along path).

```python
class Solution:
    def swimInWater(self, grid: list[list[int]]) -> int:
        n = len(grid)
        pq = [(grid[0][0], 0, 0)]
        visited = [[False] * n for _ in range(n)]
        visited[0][0] = True
        dirs = [0, 1, 0, -1, 0]

        while pq:
            t, r, c = heapq.heappop(pq)
            if r == n - 1 and c == n - 1:
                return t

            for d in range(4):
                nr, nc = r + dirs[d], c + dirs[d + 1]
                if nr < 0 or nr >= n or nc < 0 or nc >= n or visited[nr][nc]:
                    continue
                visited[nr][nc] = True
                heapq.heappush(pq, (max(t, grid[nr][nc]), nr, nc))
        return -1
```

---

## Problem 6: The Skyline Problem (LC 218)

**Problem**: Given buildings [left, right, height], output the skyline.

**Pattern**: Event-based sweep + max-heap (or SortedList multiset) for active heights.

```python
# pip install sortedcontainers; or use bisect.insort on a list
from sortedcontainers import SortedList

class Solution:
    def getSkyline(self, buildings: list[list[int]]) -> list[list[int]]:
        events = []
        for left, right, height in buildings:
            events.append((left, -height))   # start: negative height
            events.append((right, height))   # end: positive height
        events.sort()

        active = SortedList([0])  # multiset of active heights
        result = []
        prev_max = 0

        for x, h in events:
            if h < 0:
                active.add(-h)       # building starts
            else:
                active.remove(h)     # building ends (removes one occurrence)

            cur_max = active[-1]
            if cur_max != prev_max:
                result.append([x, cur_max])
                prev_max = cur_max
        return result
```
