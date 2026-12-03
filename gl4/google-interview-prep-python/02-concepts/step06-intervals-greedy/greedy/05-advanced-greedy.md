# Advanced Greedy Problems (Hard)

## Overview

These problems combine greedy with more complex data structures (heaps, sorted sets) or require non-obvious greedy insights. They frequently appear in Google L4+ interviews as the "hard" portion.

---

## Problem 1: Candy (LC 135)

**Problem:** n children with ratings. Each gets >= 1 candy. Higher rating than neighbor means more candy. Minimize total.

**Advanced Insight:** The two-pass approach is elegant, but understanding WHY it works requires seeing that each constraint (left neighbor, right neighbor) is independent and the answer is their pointwise maximum.

```python
class Solution:
    def candy(self, ratings: list[int]) -> int:
        n = len(ratings)
        candies = [1] * n

        # Pass 1: Left to right - satisfy right-neighbor constraint
        for i in range(1, n):
            if ratings[i] > ratings[i - 1]:
                candies[i] = candies[i - 1] + 1

        # Pass 2: Right to left - satisfy left-neighbor constraint
        for i in range(n - 2, -1, -1):
            if ratings[i] > ratings[i + 1]:
                candies[i] = max(candies[i], candies[i + 1] + 1)

        return sum(candies)
```

**O(1) space solution (single pass with slope counting):**

```python
class Solution:
    def candy(self, ratings: list[int]) -> int:
        n = len(ratings)
        if n <= 1:
            return n

        candies = 0
        up = down = peak = 0

        for i in range(1, n):
            if ratings[i] > ratings[i - 1]:
                up += 1
                down = 0
                peak = up
                candies += 1 + up
            elif ratings[i] < ratings[i - 1]:
                up = 0
                down += 1
                # If descending sequence exceeds peak, peak needs extra candy
                candies += 1 + down + (-1 if down > peak else 0)
                # Correction: standard formula
            else:
                peak = up = down = 0
                candies += 1

        return candies + 1  # +1 for first child
```

**Complexity:** O(n) time, O(n) space for two-pass; O(n) time, O(1) space for slope counting  
**Proof of correctness:** Each pass computes the minimum candies satisfying one directional constraint. The pointwise maximum satisfies both simultaneously and is minimal (any less would violate at least one constraint).

---

## Problem 2: Set Intersection Size At Least Two (LC 757)

**Problem:** Given intervals, find the smallest set of integers S such that for every interval [a,b], |S intersection [a,b]| >= 2.

**Greedy Insight:** Sort by end point (ties broken by start descending). For each interval, greedily add points at the rightmost positions that aren't already covered.

```python
class Solution:
    def intersectionSizeTwo(self, intervals: list[list[int]]) -> int:
        # Sort by end ascending, then by start descending (for ties)
        intervals.sort(key=lambda a: (a[1], -a[0]))

        # Track the two largest points in our set
        p1, p2 = -1, -1  # p1 < p2 (second largest, largest)
        result = 0

        for interval in intervals:
            lo, hi = interval[0], interval[1]

            if lo > p2:
                # Neither point is in this interval, add two new points
                p1 = hi - 1
                p2 = hi
                result += 2
            elif lo > p1:
                # Only p2 is in this interval, add one more point
                p1 = p2
                p2 = hi
                result += 1
            # else: both p1 and p2 are in this interval, already satisfied

        return result
```

**Complexity:** O(n log n) time, O(1) extra space  
**Why greedy works:** By sorting by end and placing points as far right as possible, we maximize overlap with future intervals. The exchange argument: moving a point left can only reduce future coverage.

---

## Problem 3: Minimum Time to Complete All Tasks (LC 2589)

**Problem:** Tasks with [start, end, duration]. Computer can be on/off at each second. Task i needs the computer on for duration[i] seconds within [start_i, end_i]. Minimize total seconds the computer is on.

**Greedy Insight:** Sort by end time. For each task, reuse already-on seconds, then turn on additional seconds as late as possible (rightmost first) within the task's window.

```python
class Solution:
    def findMinimumTime(self, tasks: list[list[int]]) -> int:
        # Sort by end time
        tasks.sort(key=lambda a: a[1])

        # Track which seconds are "on" (up to 2000 based on constraints)
        on = [False] * 2001

        for task in tasks:
            start, end, dur = task[0], task[1], task[2]

            # Count already-on seconds in [start, end]
            already = 0
            for t in range(start, end + 1):
                if on[t]:
                    already += 1

            # Need (dur - already) more seconds, add from right
            need = dur - already
            t = end
            while t >= start and need > 0:
                if not on[t]:
                    on[t] = True
                    need -= 1
                t -= 1

        return sum(on)
```

**Optimized with segment tree for large ranges (interview discussion point):**

For larger constraints, use a segment tree with lazy propagation to:
- Query the number of "on" seconds in a range
- Mark seconds as "on" from the right

**Complexity:** O(n * T) for brute force where T = max time; O(n log T) with segment tree  
**Why greedy works:** Sorting by end time and filling from the right maximizes reuse for future tasks (whose ranges extend further right).

---

## Problem 4: IPO (LC 502)

**Problem:** Start with capital W. Can do at most k projects. Each project i has profit[i] and minimum capital capital[i]. Maximize final capital.

**Greedy Insight:** At each step, among all affordable projects (capital[i] <= current capital), pick the one with maximum profit. Use a min-heap for unlocking and a max-heap for selection.

