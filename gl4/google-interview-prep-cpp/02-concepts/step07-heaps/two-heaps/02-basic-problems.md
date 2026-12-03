# Two Heaps - Basic Problems

## Problem 1: Find Median from Data Stream (LC 295)

**Problem**: Design a data structure that supports addNum and findMedian.

```cpp
class MedianFinder {
    priority_queue<int> lo;
    priority_queue<int, vector<int>, greater<int>> hi;
public:
    void addNum(int num) {
        lo.push(num);
        hi.push(lo.top()); lo.pop();
        if (hi.size() > lo.size()) { lo.push(hi.top()); hi.pop(); }
    }
    
    double findMedian() {
        return lo.size() > hi.size() ? lo.top() : (lo.top() + hi.top()) / 2.0;
    }
};
```

---

## Problem 2: Sliding Window Median (LC 480)

**Problem**: Return median of each window of size k.

**Pattern**: Two heaps + lazy deletion (use balance counter instead of actual removal).

```cpp
class Solution {
public:
    vector<double> medianSlidingWindow(vector<int>& nums, int k) {
        multiset<int> lo, hi;
        vector<double> result;
        
        for (int i = 0; i < nums.size(); i++) {
            // Add element
            lo.insert(nums[i]);
            hi.insert(*lo.rbegin());
            lo.erase(prev(lo.end()));
            if (hi.size() > lo.size()) {
                lo.insert(*hi.begin());
                hi.erase(hi.begin());
            }
            
            if (i >= k - 1) {
                if (k % 2) result.push_back(*lo.rbegin());
                else result.push_back(((double)*lo.rbegin() + *hi.begin()) / 2);
                
                // Remove outgoing element
                int out = nums[i - k + 1];
                if (lo.count(out)) lo.erase(lo.find(out));
                else hi.erase(hi.find(out));
                
                // Rebalance
                while (lo.size() > hi.size() + 1) {
                    hi.insert(*lo.rbegin()); lo.erase(prev(lo.end()));
                }
                while (hi.size() > lo.size()) {
                    lo.insert(*hi.begin()); hi.erase(hi.begin());
                }
            }
        }
        return result;
    }
};
```

---

## Problem 3: IPO (LC 502)

**Problem**: Maximize capital after k projects. Each project has profit and minimum capital requirement.

**Pattern**: Sort by capital, use min-heap to release available projects, max-heap to pick most profitable.

```cpp
class Solution {
public:
    int findMaximizedCapital(int k, int w, vector<int>& profits, vector<int>& capital) {
        int n = profits.size();
        vector<pair<int,int>> projects(n);
        for (int i = 0; i < n; i++) projects[i] = {capital[i], profits[i]};
        sort(projects.begin(), projects.end());
        
        priority_queue<int> available; // max-heap of profits
        int i = 0;
        while (k--) {
            while (i < n && projects[i].first <= w) {
                available.push(projects[i].second);
                i++;
            }
            if (available.empty()) break;
            w += available.top(); available.pop();
        }
        return w;
    }
};
```

---

## Problem 4: Kth Largest Element in a Stream (LC 703)

**Problem**: Design class that finds kth largest after each add.

**Pattern**: Min-heap of size k. Top is always kth largest.

```cpp
class KthLargest {
    priority_queue<int, vector<int>, greater<int>> pq;
    int k;
public:
    KthLargest(int k, vector<int>& nums) : k(k) {
        for (int n : nums) add(n);
    }
    int add(int val) {
        pq.push(val);
        if (pq.size() > k) pq.pop();
        return pq.top();
    }
};
```

---

## Problem 5: Last Stone Weight (LC 1046)

**Problem**: Smash two heaviest stones. If equal, both destroyed. Otherwise, difference remains. Return last stone.

**Pattern**: Max-heap, repeatedly extract two largest.

```cpp
class Solution {
public:
    int lastStoneWeight(vector<int>& stones) {
        priority_queue<int> pq(stones.begin(), stones.end());
        while (pq.size() > 1) {
            int a = pq.top(); pq.pop();
            int b = pq.top(); pq.pop();
            if (a != b) pq.push(a - b);
        }
        return pq.empty() ? 0 : pq.top();
    }
};
```

---

## Problem 6: Find Right Interval (LC 436)

**Problem**: For each interval, find the closest interval whose start >= this interval's end.

**Pattern**: Sort by start, use binary search (or heap) for efficient lookup.

```cpp
class Solution {
public:
    vector<int> findRightInterval(vector<vector<int>>& intervals) {
        int n = intervals.size();
        vector<pair<int,int>> starts(n);
        for (int i = 0; i < n; i++) starts[i] = {intervals[i][0], i};
        sort(starts.begin(), starts.end());
        
        vector<int> result(n, -1);
        for (int i = 0; i < n; i++) {
            int target = intervals[i][1];
            auto it = lower_bound(starts.begin(), starts.end(), make_pair(target, INT_MIN));
            if (it != starts.end()) result[i] = it->second;
        }
        return result;
    }
};
```
