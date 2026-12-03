# Day 15 (Wed Aug 26) — Intervals and sweep line — 5 problems

**Skill of the day: sort by the right endpoint, then sweep once.**

Every interval problem is decided before you write a loop, by one question: sort by start, or
sort by end?

| Sort by | Use it when | Today |
|---|---|---|
| start | you are merging overlaps, or counting how many are live at one instant | 56, 253, 759 |
| end | you are choosing the largest set with no clashes, or building DP over everything that finished earlier | 435, 1235 |

The second decision is the touching rule. Do `[1,2]` and `[2,3]` overlap? There is no universal
answer, so ask, then say your choice out loud. If the endpoint is a real point, such as a range
of integers, touching **is** an overlap. If it is an instant, such as a room freed at 2, touching
is **not** an overlap. Half of all interval bugs live in the difference between `>` and `>=`.

Each problem below states its own answer to that question. The five answers are not the same.

Concepts folder: `concepts/intervals/`.

---

## Q1. Merging overlapping maintenance windows · LC 56 — Merge Intervals

**The problem (as an interviewer would say it)**
A data centre has a list of planned maintenance windows, each with a start hour and an end
hour. The windows arrive in no particular order and many of them overlap. Publish the shortest
list of windows that covers exactly the same hours. A window ending at hour 2 and one starting
at hour 2 form one block here, because the hours themselves touch.

**Input / Output**
- Input: `intervals`, an array of `[start, end]` pairs
- Output: the merged list, with no two output intervals overlapping
- Constraints: 1 <= n <= 10000, values from 0 to 10000, `start <= end` always

**Example**
```
Input:  intervals = [[1,3],[2,6],[8,10],[15,18]]
Output: [[1,6],[8,10],[15,18]]
Why:    [1,3] and [2,6] share hours 2 and 3, so they collapse into [1,6].
```

**How to recognise it (under 2 minutes)**
- "same hours covered, fewest windows" -> a union of ranges.
- Merging or unioning -> sort by start.
- Once sorted by start, an overlap can only involve the interval you just wrote out.
- Sorting by start does **not** sort by end, which is what forces a maximum below.
- Touching counts as overlapping here, so the disjoint test is a strict greater-than.

**The idea in plain words**
Sort by start. Walk the list and keep an output list. For each interval, ask whether its start
is past the end of the last output interval. If it is, the two do not touch, so start a new
output interval. Otherwise they overlap, so stretch the last output interval's end.

*Key insight:* stretch with a maximum, never with an assignment. Sorted by start does not mean
sorted by end. On `[[1,10],[2,3]]` an assignment would shrink the block to `[1,3]`, which is
wrong.

**Approach step by step**
1. Sort `intervals`. The default order on a pair is start first, then end, which is what you
   want.
2. Create an empty output list.
3. For each interval, if the output is empty or the interval starts past the last output end,
   push it.
4. Otherwise set the last output end to the maximum of itself and this interval's end.
5. Return the output list.

**Complexity**
- Time: O(n log n) because the sort dominates the single pass.
- Space: O(n) for the output, or O(1) extra if you merge in place with a write index.

**Edge cases to say out loud**
- Touching intervals `[1,2]` and `[2,3]` -> they **do** overlap for this problem, giving
  `[1,3]`. Flip the test to `>=` if the interviewer says touching is allowed to stay separate.
- One interval fully inside another, `[[1,10],[2,3]]` -> `[[1,10]]`, thanks to the maximum.
- Exact duplicates -> merged into one.
- A single interval -> returned unchanged.
- Already disjoint and already sorted -> n pushes and no merges.
- A zero-width interval `[5,5]` -> merges into anything covering hour 5.
- Unsorted input with the widest interval last, `[[2,3],[1,10]]` -> the sort is what saves you.

**Java solution**
```java
class Solution {
    public int[][] merge(int[][] intervals) {
        // Sort by start first, then end.
        Arrays.sort(intervals, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0])
                                                      : Integer.compare(a[1], b[1]));

        List<int[]> merged = new ArrayList<>();

        for (int[] interval : intervals) {
            // Touching intervals such as [1,2] and [2,3] DO overlap here, so the
            // test is a strict '>'. Use '>=' when touching must stay separate.
            boolean isDisjointFromLastMerged =
                merged.isEmpty() || interval[0] > merged.get(merged.size() - 1)[1];

            if (isDisjointFromLastMerged) {
                merged.add(interval);                // start a new block
            } else {
                // max, not assign: sorted by start is not sorted by end.
                int[] last = merged.get(merged.size() - 1);
                last[1] = Math.max(last[1], interval[1]);
            }
        }
        return merged.toArray(new int[0][]);
    }
}
```

**State-wise dry run**
Input: `intervals = [[1,3],[2,6],[8,10],[15,18]]`, which is already in sorted order.

