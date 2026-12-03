# Greedy / Interval Problems — Annotated Solutions

Heavily commented code with inline visualizations showing the greedy choice at each step.

---

## 1. Merge Intervals (LC 56)

### Visual Example

```
Input: [[1,3], [2,6], [8,10], [15,18]]

Step 1: Sort by start time (already sorted here)

Step 2: Merge process:
  merged = [1,3]
  
  Consider [2,6]: 2 <= 3 (overlaps!) → absorb → merged.back() = [1,6]
    Timeline: |---[1,3]---|
                  |---[2,6]------|
              |------[1,6]-------|   ← absorbed into one

  Consider [8,10]: 8 > 6 (no overlap) → push new interval
    merged = [[1,6], [8,10]]

  Consider [15,18]: 15 > 10 (no overlap) → push new interval
    merged = [[1,6], [8,10], [15,18]]

Output: [[1,6], [8,10], [15,18]]
```

### Heavily Commented C++

```cpp
class Solution {
public:
    vector<vector<int>> merge(vector<vector<int>>& intervals) {
        // GREEDY INSIGHT: If we sort by start time, then overlapping intervals
        // are always ADJACENT in the sorted order. We never need to look back
        // more than one interval — the "current" merged interval absorbs all
        // overlapping ones greedily.

        // Step 1: Sort by start time. This is the key enabler.
        // After sorting, if intervals[i] overlaps with something, it must
        // overlap with the interval immediately before it (or the merged result
        // that absorbed previous intervals).
        sort(intervals.begin(), intervals.end());
        // Time complexity of sort: O(n log n)

        vector<vector<int>> merged;

        for (auto& interval : intervals) {
            // GREEDY CHOICE: Can we extend the last merged interval?
            // If the current interval's start <= the last merged interval's end,
            // they overlap (or are adjacent), so we ABSORB the current one.

            if (!merged.empty() && interval[0] <= merged.back()[1]) {
                // ABSORB: extend the end of the last merged interval
                // We take max because the current interval might be entirely
                // contained within the previous one (e.g., [1,10] absorbs [2,5])
                merged.back()[1] = max(merged.back()[1], interval[1]);
            } else {
                // NO OVERLAP: start a fresh interval in our result
                merged.push_back(interval);
            }
        }
        // Total: O(n log n) time, O(n) space for output
        return merged;
    }
};
```

### Dry Run

```
Input: [[1,3],[2,6],[8,10],[15,18]]
After sort: [[1,3],[2,6],[8,10],[15,18]]

i=0: interval=[1,3], merged is empty → push [1,3]
     merged = [[1,3]]

i=1: interval=[2,6], merged.back()=[1,3]
     2 <= 3? YES → absorb: merged.back()[1] = max(3,6) = 6
     merged = [[1,6]]

i=2: interval=[8,10], merged.back()=[1,6]
     8 <= 6? NO → push [8,10]
     merged = [[1,6],[8,10]]

i=3: interval=[15,18], merged.back()=[8,10]
     15 <= 10? NO → push [15,18]
     merged = [[1,6],[8,10],[15,18]]

Output: [[1,6],[8,10],[15,18]]
```

---

## 2. Jump Game II (LC 45)

### Visual Example

```
Input: [2, 3, 1, 1, 4]
Goal: minimum jumps to reach index 4

BFS-Level Interpretation:
  Level 0: position 0, can reach [1,2]          → farthest=2
  Level 1: positions 1-2, can reach [2,3,4]     → farthest=4
    From pos 1 (val=3): reach up to 1+3=4
    From pos 2 (val=1): reach up to 2+1=3
  Level 2: reached end! jumps = 2

Visual timeline of reachable positions per jump:
  Index:    0   1   2   3   4
  Jump 0:   ^               (start here)
  Jump 1:       ^---^       (positions reachable in 1 jump)
  Jump 2:           ^---^---^ (positions reachable in 2 jumps → includes end!)

Answer: 2
```

