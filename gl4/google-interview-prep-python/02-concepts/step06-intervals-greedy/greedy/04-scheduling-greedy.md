# Scheduling Greedy Problems

## Overview

Scheduling problems involve assigning tasks to time slots, processors, or resources. The greedy approach typically involves:
- Prioritizing by frequency, deadline, or duration
- Using heaps to track "most urgent" tasks
- Cooldown/separation constraints

---

## Problem 1: Task Scheduler (LC 621)

**Problem:** Given tasks (characters) and cooldown period n, find minimum intervals (including idle) to execute all tasks. Same tasks must be separated by at least n intervals.

**Greedy Insight:** The most frequent task dictates the structure. Arrange the most frequent task first, fill gaps with other tasks.

```python
class Solution:
    def leastInterval(self, tasks: list[str], n: int) -> int:
        freq = [0] * 26
        for t in tasks:
            freq[ord(t) - ord('A')] += 1

        maxFreq = max(freq)
        # Count how many tasks have max frequency
        maxCount = freq.count(maxFreq)

        # Formula: (maxFreq - 1) * (n + 1) + maxCount
        # The "frame" has (maxFreq-1) full blocks of size (n+1), plus final partial block
        result = (maxFreq - 1) * (n + 1) + maxCount

        # But if we have enough tasks to fill all gaps, answer is just total tasks
        return max(result, len(tasks))
```

**Alternative: Simulation with max-heap**

```python
import heapq

class Solution:
    def leastInterval(self, tasks: list[str], n: int) -> int:
        freq = [0] * 26
        for t in tasks:
            freq[ord(t) - ord('A')] += 1

        pq: list[int] = []  # max-heap of frequencies (stored negated, heapq is a min-heap)
        for f in freq:
            if f > 0:
                heapq.heappush(pq, -f)

        time = 0
        while pq:
            temp: list[int] = []
            cycle = n + 1  # one full cycle length

            for i in range(cycle):
                if pq:
                    top = -heapq.heappop(pq)
                    if top > 1:
                        temp.append(top - 1)
                time += 1
                if not pq and not temp:
                    break  # all done

            for f in temp:
                heapq.heappush(pq, -f)
        return time
```

**Complexity:** O(n) for formula, O(m log 26) = O(m) for simulation where m = total tasks  
**Why greedy works:** Processing the most frequent task first minimizes idle time. Any other ordering would create more gaps.

---

## Problem 2: Reorganize String (LC 767)

**Problem:** Rearrange string so no two adjacent characters are the same. Return "" if impossible.

**Greedy Insight:** Always place the most frequent character next, alternating with others. Impossible only if max frequency > (n+1)/2.

```python
import heapq

class Solution:
    def reorganizeString(self, s: str) -> str:
        freq = [0] * 26
        for c in s:
            freq[ord(c) - ord('a')] += 1

        n = len(s)
        maxFreq = max(freq)
        if maxFreq > (n + 1) // 2:
            return ""

        # Max-heap of (frequency, character): negate both so heapq (min-heap) pops the largest
        pq: list[tuple[int, int]] = []
        for i in range(26):
            if freq[i] > 0:
                heapq.heappush(pq, (-freq[i], -(ord('a') + i)))

        result: list[str] = []
        while len(pq) >= 2:
            nf1, nc1 = heapq.heappop(pq)
            nf2, nc2 = heapq.heappop(pq)
            f1, c1 = -nf1, chr(-nc1)
            f2, c2 = -nf2, chr(-nc2)

            result.append(c1)
            result.append(c2)

            if f1 > 1:
                heapq.heappush(pq, (-(f1 - 1), nc1))
            if f2 > 1:
                heapq.heappush(pq, (-(f2 - 1), nc2))

        if pq:
            result.append(chr(-pq[0][1]))

        return "".join(result)
```

**Complexity:** O(n log 26) = O(n) time, O(n) space  
**Why greedy works:** Always placing the most frequent character next ensures we "use up" high-frequency characters as fast as possible, preventing them from being forced adjacent.

---

## Problem 3: Longest Happy String (LC 1405)

**Problem:** Given counts of 'a', 'b', 'c', construct the longest string such that no character appears more than twice consecutively.

**Greedy Insight:** Always pick the character with highest remaining count, unless it would create three in a row. In that case, pick the second highest.

