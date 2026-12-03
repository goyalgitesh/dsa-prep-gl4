# Visual Walkthroughs

Step-by-step greedy choices for 5 key problems, showing exactly how the algorithm makes decisions at each step.

---

## Walkthrough 1: Non-overlapping Intervals (LC 435)

**Input:** intervals = [[1,3], [2,4], [3,6], [5,7], [6,8]]  
**Goal:** Minimum removals for non-overlapping set.

### Step 1: Sort by end time

```
Sorted: [1,3] [2,4] [3,6] [5,7] [6,8]
         |----|
           |---|
             |-----|
                |---|
                  |----|
```

### Step 2: Greedy selection

```
Timeline:  1   2   3   4   5   6   7   8
           |===|              <- [1,3] KEEP (first interval)
             |===|            <- [2,4] start=2 < lastEnd=3, REMOVE
               |=======|     <- [3,6] start=3 >= lastEnd=3, KEEP, lastEnd=6
                  |=====|    <- [5,7] start=5 < lastEnd=6, REMOVE
                    |====|   <- [6,8] start=6 >= lastEnd=6, KEEP, lastEnd=8
```

### Step 3: Result

- Kept: [1,3], [3,6], [6,8] -> 3 intervals
- Removed: [2,4], [5,7] -> 2 intervals
- **Answer: 2**

### Why this works

By always keeping the interval that ends earliest among conflicting ones, we leave maximum space for future intervals. Removing [2,4] instead of [1,3] is correct because [1,3] ends earlier, giving more room.

---

## Walkthrough 2: Jump Game II (LC 45)

**Input:** nums = [2, 3, 1, 1, 4]  
**Goal:** Minimum jumps to reach index 4.

### Step 1: Initial state

```
Index:    0   1   2   3   4
Value:    2   3   1   1   4
          ^
          start
          
Jump 0: currentEnd=0, farthest=0
```

### Step 2: Process index 0

```
Index:    0   1   2   3   4
Value:    2   3   1   1   4
          ^
i=0: farthest = max(0, 0+2) = 2
i==currentEnd(0): MUST JUMP
  jumps = 1
  currentEnd = 2
  
Reachable with 1 jump: [.......]
                        0   1   2
```

### Step 3: Process index 1

```
Index:    0   1   2   3   4
Value:    2   3   1   1   4
              ^
i=1: farthest = max(2, 1+3) = 4
i != currentEnd(2): continue
```

### Step 4: Process index 2

```
Index:    0   1   2   3   4
Value:    2   3   1   1   4
                  ^
i=2: farthest = max(4, 2+1) = 4
i==currentEnd(2): MUST JUMP
  jumps = 2
  currentEnd = 4
  currentEnd >= n-1: BREAK
```

### Step 5: Result

```
Jump 1: index 0 -> anywhere in [1,2]     (best: index 1, reaches farthest)
Jump 2: index 1 -> anywhere in [2,4]     (reaches end!)

Path: 0 -> 1 -> 4
Answer: 2 jumps
```

### Key Insight

We don't need to decide WHERE to jump, only WHEN we must jump (at currentEnd boundary). The farthest reachable from the current "level" determines the next boundary.

---

## Walkthrough 3: Gas Station (LC 134)

**Input:** gas = [1, 2, 3, 4, 5], cost = [3, 4, 5, 1, 2]  
**Goal:** Find starting station to complete circuit.

### Step 1: Compute surplus at each station

```
Station:    0    1    2    3    4
Gas:        1    2    3    4    5
Cost:       3    4    5    1    2
Surplus:   -2   -2   -2   +3   +3

Total surplus = -2-2-2+3+3 = 0 >= 0, so solution exists!
```

### Step 2: Find start using running sum

```
Station 0: currentSurplus = 0 + (-2) = -2 < 0
           -> Reset! start = 1, currentSurplus = 0

Station 1: currentSurplus = 0 + (-2) = -2 < 0
           -> Reset! start = 2, currentSurplus = 0

Station 2: currentSurplus = 0 + (-2) = -2 < 0
           -> Reset! start = 3, currentSurplus = 0

Station 3: currentSurplus = 0 + 3 = 3 >= 0
           -> Continue, start stays at 3

Station 4: currentSurplus = 3 + 3 = 6 >= 0
           -> Continue, start stays at 3
```

### Step 3: Verify (start = 3)

```
Station 3: tank = 0 + 4 - 1 = 3     (gas=4, cost to station 4 = 1)
Station 4: tank = 3 + 5 - 2 = 6     (gas=5, cost to station 0 = 2)
Station 0: tank = 6 + 1 - 3 = 4     (gas=1, cost to station 1 = 3)
Station 1: tank = 4 + 2 - 4 = 2     (gas=2, cost to station 2 = 4)
Station 2: tank = 2 + 3 - 5 = 0     (gas=3, cost to station 3 = 5)

Never went negative! Answer: 3
```

### Why the reset works

