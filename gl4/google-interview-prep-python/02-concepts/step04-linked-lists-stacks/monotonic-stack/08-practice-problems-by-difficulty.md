# Monotonic Stack - Complete Problem List by Difficulty

## Tier 1: Foundation (Must-Do First)

| # | Problem | LC # | Pattern | Difficulty |
|---|---------|------|---------|------------|
| 1 | Next Greater Element I | 496 | NGE with hashmap | Easy |
| 2 | Final Prices With Discount | 1475 | NSE | Easy |
| 3 | Daily Temperatures | 739 | NGE (distance) | Medium |
| 4 | Online Stock Span | 901 | PGE (span accumulation) | Medium |
| 5 | Next Greater Element II | 503 | NGE + circular | Medium |
| 6 | Validate Stack Sequences | 946 | Stack simulation | Medium |
| 7 | Asteroid Collision | 735 | Stack simulation | Medium |

## Tier 2: Core Patterns (Build Mastery)

| # | Problem | LC # | Pattern | Difficulty |
|---|---------|------|---------|------------|
| 8 | Remove K Digits | 402 | Greedy increasing stack | Medium |
| 9 | Remove Duplicate Letters | 316 | Greedy + constraints | Medium |
| 10 | Most Competitive Subsequence | 1673 | Greedy increasing | Medium |
| 11 | 132 Pattern | 456 | Decreasing stack R→L | Medium |
| 12 | Sum of Subarray Minimums | 907 | Contribution technique | Medium |
| 13 | Largest Rectangle in Histogram | 84 | PSE+NSE boundaries | Hard |
| 14 | Trapping Rain Water | 42 | Decreasing stack layers | Hard |
| 15 | Car Fleet | 853 | Time-based merging | Medium |

## Tier 3: Advanced Applications

| # | Problem | LC # | Pattern | Difficulty |
|---|---------|------|---------|------------|
| 16 | Maximal Rectangle | 85 | Histogram + 2D | Hard |
| 17 | Sum of Subarray Ranges | 2104 | Double contribution | Medium |
| 18 | Maximum Width Ramp | 962 | Decreasing stack + reverse scan | Medium |
| 19 | Shortest Unsorted Subarray | 581 | Both stacks | Medium |
| 20 | Sliding Window Maximum | 239 | Monotonic deque | Hard |
| 21 | Car Fleet II | 1776 | Stack + collision time | Hard |
| 22 | Steps to Make Array Non-decreasing | 2289 | Stack + cascading time | Medium |
| 23 | Number of Visible People | 1944 | Decreasing stack R→L counting | Hard |
| 24 | Maximum Subarray Min-Product | 1856 | Stack + prefix sum | Medium |
| 25 | Minimum Cost Tree From Leaf Values | 1130 | Greedy decreasing | Medium |

## Tier 4: Expert & Competition

| # | Problem | LC # | Pattern | Difficulty |
|---|---------|------|---------|------------|
| 26 | Sum of Total Strength of Wizards | 2281 | Prefix of prefix sums | Hard |
| 27 | Create Maximum Number | 321 | Stack + merge | Hard |
| 28 | Maximum Number of Books | 2355 | Stack + DP | Hard |
| 29 | Beautiful Towers II | 2866 | Stack + aggregation | Medium |
| 30 | Odd Even Jumps | 975 | Sort + stack | Hard |
| 31 | Longest Well-Performing Interval | 1124 | Prefix sum + ramp | Medium |
| 32 | Max Score Good Subarray | 1793 | Stack + constraint | Hard |
| 33 | Count Submatrices With All Ones | 1504 | Histogram counting | Medium |
| 34 | Constrained Subsequence Sum | 1425 | DP + monotonic deque | Hard |
| 35 | Jump Game VI | 1696 | DP + monotonic deque | Medium |

## Tier 5: Harder Variants & Combinations

| # | Problem | LC # | Pattern | Difficulty |
|---|---------|------|---------|------------|
| 36 | Longest Absolute Diff <= Limit | 1438 | Two deques (min+max) | Medium |
| 37 | Minimum Number of Removals Mountain | 1671 | LIS both directions | Hard |
| 38 | Max Rectangle Count | 2334 | Stack + math | Medium |
| 39 | Number of People That Can Be Seen | 2282 | Visibility with stack | Hard |
| 40 | Minimum Operations to Make Subsequence | 1713 | LIS via stack | Hard |

---

## Study Plan

### Week 1: Foundation (Problems 1-7)
- Day 1-2: Understand all 4 base patterns (NGE, NSE, PGE, PSE)
- Day 3-4: Code each pattern from scratch
- Day 5-7: Solve Tier 1 problems

### Week 2: Core Patterns (Problems 8-15)
- Day 1-2: Greedy stack problems (402, 316, 1673)
- Day 3-4: Contribution technique (907) + 132 pattern
- Day 5-7: Histogram (84) + Trapping Water (42) + Car Fleet

### Week 3: Advanced (Problems 16-25)
- Day 1-2: 2D extensions (85, 1504)
- Day 3-4: Width ramp (962) + Deque problems (239)
- Day 5-7: Complex state problems (1776, 2289, 1944)

### Week 4: Expert (Problems 26-40)
- Day 1-3: Strength of Wizards (2281) + Create Max Number (321)
- Day 4-5: DP hybrids (2355, 1425, 1696)
- Day 6-7: Review and mock interviews

---

## Quick Revision Before Interview

### 5 Templates to Know Cold:
1. **NGE/NSE/PGE/PSE** — Basic 4 patterns
2. **Histogram** — Width = i - st.top() - 1 (or i if empty)
3. **Contribution** — left[i] * right[i] * arr[i] with duplicate handling
4. **Greedy removal** — Pop larger/smaller within budget
5. **Width Ramp** — Build decreasing stack, scan from right

### 3 Key Insights:
1. Each element pushed/popped once → O(n)
2. Popped element: incoming = right answer, below = left answer
3. Duplicates: strict on one side, non-strict on the other
