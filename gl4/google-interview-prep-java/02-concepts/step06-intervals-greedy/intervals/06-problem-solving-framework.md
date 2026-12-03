# Problem-Solving Framework for Intervals

## Decision Tree

```
START: You have a problem involving ranges/intervals [start, end]
  |
  |-- Q1: What operation do you need?
  |
  +-- "Merge overlapping intervals into fewer intervals?"
  |     -> SORT BY START, extend end greedily
  |     -> Template: Merge Intervals (LC 56)
  |     -> Also: Insert Interval (LC 57), Employee Free Time (LC 759)
  |
  +-- "Find maximum non-overlapping / minimum removals?"
  |     -> SORT BY END, greedy selection (activity selection)
  |     -> Template: Interval Scheduling Maximization
  |     -> Also: Non-overlapping Intervals (LC 435), Balloons (LC 452)
  |
  +-- "Count maximum concurrent overlap / minimum resources?"
  |     -> SWEEP LINE: events (+1 at start, -1 at end)
  |     -> Template: Meeting Rooms II (LC 253)
  |     -> Also: Car Pooling (LC 1094), My Calendar II (LC 731)
  |
  +-- "Find intersections between interval lists?"
  |     -> TWO POINTERS on sorted lists
  |     -> Template: Interval List Intersections (LC 986)
  |     -> Also: Meeting Scheduler (LC 1229)
  |
  +-- "Insert/remove/query intervals dynamically?"
  |     -> ORDERED MAP (map<int,int>)
  |     -> Template: Range Module (LC 715)
  |     -> Also: My Calendar I (LC 729)
  |
  +-- "Apply range updates then query final state?"
        -> DIFFERENCE ARRAY
        -> Template: Car Pooling (difference array variant)
        -> Also: Corporate Flight Bookings (LC 1109)
```

## Signal-to-Technique Mapping

| Signal in Problem | Technique | Sort By |
|-------------------|-----------|---------|
| "merge overlapping" | Sort + extend | Start |
| "insert interval" | Three-phase scan | Already sorted |
| "minimum rooms/resources" | Sweep line or heap | Events by time |
| "maximum non-overlapping" | Greedy selection | End |
| "minimum removals for non-overlap" | Greedy (total - max_non_overlap) | End |
| "find gaps/free time" | Merge then find gaps | Start |
| "can all fit?" (capacity check) | Difference array or sweep | Events |
| "find intersection" | Two pointers | Start (both lists) |
| "dynamic add/remove ranges" | Ordered map | N/A (map is sorted) |
| "at least K overlap" | Sweep line | Events |
| "booking conflicts" | Ordered map or sweep line | Depends |
| "latest/earliest valid time" | Sort + simulate + search | Problem-specific |

## Common Patterns and Their Signatures

### Pattern 1: "Merge" Family
```
Input: unsorted list of intervals
Output: reduced list (merged, or with new interval inserted)

Signature code:
  sort by start
  for each interval:
    if overlaps with last: extend
    else: push new
```

### Pattern 2: "Greedy Selection" Family
```
Input: intervals, want to select/remove optimally
Output: count (max selected or min removed)

Signature code:
  sort by END
  for each interval:
    if no conflict with last selected: select it
```

### Pattern 3: "Sweep Line" Family
```
Input: intervals, want to know max/state at any point
Output: count or resource allocation

Signature code:
  create events (+1 at start, -1 at end)
  sort events
  sweep with running counter
```

### Pattern 4: "Two Pointer Intersection" Family
```
Input: TWO sorted interval lists
Output: intersections or first valid slot

Signature code:
  while both pointers valid:
    compute intersection [max_start, min_end]
    advance pointer with smaller end
```

### Pattern 5: "Ordered Map" Family
```
Input: dynamic operations (add/remove/query ranges)
Output: per-operation results

Signature code:
  map<int,int> intervals
  lowerBound / upperBound to find neighbors
  merge or split as needed
```

## Common Mistakes

### Mistake 1: Wrong sort order
```
WRONG: Sort by start for maximum non-overlapping
  [1,100] is picked first, blocking [2,3],[4,5],[6,7],...

RIGHT: Sort by END for maximum non-overlapping
  [2,3] picked first, then [4,5], then [6,7],...
```

### Mistake 2: Off-by-one in overlap check
```
WRONG: a.end > b.start (misses touching intervals)
  [1,3] and [3,5]: end=3 > start=3? YES -> "overlap"
  But for half-open intervals [1,3) and [3,5) this is NOT overlap!

RIGHT: Know your interval semantics:
  Closed [a,b]:     overlap if a1 <= b2 && b1 <= a2
  Half-open [a,b):  overlap if a1 < b2 && b1 < a2
```

### Mistake 3: Forgetting to sort
```
WRONG: Assuming input is sorted
  Many problems give UNSORTED intervals!
  Always sort first (unless problem guarantees sorted input).
```

### Mistake 4: Wrong tie-breaking in sweep line
```
WRONG: Default sort of pair<int,int> puts starts before ends
  At time T: +1 processed before -1
  This OVERCOUNTS when intervals touch (meeting ends and another starts)

RIGHT: For "touching intervals don't conflict":
  Sort -1 (end) BEFORE +1 (start) at same time
  events.sort([] { return a.second < b.second; }) // -1 < +1
```

### Mistake 5: Modifying intervals during iteration
```
WRONG: 
  for (int[] itv : intervals) {
      if (overlap) merged.get(merged.size() - 1)[1] = Math.max(...);
      // But what about the NEXT interval? It might have been 
      // comparing against the old value!
  }

RIGHT: Always compare against the LAST MERGED (output) interval,
  not against other input intervals.
```

### Mistake 6: Not handling empty input
```
WRONG: Accessing intervals[0] without checking if empty
RIGHT: Always check if (intervals.length == 0) return new int[0][];
```

## Quick Reference: Complexity

| Approach | Time | Space | When to Use |
|----------|------|-------|-------------|
| Sort + Linear scan | O(n log n) | O(n) | Most interval problems |
| Sweep line (events) | O(n log n) | O(n) | Count overlap, resources |
| Difference array | O(n + R) | O(R) | Range R is small, integer coords |
| Min-heap | O(n log n) | O(n) | Meeting rooms, resource allocation |
| Ordered map | O(n log n) amortized | O(n) | Dynamic intervals (add/remove) |
| Two pointers | O(n + m) | O(1)* | Two sorted lists |

*excluding output

## Template Selection Cheat Sheet

```
Given intervals, I want to...

1. ...combine them into non-overlapping set
   -> Merge Intervals template (sort by start)

2. ...find how many I can keep without overlap
   -> Interval Scheduling (sort by end, greedy)

3. ...find minimum resources for all to run concurrently
   -> Sweep line (+1/-1 events) or Min-heap

4. ...check if a new interval conflicts
   -> Binary search in sorted structure (ordered map)

5. ...find overlapping portions of two sets
   -> Two pointers (advance smaller end)

6. ...apply many range updates efficiently
   -> Difference array + prefix sum

7. ...find gaps between intervals
   -> Merge first, then scan consecutive pairs
```

## Edge Cases Checklist

- [ ] Empty input (no intervals)
- [ ] Single interval
- [ ] All intervals identical
- [ ] All intervals disjoint (no overlaps)
- [ ] One interval contains all others
- [ ] Intervals touching at boundaries ([1,3] and [3,5])
- [ ] Negative coordinates
- [ ] Single-point intervals ([5,5])
- [ ] Integer overflow (start + end calculation)
- [ ] Very large coordinates (use map, not array)
