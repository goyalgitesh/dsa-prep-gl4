# Sweep Line Technique for Intervals

## Core Concept

The sweep line converts an interval problem into a sequence of **events** processed in sorted order.

```
Interval [start, end] becomes two events:
  - At time `start`: something begins (+1, +passengers, etc.)
  - At time `end`:   something ends   (-1, -passengers, etc.)

Then sort all events by time and "sweep" left to right,
maintaining a running count/state.
```

### When to Use Sweep Line

- Count maximum concurrent/overlapping intervals
- Find point of maximum overlap
- Range-based resource tracking (capacity, passengers)
- Calendar booking (detect double/triple booking)

### Generic Template

```java
// TEMPLATE: Sweep Line for Maximum Overlap
int sweepLine(int[][] intervals) {
    // Step 1: Create events
    // Each interval [start, end] -> two events
    List<int[]> events = new ArrayList<>();
    for (int[] itv : intervals) {
        events.add(new int[]{itv[0], +1}); // interval begins
        events.add(new int[]{itv[1], -1}); // interval ends
    }
    
    // Step 2: Sort events by position
    // Tie-breaking depends on problem semantics:
    //   - End before Start (-1 before +1): don't count touching as overlap
    //   - Start before End (+1 before -1): count touching as overlap
    events.sort((a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
    
    // Step 3: Sweep and track
    int maxVal = 0, current = 0;
    for (int[] e : events) {
        current += e[1];
        maxVal = Math.max(maxVal, current);
    }
    
    return maxVal;
}
```

### Sweep Line with Difference Array (Fixed Range)

When the range is bounded and small, use a difference array instead of sorting events:

```java
// TEMPLATE: Difference Array (bounded range)
// For intervals in range [0, maxPos]
int[] diff = new int[maxPos + 2]; // +2 for safety

for (int[] itv : intervals) {
    diff[itv[0]] += 1;    // start: +1
    diff[itv[1]] -= 1;    // end: -1 (half-open), or diff[itv[1]+1] -= 1 (closed)
}

// Prefix sum = actual value at each position
int maxVal = 0, current = 0;
for (int i = 0; i <= maxPos; i++) {
    current += diff[i];
    maxVal = Math.max(maxVal, current);
}
```

---

## Problem 1: Car Pooling (LC 1094)

**Problem:** A car has `capacity` seats. Given `trips[i] = [numPassengers, from, to]`, determine if the car can carry all passengers (passengers get on at `from`, off at `to`).

**Key Insight:** Use difference array since trip locations are bounded [0, 1000]. At each point, check if total passengers exceed capacity.

```
Example: trips = [[2,1,5],[3,3,7]], capacity = 4

Timeline:
Position: 0  1  2  3  4  5  6  7
Trip 1:      +2 +2 +2 +2
Trip 2:            +3 +3 +3 +3
Total:    0  2  2  5  5  2  3  0
                   ^ exceeds capacity 4!

Difference array:
diff[1] += 2, diff[5] -= 2   -> for trip [2,1,5]
diff[3] += 3, diff[7] -= 3   -> for trip [3,3,7]

diff: [0, +2, 0, +3, 0, -2, 0, -3]
prefix: [0, 2, 2, 5, 5, 3, 3, 0]
                   ^ 5 > 4, return false
```

### Solution

```java
class Solution {
    public boolean carPooling(int[][] trips, int capacity) {
        // ========================================
        // APPROACH: Difference Array
        // ========================================
        // Trip locations are in [0, 1000], so we can use an array
        // instead of sorting events. This gives O(n + 1001) time.
        
        int[] diff = new int[1001];
        
        // ========================================
        // Step 1: Mark passenger changes at each location
        // ========================================
        for (int[] trip : trips) {
            int passengers = trip[0];
            int from = trip[1];
            int to = trip[2];
            
            // Passengers board at 'from' -> increase
            diff[from] += passengers;
            // Passengers exit at 'to' -> decrease
            // (They are NOT in the car at position 'to', they get off there)
            diff[to] -= passengers;
        }
        
        // ========================================
        // Step 2: Sweep with prefix sum, check capacity
        // ========================================
        int current = 0;
        for (int i = 0; i <= 1000; i++) {
            current += diff[i];
            // If at any point passengers exceed capacity -> impossible
            if (current > capacity) {
                return false;
            }
        }
        
        return true;
    }
}
```

