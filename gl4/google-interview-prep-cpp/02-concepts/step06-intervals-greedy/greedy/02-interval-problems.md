# Interval Problems

## Overview

Interval problems are the bread and butter of greedy algorithms. The key decisions are:
- **Sort by start or end?** Depends on what you're optimizing.
- **Merge or select?** Are you combining overlapping intervals or choosing among them?
- **Sweep line?** When you need to track "active" intervals at any point.

---

## Problem 1: Merge Intervals (LC 56)

**Problem:** Given an array of intervals, merge all overlapping intervals.

**Greedy Insight:** Sort by start time. If current interval overlaps with previous, extend the end; otherwise, start a new group.

```cpp
class Solution {
public:
    vector<vector<int>> merge(vector<vector<int>>& intervals) {
        sort(intervals.begin(), intervals.end());
        vector<vector<int>> merged;
        
        for (auto& interval : intervals) {
            // If merged is empty or no overlap with last merged interval
            if (merged.empty() || merged.back()[1] < interval[0]) {
                merged.push_back(interval);
            } else {
                // Overlap: extend the end
                merged.back()[1] = max(merged.back()[1], interval[1]);
            }
        }
        return merged;
    }
};
```

**Complexity:** O(n log n) time, O(n) space  
**Why greedy works:** After sorting by start, we process intervals in order. Any interval that overlaps with the current merged interval must be merged (no benefit in keeping them separate). This is locally and globally optimal.

---

## Problem 2: Insert Interval (LC 57)

**Problem:** Insert a new interval into a sorted list of non-overlapping intervals (merge if necessary).

**Greedy Insight:** Three phases: add all intervals before newInterval, merge overlapping ones, add all intervals after.

```cpp
class Solution {
public:
    vector<vector<int>> insert(vector<vector<int>>& intervals, vector<int>& newInterval) {
        vector<vector<int>> result;
        int i = 0, n = intervals.size();
        
        // Phase 1: Add all intervals that end before newInterval starts
        while (i < n && intervals[i][1] < newInterval[0]) {
            result.push_back(intervals[i]);
            i++;
        }
        
        // Phase 2: Merge all overlapping intervals with newInterval
        while (i < n && intervals[i][0] <= newInterval[1]) {
            newInterval[0] = min(newInterval[0], intervals[i][0]);
            newInterval[1] = max(newInterval[1], intervals[i][1]);
            i++;
        }
        result.push_back(newInterval);
        
        // Phase 3: Add remaining intervals
        while (i < n) {
            result.push_back(intervals[i]);
            i++;
        }
        
        return result;
    }
};
```

**Complexity:** O(n) time, O(n) space  
**Key observation:** Input is already sorted, so no need to re-sort.

---

## Problem 3: Non-overlapping Intervals (LC 435)

**Problem:** Given intervals, find the minimum number of intervals to remove so that the rest are non-overlapping.

**Greedy Insight:** This is equivalent to finding the maximum number of non-overlapping intervals (interval scheduling). Sort by end time, greedily select intervals that don't overlap.

```cpp
class Solution {
public:
    int eraseOverlapIntervals(vector<vector<int>>& intervals) {
        if (intervals.empty()) return 0;
        
        // Sort by end time - key greedy choice
        sort(intervals.begin(), intervals.end(), [](const auto& a, const auto& b) {
            return a[1] < b[1];
        });
        
        int kept = 1;  // keep the first interval
        int lastEnd = intervals[0][1];
        
        for (int i = 1; i < intervals.size(); i++) {
            if (intervals[i][0] >= lastEnd) {  // no overlap
                kept++;
                lastEnd = intervals[i][1];
            }
            // else: skip this interval (remove it)
        }
        
        return intervals.size() - kept;
    }
};
```

**Complexity:** O(n log n) time, O(1) extra space  
**Exchange argument:** If we keep an interval that ends later instead of one that ends earlier, we can always swap to the earlier-ending one without losing any future intervals.

---

## Problem 4: Minimum Number of Arrows to Burst Balloons (LC 452)

**Problem:** Balloons are represented as intervals on x-axis. An arrow shot at x bursts all balloons where x_start <= x <= x_end. Find minimum arrows needed.

**Greedy Insight:** Sort by end point. Shoot arrow at the end of the first balloon. This pops all balloons that overlap with the current position. Only need a new arrow when a balloon starts after current arrow position.

