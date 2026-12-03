# Interval & Iterator Design Problems

## Problem 1: My Calendar I (LC 729)

**Problem:** Implement a calendar that adds events. An event can be added if it does not cause a double booking.

**Key Insight:** Use an ordered map (TreeMap) to store intervals. Check for overlap with the interval immediately before and after the insertion point.

```python
from sortedcontainers import SortedDict  # pip install sortedcontainers; or use bisect.insort on a list

class MyCalendar:
    def __init__(self):
        self.events = SortedDict()  # start -> end

    def book(self, start: int, end: int) -> bool:
        # Find the first event that starts at or after 'start'
        idx = self.events.bisect_left(start)

        # Check overlap with next event
        if idx < len(self.events) and self.events.peekitem(idx)[0] < end:
            return False

        # Check overlap with previous event
        if idx > 0:
            prevStart, prevEnd = self.events.peekitem(idx - 1)
            if prevEnd > start:
                return False

        self.events[start] = end
        return True
# Time: O(log n) per book
# Space: O(n)
```

**Why a sorted map works perfectly here:** We need to find neighboring intervals quickly. `bisect_left` gives us the next event, and stepping back one index gives the previous. Two overlap checks cover all cases.

---

## Problem 2: My Calendar II (LC 731)

**Problem:** Allow double bookings but not triple bookings.

**Key Insight:** Maintain two collections - one for all bookings, one for double bookings (overlaps). A new event is invalid only if it overlaps with any existing double booking.

```python
class MyCalendarTwo:
    def __init__(self):
        self.bookings = []  # (start, end)
        self.overlaps = []  # regions already double-booked

    def book(self, start: int, end: int) -> bool:
        # Check if new event would create a triple booking
        for os, oe in self.overlaps:
            if start < oe and end > os:
                return False  # would be triple-booked

        # Record new overlaps with existing bookings
        for bs, be in self.bookings:
            if start < be and end > bs:
                self.overlaps.append((max(start, bs), min(end, be)))

        self.bookings.append((start, end))
        return True
# Time: O(n) per book
# Space: O(n)
```

**Optimized approach using sweep line (for follow-up: extend to K bookings):**

```python
from sortedcontainers import SortedDict  # pip install sortedcontainers; or use bisect.insort on a list

class MyCalendarTwo:
    def __init__(self):
        self.timeline = SortedDict()  # point -> delta (sweep line)

    def book(self, start: int, end: int) -> bool:
        self.timeline[start] = self.timeline.get(start, 0) + 1
        self.timeline[end] = self.timeline.get(end, 0) - 1

        # Check if any point has 3+ concurrent events
        ongoing = 0
        for time, delta in self.timeline.items():
            ongoing += delta
            if ongoing >= 3:
                # Undo the booking
                self.timeline[start] -= 1
                self.timeline[end] += 1
                if self.timeline[start] == 0:
                    del self.timeline[start]
                if self.timeline[end] == 0:
                    del self.timeline[end]
                return False
        return True
# Time: O(n) per book (sweep through timeline)
# Space: O(n)
# Advantage: easily extends to "My Calendar K" by changing the threshold
```

---

## Problem 3: Range Module (LC 715)

**Problem:** Track ranges of numbers. Support addRange, queryRange, removeRange.

**Key Insight:** Use ordered map where each entry represents [start, end). Merge overlapping intervals on add, split on remove.

```python
from sortedcontainers import SortedDict  # pip install sortedcontainers; or use bisect.insort on a list

class RangeModule:
    def __init__(self):
        self.intervals = SortedDict()  # start -> end (non-overlapping, sorted)

    def addRange(self, left: int, right: int) -> None:
        # Find all intervals that overlap with [left, right)
        idx = self.intervals.bisect_right(left)
        if idx > 0:
            idx -= 1
            if self.intervals.peekitem(idx)[1] < left:
                idx += 1  # prev interval doesn't overlap

        # Merge all overlapping intervals
        while idx < len(self.intervals) and self.intervals.peekitem(idx)[0] <= right:
            s, e = self.intervals.popitem(idx)  # removes the item; next one slides into idx
            left = min(left, s)
            right = max(right, e)

        self.intervals[left] = right

    def queryRange(self, left: int, right: int) -> bool:
        # Find the interval that could contain [left, right)
        idx = self.intervals.bisect_right(left)
        if idx == 0:
            return False
        return self.intervals.peekitem(idx - 1)[1] >= right

    def removeRange(self, left: int, right: int) -> None:
        # Find all intervals that overlap with [left, right)
        idx = self.intervals.bisect_right(left)
        if idx > 0:
            idx -= 1
            if self.intervals.peekitem(idx)[1] <= left:
                idx += 1

        # Process each overlapping interval
        toAdd = []
        while idx < len(self.intervals) and self.intervals.peekitem(idx)[0] < right:
            s, e = self.intervals.popitem(idx)
            if s < left:
                toAdd.append((s, left))
            if e > right:
                toAdd.append((right, e))

        for s, e in toAdd:
            self.intervals[s] = e
# Time: addRange O(n) worst case (merging many), queryRange O(log n), removeRange O(n) worst case
# Amortized: each interval is created and destroyed at most once
# Space: O(n) where n = number of disjoint intervals
```

