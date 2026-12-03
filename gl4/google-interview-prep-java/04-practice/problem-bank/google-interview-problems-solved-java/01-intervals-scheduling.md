# Interval Scheduling with Resources

The single most frequently asked Google L4 pattern. Every problem below reduces to
"how many overlapping intervals exist at the worst moment?" or "assign intervals to
numbered resources greedily."

Core tools: **sweep line** (sort events, scan left-to-right) and **two-heap scheduling**
(free-resource heap + busy-resource heap).

---

## 1. Meeting Rooms II -- Minimum Number of Rooms

**Pattern**: Sweep line / min-heap on end times
**Key Insight**: The answer equals the maximum number of meetings that overlap at any
single instant; a sweep line counts exactly that.

Half-open intervals `[start, end)` -- a meeting ending at 10 does NOT conflict with
one starting at 10.

### Visual Example

```
Timeline:  0----5----10---15---20---25---30
Room 0:    [=========================]         [0, 30)
Room 1:         [====]                         [5, 10)
Room 2:                    [====]              [15, 20)

At t=5 three meetings overlap? No:
  - [0,30) is active
  - [5,10) just started   --> 2 concurrent meetings
At t=15:
  - [0,30) is active
  - [15,20) just started  --> 2 concurrent meetings
Peak overlap = 2, so answer = 2.
```

### Approach A: Sweep Line (Preferred)

```java
import java.util.*;

class MeetingRooms {
    static int minMeetingRooms(int[][] intervals) {
        // Build an event list: +1 when a meeting starts, -1 when it ends.
        // Because intervals are half-open [s, e), a start at time t and
        // an end at time t do NOT conflict.  We process ends before starts
        // at the same time by giving end-events a smaller second key.
        List<int[]> events = new ArrayList<>(); // {time, delta}

        for (int[] iv : intervals) {
            // +1 at the start means "one more room needed from this moment"
            events.add(new int[]{iv[0], +1});
            // -1 at the end means "one room freed at this moment"
            events.add(new int[]{iv[1], -1});
        }

        // Sort by time.  Ties broken by delta: -1 < +1, so a room is freed
        // before a new one is requested at the same instant.  This correctly
        // implements half-open [start, end).
        events.sort((a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));

        int rooms = 0, peak = 0;

        for (int[] e : events) {
            int delta = e[1];
            // Update running count of concurrently active meetings
            rooms += delta;
            // Track the historical maximum -- that is our answer
            peak = Math.max(peak, rooms);
        }

        return peak;
    }
}
```

### Approach B: Min-Heap on End Times

```java
import java.util.*;

class MeetingRoomsHeap {
    static int minMeetingRoomsHeap(int[][] intervals) {
        // Sort meetings by start time so we process them chronologically
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));

        // Min-heap stores the end times of meetings currently occupying rooms.
        // The top of the heap is the room that frees up earliest.
        PriorityQueue<Integer> endTimes = new PriorityQueue<>();

        for (int[] iv : intervals) {
            // If the earliest-ending meeting finishes at or before this
            // meeting's start, we can reuse that room (half-open: end <= start).
            if (!endTimes.isEmpty() && endTimes.peek() <= iv[0]) {
                endTimes.poll();   // free the room
            }

            // Assign a room to this meeting (push its end time)
            endTimes.offer(iv[1]);
        }

        // The heap size equals the number of rooms in use at the end,
        // which equals the peak overlap because we only add when we must.
        return endTimes.size();
    }
}
```

### Dry Run: `[[0,30], [5,10], [15,20]]`

**Sweep Line**

```
Build events from intervals:
  [0,30) --> (0, +1), (30, -1)
  [5,10) --> (5, +1), (10, -1)
  [15,20) --> (15, +1), (20, -1)

Sorted events (by time, then delta):
  (0, +1), (5, +1), (10, -1), (15, +1), (20, -1), (30, -1)

Process:
  t=0,  delta=+1  --> rooms = 0+1 = 1,  peak = max(0,1) = 1
  t=5,  delta=+1  --> rooms = 1+1 = 2,  peak = max(1,2) = 2
  t=10, delta=-1  --> rooms = 2-1 = 1,  peak = 2 (unchanged)
  t=15, delta=+1  --> rooms = 1+1 = 2,  peak = 2 (unchanged)
  t=20, delta=-1  --> rooms = 2-1 = 1,  peak = 2
  t=30, delta=-1  --> rooms = 1-1 = 0,  peak = 2

Answer: 2
```