### Dry Run

```
trips = [[2,1,5],[3,3,7]], capacity = 4

Step 1: Build difference array
  Trip [2,1,5]: diff[1] += 2, diff[5] -= 2
  Trip [3,3,7]: diff[3] += 3, diff[7] -= 3

  diff: index  0  1  2  3  4  5  6  7
        value  0  2  0  3  0 -2  0 -3

Step 2: Prefix sum sweep
  i=0: current = 0+0 = 0 <= 4 OK
  i=1: current = 0+2 = 2 <= 4 OK    (2 passengers board)
  i=2: current = 2+0 = 2 <= 4 OK
  i=3: current = 2+3 = 5 > 4 FAIL!  (3 more board, total 5 > capacity 4)

  Visual:
  Position: 0  1  2  3  4  5  6  7
  Passengers:0  2  2  5  5  3  3  0
  Capacity:  ------======---------- 4
                   ^ ^ exceeds!

Return false
```

**Time:** O(n + 1001) = O(n). **Space:** O(1001) = O(1).

---

## Problem 2: My Calendar I (LC 729)

**Problem:** Implement a calendar that adds events. `book(start, end)` returns true if the event can be added without overlapping existing events, false otherwise.

**Key Insight:** Use an ordered set/map to maintain booked intervals. For each new event, check if it overlaps with neighbors using binary search.

```
Visual:
Existing: |------|    |---------|    |------|
New event:          |------|
Check: Does new overlap with the interval ending just after new.start?
       Does new overlap with the interval starting just before new.end?
```

### Solution

```java
class MyCalendar {
    // ========================================
    // Use a TreeMap: key = start time, value = end time
    // ========================================
    // The map stays sorted by start time automatically.
    // For each new booking, we find the position where it would be inserted
    // and check overlap with the previous and next existing bookings.
    private final TreeMap<Integer, Integer> bookings = new TreeMap<>(); // start -> end
    
    public MyCalendar() {}
    
    public boolean book(int start, int end) {
        // ========================================
        // Find the first booking that starts AT or AFTER 'start'
        // ========================================
        // ceilingEntry(start) gives the entry with the smallest key >= start
        Map.Entry<Integer, Integer> next = bookings.ceilingEntry(start);
        
        // ========================================
        // Check overlap with NEXT booking
        // ========================================
        // If next booking starts before our end -> overlap
        //
        //   new:     |---------|
        //   next:         |---------|
        //            start    end
        //                 ^ next.getKey() < end -> OVERLAP
        if (next != null && next.getKey() < end) {
            return false;
        }
        
        // ========================================
        // Check overlap with PREVIOUS booking
        // ========================================
        // If previous booking ends after our start -> overlap
        //
        //   prev:  |---------|
        //   new:        |---------|
        //               ^ start < prev.getValue() -> OVERLAP
        Map.Entry<Integer, Integer> prev = bookings.lowerEntry(start);
        if (prev != null) {
            if (prev.getValue() > start) {
                return false;
            }
        }
        
        // ========================================
        // No overlap -> insert the booking
        // ========================================
        bookings.put(start, end);
        return true;
    }
}
```

### Dry Run