### Heavily Commented C++

```cpp
class Solution {
public:
    int jump(vector<int>& nums) {
        int n = nums.size();
        if (n <= 1) return 0;

        // GREEDY INSIGHT: Think of this as BFS where each "level" represents
        // all positions reachable with the same number of jumps.
        // At each level, we greedily find the FARTHEST position reachable
        // from any position in the current level. That defines the next level.

        int jumps = 0;       // Number of jumps (BFS levels) taken so far
        int currEnd = 0;     // The rightmost index of the CURRENT BFS level
        int farthest = 0;    // The farthest index reachable from current level

        // We iterate up to n-2 because if we reach i == n-1, we're done.
        // Processing i == n-1 would incorrectly count an extra jump.
        for (int i = 0; i < n - 1; i++) {
            // GREEDY CHOICE: From position i, update the farthest we can reach
            farthest = max(farthest, i + nums[i]);

            // When we've exhausted all positions in the current BFS level...
            if (i == currEnd) {
                // ...we MUST take a jump to enter the next level
                jumps++;
                // The next level spans from currEnd+1 to farthest
                currEnd = farthest;

                // Early termination: if we can already reach/pass the end
                if (currEnd >= n - 1) break;
            }
        }
        // O(n) time, O(1) space — linear greedy BFS!
        return jumps;
    }
};
```

### Dry Run

```
Input: [2, 3, 1, 1, 4], n=5

Initial: jumps=0, currEnd=0, farthest=0

i=0: farthest = max(0, 0+2) = 2
     i == currEnd (0==0)? YES → jumps=1, currEnd=2
     currEnd(2) >= n-1(4)? NO

i=1: farthest = max(2, 1+3) = 4
     i == currEnd (1==2)? NO

i=2: farthest = max(4, 2+1) = 4
     i == currEnd (2==2)? YES → jumps=2, currEnd=4
     currEnd(4) >= n-1(4)? YES → break!

Output: 2
```

---

## 3. Task Scheduler (LC 621)

### Visual Example

```
Input: tasks = ['A','A','A','B','B','B'], n = 2

Frequency count: A=3, B=3
Most frequent task(s): A and B (both have freq=3)
maxFreq = 3, countOfMax = 2 (two tasks share the max frequency)

GREEDY INSIGHT: The most frequent task creates "slots" that must be filled.
  Arrange the most frequent task with gaps of size n:

  A _ _ A _ _ A
  (3 groups: 2 full gaps + final group)

  Fill gaps with next most frequent:
  A B _ A B _ A B
  
  Frame slots:  [A B _] [A B _] [A B]
                group1   group2   final

  Formula:
    partCount = maxFreq - 1 = 2       (number of gaps between A's)
    partLength = n - (countOfMax - 1) = 2 - 1 = 1  (empty slots per gap)
    emptySlots = partCount * partLength = 2 * 1 = 2
    remainingTasks = totalTasks - maxFreq * countOfMax = 6 - 3*2 = 0
    idles = max(0, emptySlots - remainingTasks) = max(0, 2-0) = 2

  Wait — let me recalculate with the formula approach:
    result = max(tasks.size(), (maxFreq-1) * (n+1) + countOfMax)
           = max(6, 2 * 3 + 2) = max(6, 8) = 8

  Schedule: A B idle A B idle A B  → length 8

Another example with tasks=['A','A','A','B','B','C'], n=2:
  A=3, B=2, C=1, maxFreq=3, countOfMax=1
  result = max(6, (3-1)*(2+1)+1) = max(6, 7) = 7
  Schedule: A B C A B _ A → length 7 (one idle)
```

### Heavily Commented C++

