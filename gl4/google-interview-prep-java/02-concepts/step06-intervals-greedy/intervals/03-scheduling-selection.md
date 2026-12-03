# Scheduling and Selection Problems

## Problem 1: Non-overlapping Intervals (LC 435)

**Problem:** Given intervals, find the minimum number of intervals to REMOVE so the rest don't overlap.

**Key Insight:** This is equivalent to: "Find maximum number of non-overlapping intervals" (interval scheduling). Answer = total - max_non_overlapping. Sort by END (greedy: pick the one that ends earliest).

```
Example: [[1,2],[2,3],[3,4],[1,3]]

Number line:
1     2     3     4
|-----|                [1,2]
      |-----|          [2,3]
            |-----|    [3,4]
|-----------|          [1,3]

Sort by end: [[1,2],[2,3],[1,3],[3,4]]
Select: [1,2] -> [2,3] -> [3,4] (3 non-overlapping)
Remove: 4 - 3 = 1 (remove [1,3])
```

### Solution

```java
class Solution {
    public int eraseOverlapIntervals(int[][] intervals) {
        if (intervals.length == 0) return 0;
        
        // ========================================
        // STEP 1: Sort by END time
        // ========================================
        // WHY sort by end (not start)?
        // We want to MAXIMIZE non-overlapping intervals.
        // Greedy: always pick the interval that ends earliest,
        // leaving maximum room for future intervals.
        //
        // Counter-example for sorting by start:
        //   [1,100], [2,3], [3,4]
        //   If we pick [1,100] first (starts earliest), we block everything.
        //   But [2,3] and [3,4] together give 2 non-overlapping.
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[1], b[1]));
        
        // ========================================
        // STEP 2: Greedy selection
        // ========================================
        int nonOverlapping = 1;        // First interval is always selected
        int lastEnd = intervals[0][1]; // Track end of last selected interval
        
        for (int i = 1; i < intervals.length; i++) {
            // If current interval starts at or after lastEnd -> no overlap
            // Select this interval
            //
            //   last selected: |------|
            //   current:              |------|
            //                         ^ intervals[i][0] >= lastEnd
            if (intervals[i][0] >= lastEnd) {
                nonOverlapping++;
                lastEnd = intervals[i][1];
            }
            // Otherwise, skip (this interval overlaps with a selected one)
            // We don't need to update lastEnd because current ends later
            // (sorted by end) so keeping the earlier end is better
        }
        
        // Answer = total intervals - max non-overlapping
        return intervals.length - nonOverlapping;
    }
}
```

### Dry Run

```
Input: [[1,2],[2,3],[3,4],[1,3]]
After sort by end: [[1,2],[2,3],[1,3],[3,4]]

i=0: Select [1,2]. nonOverlapping=1, lastEnd=2
  |---|
  1   2

i=1: [2,3] -> start 2 >= lastEnd 2? YES -> Select!
  nonOverlapping=2, lastEnd=3
  |---|
  1   2
      |---|
      2   3

i=2: [1,3] -> start 1 >= lastEnd 3? NO -> Skip
  (This is the interval we remove)

i=3: [3,4] -> start 3 >= lastEnd 3? YES -> Select!
  nonOverlapping=3, lastEnd=4
  |---|
  1   2
      |---|
      2   3
          |---|
          3   4

Result: 4 - 3 = 1 interval to remove
```

---

## Problem 2: Minimum Arrows to Burst Balloons (LC 452)

**Problem:** Balloons on XY plane. Each balloon[i] = [xstart, xend]. An arrow at x bursts all balloons where xstart <= x <= xend. Find minimum arrows.

**Key Insight:** This is EXACTLY the same as "maximum non-overlapping intervals" but with closed intervals. An arrow at position x covers all balloons containing x. Minimum arrows = number of groups of overlapping balloons = sort by end, greedily advance.

```
Example: [[10,16],[2,8],[1,6],[7,12]]

Number line:
1  2  3  4  5  6  7  8  9  10 11 12 13 14 15 16
|-----------|                                      [1,6]
   |--------------|                                [2,8]
                  |-----------|                    [7,12]
                        |-------------------|      [10,16]

Sort by end: [[1,6],[2,8],[7,12],[10,16]]
Arrow 1 at x=6: bursts [1,6] and [2,8]
Arrow 2 at x=12: bursts [7,12] and [10,16]
Answer: 2 arrows
```

### Solution

