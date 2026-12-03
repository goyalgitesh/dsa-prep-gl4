# Scheduling Greedy Problems

## Overview

Scheduling problems involve assigning tasks to time slots, processors, or resources. The greedy approach typically involves:
- Prioritizing by frequency, deadline, or duration
- Using heaps to track "most urgent" tasks
- Cooldown/separation constraints

---

## Problem 1: Task Scheduler (LC 621)

**Problem:** Given tasks (characters) and cooldown period n, find minimum intervals (including idle) to execute all tasks. Same tasks must be separated by at least n intervals.

**Greedy Insight:** The most frequent task dictates the structure. Arrange the most frequent task first, fill gaps with other tasks.

```cpp
class Solution {
public:
    int leastInterval(vector<char>& tasks, int n) {
        vector<int> freq(26, 0);
        for (char t : tasks) freq[t - 'A']++;
        
        int maxFreq = *max_element(freq.begin(), freq.end());
        // Count how many tasks have max frequency
        int maxCount = count(freq.begin(), freq.end(), maxFreq);
        
        // Formula: (maxFreq - 1) * (n + 1) + maxCount
        // The "frame" has (maxFreq-1) full blocks of size (n+1), plus final partial block
        int result = (maxFreq - 1) * (n + 1) + maxCount;
        
        // But if we have enough tasks to fill all gaps, answer is just total tasks
        return max(result, (int)tasks.size());
    }
};
```

**Alternative: Simulation with max-heap**

```cpp
class Solution {
public:
    int leastInterval(vector<char>& tasks, int n) {
        vector<int> freq(26, 0);
        for (char t : tasks) freq[t - 'A']++;
        
        priority_queue<int> pq;  // max-heap of frequencies
        for (int f : freq) if (f > 0) pq.push(f);
        
        int time = 0;
        while (!pq.empty()) {
            vector<int> temp;
            int cycle = n + 1;  // one full cycle length
            
            for (int i = 0; i < cycle; i++) {
                if (!pq.empty()) {
                    int top = pq.top(); pq.pop();
                    if (top > 1) temp.push_back(top - 1);
                }
                time++;
                if (pq.empty() && temp.empty()) break;  // all done
            }
            
            for (int f : temp) pq.push(f);
        }
        return time;
    }
};
```

**Complexity:** O(n) for formula, O(m log 26) = O(m) for simulation where m = total tasks  
**Why greedy works:** Processing the most frequent task first minimizes idle time. Any other ordering would create more gaps.

---

## Problem 2: Reorganize String (LC 767)

**Problem:** Rearrange string so no two adjacent characters are the same. Return "" if impossible.

**Greedy Insight:** Always place the most frequent character next, alternating with others. Impossible only if max frequency > (n+1)/2.

```cpp
class Solution {
public:
    string reorganizeString(string s) {
        vector<int> freq(26, 0);
        for (char c : s) freq[c - 'a']++;
        
        int n = s.size();
        int maxFreq = *max_element(freq.begin(), freq.end());
        if (maxFreq > (n + 1) / 2) return "";
        
        // Max-heap of {frequency, character}
        priority_queue<pair<int,char>> pq;
        for (int i = 0; i < 26; i++) {
            if (freq[i] > 0) pq.push({freq[i], 'a' + i});
        }
        
        string result;
        while (pq.size() >= 2) {
            auto [f1, c1] = pq.top(); pq.pop();
            auto [f2, c2] = pq.top(); pq.pop();
            
            result += c1;
            result += c2;
            
            if (f1 > 1) pq.push({f1 - 1, c1});
            if (f2 > 1) pq.push({f2 - 1, c2});
        }
        
        if (!pq.empty()) {
            result += pq.top().second;
        }
        
        return result;
    }
};
```

**Complexity:** O(n log 26) = O(n) time, O(n) space  
**Why greedy works:** Always placing the most frequent character next ensures we "use up" high-frequency characters as fast as possible, preventing them from being forced adjacent.

---

## Problem 3: Longest Happy String (LC 1405)

**Problem:** Given counts of 'a', 'b', 'c', construct the longest string such that no character appears more than twice consecutively.

**Greedy Insight:** Always pick the character with highest remaining count, unless it would create three in a row. In that case, pick the second highest.

