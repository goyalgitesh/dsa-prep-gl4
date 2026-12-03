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

```java
class Solution {
    public int leastInterval(char[] tasks, int n) {
        int[] freq = new int[26];
        for (char t : tasks) freq[t - 'A']++;
        
        int maxFreq = Arrays.stream(freq).max().getAsInt();
        // Count how many tasks have max frequency
        int maxCount = 0;
        for (int f : freq) if (f == maxFreq) maxCount++;
        
        // Formula: (maxFreq - 1) * (n + 1) + maxCount
        // The "frame" has (maxFreq-1) full blocks of size (n+1), plus final partial block
        int result = (maxFreq - 1) * (n + 1) + maxCount;
        
        // But if we have enough tasks to fill all gaps, answer is just total tasks
        return Math.max(result, tasks.length);
    }
}
```

**Alternative: Simulation with max-heap**

```java
class Solution {
    public int leastInterval(char[] tasks, int n) {
        int[] freq = new int[26];
        for (char t : tasks) freq[t - 'A']++;
        
        PriorityQueue<Integer> pq = new PriorityQueue<>(Collections.reverseOrder());  // max-heap of frequencies
        for (int f : freq) if (f > 0) pq.add(f);
        
        int time = 0;
        while (!pq.isEmpty()) {
            List<Integer> temp = new ArrayList<>();
            int cycle = n + 1;  // one full cycle length
            
            for (int i = 0; i < cycle; i++) {
                if (!pq.isEmpty()) {
                    int top = pq.poll();
                    if (top > 1) temp.add(top - 1);
                }
                time++;
                if (pq.isEmpty() && temp.isEmpty()) break;  // all done
            }
            
            for (int f : temp) pq.add(f);
        }
        return time;
    }
}
```

**Complexity:** O(n) for formula, O(m log 26) = O(m) for simulation where m = total tasks  
**Why greedy works:** Processing the most frequent task first minimizes idle time. Any other ordering would create more gaps.

---

## Problem 2: Reorganize String (LC 767)

**Problem:** Rearrange string so no two adjacent characters are the same. Return "" if impossible.

**Greedy Insight:** Always place the most frequent character next, alternating with others. Impossible only if max frequency > (n+1)/2.

```java
class Solution {
    public String reorganizeString(String s) {
        int[] freq = new int[26];
        for (char c : s.toCharArray()) freq[c - 'a']++;
        
        int n = s.length();
        int maxFreq = Arrays.stream(freq).max().getAsInt();
        if (maxFreq > (n + 1) / 2) return "";
        
        // Max-heap of {frequency, character} (ties: larger character first, like pair<int,char>)
        PriorityQueue<int[]> pq = new PriorityQueue<>((x, y) ->
            x[0] != y[0] ? Integer.compare(y[0], x[0]) : Integer.compare(y[1], x[1]));
        for (int i = 0; i < 26; i++) {
            if (freq[i] > 0) pq.add(new int[]{freq[i], 'a' + i});
        }
        
        StringBuilder result = new StringBuilder();
        while (pq.size() >= 2) {
            int[] top1 = pq.poll();
            int[] top2 = pq.poll();
            int f1 = top1[0], c1 = top1[1];
            int f2 = top2[0], c2 = top2[1];
            
            result.append((char) c1);
            result.append((char) c2);
            
            if (f1 > 1) pq.add(new int[]{f1 - 1, c1});
            if (f2 > 1) pq.add(new int[]{f2 - 1, c2});
        }
        
        if (!pq.isEmpty()) {
            result.append((char) pq.peek()[1]);
        }
        
        return result.toString();
    }
}
```

**Complexity:** O(n log 26) = O(n) time, O(n) space  
**Why greedy works:** Always placing the most frequent character next ensures we "use up" high-frequency characters as fast as possible, preventing them from being forced adjacent.

---

## Problem 3: Longest Happy String (LC 1405)

**Problem:** Given counts of 'a', 'b', 'c', construct the longest string such that no character appears more than twice consecutively.

**Greedy Insight:** Always pick the character with highest remaining count, unless it would create three in a row. In that case, pick the second highest.

