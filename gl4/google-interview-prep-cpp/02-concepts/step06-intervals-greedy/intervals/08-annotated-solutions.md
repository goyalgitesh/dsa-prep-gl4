# Annotated Solutions - The 5 Most Important Interval Problems

Each solution below has:
- Every line commented explaining WHY (not just what)
- ASCII visualization of interval state at each algorithm step
- Full dry run with concrete numbers

---

## Problem 1: Merge Intervals (LC 56)

**The foundational interval problem. Master this template first.**

```
Problem: Given [[1,3],[2,6],[8,10],[15,18]]
Return the merged result.

Visualization of input:
Position: 1  2  3  4  5  6  7  8  9  10 11 12 13 14 15 16 17 18
          |-----|                                                    [1,3]
             |-----------|                                          [2,6]
                               |--------|                           [8,10]
                                                       |-----------|[15,18]

Expected output: [[1,6],[8,10],[15,18]]
          |-----------------|                                       [1,6]
                               |--------|                           [8,10]
                                                       |-----------|[15,18]
```

### Annotated Solution

```cpp
#include <vector>
#include <algorithm>
using namespace std;

class Solution {
public:
    vector<vector<int>> merge(vector<vector<int>>& intervals) {
        // EDGE CASE: If 0 or 1 intervals, nothing to merge.
        // Return as-is.
        if (intervals.size() <= 1) return intervals;
        
        // SORT BY START TIME.
        // After sorting, any interval that could possibly overlap with
        // the current merged interval must come immediately after it.
        // This is because: if intervals[i].start > merged.back().end,
        // then ALL subsequent intervals also have start > merged.back().end
        // (since they're sorted by start), so no future merging is possible.
        sort(intervals.begin(), intervals.end());
        // Note: default sort on vector<int> compares element-by-element,
        // so it sorts by [0] first (start), then [1] (end) for ties.
        
        // RESULT VECTOR: Build merged intervals incrementally.
        // Invariant: merged[] always contains non-overlapping intervals
        // sorted by start, with no two consecutive intervals overlapping.
        vector<vector<int>> merged;
        
        // SEED: Push the first interval. We'll compare everything against
        // the last element of merged[].
        merged.push_back(intervals[0]);
        
        // MAIN LOOP: Process each interval in sorted order.
        for (int i = 1; i < intervals.size(); i++) {
            // Compare current interval with the LAST interval in our result.
            // We only need to check the last one because:
            // 1. merged[] is sorted by start
            // 2. If current doesn't overlap with last, it can't overlap with earlier ones
            //    (since current.start >= last.start >= earlier.start, and
            //     current.start > last.end means current is entirely after last)
            
            if (intervals[i][0] <= merged.back()[1]) {
                // OVERLAP DETECTED!
                // The current interval's start is within the last merged interval.
                //
                // Visual:
                //   merged.back():  |==========|
                //   current:             |==========|
                //                        ^start <= merged.back().end
                //
                // ACTION: Extend the end of the last merged interval.
                // Take max because current might be entirely INSIDE merged.back():
                //   merged.back():  |===============|
                //   current:             |===|
                //                   In this case, keep the larger end.
                merged.back()[1] = max(merged.back()[1], intervals[i][1]);
            } else {
                // NO OVERLAP.
                // Current interval starts strictly after last merged interval ends.
                //
                // Visual:
                //   merged.back():  |==========|
                //   current:                        |==========|
                //                                   ^start > merged.back().end
                //
                // ACTION: Push current as a new separate interval.
                merged.push_back(intervals[i]);
            }
        }
        
        return merged;
    }
};
```

### Full Dry Run