```java
class Solution {
    public int findMinArrowShots(int[][] points) {
        if (points.length == 0) return 0;
        
        // ========================================
        // Sort by END position
        // ========================================
        // WHY: Greedy - shoot arrow at the rightmost point of the
        // earliest-ending balloon. This maximizes coverage of subsequent balloons.
        // (Integer.compare, not a[1] - b[1], which can overflow)
        Arrays.sort(points, (a, b) -> Integer.compare(a[1], b[1]));
        
        int arrows = 1;
        int arrowPos = points[0][1]; // Shoot first arrow at end of first balloon
        
        for (int i = 1; i < points.length; i++) {
            // If current balloon starts AFTER our last arrow position,
            // the arrow didn't reach it -> need a new arrow
            //
            //   last arrow at: arrowPos
            //                     |
            //   current balloon:      |---------|
            //                         ^ points[i][0] > arrowPos
            if (points[i][0] > arrowPos) {
                arrows++;
                arrowPos = points[i][1]; // New arrow at end of this balloon
            }
            // Otherwise, current balloon is still hit by the last arrow
            // No action needed (arrow at arrowPos <= points[i][1] since sorted)
        }
        
        return arrows;
    }
}
```

### Dry Run

```
Input: [[10,16],[2,8],[1,6],[7,12]]
Sort by end: [[1,6],[2,8],[7,12],[10,16]]

Start: arrows=1, arrowPos=6 (shoot at end of [1,6])

Number line with arrow:
1  2  3  4  5  6  7  8  9  10 11 12 13 14 15 16
|-----------|  |                                    [1,6] HIT by arrow at 6
   |-----------|                                    [2,8] HIT by arrow at 6 (6 in [2,8])
               ^
              arrow1

i=2: [7,12] -> start 7 > arrowPos 6? YES -> new arrow!
  arrows=2, arrowPos=12

1  2  3  4  5  6  7  8  9  10 11 12 13 14 15 16
                  |-----------|  |                  [7,12] HIT by arrow at 12
                        |--------|                  [10,16] ...check next
                                 ^
                                arrow2

i=3: [10,16] -> start 10 > arrowPos 12? NO -> HIT by arrow at 12!

Result: 2 arrows
```

---

## Problem 3: Meeting Rooms II (LC 253)

**Problem:** Given meeting time intervals, find the minimum number of conference rooms required.

**Key Insight:** This equals the maximum number of overlapping meetings at any point in time.

### Approach 1: Sweep Line (Event-Based)

```java
class Solution {
    public int minMeetingRooms(int[][] intervals) {
        // ========================================
        // Create events: +1 for start, -1 for end
        // ========================================
        List<int[]> events = new ArrayList<>();
        for (int[] interval : intervals) {
            events.add(new int[]{interval[0], +1}); // meeting starts -> need room
            events.add(new int[]{interval[1], -1}); // meeting ends -> free room
        }
        
        // ========================================
        // Sort events by time
        // ========================================
        // TIE-BREAKING: If same time, process END (-1) before START (+1)
        // WHY: If a meeting ends at time T and another starts at T,
        // they can use the same room (the first frees it, then the second takes it)
        events.sort((a, b) -> {
            if (a[0] != b[0]) return Integer.compare(a[0], b[0]);
            return Integer.compare(a[1], b[1]); // -1 before +1
        });
        
        // ========================================
        // Sweep: track concurrent meetings
        // ========================================
        int maxRooms = 0, currentRooms = 0;
        for (int[] e : events) {
            currentRooms += e[1];
            maxRooms = Math.max(maxRooms, currentRooms);
        }
        
        return maxRooms;
    }
}
```

### Approach 2: Min-Heap (Priority Queue)

```java
class Solution {
    public int minMeetingRooms(int[][] intervals) {
        // ========================================
        // STEP 1: Sort by start time
        // ========================================
        // Process meetings in chronological order
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
        
        // ========================================
        // STEP 2: Min-heap tracks end times of active meetings
        // ========================================
        // The heap top = earliest ending meeting
        // If current meeting starts after heap top ends,
        // we can reuse that room (poll the top)
        PriorityQueue<Integer> minHeap = new PriorityQueue<>();
        
        for (int[] interval : intervals) {
            // If the earliest-ending meeting has ended by now, free that room
            //
            //   heap top end:  |------|
            //   current start:        |------|
            //                         ^ interval[0] >= minHeap.peek()
            //   Reuse the room! Poll the old meeting, add the new one.
            if (!minHeap.isEmpty() && minHeap.peek() <= interval[0]) {
                minHeap.poll(); // free the room
            }
            
            // Allocate a room for current meeting (add its end time)
            minHeap.add(interval[1]);
        }
        
        // ========================================
        // Heap size = number of rooms in use
        // ========================================
        return minHeap.size();
    }
}
```

### Dry Run: Both Approaches Side by Side

