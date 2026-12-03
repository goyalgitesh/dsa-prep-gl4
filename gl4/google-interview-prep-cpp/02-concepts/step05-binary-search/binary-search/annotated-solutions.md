# Binary Search: Annotated Solutions with Inline Visualization

Six key binary search problems with heavily commented code and step-by-step dry runs.

---

## 1. Search in Rotated Sorted Array (LC 33)

### Visual Example

```
Original sorted:  [0, 1, 2, 4, 5, 6, 7]
Rotated at idx 4: [4, 5, 6, 7, 0, 1, 2]
                    ^-sorted-^  ^-sorted-^
                    
Target = 0

Key Insight: At any mid point, ONE half is always sorted.
If target is in the sorted half's range, go there. Otherwise, go to the other half.
```

### Heavily Commented C++

```cpp
class Solution {
public:
    int search(vector<int>& nums, int target) {
        // lo and hi define our current search window
        int lo = 0, hi = nums.size() - 1;

        while (lo <= hi) {
            // Standard midpoint calculation (avoids overflow)
            int mid = lo + (hi - lo) / 2;

            // Found the target — return immediately
            if (nums[mid] == target) return mid;

            // DECISION: Which half is sorted?
            // We compare nums[lo] with nums[mid] to determine this.
            
            if (nums[lo] <= nums[mid]) {
                // --- LEFT HALF [lo..mid] IS SORTED ---
                // This means nums[lo] <= nums[lo+1] <= ... <= nums[mid]
                // 
                // Now check: is target within this sorted range?
                if (nums[lo] <= target && target < nums[mid]) {
                    // Target is in the sorted left half
                    // Narrow search to [lo..mid-1]
                    hi = mid - 1;
                } else {
                    // Target is NOT in the sorted left half
                    // It must be in the right half [mid+1..hi]
                    lo = mid + 1;
                }
            } else {
                // --- RIGHT HALF [mid..hi] IS SORTED ---
                // This means nums[mid] <= nums[mid+1] <= ... <= nums[hi]
                //
                // Now check: is target within this sorted range?
                if (nums[mid] < target && target <= nums[hi]) {
                    // Target is in the sorted right half
                    // Narrow search to [mid+1..hi]
                    lo = mid + 1;
                } else {
                    // Target is NOT in the sorted right half
                    // It must be in the left half [lo..mid-1]
                    hi = mid - 1;
                }
            }
        }

        // Exhausted search space — target not found
        return -1;
    }
};
```

### Dry Run

```
Input: nums = [4, 5, 6, 7, 0, 1, 2], target = 0
                0  1  2  3  4  5  6   (indices)

Iteration 1: lo=0, hi=6, mid=3
  nums[mid] = 7, target = 0, not equal
  Check: nums[lo]=4 <= nums[mid]=7? YES -> Left half [4,5,6,7] is sorted
  Is target in sorted left? nums[lo]=4 <= 0 < nums[mid]=7? NO (4 <= 0 is false)
  -> Target is in the unsorted right half
  -> lo = mid + 1 = 4

Iteration 2: lo=4, hi=6, mid=5
  nums[mid] = 1, target = 0, not equal
  Check: nums[lo]=0 <= nums[mid]=1? YES -> Left half [0,1] is sorted
  Is target in sorted left? nums[lo]=0 <= 0 < nums[mid]=1? YES (0<=0 and 0<1)
  -> Target is in the sorted left half
  -> hi = mid - 1 = 4

Iteration 3: lo=4, hi=4, mid=4
  nums[mid] = 0, target = 0, EQUAL!
  -> Return 4

Answer: index 4
```

---

## 2. Find Peak Element (LC 162)

### Visual Example