If starting at A causes deficit at station B, then starting at any station between A and B also causes deficit. Why? Because the path from A to any intermediate station C has non-negative tank (otherwise we'd have reset earlier). So C starts with LESS fuel (0 vs positive from A-to-C path), and still needs to reach B. Impossible.

---

## Walkthrough 4: Task Scheduler (LC 621)

**Input:** tasks = ['A','A','A','B','B','B'], n = 2  
**Goal:** Minimum intervals to complete all tasks.

### Step 1: Count frequencies

```
A: 3, B: 3
maxFreq = 3, maxCount = 2 (both A and B have freq 3)
```

### Step 2: Build the frame

```
Formula: (maxFreq - 1) * (n + 1) + maxCount
       = (3 - 1) * (2 + 1) + 2
       = 2 * 3 + 2
       = 8

Visualization of the frame:
Slot:   1   2   3 | 4   5   6 | 7   8
        A   B   _ | A   B   _ | A   B
        
Block 1: [A, B, idle]  (size n+1 = 3)
Block 2: [A, B, idle]  (size n+1 = 3)
Block 3: [A, B]        (only maxCount items, no need for full block)
```

### Step 3: Check against total tasks

```
Total tasks = 6
Frame size = 8
Answer = max(8, 6) = 8
```

### Alternative scenario: tasks = ['A','A','A','B','B','B','C','C','D','D'], n = 2

```
A: 3, B: 3, C: 2, D: 2
maxFreq = 3, maxCount = 2

Frame = (3-1) * (2+1) + 2 = 8
Total tasks = 10

Slot:   1   2   3 | 4   5   6 | 7   8   9   10
        A   B   C | A   B   C | A   B   D    D

Answer = max(8, 10) = 10 (no idle needed, enough tasks to fill gaps)
```

### Key Insight

The formula captures the "worst case" structure. If there are enough diverse tasks, idle time disappears and the answer is just the total number of tasks.

---

## Walkthrough 5: Minimum Refueling Stops (LC 871)

**Input:** target = 100, startFuel = 10, stations = [[10,60],[20,30],[30,30],[60,40]]  
**Goal:** Minimum number of stops to reach target.

### Step 1: Initial state

```
Position: 0, Fuel: 10, Stops: 0
Max-heap (available refuels): empty

Distance to target: 100
```

### Step 2: Process station at position 10

```
Fuel used: 10 - 0 = 10, Remaining fuel: 10 - 10 = 0
Add station [10, 60] to heap: {60}

Need to reach next station (pos 20) or beyond.
Fuel = 0 < 0? No, exactly 0. 
Wait - we're AT position 10 with 0 fuel.

Actually let's re-trace:
Position 10: fuel = 10 - 10 = 0 (consumed 10 fuel to get here)
Heap: {60}  (passed station with 60 fuel)
```

### Step 3: Process station at position 20

```
Fuel needed to reach pos 20 from pos 10: 10
Current fuel: 0
fuel -= (20-10) = -10 < 0!

Refuel from heap: take 60 (best available)
  fuel = -10 + 60 = 50, stops = 1
  Heap: {}

Now at position 20 with fuel 50.
Add station [20, 30] to heap: {30}
```

### Step 4: Process station at position 30

```
fuel -= (30-20) = 50 - 10 = 40
At position 30 with fuel 40.
Add station [30, 30] to heap: {30, 30}
```

### Step 5: Process station at position 60

```
fuel -= (60-30) = 40 - 30 = 10
At position 60 with fuel 10.
Add station [60, 40] to heap: {40, 30, 30}
```

### Step 6: Reach target (position 100)

```
fuel -= (100-60) = 10 - 40 = -30 < 0!

Refuel from heap: take 40 (best available)
  fuel = -30 + 40 = 10, stops = 2
  Heap: {30, 30}

fuel >= 0? Yes!
```

### Final Answer

```
Stops: 2

We stopped at station [10, 60] and (retroactively) at station [60, 40].
Actual path:
  Start with 10 fuel
  Stop at pos 10, get 60 fuel. Now have 60 fuel at pos 10.
  Drive to pos 60 (use 50 fuel). Now have 10 fuel at pos 60.
  Stop at pos 60, get 40 fuel. Now have 50 fuel at pos 60.
  Drive to pos 100 (use 40 fuel). Now have 10 fuel. Done!
```

### Key Insight

The algorithm doesn't decide WHERE to stop in real-time. It passes stations, collects their fuel values into a heap, and only "stops" (pops from heap) when it runs out. This retroactive approach naturally minimizes stops because we only stop when absolutely necessary, and we always take the best fuel available.

---

## Visual Summary: Decision Points

```
Problem Type          Sort By       Greedy Choice         Why
-----------          -------       -------------         ---
Interval Schedule    End time      Earliest end          Leaves most room
Merge Intervals      Start time    Extend if overlap     Groups naturally
Jump Game II         Order (L->R)  Max reach per level   BFS optimal
Gas Station          Order (circ)  Reset on deficit      Skip impossible starts
Task Scheduler       Frequency     Most frequent first   Minimizes idle
Refueling Stops      Position      Largest fuel (retro)  Min stops by max fuel
```
