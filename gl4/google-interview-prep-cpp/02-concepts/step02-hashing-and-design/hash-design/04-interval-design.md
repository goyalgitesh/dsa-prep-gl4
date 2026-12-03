# Interval & Iterator Design Problems

## Problem 1: My Calendar I (LC 729)

**Problem:** Implement a calendar that adds events. An event can be added if it does not cause a double booking.

**Key Insight:** Use an ordered map (TreeMap) to store intervals. Check for overlap with the interval immediately before and after the insertion point.

```cpp
class MyCalendar {
    map<int, int> events;  // start -> end
    
public:
    MyCalendar() {}
    
    bool book(int start, int end) {
        // Find the first event that starts at or after 'start'
        auto next = events.lower_bound(start);
        
        // Check overlap with next event
        if (next != events.end() && next->first < end) {
            return false;
        }
        
        // Check overlap with previous event
        if (next != events.begin()) {
            auto prev = std::prev(next);
            if (prev->second > start) {
                return false;
            }
        }
        
        events[start] = end;
        return true;
    }
};
// Time: O(log n) per book
// Space: O(n)
```

**Why ordered map works perfectly here:** We need to find neighboring intervals quickly. `lower_bound` gives us the next event, and decrementing gives the previous. Two overlap checks cover all cases.

---

## Problem 2: My Calendar II (LC 731)

**Problem:** Allow double bookings but not triple bookings.

**Key Insight:** Maintain two collections - one for all bookings, one for double bookings (overlaps). A new event is invalid only if it overlaps with any existing double booking.

```cpp
class MyCalendarTwo {
    vector<pair<int, int>> bookings;
    vector<pair<int, int>> overlaps;  // regions already double-booked
    
public:
    MyCalendarTwo() {}
    
    bool book(int start, int end) {
        // Check if new event would create a triple booking
        for (auto& [os, oe] : overlaps) {
            if (start < oe && end > os) {
                return false;  // would be triple-booked
            }
        }
        
        // Record new overlaps with existing bookings
        for (auto& [bs, be] : bookings) {
            if (start < be && end > bs) {
                overlaps.push_back({max(start, bs), min(end, be)});
            }
        }
        
        bookings.push_back({start, end});
        return true;
    }
};
// Time: O(n) per book
// Space: O(n)
```

**Optimized approach using sweep line (for follow-up: extend to K bookings):**

```cpp
class MyCalendarTwo {
    map<int, int> timeline;  // point -> delta (sweep line)
    
public:
    MyCalendarTwo() {}
    
    bool book(int start, int end) {
        timeline[start]++;
        timeline[end]--;
        
        // Check if any point has 3+ concurrent events
        int ongoing = 0;
        for (auto& [time, delta] : timeline) {
            ongoing += delta;
            if (ongoing >= 3) {
                // Undo the booking
                timeline[start]--;
                timeline[end]++;
                if (timeline[start] == 0) timeline.erase(start);
                if (timeline[end] == 0) timeline.erase(end);
                return false;
            }
        }
        return true;
    }
};
// Time: O(n) per book (sweep through timeline)
// Space: O(n)
// Advantage: easily extends to "My Calendar K" by changing the threshold
```

---

## Problem 3: Range Module (LC 715)

**Problem:** Track ranges of numbers. Support addRange, queryRange, removeRange.

**Key Insight:** Use ordered map where each entry represents [start, end). Merge overlapping intervals on add, split on remove.