| Step | Current interval | Last merged block | Test: start past that end? | Merged result so far | What happened |
|---|---|---|---|---|---|
| 1 | [1,3] | none yet | not applicable | [[1,3]] | the output was empty, so start a block |
| 2 | [2,6] | [1,3] | 2 > 3, no | [[1,6]] | overlap, so stretch the end to max(3, 6) |
| 3 | [8,10] | [1,6] | 8 > 6, yes | [[1,6],[8,10]] | no touch, so start a new block |
| 4 | [15,18] | [8,10] | 15 > 10, yes | [[1,6],[8,10],[15,18]] | no touch again, third block |

Answer: **[[1,6],[8,10],[15,18]]**. Only step 2 merged, and it needed the maximum because the
incoming end 6 was larger than the block's end 3.

Two short checks on the same code:

| Input | Test | Merged result | What happened |
|---|---|---|---|
| [[1,4],[4,5]] | 4 > 4, no | [[1,5]] | touching intervals merge, as this problem wants |
| [[1,10],[2,3]] | 2 > 10, no | [[1,10]] | the maximum stopped the block from shrinking |

**Same pattern, small change (submit these on LeetCode too)**
- **LC 57 — Insert Interval**: the list is already sorted, so do not re-sort. Copy everything
  ending before the new interval, absorb every overlapper into one running interval, push it,
  then copy the rest.
- **LC 1288 — Remove Covered Intervals**: sort by start ascending and end descending, then
  count intervals whose end beats the running largest end.
- **LC 986 — Interval List Intersections**: two pointers, where each intersection is
  `[max of starts, min of ends]`.
- **LC 763 — Partition Labels**: build one interval per letter from its last position, then
  merge with this exact template.

---

### 45-min SIM — do this one as a full timed interview

Timer at 45:00. Clarify first, and the clarifying question here is the touching rule. Give two
examples, state the approach and complexity before typing, code it, dry run, then sweep the
edge cases. Deliver **both** solutions today: the sweep line and the min-heap. Interviewers
usually ask for the second one right after the first, so the switch should look rehearsed.

## Q2. How many rooms the day's schedule needs · LC 253 — Meeting Rooms II

**The problem (as an interviewer would say it)**
An office has a list of meetings for one day, each with a start time and an end time. Every
meeting needs a room to itself while it runs. A room is free again the instant a meeting ends.
So a meeting ending at 2 and one starting at 2 can share a room. Find the smallest number of
rooms that can host the whole schedule.

**Input / Output**
- Input: `intervals`, an array of `[start, end]` pairs
- Output: the smallest number of rooms needed
- Constraints: 0 <= n <= 10000, times from 0 to 1000000

**Example**
```
Input:  intervals = [[0,30],[5,10],[15,20]]
Output: 2
Why:    [0,30] runs through both others, and [5,10] ends before [15,20] starts.
```

**How to recognise it (under 2 minutes)**
- "smallest number of rooms" is the same as "most meetings running at one instant".
- Say that rephrasing out loud. It turns allocation into a counting question.
- Two standard answers follow: a sweep over sorted endpoints, or a min-heap of end times.
- Touching meetings do **not** overlap here, so the release test uses `<=`.
- This is the opposite convention from LC 56 on the same input shape.

**The idea in plain words**
*Sweep line.* Pull the start times into one array and the end times into another, then sort
each array on its own. The pairing between a start and its end no longer matters, because
concurrency depends only on when events happen. Walk the starts in order. Before counting a new
meeting, release every room whose end time has already been reached. Then add one room and
record the largest count seen.

*Min-heap of end times.* Sort meetings by start. Keep a min-heap of the end times of meetings
currently in rooms, so the top is the room that frees up soonest. For each meeting, if that
soonest room is already free, pop it once and reuse the room. Then push this meeting's end. The
heap size is the number of rooms in use.

*Key insight for the heap version:* one pop is enough, because you need only one room right
now. That keeps the heap size from ever shrinking, so the final size is the peak. A version
that pops in a loop is also correct, but then you must track the largest size separately.

**Approach step by step**
1. Return 0 for an empty list.
2. Sweep: copy the starts and the ends into two arrays and sort each.
3. Walk the starts with a lagging index into the ends.
4. Release while `ends[releaseIndex] <= currentStart`, then add one room.
5. Track the largest room count seen and return it.
6. Heap: sort by start, pop once when the top end is at most the current start, then push the
   current end. Return the heap size.

**Complexity**
- Time: O(n log n) for either method, because of the sorting.
- Space: O(n) for the two endpoint arrays, or O(n) for the heap.

**Edge cases to say out loud**
- Touching meetings `[1,2]` and `[2,3]` -> **1 room**, because touching is not an overlap here.
  LC 56 merges the same pair. Say that difference out loud.
- Empty input -> 0.
- One meeting -> 1.
- Every meeting identical -> n rooms.
- Fully nested meetings `[[1,10],[2,9],[3,8]]` -> 3 rooms.
- All disjoint -> 1 room.
- A zero-length meeting `[5,5]` -> needs no room of its own under this convention.
- Never read the top of an empty heap. The emptiness check must come first in the condition.
- Unsorted input -> the heap method needs the sort by start, or the answer is silently wrong.

