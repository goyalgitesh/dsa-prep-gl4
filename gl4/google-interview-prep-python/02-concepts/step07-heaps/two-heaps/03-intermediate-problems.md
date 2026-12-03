# Two Heaps - Intermediate Problems

## Problem 1: Task Scheduler (LC 621)

**Problem**: Execute tasks with cooldown n between same tasks. Find minimum intervals.

**Pattern**: Max-heap for most frequent tasks + cooldown queue.

```python
class Solution:
    def leastInterval(self, tasks: list[str], n: int) -> int:
        freq = Counter(tasks)

        pq = [-f for f in freq.values()]  # max-heap via negation
        heapq.heapify(pq)

        time = 0
        cooldown = deque()  # (remaining_count, available_time)

        while pq or cooldown:
            time += 1
            if pq:
                count = -heapq.heappop(pq) - 1
                if count > 0:
                    cooldown.append((count, time + n))
            if cooldown and cooldown[0][1] == time:
                heapq.heappush(pq, -cooldown.popleft()[0])
        return time
```

---

## Problem 2: Reorganize String (LC 767)

**Problem**: Rearrange string so no two adjacent chars are the same.

**Pattern**: Max-heap by frequency. Always place most frequent, then swap with previous.

```python
class Solution:
    def reorganizeString(self, s: str) -> str:
        freq = Counter(s)

        pq = [(-cnt, ch) for ch, cnt in freq.items()]  # max-heap by count
        heapq.heapify(pq)

        result = []
        while pq:
            cnt1, ch1 = heapq.heappop(pq)
            cnt1 = -cnt1
            if not result or result[-1] != ch1:
                result.append(ch1)
                if cnt1 > 1:
                    heapq.heappush(pq, (-(cnt1 - 1), ch1))
            else:
                if not pq:
                    return ""
                cnt2, ch2 = heapq.heappop(pq)
                cnt2 = -cnt2
                result.append(ch2)
                if cnt2 > 1:
                    heapq.heappush(pq, (-(cnt2 - 1), ch2))
                heapq.heappush(pq, (-cnt1, ch1))
        return "".join(result)
```

---

## Problem 3: Minimum Cost to Hire K Workers (LC 857)

**Problem**: Each worker has quality and minimum wage expectation. Pay proportional to quality. Hire exactly k workers minimizing total cost.

**Pattern**: Sort by wage/quality ratio. For each worker as the "rate setter", use max-heap to pick k cheapest qualities.

```python
class Solution:
    def mincostToHireWorkers(self, quality: list[int], wage: list[int], k: int) -> float:
        n = len(quality)
        order = sorted(range(n), key=lambda i: wage[i] / quality[i])

        pq = []  # max-heap of qualities (negated)
        quality_sum = 0
        result = math.inf

        for idx in order:
            rate = wage[idx] / quality[idx]
            heapq.heappush(pq, -quality[idx])
            quality_sum += quality[idx]

            if len(pq) > k:
                quality_sum += heapq.heappop(pq)  # popped value is negated
            if len(pq) == k:
                result = min(result, rate * quality_sum)
        return result
```

---

## Problem 4: Smallest Range Covering Elements from K Lists (LC 632)

**Problem**: Find smallest range that includes at least one element from each of k sorted lists.

**Pattern**: K-way merge with min-heap + track current max.

```python
class Solution:
    def smallestRange(self, nums: list[list[int]]) -> list[int]:
        # heap entries: (value, list index, element index)
        pq = []
        cur_max = -math.inf
        for i in range(len(nums)):
            heapq.heappush(pq, (nums[i][0], i, 0))
            cur_max = max(cur_max, nums[i][0])

        result = [-10**5, 10**5]
        while True:
            cur_min, i, j = heapq.heappop(pq)

            if cur_max - cur_min < result[1] - result[0]:
                result = [cur_min, cur_max]

            j += 1
            if j == len(nums[i]):
                break
            heapq.heappush(pq, (nums[i][j], i, j))
            cur_max = max(cur_max, nums[i][j])
        return result
```

---

## Problem 5: Meeting Rooms III (LC 2402)

**Problem**: n rooms, assign meetings to lowest-numbered available room. If none free, wait for earliest end. Return most-used room.

**Pattern**: Min-heap for available rooms + min-heap for busy rooms (end_time, room).

```python
class Solution:
    def mostBooked(self, n: int, meetings: list[list[int]]) -> int:
        meetings.sort()
        available = list(range(n))  # min-heap of room ids (already a valid heap)
        busy = []  # min-heap of (end_time, room)
        count = [0] * n

        for start, end in meetings:
            dur = end - start

            while busy and busy[0][0] <= start:
                heapq.heappush(available, heapq.heappop(busy)[1])

            if available:
                room = heapq.heappop(available)
                heapq.heappush(busy, (start + dur, room))
                count[room] += 1
            else:
                end_time, room = heapq.heappop(busy)
                heapq.heappush(busy, (end_time + dur, room))
                count[room] += 1
        return count.index(max(count))  # first (smallest) room with max count
```

---

## Problem 6: Maximum Performance of a Team (LC 1383)

**Problem**: Pick at most k engineers. Performance = sum(speed) × min(efficiency).

**Pattern**: Sort by efficiency descending. Iterate: each engineer sets the min efficiency. Use min-heap to keep k best speeds.

```python
class Solution:
    def maxPerformance(self, n: int, speed: list[int], efficiency: list[int], k: int) -> int:
        order = sorted(range(n), key=lambda i: -efficiency[i])

        pq = []  # min-heap of speeds
        speed_sum = result = 0  # Python ints don't overflow (C++ needed long)

        for idx in order:
            heapq.heappush(pq, speed[idx])
            speed_sum += speed[idx]
            if len(pq) > k:
                speed_sum -= heapq.heappop(pq)
            result = max(result, speed_sum * efficiency[idx])
        return result % (10**9 + 7)
```
