# Interval Fundamentals

## The 5 Interval Relationships

Given two intervals A = [a1, a2] and B = [b1, b2]:

```
1. BEFORE (A entirely before B):
   A: |------|
   B:              |------|
   Condition: a2 <= b1 (or a2 < b1 for closed intervals)

2. OVERLAP (A overlaps start of B):
   A: |---------|
   B:      |---------|
   Condition: a1 < b2 && b1 < a2 (the universal overlap formula)

3. CONTAINS (A contains B):
   A: |---------------|
   B:    |------|
   Condition: a1 <= b1 && b2 <= a2

4. EQUAL (A equals B):
   A: |---------|
   B: |---------|
   Condition: a1 == b1 && a2 == b2

5. AFTER (A entirely after B):
   A:              |------|
   B: |------|
   Condition: b2 <= a1
```

## The Universal Overlap Detection Formula

```
Two intervals [a1, a2] and [b1, b2] overlap if and only if:

    a1 < b2 && b1 < a2    (for half-open intervals [start, end))
    a1 <= b2 && b1 <= a2   (for closed intervals [start, end])
```

Intuition: Two intervals overlap unless one is entirely before the other.
- NOT overlapping: a2 <= b1 || b2 <= a1
- Overlapping: !(a2 <= b1 || b2 <= a1) = a2 > b1 && b2 > a1 = a1 < b2 && b1 < a2

```
Visual proof:
   a1---------a2
         b1---------b2
   
   Overlap exists because: a1 < b2 (start of A is before end of B)
                      AND: b1 < a2 (start of B is before end of A)
```

## Sort by Start vs Sort by End

### Sort by START: Use for MERGING

```cpp
// When you want to process intervals left-to-right and merge overlapping ones
sort(intervals.begin(), intervals.end(), [](auto& a, auto& b) {
    return a[0] < b[0]; // sort by start time
});
```

**Use when:** Merging overlapping intervals, inserting intervals, finding intersections.

**Why:** Processing left-to-right lets you extend the current interval's end greedily.

```
Sorted by start:
  |------|
    |--------|
         |--|
                 |------|
  ^ process left to right, merge as you go
```

### Sort by END: Use for GREEDY SELECTION

```cpp
// When you want to select maximum non-overlapping intervals
sort(intervals.begin(), intervals.end(), [](auto& a, auto& b) {
    return a[1] < b[1]; // sort by end time
});
```

**Use when:** Maximum non-overlapping intervals, minimum removals, activity selection.

**Why:** Choosing the interval that ends earliest leaves maximum room for future intervals.

```
Sorted by end:
  |--|
    |----|
  |---------|
       |--|
            |------|
  ^ pick first ending, skip overlapping, repeat
```

## The 3 Core Techniques

### Technique 1: Sort + Merge

**Pattern:** Sort by start, maintain current interval, extend or push.

```cpp
// TEMPLATE: Merge Overlapping Intervals
// Time: O(n log n), Space: O(n)
vector<vector<int>> merge(vector<vector<int>>& intervals) {
    // Step 1: Sort by start time
    sort(intervals.begin(), intervals.end());
    
    vector<vector<int>> merged;
    
    for (auto& interval : intervals) {
        // Step 2: If no overlap with last merged interval, push new
        if (merged.empty() || merged.back()[1] < interval[0]) {
            merged.push_back(interval);
        }
        // Step 3: If overlap, extend the end of last merged interval
        else {
            merged.back()[1] = max(merged.back()[1], interval[1]);
        }
    }
    
    return merged;
}
```

```
Dry run: intervals = [[1,3],[2,6],[8,10],[15,18]]
After sort: [[1,3],[2,6],[8,10],[15,18]]

Process [1,3]: merged = [[1,3]]
Process [2,6]: 3 >= 2 (overlap!) -> extend: merged = [[1,6]]
Process [8,10]: 6 < 8 (no overlap) -> push: merged = [[1,6],[8,10]]
Process [15,18]: 10 < 15 (no overlap) -> push: merged = [[1,6],[8,10],[15,18]]

Number line:
1  2  3  4  5  6  7  8  9  10 11 12 13 14 15 16 17 18
|-----|                                               Input: [1,3]
   |-----------|                                      Input: [2,6]
|-----------------|                                   Merged: [1,6]
                     |--------|                       Input/Output: [8,10]
                                          |-----------|Input/Output: [15,18]
```

### Technique 2: Sweep Line (Event-Based)

**Pattern:** Convert intervals to +1/-1 events, sort events, sweep left-to-right tracking count.