**Java solution**
```java
class Solution {
    // Method A: sweep line over the two endpoint lists.
    public int minMeetingRooms(int[][] intervals) {
        final int n = intervals.length;
        if (n == 0) return 0;

        int[] startTimes = new int[n], endTimes = new int[n];
        for (int i = 0; i < n; ++i) {
            startTimes[i] = intervals[i][0];
            endTimes[i]   = intervals[i][1];
        }

        // The pairing is dropped on purpose: concurrency depends only on when
        // events happen, not on which start belongs to which end.
        Arrays.sort(startTimes);
        Arrays.sort(endTimes);

        int roomsInUse = 0;
        int peakRooms = 0;
        int releaseIndex = 0;

        for (int i = 0; i < n; ++i) {
            // Release first. '<=' means a meeting ending at t frees the room for
            // one starting at t. Use '<' when touching counts as an overlap.
            while (releaseIndex < n && endTimes[releaseIndex] <= startTimes[i]) {
                --roomsInUse;
                ++releaseIndex;
            }
            ++roomsInUse;                             // this meeting takes a room
            peakRooms = Math.max(peakRooms, roomsInUse);
        }
        return peakRooms;
    }

    // Method B: min-heap of the end times of the meetings currently in rooms.
    public int minMeetingRoomsWithHeap(int[][] intervals) {
        if (intervals.length == 0) return 0;
        Arrays.sort(intervals, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0])
                                                      : Integer.compare(a[1], b[1]));   // by start

        PriorityQueue<Integer> endTimesInUse = new PriorityQueue<>();   // min-heap

        for (int[] meeting : intervals) {
            final int start = meeting[0];
            final int end   = meeting[1];

            // Emptiness is checked first, so the top is never read on an empty heap.
            // Exactly ONE pop: one room is enough, and the size then never shrinks.
            final boolean soonestRoomIsFree =
                !endTimesInUse.isEmpty() && endTimesInUse.peek() <= start;
            if (soonestRoomIsFree) endTimesInUse.poll();

            endTimesInUse.offer(end);
        }
        return endTimesInUse.size();
    }
}
```

**State-wise dry run**
Input: `intervals = [[0,30],[5,10],[15,20]]`

Sweep line, with `startTimes = [0,5,15]` and `endTimes = [10,20,30]`:

| Step | Current start | Release test | Rooms released | Rooms in use | Peak rooms | What happened |
|---|---|---|---|---|---|---|
| 1 | 0 | 10 <= 0, no | none | 1 | 1 | the first meeting takes a room |
| 2 | 5 | 10 <= 5, no | none | 2 | 2 | nothing has ended yet, so a second room opens |
| 3 | 15 | 10 <= 15, yes, then 20 <= 15, no | one | 2 | 2 | the meeting ending at 10 freed its room, which is reused |

Answer: **2**. The peak column never rose above 2, so two rooms host the whole schedule.

Min-heap of end times, over the same input sorted by start:

| Step | Current meeting | Soonest end (heap top) | Pop? | Heap contents after | Rooms in use | What happened |
|---|---|---|---|---|---|---|
| 1 | [0,30] | heap is empty | no | {30} | 1 | no room exists yet, so open one |
| 2 | [5,10] | 30 | 30 <= 5 is false | {10,30} | 2 | the busiest room is still busy, open a second |
| 3 | [15,20] | 10 | 10 <= 15 is true | {20,30} | 2 | the room that freed at 10 is reused, so the size holds |

Answer: **2**, read straight off the final heap size.

Convention check on `[[1,2],[2,3]]`: push 2, then `2 <= 2` is true, so pop and push 3. The heap
size is **1**, so one room. LC 56 merges that same pair into `[1,3]`. Same input, different
question, different rule.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 2402 — Meeting Rooms III**: two heaps, one of free room ids and one of
  `(endTime, roomId)`. Delayed meetings take the lowest free id, so rooms must be freed in a
  loop.
- **LC 1094 — Car Pooling**: the same sweep written as a difference array over a small fixed
  time axis, which needs no sort at all.
- **LC 1229 — Meeting Scheduler**: two pointers over two sorted lists, looking for the first
  overlap that is long enough.
- **LC 731 — My Calendar II**, **LC 1854 — Maximum Population Year**, **LC 2251 — Number of
  Flowers in Full Bloom**: "how many are live at time t" in different clothes.
- **LC 452 — Minimum Number of Arrows to Burst Balloons**: the greedy cousin, and the neighbour
  of Q3 below.

---

## Q3. Dropping the fewest bookings to clear all clashes · LC 435 — Non-overlapping Intervals

**The problem (as an interviewer would say it)**
A shared lab has a list of bookings, each with a start and an end. Some of them clash. You may
cancel bookings but not move them. Cancel as few as possible so that no two remaining bookings
clash. A booking that ends exactly when another starts is fine, because the lab is handed over
at that instant.

**Input / Output**
- Input: `intervals`, an array of `[start, end]` pairs
- Output: the fewest bookings to cancel
- Constraints: 1 <= n <= 100000, values from -50000 to 50000

**Example**
```
Input:  intervals = [[1,2],[2,3],[3,4],[1,3]]
Output: 1
Why:    cancel [1,3] and the other three fit end to end.
```

