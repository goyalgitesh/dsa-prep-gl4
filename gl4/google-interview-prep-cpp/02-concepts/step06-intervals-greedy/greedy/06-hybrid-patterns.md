# Hybrid Patterns: Greedy Combined with Other Techniques

## Overview

Pure greedy is rare at the L4 level. Most problems combine greedy with heaps, sorting strategies, DP boundaries, or sweep line techniques. This section covers these hybrid patterns.

---

## Pattern 1: Greedy + Heap

### When to Use
When you need to repeatedly select the "best" option from a changing set of candidates.

### Template

```cpp
// Generic pattern: process items in some order, use heap to select best available
int greedyWithHeap(vector<Item>& items, Constraint constraint) {
    sort(items.begin(), items.end(), byProcessingOrder);
    
    priority_queue<ValueType> available;  // or min-heap with greater<>
    int result = 0;
    int ptr = 0;
    
    for (each step in process) {
        // Add newly available items
        while (ptr < items.size() && items[ptr].meetsCondition(step)) {
            available.push(items[ptr].value);
            ptr++;
        }
        
        // Remove expired items
        while (!available.empty() && available.top().isExpired(step)) {
            available.pop();
        }
        
        // Greedy selection
        if (!available.empty()) {
            result += available.top();
            available.pop();
        }
    }
    return result;
}
```

### Example: Minimum Cost to Hire K Workers (LC 857)

**Problem:** Each worker has quality[i] and wage[i] (minimum wage). Hire exactly k workers. Every worker in the group must be paid in proportion to their quality. Minimize total cost.

**Insight:** If we pay based on worker X's wage/quality ratio, all workers with lower ratio are satisfied. Sort by ratio, maintain top-k qualities with a max-heap (to remove most expensive).

```cpp
class Solution {
public:
    double mincostToHireWorkers(vector<int>& quality, vector<int>& wage, int k) {
        int n = quality.size();
        vector<pair<double, int>> workers(n);
        for (int i = 0; i < n; i++) {
            workers[i] = {(double)wage[i] / quality[i], quality[i]};
        }
        
        sort(workers.begin(), workers.end());  // sort by ratio
        
        priority_queue<int> pq;  // max-heap of qualities
        int qualitySum = 0;
        double minCost = DBL_MAX;
        
        for (auto& [ratio, q] : workers) {
            pq.push(q);
            qualitySum += q;
            
            if (pq.size() > k) {
                qualitySum -= pq.top();
                pq.pop();
            }
            
            if (pq.size() == k) {
                minCost = min(minCost, ratio * qualitySum);
            }
        }
        
        return minCost;
    }
};
```

**Why hybrid:** Sorting by ratio is greedy (determines the "controlling" worker). The heap optimizes which k workers to include (minimum total quality at each ratio).

### Example: Reduce Array Size to The Half (LC 1338)

```cpp
class Solution {
public:
    int minSetSize(vector<int>& arr) {
        unordered_map<int, int> freq;
        for (int x : arr) freq[x]++;
        
        priority_queue<int> pq;
        for (auto& [_, f] : freq) pq.push(f);
        
        int removed = 0, count = 0;
        int half = arr.size() / 2;
        
        while (removed < half) {
            removed += pq.top();
            pq.pop();
            count++;
        }
        return count;
    }
};
```

---

## Pattern 2: Greedy + Sorting (Custom Comparators)

### When to Use
When the greedy choice depends on a non-trivial ordering of items.

### Key Insight: Adjacent Swap Argument

To determine optimal sort order for items A and B, compare placing A before B vs B before A. If A-before-B is always at least as good, sort A first.

### Example: Largest Number (LC 179)

```cpp
class Solution {
public:
    string largestNumber(vector<int>& nums) {
        vector<string> strs;
        for (int n : nums) strs.push_back(to_string(n));
        
        // Custom comparator: which concatenation is larger?
        sort(strs.begin(), strs.end(), [](const string& a, const string& b) {
            return a + b > b + a;
        });
        
        if (strs[0] == "0") return "0";
        
        string result;
        for (auto& s : strs) result += s;
        return result;
    }
};
```

**Proof:** The comparator defines a total order. If a+b > b+a and b+c > c+b, then a+c > c+a (transitivity holds for this comparison).

### Example: Minimum Number of Swaps to Make String Balanced (LC 1963)

```cpp
class Solution {
public:
    int minSwaps(string s) {
        int unmatched = 0;  // count of unmatched '['
        
        for (char c : s) {
            if (c == '[') {
                unmatched++;
            } else {
                if (unmatched > 0) unmatched--;
            }
        }
        
        // Each swap fixes 2 unmatched brackets
        return (unmatched + 1) / 2;
    }
};
```