```
nums = [1, 2, 3, 1]
         ^     ^
         /   \        <- visualizing the "mountain"
        /     \
       /       \
      1   2   3   1

Key Insight ("Uphill Guarantee"):
- If nums[mid] < nums[mid+1], there MUST be a peak to the right.
  Why? Either it keeps going up (but nums[n] = -inf), so it must drop eventually.
- If nums[mid] > nums[mid+1], there MUST be a peak at mid or to the left.
  Why? We're on a downslope, so mid itself could be peak, or something left is higher.

We always chase the uphill direction — guaranteed to find a peak.
```

### Heavily Commented C++

```cpp
class Solution {
public:
    int findPeakElement(vector<int>& nums) {
        // lo and hi define search boundaries
        // Note: hi = size-2 because we compare mid with mid+1
        // Actually we use hi = size-1 and handle carefully
        int lo = 0, hi = nums.size() - 1;

        // We use lo < hi (not lo <= hi) because when lo == hi, that's our answer
        // This is the "shrink to a single point" pattern
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;

            // CORE DECISION: compare mid with its right neighbor
            if (nums[mid] < nums[mid + 1]) {
                // --- UPHILL TO THE RIGHT ---
                // nums[mid] < nums[mid+1] means we're on an ascending slope
                // A peak MUST exist somewhere in [mid+1, hi]
                // Why? Because:
                //   - If it keeps ascending, it will eventually hit the boundary
                //   - At boundary, nums[n] is treated as -infinity, so last element is peak
                //   - If it stops ascending at some point, that point is a peak
                // 
                // We can safely exclude mid (it can't be a peak since right neighbor is bigger)
                lo = mid + 1;
            } else {
                // --- DOWNHILL TO THE RIGHT (or equal, but problem says no equal neighbors) ---
                // nums[mid] > nums[mid+1] means mid COULD be a peak
                // A peak MUST exist somewhere in [lo, mid]
                // Why? Because:
                //   - mid itself might be a peak (left neighbor might be smaller too)
                //   - Or something to the left of mid is even higher
                //
                // We CANNOT exclude mid (it might be the answer)
                hi = mid;
            }
        }

        // When lo == hi, we've converged to exactly one element — that's our peak
        return lo;
    }
};
```

### Dry Run

```
Input: nums = [1, 2, 1, 3, 5, 6, 4]
               0  1  2  3  4  5  6   (indices)

Iteration 1: lo=0, hi=6, mid=3
  nums[mid]=3, nums[mid+1]=5
  3 < 5 -> UPHILL to the right! Peak must be in [4, 6]
  -> lo = 4

Iteration 2: lo=4, hi=6, mid=5
  nums[mid]=6, nums[mid+1]=4
  6 > 4 -> DOWNHILL to the right! Peak is at mid or left, in [4, 5]
  -> hi = 5

Iteration 3: lo=4, hi=5, mid=4
  nums[mid]=5, nums[mid+1]=6
  5 < 6 -> UPHILL to the right! Peak must be in [5, 5]
  -> lo = 5

Termination: lo=5, hi=5 -> converged!
  -> Return 5 (nums[5] = 6 is a peak: 5 < 6 > 4)

Answer: index 5
```

---

## 3. Koko Eating Bananas (LC 875)

### Visual Example

```
piles = [3, 6, 7, 11], h = 8 hours

Koko eats at speed k bananas/hour. Each pile takes ceil(pile/k) hours.
We want the MINIMUM k such that total hours <= h.

Search space for k: [1, max(piles)] = [1, 11]

  k=1:  3+6+7+11 = 27 hours (too slow)
  k=4:  1+2+2+3  = 8  hours (works!)
  k=3:  1+2+3+4  = 10 hours (too slow)
  k=11: 1+1+1+1  = 4  hours (works but not minimum)

Binary search on the answer k to find leftmost feasible value.
```

### Heavily Commented C++

