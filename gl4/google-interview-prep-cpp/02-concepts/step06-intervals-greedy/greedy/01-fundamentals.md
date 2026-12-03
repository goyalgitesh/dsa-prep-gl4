# Greedy Algorithms: Fundamentals

## Core Concept

A greedy algorithm makes the **locally optimal choice** at each step, hoping to find the **global optimum**. Unlike dynamic programming, greedy never reconsiders previous choices.

## Two Properties That Must Hold

### 1. Greedy Choice Property

A globally optimal solution can be arrived at by making locally optimal (greedy) choices. In other words, we can always make the choice that looks best right now without worrying about future consequences.

### 2. Optimal Substructure

An optimal solution to the problem contains optimal solutions to its subproblems. After making a greedy choice, the remaining subproblem has the same structure as the original.

## Proving Greedy Works

### Exchange Argument

The most common proof technique:
1. Assume an optimal solution OPT that differs from our greedy solution GREEDY.
2. Find the first point where they differ.
3. Show that "exchanging" OPT's choice for GREEDY's choice produces a solution that is at least as good.
4. By induction, GREEDY is optimal.

**Example:** For interval scheduling (maximize non-overlapping intervals), if OPT picks interval X instead of the one that ends earliest (Y), we can swap X for Y. Since Y ends no later than X, it cannot conflict with any interval that X doesn't conflict with. So the swap is safe.

### Stay-Ahead Argument

1. Show that after each step, greedy is "at least as good" as any other solution by some measure.
2. Since greedy stays ahead at every step, the final result is optimal.

**Example:** For interval scheduling, after selecting k intervals, greedy's k-th interval ends no later than any other valid selection's k-th interval.

### Structural/Cut-and-Paste

1. Assume optimal solution doesn't include greedy's choice.
2. "Cut" part of OPT and "paste" greedy's choice, showing the result is still valid and no worse.

## Common Greedy Strategies

### Sort First

Most greedy problems require sorting the input by some criterion:
- **By end time** - interval scheduling, non-overlapping intervals
- **By start time** - merge intervals, meeting rooms
- **By deadline** - scheduling with deadlines
- **By ratio** - fractional knapsack (value/weight)
- **By size** - minimize something

### Earliest Deadline First

When tasks have deadlines, process the one with the earliest deadline first. Used in scheduling to minimize lateness.

### Smallest/Largest First

- Smallest first: minimize maximum, pair sum problems
- Largest first: maximize selections, IPO-style problems

### Two-Pass Greedy

Process left-to-right, then right-to-left (e.g., Candy problem). Each pass enforces one constraint.

## Template: Interval Scheduling (Maximize Non-Overlapping)

```cpp
// Given intervals, find maximum number of non-overlapping intervals
int intervalScheduling(vector<vector<int>>& intervals) {
    // Key insight: sort by END time
    sort(intervals.begin(), intervals.end(), [](const auto& a, const auto& b) {
        return a[1] < b[1];
    });
    
    int count = 0;
    int lastEnd = INT_MIN;
    
    for (auto& interval : intervals) {
        if (interval[0] >= lastEnd) {  // no overlap
            count++;
            lastEnd = interval[1];
        }
    }
    return count;
}
```

**Why sort by end time?** Choosing the interval that ends earliest leaves the most room for future intervals. This is the greedy choice.

## Template: Fractional Selection (Maximize Value with Capacity)

```cpp
// Fractional knapsack: items can be divided
double fractionalKnapsack(vector<pair<int,int>>& items, int capacity) {
    // items[i] = {value, weight}
    // Sort by value/weight ratio descending
    sort(items.begin(), items.end(), [](const auto& a, const auto& b) {
        return (double)a.first / a.second > (double)b.first / b.second;
    });
    
    double totalValue = 0.0;
    int remaining = capacity;
    
    for (auto& [value, weight] : items) {
        if (remaining >= weight) {
            totalValue += value;
            remaining -= weight;
        } else {
            totalValue += (double)value * remaining / weight;
            break;  // knapsack is full
        }
    }
    return totalValue;
}
```

## Template: Activity Selection (Select Maximum Compatible Activities)

```cpp
// Select maximum number of activities (no two overlap)
// Activities given as {start, finish} pairs
vector<int> activitySelection(vector<pair<int,int>>& activities) {
    int n = activities.size();
    // Create index array and sort by finish time
    vector<int> idx(n);
    iota(idx.begin(), idx.end(), 0);
    sort(idx.begin(), idx.end(), [&](int a, int b) {
        return activities[a].second < activities[b].second;
    });
    
    vector<int> selected;
    selected.push_back(idx[0]);
    int lastFinish = activities[idx[0]].second;
    
    for (int i = 1; i < n; i++) {
        int cur = idx[i];
        if (activities[cur].first >= lastFinish) {
            selected.push_back(cur);
            lastFinish = activities[cur].second;
        }
    }
    return selected;
}
```

## Template: Sweep Line (Event-Based Processing)

```cpp
// Count maximum overlapping intervals at any point
int maxOverlap(vector<vector<int>>& intervals) {
    vector<pair<int,int>> events;  // {time, type}
    for (auto& interval : intervals) {
        events.push_back({interval[0], 1});   // start
        events.push_back({interval[1], -1});  // end
    }
    
    sort(events.begin(), events.end());
    
    int maxCount = 0, current = 0;
    for (auto& [time, type] : events) {
        current += type;
        maxCount = max(maxCount, current);
    }
    return maxCount;
}
```

## When Greedy Fails

Greedy does NOT work when:
1. **0/1 Knapsack** - items cannot be divided; need DP.
2. **Longest path in general graph** - local choices don't guarantee global optimum.
3. **Coin change with arbitrary denominations** - e.g., coins {1, 3, 4}, amount 6. Greedy gives 4+1+1=3 coins, but optimal is 3+3=2 coins.
4. **Edit distance** - overlapping subproblems require DP.

## Key Insight for Interviews

> Before coding greedy, ask yourself: "If I make this locally optimal choice, can it ever prevent me from reaching the global optimum?" If the answer is "no" for every step, greedy works.

## Time Complexity Patterns

| Approach | Time | Space |
|----------|------|-------|
| Sort + single scan | O(n log n) | O(1) extra |
| Sweep line | O(n log n) | O(n) |
| Greedy with heap | O(n log n) | O(n) |
| Linear scan (Kadane's) | O(n) | O(1) |
| Two-pass | O(n) | O(n) |