```python
import heapq

class Solution:
    def longestDiverseString(self, a: int, b: int, c: int) -> str:
        # Max-heap: (count, character) -- store (-count, -ord) so heapq pops the largest
        pq: list[tuple[int, int]] = []
        if a > 0:
            heapq.heappush(pq, (-a, -ord('a')))
        if b > 0:
            heapq.heappush(pq, (-b, -ord('b')))
        if c > 0:
            heapq.heappush(pq, (-c, -ord('c')))

        result: list[str] = []

        while pq:
            ncnt1, nch1 = heapq.heappop(pq)
            cnt1, ch1 = -ncnt1, chr(-nch1)

            ln = len(result)
            # Check if last two chars are same as current
            if ln >= 2 and result[ln - 1] == ch1 and result[ln - 2] == ch1:
                # Can't use ch1, try second most frequent
                if not pq:
                    break

                ncnt2, nch2 = heapq.heappop(pq)
                cnt2, ch2 = -ncnt2, chr(-nch2)
                result.append(ch2)
                if cnt2 > 1:
                    heapq.heappush(pq, (-(cnt2 - 1), nch2))
                heapq.heappush(pq, (-cnt1, nch1))  # put ch1 back
            else:
                result.append(ch1)
                if cnt1 > 1:
                    heapq.heappush(pq, (-(cnt1 - 1), nch1))

        return "".join(result)
```

**Complexity:** O(a + b + c) time, O(1) extra space (heap has at most 3 elements)  
**Why greedy works:** Using the most frequent character minimizes "waste." Only when forced (three in a row) do we use a less frequent character.

---

## Problem 4: Meeting Scheduler (LC 1229)

**Problem:** Given availability slots for two people, find the first time slot of given duration that works for both.

**Greedy Insight:** Sort both schedules, use two pointers to find the first overlap of sufficient duration.

```python
class Solution:
    def minAvailableDuration(self, slots1: list[list[int]],
                             slots2: list[list[int]],
                             duration: int) -> list[int]:
        slots1.sort()
        slots2.sort()

        i = j = 0
        while i < len(slots1) and j < len(slots2):
            # Find overlap
            start = max(slots1[i][0], slots2[j][0])
            end = min(slots1[i][1], slots2[j][1])

            if end - start >= duration:
                return [start, start + duration]

            # Advance the pointer with earlier end time
            if slots1[i][1] < slots2[j][1]:
                i += 1
            else:
                j += 1
        return []
```

**Complexity:** O(m log m + n log n) time, O(1) extra space  
**Why greedy works:** We process intervals in chronological order and take the first valid overlap. Earlier overlaps cannot be beaten by later ones (we want the "first" time slot).

---

## Problem 5: The Latest Time to Catch a Bus (LC 2332)

**Problem:** Given bus departure times and passenger arrival times (each bus has capacity), find the latest time you can arrive and still catch a bus. You cannot arrive at the same time as another passenger.

**Greedy Insight:** Simulate the boarding process, then work backwards from the last bus to find the latest valid arrival time.

```python
class Solution:
    def latestTimeCatchTheBus(self, buses: list[int], passengers: list[int], capacity: int) -> int:
        buses.sort()
        passengers.sort()

        j = 0  # passenger pointer
        lastBoarded = -1

        for i in range(len(buses)):
            cap = capacity
            while j < len(passengers) and passengers[j] <= buses[i] and cap > 0:
                lastBoarded = j
                j += 1
                cap -= 1

            # For last bus, check if there's still capacity
            if i == len(buses) - 1:
                if cap > 0:
                    # There's space: arrive at bus departure time
                    ans = buses[i]
                else:
                    # Full: arrive just before the last person who boarded this bus
                    ans = passengers[j - 1]

                # Find latest time that doesn't conflict with any passenger
                passengerSet = set(passengers)
                while ans in passengerSet:
                    ans -= 1
                return ans
        return -1  # shouldn't reach here
```

**Optimized version without set:**

```python
class Solution:
    def latestTimeCatchTheBus(self, buses: list[int], passengers: list[int], capacity: int) -> int:
        buses.sort()
        passengers.sort()

        pSet = set(passengers)

        j = 0
        cap = 0

        for bus in buses:
            cap = capacity
            while j < len(passengers) and passengers[j] <= bus and cap > 0:
                j += 1
                cap -= 1

        # Start candidate: if bus has space, arrive at last bus time; else arrive before last boarded
        ans = buses[-1] if cap > 0 else passengers[j - 1]

        # Decrease until no conflict
        while ans in pSet:
            ans -= 1
        return ans
```

**Complexity:** O((n + m) log(n + m)) time, O(m) space  
**Why greedy works:** We want the latest possible time, so we start from the best case and work backwards only when necessary.