```
Input: [[1,3],[2,6],[8,10],[15,18]]
After sort: [[1,3],[2,6],[8,10],[15,18]] (already sorted)

=== Initialization ===
merged = [[1,3]]

State of merged:
Position: 1  2  3
          |=====|    [1,3]

=== i=1: Process [2,6] ===
Compare with merged.back() = [1,3]:
  intervals[1][0] = 2 <= merged.back()[1] = 3?  YES (2 <= 3)
  -> OVERLAP! Extend end: max(3, 6) = 6
  merged.back() becomes [1,6]

State of merged:
Position: 1  2  3  4  5  6
          |=============|    [1,6]

Before:   |===|              [1,3] (old)
             |=========|     [2,6] (merging in)
After:    |=============|    [1,6] (result)

=== i=2: Process [8,10] ===
Compare with merged.back() = [1,6]:
  intervals[2][0] = 8 <= merged.back()[1] = 6?  NO (8 > 6)
  -> NO OVERLAP! Push [8,10]
  merged = [[1,6],[8,10]]

State of merged:
Position: 1  2  3  4  5  6  7  8  9  10
          |=============|    |========|
          [1,6]              [8,10]
                         ^^^^
                         GAP (no merge possible)

=== i=3: Process [15,18] ===
Compare with merged.back() = [8,10]:
  intervals[3][0] = 15 <= merged.back()[1] = 10?  NO (15 > 10)
  -> NO OVERLAP! Push [15,18]
  merged = [[1,6],[8,10],[15,18]]

Final state:
Position: 1  2  3  4  5  6  7  8  9 10 11 12 13 14 15 16 17 18
          |=============|    |=======|              |===========|
          [1,6]              [8,10]                 [15,18]

Output: [[1,6],[8,10],[15,18]]
```

**Complexity:** Time O(n log n), Space O(n).

---

## Problem 2: Insert Interval (LC 57)

**The three-phase approach. No sorting needed (input already sorted).**

```
Problem: intervals = [[1,3],[6,9]], newInterval = [2,5]
Insert [2,5] and merge.

Visualization:
Position: 1  2  3  4  5  6  7  8  9
          |-----|                        [1,3]
                         |--------|     [6,9]
             |---------|                [2,5] <- INSERT THIS

Expected: [[1,5],[6,9]]
          |-----------|                 [1,5]
                         |--------|     [6,9]
```

### Annotated Solution

```cpp
class Solution {
public:
    vector<vector<int>> insert(vector<vector<int>>& intervals, vector<int>& newInterval) {
        vector<vector<int>> result;
        int i = 0;
        int n = intervals.size();
        
        // ============================================================
        // PHASE 1: BEFORE
        // Collect all intervals that are entirely BEFORE newInterval.
        // An interval is "before" if its end < newInterval's start.
        // These intervals have zero interaction with newInterval.
        // ============================================================
        //
        // Visual:
        //   intervals[i]:  |------|
        //   newInterval:              |---------|
        //                         ^gap
        //   Condition: intervals[i][1] < newInterval[0]
        //
        while (i < n && intervals[i][1] < newInterval[0]) {
            // This interval ends before newInterval starts.
            // It's completely independent - add directly to result.
            result.push_back(intervals[i]);
            i++;
        }
        // After this loop, all remaining intervals[i..n-1] either
        // overlap with newInterval or come after it.
        
        // ============================================================
        // PHASE 2: OVERLAP
        // Merge all intervals that overlap with newInterval into one.
        // An interval overlaps if its start <= newInterval's end
        // (and we already know its end >= newInterval's start from Phase 1).
        // ============================================================
        //
        // Visual:
        //   newInterval:        |---------|
        //   intervals[i]:   |------|              <- overlaps! merge
        //   intervals[i+1]:          |------|     <- overlaps! merge
        //   Result:         |-------------------|
        //
        while (i < n && intervals[i][0] <= newInterval[1]) {
            // This interval overlaps with newInterval.
            // MERGE: Take the min of starts, max of ends.
            // We're accumulating into newInterval itself.
            newInterval[0] = min(newInterval[0], intervals[i][0]);
            newInterval[1] = max(newInterval[1], intervals[i][1]);
            i++;
        }
        // After this loop, newInterval has been expanded to encompass
        // all overlapping intervals. Push the final merged interval.
        result.push_back(newInterval);
        
        // ============================================================
        // PHASE 3: AFTER
        // Collect all remaining intervals (entirely after newInterval).
        // These intervals start after newInterval ends.
        // ============================================================
        //
        // Visual:
        //   newInterval (merged):  |============|
        //   intervals[i]:                           |------|
        //                                           ^after
        //
        while (i < n) {
            result.push_back(intervals[i]);
            i++;
        }
        
        return result;
    }
};
```

### Full Dry Run