```python
import heapq

class Solution:
    def findMaximizedCapital(self, k: int, w: int, profits: list[int], capital: list[int]) -> int:
        n = len(profits)

        # Pair and sort by capital requirement
        projects = sorted(zip(capital, profits))

        # Max-heap of profits of available projects (negated for heapq)
        available: list[int] = []
        idx = 0

        for _ in range(k):
            # Unlock all affordable projects
            while idx < n and projects[idx][0] <= w:
                heapq.heappush(available, -projects[idx][1])
                idx += 1

            if not available:
                break  # can't do any more projects

            # Greedy: pick most profitable available project
            w += -heapq.heappop(available)

        return w
```

**Complexity:** O(n log n) time, O(n) space  
**Why greedy works:** Adding the maximum profit to our capital is always optimal because:
1. Capital only increases, so anything affordable now stays affordable.
2. A project's profit doesn't change, so the most profitable one now is the best use of this "turn."
3. Doing a more profitable project first only unlocks more future projects (never fewer).

---

## Problem 5: Minimum Number of Refueling Stops (LC 871)

**Problem:** Car starts with fuel `startFuel`, needs to reach `target`. Stations at positions with fuel amounts. Find minimum stops, or -1 if impossible.

**Greedy Insight:** Drive as far as possible. When stuck, retroactively refuel at the station (among those passed) that gives the most fuel. Use a max-heap of passed stations' fuel.

```python
import heapq

class Solution:
    def minRefuelStops(self, target: int, startFuel: int, stations: list[list[int]]) -> int:
        # Max-heap of fuel amounts from passed stations (negated for heapq)
        pq: list[int] = []

        fuel = startFuel
        stops = 0
        prev = 0  # previous position

        for i in range(len(stations) + 1):
            currPos = target if i == len(stations) else stations[i][0]
            fuel -= (currPos - prev)

            # While we can't reach current position, refuel from best passed station
            while fuel < 0 and pq:
                fuel += -heapq.heappop(pq)
                stops += 1

            if fuel < 0:
                return -1  # can't reach even with all refuels

            if i < len(stations):
                heapq.heappush(pq, -stations[i][1])  # add this station's fuel to available
            prev = currPos

        return stops
```

**Complexity:** O(n log n) time, O(n) space  
**Why greedy works:** The order of refueling doesn't matter (fuel is fuel regardless of when we "decide" to take it). By always choosing the largest available fuel, we minimize the number of stops needed.

**Exchange argument:** If OPT uses station A (less fuel) before station B (more fuel), swapping them still works (we have at least as much fuel at every point) and uses the same number of stops. So the greedy ordering (largest first) is at least as good.

---

## Problem 6: Maximum Performance of a Team (LC 1383)

**Problem:** n engineers with speed[i] and efficiency[i]. Select at most k engineers. Performance = sum(speed of selected) * min(efficiency of selected). Maximize performance.

**Greedy Insight:** Sort by efficiency descending. For each engineer as the "minimum efficiency," maintain the top-k speeds using a min-heap. If heap exceeds k, remove the smallest speed.

```python
import heapq

class Solution:
    def maxPerformance(self, n: int, speed: list[int], efficiency: list[int], k: int) -> int:
        engineers = [(efficiency[i], speed[i]) for i in range(n)]

        # Sort by efficiency descending
        engineers.sort(reverse=True)

        # Min-heap of speeds in current team
        pq: list[int] = []
        speedSum = 0  # Python ints don't overflow (C++ needed long long)
        maxPerf = 0

        for eff, spd in engineers:
            heapq.heappush(pq, spd)
            speedSum += spd

            if len(pq) > k:
                speedSum -= heapq.heappop(pq)

            # Current engineer has minimum efficiency in the group
            maxPerf = max(maxPerf, speedSum * eff)

        return maxPerf % (10**9 + 7)
```

**Complexity:** O(n log n) time (sort) + O(n log k) time (heap operations), O(n) space  
**Why greedy works:** By iterating in decreasing efficiency order, each engineer we consider has the minimum efficiency. We greedily maintain the k largest speeds to maximize the product. No need to consider subsets where the minimum efficiency is someone other than the current engineer (earlier iterations covered those cases).

---

## Summary of Advanced Techniques

| Problem | Key Technique | Why It's Hard |
|---------|--------------|---------------|
| Candy | Two-pass / slope counting | Non-obvious that max of two passes is optimal |
| Set Intersection | Track rightmost points | Requires careful invariant maintenance |
| Min Time Tasks | Fill from right, sort by end | Greedy reuse + placement strategy |
| IPO | Sort + two heaps | Unlock mechanism with ordering |
| Refueling Stops | Retroactive greedy with max-heap | Deferred decision making |
| Max Performance | Sort by efficiency + top-k speeds | Two-dimensional optimization |

## Common Themes in Hard Greedy

1. **Deferred decisions:** Don't decide now; collect options and decide retroactively (Refueling Stops).
2. **Fix one dimension, optimize the other:** Sort by one criterion, use a heap for the other (Max Performance, IPO).
3. **Multi-pass:** When one pass can't satisfy all constraints, use multiple passes with different objectives (Candy).
4. **Place at boundary:** When choosing where to place something, boundaries (rightmost, leftmost) are optimal (Set Intersection, Min Time).