```
Input: [[0,30],[5,10],[15,20]]

=== SWEEP LINE APPROACH ===

Events: (0,+1), (30,-1), (5,+1), (10,-1), (15,+1), (20,-1)
Sorted: (0,+1), (5,+1), (10,-1), (15,+1), (20,-1), (30,-1)

time=0:  rooms = 0+1 = 1, max = 1    Room1: Meeting[0,30] starts
time=5:  rooms = 1+1 = 2, max = 2    Room2: Meeting[5,10] starts
time=10: rooms = 2-1 = 1, max = 2    Room2: Meeting[5,10] ends
time=15: rooms = 1+1 = 2, max = 2    Room2: Meeting[15,20] starts (reuse!)
time=20: rooms = 2-1 = 1, max = 2    Room2: Meeting[15,20] ends
time=30: rooms = 1-1 = 0, max = 2    Room1: Meeting[0,30] ends

Timeline:
Room1: |================================|  [0,30]
Room2:      |====|    |=====|              [5,10] then [15,20]
       0    5   10   15    20          30
            ^max concurrent = 2

=== MIN-HEAP APPROACH ===

Sort by start: [[0,30],[5,10],[15,20]]

Process [0,30]:
  Heap empty -> allocate room
  Heap: {30}                          Room1 has meeting ending at 30
  
Process [5,10]:
  Heap top = 30. Does 30 <= 5? NO -> can't reuse
  Allocate new room
  Heap: {10, 30}                      Room1(end=30), Room2(end=10)
  
Process [15,20]:
  Heap top = 10. Does 10 <= 15? YES -> Room2 is free!
  Pop 10, push 20
  Heap: {20, 30}                      Room1(end=30), Room2(end=20)

Final heap size = 2 rooms needed

Heap state visualization:
  After [0,30]:   heap = [30]
  After [5,10]:   heap = [10, 30]     <- 2 rooms active
  After [15,20]:  heap = [20, 30]     <- still 2, but room reused
```

---

## Problem 4: Meeting Scheduler (LC 1229)

**Problem:** Given availability of two people (sorted lists of available slots), find the earliest common free slot of given duration.

**Key Insight:** Two-pointer. Find intersection of available slots, check if intersection duration >= required.

```
Example:
slots1 = [[10,50],[60,120],[140,210]]
slots2 = [[0,15],[60,70]]
duration = 8

Timeline:
0    10   15   50   60   70   120  140  210
|---------|                                    slots2[0]=[0,15]
     |-----------------|                       slots1[0]=[10,50]
                       |---------|             slots1[1]=[60,120]
                       |---|                   slots2[1]=[60,70]

Intersection of [10,50] and [0,15]: [10,15] -> length 5 < 8
Intersection of [60,120] and [60,70]: [60,70] -> length 10 >= 8!
Answer: [60, 68]
```

### Solution

```java
class Solution {
    public List<Integer> minAvailableDuration(
        int[][] slots1,
        int[][] slots2,
        int duration) {
        
        // ========================================
        // Sort both slot lists by start time
        // ========================================
        Arrays.sort(slots1, (a, b) -> Integer.compare(a[0], b[0]));
        Arrays.sort(slots2, (a, b) -> Integer.compare(a[0], b[0]));
        
        int i = 0, j = 0;
        
        while (i < slots1.length && j < slots2.length) {
            // ========================================
            // Find intersection of slots1[i] and slots2[j]
            // ========================================
            int lo = Math.max(slots1[i][0], slots2[j][0]); // latest start
            int hi = Math.min(slots1[i][1], slots2[j][1]); // earliest end
            
            // Check if intersection is long enough
            if (hi - lo >= duration) {
                // Return earliest slot of required duration within intersection
                return Arrays.asList(lo, lo + duration);
            }
            
            // ========================================
            // Advance pointer with earlier end
            // ========================================
            // The slot that ends first can't intersect with anything
            // else from the other list (lists are sorted by start)
            if (slots1[i][1] < slots2[j][1]) {
                i++;
            } else {
                j++;
            }
        }
        
        return new ArrayList<>(); // No valid slot found
    }
}
```

### Dry Run

```
slots1 = [[10,50],[60,120],[140,210]]
slots2 = [[0,15],[60,70]]
duration = 8

i=0, j=0: slots1[0]=[10,50] vs slots2[0]=[0,15]
  lo = max(10,0) = 10
  hi = min(50,15) = 15
  hi - lo = 15 - 10 = 5 < 8 -> not enough
  slots2[0] ends at 15 < slots1[0] ends at 50 -> j++

i=0, j=1: slots1[0]=[10,50] vs slots2[1]=[60,70]
  lo = max(10,60) = 60
  hi = min(50,70) = 50
  hi - lo = 50 - 60 = -10 < 8 -> no intersection
  slots1[0] ends at 50 < slots2[1] ends at 70 -> i++

i=1, j=1: slots1[1]=[60,120] vs slots2[1]=[60,70]
  lo = max(60,60) = 60
  hi = min(120,70) = 70
  hi - lo = 70 - 60 = 10 >= 8 -> FOUND!
  Return [60, 60+8] = [60, 68]
```

