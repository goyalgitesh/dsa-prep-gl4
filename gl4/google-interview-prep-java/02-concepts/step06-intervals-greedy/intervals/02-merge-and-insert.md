# Merge and Insert Operations

## Problem 1: Merge Intervals (LC 56)

**Problem:** Given an array of intervals, merge all overlapping intervals.

**Key Insight:** Sort by start. Then iterate: if current overlaps with last merged, extend end; otherwise push new interval.

```
Example: [[1,3],[2,6],[8,10],[15,18]]

Number line visualization:
1  2  3  4  5  6  7  8  9  10  11 ... 15 16 17 18
|-----|                                              [1,3]
   |-----------|                                     [2,6]
                     |--------|                      [8,10]
                                         |-----------|[15,18]

After merge:
|-----------------|                                  [1,6]
                     |--------|                      [8,10]
                                         |-----------|[15,18]
```

### Solution

```java
import java.util.*;

class Solution {
    public int[][] merge(int[][] intervals) {
        // ========================================
        // STEP 1: Sort intervals by start time
        // ========================================
        // WHY: After sorting, overlapping intervals are adjacent.
        // If intervals[i] doesn't overlap with the last merged interval,
        // then no future interval will either (since all future
        // intervals have start >= intervals[i].start).
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
        
        List<int[]> merged = new ArrayList<>();
        
        // ========================================
        // STEP 2: Iterate and merge
        // ========================================
        for (int[] interval : intervals) {
            // CASE 1: No overlap with the last merged interval
            // Either merged is empty, OR current starts after last ends
            //
            //   last merged:   |------|
            //   current:                  |------|
            //                         ^ gap exists (last[1] < interval[0])
            if (merged.isEmpty() || merged.get(merged.size() - 1)[1] < interval[0]) {
                merged.add(interval);
            }
            // CASE 2: Overlap exists -- extend the end
            // The start is already correct (since we sorted by start)
            // We just need to take the max of the two ends
            //
            //   last merged:   |-----------|
            //   current:            |------------|
            //   result:        |-----------------|
            //                                ^ max(last[1], interval[1])
            else {
                int[] last = merged.get(merged.size() - 1);
                last[1] = Math.max(last[1], interval[1]);
            }
        }
        
        return merged.toArray(new int[0][]);
    }
}
```

### Detailed Dry Run

```
Input: [[1,3],[2,6],[8,10],[15,18]]

After sort (already sorted by start): [[1,3],[2,6],[8,10],[15,18]]

Iteration 1: interval = [1,3]
  merged is empty -> push [1,3]
  merged = [[1,3]]
  
  State:  |---|
          1   3

Iteration 2: interval = [2,6]
  lastMerged = [1,3]
  Check: 3 < 2? NO (3 >= 2, overlap!)
  Extend: lastMerged[1] = max(3, 6) = 6
  merged = [[1,6]]
  
  State:  |---------|
          1         6

Iteration 3: interval = [8,10]
  lastMerged = [1,6]
  Check: 6 < 8? YES (no overlap)
  Push [8,10]
  merged = [[1,6],[8,10]]
  
  State:  |---------|   |-----|
          1         6   8     10

Iteration 4: interval = [15,18]
  lastMerged = [8,10]
  Check: 10 < 15? YES (no overlap)
  Push [15,18]
  merged = [[1,6],[8,10],[15,18]]
  
  State:  |---------|   |-----|     |------|
          1         6   8     10    15     18

Output: [[1,6],[8,10],[15,18]]
```

**Time:** O(n log n) for sorting. **Space:** O(n) for output.

---

## Problem 2: Insert Interval (LC 57)

**Problem:** Given sorted non-overlapping intervals, insert a new interval (merging if necessary).

**Key Insight:** Three phases: (1) all intervals entirely BEFORE new interval, (2) all intervals OVERLAPPING with new interval (merge them), (3) all intervals entirely AFTER new interval.

