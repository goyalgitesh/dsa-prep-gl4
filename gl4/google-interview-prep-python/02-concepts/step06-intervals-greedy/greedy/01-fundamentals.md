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

```python
# Given intervals, find maximum number of non-overlapping intervals
def intervalScheduling(intervals: list[list[int]]) -> int:
    # Key insight: sort by END time
    intervals.sort(key=lambda a: a[1])

    count = 0
    lastEnd = float('-inf')

    for interval in intervals:
        if interval[0] >= lastEnd:  # no overlap
            count += 1
            lastEnd = interval[1]
    return count
```

**Why sort by end time?** Choosing the interval that ends earliest leaves the most room for future intervals. This is the greedy choice.

## Template: Fractional Selection (Maximize Value with Capacity)

```python
# Fractional knapsack: items can be divided
def fractionalKnapsack(items: list[tuple[int, int]], capacity: int) -> float:
    # items[i] = (value, weight)
    # Sort by value/weight ratio descending
    items.sort(key=lambda a: a[0] / a[1], reverse=True)

    totalValue = 0.0
    remaining = capacity

    for value, weight in items:
        if remaining >= weight:
            totalValue += value
            remaining -= weight
        else:
            totalValue += value * remaining / weight
            break  # knapsack is full
    return totalValue
```

## Template: Activity Selection (Select Maximum Compatible Activities)

```python
# Select maximum number of activities (no two overlap)
# Activities given as (start, finish) pairs
def activitySelection(activities: list[tuple[int, int]]) -> list[int]:
    n = len(activities)
    # Create index array and sort by finish time
    idx = sorted(range(n), key=lambda a: activities[a][1])

    selected = [idx[0]]
    lastFinish = activities[idx[0]][1]

    for i in range(1, n):
        cur = idx[i]
        if activities[cur][0] >= lastFinish:
            selected.append(cur)
            lastFinish = activities[cur][1]
    return selected
```

## Template: Sweep Line (Event-Based Processing)

```python
# Count maximum overlapping intervals at any point
def maxOverlap(intervals: list[list[int]]) -> int:
    events = []  # (time, type)
    for interval in intervals:
        events.append((interval[0], 1))   # start
        events.append((interval[1], -1))  # end

    events.sort()

    maxCount = current = 0
    for time, type_ in events:
        current += type_
        maxCount = max(maxCount, current)
    return maxCount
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
