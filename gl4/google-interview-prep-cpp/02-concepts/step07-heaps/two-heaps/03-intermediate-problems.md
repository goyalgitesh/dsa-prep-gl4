# Two Heaps - Intermediate Problems

## Problem 1: Task Scheduler (LC 621)

**Problem**: Execute tasks with cooldown n between same tasks. Find minimum intervals.

**Pattern**: Max-heap for most frequent tasks + cooldown queue.

```cpp
class Solution {
public:
    int leastInterval(vector<char>& tasks, int n) {
        int freq[26] = {};
        for (char t : tasks) freq[t - 'A']++;
        
        priority_queue<int> pq;
        for (int f : freq) if (f) pq.push(f);
        
        int time = 0;
        queue<pair<int,int>> cooldown; // {remaining_count, available_time}
        
        while (!pq.empty() || !cooldown.empty()) {
            time++;
            if (!pq.empty()) {
                int count = pq.top() - 1; pq.pop();
                if (count > 0) cooldown.push({count, time + n});
            }
            if (!cooldown.empty() && cooldown.front().second == time) {
                pq.push(cooldown.front().first);
                cooldown.pop();
            }
        }
        return time;
    }
};
```

---

## Problem 2: Reorganize String (LC 767)

**Problem**: Rearrange string so no two adjacent chars are the same.

**Pattern**: Max-heap by frequency. Always place most frequent, then swap with previous.

```cpp
class Solution {
public:
    string reorganizeString(string s) {
        int freq[26] = {};
        for (char c : s) freq[c - 'a']++;
        
        priority_queue<pair<int,char>> pq;
        for (int i = 0; i < 26; i++)
            if (freq[i]) pq.push({freq[i], 'a' + i});
        
        string result;
        while (!pq.empty()) {
            auto [cnt1, ch1] = pq.top(); pq.pop();
            if (result.empty() || result.back() != ch1) {
                result += ch1;
                if (cnt1 > 1) pq.push({cnt1 - 1, ch1});
            } else {
                if (pq.empty()) return "";
                auto [cnt2, ch2] = pq.top(); pq.pop();
                result += ch2;
                if (cnt2 > 1) pq.push({cnt2 - 1, ch2});
                pq.push({cnt1, ch1});
            }
        }
        return result;
    }
};
```

---

## Problem 3: Minimum Cost to Hire K Workers (LC 857)

**Problem**: Each worker has quality and minimum wage expectation. Pay proportional to quality. Hire exactly k workers minimizing total cost.

**Pattern**: Sort by wage/quality ratio. For each worker as the "rate setter", use max-heap to pick k cheapest qualities.

```cpp
class Solution {
public:
    double mincostToHireWorkers(vector<int>& quality, vector<int>& wage, int k) {
        int n = quality.size();
        vector<int> order(n);
        iota(order.begin(), order.end(), 0);
        sort(order.begin(), order.end(), [&](int a, int b) {
            return (double)wage[a] / quality[a] < (double)wage[b] / quality[b];
        });
        
        priority_queue<int> pq; // max-heap of qualities
        int qualitySum = 0;
        double result = DBL_MAX;
        
        for (int idx : order) {
            double rate = (double)wage[idx] / quality[idx];
            pq.push(quality[idx]);
            qualitySum += quality[idx];
            
            if (pq.size() > k) {
                qualitySum -= pq.top(); pq.pop();
            }
            if (pq.size() == k) {
                result = min(result, rate * qualitySum);
            }
        }
        return result;
    }
};
```

---

## Problem 4: Smallest Range Covering Elements from K Lists (LC 632)

**Problem**: Find smallest range that includes at least one element from each of k sorted lists.

**Pattern**: K-way merge with min-heap + track current max.

```cpp
class Solution {
public:
    vector<int> smallestRange(vector<vector<int>>& nums) {
        auto cmp = [&](auto& a, auto& b) { return nums[a[0]][a[1]] > nums[b[0]][b[1]]; };
        priority_queue<vector<int>, vector<vector<int>>, decltype(cmp)> pq(cmp);
        
        int curMax = INT_MIN;
        for (int i = 0; i < nums.size(); i++) {
            pq.push({i, 0});
            curMax = max(curMax, nums[i][0]);
        }
        
        vector<int> result = {(int)-1e5, (int)1e5};
        while (true) {
            auto top = pq.top(); pq.pop();
            int curMin = nums[top[0]][top[1]];
            
            if (curMax - curMin < result[1] - result[0])
                result = {curMin, curMax};
            
            if (++top[1] == nums[top[0]].size()) break;
            pq.push(top);
            curMax = max(curMax, nums[top[0]][top[1]]);
        }
        return result;
    }
};
```

---

## Problem 5: Meeting Rooms III (LC 2402)

**Problem**: n rooms, assign meetings to lowest-numbered available room. If none free, wait for earliest end. Return most-used room.

**Pattern**: Min-heap for available rooms + min-heap for busy rooms (end_time, room).

```cpp
class Solution {
public:
    int mostBooked(int n, vector<vector<int>>& meetings) {
        sort(meetings.begin(), meetings.end());
        priority_queue<int, vector<int>, greater<int>> available;
        priority_queue<pair<long,int>, vector<pair<long,int>>, greater<>> busy;
        vector<int> count(n, 0);
        
        for (int i = 0; i < n; i++) available.push(i);
        
        for (auto& m : meetings) {
            long start = m[0], dur = m[1] - m[0];
            
            while (!busy.empty() && busy.top().first <= start) {
                available.push(busy.top().second);
                busy.pop();
            }
            
            if (!available.empty()) {
                int room = available.top(); available.pop();
                busy.push({start + dur, room});
                count[room]++;
            } else {
                auto [endTime, room] = busy.top(); busy.pop();
                busy.push({endTime + dur, room});
                count[room]++;
            }
        }
        return max_element(count.begin(), count.end()) - count.begin();
    }
};
```

---

## Problem 6: Maximum Performance of a Team (LC 1383)

**Problem**: Pick at most k engineers. Performance = sum(speed) × min(efficiency).

**Pattern**: Sort by efficiency descending. Iterate: each engineer sets the min efficiency. Use min-heap to keep k best speeds.

```cpp
class Solution {
public:
    int maxPerformance(int n, vector<int>& speed, vector<int>& efficiency, int k) {
        vector<int> order(n);
        iota(order.begin(), order.end(), 0);
        sort(order.begin(), order.end(), [&](int a, int b) {
            return efficiency[a] > efficiency[b];
        });
        
        priority_queue<int, vector<int>, greater<int>> pq;
        long speedSum = 0, result = 0;
        
        for (int idx : order) {
            pq.push(speed[idx]);
            speedSum += speed[idx];
            if (pq.size() > k) { speedSum -= pq.top(); pq.pop(); }
            result = max(result, speedSum * efficiency[idx]);
        }
        return result % (int)(1e9 + 7);
    }
};
```