```cpp
class Solution {
public:
    int minEatingSpeed(vector<int>& piles, int h) {
        // SEARCH SPACE: k ranges from 1 (slowest) to max(piles) (fastest needed)
        // At k = max(piles), every pile takes exactly 1 hour -> always feasible
        int lo = 1;
        int hi = *max_element(piles.begin(), piles.end());

        // Binary search for the LEFTMOST k that is feasible
        // Pattern: find first true in [false, false, ..., true, true, true]
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;

            // Check: can Koko finish all piles in h hours at speed mid?
            if (canFinish(piles, h, mid)) {
                // --- FEASIBLE ---
                // mid might be the answer, but maybe a smaller k also works
                // Keep mid in the search range
                hi = mid;
            } else {
                // --- NOT FEASIBLE ---
                // mid is too slow. We need a strictly larger k
                // Exclude mid from search range
                lo = mid + 1;
            }
        }

        // lo == hi == minimum feasible eating speed
        return lo;
    }

private:
    bool canFinish(vector<int>& piles, int h, int k) {
        // Calculate total hours needed at eating speed k
        long long totalHours = 0;

        for (int pile : piles) {
            // Hours for this pile = ceil(pile / k)
            // Using integer math: ceil(a/b) = (a + b - 1) / b
            totalHours += (pile + k - 1) / k;
            
            // Early termination: if already exceeded h, no point continuing
            if (totalHours > h) return false;
        }

        // Feasible if total hours needed <= hours available
        return totalHours <= h;
    }
};
```

### Dry Run

```
Input: piles = [3, 6, 7, 11], h = 8
Search space: lo=1, hi=11

Iteration 1: lo=1, hi=11, mid=6
  canFinish(k=6):
    pile=3:  ceil(3/6)  = 1 hour
    pile=6:  ceil(6/6)  = 1 hour
    pile=7:  ceil(7/6)  = 2 hours
    pile=11: ceil(11/6) = 2 hours
    total = 1+1+2+2 = 6 hours <= 8? YES -> feasible
  -> hi = 6

Iteration 2: lo=1, hi=6, mid=3
  canFinish(k=3):
    pile=3:  ceil(3/3)  = 1 hour
    pile=6:  ceil(6/3)  = 2 hours
    pile=7:  ceil(7/3)  = 3 hours
    pile=11: ceil(11/3) = 4 hours
    total = 1+2+3+4 = 10 hours <= 8? NO -> not feasible
  -> lo = 4

Iteration 3: lo=4, hi=6, mid=5
  canFinish(k=5):
    pile=3:  ceil(3/5)  = 1 hour
    pile=6:  ceil(6/5)  = 2 hours
    pile=7:  ceil(7/5)  = 2 hours
    pile=11: ceil(11/5) = 3 hours
    total = 1+2+2+3 = 8 hours <= 8? YES -> feasible
  -> hi = 5

Iteration 4: lo=4, hi=5, mid=4
  canFinish(k=4):
    pile=3:  ceil(3/4)  = 1 hour
    pile=6:  ceil(6/4)  = 2 hours
    pile=7:  ceil(7/4)  = 2 hours
    pile=11: ceil(11/4) = 3 hours
    total = 1+2+2+3 = 8 hours <= 8? YES -> feasible
  -> hi = 4

Termination: lo=4, hi=4 -> converged!

Answer: k = 4
```

---

## 4. Split Array Largest Sum (LC 410)

### Visual Example

```
nums = [7, 2, 5, 10, 8], k = 2

We must split the array into exactly k=2 contiguous subarrays.
Minimize the maximum subarray sum.

Possible splits:
  [7] | [2, 5, 10, 8]  -> max(7, 25) = 25
  [7, 2] | [5, 10, 8]  -> max(9, 23) = 23
  [7, 2, 5] | [10, 8]  -> max(14, 18) = 18  <-- optimal
  [7, 2, 5, 10] | [8]  -> max(24, 8) = 24

Search space for max_sum:
  lo = max(nums) = 10  (each element must fit in at least one subarray)
  hi = sum(nums) = 32  (everything in one subarray)

Binary search: what's the minimum "max subarray sum" such that we can split into <= k parts?
```