**How to recognise it (under 2 minutes)**
- "cancel the fewest" is the same as "keep the most", then subtract.
- Keeping the largest clash-free set is activity selection, which is greedy.
- Greedy on a maximum clash-free subset -> sort by end.
- Touching bookings do **not** clash here, so the keep test is `>=`.
- Sorting by start or by length gives wrong answers, and you should be able to name a
  counterexample for each.

**The idea in plain words**
Sort by end time. Walk the list and keep a booking whenever it starts at or after the last kept
end. Every kept booking pushes the frontier forward as little as possible, which leaves the most
room for the rest. The answer is the total count minus the kept count.

*The exchange argument in plain words:* let `x` be the booking that ends earliest. Take any
best possible answer. If it does not contain `x`, look at its own earliest-ending booking `y`.
Everything else in that answer starts at or after `y` ends. Since `x` ends no later than `y`,
swapping `y` out for `x` still clashes with nothing. The set stays the same size. So some best
answer contains `x`. Taking `x` is therefore never a mistake, and the same argument applies to
what remains.

**Approach step by step**
1. Return 0 when there are fewer than two bookings.
2. Sort by end ascending.
3. Set `keptCount = 0` and `lastKeptEnd` to a very small sentinel.
4. For each booking, keep it when its start is at least `lastKeptEnd`.
5. On keeping it, set `lastKeptEnd` to its end.
6. Return the total count minus `keptCount`.

**Complexity**
- Time: O(n log n) because of the sort.
- Space: O(1) extra, since only two counters are kept.

**Edge cases to say out loud**
- Touching bookings `[1,2]` and `[2,3]` -> they do **not** clash, so both are kept. That is the
  opposite of LC 56 on the same pair.
- Empty or single booking -> 0 cancellations.
- n copies of the same booking -> keep 1 and cancel n - 1.
- All disjoint -> 0 cancellations.
- Fully nested, `[[1,100],[2,3],[4,5]]` -> sorting by end puts `[2,3]` first, so two are kept
  and one is cancelled.
- Endpoints can reach the int limits, so widen the sentinel to a 64-bit minimum.
- Two bookings with the same end -> either order works, since the frontier lands in the same
  place.

**Java solution**
```java
class Solution {
    public int eraseOverlapIntervals(int[][] intervals) {
        if (intervals.length <= 1) return 0;

        // Sort by END ascending. The earliest finisher is always safe to keep,
        // and it leaves the most room for everything after it.
        Arrays.sort(intervals, (left, right) -> Integer.compare(left[1], right[1]));

        int keptCount = 0;
        long lastKeptEnd = Long.MIN_VALUE;      // widened: endpoints reach int limits

        for (int[] booking : intervals) {
            final int start = booking[0];
            final int end   = booking[1];

            // '>=' means touching bookings do NOT clash for this problem.
            final boolean fitsAfterLastKept = start >= lastKeptEnd;
            if (fitsAfterLastKept) {
                ++keptCount;
                lastKeptEnd = end;              // move the frontier to this end
            }
            // Otherwise it clashes with the kept one, so cancel it. Sorting by end
            // guarantees the cancelled one is the later-ending of the two.
        }
        return intervals.length - keptCount;
    }
}
```

**State-wise dry run**
Input: `intervals = [[1,2],[2,3],[3,4],[1,3]]`

Sorted by end gives `[[1,2],[2,3],[1,3],[3,4]]` with ends 2, 3, 3, 4. The two bookings ending
at 3 may come in either order, and the answer is the same.

| Step | Current interval | lastKeptEnd before | Test: start at least that end? | Kept count | lastKeptEnd after | What happened |
|---|---|---|---|---|---|---|
| 1 | [1,2] | very small | 1 >= sentinel, yes | 1 | 2 | the earliest finisher is always kept |
| 2 | [2,3] | 2 | 2 >= 2, yes | 2 | 3 | touching is allowed, so this one fits |
| 3 | [1,3] | 3 | 1 >= 3, no | 2 | 3 | clashes with the kept booking, so cancel it |
| 4 | [3,4] | 3 | 3 >= 3, yes | 3 | 4 | touching again, so it fits |

Answer: **1**. Four bookings minus three kept leaves one cancellation, which is `[1,3]`.

Counterexample check for the sort order. On `[[1,100],[2,3],[3,4]]`, sorting by end gives
`[[2,3],[3,4],[1,100]]`, so two are kept and one is cancelled. Sorting by start would keep
`[1,100]` first and cancel both others, which is two cancellations. Sorting by length fails too:
a short interval can straddle two others and block them both.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 452 — Minimum Number of Arrows to Burst Balloons**: the same greedy, counting kept shots.
  Here touching balloons **do** share an arrow, so the test flips to `>`. Same code, opposite
  convention.
- **LC 646 — Maximum Length of Pair Chain**: activity selection with a rename, using a strict
  greater-than.
- **LC 1288 — Remove Covered Intervals**: sort by start ascending and end descending instead.
- **LC 300 — Longest Increasing Subsequence**: the same "best chain so far" shape once the key
  is a single number.