```
Example: intervals = [[1,2],[3,5],[6,7],[8,10],[12,16]], newInterval = [4,8]

Number line:
1  2  3  4  5  6  7  8  9  10 11 12 ... 16
|--|                                          [1,2]  - BEFORE
      |-----|                                 [3,5]  - OVERLAPS
            |--|                              [6,7]  - OVERLAPS
               |-----|                        [8,10] - OVERLAPS
                           |---------|        [12,16]- AFTER
         |---------|                          [4,8]  - NEW

Result: [[1,2],[3,10],[12,16]]
      |-----|-----------|                     [3,10] merged from [3,5],[4,8],[6,7],[8,10]
```

### Solution

```java
class Solution {
    public int[][] insert(int[][] intervals, int[] newInterval) {
        List<int[]> result = new ArrayList<>();
        int i = 0;
        int n = intervals.length;
        
        // ========================================
        // PHASE 1: Add all intervals that end BEFORE newInterval starts
        // ========================================
        // These intervals have no overlap with newInterval
        //
        //   intervals[i]: |------|
        //   newInterval:             |------|
        //                        ^ intervals[i][1] < newInterval[0]
        while (i < n && intervals[i][1] < newInterval[0]) {
            result.add(intervals[i]);
            i++;
        }
        
        // ========================================
        // PHASE 2: Merge all intervals that OVERLAP with newInterval
        // ========================================
        // An interval overlaps with newInterval if:
        //   intervals[i][0] <= newInterval[1] (starts before new ends)
        // (We already know intervals[i][1] >= newInterval[0] from Phase 1)
        //
        // We merge by taking min of starts and max of ends
        while (i < n && intervals[i][0] <= newInterval[1]) {
            // Expand newInterval to encompass the overlapping interval
            //
            //   newInterval:     |----------|
            //   intervals[i]:  |-------|
            //   merged:        |------------|
            //                  ^ min         ^ max
            newInterval[0] = Math.min(newInterval[0], intervals[i][0]);
            newInterval[1] = Math.max(newInterval[1], intervals[i][1]);
            i++;
        }
        // After merging all overlapping intervals, add the merged result
        result.add(newInterval);
        
        // ========================================
        // PHASE 3: Add all remaining intervals (entirely AFTER newInterval)
        // ========================================
        while (i < n) {
            result.add(intervals[i]);
            i++;
        }
        
        return result.toArray(new int[0][]);
    }
}
```

### Detailed Dry Run

```
Input: intervals = [[1,2],[3,5],[6,7],[8,10],[12,16]], newInterval = [4,8]

=== PHASE 1: Collect intervals before newInterval ===

i=0: intervals[0] = [1,2]
  Check: 2 < 4? YES -> entirely before
  result = [[1,2]], i=1

i=1: intervals[1] = [3,5]
  Check: 5 < 4? NO -> stop Phase 1
  result = [[1,2]]

Number line state:
1  2  3  4  5  6  7  8  9  10 11 12 ... 16
|--|                                          [1,2] added to result
      |-----|                                 [3,5] <-- next to process
         |---------|                          [4,8] newInterval

=== PHASE 2: Merge overlapping intervals ===

i=1: intervals[1] = [3,5]
  Check: 3 <= 8? YES -> overlaps with newInterval [4,8]
  newInterval[0] = min(4,3) = 3
  newInterval[1] = max(8,5) = 8
  newInterval = [3,8], i=2

  State: newInterval grown to [3,8]
  3  4  5  6  7  8
  |--------------|   [3,8]

i=2: intervals[2] = [6,7]
  Check: 6 <= 8? YES -> overlaps with newInterval [3,8]
  newInterval[0] = min(3,6) = 3
  newInterval[1] = max(8,7) = 8
  newInterval = [3,8], i=3

  State: newInterval stays [3,8] (already encompasses [6,7])

i=3: intervals[3] = [8,10]
  Check: 8 <= 8? YES -> overlaps with newInterval [3,8]
  newInterval[0] = min(3,8) = 3
  newInterval[1] = max(8,10) = 10
  newInterval = [3,10], i=4

  State: newInterval grown to [3,10]
  3  4  5  6  7  8  9  10
  |----------------------|   [3,10]

i=4: intervals[4] = [12,16]
  Check: 12 <= 10? NO -> stop Phase 2

Add newInterval [3,10] to result
result = [[1,2],[3,10]]

=== PHASE 3: Add remaining ===

i=4: Add [12,16]
result = [[1,2],[3,10],[12,16]]

Final number line:
1  2  3  4  5  6  7  8  9  10 11 12 ... 16
|--|                                          [1,2]
      |----------------------|                [3,10]
                                 |---------|  [12,16]
```

