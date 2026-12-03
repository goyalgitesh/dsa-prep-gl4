# Two Heaps - Expert Problems

## Problem 1: Find Median from Data Stream with Follow-ups

### Follow-up: What if numbers are in range [0, 100]?
Use counting sort / bucket approach instead of heaps:
```cpp
class MedianFinder {
    int count[101] = {};
    int total = 0;
public:
    void addNum(int num) { count[num]++; total++; }
    double findMedian() {
        int target1 = (total + 1) / 2, target2 = (total + 2) / 2;
        int sum = 0, m1 = -1, m2 = -1;
        for (int i = 0; i <= 100; i++) {
            sum += count[i];
            if (m1 < 0 && sum >= target1) m1 = i;
            if (m2 < 0 && sum >= target2) m2 = i;
        }
        return (m1 + m2) / 2.0;
    }
};
```

### Follow-up: What if 99% of numbers are in [0, 100]?
Use bucket for [0, 100], two overflow lists (below/above) sorted or in heaps.

---

## Problem 2: Maximum Frequency Stack (LC 895)

**Problem**: Push, pop most frequent (LIFO on ties).

**Pattern**: Group elements by frequency level. Max-heap (or stack of stacks) for O(1) pop.

```cpp
class FreqStack {
    unordered_map<int, int> freq;
    unordered_map<int, stack<int>> group;
    int maxFreq = 0;
public:
    void push(int val) {
        int f = ++freq[val];
        maxFreq = max(maxFreq, f);
        group[f].push(val);
    }
    int pop() {
        int val = group[maxFreq].top(); group[maxFreq].pop();
        if (group[maxFreq].empty()) maxFreq--;
        freq[val]--;
        return val;
    }
};
```

---

## Problem 3: Minimum Deviation in Array (LC 1675)

**Problem**: Minimize max - min after operations (double odd, halve even).

**Pattern**: Maximize all odds first (double once), then use max-heap to reduce max.

```cpp
class Solution {
public:
    int minimumDeviation(vector<int>& nums) {
        priority_queue<int> pq;
        int minVal = INT_MAX;
        for (int n : nums) {
            int val = (n % 2) ? n * 2 : n;
            pq.push(val);
            minVal = min(minVal, val);
        }
        
        int result = pq.top() - minVal;
        while (pq.top() % 2 == 0) {
            int top = pq.top(); pq.pop();
            top /= 2;
            minVal = min(minVal, top);
            pq.push(top);
            result = min(result, pq.top() - minVal);
        }
        return result;
    }
};
```

---

## Problem 4: Process Tasks Using Servers (LC 1882)

**Problem**: Assign tasks to servers. Free servers sorted by (weight, index), busy servers by available time.

```cpp
class Solution {
public:
    vector<int> assignTasks(vector<int>& servers, vector<int>& tasks) {
        // free: {weight, index}
        priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> free;
        // busy: {available_time, index}
        priority_queue<pair<long,int>, vector<pair<long,int>>, greater<>> busy;
        
        for (int i = 0; i < servers.size(); i++)
            free.push({servers[i], i});
        
        vector<int> result(tasks.size());
        for (int t = 0; t < tasks.size(); t++) {
            while (!busy.empty() && busy.top().first <= t) {
                int idx = busy.top().second; busy.pop();
                free.push({servers[idx], idx});
            }
            
            if (!free.empty()) {
                auto [w, idx] = free.top(); free.pop();
                result[t] = idx;
                busy.push({(long)t + tasks[t], idx});
            } else {
                auto [time, idx] = busy.top(); busy.pop();
                result[t] = idx;
                busy.push({time + tasks[t], idx});
            }
        }
        return result;
    }
};
```

---

## Problem 5: Minimum Cost to Connect Sticks (LC 1167)

**Problem**: Cost to connect two sticks = sum of lengths. Minimize total cost.

**Pattern**: Always connect two smallest → min-heap (Huffman coding).

```cpp
class Solution {
public:
    int connectSticks(vector<int>& sticks) {
        priority_queue<int, vector<int>, greater<int>> pq(sticks.begin(), sticks.end());
        int cost = 0;
        while (pq.size() > 1) {
            int a = pq.top(); pq.pop();
            int b = pq.top(); pq.pop();
            cost += a + b;
            pq.push(a + b);
        }
        return cost;
    }
};
```