- **LC 1235 — Maximum Profit in Job Scheduling**: what you write when each interval carries a
  weight and this greedy stops working. That is Q4.

---

## Q4. Picking the most profitable set of jobs · LC 1235 — Maximum Profit in Job Scheduling

**The problem (as an interviewer would say it)**
A contractor is offered a list of jobs. Each job has a start day, an end day and a payment.
Only one job can run at a time, and a job cannot be split. A job ending on the same day another
starts is fine, so both can be taken. Choose the set of jobs with the largest total payment.

**Input / Output**
- Input: `startTime`, `endTime`, `profit`, three arrays of equal length
- Output: the largest total profit
- Constraints: 1 <= n <= 50000, times from 1 to 1000000000, profit from 1 to 10000

**Example**
```
Input:  startTime = [1,2,3,3], endTime = [3,4,5,6], profit = [50,10,40,70]
Output: 120
Why:    take the job [1,3] paying 50 and the job [3,6] paying 70.
```

**How to recognise it (under 2 minutes)**
- Intervals now carry a payment -> greedy by earliest end dies, since one fat job can beat three
  thin ones.
- So it is DP, and the state must be over end times.
- Taking job `i` only depends on the best profit among jobs that finished by its start.
- Sort by end and that set becomes a prefix of the array, which a binary search can locate.
- Three tools, three jobs: sorting makes the prefix, DP makes the choice, binary search finds
  the prefix boundary.

**The idea in plain words**
Pack each job as `(end, start, profit)` and sort ascending, which orders by end day. Let
`bestProfit[i]` mean the largest profit using only the first `i` jobs in that order. For job
`i` you either skip it, keeping `bestProfit[i - 1]`, or take it. If you take it, you may add
the best profit from every job that finished by its start day. Because the array is sorted by
end, those jobs are exactly a prefix, and the prefix length is a binary search away.

*Why `upperBound` and not `lowerBound`:* you want the count of ends that are at or before the
start day, since a job ending exactly on your start day is compatible. `upperBound` returns
the position just past the last such end, so the distance from the beginning **is** that count.
No adjustment by one is needed. If the rule were strictly before, use `lowerBound` instead.

**Approach step by step**
1. Pack every job as `(end, start, profit)` and sort ascending.
2. Copy the end days into their own sorted array so it can be searched.
3. Let `bestProfit[0] = 0`.
4. For each `i` from 1 to n, read the current job's start and payment.
5. Count how many of the first `i - 1` jobs end at or before that start, using `upperBound`.
6. Set `bestProfit[i]` to the larger of skipping and taking.
7. Return `bestProfit[n]`.

**Complexity**
- Time: O(n log n) for the sort plus O(n log n) for the n binary searches.
- Space: O(n) for the packed jobs, the end days and the DP array.

**Edge cases to say out loud**
- A job ending exactly when another starts -> compatible, and `upperBound` already handles it.
- A single job -> its own payment.
- All jobs overlapping each other -> the single largest payment.
- All jobs disjoint -> the sum of every payment.
- Two jobs with the same end day -> the end array is non-decreasing, and `upperBound` counts
  past all equal values, so both stay visible.
- Overflow: 50000 jobs paying at most 10000 each caps the total at 500 million, which fits in
  int. Say that you checked.
- A zero-length job such as day 3 to day 3 -> compatible with everything ending by day 3.
- The search must stop at `i - 1`, not at the end of the array, or a job can see itself.

**Java solution**
```java
class Solution {
    public int jobScheduling(int[] startTime, int[] endTime, int[] profit) {
        final int n = startTime.length;

        // {end, start, payment} so the sort orders by END day.
        // That is what makes the compatible jobs a PREFIX of the array.
        int[][] jobsByEnd = new int[n][];
        for (int i = 0; i < n; ++i)
            jobsByEnd[i] = new int[] {endTime[i], startTime[i], profit[i]};
        Arrays.sort(jobsByEnd, (a, b) -> {
            for (int c = 0; c < 3; ++c)
                if (a[c] != b[c]) return Integer.compare(a[c], b[c]);
            return 0;
        });

        int[] endDaysSorted = new int[n];
        for (int i = 0; i < n; ++i) endDaysSorted[i] = jobsByEnd[i][0];

        // bestProfit[i] = largest profit using only the first i jobs in end order.
        // It never decreases, which is why reading it at a prefix length is valid.
        int[] bestProfit = new int[n + 1];

        for (int i = 1; i <= n; ++i) {
            final int startDay = jobsByEnd[i - 1][1];
            final int payment  = jobsByEnd[i - 1][2];

            final int compatibleCount = countJobsFinishedBy(endDaysSorted, i - 1, startDay);

            final int profitIfSkipped = bestProfit[i - 1];
            final int profitIfTaken   = bestProfit[compatibleCount] + payment;
            bestProfit[i] = Math.max(profitIfSkipped, profitIfTaken);
        }
        return bestProfit[n];
    }

    // How many of the first jobCount jobs finish at or before startDay?
    // upperBound sits just past the last such end, so the index IS the count.
    private int countJobsFinishedBy(int[] endDaysSorted, int jobCount, int startDay) {
        return upperBound(endDaysSorted, 0, jobCount, startDay);
    }

    // First index in [from, to) whose value is > target (to if none).
    // Arrays.binarySearch is not used: with duplicates it may return any matching index.
    private int upperBound(int[] sorted, int from, int to, int target) {
        int lo = from, hi = to;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (sorted[mid] <= target) lo = mid + 1;
            else                       hi = mid;
        }
        return lo;
    }
}
```