```cpp
class RangeModule {
    map<int, int> intervals;  // start -> end (non-overlapping, sorted)
    
public:
    RangeModule() {}
    
    void addRange(int left, int right) {
        // Find all intervals that overlap with [left, right)
        auto it = intervals.upper_bound(left);
        if (it != intervals.begin()) {
            --it;
            if (it->second < left) ++it;  // prev interval doesn't overlap
        }
        
        // Merge all overlapping intervals
        while (it != intervals.end() && it->first <= right) {
            left = min(left, it->first);
            right = max(right, it->second);
            it = intervals.erase(it);
        }
        
        intervals[left] = right;
    }
    
    bool queryRange(int left, int right) {
        // Find the interval that could contain [left, right)
        auto it = intervals.upper_bound(left);
        if (it == intervals.begin()) return false;
        --it;
        return it->second >= right;
    }
    
    void removeRange(int left, int right) {
        // Find all intervals that overlap with [left, right)
        auto it = intervals.upper_bound(left);
        if (it != intervals.begin()) {
            --it;
            if (it->second <= left) ++it;
        }
        
        // Process each overlapping interval
        vector<pair<int, int>> toAdd;
        while (it != intervals.end() && it->first < right) {
            if (it->first < left) {
                toAdd.push_back({it->first, left});
            }
            if (it->second > right) {
                toAdd.push_back({right, it->second});
            }
            it = intervals.erase(it);
        }
        
        for (auto& [s, e] : toAdd) {
            intervals[s] = e;
        }
    }
};
// Time: addRange O(n) worst case (merging many), queryRange O(log n), removeRange O(n) worst case
// Amortized: each interval is created and destroyed at most once
// Space: O(n) where n = number of disjoint intervals
```

**Important implementation details:**
- `upper_bound(left)` gives the first interval starting AFTER left
- Decrement to check if previous interval overlaps
- Handle the edges: intervals partially inside the removed range get split

---

## Problem 4: RLE Iterator (LC 900)

**Problem:** Implement an iterator for a run-length encoded sequence. Support next(n) which exhausts the next n elements and returns the last one.

**Key Insight:** Maintain a pointer into the encoding array and track remaining count in current run.

```cpp
class RLEIterator {
    vector<int> encoding;
    int idx;  // current position in encoding array
    
public:
    RLEIterator(vector<int>& encoding) : encoding(encoding), idx(0) {}
    
    int next(int n) {
        while (idx < (int)encoding.size()) {
            if (encoding[idx] >= n) {
                encoding[idx] -= n;
                return encoding[idx + 1];
            }
            n -= encoding[idx];
            idx += 2;  // move to next run
        }
        return -1;  // exhausted
    }
};
// Time: next() amortized O(1) over all calls (total elements consumed = total encoded)
// Space: O(1) extra (modifying input in place)
```

**Alternative without modifying input:**

```cpp
class RLEIterator {
    vector<int> encoding;
    int idx;
    long long remaining;  // remaining count in current run
    
public:
    RLEIterator(vector<int>& encoding) : encoding(encoding), idx(0), remaining(0) {
        if (!encoding.empty()) remaining = encoding[0];
    }
    
    int next(int n) {
        while (idx < (int)encoding.size()) {
            if (remaining >= n) {
                remaining -= n;
                return encoding[idx + 1];
            }
            n -= remaining;
            idx += 2;
            remaining = (idx < (int)encoding.size()) ? encoding[idx] : 0;
        }
        return -1;
    }
};
```

---

## Pattern Summary: Interval Problems

### When to Use Ordered Map for Intervals

1. **Non-overlapping intervals maintained dynamically** - Range Module, Calendar I
2. **Need to find neighbors quickly** - lower_bound/upper_bound
3. **Merge on insert, split on delete** - classic interval map pattern

### Common Operations on Interval Maps

```cpp
map<int, int> intervals;  // start -> end

// Find interval containing point x
auto it = intervals.upper_bound(x);
if (it != intervals.begin()) {
    --it;
    if (it->second > x) {
        // it contains x: [it->first, it->second)
    }
}

// Find all intervals overlapping [left, right)
auto it = intervals.lower_bound(left);
if (it != intervals.begin()) {
    auto prev = std::prev(it);
    if (prev->second > left) it = prev;
}
while (it != intervals.end() && it->first < right) {
    // process interval *it
    ++it;
}
```

### Sweep Line Technique

For problems involving counting concurrent events:
```cpp
map<int, int> timeline;
// For each event [start, end):
timeline[start]++;
timeline[end]--;

// Scan to find max concurrency
int maxConcurrent = 0, current = 0;
for (auto& [time, delta] : timeline) {
    current += delta;
    maxConcurrent = max(maxConcurrent, current);
}
```

### Key Complexity Notes

- Interval problems often have O(n) worst case for a single operation but good amortized behavior
- `queryRange` is typically O(log n) since it only needs to find one interval
- `addRange` and `removeRange` are O(k + log n) where k = intervals affected
