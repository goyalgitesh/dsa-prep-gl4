# Interval Problems

## Overview

Interval problems are the bread and butter of greedy algorithms. The key decisions are:
- **Sort by start or end?** Depends on what you're optimizing.
- **Merge or select?** Are you combining overlapping intervals or choosing among them?
- **Sweep line?** When you need to track "active" intervals at any point.

---

## Problem 1: Merge Intervals (LC 56)

**Problem:** Given an array of intervals, merge all overlapping intervals.

**Greedy Insight:** Sort by start time. If current interval overlaps with previous, extend the end; otherwise, start a new group.

```python
class Solution:
    def merge(self, intervals: list[list[int]]) -> list[list[int]]:
        intervals.sort()
        merged: list[list[int]] = []

        for interval in intervals:
            # If merged is empty or no overlap with last merged interval
            if not merged or merged[-1][1] < interval[0]:
                merged.append(interval)
            else:
                # Overlap: extend the end
                merged[-1][1] = max(merged[-1][1], interval[1])
        return merged
```

**Complexity:** O(n log n) time, O(n) space  
**Why greedy works:** After sorting by start, we process intervals in order. Any interval that overlaps with the current merged interval must be merged (no benefit in keeping them separate). This is locally and globally optimal.

---

## Problem 2: Insert Interval (LC 57)

**Problem:** Insert a new interval into a sorted list of non-overlapping intervals (merge if necessary).

**Greedy Insight:** Three phases: add all intervals before newInterval, merge overlapping ones, add all intervals after.

```python
class Solution:
    def insert(self, intervals: list[list[int]], newInterval: list[int]) -> list[list[int]]:
        result: list[list[int]] = []
        i, n = 0, len(intervals)

        # Phase 1: Add all intervals that end before newInterval starts
        while i < n and intervals[i][1] < newInterval[0]:
            result.append(intervals[i])
            i += 1

        # Phase 2: Merge all overlapping intervals with newInterval
        while i < n and intervals[i][0] <= newInterval[1]:
            newInterval[0] = min(newInterval[0], intervals[i][0])
            newInterval[1] = max(newInterval[1], intervals[i][1])
            i += 1
        result.append(newInterval)

        # Phase 3: Add remaining intervals
        while i < n:
            result.append(intervals[i])
            i += 1

        return result
```

**Complexity:** O(n) time, O(n) space  
**Key observation:** Input is already sorted, so no need to re-sort.

---

## Problem 3: Non-overlapping Intervals (LC 435)

**Problem:** Given intervals, find the minimum number of intervals to remove so that the rest are non-overlapping.

**Greedy Insight:** This is equivalent to finding the maximum number of non-overlapping intervals (interval scheduling). Sort by end time, greedily select intervals that don't overlap.

```python
class Solution:
    def eraseOverlapIntervals(self, intervals: list[list[int]]) -> int:
        if not intervals:
            return 0

        # Sort by end time - key greedy choice
        intervals.sort(key=lambda a: a[1])

        kept = 1  # keep the first interval
        lastEnd = intervals[0][1]

        for i in range(1, len(intervals)):
            if intervals[i][0] >= lastEnd:  # no overlap
                kept += 1
                lastEnd = intervals[i][1]
            # else: skip this interval (remove it)

        return len(intervals) - kept
```

**Complexity:** O(n log n) time, O(1) extra space  
**Exchange argument:** If we keep an interval that ends later instead of one that ends earlier, we can always swap to the earlier-ending one without losing any future intervals.

---

## Problem 4: Minimum Number of Arrows to Burst Balloons (LC 452)

**Problem:** Balloons are represented as intervals on x-axis. An arrow shot at x bursts all balloons where x_start <= x <= x_end. Find minimum arrows needed.

**Greedy Insight:** Sort by end point. Shoot arrow at the end of the first balloon. This pops all balloons that overlap with the current position. Only need a new arrow when a balloon starts after current arrow position.

```python
class Solution:
    def findMinArrowShots(self, points: list[list[int]]) -> int:
        if not points:
            return 0

        # Sort by end point
        points.sort(key=lambda a: a[1])

        arrows = 1
        arrowPos = points[0][1]  # shoot at end of first balloon

        for i in range(1, len(points)):
            if points[i][0] > arrowPos:
                # This balloon is not burst by current arrow
                arrows += 1
                arrowPos = points[i][1]

        return arrows
```

**Complexity:** O(n log n) time, O(1) extra space  
**Note:** This is essentially the same as interval scheduling, but we count "groups" of overlapping intervals instead of keeping non-overlapping ones.

---

## Problem 5: Meeting Rooms II (LC 253)

**Problem:** Given meeting time intervals, find the minimum number of conference rooms required.

**Greedy Insight:** Use a sweep line approach or a min-heap. The minimum rooms needed equals the maximum number of overlapping meetings at any point.

### Solution 1: Sweep Line

```python
class Solution:
    def minMeetingRooms(self, intervals: list[list[int]]) -> int:
        events = []
        for interval in intervals:
            events.append((interval[0], 1))   # meeting starts
            events.append((interval[1], -1))  # meeting ends

        events.sort()

        maxRooms = current = 0
        for time, delta in events:
            current += delta
            maxRooms = max(maxRooms, current)
        return maxRooms
```

### Solution 2: Min-Heap (Priority Queue)

```python
import heapq

class Solution:
    def minMeetingRooms(self, intervals: list[list[int]]) -> int:
        intervals.sort()  # sort by start

        # Min-heap of end times (each entry = a room's current meeting end)
        pq: list[int] = []

        for interval in intervals:
            # If earliest ending room is free, reuse it
            if pq and pq[0] <= interval[0]:
                heapq.heappop(pq)
            heapq.heappush(pq, interval[1])

        return len(pq)
```

