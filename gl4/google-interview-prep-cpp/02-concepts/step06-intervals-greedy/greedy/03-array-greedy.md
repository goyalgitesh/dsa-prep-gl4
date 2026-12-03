# Array Greedy Problems

## Overview

Array greedy problems involve making locally optimal decisions while traversing an array. Common patterns include:
- Tracking reachable range (jump games)
- Circular traversal (gas station)
- Multi-pass with different constraints (candy)
- Running min/max tracking (Kadane's, increasing triplet)

---

## Problem 1: Jump Game (LC 55)

**Problem:** Given an array where each element represents max jump length at that position, determine if you can reach the last index starting from index 0.

**Greedy Insight:** Track the farthest reachable index. If at any point our current position exceeds the farthest reachable, we're stuck.

```cpp
class Solution {
public:
    bool canJump(vector<int>& nums) {
        int maxReach = 0;
        
        for (int i = 0; i < nums.size(); i++) {
            if (i > maxReach) return false;  // can't reach this position
            maxReach = max(maxReach, i + nums[i]);
            if (maxReach >= nums.size() - 1) return true;
        }
        return true;
    }
};
```

**Complexity:** O(n) time, O(1) space  
**Why greedy works:** At each position, we extend our reachable range as far as possible. If we can reach position i, we can also reach any position between 0 and i.

---

## Problem 2: Jump Game II (LC 45)

**Problem:** Find the minimum number of jumps to reach the last index. Guaranteed reachable.

**Greedy Insight:** BFS-like approach. Each "level" represents positions reachable with the same number of jumps. Greedily extend the farthest reach at each level.

```cpp
class Solution {
public:
    int jump(vector<int>& nums) {
        int n = nums.size();
        if (n <= 1) return 0;
        
        int jumps = 0;
        int currentEnd = 0;   // end of current jump range
        int farthest = 0;     // farthest reachable from current range
        
        for (int i = 0; i < n - 1; i++) {
            farthest = max(farthest, i + nums[i]);
            
            if (i == currentEnd) {
                // Must jump now
                jumps++;
                currentEnd = farthest;
                if (currentEnd >= n - 1) break;
            }
        }
        return jumps;
    }
};
```

**Complexity:** O(n) time, O(1) space  
**Why greedy works:** At each jump boundary, we choose to jump to the farthest reachable point. This minimizes jumps because reaching farther with each jump can only help (or be neutral).

---

## Problem 3: Gas Station (LC 134)

**Problem:** There are n gas stations in a circle. gas[i] is fuel available, cost[i] is fuel needed to travel to next station. Find starting index to complete the circuit, or -1 if impossible.

**Greedy Insight:** 
1. If total gas >= total cost, a solution exists.
2. Start where the running deficit is worst (equivalently, reset start whenever tank goes negative).

```cpp
class Solution {
public:
    int canCompleteCircuit(vector<int>& gas, vector<int>& cost) {
        int totalSurplus = 0;
        int currentSurplus = 0;
        int start = 0;
        
        for (int i = 0; i < gas.size(); i++) {
            int diff = gas[i] - cost[i];
            totalSurplus += diff;
            currentSurplus += diff;
            
            if (currentSurplus < 0) {
                // Can't start from 'start' or any station between start and i
                start = i + 1;
                currentSurplus = 0;
            }
        }
        
        return totalSurplus >= 0 ? start : -1;
    }
};
```

**Complexity:** O(n) time, O(1) space  
**Why greedy works:** If starting from station A causes the tank to go negative at station B, then no station between A and B can be the answer either (they all accumulate less fuel than A did when reaching those points). So we safely skip to B+1.

---

## Problem 4: Candy (LC 135)

**Problem:** Children stand in a line with ratings. Each child gets at least 1 candy. Children with higher rating than neighbor must get more candy than that neighbor. Minimize total candies.

**Greedy Insight:** Two passes. Left-to-right handles left neighbors, right-to-left handles right neighbors. Take max at each position.

```cpp
class Solution {
public:
    int candy(vector<int>& ratings) {
        int n = ratings.size();
        vector<int> candies(n, 1);
        
        // Left to right: if rating increases, give more than left neighbor
        for (int i = 1; i < n; i++) {
            if (ratings[i] > ratings[i-1]) {
                candies[i] = candies[i-1] + 1;
            }
        }
        
        // Right to left: if rating increases (going right to left), 
        // give more than right neighbor
        for (int i = n - 2; i >= 0; i--) {
            if (ratings[i] > ratings[i+1]) {
                candies[i] = max(candies[i], candies[i+1] + 1);
            }
        }
        
        return accumulate(candies.begin(), candies.end(), 0);
    }
};
```

**Complexity:** O(n) time, O(n) space  
**Why greedy works:** Each pass greedily satisfies one directional constraint with minimum candies. Taking the max of both passes satisfies both constraints simultaneously with minimum total.

---

## Problem 5: Maximum Subarray - Kadane's Algorithm (LC 53)

**Problem:** Find the contiguous subarray with the largest sum.

**Greedy Insight:** At each position, decide: extend the current subarray or start fresh. If the current sum is negative, starting fresh is always better.

```cpp
class Solution {
public:
    int maxSubArray(vector<int>& nums) {
        int maxSum = nums[0];
        int currentSum = nums[0];
        
        for (int i = 1; i < nums.size(); i++) {
            // Greedy choice: extend or start new
            currentSum = max(nums[i], currentSum + nums[i]);
            maxSum = max(maxSum, currentSum);
        }
        return maxSum;
    }
};
```

**Complexity:** O(n) time, O(1) space  
**Why greedy works:** A negative prefix sum can never help a future subarray. Discarding it is always locally and globally optimal.

---

## Problem 6: Increasing Triplet Subsequence (LC 334)

**Problem:** Return true if there exists i < j < k such that nums[i] < nums[j] < nums[k].

**Greedy Insight:** Track the smallest and second smallest values seen so far. If we find a value greater than the second smallest, we have our triplet.

```cpp
class Solution {
public:
    bool increasingTriplet(vector<int>& nums) {
        int first = INT_MAX, second = INT_MAX;
        
        for (int num : nums) {
            if (num <= first) {
                first = num;       // smallest so far
            } else if (num <= second) {
                second = num;      // second smallest (with something smaller before it)
            } else {
                return true;       // found third element > second > first
            }
        }
        return false;
    }
};
```

**Complexity:** O(n) time, O(1) space  
**Why greedy works:** By greedily keeping first and second as small as possible, we maximize the chance of finding a third element that's larger. Even if first is updated past second's original "first", a valid first still exists before second.

---

## Problem 7: Queue Reconstruction by Height (LC 406)

**Problem:** People described as [h, k] where h = height, k = number of people in front who are taller or equal. Reconstruct the queue.

**Greedy Insight:** Sort by height descending (ties broken by k ascending). Insert each person at index k in the result. Taller people are placed first, so inserting at position k guarantees exactly k taller-or-equal people in front.

```cpp
class Solution {
public:
    vector<vector<int>> reconstructQueue(vector<vector<int>>& people) {
        // Sort: tallest first; same height -> smaller k first
        sort(people.begin(), people.end(), [](const auto& a, const auto& b) {
            return a[0] > b[0] || (a[0] == b[0] && a[1] < b[1]);
        });
        
        vector<vector<int>> result;
        for (auto& person : people) {
            result.insert(result.begin() + person[1], person);
        }
        return result;
    }
};
```

**Complexity:** O(n^2) time (due to insertions), O(n) space  
**Why greedy works:** When we insert a shorter person, they don't affect the k-values of taller people already placed. And inserting at position k guarantees exactly k people in front are >= their height.

---

## Problem 8: Minimize Maximum Pair Sum (LC 1877)

**Problem:** Pair up all elements (array has even length). Minimize the maximum pair sum.

**Greedy Insight:** Sort the array. Pair the smallest with the largest, second smallest with second largest, etc. This balances the sums.

```cpp
class Solution {
public:
    int minPairSum(vector<int>& nums) {
        sort(nums.begin(), nums.end());
        int maxSum = 0;
        int n = nums.size();
        
        for (int i = 0; i < n / 2; i++) {
            maxSum = max(maxSum, nums[i] + nums[n - 1 - i]);
        }
        return maxSum;
    }
};
```

**Complexity:** O(n log n) time, O(1) extra space  
**Why greedy works (exchange argument):** Suppose we pair a (small) with b (medium) and c (large) with d. If a < b < c, then max(a+c, b+d) vs max(a+d, b+c). Pairing smallest with largest minimizes the maximum because the large value is "absorbed" by the small value.

---

## Summary Table

| Problem | Strategy | Key Insight | Time |
|---------|----------|-------------|------|
| Jump Game | Forward scan, max reach | Track farthest reachable | O(n) |
| Jump Game II | BFS levels | Jump at boundary, extend farthest | O(n) |
| Gas Station | Single pass, reset | Negative prefix -> skip ahead | O(n) |
| Candy | Two-pass | Left pass + right pass, take max | O(n) |
| Maximum Subarray | Kadane's | Discard negative prefix | O(n) |
| Increasing Triplet | Track two minimums | Greedily keep smallest pair | O(n) |
| Queue by Height | Sort desc, insert at k | Tall first, short don't affect tall | O(n^2) |
| Min Max Pair Sum | Sort, pair extremes | Balance by pairing small+large | O(n log n) |

## Common Pitfalls

1. **Jump Game:** Don't forget to check if current index is reachable before extending.
2. **Gas Station:** The key insight that skipping to i+1 is safe (not just i+1 but everything between start and i).
3. **Candy:** Must take `max` in the second pass, not just assign.
4. **Kadane's:** Handle all-negative arrays correctly (the max is the least negative element).
5. **Queue Reconstruction:** Process tallest first. If you process shortest first, future insertions disrupt the order.