### Heavily Commented C++

```cpp
class Solution {
public:
    int splitArray(vector<int>& nums, int k) {
        // SEARCH SPACE:
        // lo = max element (can't have a subarray sum smaller than largest single element)
        // hi = total sum (one single subarray containing everything)
        int lo = *max_element(nums.begin(), nums.end());
        long long hi = accumulate(nums.begin(), nums.end(), 0LL);

        // Binary search for the LEFTMOST feasible "max subarray sum"
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;

            // Check: can we split nums into <= k subarrays where each sum <= mid?
            if (canSplit(nums, k, mid)) {
                // --- FEASIBLE ---
                // We can achieve max_sum = mid with k or fewer splits
                // Try to find a smaller valid max_sum
                hi = mid;
            } else {
                // --- NOT FEASIBLE ---
                // mid is too small — we need more than k subarrays
                // Increase the allowed max_sum
                lo = mid + 1;
            }
        }

        // lo == hi == minimum possible "largest sum among k subarrays"
        return lo;
    }

private:
    bool canSplit(vector<int>& nums, int k, int maxSum) {
        // GREEDY: pack as many elements as possible into each subarray
        // without exceeding maxSum. Count how many subarrays we need.
        
        int subarraysNeeded = 1;    // We start with one subarray
        int currentSum = 0;         // Running sum of current subarray

        for (int num : nums) {
            // Try to add this element to the current subarray
            if (currentSum + num <= maxSum) {
                // It fits! Add it to current subarray
                currentSum += num;
            } else {
                // Doesn't fit! Start a new subarray with this element
                subarraysNeeded++;
                currentSum = num;

                // Early termination: already need more subarrays than allowed
                if (subarraysNeeded > k) return false;
            }
        }

        // Feasible if we needed k or fewer subarrays
        return subarraysNeeded <= k;
    }
};
```

### Dry Run

```
Input: nums = [7, 2, 5, 10, 8], k = 2
Search space: lo=10, hi=32

Iteration 1: lo=10, hi=32, mid=21
  canSplit(maxSum=21):
    currentSum=0, subarrays=1
    +7:  currentSum=7  <= 21, keep going
    +2:  currentSum=9  <= 21, keep going
    +5:  currentSum=14 <= 21, keep going
    +10: currentSum=24 > 21!  -> new subarray, subarrays=2, currentSum=10
    +8:  currentSum=18 <= 21, keep going
    Result: 2 subarrays <= 2? YES -> feasible
  -> hi = 21

Iteration 2: lo=10, hi=21, mid=15
  canSplit(maxSum=15):
    currentSum=0, subarrays=1
    +7:  currentSum=7  <= 15, keep going
    +2:  currentSum=9  <= 15, keep going
    +5:  currentSum=14 <= 15, keep going
    +10: currentSum=24 > 15!  -> new subarray, subarrays=2, currentSum=10
    +8:  currentSum=18 > 15!  -> new subarray, subarrays=3, currentSum=8
    Result: 3 subarrays <= 2? NO -> not feasible
  -> lo = 16

Iteration 3: lo=16, hi=21, mid=18
  canSplit(maxSum=18):
    currentSum=0, subarrays=1
    +7:  currentSum=7  <= 18, keep going
    +2:  currentSum=9  <= 18, keep going
    +5:  currentSum=14 <= 18, keep going
    +10: currentSum=24 > 18!  -> new subarray, subarrays=2, currentSum=10
    +8:  currentSum=18 <= 18, keep going
    Result: 2 subarrays <= 2? YES -> feasible
  -> hi = 18

Iteration 4: lo=16, hi=18, mid=17
  canSplit(maxSum=17):
    currentSum=0, subarrays=1
    +7:  currentSum=7  <= 17, keep going
    +2:  currentSum=9  <= 17, keep going
    +5:  currentSum=14 <= 17, keep going
    +10: currentSum=24 > 17!  -> new subarray, subarrays=2, currentSum=10
    +8:  currentSum=18 > 17!  -> new subarray, subarrays=3, currentSum=8
    Result: 3 subarrays <= 2? NO -> not feasible
  -> lo = 18

Termination: lo=18, hi=18 -> converged!

Answer: 18 (split as [7,2,5] | [10,8] -> max(14, 18) = 18)
```