```cpp
class Solution {
public:
    string longestDiverseString(int a, int b, int c) {
        // Max-heap: {count, character}
        priority_queue<pair<int,char>> pq;
        if (a > 0) pq.push({a, 'a'});
        if (b > 0) pq.push({b, 'b'});
        if (c > 0) pq.push({c, 'c'});
        
        string result;
        
        while (!pq.empty()) {
            auto [cnt1, ch1] = pq.top(); pq.pop();
            
            int len = result.size();
            // Check if last two chars are same as current
            if (len >= 2 && result[len-1] == ch1 && result[len-2] == ch1) {
                // Can't use ch1, try second most frequent
                if (pq.empty()) break;
                
                auto [cnt2, ch2] = pq.top(); pq.pop();
                result += ch2;
                if (cnt2 > 1) pq.push({cnt2 - 1, ch2});
                pq.push({cnt1, ch1});  // put ch1 back
            } else {
                result += ch1;
                if (cnt1 > 1) pq.push({cnt1 - 1, ch1});
            }
        }
        
        return result;
    }
};
```

**Complexity:** O(a + b + c) time, O(1) extra space (heap has at most 3 elements)  
**Why greedy works:** Using the most frequent character minimizes "waste." Only when forced (three in a row) do we use a less frequent character.

---

## Problem 4: Meeting Scheduler (LC 1229)

**Problem:** Given availability slots for two people, find the first time slot of given duration that works for both.

**Greedy Insight:** Sort both schedules, use two pointers to find the first overlap of sufficient duration.

```cpp
class Solution {
public:
    vector<int> minAvailableDuration(vector<vector<int>>& slots1, 
                                      vector<vector<int>>& slots2, 
                                      int duration) {
        sort(slots1.begin(), slots1.end());
        sort(slots2.begin(), slots2.end());
        
        int i = 0, j = 0;
        while (i < slots1.size() && j < slots2.size()) {
            // Find overlap
            int start = max(slots1[i][0], slots2[j][0]);
            int end = min(slots1[i][1], slots2[j][1]);
            
            if (end - start >= duration) {
                return {start, start + duration};
            }
            
            // Advance the pointer with earlier end time
            if (slots1[i][1] < slots2[j][1]) {
                i++;
            } else {
                j++;
            }
        }
        return {};
    }
};
```

**Complexity:** O(m log m + n log n) time, O(1) extra space  
**Why greedy works:** We process intervals in chronological order and take the first valid overlap. Earlier overlaps cannot be beaten by later ones (we want the "first" time slot).

---

## Problem 5: The Latest Time to Catch a Bus (LC 2332)

**Problem:** Given bus departure times and passenger arrival times (each bus has capacity), find the latest time you can arrive and still catch a bus. You cannot arrive at the same time as another passenger.

**Greedy Insight:** Simulate the boarding process, then work backwards from the last bus to find the latest valid arrival time.

```cpp
class Solution {
public:
    int latestTimeCatchTheBus(vector<int>& buses, vector<int>& passengers, int capacity) {
        sort(buses.begin(), buses.end());
        sort(passengers.begin(), passengers.end());
        
        int j = 0;  // passenger pointer
        int lastBoarded = -1;
        
        for (int i = 0; i < buses.size(); i++) {
            int cap = capacity;
            while (j < passengers.size() && passengers[j] <= buses[i] && cap > 0) {
                lastBoarded = j;
                j++;
                cap--;
            }
            
            // For last bus, check if there's still capacity
            if (i == buses.size() - 1) {
                int ans;
                if (cap > 0) {
                    // There's space: arrive at bus departure time
                    ans = buses[i];
                } else {
                    // Full: arrive just before the last person who boarded this bus
                    ans = passengers[j - 1];
                }
                
                // Find latest time that doesn't conflict with any passenger
                set<int> passengerSet(passengers.begin(), passengers.end());
                while (passengerSet.count(ans)) {
                    ans--;
                }
                return ans;
            }
        }
        return -1;  // shouldn't reach here
    }
};
```

**Optimized version without set:**

```cpp
class Solution {
public:
    int latestTimeCatchTheBus(vector<int>& buses, vector<int>& passengers, int capacity) {
        sort(buses.begin(), buses.end());
        sort(passengers.begin(), passengers.end());
        
        set<int> pSet(passengers.begin(), passengers.end());
        
        int j = 0;
        int cap = 0;
        
        for (int bus : buses) {
            cap = capacity;
            while (j < passengers.size() && passengers[j] <= bus && cap > 0) {
                j++;
                cap--;
            }
        }
        
        // Start candidate: if bus has space, arrive at last bus time; else arrive before last boarded
        int ans = (cap > 0) ? buses.back() : passengers[j - 1];
        
        // Decrease until no conflict
        while (pSet.count(ans)) {
            ans--;
        }
        return ans;
    }
};
```

**Complexity:** O((n + m) log(n + m)) time, O(m) space  
**Why greedy works:** We want the latest possible time, so we start from the best case and work backwards only when necessary.

---

## Problem 6: Divide Array in Sets of K Consecutive Numbers (LC 846)