```cpp
class Solution {
public:
    int findMinArrowShots(vector<vector<int>>& points) {
        if (points.empty()) return 0;
        
        // Sort by end point
        sort(points.begin(), points.end(), [](const auto& a, const auto& b) {
            return a[1] < b[1];
        });
        
        int arrows = 1;
        int arrowPos = points[0][1];  // shoot at end of first balloon
        
        for (int i = 1; i < points.size(); i++) {
            if (points[i][0] > arrowPos) {
                // This balloon is not burst by current arrow
                arrows++;
                arrowPos = points[i][1];
            }
        }
        
        return arrows;
    }
};
```

**Complexity:** O(n log n) time, O(1) extra space  
**Note:** This is essentially the same as interval scheduling, but we count "groups" of overlapping intervals instead of keeping non-overlapping ones.

---

## Problem 5: Meeting Rooms II (LC 253)

**Problem:** Given meeting time intervals, find the minimum number of conference rooms required.

**Greedy Insight:** Use a sweep line approach or a min-heap. The minimum rooms needed equals the maximum number of overlapping meetings at any point.

### Solution 1: Sweep Line

```cpp
class Solution {
public:
    int minMeetingRooms(vector<vector<int>>& intervals) {
        vector<pair<int,int>> events;
        for (auto& interval : intervals) {
            events.push_back({interval[0], 1});   // meeting starts
            events.push_back({interval[1], -1});  // meeting ends
        }
        
        sort(events.begin(), events.end());
        
        int maxRooms = 0, current = 0;
        for (auto& [time, delta] : events) {
            current += delta;
            maxRooms = max(maxRooms, current);
        }
        return maxRooms;
    }
};
```

### Solution 2: Min-Heap (Priority Queue)

```cpp
class Solution {
public:
    int minMeetingRooms(vector<vector<int>>& intervals) {
        sort(intervals.begin(), intervals.end());  // sort by start
        
        // Min-heap of end times (each entry = a room's current meeting end)
        priority_queue<int, vector<int>, greater<int>> pq;
        
        for (auto& interval : intervals) {
            // If earliest ending room is free, reuse it
            if (!pq.empty() && pq.top() <= interval[0]) {
                pq.pop();
            }
            pq.push(interval[1]);
        }
        
        return pq.size();
    }
};
```

**Complexity:** O(n log n) time, O(n) space  
**Why greedy:** At each meeting start, we greedily assign the room that frees up earliest. If no room is free, we add a new one.

---

## Problem 6: Car Pooling (LC 1094)

**Problem:** A vehicle with `capacity` seats picks up and drops off passengers along a route. trips[i] = [numPassengers, from, to]. Return true if it's possible to pick up all passengers.

**Greedy Insight:** Sweep line - track passenger changes at each location. At no point should passengers exceed capacity.

```cpp
class Solution {
public:
    bool carPooling(vector<vector<int>>& trips, int capacity) {
        // Since locations are bounded (0 to 1000), use a difference array
        vector<int> diff(1001, 0);
        
        for (auto& trip : trips) {
            diff[trip[1]] += trip[0];   // pick up
            diff[trip[2]] -= trip[0];   // drop off
        }
        
        int passengers = 0;
        for (int i = 0; i <= 1000; i++) {
            passengers += diff[i];
            if (passengers > capacity) return false;
        }
        return true;
    }
};
```

**Alternative: Event-based (for larger coordinate range)**

```cpp
class Solution {
public:
    bool carPooling(vector<vector<int>>& trips, int capacity) {
        map<int, int> events;  // location -> passenger change
        
        for (auto& trip : trips) {
            events[trip[1]] += trip[0];
            events[trip[2]] -= trip[0];
        }
        
        int passengers = 0;
        for (auto& [loc, delta] : events) {
            passengers += delta;
            if (passengers > capacity) return false;
        }
        return true;
    }
};
```

**Complexity:** O(n log n) time with map, O(n) time with array  
**Why greedy:** We process events in order and check constraints at each point - no backtracking needed.

---

## Problem 7: Meeting Rooms (LC 252) - Prerequisite

**Problem:** Given meeting intervals, determine if a person can attend all meetings (no overlaps).

**Greedy Insight:** Sort by start time. If any meeting starts before the previous one ends, there's a conflict.