```
Input: intervals = [[1,2],[3,5],[6,7],[8,10],[12,16]], newInterval = [4,8]

Visualization of input:
Position: 1  2  3  4  5  6  7  8  9  10 11 12 13 14 15 16
          |--|                                                [1,2]
                |-----|                                      [3,5]
                      |--|                                   [6,7]
                            |-----|                          [8,10]
                                        |-----------|       [12,16]
                   |---------|                               [4,8] NEW

=== PHASE 1: Collect intervals BEFORE [4,8] ===

i=0: intervals[0] = [1,2]
  End=2 < newInterval.start=4?  YES (2 < 4) -> entirely before
  result = [[1,2]]
  i=1

  Position: 1  2  3  4  5  6  7  8
            |==|                       [1,2] -> result (done, no interaction)
                   |---------|         [4,8] new interval

i=1: intervals[1] = [3,5]
  End=5 < newInterval.start=4?  NO (5 >= 4) -> STOP Phase 1
  
  result after Phase 1: [[1,2]]

=== PHASE 2: Merge intervals overlapping with [4,8] ===

i=1: intervals[1] = [3,5]
  Start=3 <= newInterval.end=8?  YES (3 <= 8) -> overlaps!
  Merge: newInterval = [min(4,3), max(8,5)] = [3,8]
  i=2

  Merging:
  Position: 3  4  5  6  7  8
            |-----|            [3,5]
               |---------|    [4,8] (original new)
            |------------|    [3,8] (merged)

i=2: intervals[2] = [6,7]
  Start=6 <= newInterval.end=8?  YES (6 <= 8) -> overlaps!
  Merge: newInterval = [min(3,6), max(8,7)] = [3,8]
  i=3

  Merging:
  Position: 3  4  5  6  7  8
            |------------|    [3,8] (current merged)
                      |--|    [6,7] (being absorbed - already inside)
            |------------|    [3,8] (unchanged)

i=3: intervals[3] = [8,10]
  Start=8 <= newInterval.end=8?  YES (8 <= 8) -> overlaps!
  Merge: newInterval = [min(3,8), max(8,10)] = [3,10]
  i=4

  Merging:
  Position: 3  4  5  6  7  8  9  10
            |------------|          [3,8] (previous merged)
                            |-----|  [8,10] (new overlap at boundary!)
            |---------------------|  [3,10] (extended!)

i=4: intervals[4] = [12,16]
  Start=12 <= newInterval.end=10?  NO (12 > 10) -> STOP Phase 2

  Push merged newInterval [3,10]:
  result = [[1,2],[3,10]]

=== PHASE 3: Collect intervals AFTER ===

i=4: Push [12,16]
  result = [[1,2],[3,10],[12,16]]

=== Final Result ===

Position: 1  2  3  4  5  6  7  8  9  10 11 12 13 14 15 16
          |==|                                                [1,2]
                |========================|                    [3,10]
                                              |===========|  [12,16]

Output: [[1,2],[3,10],[12,16]]
```

**Complexity:** Time O(n), Space O(n).

---

## Problem 3: Meeting Rooms II (LC 253) -- Both Approaches

**The classic "max overlap" problem. Two equivalent approaches.**

```
Problem: intervals = [[0,30],[5,10],[15,20]]
Find minimum number of meeting rooms.

Visualization:
Time:   0    5    10   15   20   25   30
Room1:  |============================|     [0,30]
Room2:       |====|                        [5,10]
Room2:                 |=====|             [15,20] (reuses Room2!)

Concurrent at time 5-10: 2 meetings ([0,30] and [5,10])
Concurrent at time 15-20: 2 meetings ([0,30] and [15,20])
Maximum concurrent = 2 = minimum rooms needed
```

### Approach A: Sweep Line (Annotated)

```cpp
class Solution {
public:
    int minMeetingRooms(vector<vector<int>>& intervals) {
        // ============================================================
        // IDEA: Convert each meeting into two "events":
        //   - A START event (+1 room needed) at meeting start time
        //   - An END event (-1 room freed) at meeting end time
        // Then sweep left-to-right tracking the running total.
        // The maximum running total = minimum rooms needed.
        // ============================================================
        
        // WHY THIS WORKS: At any moment in time, the number of rooms
        // in use equals: (meetings that have started) - (meetings that have ended).
        // By processing events in time order, we simulate this exactly.
        
        vector<pair<int,int>> events;
        
        for (auto& interval : intervals) {
            // START event: at this time, we need one more room
            events.push_back({interval[0], +1});
            // END event: at this time, one room is freed
            events.push_back({interval[1], -1});
        }
        
        // SORT events by time.
        // TIE-BREAKING: If a meeting ends at time T and another starts at time T,
        // they can share a room. So process END (-1) before START (+1) at same time.
        // This is achieved because pair sorts by first element, then second:
        // (T, -1) comes before (T, +1) since -1 < +1.
        sort(events.begin(), events.end());
        
        // SWEEP: Process events left-to-right, track rooms in use.
        int maxRooms = 0;    // Answer: peak concurrent meetings
        int currentRooms = 0; // Running count of active meetings
        
        for (auto& [time, delta] : events) {
            currentRooms += delta;
            // After processing this event, check if we hit a new peak.
            // The peak represents the moment with maximum simultaneous meetings.
            maxRooms = max(maxRooms, currentRooms);
        }
        
        return maxRooms;
    }
};
```

