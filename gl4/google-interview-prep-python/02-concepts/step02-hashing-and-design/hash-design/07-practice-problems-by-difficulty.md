# Practice Problems by Difficulty

## Tier 1: Foundation (Warm-up, 10-15 min each)

These problems test basic hash map usage. You should solve them quickly and cleanly.

| # | Problem | Key Pattern | Target Time |
|---|---------|-------------|-------------|
| 1 | Two Sum (LC 1) | Complement lookup in hash map | 5 min |
| 2 | Contains Duplicate (LC 217) | Hash set for existence check | 5 min |
| 3 | Valid Anagram (LC 242) | Frequency counting | 5 min |
| 4 | Ransom Note (LC 383) | Frequency counting with decrement | 5 min |
| 5 | Isomorphic Strings (LC 205) | Bidirectional character mapping | 10 min |
| 6 | Word Pattern (LC 290) | Bidirectional word mapping | 10 min |
| 7 | Design HashSet (LC 705) | Implement basic hash set | 10 min |
| 8 | Design HashMap (LC 706) | Implement basic hash map | 10 min |
| 9 | Subdomain Visit Count (LC 811) | Counting with string parsing | 10 min |
| 10 | Jewels and Stones (LC 771) | Set membership check | 5 min |

**Completion criteria:** Solve all 10 with bug-free code, correct complexity analysis, and clean style.

---

## Tier 2: Intermediate (Standard interview level, 15-25 min each)

These are typical Google phone screen / first round problems.

| # | Problem | Key Pattern | Target Time |
|---|---------|-------------|-------------|
| 11 | Group Anagrams (LC 49) | Grouping by computed key | 15 min |
| 12 | Longest Consecutive Sequence (LC 128) | Set + sequence start detection | 15 min |
| 13 | Top K Frequent Elements (LC 347) | Frequency counting + bucket sort | 15 min |
| 14 | Valid Sudoku (LC 36) | Multiple hash sets for constraints | 15 min |
| 15 | Find All Duplicates (LC 442) | Index-as-hash, negation trick | 15 min |
| 16 | LRU Cache (LC 146) | HashMap + doubly linked list | 20 min |
| 17 | Insert Delete GetRandom O(1) (LC 380) | Array + HashMap, swap-with-last | 20 min |
| 18 | Design Hit Counter (LC 362) | Circular buffer or queue | 15 min |
| 19 | Time Based Key-Value Store (LC 981) | HashMap + binary search | 20 min |
| 20 | My Calendar I (LC 729) | Ordered map, neighbor checking | 15 min |

**Completion criteria:** Solve 8/10 within target time. Clearly articulate complexity and tradeoffs.

---

## Tier 3: Advanced (On-site level, 25-35 min each)

These are typical Google on-site problems. Require combining multiple techniques.

| # | Problem | Key Pattern | Target Time |
|---|---------|-------------|-------------|
| 21 | LFU Cache (LC 460) | Frequency buckets + minFreq tracking | 30 min |
| 22 | First Missing Positive (LC 41) | Index-as-hash, cyclic sort | 25 min |
| 23 | Design Twitter (LC 355) | Multi-source merge (K-way heap) | 30 min |
| 24 | Range Module (LC 715) | Ordered map, interval merge/split | 30 min |
| 25 | My Calendar II (LC 731) | Sweep line or double-booking tracking | 25 min |
| 26 | Design Leaderboard (LC 1244) | HashMap + ordered container | 25 min |
| 27 | Insert Delete GetRandom O(1) Duplicates (LC 381) | Array + HashMap of index sets | 30 min |
| 28 | Snapshot Array (LC 1146) | HashMap of version histories + binary search | 25 min |
| 29 | Design a Text Editor (LC 2296) | Gap buffer / two stacks | 25 min |
| 30 | All O'one Data Structure (LC 432) | Doubly linked list of frequency buckets + HashMap | 35 min |

**Completion criteria:** Solve 7/10 within target time. Handle follow-up questions about optimization and scaling.

---

## Study Plan

### Week 1: Foundations
- Days 1-2: Tier 1 problems (aim for all 10)
- Days 3-4: Tier 2 problems 11-15
- Day 5: Review and re-solve any that were difficult

### Week 2: Design Structures
- Days 1-2: Tier 2 problems 16-20
- Days 3-4: Tier 3 problems 21-24
- Day 5: Review design patterns, practice explaining approaches

### Week 3: Advanced + Mock
- Days 1-2: Tier 3 problems 25-30
- Days 3-4: Timed mock sessions (pick 2 random problems, 45 min each)
- Day 5: Review weak areas, focus on communication

---

## Problem Groupings by Pattern

### Counting / Frequency
- LC 1, 217, 242, 383, 347, 811, 771
- Key: `dict` / `collections.Counter` for counting

### Grouping / Mapping
- LC 49, 205, 290, 249
- Key: Compute a canonical key, group items sharing the same key

### Index-as-Hash (O(1) Space)
- LC 41, 442, 448
- Key: Value i belongs at index i-1; use negation or swapping to mark

### Design with HashMap + Linked List
- LC 146, 460, 432, 380
- Key: HashMap gives O(1) lookup; list gives O(1) insert/delete/reorder

### Interval / Ordered Map
- LC 729, 731, 715, 1146
- Key: `SortedDict` (sortedcontainers) with `bisect_left`/`bisect_right` for neighbor queries

### Streaming / Time-Series
- LC 362, 981, 346 (Moving Average)
- Key: Circular buffer, sliding window, binary search on timestamps

---

## How to Self-Assess

### Green (Ready for Interview)
- Solve Tier 2 problems in target time consistently
- Can explain tradeoffs without prompting
- Handle edge cases naturally
- Code is clean and compiles on first attempt

### Yellow (Almost Ready)
- Solve Tier 2 but sometimes over target time
- Occasionally miss edge cases
- Need prompting to discuss alternatives
- Action: More timed practice, focus on speed

### Red (More Practice Needed)
- Struggle with Tier 2 problems
- Cannot identify the right data structure quickly
- Code has bugs that require significant debugging
- Action: Review fundamentals, solve more Tier 1, study patterns