**State-wise dry run**
Input: `startTime = [1,2,3,3]`, `endTime = [3,4,5,6]`, `profit = [50,10,40,70]`

Packed and sorted by end: `(3,1,50)`, `(4,2,10)`, `(5,3,40)`, `(6,3,70)`. So
`endDaysSorted = [3,4,5,6]` and `bestProfit[0] = 0`.

| Step | i | Job (end, start, payment) | Ends searched | Compatible count | Skip value | Take value | bestProfit[i] | What happened |
|---|---|---|---|---|---|---|---|---|
| 1 | 1 | (3, 1, 50) | none | 0 | 0 | 0 + 50 = 50 | 50 | nothing finished before day 1, so take it alone |
| 2 | 2 | (4, 2, 10) | [3] | 0 | 50 | 0 + 10 = 10 | 50 | day 3 is after day 2, so this job pays too little to take |
| 3 | 3 | (5, 3, 40) | [3,4] | 1 | 50 | 50 + 40 = 90 | 90 | one job ends by day 3, so stack 40 on top of 50 |
| 4 | 4 | (6, 3, 70) | [3,4,5] | 1 | 90 | 50 + 70 = 120 | 120 | the same prefix, but a larger payment wins |

Answer: **120**. Step 4 takes the job paying 70 on top of `bestProfit[1] = 50`, which is the job
`[1,3]`. They are compatible because one ends on day 3 and the other starts on day 3.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 2054 — Two Best Non-Overlapping Events**: the same sort by end plus binary search, but a
  suffix maximum replaces the DP because exactly two events are taken.
- **LC 1751 — Maximum Number of Events That Can Be Attended II**: the k-event version, so the
  DP gains a second dimension with the same binary search inside.
- **LC 1353 — Maximum Number of Events That Can Be Attended**: the contrast case. Unweighted and
  one day per event, so a min-heap greedy over days beats DP.
- **LC 646 — Maximum Length of Pair Chain**: the unweighted ancestor of this problem.
- **LC 1027 — Longest Arithmetic Subsequence** and **LC 300 — Longest Increasing Subsequence**:
  DP over a sorted key, same shape.

---

## Q5. Finding a slot when the whole team is free · LC 759 — Employee Free Time

**The problem (as an interviewer would say it)**
Every member of a team hands you their busy blocks for the day. Each person's own blocks are
already sorted and never overlap each other. You want the times when nobody is busy, but only
between the team's first commitment and its last one. Two busy blocks that merely touch leave
no gap at all, so report nothing there.

**Input / Output**
- Input: `schedule`, one sorted list of busy `Interval` objects per employee
- Output: the common free intervals, in increasing order, excluding zero-width gaps
- Constraints: 1 to 50 employees, 1 to 50 blocks each, times from 0 to 100000000

**Example**
```
Input:  schedule = [[[1,2],[5,6]],[[1,3]],[[4,10]]]
Output: [[3,4]]
Why:    hours 1 to 3 are busy, then 4 to 10 are busy, so only 3 to 4 is free.
```

**How to recognise it (under 2 minutes)**
- "when is nobody busy" is the gaps in the union of all busy blocks.
- So build the union first, exactly as in LC 56, then report the holes.
- Merging or unioning -> sort by start.
- Free time only exists between commitments, never before the first or after the last.
- Touching busy blocks give a zero-width gap, which is not an answer, so use a strict `>`.

**The idea in plain words**
Flatten every employee's blocks into one list and sort by start. Sweep with a single number,
`busyUntil`, which is the furthest busy point covered so far. For each later block, if its start
is past `busyUntil`, everyone is free in between, so report that gap. Then move `busyUntil`
forward with a maximum, so a nested block never pulls the frontier backwards.

*Alternative worth naming:* a k-way merge with a min-heap of `(start, employee, blockIndex)`.
That pulls blocks in global start order without re-sorting, at O(N log k). Give it when the
interviewer says the lists are huge and must not be re-sorted.

**Approach step by step**
1. Flatten every employee's blocks into one list, tolerating empty schedules.
2. Return empty when the flattened list is empty.
3. Sort by start.
4. Set `busyUntil` to the end of the first block.
5. For each later block, report `[busyUntil, start]` when its start is past `busyUntil`.
6. Set `busyUntil` to the maximum of itself and that block's end.

**Complexity**
- Time: O(N log N) where N is the total number of blocks, because of the sort.
- Space: O(N) for the flattened list. The heap variant is O(N log k) time and O(k) space.