---

## 5. Median of Two Sorted Arrays (LC 4)

### Visual Example

```
nums1 = [1, 3, 8, 9, 15]   (m=5)
nums2 = [7, 11, 18, 19, 21, 25]  (n=6)

Combined sorted: [1, 3, 7, 8, 9, 11, 15, 18, 19, 21, 25]  (total=11)
Median = element at position 5 (0-indexed) = 11

KEY IDEA: We partition both arrays such that:
  - Left partition has exactly (m+n+1)/2 elements
  - All elements in left partition <= all elements in right partition

Partition visualization:
  nums1:  [1, 3, 8 | 9, 15]         <- cut after index 2 (take 3 from nums1)
  nums2:  [7, 11, 18 | 19, 21, 25]  <- cut after index 2 (take 3 from nums2)
           left1=8     right1=9
           left2=18    right2=19

  Left partition:  {1, 3, 8, 7, 11, 18}  (6 elements = (5+6+1)/2)
  Right partition: {9, 15, 19, 21, 25}    (5 elements)

  Valid partition requires:
    left1 <= right2  (8 <= 19? YES)
    left2 <= right1  (18 <= 9? NO!)  -> invalid, need to take more from nums1

Binary search on how many elements to take from the SHORTER array.
```

### Heavily Commented C++

```cpp
class Solution {
public:
    double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {
        // OPTIMIZATION: always binary search on the shorter array
        // This gives O(log(min(m,n))) time complexity
        if (nums1.size() > nums2.size()) {
            return findMedianSortedArrays(nums2, nums1);
        }

        int m = nums1.size();   // shorter array
        int n = nums2.size();   // longer array
        int half = (m + n + 1) / 2;  // number of elements in left partition

        // Binary search on how many elements to take from nums1
        // We can take 0 to m elements from nums1
        int lo = 0, hi = m;

        while (lo <= hi) {
            // cut1: number of elements taken from nums1 for the left partition
            int cut1 = lo + (hi - lo) / 2;
            // cut2: remaining elements needed from nums2 to fill the left partition
            int cut2 = half - cut1;

            // Find the boundary elements around each cut
            // left1 = largest element on left side of cut in nums1
            // right1 = smallest element on right side of cut in nums1
            // left2, right2 = same for nums2
            //
            // Use INT_MIN/INT_MAX for edge cases where cut is at boundary
            int left1  = (cut1 > 0) ? nums1[cut1 - 1] : INT_MIN;  // nothing on left of nums1
            int right1 = (cut1 < m) ? nums1[cut1]     : INT_MAX;  // nothing on right of nums1
            int left2  = (cut2 > 0) ? nums2[cut2 - 1] : INT_MIN;  // nothing on left of nums2
            int right2 = (cut2 < n) ? nums2[cut2]     : INT_MAX;  // nothing on right of nums2

            // VALID PARTITION CHECK:
            // All left elements must be <= all right elements
            // Since arrays are sorted internally, we only need cross-checks:
            //   left1 <= right2  AND  left2 <= right1
            
            if (left1 <= right2 && left2 <= right1) {
                // --- VALID PARTITION FOUND ---
                // The median depends on whether total length is odd or even
                if ((m + n) % 2 == 1) {
                    // Odd total: median is the max of left partition
                    return max(left1, left2);
                } else {
                    // Even total: median is average of max(left) and min(right)
                    return (max(left1, left2) + min(right1, right2)) / 2.0;
                }
            } else if (left1 > right2) {
                // --- nums1 contributes too many large elements to left ---
                // left1 is too big, crossed over into right2's territory
                // Take fewer elements from nums1
                hi = cut1 - 1;
            } else {
                // --- left2 > right1: nums2 contributes too many large elements ---
                // left2 is too big, crossed over into right1's territory
                // Take more elements from nums1 (so fewer from nums2)
                lo = cut1 + 1;
            }
        }

        // Should never reach here with valid input
        return -1;
    }
};
```