```
Operations: book(10,20), book(15,25), book(20,30)

--- book(10, 20) ---
  bookings is empty
  next = end() (no element >= 10)
  No next to check
  No prev to check
  Insert: bookings = {10: 20}
  Return true

  Timeline: |==========|
            10         20

--- book(15, 25) ---
  next = lowerBound(15) -> points to {10: 20}? NO!
  Actually lowerBound(15): first key >= 15... there's only key 10 (10 < 15)
  So next = end()
  
  Wait: let me reconsider. bookings = {10: 20}
  lowerBound(15): looking for first key >= 15. Key 10 < 15, no more keys.
  next = end()
  
  Check next: next == end() -> skip
  Check prev: prev(end()) -> {10: 20}
    prev.second = 20 > start = 15? YES -> OVERLAP!
  
  Timeline: |==========|
            10    15   20   25
            existing: [10,20]
                  |=========|  <- new [15,25] overlaps!
  Return false

--- book(20, 30) ---
  bookings = {10: 20}
  next = lowerBound(20): first key >= 20... key 10 < 20, no more.
  next = end()
  
  Check next: next == end() -> skip
  Check prev: prev(end()) -> {10: 20}
    prev.second = 20 > start = 20? NO (20 > 20 is false)
    No overlap! (half-open intervals: [10,20) and [20,30) don't overlap)
  
  Insert: bookings = {10: 20, 20: 30}
  Return true

  Timeline: |==========|==========|
            10         20         30
```

**Time:** O(log n) per booking. **Space:** O(n).

---

## Problem 3: My Calendar II (LC 731)

**Problem:** Implement a calendar that allows double-booking but NOT triple-booking. `book(start, end)` returns true if adding the event won't cause a triple booking.

**Key Insight:** Maintain a difference map. Before confirming a booking, simulate adding it and check if any point has count >= 3.

```
Visual:
Single:  |=========|
Double:       |==========|  <- OK (2 overlapping)
Triple:            |====|   <- NOT OK (3 overlapping)
```

### Solution

```java
class MyCalendarTwo {
    // ========================================
    // Difference map: timeline[time] = net change at that time
    // ========================================
    // Instead of maintaining separate lists of single/double bookings,
    // use a sweep line approach: for each booking, record +1 at start
    // and -1 at end. The prefix sum at any point = number of concurrent bookings.
    private final TreeMap<Integer, Integer> timeline = new TreeMap<>();
    
    public MyCalendarTwo() {}
    
    public boolean book(int start, int end) {
        // ========================================
        // Step 1: Tentatively add the event
        // ========================================
        timeline.merge(start, 1, Integer::sum);
        timeline.merge(end, -1, Integer::sum);
        
        // ========================================
        // Step 2: Sweep through timeline to check for triple booking
        // ========================================
        int active = 0;
        for (int delta : timeline.values()) {
            active += delta;
            if (active >= 3) {
                // ========================================
                // Step 3: Triple booking detected! Undo the addition
                // ========================================
                timeline.merge(start, -1, Integer::sum);
                timeline.merge(end, 1, Integer::sum);
                // Clean up zero entries to keep map clean
                if (timeline.get(start) == 0) timeline.remove(start);
                if (timeline.get(end) == 0) timeline.remove(end);
                return false;
            }
        }
        
        return true;
    }
}
```

### Dry Run