### Example: Optimal Partition of String (LC 2405)

```cpp
class Solution {
public:
    int partitionString(string s) {
        int partitions = 1;
        int seen = 0;  // bitmask of characters in current partition
        
        for (char c : s) {
            int bit = 1 << (c - 'a');
            if (seen & bit) {
                partitions++;
                seen = 0;
            }
            seen |= bit;
        }
        return partitions;
    }
};
```

---

## Pattern 3: Greedy + DP Boundary

### When to Use
When part of the problem is greedy but you need DP for some subproblem, OR when you need to recognize the boundary between "greedy works here" vs "need DP here."

### Key Distinction

| Scenario | Use Greedy | Use DP |
|----------|-----------|--------|
| Choices don't interact | Yes | Overkill |
| Optimal substructure + greedy choice | Yes | Possible but slower |
| Overlapping subproblems, no greedy choice | No | Yes |
| Need all solutions / count | No | Yes |

### Example: Best Time to Buy and Sell Stock II (LC 122) - Greedy

```cpp
class Solution {
public:
    int maxProfit(vector<int>& prices) {
        int profit = 0;
        for (int i = 1; i < prices.size(); i++) {
            if (prices[i] > prices[i-1]) {
                profit += prices[i] - prices[i-1];  // greedy: take every profit
            }
        }
        return profit;
    }
};
```

### Example: Best Time to Buy and Sell Stock with Cooldown (LC 309) - Must use DP

```cpp
class Solution {
public:
    int maxProfit(vector<int>& prices) {
        int n = prices.size();
        if (n < 2) return 0;
        
        // States: hold, sold (cooldown next), rest
        int hold = -prices[0], sold = 0, rest = 0;
        
        for (int i = 1; i < n; i++) {
            int prevHold = hold, prevSold = sold, prevRest = rest;
            hold = max(prevHold, prevRest - prices[i]);
            sold = prevHold + prices[i];
            rest = max(prevRest, prevSold);
        }
        
        return max(sold, rest);
    }
};
```

**Why greedy fails with cooldown:** The greedy "take every positive difference" doesn't account for the constraint that selling triggers a cooldown. A profitable trade today might prevent a more profitable trade tomorrow.

### Example: Jump Game (Greedy) vs Jump Game III (BFS/DFS)

Jump Game (LC 55) is greedy because movement is always forward and we just need reachability. Jump Game III (LC 1306) requires BFS/DFS because movement can go both directions.

---

## Pattern 4: Sweep Line Technique

### When to Use
- Events happen at specific points (start/end of intervals)
- Need to track "active" count or state at each point
- Computing maximum overlap, minimum resources, etc.

### Template

```cpp
// Generic sweep line
int sweepLine(vector<Event>& events) {
    vector<pair<int, int>> timeline;  // {time, type}
    
    for (auto& e : events) {
        timeline.push_back({e.start, +1});  // or +value
        timeline.push_back({e.end, -1});    // or -value
    }
    
    sort(timeline.begin(), timeline.end());
    // Tie-breaking matters! End before start? Start before end? Depends on problem.
    
    int current = 0, result = 0;
    for (auto& [time, delta] : timeline) {
        current += delta;
        result = max(result, current);  // or other aggregation
    }
    return result;
}
```

### Example: My Calendar II (LC 731) - Double booking check

```cpp
class MyCalendarTwo {
    map<int, int> timeline;
public:
    bool book(int start, int end) {
        timeline[start]++;
        timeline[end]--;
        
        int active = 0;
        for (auto& [time, delta] : timeline) {
            active += delta;
            if (active >= 3) {
                // Triple booking: undo
                timeline[start]--;
                timeline[end]++;
                return false;
            }
        }
        return true;
    }
};
```

### Example: The Skyline Problem (LC 218)

```cpp
class Solution {
public:
    vector<vector<int>> getSkyline(vector<vector<int>>& buildings) {
        vector<pair<int, int>> events;
        for (auto& b : buildings) {
            events.push_back({b[0], -b[2]});  // start: negative height
            events.push_back({b[1], b[2]});   // end: positive height
        }
        
        sort(events.begin(), events.end());
        
        multiset<int> heights = {0};  // active heights
        vector<vector<int>> result;
        int prevMax = 0;
        
        for (auto& [x, h] : events) {
            if (h < 0) {
                heights.insert(-h);  // building starts
            } else {
                heights.erase(heights.find(h));  // building ends
            }
            
            int currMax = *heights.rbegin();
            if (currMax != prevMax) {
                result.push_back({x, currMax});
                prevMax = currMax;
            }
        }
        
        return result;
    }
};
```