### Dry Run

```
Input: nums1 = [1, 3, 8, 9, 15], nums2 = [7, 11, 18, 19, 21, 25]
m=5, n=6, half=(5+6+1)/2=6
nums1 is shorter? Yes (5 <= 6), proceed.

Binary search: lo=0, hi=5 (how many from nums1 go to left partition)

Iteration 1: lo=0, hi=5, cut1=2, cut2=6-2=4
  Partition visualization:
    nums1: [1, 3 | 8, 9, 15]       left1=3,  right1=8
    nums2: [7, 11, 18, 19 | 21, 25] left2=19, right2=21
  
  Check: left1=3 <= right2=21? YES
         left2=19 <= right1=8? NO! (19 > 8)
  -> nums2 contributes too many large elements to left
  -> Take MORE from nums1: lo = cut1 + 1 = 3

Iteration 2: lo=3, hi=5, cut1=4, cut2=6-4=2
  Partition visualization:
    nums1: [1, 3, 8, 9 | 15]    left1=9,  right1=15
    nums2: [7, 11 | 18, 19, 21, 25]  left2=11, right2=18
  
  Check: left1=9 <= right2=18? YES
         left2=11 <= right1=15? YES
  -> VALID PARTITION FOUND!
  
  Total length = 11 (odd)
  Median = max(left1, left2) = max(9, 11) = 11

Answer: 11.0

Verification: merged = [1,3,7,8,9,11,15,18,19,21,25], middle element = 11
```

---

## 6. Capacity to Ship Packages (LC 1011)

### Visual Example

```
weights = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], days = 5

Ship has capacity C. Each day, we load packages in order until next package won't fit.
Find minimum capacity C to ship everything within 5 days.

Search space for C:
  lo = max(weights) = 10  (must fit the heaviest single package)
  hi = sum(weights) = 55  (ship everything in one day)

Greedy simulation for a given capacity:
  C=15: day1=[1,2,3,4,5]=15 | day2=[6,7]=13 | day3=[8]=8... 
        Actually: day1=1+2+3+4+5=15, day2=6+7=13, day3=8+...
```

### Heavily Commented C++

```cpp
class Solution {
public:
    int shipWithinDays(vector<int>& weights, int days) {
        // SEARCH SPACE:
        // lo = heaviest package (ship must fit at least the largest item)
        // hi = sum of all weights (ship everything in a single day)
        int lo = *max_element(weights.begin(), weights.end());
        int hi = accumulate(weights.begin(), weights.end(), 0);

        // Binary search for the LEFTMOST feasible capacity
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;

            // Check: can we ship all packages within `days` days using capacity=mid?
            if (canShip(weights, days, mid)) {
                // --- FEASIBLE ---
                // This capacity works, but maybe a smaller one does too
                hi = mid;
            } else {
                // --- NOT FEASIBLE ---
                // Need more days than allowed. Increase capacity.
                lo = mid + 1;
            }
        }

        // lo == hi == minimum ship capacity
        return lo;
    }

private:
    bool canShip(vector<int>& weights, int days, int capacity) {
        // GREEDY SIMULATION:
        // Load packages sequentially. When adding next package would exceed
        // capacity, start a new day.
        
        int daysNeeded = 1;      // Start on day 1
        int currentLoad = 0;     // Current day's total weight

        for (int w : weights) {
            // Try to fit this package on the current day
            if (currentLoad + w <= capacity) {
                // Fits! Load it onto the ship
                currentLoad += w;
            } else {
                // Doesn't fit! Must use a new day
                daysNeeded++;
                currentLoad = w;   // Start new day with this package

                // Early exit if we already need too many days
                if (daysNeeded > days) return false;
            }
        }

        // Feasible if total days needed <= allowed days
        return daysNeeded <= days;
    }
};
```