```
Operations: book(10,20), book(50,60), book(10,40), book(5,15), book(5,10)

--- book(10, 20) ---
  timeline: {10:+1, 20:-1}
  Sweep: active at 10 = 1, at 20 = 0. Max = 1 < 3. OK
  Return true

--- book(50, 60) ---
  timeline: {10:+1, 20:-1, 50:+1, 60:-1}
  Sweep: 10->1, 20->0, 50->1, 60->0. Max = 1 < 3. OK
  Return true

--- book(10, 40) ---
  timeline: {10:+2, 20:-1, 40:-1, 50:+1, 60:-1}
  Sweep: 10->2, 20->1, 40->0, 50->1, 60->0. Max = 2 < 3. OK
  Return true
  
  Visualization:
  10     20     40     50     60
  |======|                         booking 1: [10,20]
                       |======|    booking 2: [50,60]
  |=============|                  booking 3: [10,40]
  ^^^^^^
  double-booked zone [10,20]

--- book(5, 15) ---
  Tentative: timeline: {5:+1, 10:+2, 15:-1, 20:-1, 40:-1, 50:+1, 60:-1}
  Sweep: 5->1, 10->3 >= 3! TRIPLE BOOKING!
  
  Visualization:
  5   10     15    20     40     50     60
  |===|=====|                                  new [5,15]
      |======|                                 booking 1 [10,20]
      |=============|                          booking 3 [10,40]
      ^triple overlap at [10,15]!
  
  Undo: timeline[5]--, timeline[15]++
  timeline: {10:+2, 20:-1, 40:-1, 50:+1, 60:-1}
  Return false

--- book(5, 10) ---
  Tentative: timeline: {5:+1, 10:+2, 20:-1, 40:-1, 50:+1, 60:-1}
  Sweep: 5->1, 10->2+1=3? NO!
    Actually: 5->1, then 10: active = 1+2 = 3 >= 3? 
    Wait: timeline[10] = +2, so active goes from 1 to 1+2 = 3. TRIPLE!
    
  Hmm, let me reconsider. [5,10) has only 1 booking (the new one).
  At time 10: [10,20] starts and [10,40] starts (both contribute +1 each = +2 at key 10)
  But new booking [5,10] ENDS at 10: timeline[10] was +2, adding end gives +2 + (-1)... 
  
  Actually: tentative add of [5,10]:
    timeline[5] += 1 -> timeline: {5:+1, 10:+2, 20:-1, 40:-1, 50:+1, 60:-1}
    timeline[10] -= 1 -> timeline: {5:+1, 10:+1, 20:-1, 40:-1, 50:+1, 60:-1}
  
  Sweep: 5->1, 10->1+1=2, 20->2-1=1, 40->1-1=0, 50->0+1=1, 60->1-1=0
  Max = 2 < 3. OK!
  Return true
  
  Visualization:
  5   10     20     40     50     60
  |===|                                        new [5,10] - ends before 10!
      |======|                                 booking 1 [10,20]
      |=============|                          booking 3 [10,40]
  ^only 1  ^only 2 (no triple!)
```

**Time:** O(n) per booking (sweep entire timeline). **Space:** O(n).

---

## Problem 4: The Skyline Problem (Concept)

While not on the Google L4 list, understanding the skyline problem solidifies sweep line mastery.

**Concept:** Given buildings [left, right, height], output the skyline contour.

```
Buildings: [2,9,10], [3,7,15], [5,12,12]

Height profile (sweep line with max-heap):

   15 |     +--+
      |     |  |
   12 |     |  +------+
      |     |         |
   10 |  +--+         +--+
      |  |               |
    0 +--+--+--+--+--+--+--
      0  2  3  5  7  9  12

Events: (2,start,10), (3,start,15), (5,start,12), (7,end,15), (9,end,10), (12,end,12)

Maintain max-heap of active building heights.
At each event, if the max height changes -> output skyline point.
```

The core idea: at each x-coordinate where something changes, the answer is the maximum height among all active intervals.

---

## Sweep Line Variants Summary

| Variant | Events | Track | Example |
|---------|--------|-------|---------|
| Count overlap | +1 at start, -1 at end | Running sum | Meeting Rooms II |
| Resource tracking | +val at start, -val at end | Running sum vs capacity | Car Pooling |
| Max height | (x, start, h) and (x, end, h) | Max-heap of active heights | Skyline |
| Booking conflict | +1/-1 in ordered map | Prefix sum >= threshold | My Calendar II |

## Critical Tie-Breaking Rules

```
When events have the same timestamp:

1. "End before Start" (default for most problems):
   - If meeting ends at T and another starts at T, they DON'T conflict
   - Sort: -1 events before +1 events at same time
   - Example: Meeting Rooms II, My Calendar I

2. "Start before End":
   - If you count a point as belonging to intervals containing it
   - Sort: +1 events before -1 events at same time
   - Example: When using closed intervals [start, end]

3. Problem-specific:
   - Skyline: end before start (avoid reporting height 0 between adjacent buildings)
   - Car Pooling: passengers exit before new ones board (end before start)
```

## Difference Array vs Event Sort

| Feature | Difference Array | Event Sort |
|---------|-----------------|------------|
| Range | Must be bounded, small | Unbounded, sparse |
| Time | O(n + range) | O(n log n) |
| Space | O(range) | O(n) |
| Best for | Small bounded ranges (Car Pooling) | Large/sparse coordinates |
| Coordinates | Integer only | Any comparable type |