**Min-Heap**

```
Sort by start: [[0,30], [5,10], [15,20]]  (already sorted)

Step 1: meeting [0,30]
  Heap is empty, no room to reuse.
  Push end=30.
  endTimes: {30}          (heap size = 1)

Step 2: meeting [5,10]
  Heap top = 30.  30 <= 5?  No. Cannot reuse.
  Push end=10.
  endTimes: {10, 30}      (heap size = 2)

Step 3: meeting [15,20]
  Heap top = 10.  10 <= 15?  Yes! Reuse that room.
  Pop 10.  Push end=20.
  endTimes: {20, 30}      (heap size = 2)

Answer: heap size = 2
```

---

## 2. Meeting Rooms III -- Assign Meetings to Numbered Rooms with Delays

**LeetCode 2402**

**Pattern**: Two priority queues -- free rooms (min-heap by index) and busy rooms
(min-heap by `(end_time, room_index)`)
**Key Insight**: When no room is free, fast-forward time to the earliest busy room's
end time, free it, then assign. The meeting's duration stays the same even though its
actual start is delayed.

Rules:
- `n` rooms labeled `0..n-1`.
- Meetings sorted by start time. Assign to the lowest-indexed free room.
- If no room is free, wait for the earliest one (tie-break: smallest index).
- The delayed meeting still lasts `end - start` minutes from its actual start.
- Return the room that hosted the most meetings (tie-break: smallest index).

### Visual Example

```
n = 2,  meetings = [[0,10],[1,5],[2,7],[3,4]]

Timeline:
Room 0: [====0,10====]       [delayed 2,7 -> 10,15]
Room 1:  [==1,5==]  [3,4->5,6]
                     ^-- delayed because room 1 busy until 5

Room 0 hosted 2 meetings, Room 1 hosted 2 meetings.
Tie-break smallest index --> answer = 0.
```

### Solution (Heavily Commented)

```java
import java.util.*;

class MostBooked {
    static int mostBooked(int n, int[][] meetings) {
        // Sort meetings by start time -- we process them in chronological order
        Arrays.sort(meetings, (a, b) -> Integer.compare(a[0], b[0]));

        // free: min-heap of room indices that are currently available
        // Smallest index on top so we always pick the lowest-numbered free room
        PriorityQueue<Integer> free = new PriorityQueue<>();

        // busy: min-heap of {end_time, room_index}
        // Earliest-ending room on top; ties broken by smallest room index
        PriorityQueue<long[]> busy = new PriorityQueue<>((a, b) ->
            a[0] != b[0] ? Long.compare(a[0], b[0]) : Long.compare(a[1], b[1]));

        // Initially all rooms are free
        for (int i = 0; i < n; i++) {
            free.offer(i);
        }

        // count[i] = number of meetings assigned to room i
        int[] count = new int[n];

        for (int[] m : meetings) {
            long start = m[0], end = m[1];
            long duration = end - start;

            // Step 1: Release all rooms whose meetings ended at or before
            // this meeting's start time.  They become free again.
            while (!busy.isEmpty() && busy.peek()[0] <= start) {
                long[] top = busy.poll();
                int room = (int) top[1];
                // Room is now available -- put it back in the free heap
                free.offer(room);
            }

            // Step 2: If no room is free, fast-forward time to the earliest
            // ending meeting and release rooms that end at that time.
            if (free.isEmpty()) {
                // The earliest time any room becomes available
                long earliest = busy.peek()[0];

                // Release ALL rooms that end at this earliest time
                // (there may be multiple rooms ending simultaneously)
                while (!busy.isEmpty() && busy.peek()[0] == earliest) {
                    long[] top = busy.poll();
                    free.offer((int) top[1]);
                }

                // The meeting is delayed: it now starts at 'earliest'
                // but keeps its original duration
                start = earliest;
            }

            // Step 3: Assign the meeting to the smallest-indexed free room
            int room = free.poll();

            // The meeting occupies this room from 'start' to 'start + duration'
            busy.offer(new long[]{start + duration, room});

            // Increment that room's meeting count
            count[room]++;
        }

        // Find the room with the highest count (smallest index on tie)
        int ansRoom = 0;
        for (int i = 1; i < n; i++) {
            if (count[i] > count[ansRoom]) {
                ansRoom = i;
            }
        }
        return ansRoom;
    }
}
```