### Approach B: Min-Heap (Annotated)

```cpp
class Solution {
public:
    int minMeetingRooms(vector<vector<int>>& intervals) {
        // ============================================================
        // IDEA: Process meetings in start-time order.
        // Maintain a min-heap of END TIMES of all currently active meetings.
        // For each new meeting:
        //   - If the earliest-ending meeting has ended (heap.top <= new.start),
        //     that room is free -> pop it (reuse the room).
        //   - Always push the new meeting's end time (it uses a room).
        // The heap size at any point = number of rooms in use.
        // ============================================================
        
        // WHY THIS WORKS: The min-heap always contains one entry per
        // room in use, representing when that room becomes free.
        // If the earliest free time <= current meeting's start, we can reuse.
        // Otherwise, we need a new room.
        
        // SORT by start time to process meetings chronologically.
        sort(intervals.begin(), intervals.end());
        
        // MIN-HEAP: stores end times of active meetings.
        // Top element = earliest end time = room that frees up soonest.
        priority_queue<int, vector<int>, greater<int>> endTimes;
        
        for (auto& interval : intervals) {
            int start = interval[0];
            int end = interval[1];
            
            // CHECK: Can we reuse the room that frees up earliest?
            if (!endTimes.empty() && endTimes.top() <= start) {
                // YES! The earliest-ending meeting has already ended.
                // Pop it (free the room) before pushing the new meeting.
                //
                // Visual:
                //   Room X was occupied until: endTimes.top()
                //   New meeting starts at:     start
                //   |==old meeting==|
                //                   |==new meeting==|
                //                   ^ start >= endTimes.top() -> REUSE!
                endTimes.pop();
            }
            // If we didn't pop, we're effectively allocating a NEW room.
            // If we did pop, we're reusing that room with a new end time.
            
            // Push new meeting's end time (this room is now occupied until 'end')
            endTimes.push(end);
        }
        
        // ANSWER: Number of rooms = heap size = meetings still active
        // (in reality, all meetings in the heap are the "latest batch" of overlapping ones)
        return endTimes.size();
    }
};
```

### Full Dry Run: Both Approaches