```cpp
class Solution {
public:
    bool canAttendMeetings(vector<vector<int>>& intervals) {
        sort(intervals.begin(), intervals.end());
        
        for (int i = 1; i < intervals.size(); i++) {
            if (intervals[i][0] < intervals[i-1][1]) {
                return false;
            }
        }
        return true;
    }
};
```

**Complexity:** O(n log n) time, O(1) extra space

---

## Problem 8: Employee Free Time (LC 759)

**Problem:** Given a list of schedules for each employee (list of non-overlapping intervals sorted by start), find common free time intervals for all employees.

**Greedy Insight:** Merge all intervals across all employees, then find gaps between merged intervals.

```cpp
/*
// Definition for an Interval.
class Interval {
public:
    int start;
    int end;
    Interval() {}
    Interval(int _start, int _end) : start(_start), end(_end) {}
};
*/

class Solution {
public:
    vector<Interval> employeeFreeTime(vector<vector<Interval>> schedule) {
        // Collect all intervals
        vector<Interval> all;
        for (auto& emp : schedule) {
            for (auto& interval : emp) {
                all.push_back(interval);
            }
        }
        
        // Sort by start time
        sort(all.begin(), all.end(), [](const Interval& a, const Interval& b) {
            return a.start < b.start;
        });
        
        // Find gaps between merged intervals
        vector<Interval> result;
        int end = all[0].end;
        
        for (int i = 1; i < all.size(); i++) {
            if (all[i].start > end) {
                // Gap found
                result.push_back(Interval(end, all[i].start));
            }
            end = max(end, all[i].end);
        }
        
        return result;
    }
};
```

**Alternative: Min-heap approach (more efficient for large inputs)**

```cpp
class Solution {
public:
    vector<Interval> employeeFreeTime(vector<vector<Interval>> schedule) {
        // Min-heap: {start, employee_idx, interval_idx}
        auto cmp = [](tuple<int,int,int>& a, tuple<int,int,int>& b) {
            return get<0>(a) > get<0>(b);
        };
        priority_queue<tuple<int,int,int>, vector<tuple<int,int,int>>, decltype(cmp)> pq(cmp);
        
        // Push first interval of each employee
        for (int i = 0; i < schedule.size(); i++) {
            pq.push({schedule[i][0].start, i, 0});
        }
        
        vector<Interval> result;
        int prevEnd = get<0>(pq.top());  // will be updated
        
        // Process intervals in order of start time
        // We need to track the running max end
        prevEnd = INT_MIN;
        
        // Actually, let's flatten and sort for clarity
        vector<Interval> all;
        for (auto& emp : schedule)
            for (auto& iv : emp)
                all.push_back(iv);
        sort(all.begin(), all.end(), [](auto& a, auto& b){ return a.start < b.start; });
        
        int maxEnd = all[0].end;
        for (int i = 1; i < all.size(); i++) {
            if (all[i].start > maxEnd) {
                result.push_back(Interval(maxEnd, all[i].start));
            }
            maxEnd = max(maxEnd, all[i].end);
        }
        return result;
    }
};
```

**Complexity:** O(n log n) time where n = total intervals, O(n) space  
**Why greedy:** Once sorted, we greedily merge and identify gaps in a single pass.

---

## Summary Table

| Problem | Sort By | Key Insight | Time |
|---------|---------|-------------|------|
| Merge Intervals | Start | Extend end if overlap | O(n log n) |
| Insert Interval | Already sorted | Three phases | O(n) |
| Non-overlapping | End | Interval scheduling = max keep | O(n log n) |
| Burst Balloons | End | Same as interval scheduling | O(n log n) |
| Meeting Rooms II | Start (+ heap) | Max concurrent = min rooms | O(n log n) |
| Car Pooling | Location events | Difference array/sweep | O(n) or O(n log n) |
| Meeting Rooms | Start | Check adjacent overlaps | O(n log n) |
| Employee Free Time | Start | Merge all, find gaps | O(n log n) |

## Pattern Recognition

- "Merge overlapping" -> Sort by start, extend end
- "Maximum non-overlapping" -> Sort by end, select greedily
- "Minimum to remove for non-overlapping" -> n - max_non_overlapping
- "Minimum groups/rooms" -> Sweep line or sort + heap
- "Find free gaps" -> Merge all, report gaps