---

## Problem 5: Employee Free Time (LC 759)

**Problem:** Given schedules of multiple employees (each a list of non-overlapping intervals sorted by start), find the common free time for all employees.

**Key Insight:** Flatten all intervals into one list, merge overlapping, then find gaps between merged intervals.

```
Example: schedule = [[[1,2],[5,6]], [[1,3]], [[4,10]]]

All intervals: [1,2], [5,6], [1,3], [4,10]
After sort:    [1,2], [1,3], [4,10], [5,6]
After merge:   [1,3], [4,10]

Gaps: between [1,3] and [4,10] -> free time = [3,4]

Timeline:
1  2  3  4  5  6  7  8  9  10
|--|                               emp1: [1,2]
         |--|                      emp1: [5,6]
|-----|                            emp2: [1,3]
         |--------------|          emp3: [4,10]

Merged: |-----|--------------|
        1     3  4          10
              |-|
             free: [3,4]
```

### Solution

```java
/*
// Definition for an Interval.
class Interval {
    public int start;
    public int end;
    public Interval() {}
    public Interval(int _start, int _end) { start = _start; end = _end; }
};
*/

class Solution {
    public List<Interval> employeeFreeTime(List<List<Interval>> schedule) {
        // ========================================
        // STEP 1: Flatten all intervals into one list
        // ========================================
        List<Interval> all = new ArrayList<>();
        for (List<Interval> employee : schedule) {
            for (Interval interval : employee) {
                all.add(interval);
            }
        }
        
        // ========================================
        // STEP 2: Sort by start time
        // ========================================
        all.sort((a, b) -> Integer.compare(a.start, b.start));
        
        // ========================================
        // STEP 3: Merge overlapping intervals and find gaps
        // ========================================
        // Instead of building the full merged list, we just track
        // the end of the last merged interval. A gap exists when
        // the next interval's start > current merged end.
        List<Interval> freeTime = new ArrayList<>();
        int end = all.get(0).end; // End of current merged interval
        
        for (int i = 1; i < all.size(); i++) {
            if (all.get(i).start > end) {
                // GAP FOUND between 'end' and all.get(i).start
                //
                //   last merged: |---------|
                //   current:                  |---------|
                //                         ^ end
                //                             ^ all.get(i).start
                //   free time:            |--|
                //                         end  all.get(i).start
                freeTime.add(new Interval(end, all.get(i).start));
            }
            // Extend merged interval end
            end = Math.max(end, all.get(i).end);
        }
        
        return freeTime;
    }
}
```

### Dry Run

```
schedule = [[[1,2],[5,6]], [[1,3]], [[4,10]]]

Step 1 - Flatten: [1,2], [5,6], [1,3], [4,10]

Step 2 - Sort by start: [1,2], [1,3], [4,10], [5,6]

Step 3 - Merge and find gaps:
  Initialize: end = 2 (end of first interval [1,2])
  
  i=1: all[1] = [1,3]
    start 1 > end 2? NO -> no gap
    end = max(2, 3) = 3
    
    Merged state: [1,3]
    1  2  3
    |-----|
    
  i=2: all[2] = [4,10]
    start 4 > end 3? YES -> GAP at [3,4]!
    freeTime = [[3,4]]
    end = max(3, 10) = 10
    
    Merged state: [1,3]  [4,10]
    1  2  3  4  5  6  7  8  9  10
    |-----|  |-----------------|
           ^^
           gap [3,4]
    
  i=3: all[3] = [5,6]
    start 5 > end 10? NO -> no gap
    end = max(10, 6) = 10
    
    (Interval [5,6] is already contained in [4,10])

Result: [[3,4]]
```

**Time:** O(n log n) where n = total number of intervals. **Space:** O(n).

---

## Summary Table

| Problem | Sort By | Technique | Key Insight |
|---------|---------|-----------|-------------|
| Non-overlapping (LC 435) | End | Greedy select | Max non-overlap = total - removals |
| Arrows (LC 452) | End | Greedy select | Same as max non-overlap (closed intervals) |
| Meeting Rooms II (LC 253) | Start/Events | Sweep line or Heap | Max concurrent = min rooms |
| Meeting Scheduler (LC 1229) | Start | Two pointers | Find first long-enough intersection |
| Employee Free Time (LC 759) | Start | Merge + gaps | Gaps in merged = free time |