```
Input: [[7,10],[2,4],[5,9],[1,3]]
After sort by start: [[1,3],[2,4],[5,9],[7,10]]

================= SWEEP LINE =================

Events from each interval:
  [1,3] -> (1,+1), (3,-1)
  [2,4] -> (2,+1), (4,-1)
  [5,9] -> (5,+1), (9,-1)
  [7,10] -> (7,+1), (10,-1)

All events sorted: (1,+1), (2,+1), (3,-1), (4,-1), (5,+1), (7,+1), (9,-1), (10,-1)

Sweep:
  (1,+1):  current = 0+1 = 1, max = 1
            Time 1:  [1,3] starts
            Active meetings: {[1,3]}
            
  (2,+1):  current = 1+1 = 2, max = 2  <-- NEW PEAK
            Time 2:  [2,4] starts
            Active meetings: {[1,3], [2,4]}
            
  (3,-1):  current = 2-1 = 1, max = 2
            Time 3:  [1,3] ends
            Active meetings: {[2,4]}
            
  (4,-1):  current = 1-1 = 0, max = 2
            Time 4:  [2,4] ends
            Active meetings: {}
            
  (5,+1):  current = 0+1 = 1, max = 2
            Time 5:  [5,9] starts
            Active meetings: {[5,9]}
            
  (7,+1):  current = 1+1 = 2, max = 2
            Time 7:  [7,10] starts
            Active meetings: {[5,9], [7,10]}
            
  (9,-1):  current = 2-1 = 1, max = 2
            Time 9:  [5,9] ends
            Active meetings: {[7,10]}
            
  (10,-1): current = 1-1 = 0, max = 2
            Time 10: [7,10] ends
            Active meetings: {}

Timeline visualization:
Time:  1  2  3  4  5  6  7  8  9  10
       |-----|                           [1,3]
          |-----|                        [2,4]
                   |-----------|         [5,9]
                         |---------|     [7,10]
Count: 1  2  1  0  1  1  2  2  1  0
          ^              ^
       peaks of 2 = answer

Answer: 2 rooms

================= MIN-HEAP =================

Sorted by start: [[1,3],[2,4],[5,9],[7,10]]

Process [1,3]:
  Heap empty -> push end time 3
  Heap: [3]
  Rooms: 1
  
  Visual: Room1: |===[1,3]===|
  Heap state: [3] (Room1 frees at 3)

Process [2,4]:
  Heap.top() = 3. Is 3 <= start=2?  NO (3 > 2)
  -> Can't reuse! Push 4.
  Heap: [3, 4]
  Rooms: 2
  
  Visual: Room1: |===[1,3]===|
          Room2:    |===[2,4]===|
  Heap state: [3, 4] (Room1@3, Room2@4)

Process [5,9]:
  Heap.top() = 3. Is 3 <= start=5?  YES (3 <= 5)
  -> Reuse! Pop 3, push 9.
  Heap: [4, 9]
  Rooms: 2
  
  Visual: Room1: |===[1,3]===|  |===[5,9]======|     (Room1 reused!)
          Room2:    |===[2,4]===|
  Heap state: [4, 9] (Room2@4, Room1@9)

Process [7,10]:
  Heap.top() = 4. Is 4 <= start=7?  YES (4 <= 7)
  -> Reuse! Pop 4, push 10.
  Heap: [9, 10]
  Rooms: 2
  
  Visual: Room1: |===[1,3]===|  |===[5,9]======|
          Room2:    |===[2,4]===|    |===[7,10]====|  (Room2 reused!)
  Heap state: [9, 10] (Room1@9, Room2@10)

Final heap size = 2

Answer: 2 rooms
```

**Complexity:** Both O(n log n) time, O(n) space.

---

## Problem 4: Non-overlapping Intervals (LC 435)

**The interval scheduling problem in disguise.**

```
Problem: [[1,2],[2,3],[3,4],[1,3]]
Find minimum intervals to REMOVE so rest don't overlap.

Visualization:
Position: 1     2     3     4
          |=====|                [1,2]
                |=====|          [2,3]
                      |=====|    [3,4]
          |===========|          [1,3]

[1,3] overlaps with [1,2] and [2,3].
Remove [1,3] -> remaining: [1,2],[2,3],[3,4] (no overlaps!)
Answer: 1 removal
```

### Annotated Solution

```cpp
class Solution {
public:
    int eraseOverlapIntervals(vector<vector<int>>& intervals) {
        if (intervals.empty()) return 0;
        
        // ============================================================
        // KEY INSIGHT: "Minimum removals for non-overlap" is equivalent to
        // "total - maximum non-overlapping intervals we can KEEP."
        //
        // To maximize kept intervals: INTERVAL SCHEDULING PROBLEM.
        // Classic greedy: sort by END time, always pick the interval
        // that ends earliest (leaves most room for others).
        //
        // WHY sort by end? Proof by exchange argument:
        //   If optimal solution picks interval X instead of Y (Y ends earlier),
        //   we can swap X for Y without losing any future intervals,
        //   since Y.end <= X.end means everything compatible with X
        //   is also compatible with Y.
        // ============================================================
        
        // SORT BY END TIME.
        sort(intervals.begin(), intervals.end(), [](auto& a, auto& b) {
            return a[1] < b[1];
        });
        
        // GREEDY SELECTION: Always pick next non-overlapping interval.
        int kept = 1;                     // Keep the first interval (ends earliest)
        int lastEnd = intervals[0][1];    // Track end of last kept interval
        
        for (int i = 1; i < intervals.size(); i++) {
            if (intervals[i][0] >= lastEnd) {
                // NO OVERLAP with last kept interval!
                // This interval starts at or after the last one ended.
                //
                // Visual:
                //   last kept:  |=======|
                //   current:             |=======|
                //                        ^ start >= lastEnd
                //
                // KEEP this interval.
                kept++;
                lastEnd = intervals[i][1];
            }
            // else: OVERLAP -> skip this interval (it would be "removed")
            //
            // Visual:
            //   last kept:  |=======|
            //   current:       |=======|
            //                  ^ start < lastEnd -> OVERLAPS -> skip
            //
            // WHY skip current and not replace last kept?
            // Because last kept ends earlier (we sorted by end!).
            // Keeping the earlier-ending one is always at least as good.
        }
        
        // ANSWER: total intervals - kept = number removed
        return intervals.size() - kept;
    }
};
```