**Complexity:** O(n log n) time, O(n) space  
**Why greedy:** At each meeting start, we greedily assign the room that frees up earliest. If no room is free, we add a new one.

---

## Problem 6: Car Pooling (LC 1094)

**Problem:** A vehicle with `capacity` seats picks up and drops off passengers along a route. trips[i] = [numPassengers, from, to]. Return true if it's possible to pick up all passengers.

**Greedy Insight:** Sweep line - track passenger changes at each location. At no point should passengers exceed capacity.

```python
class Solution:
    def carPooling(self, trips: list[list[int]], capacity: int) -> bool:
        # Since locations are bounded (0 to 1000), use a difference array
        diff = [0] * 1001

        for trip in trips:
            diff[trip[1]] += trip[0]   # pick up
            diff[trip[2]] -= trip[0]   # drop off

        passengers = 0
        for i in range(1001):
            passengers += diff[i]
            if passengers > capacity:
                return False
        return True
```

**Alternative: Event-based (for larger coordinate range)**

```python
class Solution:
    def carPooling(self, trips: list[list[int]], capacity: int) -> bool:
        events: dict[int, int] = {}  # location -> passenger change

        for trip in trips:
            events[trip[1]] = events.get(trip[1], 0) + trip[0]
            events[trip[2]] = events.get(trip[2], 0) - trip[0]

        passengers = 0
        for loc in sorted(events):  # dict is unordered by key, so iterate in sorted order (like std::map)
            passengers += events[loc]
            if passengers > capacity:
                return False
        return True
```

**Complexity:** O(n log n) time with map, O(n) time with array  
**Why greedy:** We process events in order and check constraints at each point - no backtracking needed.

---

## Problem 7: Meeting Rooms (LC 252) - Prerequisite

**Problem:** Given meeting intervals, determine if a person can attend all meetings (no overlaps).

**Greedy Insight:** Sort by start time. If any meeting starts before the previous one ends, there's a conflict.

```python
class Solution:
    def canAttendMeetings(self, intervals: list[list[int]]) -> bool:
        intervals.sort()

        for i in range(1, len(intervals)):
            if intervals[i][0] < intervals[i - 1][1]:
                return False
        return True
```

**Complexity:** O(n log n) time, O(1) extra space

---

## Problem 8: Employee Free Time (LC 759)

**Problem:** Given a list of schedules for each employee (list of non-overlapping intervals sorted by start), find common free time intervals for all employees.

**Greedy Insight:** Merge all intervals across all employees, then find gaps between merged intervals.

```python
# Definition for an Interval.
class Interval:
    def __init__(self, start: int = 0, end: int = 0):
        self.start = start
        self.end = end


class Solution:
    def employeeFreeTime(self, schedule: list[list[Interval]]) -> list[Interval]:
        # Collect all intervals
        all_ = []
        for emp in schedule:
            for interval in emp:
                all_.append(interval)

        # Sort by start time
        all_.sort(key=lambda a: a.start)

        # Find gaps between merged intervals
        result: list[Interval] = []
        end = all_[0].end

        for i in range(1, len(all_)):
            if all_[i].start > end:
                # Gap found
                result.append(Interval(end, all_[i].start))
            end = max(end, all_[i].end)

        return result
```

**Alternative: Min-heap approach (more efficient for large inputs)**

```python
import heapq

class Solution:
    def employeeFreeTime(self, schedule: list[list[Interval]]) -> list[Interval]:
        # Min-heap: (start, employee_idx, interval_idx)  -- tuples compare by start first
        pq: list[tuple[int, int, int]] = []

        # Push first interval of each employee
        for i in range(len(schedule)):
            heapq.heappush(pq, (schedule[i][0].start, i, 0))

        result: list[Interval] = []
        prevEnd = pq[0][0]  # will be updated

        # Process intervals in order of start time
        # We need to track the running max end
        prevEnd = float('-inf')

        # Actually, let's flatten and sort for clarity
        all_ = []
        for emp in schedule:
            for iv in emp:
                all_.append(iv)
        all_.sort(key=lambda a: a.start)

        maxEnd = all_[0].end
        for i in range(1, len(all_)):
            if all_[i].start > maxEnd:
                result.append(Interval(maxEnd, all_[i].start))
            maxEnd = max(maxEnd, all_[i].end)
        return result
```

**Complexity:** O(n log n) time where n = total intervals, O(n) space  
**Why greedy:** Once sorted, we greedily merge and identify gaps in a single pass.

---

## Summary Table

| Problem | Sort By | Key Insight | Time |
|---------|---------|-------------|------|
| Merge Intervals | Start | Extend end if overlap | O(n log n) |
| Insert Interval | Already sorted | Three phases | O(n) |
| Non-overlapping | End | Interval scheduling = max keep | O(n log n) |
| Burst Balloons | End | Same as interval scheduling | O(n log n) |
| Meeting Rooms II | Start (+ heap) | Max concurrent = min rooms | O(n log n) |
| Car Pooling | Location events | Difference array/sweep | O(n) or O(n log n) |
| Meeting Rooms | Start | Check adjacent overlaps | O(n log n) |
| Employee Free Time | Start | Merge all, find gaps | O(n log n) |

## Pattern Recognition

- "Merge overlapping" -> Sort by start, extend end
- "Maximum non-overlapping" -> Sort by end, select greedily
- "Minimum to remove for non-overlapping" -> n - max_non_overlapping
- "Minimum groups/rooms" -> Sweep line or sort + heap
- "Find free gaps" -> Merge all, report gaps