### Dry Run: `n=2, meetings=[[0,10],[1,5],[2,7],[3,4]]`

```
Initial state:
  free: {0, 1}
  busy: {}
  count: [0, 0]

--- Meeting [0, 10], duration=10 ---
  Release busy rooms with end <= 0: none.
  free is not empty.
  Assign to room 0 (smallest free).
  free: {1}
  busy: {(10, 0)}
  count: [1, 0]

--- Meeting [1, 5], duration=4 ---
  Release busy rooms with end <= 1:
    busy top = (10, 0).  10 <= 1?  No.  Stop.
  free is not empty.
  Assign to room 1 (smallest free).
  free: {}
  busy: {(5, 1), (10, 0)}
  count: [1, 1]

--- Meeting [2, 7], duration=5 ---
  Release busy rooms with end <= 2:
    busy top = (5, 1).  5 <= 2?  No.  Stop.
  free is empty!  Must fast-forward.
    earliest = busy.peek()[0] = 5
    Release all rooms ending at t=5:
      Pop (5, 1) --> free.push(1)
    busy top now = (10, 0).  10 == 5?  No.  Stop.
    Delayed start = 5.  Meeting becomes [5, 5+5) = [5, 10).
  Assign to room 1 (smallest free).
  free: {}
  busy: {(10, 0), (10, 1)}
  count: [1, 2]

--- Meeting [3, 4], duration=1 ---
  Release busy rooms with end <= 3:
    busy top = (10, 0).  10 <= 3?  No.  Stop.
  free is empty!  Must fast-forward.
    earliest = busy.peek()[0] = 10
    Release all rooms ending at t=10:
      Pop (10, 0) --> free.push(0)
      Pop (10, 1) --> free.push(1)
    Delayed start = 10.  Meeting becomes [10, 10+1) = [10, 11).
  Assign to room 0 (smallest free).
  free: {1}
  busy: {(11, 0)}
  count: [2, 2]

Final count: [2, 2]
Both rooms hosted 2 meetings.  Tie-break: smallest index = 0.

Answer: 0
```

---

## 3. Minimum Number of Cars for Rental Requests

**Pattern**: Sweep line (identical to Meeting Rooms II, but endpoints can touch)
**Key Insight**: A car returned at time `t` CAN be picked up at time `t`
(non-overlapping at endpoints), so we process end events **strictly before** start
events at the same time.

Intervals are `[pickup, return]` where `return_time == pickup_time` means the car
is returned and immediately available.

### Visual Example

```
Requests: [0,3], [2,5], [3,7], [5,8]

Timeline:  0---1---2---3---4---5---6---7---8
Car A:     [=======]   .
Car B:             [=======]
Car A (reused):        [===========]        <-- pickup at 3, car A returned at 3
Car B (reused):                [=======]    <-- pickup at 5, car B returned at 5

Cars A returns at 3, new request starts at 3 --> reuse allowed.
Peak cars needed = 2.
```

### Solution (Heavily Commented)