```java
class Solution {
    public String longestDiverseString(int a, int b, int c) {
        // Max-heap: {count, character}
        PriorityQueue<int[]> pq = new PriorityQueue<>((x, y) ->
            x[0] != y[0] ? Integer.compare(y[0], x[0]) : Integer.compare(y[1], x[1]));
        if (a > 0) pq.add(new int[]{a, 'a'});
        if (b > 0) pq.add(new int[]{b, 'b'});
        if (c > 0) pq.add(new int[]{c, 'c'});
        
        StringBuilder result = new StringBuilder();
        
        while (!pq.isEmpty()) {
            int[] top1 = pq.poll();
            int cnt1 = top1[0];
            char ch1 = (char) top1[1];
            
            int len = result.length();
            // Check if last two chars are same as current
            if (len >= 2 && result.charAt(len-1) == ch1 && result.charAt(len-2) == ch1) {
                // Can't use ch1, try second most frequent
                if (pq.isEmpty()) break;
                
                int[] top2 = pq.poll();
                int cnt2 = top2[0];
                char ch2 = (char) top2[1];
                result.append(ch2);
                if (cnt2 > 1) pq.add(new int[]{cnt2 - 1, ch2});
                pq.add(new int[]{cnt1, ch1});  // put ch1 back
            } else {
                result.append(ch1);
                if (cnt1 > 1) pq.add(new int[]{cnt1 - 1, ch1});
            }
        }
        
        return result.toString();
    }
}
```

**Complexity:** O(a + b + c) time, O(1) extra space (heap has at most 3 elements)  
**Why greedy works:** Using the most frequent character minimizes "waste." Only when forced (three in a row) do we use a less frequent character.

---

## Problem 4: Meeting Scheduler (LC 1229)

**Problem:** Given availability slots for two people, find the first time slot of given duration that works for both.

**Greedy Insight:** Sort both schedules, use two pointers to find the first overlap of sufficient duration.

```java
class Solution {
    public List<Integer> minAvailableDuration(int[][] slots1, 
                                              int[][] slots2, 
                                              int duration) {
        Arrays.sort(slots1, (x, y) -> Integer.compare(x[0], y[0]));
        Arrays.sort(slots2, (x, y) -> Integer.compare(x[0], y[0]));
        
        int i = 0, j = 0;
        while (i < slots1.length && j < slots2.length) {
            // Find overlap
            int start = Math.max(slots1[i][0], slots2[j][0]);
            int end = Math.min(slots1[i][1], slots2[j][1]);
            
            if (end - start >= duration) {
                return Arrays.asList(start, start + duration);
            }
            
            // Advance the pointer with earlier end time
            if (slots1[i][1] < slots2[j][1]) {
                i++;
            } else {
                j++;
            }
        }
        return new ArrayList<>();
    }
}
```

**Complexity:** O(m log m + n log n) time, O(1) extra space  
**Why greedy works:** We process intervals in chronological order and take the first valid overlap. Earlier overlaps cannot be beaten by later ones (we want the "first" time slot).

---

## Problem 5: The Latest Time to Catch a Bus (LC 2332)

**Problem:** Given bus departure times and passenger arrival times (each bus has capacity), find the latest time you can arrive and still catch a bus. You cannot arrive at the same time as another passenger.

**Greedy Insight:** Simulate the boarding process, then work backwards from the last bus to find the latest valid arrival time.

```java
class Solution {
    public int latestTimeCatchTheBus(int[] buses, int[] passengers, int capacity) {
        Arrays.sort(buses);
        Arrays.sort(passengers);
        
        int j = 0;  // passenger pointer
        int lastBoarded = -1;
        
        for (int i = 0; i < buses.length; i++) {
            int cap = capacity;
            while (j < passengers.length && passengers[j] <= buses[i] && cap > 0) {
                lastBoarded = j;
                j++;
                cap--;
            }
            
            // For last bus, check if there's still capacity
            if (i == buses.length - 1) {
                int ans;
                if (cap > 0) {
                    // There's space: arrive at bus departure time
                    ans = buses[i];
                } else {
                    // Full: arrive just before the last person who boarded this bus
                    ans = passengers[j - 1];
                }
                
                // Find latest time that doesn't conflict with any passenger
                Set<Integer> passengerSet = new HashSet<>();
                for (int p : passengers) passengerSet.add(p);
                while (passengerSet.contains(ans)) {
                    ans--;
                }
                return ans;
            }
        }
        return -1;  // shouldn't reach here
    }
}
```

**Optimized version without set:**