**Edge cases to say out loud**
- Touching busy blocks `[1,2]` and `[2,3]` -> no free interval, because the gap has zero width.
- One employee with one block -> no free time at all.
- Everyone busy at exactly the same time -> one merged block, so no output.
- A nested block, `[[1,10]]` and `[[2,3]]` -> `busyUntil` must stay 10, so no output.
- Everyone free during the same stretch -> exactly one gap.
- An employee with an empty schedule -> contributes nothing, and the flatten must survive it.
- An empty flattened list -> return empty before touching the first element.
- Nothing is ever reported before the first start or after the last end.

**Java solution**
```java
/*
 * // Definition for an Interval.
 * class Interval {
 *     public int start;
 *     public int end;
 *     public Interval() {}
 *     public Interval(int _start, int _end) {
 *         start = _start;
 *         end = _end;
 *     }
 * }
 */
class Solution {
    public List<Interval> employeeFreeTime(List<List<Interval>> schedule) {
        // Flatten every employee's busy blocks, merge them, then report the holes.
        List<Interval> allBusyBlocks = new ArrayList<>();
        for (List<Interval> employeeBlocks : schedule)
            allBusyBlocks.addAll(employeeBlocks);

        List<Interval> freeTime = new ArrayList<>();
        if (allBusyBlocks.isEmpty()) return freeTime;

        allBusyBlocks.sort((left, right) -> Integer.compare(left.start, right.start));

        int busyUntil = allBusyBlocks.get(0).end;      // furthest busy point covered

        for (int i = 1; i < allBusyBlocks.size(); ++i) {
            Interval block = allBusyBlocks.get(i);

            // Strict '>': touching blocks leave a zero-width gap, which is not
            // free time. Nothing is reported before the first or after the last.
            if (block.start > busyUntil)
                freeTime.add(new Interval(busyUntil, block.start));

            // max, not assign: a nested block must not pull the frontier back.
            busyUntil = Math.max(busyUntil, block.end);
        }
        return freeTime;
    }
}
```

**k-way merge variant (when re-sorting is off the table)**
```java
static List<Interval> employeeFreeTimeWithHeap(List<List<Interval>> schedule) {
    // {start, employeeIndex, blockIndex} pulls blocks in global start order
    // while only k of them are resident at any moment.
    PriorityQueue<int[]> minHeap = new PriorityQueue<>((a, b) -> {
        for (int c = 0; c < 3; ++c)
            if (a[c] != b[c]) return Integer.compare(a[c], b[c]);
        return 0;
    });

    for (int employee = 0; employee < schedule.size(); ++employee)
        if (!schedule.get(employee).isEmpty())
            minHeap.offer(new int[] {schedule.get(employee).get(0).start, employee, 0});

    List<Interval> freeTime = new ArrayList<>();
    if (minHeap.isEmpty()) return freeTime;

    int busyUntil = -1;
    while (!minHeap.isEmpty()) {
        int[] top = minHeap.poll();
        final int start = top[0], employee = top[1], blockIndex = top[2];

        if (busyUntil >= 0 && start > busyUntil)
            freeTime.add(new Interval(busyUntil, start));
        busyUntil = Math.max(busyUntil, schedule.get(employee).get(blockIndex).end);

        final int nextBlock = blockIndex + 1;
        if (nextBlock < schedule.get(employee).size())
            minHeap.offer(new int[] {schedule.get(employee).get(nextBlock).start, employee, nextBlock});
    }
    return freeTime;
}
```

**State-wise dry run**
Input: `schedule = [[[1,2],[5,6]],[[1,3]],[[4,10]]]`

Flattened: `[1,2]`, `[5,6]`, `[1,3]`, `[4,10]`. Sorted by start: `[1,2]`, `[1,3]`, `[4,10]`,
`[5,6]`. The two blocks starting at 1 may come in either order, and the answer is the same.

| Step | Current block | busyUntil before | Test: start past busyUntil? | Free interval reported | busyUntil after | What happened |
|---|---|---|---|---|---|---|
| 1 | [1,2] | none yet | not applicable | none | 2 | the first block sets the frontier |
| 2 | [1,3] | 2 | 1 > 2, no | none | 3 | overlapping block pushed the frontier to 3 |
| 3 | [4,10] | 3 | 4 > 3, yes | [3,4] | 10 | a real gap of one hour, then a long busy block |
| 4 | [5,6] | 10 | 5 > 10, no | none | 10 | nested inside, and the maximum stopped a bogus report |

Answer: **[[3,4]]**. Only step 3 found a start past the frontier, and step 4 shows why the
frontier must move with a maximum.

Touching check: on `[[[1,2]],[[2,3]]]` the sorted list is `[1,2]`, `[2,3]`, `busyUntil` is 2,
and `2 > 2` is false. So the output is empty, because a zero-width gap is not free time.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 986 — Interval List Intersections**: two pointers over two sorted lists, taking
  `[max of starts, min of ends]` and advancing whichever ends first.
- **LC 1229 — Meeting Scheduler**: the same two-pointer walk, filtered by a minimum duration.
- **LC 56 — Merge Intervals** and **LC 57 — Insert Interval**: the union template this is built
  on.
