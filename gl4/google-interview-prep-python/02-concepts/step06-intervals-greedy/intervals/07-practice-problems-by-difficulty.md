# Practice Problems by Difficulty

## Tier 1: Foundation (Must-Know, Standard Templates)

These problems directly test one core technique. Solve all of these first.

| # | Problem | LC | Technique | Key Insight |
|---|---------|-----|-----------|-------------|
| 1 | Merge Intervals | 56 | Sort + merge | Sort by start, extend or push |
| 2 | Insert Interval | 57 | Three-phase scan | Before/overlap/after |
| 3 | Non-overlapping Intervals | 435 | Greedy (sort by end) | Max non-overlap = total - answer |
| 4 | Meeting Rooms | 252 | Sort + check | Any overlap = false |
| 5 | Meeting Rooms II | 253 | Sweep line / heap | Max concurrent = min rooms |
| 6 | Minimum Arrows to Burst Balloons | 452 | Greedy (sort by end) | Equivalent to interval scheduling |
| 7 | Car Pooling | 1094 | Difference array | Range [0,1000], check capacity |

## Tier 2: Intermediate (Two-Pointer & Multi-List)

These combine interval techniques with two pointers or require handling multiple lists.

| # | Problem | LC | Technique | Key Insight |
|---|---------|-----|-----------|-------------|
| 8 | Interval List Intersections | 986 | Two pointers | max(starts), min(ends), advance smaller |
| 9 | Meeting Scheduler | 1229 | Two pointers | Intersection >= duration |
| 10 | Employee Free Time | 759 | Merge all + gaps | Flatten, merge, find gaps |
| 11 | My Calendar I | 729 | Ordered map (BST) | Binary search for conflicts |
| 12 | My Calendar II | 731 | Difference map | Sweep line in ordered map, check >= 3 |
| 13 | Corporate Flight Bookings | 1109 | Difference array | Range update + prefix sum |
| 14 | Remove Covered Intervals | 1288 | Sort + compare | Sort by start asc, end desc |
| 15 | Summary Ranges | 228 | Linear scan | Group consecutive numbers |

## Tier 3: Advanced (Greedy + Complex Logic)

These require creative application of interval techniques or combine multiple ideas.

| # | Problem | LC | Technique | Key Insight |
|---|---------|-----|-----------|-------------|
| 16 | Range Module | 715 | Ordered map | Disjoint interval maintenance with split/merge |
| 17 | Set Intersection Size At Least Two | 757 | Greedy (sort by end) | Track 2 largest, place rightmost |
| 18 | Minimum Time to Complete Tasks | 2589 | Greedy + boolean array | Sort by end, activate from right |
| 19 | The Latest Time to Catch a Bus | 2332 | Sort + simulate | Simulate boarding, walk backward |
| 20 | My Calendar III | 732 | Sweep line (map) | Max concurrent bookings at any point |
| 21 | Data Stream as Disjoint Intervals | 352 | Ordered set | Insert number, merge with neighbors |

## Tier 4: Expert (Competition Level)

These are hard problems that require combining interval techniques with other paradigms.

| # | Problem | LC | Technique | Key Insight |
|---|---------|-----|-----------|-------------|
| 22 | The Skyline Problem | 218 | Sweep line + max-heap | Events + active heights tracking |
| 23 | Amount of New Area Painted Each Day | 2158 | Ordered set / sweep | Track unpainted segments |
| 24 | Count Integers in Intervals | 2276 | Ordered map + merge | Maintain disjoint, count total length |
| 25 | Divide Intervals Into Minimum Groups | 2406 | Sweep line | Same as Meeting Rooms II |

---

## Recommended Study Order

### Week 1: Core Templates (4-5 hours)
1. Merge Intervals (LC 56) -- master the merge template
2. Insert Interval (LC 57) -- understand three-phase approach
3. Non-overlapping Intervals (LC 435) -- learn sort-by-end greedy
4. Meeting Rooms II (LC 253) -- learn sweep line AND heap approaches

### Week 2: Applications (4-5 hours)
5. Minimum Arrows (LC 452) -- reinforce sort-by-end
6. Interval List Intersections (LC 986) -- two-pointer on intervals
7. Employee Free Time (LC 759) -- merge + find gaps
8. Car Pooling (LC 1094) -- difference array

### Week 3: Dynamic & Advanced (4-5 hours)
9. My Calendar I (LC 729) -- ordered map for intervals
10. My Calendar II (LC 731) -- sweep line in map
11. Range Module (LC 715) -- full ordered map mastery
12. Meeting Scheduler (LC 1229) -- two-pointer variant

### Week 4: Hard Problems (3-4 hours)
13. Set Intersection Size At Least Two (LC 757)
14. Minimum Time to Complete Tasks (LC 2589)
15. The Latest Time to Catch a Bus (LC 2332)

---

## Pattern Recognition Practice

For each problem below, identify the technique BEFORE looking at the solution:

1. "Find the maximum number of events you can attend" -> ?
2. "Given intervals, return those not covered by any other" -> ?
3. "Find minimum platforms needed at a railway station" -> ?
4. "Given two people's free time, find first available slot" -> ?
5. "A video player buffers segments; find total buffered time" -> ?

<details>
<summary>Answers</summary>

1. Sort by end, greedy (or priority queue for variant)
2. Sort by start (then end desc), track max end
3. Sweep line (same as Meeting Rooms II)
4. Two pointers on sorted intervals
5. Merge intervals, sum lengths

</details>

---

## Problem Variants to Watch For

### Variant: "Minimum removals" vs "Maximum kept"
- LC 435: min removals = total - max non-overlapping (sort by end)
- These are the SAME problem stated differently

### Variant: "Minimum groups" vs "Maximum overlap"
- LC 2406 (Divide Into Min Groups) = LC 253 (Meeting Rooms II)
- The minimum number of groups = maximum overlap at any point

### Variant: Closed vs Half-open intervals
- LC 452 (Balloons): CLOSED intervals [xstart, xend]. Touching = overlap.
- LC 253 (Meetings): Half-open [start, end). Touching = no conflict.
- Always check problem statement for boundary behavior!

### Variant: 1D intervals vs 2D rectangles
- Most interval problems are 1D
- Skyline Problem uses intervals on x-axis with height dimension
- Rectangle overlap = interval overlap in BOTH x AND y dimensions