**Complexity:** O(n log n) time, O(n) space  
**Why sweep line:** We only care about height changes at building edges. Between edges, the skyline is constant.

### Example: Rectangle Area II (LC 850) - Sweep Line + Segment Tree

This is the most advanced sweep line variant. Use coordinate compression + sweep line for area union.

```cpp
class Solution {
public:
    int rectangleArea(vector<vector<int>>& rectangles) {
        const int MOD = 1e9 + 7;
        
        // Collect all y-coordinates for compression
        vector<int> ys;
        vector<tuple<int, int, int, int>> events;  // x, y1, y2, type(+1/-1)
        
        for (auto& r : rectangles) {
            ys.push_back(r[1]);
            ys.push_back(r[3]);
            events.push_back({r[0], r[1], r[3], 1});   // left edge
            events.push_back({r[2], r[1], r[3], -1});  // right edge
        }
        
        sort(ys.begin(), ys.end());
        ys.erase(unique(ys.begin(), ys.end()), ys.end());
        sort(events.begin(), events.end());
        
        int n = ys.size();
        vector<int> count(n, 0);  // how many rectangles cover each y-segment
        
        long long area = 0;
        int prevX = get<0>(events[0]);
        
        for (auto& [x, y1, y2, type] : events) {
            // Add area between prevX and x
            long long coveredY = 0;
            for (int i = 0; i + 1 < n; i++) {
                if (count[i] > 0) {
                    coveredY += ys[i+1] - ys[i];
                }
            }
            area = (area + coveredY * (x - prevX)) % MOD;
            prevX = x;
            
            // Update counts
            int i1 = lower_bound(ys.begin(), ys.end(), y1) - ys.begin();
            int i2 = lower_bound(ys.begin(), ys.end(), y2) - ys.begin();
            for (int i = i1; i < i2; i++) {
                count[i] += type;
            }
        }
        
        return area;
    }
};
```

---

## Pattern 5: Greedy + Binary Search

### When to Use
When the greedy answer has a monotonic property and you need to find the optimal threshold.

### Example: Koko Eating Bananas (LC 875)

```cpp
class Solution {
public:
    int minEatingSpeed(vector<int>& piles, int h) {
        int lo = 1, hi = *max_element(piles.begin(), piles.end());
        
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            long long hours = 0;
            for (int p : piles) {
                hours += (p + mid - 1) / mid;  // ceil division
            }
            if (hours <= h) {
                hi = mid;  // can eat slower
            } else {
                lo = mid + 1;  // need to eat faster
            }
        }
        return lo;
    }
};
```

### Example: Split Array Largest Sum (LC 410)

```cpp
class Solution {
public:
    int splitArray(vector<int>& nums, int k) {
        int lo = *max_element(nums.begin(), nums.end());
        int hi = accumulate(nums.begin(), nums.end(), 0);
        
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            // Greedy check: can we split into <= k subarrays each with sum <= mid?
            int subarrays = 1, currentSum = 0;
            for (int num : nums) {
                if (currentSum + num > mid) {
                    subarrays++;
                    currentSum = num;
                } else {
                    currentSum += num;
                }
            }
            if (subarrays <= k) {
                hi = mid;
            } else {
                lo = mid + 1;
            }
        }
        return lo;
    }
};
```

**Why hybrid:** Binary search determines "what if the answer is X?" and greedy verifies feasibility in O(n).

---

## Decision Matrix: Which Hybrid Pattern?

| Clue in Problem | Pattern |
|----------------|---------|
| "Select best available repeatedly" | Greedy + Heap |
| "Optimal ordering of items" | Greedy + Custom Sort |
| "Can you achieve X?" with monotonic answer | Greedy + Binary Search |
| "Maximum overlap / minimum resources" | Sweep Line |
| "Constraint removes future options" | Might need DP (not pure greedy) |
| "Both forward and backward constraints" | Two-pass Greedy |
| "Process in order, track best so far" | Greedy + Monotonic Stack/Queue |

---

## Interview Tips for Hybrid Problems

1. **Start by identifying the greedy component.** What's the locally optimal choice?
2. **Identify what makes pure greedy insufficient.** Do you need to track multiple candidates? Binary search a threshold? Handle events?
3. **Choose the auxiliary data structure:**
   - Need repeated max/min? -> Heap
   - Need "current max among active"? -> Multiset or Sweep Line
   - Need feasibility check with monotonic property? -> Binary Search
4. **Verify with exchange argument.** Even in hybrid problems, the greedy component should be provably correct.