```java
import java.util.*;

class MinCars {
    static int minCars(int[][] requests) {
        // Same sweep-line as Meeting Rooms II.
        // Difference: touch-at-endpoints is allowed (return at t, pickup at t is OK).
        // To handle this, end events must sort BEFORE start events at the same time.
        List<int[]> events = new ArrayList<>(); // {time, delta}

        for (int[] r : requests) {
            // +1 at pickup: one more car is needed starting now
            events.add(new int[]{r[0], +1});
            // -1 at return: one car becomes available at this moment
            events.add(new int[]{r[1], -1});
        }

        // Sort by time, then by delta.
        // At the same time, -1 (return) sorts before +1 (pickup).
        // This means a returned car is freed before a new pickup is counted,
        // allowing same-time handoff.
        events.sort((a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));

        int cars = 0, peak = 0;

        for (int[] e : events) {
            // Adjust running count of active rentals
            cars += e[1];
            // Track the maximum concurrent rentals
            peak = Math.max(peak, cars);
        }

        return peak;
    }
}
```

### Dry Run: `[[0,3], [2,5], [3,7], [5,8]]`

```
Build events:
  [0,3] --> (0, +1), (3, -1)
  [2,5] --> (2, +1), (5, -1)
  [3,7] --> (3, +1), (7, -1)
  [5,8] --> (5, +1), (8, -1)

Sorted events (by time, then delta):
  (0,+1), (2,+1), (3,-1), (3,+1), (5,-1), (5,+1), (7,-1), (8,-1)
                   ^^^^^   ^^^^^
                   return before pickup at t=3: car freed first

Process:
  t=0, +1  --> cars=1, peak=1
  t=2, +1  --> cars=2, peak=2
  t=3, -1  --> cars=1, peak=2   (car returned)
  t=3, +1  --> cars=2, peak=2   (new rental picks up the freed car)
  t=5, -1  --> cars=1, peak=2
  t=5, +1  --> cars=2, peak=2
  t=7, -1  --> cars=1, peak=2
  t=8, -1  --> cars=0, peak=2

Answer: 2
```

---

## 4. Assign Rental Requests to Specific Cars

**Pattern**: Greedy assignment with min-heap of `(available_time, car_id)`
**Key Insight**: Sort requests by pickup time, then greedily assign each request to the
car that becomes available earliest (tie-break: smallest car ID). This is exactly
Meeting Rooms III but for cars, and we want to minimize total cars used.

We also track each car's rental history.

### Visual Example

```
Requests: [0,3], [2,5], [3,7], [5,8]   (sorted by pickup)

Car 0: [0,3]------>[3,7]                available at 7
Car 1:     [2,5]------>[5,8]            available at 8

rental_record:
  Car 0: [[0,3], [3,7]]
  Car 1: [[2,5], [5,8]]
```

### Solution (Heavily Commented)

```java
import java.util.*;

class AssignCars {
    static class Assignment {
        int totalCars;
        // car_id -> list of requests assigned to that car
        TreeMap<Integer, List<int[]>> rentalRecord;

        Assignment(int totalCars, TreeMap<Integer, List<int[]>> rentalRecord) {
            this.totalCars = totalCars;
            this.rentalRecord = rentalRecord;
        }
    }

    static Assignment assignCars(int[][] requests) {
        // Sort requests by pickup time so we handle them chronologically
        Arrays.sort(requests, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));

        // Min-heap: {available_time, car_id}.
        // Gives us the car that becomes free earliest.
        // Tie-break by car_id so we reuse the smallest-numbered car.
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) ->
            a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));

        // Next car ID to allocate when no existing car is available
        int nextCar = 0;

        // Track which requests each car serves
        TreeMap<Integer, List<int[]>> record = new TreeMap<>();

        for (int[] req : requests) {
            int pickup = req[0], ret = req[1];

            // Check if the earliest-available car is free by pickup time.
            // A car available at time t can serve a pickup at time t
            // (touch-at-endpoints is allowed).
            if (!pq.isEmpty() && pq.peek()[0] <= pickup) {
                // Reuse the car that has been free the longest (earliest avail)
                int[] top = pq.poll();
                int carId = top[1];

                // This car is now busy until 'ret'
                pq.offer(new int[]{ret, carId});

                // Record the assignment
                record.computeIfAbsent(carId, k -> new ArrayList<>()).add(req);
            } else {
                // No car is available -- allocate a brand new car
                int carId = nextCar++;

                // New car is busy until 'ret'
                pq.offer(new int[]{ret, carId});

                // Record the assignment
                record.computeIfAbsent(carId, k -> new ArrayList<>()).add(req);
            }
        }

        return new Assignment(nextCar, record);
    }
}
```

