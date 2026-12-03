# Interval & Iterator Design Problems

## Problem 1: My Calendar I (LC 729)

**Problem:** Implement a calendar that adds events. An event can be added if it does not cause a double booking.

**Key Insight:** Use an ordered map (TreeMap) to store intervals. Check for overlap with the interval immediately before and after the insertion point.

```java
class MyCalendar {
    private final TreeMap<Integer, Integer> events = new TreeMap<>();  // start -> end
    
    public MyCalendar() {}
    
    public boolean book(int start, int end) {
        // Find the first event that starts at or after 'start'
        Integer next = events.ceilingKey(start);
        
        // Check overlap with next event
        if (next != null && next < end) {
            return false;
        }
        
        // Check overlap with previous event
        Map.Entry<Integer, Integer> prev = events.lowerEntry(start);
        if (prev != null && prev.getValue() > start) {
            return false;
        }
        
        events.put(start, end);
        return true;
    }
}
// Time: O(log n) per book
// Space: O(n)
```

**Why ordered map works perfectly here:** We need to find neighboring intervals quickly. `ceilingKey` gives us the next event, and `lowerKey` gives the previous. Two overlap checks cover all cases.

---

## Problem 2: My Calendar II (LC 731)

**Problem:** Allow double bookings but not triple bookings.

**Key Insight:** Maintain two collections - one for all bookings, one for double bookings (overlaps). A new event is invalid only if it overlaps with any existing double booking.

```java
class MyCalendarTwo {
    private final List<int[]> bookings = new ArrayList<>();
    private final List<int[]> overlaps = new ArrayList<>();  // regions already double-booked
    
    public MyCalendarTwo() {}
    
    public boolean book(int start, int end) {
        // Check if new event would create a triple booking
        for (int[] o : overlaps) {
            int os = o[0], oe = o[1];
            if (start < oe && end > os) {
                return false;  // would be triple-booked
            }
        }
        
        // Record new overlaps with existing bookings
        for (int[] b : bookings) {
            int bs = b[0], be = b[1];
            if (start < be && end > bs) {
                overlaps.add(new int[]{Math.max(start, bs), Math.min(end, be)});
            }
        }
        
        bookings.add(new int[]{start, end});
        return true;
    }
}
// Time: O(n) per book
// Space: O(n)
```

**Optimized approach using sweep line (for follow-up: extend to K bookings):**

```java
class MyCalendarTwo {
    private final TreeMap<Integer, Integer> timeline = new TreeMap<>();  // point -> delta (sweep line)
    
    public MyCalendarTwo() {}
    
    public boolean book(int start, int end) {
        timeline.merge(start, 1, Integer::sum);
        timeline.merge(end, -1, Integer::sum);
        
        // Check if any point has 3+ concurrent events
        int ongoing = 0;
        for (int delta : timeline.values()) {
            ongoing += delta;
            if (ongoing >= 3) {
                // Undo the booking
                timeline.merge(start, -1, Integer::sum);
                timeline.merge(end, 1, Integer::sum);
                if (timeline.get(start) == 0) timeline.remove(start);
                if (timeline.get(end) == 0) timeline.remove(end);
                return false;
            }
        }
        return true;
    }
}
// Time: O(n) per book (sweep through timeline)
// Space: O(n)
// Advantage: easily extends to "My Calendar K" by changing the threshold
```

---

## Problem 3: Range Module (LC 715)

**Problem:** Track ranges of numbers. Support addRange, queryRange, removeRange.

**Key Insight:** Use ordered map where each entry represents [start, end). Merge overlapping intervals on add, split on remove.