```cpp
class Solution {
public:
    int leastInterval(vector<char>& tasks, int n) {
        // GREEDY INSIGHT: The answer is determined by the most frequent task(s).
        // The most frequent task forces a minimum schedule length because
        // it needs n cooldown slots between each occurrence.
        //
        // Imagine placing the most frequent task first:
        //   A _ _ A _ _ A    (if A has freq 3, n=2)
        // This creates (maxFreq-1) gaps, each of width n.
        // Other tasks fill these gaps. If gaps are fully filled, the answer
        // is just tasks.size(). Otherwise, idles pad the schedule.

        // Step 1: Count frequency of each task
        vector<int> freq(26, 0);
        for (char task : tasks) {
            freq[task - 'A']++;
        }

        // Step 2: Find the maximum frequency
        int maxFreq = *max_element(freq.begin(), freq.end());

        // Step 3: Count how many tasks share the maximum frequency
        // (they all need to appear in the "final" group)
        int countOfMax = 0;
        for (int f : freq) {
            if (f == maxFreq) countOfMax++;
        }

        // Step 4: Calculate the minimum length using the frame formula
        // Frame: (maxFreq - 1) full groups of size (n + 1) + final group
        //
        // Each full group: one slot for the max-freq task + n cooldown slots
        //   → total width = n + 1 per group
        // Final group: just the tasks that have max frequency (countOfMax)
        //
        // But if we have MANY different tasks, we might not need any idles.
        // In that case, the answer is simply tasks.size().

        int formulaResult = (maxFreq - 1) * (n + 1) + countOfMax;

        // The answer is the MAXIMUM of:
        //   1. The formula result (accounts for forced cooldown)
        //   2. The total number of tasks (no idle needed if tasks fill gaps)
        return max((int)tasks.size(), formulaResult);
    }
};
```

### Dry Run

```
Input: tasks=['A','A','A','B','B','B'], n=2

Step 1: freq = [3, 3, 0, 0, ...] (A=3, B=3)

Step 2: maxFreq = 3

Step 3: countOfMax = 2 (A and B both have freq 3)

Step 4: formulaResult = (3-1) * (2+1) + 2 = 2*3 + 2 = 8

Step 5: result = max(6, 8) = 8

Verification — one valid schedule:
  [A B _] [A B _] [A B]
   slot1    slot2   final
  Total units = 8 (including 2 idles)

---

Input: tasks=['A','A','A','A','B','B','C','C','D'], n=2

freq: A=4, B=2, C=2, D=1
maxFreq=4, countOfMax=1 (only A)
formulaResult = (4-1)*(2+1)+1 = 9+1 = 10
tasks.size() = 9
result = max(9, 10) = 10

Schedule: A B C A B C A D _ A → length 10
```

---

## 4. Meeting Rooms II (LC 253)

### Visual Example

```
Input: [[0,30],[5,10],[15,20]]

SWEEP LINE approach: separate starts and ends, sort them, sweep.

Events (sorted):
  time=0  START   → rooms needed: 1
  time=5  START   → rooms needed: 2  ← peak!
  time=10 END     → rooms needed: 1
  time=15 START   → rooms needed: 2  ← ties peak
  time=20 END     → rooms needed: 1
  time=30 END     → rooms needed: 0

  Timeline:
  0----5----10----15----20----30
  |==========[meeting 1]=========|
       |==[m2]==|
                    |==[m3]==|
  
  Rooms: 1    2    1     2     1    0
  
  Max simultaneous = 2

MIN-HEAP approach: Track end times of active meetings.
  Sort by start time: [[0,30],[5,10],[15,20]]
  
  Process [0,30]: heap empty → allocate room. heap=[30]
  Process [5,10]: heap.top()=30, 5<30 → conflict! allocate room. heap=[10,30]
  Process [15,20]: heap.top()=10, 15>=10 → reuse room! pop 10, push 20. heap=[20,30]
  
  Max heap size = 2 → answer = 2
```

### Heavily Commented C++