**Time:** O(n). **Space:** O(n) for output.

---

## Problem 3: Interval List Intersections (LC 986)

**Problem:** Given two lists of sorted, disjoint intervals, return their intersection.

**Key Insight:** Two-pointer approach. For each pair, compute intersection (if any), then advance the pointer with the earlier end.

```
Example:
A: [[0,2],[5,10],[13,23],[24,25]]
B: [[1,5],[8,12],[15,24],[25,26]]

Number line:
0  1  2  3  4  5  6  7  8  9  10 11 12 13 ... 15 ... 23 24 25 26
|-----|                                                            A[0]=[0,2]
               |------------|                                      A[1]=[5,10]
                                          |----...-----|           A[2]=[13,23]
                                                        |--|       A[3]=[24,25]
   |---------|                                                     B[0]=[1,5]
                     |---------|                                   B[1]=[8,12]
                                               |---...----|        B[2]=[15,24]
                                                           |--|    B[3]=[25,26]

Intersections:
   |--|                                                            [1,2] (A[0] n B[0])
               |                                                   [5,5] (A[1] n B[0])
                     |------|                                      [8,10](A[1] n B[1])
                                               |---...--|          [15,23](A[2] n B[2])
                                                        |-|        [24,24](A[2] n B[3])  -- WAIT
                                                           |       [25,25](A[3] n B[3])
```

### Solution

```java
class Solution {
    public int[][] intervalIntersection(
        int[][] firstList,
        int[][] secondList) {
        
        List<int[]> result = new ArrayList<>();
        int i = 0, j = 0;
        
        // ========================================
        // Two pointers: one for each list
        // ========================================
        while (i < firstList.length && j < secondList.length) {
            // Compute the intersection of firstList[i] and secondList[j]
            //
            // The intersection exists if and only if:
            //   start of intersection <= end of intersection
            //
            // start of intersection = max of the two starts
            // end of intersection = min of the two ends
            //
            //   A:     |---------|
            //   B:          |---------|
            //   Inter:      |---|
            //               ^max_start
            //                   ^min_end
            
            int lo = Math.max(firstList[i][0], secondList[j][0]); // latest start
            int hi = Math.min(firstList[i][1], secondList[j][1]); // earliest end
            
            // If lo <= hi, there IS an intersection
            if (lo <= hi) {
                result.add(new int[]{lo, hi});
            }
            
            // ========================================
            // Advance the pointer with the SMALLER end
            // ========================================
            // WHY: The interval that ends first cannot intersect with
            // any more intervals from the other list (since both lists
            // are sorted). The one that ends later might still intersect
            // with the next interval from the other list.
            //
            //   A[i]:  |---------|
            //   B[j]:       |--|
            //                  ^ B ends first, advance j
            //   B[j+1]:          |------|
            //                    ^ might still intersect with A[i]
            
            if (firstList[i][1] < secondList[j][1]) {
                i++; // A[i] ends first, move to next in A
            } else {
                j++; // B[j] ends first (or equal), move to next in B
            }
        }
        
        return result.toArray(new int[0][]);
    }
}
```