```java
class RangeModule {
    private final TreeMap<Integer, Integer> intervals = new TreeMap<>();  // start -> end (non-overlapping, sorted)
    
    public RangeModule() {}
    
    public void addRange(int left, int right) {
        // Find all intervals that overlap with [left, right)
        Integer k = intervals.floorKey(left);  // last interval starting at or before left
        if (k == null || intervals.get(k) < left) {
            k = intervals.higherKey(left);  // prev interval doesn't overlap
        }
        
        // Merge all overlapping intervals
        while (k != null && k <= right) {
            left = Math.min(left, k);
            right = Math.max(right, intervals.get(k));
            intervals.remove(k);
            k = intervals.higherKey(k);
        }
        
        intervals.put(left, right);
    }
    
    public boolean queryRange(int left, int right) {
        // Find the interval that could contain [left, right)
        Integer k = intervals.floorKey(left);
        if (k == null) return false;
        return intervals.get(k) >= right;
    }
    
    public void removeRange(int left, int right) {
        // Find all intervals that overlap with [left, right)
        Integer k = intervals.floorKey(left);
        if (k == null || intervals.get(k) <= left) {
            k = intervals.higherKey(left);
        }
        
        // Process each overlapping interval
        List<int[]> toAdd = new ArrayList<>();
        while (k != null && k < right) {
            int end = intervals.get(k);
            if (k < left) {
                toAdd.add(new int[]{k, left});
            }
            if (end > right) {
                toAdd.add(new int[]{right, end});
            }
            intervals.remove(k);
            k = intervals.higherKey(k);
        }
        
        for (int[] se : toAdd) {
            intervals.put(se[0], se[1]);
        }
    }
}
// Time: addRange O(n) worst case (merging many), queryRange O(log n), removeRange O(n) worst case
// Amortized: each interval is created and destroyed at most once
// Space: O(n) where n = number of disjoint intervals
```

**Important implementation details:**
- `higherKey(left)` gives the first interval starting AFTER left
- Decrement to check if previous interval overlaps
- Handle the edges: intervals partially inside the removed range get split

---

## Problem 4: RLE Iterator (LC 900)

**Problem:** Implement an iterator for a run-length encoded sequence. Support next(n) which exhausts the next n elements and returns the last one.

**Key Insight:** Maintain a pointer into the encoding array and track remaining count in current run.

```java
class RLEIterator {
    private final int[] encoding;
    private int idx;  // current position in encoding array
    
    public RLEIterator(int[] encoding) {
        this.encoding = encoding;
        this.idx = 0;
    }
    
    public int next(int n) {
        while (idx < encoding.length) {
            if (encoding[idx] >= n) {
                encoding[idx] -= n;
                return encoding[idx + 1];
            }
            n -= encoding[idx];
            idx += 2;  // move to next run
        }
        return -1;  // exhausted
    }
}
// Time: next() amortized O(1) over all calls (total elements consumed = total encoded)
// Space: O(1) extra (modifying input in place)
```

**Alternative without modifying input:**

```java
class RLEIterator {
    private final int[] encoding;
    private int idx;
    private long remaining;  // remaining count in current run
    
    public RLEIterator(int[] encoding) {
        this.encoding = encoding;
        this.idx = 0;
        this.remaining = 0;
        if (encoding.length > 0) remaining = encoding[0];
    }
    
    public int next(int n) {
        while (idx < encoding.length) {
            if (remaining >= n) {
                remaining -= n;
                return encoding[idx + 1];
            }
            n -= remaining;
            idx += 2;
            remaining = (idx < encoding.length) ? encoding[idx] : 0;
        }
        return -1;
    }
}
```

---

## Pattern Summary: Interval Problems

### When to Use Ordered Map for Intervals

1. **Non-overlapping intervals maintained dynamically** - Range Module, Calendar I
2. **Need to find neighbors quickly** - floorKey/ceilingKey/higherKey
3. **Merge on insert, split on delete** - classic interval map pattern

### Common Operations on Interval Maps

```java
TreeMap<Integer, Integer> intervals = new TreeMap<>();  // start -> end

// Find interval containing point x
Integer k = intervals.floorKey(x);  // last interval starting at or before x
if (k != null && intervals.get(k) > x) {
    // k contains x: [k, intervals.get(k))
}

// Find all intervals overlapping [left, right)
Integer it = intervals.ceilingKey(left);
Integer prev = intervals.lowerKey(left);
if (prev != null && intervals.get(prev) > left) it = prev;
while (it != null && it < right) {
    // process interval [it, intervals.get(it))
    it = intervals.higherKey(it);
}
```

### Sweep Line Technique

For problems involving counting concurrent events:
```java
TreeMap<Integer, Integer> timeline = new TreeMap<>();
// For each event [start, end):
timeline.merge(start, 1, Integer::sum);
timeline.merge(end, -1, Integer::sum);

// Scan to find max concurrency
int maxConcurrent = 0, current = 0;
for (int delta : timeline.values()) {
    current += delta;
    maxConcurrent = Math.max(maxConcurrent, current);
}
```

### Key Complexity Notes

- Interval problems often have O(n) worst case for a single operation but good amortized behavior
- `queryRange` is typically O(log n) since it only needs to find one interval
- `addRange` and `removeRange` are O(k + log n) where k = intervals affected