```cpp
// APPROACH 1: Sweep Line (cleaner, same complexity)
class Solution {
public:
    int minMeetingRooms(vector<vector<int>>& intervals) {
        // GREEDY INSIGHT (Sweep Line): At any point in time, the number of
        // rooms needed equals the number of meetings currently in progress.
        // We need the MAXIMUM of this value across all time points.
        //
        // Key trick: Only "interesting" time points are starts and ends.
        // A start event means +1 room needed, an end event means -1.

        // Step 1: Separate all start and end times
        vector<int> starts, ends;
        for (auto& interval : intervals) {
            starts.push_back(interval[0]);
            ends.push_back(interval[1]);
        }

        // Step 2: Sort both arrays independently
        // Sorting separately is fine because we only care about the COUNT
        // of overlapping meetings, not which specific meetings overlap.
        sort(starts.begin(), starts.end());
        sort(ends.begin(), ends.end());

        // Step 3: Two-pointer sweep
        int rooms = 0, maxRooms = 0;
        int s = 0, e = 0;
        int n = intervals.size();

        while (s < n) {
            if (starts[s] < ends[e]) {
                // A meeting starts before the earliest ending → need a new room
                rooms++;
                s++;
            } else {
                // A meeting ends before (or at same time as) next start → free a room
                // Note: if start == end, we free first (meeting ends, then new one starts)
                rooms--;
                e++;
            }
            maxRooms = max(maxRooms, rooms);
        }
        // O(n log n) time, O(n) space
        return maxRooms;
    }
};

// APPROACH 2: Min-Heap (more intuitive simulation)
class SolutionHeap {
public:
    int minMeetingRooms(vector<vector<int>>& intervals) {
        // GREEDY INSIGHT (Heap): Sort meetings by start time. For each meeting,
        // check if the EARLIEST ending meeting (heap top) has finished.
        // If yes, reuse that room (pop + push new end). If no, allocate new room.

        // Sort by start time so we process meetings chronologically
        sort(intervals.begin(), intervals.end());

        // Min-heap stores END TIMES of ongoing meetings
        // The top is the earliest-ending meeting (first room to become free)
        priority_queue<int, vector<int>, greater<int>> minHeap;

        for (auto& interval : intervals) {
            // GREEDY CHOICE: Can we reuse the room that frees up earliest?
            if (!minHeap.empty() && minHeap.top() <= interval[0]) {
                // The earliest-ending meeting finishes before this one starts
                // → reuse that room (pop old end time)
                minHeap.pop();
            }
            // Push this meeting's end time (whether new room or reused room)
            minHeap.push(interval[1]);
        }

        // Heap size = number of rooms in use simultaneously at peak
        return minHeap.size();
    }
};
```

### Dry Run (Heap Approach)

```
Input: [[0,30],[5,10],[15,20]]
After sort by start: [[0,30],[5,10],[15,20]]

i=0: interval=[0,30]
     heap is empty → cannot reuse
     push 30 → heap = [30]
     rooms in use: 1

i=1: interval=[5,10]
     heap.top() = 30, 5 < 30 → meeting still going, cannot reuse
     push 10 → heap = [10, 30]
     rooms in use: 2

i=2: interval=[15,20]
     heap.top() = 10, 15 >= 10 → meeting ended! reuse room!
     pop 10, push 20 → heap = [20, 30]
     rooms in use: 2

Final heap size = 2 → Answer: 2
```

---

## 5. Non-overlapping Intervals (LC 435)

### Visual Example

```
Input: [[1,2],[2,3],[3,4],[1,3]]

WHY "earliest end" is optimal:

  Sort by END time: [[1,2],[2,3],[1,3],[3,4]]
  
  Visualization:
  1----2----3----4
  |==[1,2]==|
       |==[2,3]==|
  |======[1,3]======|
            |==[3,4]==|
  
  Greedy: always KEEP the interval that ends earliest (leaves most room)
  
  Keep [1,2] (ends at 2) → last_end = 2
  Keep [2,3] (starts at 2 >= last_end=2) → last_end = 3
  REMOVE [1,3] (starts at 1 < last_end=3) → overlaps! count++
  Keep [3,4] (starts at 3 >= last_end=3) → last_end = 4
  
  Removed = 1

WHY earliest-end works (proof sketch):
  - An interval with an earlier end "blocks" FEWER future intervals
  - Choosing the interval that ends latest might block multiple short intervals
  - Example: keeping [1,3] would block both [1,2] and [2,3]
             keeping [1,2] only uses time up to 2, leaving room for [2,3] AND [3,4]
```