---

## Problem 6: Divide Array in Sets of K Consecutive Numbers (LC 846)

**Problem:** Given an array and k, return true if you can divide it into sets of k consecutive numbers.

**Greedy Insight:** Process from smallest number. For each unused smallest number, try to form a group of k consecutive values.

```python
from collections import Counter

class Solution:
    def isPossibleDivide(self, nums: list[int], k: int) -> bool:
        if len(nums) % k != 0:
            return False

        count = Counter(nums)

        # iterate keys in sorted order (like std::map); snapshot since we mutate counts
        for num in sorted(count):
            cnt = count[num]
            if cnt > 0:
                # Need to form 'cnt' groups starting from 'num'
                for i in range(k - 1, -1, -1):
                    count[num + i] -= cnt
                    if count[num + i] < 0:
                        return False
        return True
```

**Complexity:** O(n log n) time (due to map), O(n) space  
**Why greedy works:** The smallest number must start some group. There's no benefit in delaying it. If it can't form a valid group, the answer is impossible.

---

## Problem 7: Maximum Number of Events That Can Be Attended (LC 1353)

**Problem:** Given events [startDay, endDay], attend at most one event per day. Maximize events attended.

**Greedy Insight:** For each day, among all available events, attend the one that ends soonest (earliest deadline first). Use a min-heap on end day.

```python
import heapq

class Solution:
    def maxEvents(self, events: list[list[int]]) -> int:
        events.sort()  # sort by start day

        pq: list[int] = []  # min-heap of end days
        i, n = 0, len(events)
        attended = 0
        day = 1

        while i < n or pq:
            # If heap is empty, jump to next event's start day
            if not pq:
                day = events[i][0]

            # Add all events starting today or earlier
            while i < n and events[i][0] <= day:
                heapq.heappush(pq, events[i][1])
                i += 1

            # Remove events that have already ended
            while pq and pq[0] < day:
                heapq.heappop(pq)

            # Attend the event ending soonest
            if pq:
                heapq.heappop(pq)
                attended += 1

            day += 1

        return attended
```

**Complexity:** O(n log n) time, O(n) space  
**Why greedy works (exchange argument):** If we attend event A (ending later) instead of event B (ending sooner) on day d, we can always swap: attend B on day d (since it also covers day d) and attend A on a later day (since A ends later). So attending the earliest-ending event is never worse.

---

## Problem 8: Non-overlapping Intervals (LC 435) - Revisited as Scheduling

**Problem:** Find minimum intervals to remove for non-overlapping schedule.

**Scheduling perspective:** This is the activity selection problem in reverse. Select maximum compatible activities (sort by end time), remove the rest.

```python
class Solution:
    def eraseOverlapIntervals(self, intervals: list[list[int]]) -> int:
        if not intervals:
            return 0

        intervals.sort(key=lambda a: a[1])

        kept = 1
        end = intervals[0][1]

        for i in range(1, len(intervals)):
            if intervals[i][0] >= end:
                kept += 1
                end = intervals[i][1]

        return len(intervals) - kept
```

**Scheduling insight:** Think of intervals as "jobs" that occupy a resource. We want to maximize utilization (max jobs = min removals). The earliest-finish-first strategy is the classic solution to the weighted job scheduling problem with unit weights.

**Complexity:** O(n log n) time, O(1) extra space

---

## Summary Table

| Problem | Strategy | Data Structure | Time |
|---------|----------|---------------|------|
| Task Scheduler | Math formula or simulation | Heap | O(n) |
| Reorganize String | Most frequent first | Max-heap | O(n) |
| Longest Happy String | Most frequent, avoid 3-in-row | Max-heap | O(n) |
| Meeting Scheduler | Two pointers on sorted | Sort | O(n log n) |
| Latest Bus Time | Simulate + work backwards | Sort + Set | O(n log n) |
| Divide in K Sets | Smallest starts group | Ordered map | O(n log n) |
| Max Events Attended | Earliest deadline first | Min-heap | O(n log n) |
| Non-overlapping | Earliest end first | Sort | O(n log n) |

## Key Patterns

1. **Frequency-based scheduling:** Use max-heap to always process the most frequent/urgent item.
2. **Earliest deadline first:** When choosing among available tasks, pick the one expiring soonest.
3. **Simulate then optimize:** Sometimes you need to simulate the process, then find the optimal insertion point.
4. **Consecutive grouping:** Process smallest first; each element must belong to exactly one group.