**Important implementation details:**
- `bisect_right(left)` gives the first interval starting AFTER left
- Decrement to check if previous interval overlaps
- Handle the edges: intervals partially inside the removed range get split

---

## Problem 4: RLE Iterator (LC 900)

**Problem:** Implement an iterator for a run-length encoded sequence. Support next(n) which exhausts the next n elements and returns the last one.

**Key Insight:** Maintain a pointer into the encoding array and track remaining count in current run.

```python
class RLEIterator:
    def __init__(self, encoding: list[int]):
        self.encoding = encoding
        self.idx = 0  # current position in encoding array

    def next(self, n: int) -> int:
        while self.idx < len(self.encoding):
            if self.encoding[self.idx] >= n:
                self.encoding[self.idx] -= n
                return self.encoding[self.idx + 1]
            n -= self.encoding[self.idx]
            self.idx += 2  # move to next run
        return -1  # exhausted
# Time: next() amortized O(1) over all calls (total elements consumed = total encoded)
# Space: O(1) extra (modifying input in place)
```

**Alternative without modifying input:**

```python
class RLEIterator:
    def __init__(self, encoding: list[int]):
        self.encoding = encoding
        self.idx = 0
        self.remaining = encoding[0] if encoding else 0  # remaining count in current run (Python int: no overflow)

    def next(self, n: int) -> int:
        while self.idx < len(self.encoding):
            if self.remaining >= n:
                self.remaining -= n
                return self.encoding[self.idx + 1]
            n -= self.remaining
            self.idx += 2
            self.remaining = self.encoding[self.idx] if self.idx < len(self.encoding) else 0
        return -1
```

---

## Pattern Summary: Interval Problems

### When to Use Ordered Map for Intervals

1. **Non-overlapping intervals maintained dynamically** - Range Module, Calendar I
2. **Need to find neighbors quickly** - bisect_left/bisect_right
3. **Merge on insert, split on delete** - classic interval map pattern

### Common Operations on Interval Maps

```python
from sortedcontainers import SortedDict  # pip install sortedcontainers; or use bisect.insort on a list

intervals = SortedDict()  # start -> end

# Find interval containing point x
idx = intervals.bisect_right(x)  # first interval starting AFTER x
if idx > 0:
    start, end = intervals.peekitem(idx - 1)
    if end > x:
        pass  # it contains x: [start, end)

# Find all intervals overlapping [left, right)
idx = intervals.bisect_left(left)
if idx > 0:
    if intervals.peekitem(idx - 1)[1] > left:
        idx -= 1
while idx < len(intervals) and intervals.peekitem(idx)[0] < right:
    start, end = intervals.peekitem(idx)
    # process interval (start, end)
    idx += 1
```

### Sweep Line Technique

For problems involving counting concurrent events:
```python
from sortedcontainers import SortedDict  # pip install sortedcontainers; or use bisect.insort on a list

timeline = SortedDict()
# For each event [start, end):
timeline[start] = timeline.get(start, 0) + 1
timeline[end] = timeline.get(end, 0) - 1

# Scan to find max concurrency
maxConcurrent = current = 0
for time, delta in timeline.items():
    current += delta
    maxConcurrent = max(maxConcurrent, current)
```

### Key Complexity Notes

- Interval problems often have O(n) worst case for a single operation but good amortized behavior
- `queryRange` is typically O(log n) since it only needs to find one interval
- `addRange` and `removeRange` are O(k + log n) where k = intervals affected