**Problem:** Given an array and k, return true if you can divide it into sets of k consecutive numbers.

**Greedy Insight:** Process from smallest number. For each unused smallest number, try to form a group of k consecutive values.

```cpp
class Solution {
public:
    bool isPossibleDivide(vector<int>& nums, int k) {
        if (nums.size() % k != 0) return false;
        
        map<int, int> count;
        for (int num : nums) count[num]++;
        
        for (auto& [num, cnt] : count) {
            if (cnt > 0) {
                // Need to form 'cnt' groups starting from 'num'
                for (int i = k - 1; i >= 0; i--) {
                    count[num + i] -= cnt;
                    if (count[num + i] < 0) return false;
                }
            }
        }
        return true;
    }
};
```

**Complexity:** O(n log n) time (due to map), O(n) space  
**Why greedy works:** The smallest number must start some group. There's no benefit in delaying it. If it can't form a valid group, the answer is impossible.

---

## Problem 7: Maximum Number of Events That Can Be Attended (LC 1353)

**Problem:** Given events [startDay, endDay], attend at most one event per day. Maximize events attended.

**Greedy Insight:** For each day, among all available events, attend the one that ends soonest (earliest deadline first). Use a min-heap on end day.

```cpp
class Solution {
public:
    int maxEvents(vector<vector<int>>& events) {
        sort(events.begin(), events.end());  // sort by start day
        
        priority_queue<int, vector<int>, greater<int>> pq;  // min-heap of end days
        int i = 0, n = events.size();
        int attended = 0;
        int day = 1;
        
        while (i < n || !pq.empty()) {
            // If heap is empty, jump to next event's start day
            if (pq.empty()) {
                day = events[i][0];
            }
            
            // Add all events starting today or earlier
            while (i < n && events[i][0] <= day) {
                pq.push(events[i][1]);
                i++;
            }
            
            // Remove events that have already ended
            while (!pq.empty() && pq.top() < day) {
                pq.pop();
            }
            
            // Attend the event ending soonest
            if (!pq.empty()) {
                pq.pop();
                attended++;
            }
            
            day++;
        }
        
        return attended;
    }
};
```

**Complexity:** O(n log n) time, O(n) space  
**Why greedy works (exchange argument):** If we attend event A (ending later) instead of event B (ending sooner) on day d, we can always swap: attend B on day d (since it also covers day d) and attend A on a later day (since A ends later). So attending the earliest-ending event is never worse.

---

## Problem 8: Non-overlapping Intervals (LC 435) - Revisited as Scheduling

**Problem:** Find minimum intervals to remove for non-overlapping schedule.

**Scheduling perspective:** This is the activity selection problem in reverse. Select maximum compatible activities (sort by end time), remove the rest.

```cpp
class Solution {
public:
    int eraseOverlapIntervals(vector<vector<int>>& intervals) {
        if (intervals.empty()) return 0;
        
        sort(intervals.begin(), intervals.end(), [](const auto& a, const auto& b) {
            return a[1] < b[1];
        });
        
        int kept = 1;
        int end = intervals[0][1];
        
        for (int i = 1; i < intervals.size(); i++) {
            if (intervals[i][0] >= end) {
                kept++;
                end = intervals[i][1];
            }
        }
        
        return intervals.size() - kept;
    }
};
```

**Scheduling insight:** Think of intervals as "jobs" that occupy a resource. We want to maximize utilization (max jobs = min removals). The earliest-finish-first strategy is the classic solution to the weighted job scheduling problem with unit weights.

**Complexity:** O(n log n) time, O(1) extra space

---

## Summary Table

| Problem | Strategy | Data Structure | Time |
|---------|----------|---------------|------|
| Task Scheduler | Math formula or simulation | Heap | O(n) |
| Reorganize String | Most frequent first | Max-heap | O(n) |
| Longest Happy String | Most frequent, avoid 3-in-row | Max-heap | O(n) |
| Meeting Scheduler | Two pointers on sorted | Sort | O(n log n) |
| Latest Bus Time | Simulate + work backwards | Sort + Set | O(n log n) |
| Divide in K Sets | Smallest starts group | Ordered map | O(n log n) |
| Max Events Attended | Earliest deadline first | Min-heap | O(n log n) |
| Non-overlapping | Earliest end first | Sort | O(n log n) |

## Key Patterns

1. **Frequency-based scheduling:** Use max-heap to always process the most frequent/urgent item.
2. **Earliest deadline first:** When choosing among available tasks, pick the one expiring soonest.
3. **Simulate then optimize:** Sometimes you need to simulate the process, then find the optimal insertion point.
4. **Consecutive grouping:** Process smallest first; each element must belong to exactly one group.