### Heavily Commented C++

```cpp
class Solution {
public:
    int eraseOverlapIntervals(vector<vector<int>>& intervals) {
        if (intervals.empty()) return 0;

        // GREEDY INSIGHT: Sort by END time. Always keep the interval that
        // ends earliest. This is the classic "Activity Selection" problem.
        //
        // WHY? An interval that ends earlier leaves MORE room for future
        // intervals. By always picking the earliest-ending non-overlapping
        // interval, we maximize the number of intervals we can KEEP,
        // which minimizes the number we must REMOVE.

        // Step 1: Sort by end time (ascending)
        sort(intervals.begin(), intervals.end(), [](const vector<int>& a, const vector<int>& b) {
            return a[1] < b[1];
        });

        int removals = 0;
        int lastEnd = intervals[0][1];  // End time of the last KEPT interval

        // Step 2: Greedily decide keep/remove for each interval
        for (int i = 1; i < intervals.size(); i++) {
            if (intervals[i][0] < lastEnd) {
                // OVERLAP detected: this interval starts before the last kept one ends
                // GREEDY CHOICE: Remove THIS interval (not the previous one)
                // because the previous one ends earlier (we sorted by end time!)
                // so keeping it leaves more room.
                removals++;
            } else {
                // NO OVERLAP: keep this interval, update lastEnd
                lastEnd = intervals[i][1];
            }
        }
        // O(n log n) time, O(1) extra space (sort is in-place modulo recursion)
        return removals;
    }
};
```

### Dry Run

```
Input: [[1,2],[2,3],[3,4],[1,3]]
After sort by end: [[1,2],[2,3],[1,3],[3,4]]

Initial: lastEnd = 2 (end of first interval [1,2]), removals = 0

i=1: interval=[2,3]
     start=2 < lastEnd=2? NO (2 is NOT < 2) → KEEP
     lastEnd = 3
     removals = 0

i=2: interval=[1,3]
     start=1 < lastEnd=3? YES → REMOVE (it overlaps with what we kept)
     removals = 1

i=3: interval=[3,4]
     start=3 < lastEnd=3? NO → KEEP
     lastEnd = 4
     removals = 1

Output: 1
(We removed [1,3], keeping [1,2],[2,3],[3,4] — all non-overlapping)
```

---

## 6. Candy (LC 135)

### Visual Example

```
Input: ratings = [1, 0, 2]

GREEDY INSIGHT: Satisfy constraints from LEFT, then from RIGHT, take max.
This works because each direction captures one half of the "local comparison"
constraint independently.

Left-to-right pass (ensure right neighbor with higher rating gets more):
  candy = [1, 1, 1]  (start everyone with 1)
  i=1: ratings[1]=0 < ratings[0]=1 → no increase. candy=[1,1,1]
  i=2: ratings[2]=2 > ratings[1]=0 → candy[2]=candy[1]+1=2. candy=[1,1,2]

Right-to-left pass (ensure left neighbor with higher rating gets more):
  i=1: ratings[1]=0 < ratings[2]=2 → no increase. candy=[1,1,2]
  i=0: ratings[0]=1 > ratings[1]=0 → candy[0]=max(candy[0], candy[1]+1)=max(1,2)=2
  candy = [2,1,2]

Total = 2+1+2 = 5

Bigger example: ratings = [1, 2, 87, 87, 87, 2, 1]

Left-to-right:
  candy = [1, 2, 3, 1, 1, 1, 1]
          (increasing streak gets +1 each; equal or lower resets to 1)
  Visual:
  ratings: 1  2  87  87  87  2  1
  L→R:     1  2   3   1   1  1  1
                   ↑ plateau resets

Right-to-left:
  candy = [1, 1, 1, 1, 3, 2, 1]
  Visual:
  ratings: 1  2  87  87  87  2  1
  R→L:     1  1   1   1   3  2  1
                          ↑ decreasing streak gets +1 each going left

Final: take max(L→R, R→L) at each position:
  L→R:     1  2  3  1  1  1  1
  R→L:     1  1  1  1  3  2  1
  Final:   1  2  3  1  3  2  1
  Total = 1+2+3+1+3+2+1 = 13
```