- **LC 632 — Smallest Range Covering Elements from K Lists**: the same k-way heap, tracking the
  running largest value instead of gaps.
- **LC 1272 — Remove Interval**: the complement of a union, which is this sweep with the output
  inverted.

---

## Brief — LC 715 Range Module (15-minute read, design-day cousin)

Why it belongs today: every problem above sorts once and sweeps once. LC 715 is the online
version, where ranges are added and removed forever. So you need an interval store with ordered
lookup, not a sorted array. Use a `TreeMap<Integer, Integer>` from start to end, holding a canonical set of
disjoint, non-touching intervals. Keeping that invariant true after every operation is the whole
problem.

- **Convention:** endpoints here are half-open, written `[left, right)`. So `[1,2)` and `[2,3)`
  touch and are stored merged as `[1,3)`. Touching ranges **do** merge in this problem.
- **Invariant:** stored intervals are disjoint and never adjacent. That makes a query a single
  lookup, and stops the map from filling up with fragments.
- **addRange(left, right):** find the first interval that could touch, using
  `higherKey(left)` and stepping back one (`floorEntry`) when the previous interval reaches `left`. Then
  absorb forward while the next start is at most `right`, widening `left` and `right`, and
  erasing as you go. Finally store the widened interval. Amortised O(log n) per operation.
- **queryRange(left, right):** step back one from `higherKey(left)` (that is `floorEntry(left)`) and check that this single
  interval covers the whole query. One interval must cover it, because the store is canonical.
- **removeRange(left, right):** the same scan, but each overlapper leaves up to two survivors:
  the piece before `left` and the piece after `right`. Erase the original either way.
- **The four overlap cases** for a stored interval `[s, e)` against the operand `[left, right)`:
  1. **Disjoint**, when `e <= left` or `s >= right`. Leave it alone. For add, this is also the
     stopping condition of the loop.
  2. **Stored fully inside the operand**, when `left <= s` and `e <= right`. Add absorbs and
     erases it. Remove erases it, and nothing survives.
  3. **Stored strictly contains the operand**, when `s < left` and `right < e`. Add has nothing
     to do. Remove **splits** it into `[s, left)` and `[right, e)`. This is the case people
     forget, and the only one that grows the map.
  4. **Partial overlap on one side**, when `s < left < e <= right`, or `left <= s < right < e`.
     Add widens the boundary and merges. Remove truncates the surviving side.
- **Edge cases:** `left == right` is an empty range and a no-op. Adding a range that bridges two
  stored intervals must merge all three. Removing a range spanning several intervals erases the
  middles and truncates the two ends. Never change a map key in place: erase and re-insert.
- **Alternatives:** a dynamic segment tree with lazy propagation handles the billion-wide
  coordinate range with a better worst case. It is also far more code.
- **Cousins:** **LC 731 — My Calendar II**, and **LC 732 — My Calendar III**, which is the
  online form of LC 253. Also **LC 352 — Data Stream as Disjoint Intervals**, the same store
  with inserts only.

---

## 60-second recap

Sort by start when merging, unioning, or counting how many are live. Sort by end when choosing
the largest clash-free set, or building DP over what finished earlier.

The touching question, `[1,2]` against `[2,3]`, has a different answer in every problem:

| LC | Question | Do they overlap? | The test in code | Result on that pair |
|---|---|---|---|---|
| 56 | merge windows | yes | strict `>` | one block, [1,3] |
| 253 | count rooms | no | `<=` release, or top `<=` start | 1 room |
| 435 | keep bookings | no | `>=` keep test | both kept |
| 452 | burst balloons | yes | strict `>` | one arrow |
| 1235 | schedule jobs | no, so both are takeable | `upperBound` on ends | both takeable |
| 759 | find free time | no gap exists | strict `>` | nothing reported |

| LC | The one thing to remember |
|---|---|
| 56 | Sort, then push when the start is past the last end, else stretch with a maximum. The maximum is mandatory, because sorted by start is not sorted by end. |
| 253 | Rooms equal peak concurrency. Sweep: sort starts and ends separately, release before counting. Heap: sort by start, pop once when the top end is at most the start, then push. The size then never shrinks, so the final size is the peak. |
| 435 | Sort by end, keep when the start is at least the last kept end, answer is n minus kept. The earliest finisher is always safe, by the exchange argument. |
| 1235 | Weights kill greedy. Sort by end, then `bestProfit[i] = max(skip, bestProfit[compatibleCount] + payment)`, with the count from `upperBound` capped at `i - 1`. |
| 759 | Flatten, sort by start, move `busyUntil` with a maximum, and report a gap only when a start is strictly past it. The k-way heap version avoids re-sorting. |
| 715 | An online store as `TreeMap<start, end>`, kept disjoint and non-touching. Add absorbs forward and erases. Remove leaves up to two survivors, and the contains case is the split everyone forgets. |

**Log in `PROGRESS.md`:** recognition time, dry-run bugs, verdict AGAIN / OK / FAST.
Tomorrow's warm-up is re-deriving LC 1235 from memory, saying the `upperBound` reason aloud
before writing the line.