### Full Dry Run

```
Input: [[1,2],[2,3],[3,4],[1,3]]

Sort by end: [[1,2],[2,3],[1,3],[3,4]]
(Ends: 2, 3, 3, 4. Tie at end=3: [2,3] and [1,3] either order is fine)

=== Initialization ===
kept = 1, lastEnd = 2 (keep [1,2])

Position: 1     2     3     4
          |=====|                [1,2] <- KEPT (first interval)
                ^ lastEnd = 2

=== i=1: intervals[1] = [2,3] ===
  start = 2 >= lastEnd = 2?  YES (2 >= 2)
  -> NO OVERLAP! Keep it.
  kept = 2, lastEnd = 3

Position: 1     2     3     4
          |=====|                [1,2] KEPT
                |=====|          [2,3] KEPT
                      ^ lastEnd = 3

=== i=2: intervals[2] = [1,3] ===
  start = 1 >= lastEnd = 3?  NO (1 < 3)
  -> OVERLAP! Skip (this gets "removed")

Position: 1     2     3     4
          |=====|                [1,2] KEPT
                |=====|          [2,3] KEPT
          |===========|          [1,3] REMOVED (overlaps with both!)
                      ^ lastEnd stays 3

=== i=3: intervals[3] = [3,4] ===
  start = 3 >= lastEnd = 3?  YES (3 >= 3)
  -> NO OVERLAP! Keep it.
  kept = 3, lastEnd = 4

Position: 1     2     3     4
          |=====|                [1,2] KEPT
                |=====|          [2,3] KEPT
                      |=====|    [3,4] KEPT
          |===========|          [1,3] REMOVED

=== Result ===
kept = 3
removed = total - kept = 4 - 3 = 1

Answer: 1
```

**Complexity:** Time O(n log n), Space O(1) (excluding sort space).

---

## Problem 5: Employee Free Time (LC 759)

**Combining merge with gap-finding across multiple schedules.**

```
Problem: schedule = [[[1,3],[6,7]], [[2,4]], [[2,5],[9,12]]]
Find common free time intervals.

Visualization (each row = employee):
Position: 1  2  3  4  5  6  7  8  9  10 11 12
Emp 1:    |-----|     |--|                        [1,3] [6,7]
Emp 2:       |-----|                              [2,4]
Emp 3:       |--------|        |---------|        [2,5] [9,12]

ALL BUSY (merged):
          |-----------|--|     |---------|
          1           5  6  7  9        12

FREE TIME (gaps in merged):
                      |--|   |-|
                      [5,6]  [7,9]

Expected output: [[5,6],[7,9]]
```

### Annotated Solution

```cpp
class Solution {
public:
    vector<Interval> employeeFreeTime(vector<vector<Interval>> schedule) {
        // ============================================================
        // STRATEGY:
        // 1. Flatten all intervals from all employees into one list
        // 2. Sort by start time
        // 3. Merge overlapping intervals (= "all busy times")
        // 4. Gaps between merged intervals = free time
        //
        // KEY INSIGHT: We don't care WHICH employee is busy.
        // If ANY employee is busy, it's not "free time for all."
        // Free time = time when NO employee is busy.
        // = gaps in the union of all busy intervals.
        // ============================================================
        
        // STEP 1: Flatten all intervals into a single vector.
        // We lose track of which employee owns which interval,
        // but we don't need that information.
        vector<Interval> allIntervals;
        for (auto& employeeSchedule : schedule) {
            for (auto& interval : employeeSchedule) {
                allIntervals.push_back(interval);
            }
        }
        
        // STEP 2: Sort by start time.
        // After sorting, overlapping intervals will be adjacent,
        // allowing us to merge in a single pass.
        sort(allIntervals.begin(), allIntervals.end(),
             [](const Interval& a, const Interval& b) {
                 return a.start < b.start;
             });
        
        // STEP 3 & 4: Merge and simultaneously find gaps.
        // Instead of building the full merged list and then scanning for gaps,
        // we can do both in one pass:
        //   - Track the "frontier" (end of last merged interval)
        //   - When next interval starts AFTER frontier: GAP found!
        //   - Always extend frontier to max end seen
        
        vector<Interval> result;
        int frontier = allIntervals[0].end; // End of first merged group
        
        for (int i = 1; i < allIntervals.size(); i++) {
            if (allIntervals[i].start > frontier) {
                // ========================================
                // GAP DETECTED!
                // ========================================
                // There's a gap between 'frontier' and current start.
                // This gap represents time when NOBODY is working.
                //
                // Visual:
                //   ...merged so far...|      <- frontier
                //                       |next interval...|
                //                      ^^
                //                      GAP = [frontier, allIntervals[i].start]
                //
                result.push_back(Interval(frontier, allIntervals[i].start));
            }
            
            // EXTEND FRONTIER: Whether gap or overlap, update frontier
            // to the max end seen so far (merging logic).
            //
            // If overlap:  frontier extends (or stays)
            // If gap:      frontier jumps to new interval's end
            frontier = max(frontier, allIntervals[i].end);
        }
        
        return result;
    }
};
```

