# Practice Problems by Difficulty

## Tier 1: Warm-Up (Easy / Easy-Medium)

These problems have straightforward greedy strategies. Good for building intuition.

| # | Problem | LC # | Key Idea | Time |
|---|---------|------|----------|------|
| 1 | Assign Cookies | 455 | Sort both, greedy match smallest sufficient | O(n log n) |
| 2 | Lemonade Change | 860 | Greedy use largest bills first for change | O(n) |
| 3 | Best Time to Buy and Sell Stock II | 122 | Take every positive difference | O(n) |
| 4 | Maximum Subarray (Kadane's) | 53 | Discard negative prefix | O(n) |
| 5 | Meeting Rooms | 252 | Sort by start, check overlap | O(n log n) |
| 6 | Can Place Flowers | 605 | Greedy place if both neighbors empty | O(n) |
| 7 | Increasing Triplet Subsequence | 334 | Track two smallest values | O(n) |

---

## Tier 2: Core Interview (Medium)

These are the most likely problems at a Google L4 on-site. Master all of these.

| # | Problem | LC # | Key Idea | Time |
|---|---------|------|----------|------|
| 8 | Merge Intervals | 56 | Sort by start, extend end | O(n log n) |
| 9 | Insert Interval | 57 | Three-phase approach | O(n) |
| 10 | Non-overlapping Intervals | 435 | Sort by end = max keep | O(n log n) |
| 11 | Minimum Arrows to Burst Balloons | 452 | Sort by end, count groups | O(n log n) |
| 12 | Jump Game | 55 | Track max reachable | O(n) |
| 13 | Jump Game II | 45 | BFS levels with max reach | O(n) |
| 14 | Gas Station | 134 | Reset start when deficit | O(n) |
| 15 | Task Scheduler | 621 | Math formula with max freq | O(n) |
| 16 | Meeting Rooms II | 253 | Sweep line or min-heap | O(n log n) |
| 17 | Reorganize String | 767 | Max-heap, alternate chars | O(n) |
| 18 | Queue Reconstruction by Height | 406 | Sort desc by height, insert at k | O(n^2) |
| 19 | Minimum Number of Platforms | - | Sweep line: starts vs ends | O(n log n) |
| 20 | Partition Labels | 763 | Track last occurrence, extend partition | O(n) |
| 21 | Boats to Save People | 881 | Sort, two pointers (heaviest + lightest) | O(n log n) |
| 22 | Bag of Tokens | 948 | Sort, two pointers (buy cheap, sell expensive) | O(n log n) |
| 23 | Minimize Maximum Pair Sum | 1877 | Sort, pair extremes | O(n log n) |

---

## Tier 3: Advanced Interview (Medium-Hard)

These appear in harder Google interviews or as follow-ups. Require combining greedy with other techniques.

| # | Problem | LC # | Key Idea | Time |
|---|---------|------|----------|------|
| 24 | Candy | 135 | Two-pass: left then right | O(n) |
| 25 | Car Pooling | 1094 | Difference array or sweep line | O(n) |
| 26 | Maximum Number of Events | 1353 | Sort by start, min-heap on end | O(n log n) |
| 27 | Employee Free Time | 759 | Merge all intervals, find gaps | O(n log n) |
| 28 | IPO | 502 | Sort by capital, max-heap on profit | O(n log n) |
| 29 | Longest Happy String | 1405 | Max-heap, avoid 3-in-row | O(n) |
| 30 | Video Stitching | 1024 | Sort by start, jump game variant | O(n log n) |
| 31 | Minimum Refueling Stops | 871 | Retroactive greedy with max-heap | O(n log n) |
| 32 | Maximum Performance of Team | 1383 | Sort by efficiency, top-k speeds | O(n log n) |

---

## Tier 4: Expert (Hard)

These are for senior-level prep or if you want to be over-prepared.

| # | Problem | LC # | Key Idea | Time |
|---|---------|------|----------|------|
| 33 | Set Intersection Size At Least Two | 757 | Sort by end, track rightmost points | O(n log n) |
| 34 | Minimum Time to Complete All Tasks | 2589 | Sort by end, fill from right | O(n*T) |
| 35 | The Skyline Problem | 218 | Sweep line + SortedList (multiset) | O(n log n) |

---

## Study Plan

### Week 1: Foundations (Problems 1-7)

**Goal:** Build greedy intuition. Every problem should take < 15 min.

**Focus:** Identify WHY greedy works for each problem. Practice stating the exchange argument in 1-2 sentences.

### Week 2: Core Intervals (Problems 8-14)

**Goal:** Master all interval patterns. These are the most common interview topics.

**Focus:** Differentiate between "sort by start" vs "sort by end." Know when to use sweep line vs merge.

### Week 3: Scheduling + Heaps (Problems 15-23)

**Goal:** Comfortable combining greedy with priority queues.

**Focus:** Recognize when you need a heap (repeated selection from changing candidate set).

### Week 4: Advanced (Problems 24-35)

**Goal:** Handle hard variants and hybrid techniques.

**Focus:** Two-pass greedy, retroactive decisions, fixing one dimension.

---

## Problem Clusters (Related Problems to Solve Together)

### Cluster A: Interval Scheduling
- LC 435 (Non-overlapping Intervals)
- LC 452 (Burst Balloons)
- LC 253 (Meeting Rooms II)
- LC 1353 (Max Events)

### Cluster B: Jump/Reachability
- LC 55 (Jump Game)
- LC 45 (Jump Game II)
- LC 1024 (Video Stitching)
- LC 871 (Refueling Stops)

### Cluster C: Frequency/Arrangement
- LC 621 (Task Scheduler)
- LC 767 (Reorganize String)
- LC 1405 (Longest Happy String)
- LC 763 (Partition Labels)

### Cluster D: Two-Dimensional Greedy
- LC 135 (Candy)
- LC 406 (Queue Reconstruction)
- LC 1383 (Maximum Performance)
- LC 857 (Min Cost to Hire Workers)

### Cluster E: Resource Allocation
- LC 134 (Gas Station)
- LC 502 (IPO)
- LC 871 (Refueling Stops)
- LC 1094 (Car Pooling)

---

## Self-Assessment Rubric

For each problem, rate yourself:

| Level | Description |
|-------|-------------|
| 5 | Can solve in < 10 min, explain proof, handle all edge cases |
| 4 | Can solve in < 20 min with correct approach from start |
| 3 | Get the right approach but need hints or have bugs |
| 2 | Need significant hints to find the approach |
| 1 | Cannot solve without looking at solution |

**Target for Google L4:** Level 4+ on Tier 1-2, Level 3+ on Tier 3.