### Dry Run: `[[0,3], [2,5], [3,7], [5,8]]`

```
Sorted requests: [[0,3], [2,5], [3,7], [5,8]]
nextCar = 0
pq: {}
record: {}

--- Request [0, 3] ---
  pq is empty. No car available.
  Allocate car 0. nextCar = 1.
  pq: {(3, 0)}
  record: {0: [[0,3]]}

--- Request [2, 5] ---
  pq top = (3, 0).  3 <= 2?  No. Car 0 still busy.
  Allocate car 1. nextCar = 2.
  pq: {(3, 0), (5, 1)}
  record: {0: [[0,3]], 1: [[2,5]]}

--- Request [3, 7] ---
  pq top = (3, 0).  3 <= 3?  Yes! Car 0 is free.
  Pop (3, 0). Push (7, 0).
  pq: {(5, 1), (7, 0)}
  record: {0: [[0,3],[3,7]], 1: [[2,5]]}

--- Request [5, 8] ---
  pq top = (5, 1).  5 <= 5?  Yes! Car 1 is free.
  Pop (5, 1). Push (8, 1).
  pq: {(7, 0), (8, 1)}
  record: {0: [[0,3],[3,7]], 1: [[2,5],[5,8]]}

Total cars = 2.

Rental record:
  Car 0: [0,3] -> [3,7]
  Car 1: [2,5] -> [5,8]
```

---

## 5. Minimum Servers for Cyclic Tasks

**Pattern**: Sweep line on linear intervals (the "cyclic" part is a red herring)
**Key Insight**: A task starting at minute `s` with duration `d` occupies `[s, s+d)`.
If `s + d > 1440`, the task wraps past midnight, but it is still a single contiguous
interval on a linear timeline -- it just extends past minute 1440. We do NOT need
circular logic; we just let end times exceed 1440.

Example: task starts at 23:00 (minute 1380), duration 120 min.
Interval = `[1380, 1500)`.  Minute 1500 = 1:00 AM next day.

The tasks run **every day**, so the overlapping pattern repeats. We only need to
analyze one period of length 1440 minutes, but intervals can extend up to 2879.

### Visual Example

```
Tasks: (start=0, dur=100), (start=1400, dur=100)

Linear timeline:
  Task A: [0 -------- 100)
  Task B:                              [1400 --- 1500)
                                              ^^^^
                                       wraps past 1440 (midnight)

Do these overlap? In the cyclic view: Task B occupies 23:20-01:00,
Task A occupies 00:00-01:40.  They overlap in [0:00, 1:00)!

On the linear timeline [0, 1500): they don't overlap.
But we must account for the "previous day's" Task B too: [1400-1440=? NO].
Actually: Since tasks repeat daily, Task B from "yesterday" is [-40, 60).
Shifted into today: We duplicate any wrapping task.

Correct approach: consider time window [0, 1440).
  Task A: [0, 100)         -- fully within [0, 1440)
  Task B: [1400, 1500)     -- extends past 1440, so split into:
          [1400, 1440) AND [0, 60)   (the wrapped portion)

Now sweep over [0, 1440):
  [0, 60), [0, 100), [1400, 1440)  --> peak overlap = 2 at t=0.
```

### Solution (Heavily Commented)