```cpp
// TEMPLATE: Count Maximum Overlap (Sweep Line)
// Time: O(n log n), Space: O(n)
int maxOverlap(vector<vector<int>>& intervals) {
    // Step 1: Create events
    vector<pair<int, int>> events; // (time, type: +1=start, -1=end)
    for (auto& interval : intervals) {
        events.push_back({interval[0], +1}); // interval starts
        events.push_back({interval[1], -1}); // interval ends
    }
    
    // Step 2: Sort events
    // If same time: ends before starts (to not double-count boundaries)
    sort(events.begin(), events.end(), [](auto& a, auto& b) {
        if (a.first != b.first) return a.first < b.first;
        return a.second < b.second; // -1 before +1
    });
    
    // Step 3: Sweep through events
    int maxConcurrent = 0, current = 0;
    for (auto& [time, type] : events) {
        current += type;
        maxConcurrent = max(maxConcurrent, current);
    }
    
    return maxConcurrent;
}
```

```
Dry run: intervals = [[0,30],[5,10],[15,20]]

Events: (0,+1), (30,-1), (5,+1), (10,-1), (15,+1), (20,-1)
Sorted: (0,+1), (5,+1), (10,-1), (15,+1), (20,-1), (30,-1)

Sweep:
  time=0:  current = 0+1 = 1, max = 1
  time=5:  current = 1+1 = 2, max = 2  <-- peak!
  time=10: current = 2-1 = 1, max = 2
  time=15: current = 1+1 = 2, max = 2
  time=20: current = 2-1 = 1, max = 2
  time=30: current = 1-1 = 0, max = 2

Number line:
0    5    10   15   20   25   30
|============================|       [0,30]
     |====|                          [5,10]
               |=====|               [15,20]
count:
1    2    1    2     1         0
          ^max=2
```

### Technique 3: Greedy Selection (Sort by End)

**Pattern:** Sort by end time, greedily select non-overlapping intervals.

```cpp
// TEMPLATE: Maximum Non-overlapping Intervals (Interval Scheduling)
// Time: O(n log n), Space: O(1)
int maxNonOverlapping(vector<vector<int>>& intervals) {
    // Step 1: Sort by end time
    sort(intervals.begin(), intervals.end(), [](auto& a, auto& b) {
        return a[1] < b[1];
    });
    
    int count = 0;
    int lastEnd = INT_MIN;
    
    // Step 2: Greedily select intervals that don't overlap with last selected
    for (auto& interval : intervals) {
        if (interval[0] >= lastEnd) { // no overlap with last selected
            count++;
            lastEnd = interval[1];
        }
    }
    
    return count;
}
```

```
Dry run: intervals = [[1,4],[2,3],[3,5],[4,6]]
Sorted by end: [[2,3],[1,4],[3,5],[4,6]]

Process [2,3]: 2 >= INT_MIN -> select! count=1, lastEnd=3
Process [1,4]: 1 < 3 -> skip (overlaps with [2,3])
Process [3,5]: 3 >= 3 -> select! count=2, lastEnd=5
Process [4,6]: 4 < 5 -> skip (overlaps with [3,5])

Result: 2 non-overlapping intervals selected

Number line:
1    2    3    4    5    6
|---------|                  [1,4] - skipped
     |---|                   [2,3] - SELECTED
          |--------|         [3,5] - SELECTED
               |---------|   [4,6] - skipped
```

## Difference Array for Range Updates

When you need to apply many range updates and then query the final state:

```cpp
// TEMPLATE: Difference Array
// Apply +val to all positions in [start, end)
// Time: O(n + range), Space: O(range)
vector<int> diff(maxRange + 1, 0);

// For each update [start, end, val]:
for (auto& update : updates) {
    diff[update.start] += update.val;
    diff[update.end] -= update.val;  // end is exclusive
}

// Prefix sum to get actual values
for (int i = 1; i <= maxRange; i++) {
    diff[i] += diff[i - 1];
}
// Now diff[i] = actual value at position i
```

```
Example: Apply +2 to [1,4), +3 to [2,6)

diff array after updates:
index: 0  1  2  3  4  5  6
value: 0 +2 +3  0 -2  0 -3

After prefix sum:
index: 0  1  2  3  4  5  6
value: 0  2  5  5  3  3  0

Visualization:
       +2 +2 +2 +2            = [1,4) with +2
          +3 +3 +3 +3 +3      = [2,6) with +3
       _______________
    0  2  5  5  3  3  0       = combined result
```

## Key Invariants to Remember

1. **After sorting by start:** If intervals[i].start > intervals[i-1].end, they don't overlap
2. **Sweep line:** At any point, active count = number of starts seen - number of ends seen
3. **Greedy selection:** Choosing earliest-ending interval is provably optimal for maximizing count
4. **Merge template:** The merged list is always sorted and non-overlapping as you build it
5. **Open vs Closed:** [1,3] and [3,5] overlap (closed), but [1,3) and [3,5) don't (half-open)