### Full Dry Run

```
Input: schedule = [[[1,3],[6,7]], [[2,4]], [[2,5],[9,12]]]

=== STEP 1: Flatten ===
allIntervals = [1,3], [6,7], [2,4], [2,5], [9,12]

=== STEP 2: Sort by start ===
allIntervals = [1,3], [2,4], [2,5], [6,7], [9,12]

Position: 1  2  3  4  5  6  7  8  9  10 11 12
          |-----|                                    [1,3]
             |-----|                                 [2,4]
             |--------|                              [2,5]
                         |--|                        [6,7]
                                  |---------|        [9,12]

=== STEP 3 & 4: Merge + Find Gaps ===

Initialize: frontier = 3 (end of first interval [1,3])

--- i=1: allIntervals[1] = [2,4] ---
  start=2 > frontier=3?  NO (2 <= 3)
  -> Overlap! Extend frontier: max(3, 4) = 4
  
  Merged state: |---------|         frontier at 4
                1         4

--- i=2: allIntervals[2] = [2,5] ---
  start=2 > frontier=4?  NO (2 <= 4)
  -> Overlap! Extend frontier: max(4, 5) = 5
  
  Merged state: |------------|      frontier at 5
                1            5

--- i=3: allIntervals[3] = [6,7] ---
  start=6 > frontier=5?  YES! (6 > 5)
  -> GAP FOUND! Free time = [5, 6]
  result = [[5,6]]
  Extend frontier: max(5, 7) = 7
  
  Visual:
  Position: 1  2  3  4  5  6  7
            |===========|            merged [1,5]
                          |==|       [6,7]
                         ^^
                      GAP [5,6]!
  
  Merged state: |===========| |==|   frontier at 7
                1            5 6  7

--- i=4: allIntervals[4] = [9,12] ---
  start=9 > frontier=7?  YES! (9 > 7)
  -> GAP FOUND! Free time = [7, 9]
  result = [[5,6], [7,9]]
  Extend frontier: max(7, 12) = 12
  
  Visual:
  Position: 1  2  3  4  5  6  7  8  9  10 11 12
            |===========| |==|     |=========|
                         ^   ^   ^
                         [5,6]   [7,9]
                         gaps = free time!

=== Result ===
Free time: [[5,6], [7,9]]

Final visualization:
Position: 1  2  3  4  5  6  7  8  9  10 11 12
BUSY:     |===========| |==|     |===========|
FREE:                  |^| |^^|
                       [5,6] [7,9]
```

**Complexity:** Time O(n log n) where n = total intervals across all employees. Space O(n).

---

## Key Takeaways Across All 5 Problems

```
1. MERGE INTERVALS: Sort by start. Compare with last in output.
   "Does current overlap with previous?" -> extend : push new

2. INSERT INTERVAL: Three phases (before / overlap / after).
   O(n) since input is already sorted.

3. MEETING ROOMS II: Two equivalent approaches:
   - Sweep line: +1/-1 events, find max running total
   - Min-heap: track end times, pop if room freed
   Both give O(n log n). Sweep line is more general.

4. NON-OVERLAPPING: Sort by END. Greedy picks earliest-ending.
   Answer = total - max_non_overlapping.

5. EMPLOYEE FREE TIME: Flatten + merge + find gaps.
   Can combine merge and gap-finding in one pass.
```