### Detailed Dry Run

```
A = [[0,2],[5,10],[13,23],[24,25]]
B = [[1,5],[8,12],[15,24],[25,26]]
i=0, j=0

--- Step 1: A[0]=[0,2] vs B[0]=[1,5] ---
  lo = max(0,1) = 1
  hi = min(2,5) = 2
  lo <= hi (1 <= 2) -> intersection [1,2]
  
  A[0] ends at 2, B[0] ends at 5 -> A ends first -> i++
  
  0  1  2  3  4  5
  |-----|            A[0]
     |---------|     B[0]
     |--|            intersection: [1,2]

i=1, j=0

--- Step 2: A[1]=[5,10] vs B[0]=[1,5] ---
  lo = max(5,1) = 5
  hi = min(10,5) = 5
  lo <= hi (5 <= 5) -> intersection [5,5]
  
  B[0] ends at 5, A[1] ends at 10 -> B ends first -> j++
  
  1  2  3  4  5  6  7  8  9  10
  |---------|                      B[0]
               |------------|      A[1]
               |                   intersection: [5,5] (single point)

i=1, j=1

--- Step 3: A[1]=[5,10] vs B[1]=[8,12] ---
  lo = max(5,8) = 8
  hi = min(10,12) = 10
  lo <= hi (8 <= 10) -> intersection [8,10]
  
  A[1] ends at 10, B[1] ends at 12 -> A ends first -> i++
  
  5  6  7  8  9  10 11 12
  |------------|             A[1]
            |---------|      B[1]
            |------|         intersection: [8,10]

i=2, j=1

--- Step 4: A[2]=[13,23] vs B[1]=[8,12] ---
  lo = max(13,8) = 13
  hi = min(23,12) = 12
  lo <= hi? (13 <= 12)? NO -> no intersection
  
  B[1] ends at 12, A[2] ends at 23 -> B ends first -> j++
  
  8 ... 12 13 ... 23
  |-----|               B[1]
            |---------|  A[2]
                         no overlap (gap between 12 and 13)

i=2, j=2

--- Step 5: A[2]=[13,23] vs B[2]=[15,24] ---
  lo = max(13,15) = 15
  hi = min(23,24) = 23
  lo <= hi (15 <= 23) -> intersection [15,23]
  
  A[2] ends at 23, B[2] ends at 24 -> A ends first -> i++
  
  13 14 15 16 ... 23 24
  |---...---------|       A[2]
        |---...------| B[2]
        |---...---|       intersection: [15,23]

i=3, j=2

--- Step 6: A[3]=[24,25] vs B[2]=[15,24] ---
  lo = max(24,15) = 24
  hi = min(25,24) = 24
  lo <= hi (24 <= 24) -> intersection [24,24]
  
  B[2] ends at 24, A[3] ends at 25 -> B ends first -> j++

i=3, j=3

--- Step 7: A[3]=[24,25] vs B[3]=[25,26] ---
  lo = max(24,25) = 25
  hi = min(25,26) = 25
  lo <= hi (25 <= 25) -> intersection [25,25]
  
  A[3] ends at 25, B[3] ends at 26 -> A ends first -> i++

i=4 >= A.size() -> STOP

Result: [[1,2],[5,5],[8,10],[15,23],[24,24],[25,25]]
```

**Time:** O(m + n). **Space:** O(m + n) for output.

---

## Summary: Merge & Insert Patterns

| Problem | Sort | Core Logic |
|---------|------|-----------|
| Merge Intervals | By start | Extend end or push new |
| Insert Interval | Already sorted | Three phases: before/overlap/after |
| Interval Intersections | Already sorted | Two pointers, advance smaller end |

**Common template for all three:**
```
For each interval, determine its relationship with the "current" interval:
- BEFORE: no overlap, finalize current
- OVERLAPS: merge/intersect with current
- AFTER: finalize current, start new
```