```java
import java.util.*;

class MinServers {
    // tasks: each entry is {start_minute, duration}
    static int minServers(int[][] tasks) {
        // Each task is (start_minute, duration).
        // start_minute is in [0, 1440).
        // duration can be anything > 0 (could exceed 1440 for multi-day tasks,
        // but typically <= 1440 for this problem).

        List<int[]> events = new ArrayList<>(); // {time, delta}

        for (int[] t : tasks) {
            int start = t[0], dur = t[1];
            int end = start + dur;

            if (end <= 1440) {
                // Task fits entirely within one day: [start, end)
                // +1 at start, -1 at end
                events.add(new int[]{start, +1});
                events.add(new int[]{end, -1});
            } else {
                // Task wraps past midnight.
                // Split into two intervals within [0, 1440):
                //   Part 1: [start, 1440)  -- the evening portion
                //   Part 2: [0, end - 1440) -- the morning portion (next day = same day cyclically)
                events.add(new int[]{start, +1});
                events.add(new int[]{1440, -1});

                // The wrapped portion starts at minute 0
                events.add(new int[]{0, +1});
                events.add(new int[]{end - 1440, -1});
            }
        }

        // Sort events by time.
        // At the same time, -1 (end) before +1 (start) because intervals are half-open.
        events.sort((a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));

        int servers = 0, peak = 0;

        for (int[] e : events) {
            // Update running count of active tasks
            servers += e[1];
            // Track maximum concurrency -- that is the number of servers needed
            peak = Math.max(peak, servers);
        }

        return peak;
    }
}
```

### Dry Run: `tasks = [(0, 100), (1400, 100)]`

```
Process tasks:

Task (0, 100):  end = 0+100 = 100.  100 <= 1440, no wrap.
  Events: (0, +1), (100, -1)

Task (1400, 100): end = 1400+100 = 1500.  1500 > 1440, wraps!
  Part 1: [1400, 1440)  --> (1400, +1), (1440, -1)
  Part 2: [0, 60)       --> (0, +1), (60, -1)

All events:
  (0, +1), (100, -1), (1400, +1), (1440, -1), (0, +1), (60, -1)

Sorted (by time, then delta):
  (0, +1), (0, +1), (60, -1), (100, -1), (1400, +1), (1440, -1)

Process:
  t=0,    +1  --> servers = 1,  peak = 1    (task A starts)
  t=0,    +1  --> servers = 2,  peak = 2    (wrapped part of task B starts)
  t=60,   -1  --> servers = 1,  peak = 2    (wrapped part of task B ends)
  t=100,  -1  --> servers = 0,  peak = 2    (task A ends)
  t=1400, +1  --> servers = 1,  peak = 2    (evening part of task B starts)
  t=1440, -1  --> servers = 0,  peak = 2    (evening part of task B ends)

Answer: 2 servers needed.

Why 2?  At midnight (t=0), task A [0,100) and the wrapped tail of task B [0,60)
both need a server simultaneously.
```

---

## 6. Minimum Meeting Rooms on a Circular Day

**Pattern**: Sweep line with interval splitting for wrap-around
**Key Insight**: A meeting from 22:00 to 02:00 wraps around midnight. Split it into
`[22:00, 24:00)` and `[00:00, 02:00)`, then run standard Meeting Rooms II on the
resulting intervals within `[0, 24)`.

This is conceptually identical to Problem 5 (cyclic tasks), but framed with
hours/minutes instead of server durations.

### Visual Example

```
Meetings (in hours): [22, 2], [23, 3], [1, 5]

[22, 2) wraps  --> [22, 24) + [0, 2)
[23, 3) wraps  --> [23, 24) + [0, 3)
[1, 5)  normal --> [1, 5)

Timeline 0--1--2--3--4--5--...--22--23--24
         [===2h===]              [==2h==]     meeting A (split)
         [=====3h====]             [1h]       meeting B (split)
            [====4h====]                      meeting C

At t=1: A's morning part [0,2), B's morning part [0,3), C [1,5)
        = 3 rooms needed!
```

### Solution (Heavily Commented)