### Heavily Commented C++

```cpp
class Solution {
public:
    int candy(vector<int>& ratings) {
        int n = ratings.size();
        if (n <= 1) return n;

        // GREEDY INSIGHT: Two passes capture all constraints.
        // - Left-to-right: ensures if ratings[i] > ratings[i-1], child i
        //   gets more candy than child i-1.
        // - Right-to-left: ensures if ratings[i] > ratings[i+1], child i
        //   gets more candy than child i+1.
        // Taking max at each position satisfies BOTH constraints simultaneously.

        vector<int> candy(n, 1);  // Everyone gets at least 1 candy

        // PASS 1: Left to Right
        // Guarantee: if you have a higher rating than your LEFT neighbor,
        // you get more candy than them.
        for (int i = 1; i < n; i++) {
            if (ratings[i] > ratings[i - 1]) {
                // This child has higher rating than left neighbor
                // GREEDY: give them exactly 1 more than the left neighbor
                // (minimum needed to satisfy constraint)
                candy[i] = candy[i - 1] + 1;
            }
            // If ratings[i] <= ratings[i-1], leave candy[i] = 1
            // (the right-to-left pass will handle the other direction)
        }

        // PASS 2: Right to Left
        // Guarantee: if you have a higher rating than your RIGHT neighbor,
        // you get more candy than them.
        for (int i = n - 2; i >= 0; i--) {
            if (ratings[i] > ratings[i + 1]) {
                // This child has higher rating than right neighbor
                // GREEDY: need at least candy[i+1]+1 for right constraint
                // But also need to keep the left constraint (from pass 1)
                // → take the MAX of both
                candy[i] = max(candy[i], candy[i + 1] + 1);
            }
        }

        // Sum up all candies — this is the minimum total
        int total = 0;
        for (int c : candy) {
            total += c;
        }
        // O(n) time (two passes), O(n) space
        return total;
    }
};
```

### Dry Run

```
Input: ratings = [1, 0, 2]

Initial: candy = [1, 1, 1]

PASS 1 (Left → Right):
  i=1: ratings[1]=0 > ratings[0]=1? NO → skip
  i=2: ratings[2]=2 > ratings[1]=0? YES → candy[2] = candy[1]+1 = 2
  candy = [1, 1, 2]

PASS 2 (Right → Left):
  i=1: ratings[1]=0 > ratings[2]=2? NO → skip
  i=0: ratings[0]=1 > ratings[1]=0? YES → candy[0] = max(1, candy[1]+1) = max(1,2) = 2
  candy = [2, 1, 2]

Total = 2 + 1 + 2 = 5

---

Input: ratings = [1, 2, 2]

Initial: candy = [1, 1, 1]

PASS 1 (Left → Right):
  i=1: ratings[1]=2 > ratings[0]=1? YES → candy[1] = 2
  i=2: ratings[2]=2 > ratings[1]=2? NO (equal, not greater) → skip
  candy = [1, 2, 1]

PASS 2 (Right → Left):
  i=1: ratings[1]=2 > ratings[2]=2? NO (equal) → skip
  i=0: ratings[0]=1 > ratings[1]=2? NO → skip
  candy = [1, 2, 1]

Total = 1 + 2 + 1 = 4
(Equal ratings do NOT require equal candy — only strictly higher needs more)
```
