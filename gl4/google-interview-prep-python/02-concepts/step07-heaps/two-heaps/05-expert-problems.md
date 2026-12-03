# Two Heaps - Expert Problems

## Problem 1: Find Median from Data Stream with Follow-ups

### Follow-up: What if numbers are in range [0, 100]?
Use counting sort / bucket approach instead of heaps:
```python
class MedianFinder:
    def __init__(self):
        self.count = [0] * 101
        self.total = 0

    def addNum(self, num: int) -> None:
        self.count[num] += 1
        self.total += 1

    def findMedian(self) -> float:
        target1, target2 = (self.total + 1) // 2, (self.total + 2) // 2
        s, m1, m2 = 0, -1, -1
        for i in range(101):
            s += self.count[i]
            if m1 < 0 and s >= target1:
                m1 = i
            if m2 < 0 and s >= target2:
                m2 = i
        return (m1 + m2) / 2
```

### Follow-up: What if 99% of numbers are in [0, 100]?
Use bucket for [0, 100], two overflow lists (below/above) sorted or in heaps.

---

## Problem 2: Maximum Frequency Stack (LC 895)

**Problem**: Push, pop most frequent (LIFO on ties).

**Pattern**: Group elements by frequency level. Max-heap (or stack of stacks) for O(1) pop.

```python
class FreqStack:
    def __init__(self):
        self.freq = defaultdict(int)
        self.group = defaultdict(list)  # freq -> stack of values
        self.max_freq = 0

    def push(self, val: int) -> None:
        self.freq[val] += 1
        f = self.freq[val]
        self.max_freq = max(self.max_freq, f)
        self.group[f].append(val)

    def pop(self) -> int:
        val = self.group[self.max_freq].pop()
        if not self.group[self.max_freq]:
            self.max_freq -= 1
        self.freq[val] -= 1
        return val
```

---

## Problem 3: Minimum Deviation in Array (LC 1675)

**Problem**: Minimize max - min after operations (double odd, halve even).

**Pattern**: Maximize all odds first (double once), then use max-heap to reduce max.

```python
class Solution:
    def minimumDeviation(self, nums: list[int]) -> int:
        pq = []  # max-heap (negated)
        min_val = math.inf
        for n in nums:
            val = n * 2 if n % 2 else n
            heapq.heappush(pq, -val)
            min_val = min(min_val, val)

        result = -pq[0] - min_val
        while -pq[0] % 2 == 0:
            top = -heapq.heappop(pq)
            top //= 2
            min_val = min(min_val, top)
            heapq.heappush(pq, -top)
            result = min(result, -pq[0] - min_val)
        return result
```

---

## Problem 4: Process Tasks Using Servers (LC 1882)

**Problem**: Assign tasks to servers. Free servers sorted by (weight, index), busy servers by available time.

```python
class Solution:
    def assignTasks(self, servers: list[int], tasks: list[int]) -> list[int]:
        # free: (weight, index)
        free = [(w, i) for i, w in enumerate(servers)]
        heapq.heapify(free)
        # busy: (available_time, index)  -- Python ints don't overflow, no long needed
        busy = []

        result = [0] * len(tasks)
        for t in range(len(tasks)):
            while busy and busy[0][0] <= t:
                idx = heapq.heappop(busy)[1]
                heapq.heappush(free, (servers[idx], idx))

            if free:
                w, idx = heapq.heappop(free)
                result[t] = idx
                heapq.heappush(busy, (t + tasks[t], idx))
            else:
                time, idx = heapq.heappop(busy)
                result[t] = idx
                heapq.heappush(busy, (time + tasks[t], idx))
        return result
```

---

## Problem 5: Minimum Cost to Connect Sticks (LC 1167)

**Problem**: Cost to connect two sticks = sum of lengths. Minimize total cost.

**Pattern**: Always connect two smallest → min-heap (Huffman coding).

```python
class Solution:
    def connectSticks(self, sticks: list[int]) -> int:
        pq = list(sticks)
        heapq.heapify(pq)
        cost = 0
        while len(pq) > 1:
            a = heapq.heappop(pq)
            b = heapq.heappop(pq)
            cost += a + b
            heapq.heappush(pq, a + b)
        return cost
```