```java
import java.util.*;

class CircularRooms {
    // Meetings given as [start_hour, end_hour) on a 24-hour circular clock.
    // start and end are in [0, 24).  If start >= end, the meeting wraps midnight.
    static int minRoomsCircular(int[][] meetings) {
        // DAY_LEN can be 24 (hours) or 1440 (minutes) depending on granularity
        final int DAY_LEN = 24;

        List<int[]> events = new ArrayList<>(); // {time, delta}

        for (int[] m : meetings) {
            int start = m[0], end = m[1];

            if (start < end) {
                // Normal meeting that does not wrap midnight: [start, end)
                events.add(new int[]{start, +1});
                events.add(new int[]{end, -1});
            } else {
                // Wrapping meeting: start >= end means it crosses midnight.
                // Split into [start, DAY_LEN) and [0, end).
                // Example: [22, 2) --> [22, 24) + [0, 2)
                events.add(new int[]{start, +1});
                events.add(new int[]{DAY_LEN, -1});

                // Only add the morning portion if end > 0
                // (if end == 0, the meeting ends exactly at midnight, no morning part)
                if (end > 0) {
                    events.add(new int[]{0, +1});
                    events.add(new int[]{end, -1});
                }
            }
        }

        // Sort by time, then by delta (-1 before +1 at same time for half-open intervals)
        events.sort((a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));

        int rooms = 0, peak = 0;

        for (int[] e : events) {
            rooms += e[1];
            peak = Math.max(peak, rooms);
        }

        return peak;
    }
}
```

### Dry Run: `meetings = [[22, 2], [23, 3], [1, 5]]`

```
Process meetings:

Meeting [22, 2]:  22 >= 2?  Yes, wraps midnight.
  Split: [22, 24) --> (22, +1), (24, -1)
         [0, 2)   --> (0, +1), (2, -1)

Meeting [23, 3]:  23 >= 3?  Yes, wraps midnight.
  Split: [23, 24) --> (23, +1), (24, -1)
         [0, 3)   --> (0, +1), (3, -1)

Meeting [1, 5]:   1 < 5?  Yes, normal.
  [1, 5) --> (1, +1), (5, -1)

All events:
  (22,+1),(24,-1), (0,+1),(2,-1), (23,+1),(24,-1), (0,+1),(3,-1), (1,+1),(5,-1)

Sorted (by time, then delta):
  (0,+1), (0,+1), (1,+1), (2,-1), (3,-1), (5,-1),
  (22,+1), (23,+1), (24,-1), (24,-1)

Process:
  t=0,  +1  --> rooms=1, peak=1   (morning part of meeting A)
  t=0,  +1  --> rooms=2, peak=2   (morning part of meeting B)
  t=1,  +1  --> rooms=3, peak=3   (meeting C starts)
  t=2,  -1  --> rooms=2, peak=3   (morning part of A ends)
  t=3,  -1  --> rooms=1, peak=3   (morning part of B ends)
  t=5,  -1  --> rooms=0, peak=3   (meeting C ends)
  t=22, +1  --> rooms=1, peak=3   (evening part of A starts)
  t=23, +1  --> rooms=2, peak=3   (evening part of B starts)
  t=24, -1  --> rooms=1, peak=3   (evening part of A ends at midnight)
  t=24, -1  --> rooms=0, peak=3   (evening part of B ends at midnight)

Answer: 3 rooms needed.

The peak occurs at t=1 when all three logical meetings overlap:
  - Meeting A's morning part [0,2)  is active
  - Meeting B's morning part [0,3)  is active
  - Meeting C [1,5)                 just started
```

---

## Summary: When to Use What

| Technique | Use When |
|-----------|----------|
| **Sweep line** | You only need the COUNT (min rooms / min cars / min servers) |
| **Min-heap on end times** | Alternative to sweep line for min rooms; slightly more intuitive |
| **Two heaps (free + busy)** | You need to ASSIGN to specific numbered resources (Meeting Rooms III) |
| **Split wrapping intervals** | Circular / cyclic time (tasks that wrap past midnight) |
| **Touch-at-endpoints** | Sorting `-1` before `+1` at same time (car returns, half-open intervals) |

All six problems above are variations of the same core idea: **count or manage
overlapping intervals on a timeline**. Master the sweep line and two-heap patterns,
and you can solve any variant Google throws at you.