### Dry Run

```
Input: weights = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], days = 5
Search space: lo=10, hi=55

Iteration 1: lo=10, hi=55, mid=32
  canShip(capacity=32):
    day1: 1+2+3+4+5+6+7=28, +8=36>32 -> stop. day1=28
    day2: 8+9=17, +10=27<=32 -> day2=27
    daysNeeded = 2 <= 5? YES -> feasible
  -> hi = 32

Iteration 2: lo=10, hi=32, mid=21
  canShip(capacity=21):
    day1: 1+2+3+4+5+6=21, +7=28>21 -> stop. day1=21
    day2: 7+8=15, +9=24>21 -> stop. day2=15
    day3: 9+10=19 <= 21 -> day3=19
    daysNeeded = 3 <= 5? YES -> feasible
  -> hi = 21

Iteration 3: lo=10, hi=21, mid=15
  canShip(capacity=15):
    day1: 1+2+3+4+5=15, +6=21>15 -> stop. day1=15
    day2: 6+7=13, +8=21>15 -> stop. day2=13
    day3: 8+9=17>15 -> 8 only. day3=8 (wait, 8<=15, then +9=17>15). day3=8
    day4: 9+10=19>15 -> 9 only. day4=9
    day5: 10. day5=10
    daysNeeded = 5 <= 5? YES -> feasible
  -> hi = 15

Iteration 4: lo=10, hi=15, mid=12
  canShip(capacity=12):
    day1: 1+2+3+4=10, +5=15>12 -> stop. day1=10
    day2: 5+6=11, +7=18>12 -> stop. day2=11
    day3: 7+8=15>12 -> 7 only. day3=7 (wait, 7<=12, then +8=15>12). day3=7
    day4: 8+9=17>12 -> 8 only. day4=8 (8<=12, +9=17>12). day4=8
    day5: 9+10=19>12 -> 9 only. day5=9
    day6: 10. day6=10
    daysNeeded = 6 > 5? NOT feasible
  -> lo = 13

Iteration 5: lo=13, hi=15, mid=14
  canShip(capacity=14):
    day1: 1+2+3+4=10, +5=15>14 -> stop. day1=10
    day2: 5+6=11, +7=18>14 -> stop. day2=11
    day3: 7+8=15>14 -> 7 only. day3=7 (7<=14, +8=15>14). day3=7
    day4: 8+9=17>14 -> 8 only. day4=8 (8<=14, +9=17>14). day4=8
    day5: 9+10=19>14 -> 9 only. day5=9
    day6: 10. day6=10
    daysNeeded = 6 > 5? NOT feasible
  -> lo = 15

Termination: lo=15, hi=15 -> converged!

Answer: capacity = 15

Verification:
  day1: [1,2,3,4,5] = 15
  day2: [6,7]       = 13
  day3: [8]         = 8
  day4: [9]         = 9
  day5: [10]        = 10
  Total: 5 days, max load = 15
```

---

## Summary of Patterns

| Problem | Search Space | Feasibility Check | Pattern |
|---------|-------------|-------------------|---------|
| Rotated Array | Array indices | Which half is sorted | Invariant-based elimination |
| Peak Element | Array indices | Uphill direction | Guaranteed convergence |
| Koko Bananas | [1, max(piles)] | Total hours <= h | Binary search on answer |
| Split Array | [max, sum] | Greedy subarray count <= k | Binary search on answer |
| Median Two Arrays | [0, m] partition | Cross-boundary check | Partition-based |
| Ship Packages | [max, sum] | Greedy day count <= days | Binary search on answer |