```java
class Solution {
    public int latestTimeCatchTheBus(int[] buses, int[] passengers, int capacity) {
        Arrays.sort(buses);
        Arrays.sort(passengers);
        
        Set<Integer> pSet = new HashSet<>();
        for (int p : passengers) pSet.add(p);
        
        int j = 0;
        int cap = 0;
        
        for (int bus : buses) {
            cap = capacity;
            while (j < passengers.length && passengers[j] <= bus && cap > 0) {
                j++;
                cap--;
            }
        }
        
        // Start candidate: if bus has space, arrive at last bus time; else arrive before last boarded
        int ans = (cap > 0) ? buses[buses.length - 1] : passengers[j - 1];
        
        // Decrease until no conflict
        while (pSet.contains(ans)) {
            ans--;
        }
        return ans;
    }
}
```

**Complexity:** O((n + m) log(n + m)) time, O(m) space  
**Why greedy works:** We want the latest possible time, so we start from the best case and work backwards only when necessary.

---

## Problem 6: Divide Array in Sets of K Consecutive Numbers (LC 846)

**Problem:** Given an array and k, return true if you can divide it into sets of k consecutive numbers.

**Greedy Insight:** Process from smallest number. For each unused smallest number, try to form a group of k consecutive values.

```java
class Solution {
    public boolean isPossibleDivide(int[] nums, int k) {
        if (nums.length % k != 0) return false;
        
        TreeMap<Integer, Integer> count = new TreeMap<>();
        for (int num : nums) count.merge(num, 1, Integer::sum);
        
        // Java: inserting new keys while iterating a TreeMap throws ConcurrentModificationException,
        // so iterate over a snapshot of the keys (C++ map tolerates the insertions).
        for (int num : new ArrayList<>(count.keySet())) {
            int cnt = count.get(num);
            if (cnt > 0) {
                // Need to form 'cnt' groups starting from 'num'
                for (int i = k - 1; i >= 0; i--) {
                    int left = count.getOrDefault(num + i, 0) - cnt;
                    count.put(num + i, left);
                    if (left < 0) return false;
                }
            }
        }
        return true;
    }
}
```

**Complexity:** O(n log n) time (due to map), O(n) space  
**Why greedy works:** The smallest number must start some group. There's no benefit in delaying it. If it can't form a valid group, the answer is impossible.

---

## Problem 7: Maximum Number of Events That Can Be Attended (LC 1353)

**Problem:** Given events [startDay, endDay], attend at most one event per day. Maximize events attended.

**Greedy Insight:** For each day, among all available events, attend the one that ends soonest (earliest deadline first). Use a min-heap on end day.

```java
class Solution {
    public int maxEvents(int[][] events) {
        Arrays.sort(events, (a, b) -> Integer.compare(a[0], b[0]));  // sort by start day
        
        PriorityQueue<Integer> pq = new PriorityQueue<>();  // min-heap of end days
        int i = 0, n = events.length;
        int attended = 0;
        int day = 1;
        
        while (i < n || !pq.isEmpty()) {
            // If heap is empty, jump to next event's start day
            if (pq.isEmpty()) {
                day = events[i][0];
            }
            
            // Add all events starting today or earlier
            while (i < n && events[i][0] <= day) {
                pq.add(events[i][1]);
                i++;
            }
            
            // Remove events that have already ended
            while (!pq.isEmpty() && pq.peek() < day) {
                pq.poll();
            }
            
            // Attend the event ending soonest
            if (!pq.isEmpty()) {
                pq.poll();
                attended++;
            }
            
            day++;
        }
        
        return attended;
    }
}
```

**Complexity:** O(n log n) time, O(n) space  
**Why greedy works (exchange argument):** If we attend event A (ending later) instead of event B (ending sooner) on day d, we can always swap: attend B on day d (since it also covers day d) and attend A on a later day (since A ends later). So attending the earliest-ending event is never worse.

---

## Problem 8: Non-overlapping Intervals (LC 435) - Revisited as Scheduling

**Problem:** Find minimum intervals to remove for non-overlapping schedule.

**Scheduling perspective:** This is the activity selection problem in reverse. Select maximum compatible activities (sort by end time), remove the rest.

```java
class Solution {
    public int eraseOverlapIntervals(int[][] intervals) {
        if (intervals.length == 0) return 0;
        
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[1], b[1]));
        
        int kept = 1;
        int end = intervals[0][1];
        
        for (int i = 1; i < intervals.length; i++) {
            if (intervals[i][0] >= end) {
                kept++;
                end = intervals[i][1];
            }
        }
        
        return intervals.length - kept;
    }
}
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
