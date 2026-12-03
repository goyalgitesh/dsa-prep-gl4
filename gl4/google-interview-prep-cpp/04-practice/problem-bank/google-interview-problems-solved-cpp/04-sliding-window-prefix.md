# Sliding Window & Prefix Sum Patterns -- Google Interview Problems

---

## Problem 1: Count Contiguous Segments with Target Sum (Subarray Sum Equals K)

### Pattern: Prefix Sum + HashMap

### Key Insight
If `prefix[j] - prefix[i] == k`, then the subarray `nums[i..j-1]` sums to `k`.
We store counts of every prefix sum seen so far. At each index `j`, we ask:
"How many earlier prefix sums equal `prefix[j] - k`?" That count is exactly
the number of subarrays ending here with sum `k`.

**Why `count[0] = 1`?** A prefix sum of 0 exists before the array starts.
If `prefix[j] == k`, the subarray `nums[0..j-1]` itself sums to `k`.
Without seeding `count[0] = 1`, we would miss every subarray that starts
at index 0 and sums to `k`.

```cpp
#include <vector>
#include <unordered_map>

int subarraySum(const std::vector<int>& nums, int k) {
    // count_map stores {prefix_sum: how_many_times_we_have_seen_it}
    // We seed with 0->1 because the "empty prefix" has sum 0 and occurs once.
    std::unordered_map<int, int> count_map;
    count_map[0] = 1;

    long long current_prefix = 0;  // running prefix sum (long long to handle overflow)
    int result = 0;                // total count of valid subarrays

    for (int num : nums) {
        // Extend the prefix sum to include this element
        current_prefix += num;

        // How many earlier prefix sums equal (current_prefix - k)?
        // Each such earlier prefix defines a subarray ending here with sum k.
        long long target = current_prefix - k;
        auto it = count_map.find(target);
        if (it != count_map.end()) {
            result += it->second;
        }

        // Record the current prefix sum in the map
        count_map[current_prefix] += 1;
    }

    return result;
}
```

### Dry Run: `nums = [1, 1, 1], k = 2`

```
Initial state:
  count_map = {0: 1}
  current_prefix = 0
  result = 0

--- Step i=0, num=1 ---
  current_prefix = 0 + 1 = 1
  target = 1 - 2 = -1
  -1 NOT in count_map           --> result stays 0
  count_map = {0:1, 1:1}

--- Step i=1, num=1 ---
  current_prefix = 1 + 1 = 2
  target = 2 - 2 = 0
  0 IS in count_map with count 1  --> result = 0 + 1 = 1
      (subarray [0..1] = [1,1] sums to 2)
  count_map = {0:1, 1:1, 2:1}

--- Step i=2, num=1 ---
  current_prefix = 2 + 1 = 3
  target = 3 - 2 = 1
  1 IS in count_map with count 1  --> result = 1 + 1 = 2
      (subarray [1..2] = [1,1] sums to 2)
  count_map = {0:1, 1:1, 2:1, 3:1}

Final result = 2
Valid subarrays: [1,1] (indices 0-1) and [1,1] (indices 1-2).
```

### Why count[0]=1 matters -- extra example: `nums = [2], k = 2`

```
  current_prefix = 2, target = 2 - 2 = 0
  0 IS in count_map (seeded!) --> result = 1
  Without the seed, we would get result = 0 and MISS the subarray [2].
```

**Time:** O(n) | **Space:** O(n)

---

## Problem 2: Online Target-Sum Subarray Counting for a Stream

### Pattern: Incremental Prefix Sum + HashMap (Streaming)

### Key Insight
Numbers arrive one at a time. After each arrival, report the **running total**
of valid subarrays found *so far* (across the entire stream seen to date).
This is identical to Problem 1, except we expose intermediate `result` values
after each element.

```cpp
#include <unordered_map>

class StreamSubarraySum {
    int k;
    // Same seed as the batch version: empty prefix has sum 0
    std::unordered_map<long long, int> count_map;
    long long current_prefix;
    int result;  // cumulative count of valid subarrays

public:
    StreamSubarraySum(int k) : k(k), current_prefix(0), result(0) {
        count_map[0] = 1;
    }

    // Process one incoming number. Return running total of valid subarrays.
    int add(int num) {
        // Extend prefix sum with the new element
        current_prefix += num;

        // Check how many earlier prefix sums would form a valid subarray
        long long target = current_prefix - k;
        auto it = count_map.find(target);
        if (it != count_map.end()) {
            result += it->second;
        }

        // Record the current prefix sum
        count_map[current_prefix] += 1;

        // Return the running total (not just the new count from this step)
        return result;
    }
};
```

### Dry Run: stream = `[1, 1, 1]`, k = 2

```
Initial state:
  count_map = {0: 1}
  current_prefix = 0
  result = 0

--- Arrival #1: num=1 ---
  current_prefix = 0 + 1 = 1
  target = 1 - 2 = -1
  -1 NOT in count_map           --> result stays 0
  count_map = {0:1, 1:1}
  >>> Report: 0 valid subarrays so far

--- Arrival #2: num=1 ---
  current_prefix = 1 + 1 = 2
  target = 2 - 2 = 0
  0 IS in count_map (count=1)   --> result = 0 + 1 = 1
      (found subarray [1,1] covering indices 0..1)
  count_map = {0:1, 1:1, 2:1}
  >>> Report: 1 valid subarray so far

--- Arrival #3: num=1 ---
  current_prefix = 2 + 1 = 3
  target = 3 - 2 = 1
  1 IS in count_map (count=1)   --> result = 1 + 1 = 2
      (found subarray [1,1] covering indices 1..2)
  count_map = {0:1, 1:1, 2:1, 3:1}
  >>> Report: 2 valid subarrays so far

Stream state after all arrivals:
  count_map = {0:1, 1:1, 2:1, 3:1}
  current_prefix = 3
  result = 2
```

**Time per arrival:** O(1) amortized | **Space:** O(n) over n arrivals

---

## Problem 3: Find Shortest Subarray With At Least K Distinct Integers

### Pattern: Variable-Size Sliding Window (Shrink While Valid)

### Key Insight
Use two pointers. Expand the right pointer to bring in new elements.
Once the window has >= k distinct integers, **shrink from the left**
as much as possible while it remains valid. Track the minimum length
across all valid windows.

```cpp
#include <vector>
#include <unordered_map>
#include <climits>

int shortestSubarrayKDistinct(const std::vector<int>& nums, int k) {
    std::unordered_map<int, int> freq;  // frequency of each element in the window
    int distinct = 0;                   // count of distinct elements in the window
    int left = 0;                       // left boundary of the window
    int min_len = INT_MAX;              // answer: shortest valid window length

    for (int right = 0; right < (int)nums.size(); ++right) {
        // --- EXPAND: bring nums[right] into the window ---
        if (freq[nums[right]] == 0) {
            // This element is new to the window, so distinct count goes up
            distinct += 1;
        }
        freq[nums[right]] += 1;

        // --- SHRINK: while the window is valid (>= k distinct), try to shrink ---
        while (distinct >= k) {
            // Current window [left..right] is valid; record its length
            int window_len = right - left + 1;
            min_len = std::min(min_len, window_len);

            // Remove nums[left] from the window
            freq[nums[left]] -= 1;
            if (freq[nums[left]] == 0) {
                // That element is no longer in the window; distinct count drops
                distinct -= 1;
            }
            left += 1;  // shrink from the left
        }
    }

    // If we never found a valid window, return -1 (or 0, per problem spec)
    return (min_len == INT_MAX) ? -1 : min_len;
}
```

### Dry Run: `nums = [1, 2, 1, 3, 4], k = 3`

```
Initial state:
  freq = {}
  distinct = 0,  left = 0,  min_len = inf

--- right=0, nums[0]=1 ---
  freq[1] was 0 -> distinct = 1
  freq = {1:1}
  distinct (1) < k (3) -> no shrinking
  Window: [1]

--- right=1, nums[1]=2 ---
  freq[2] was 0 -> distinct = 2
  freq = {1:1, 2:1}
  distinct (2) < k (3) -> no shrinking
  Window: [1,2]

--- right=2, nums[2]=1 ---
  freq[1] was 1 (not 0) -> distinct stays 2
  freq = {1:2, 2:1}
  distinct (2) < k (3) -> no shrinking
  Window: [1,2,1]

--- right=3, nums[3]=3 ---
  freq[3] was 0 -> distinct = 3
  freq = {1:2, 2:1, 3:1}
  distinct (3) >= k (3) -> SHRINK LOOP:

    Iteration 1 of shrink:
      window = [left=0 .. right=3] = [1,2,1,3], length = 4
      min_len = min(inf, 4) = 4
      Remove nums[0]=1: freq[1] = 2-1 = 1, still > 0 -> distinct stays 3
      left = 1
      freq = {1:1, 2:1, 3:1}

    Iteration 2 of shrink (distinct still 3):
      window = [left=1 .. right=3] = [2,1,3], length = 3
      min_len = min(4, 3) = 3
      Remove nums[1]=2: freq[2] = 1-1 = 0 -> distinct = 2
      left = 2
      freq = {1:1, 2:0, 3:1}

    distinct (2) < k (3) -> stop shrinking

--- right=4, nums[4]=4 ---
  freq[4] was 0 -> distinct = 3
  freq = {1:1, 2:0, 3:1, 4:1}
  distinct (3) >= k (3) -> SHRINK LOOP:

    Iteration 1 of shrink:
      window = [left=2 .. right=4] = [1,3,4], length = 3
      min_len = min(3, 3) = 3
      Remove nums[2]=1: freq[1] = 1-1 = 0 -> distinct = 2
      left = 3
      freq = {1:0, 2:0, 3:1, 4:1}

    distinct (2) < k (3) -> stop shrinking

Final: min_len = 3
Shortest subarrays with >= 3 distinct: [2,1,3] and [1,3,4], both length 3.
```

**Time:** O(n) -- each element enters and leaves the window at most once
**Space:** O(n) for the frequency map

---

## Problem 4: Answer Parity-Alternation Range Queries

### Pattern: Precompute Farthest Alternating Reach, O(1) Query

### Key Insight
Two consecutive elements **alternate in parity** when one is even and the
other is odd (i.e., `nums[i] % 2 != nums[i+1] % 2`).

We precompute `altRun[i]` = the farthest index `j` such that `nums[i..j]`
is a parity-alternating sequence. We build this array **right to left** in O(n):

- If `nums[i]` and `nums[i+1]` alternate, then `altRun[i] = altRun[i+1]`
  (we can extend the alternating run starting at `i+1` back to `i`).
- Otherwise, `altRun[i] = i` (the run starting at `i` is just `i` itself).

A query `[l, r]` returns **True** iff `altRun[l] >= r`.

```cpp
#include <vector>

std::vector<int> preprocessAltRun(const std::vector<int>& nums) {
    int n = (int)nums.size();
    // altRun[i] = farthest index j such that nums[i..j] has alternating parity
    std::vector<int> alt_run(n);

    // Base case: the last element can only reach itself
    alt_run[n - 1] = n - 1;

    // Fill right to left
    for (int i = n - 2; i >= 0; --i) {
        // Check if nums[i] and nums[i+1] have different parity
        if (nums[i] % 2 != nums[i + 1] % 2) {
            // Parity alternates: extend the run from i+1 back to i
            alt_run[i] = alt_run[i + 1];
        } else {
            // Same parity: the alternating run starting at i ends at i
            alt_run[i] = i;
        }
    }

    return alt_run;
}

// O(1) query: is nums[l..r] a parity-alternating subarray?
bool query(const std::vector<int>& alt_run, int l, int r) {
    // The alternating run starting at l reaches at least index r
    return alt_run[l] >= r;
}
```

### Dry Run: `nums = [3, 8, 5, 5, 2, 7]` (parities: O, E, O, O, E, O)

```
Building altRun right to left:

  i=5: base case -> altRun[5] = 5
       altRun = [_, _, _, _, _, 5]

  i=4: nums[4]=2(E), nums[5]=7(O) -> different parity!
       altRun[4] = altRun[5] = 5
       altRun = [_, _, _, _, 5, 5]

  i=3: nums[3]=5(O), nums[4]=2(E) -> different parity!
       altRun[3] = altRun[4] = 5
       altRun = [_, _, _, 5, 5, 5]

  i=2: nums[2]=5(O), nums[3]=5(O) -> SAME parity!
       altRun[2] = 2
       altRun = [_, _, 2, 5, 5, 5]

  i=1: nums[1]=8(E), nums[2]=5(O) -> different parity!
       altRun[1] = altRun[2] = 2
       altRun = [_, 2, 2, 5, 5, 5]

  i=0: nums[0]=3(O), nums[1]=8(E) -> different parity!
       altRun[0] = altRun[1] = 2
       altRun = [2, 2, 2, 5, 5, 5]

Final altRun = [2, 2, 2, 5, 5, 5]

Interpretation:
  From index 0, the longest alternating-parity run goes to index 2: [3,8,5] (O,E,O)
  From index 1, it goes to index 2: [8,5] (E,O)
  From index 2, it goes to index 2: [5] (just itself, since 5 and 5 share parity)
  From index 3, it goes to index 5: [5,2,7] (O,E,O)
  From index 4, it goes to index 5: [2,7] (E,O)
  From index 5, it goes to index 5: [7] (just itself)

Queries:
  query(0, 2) -> altRun[0]=2 >= 2? YES  -> [3,8,5] alternates (O,E,O)
  query(0, 3) -> altRun[0]=2 >= 3? NO   -> [3,8,5,5] does NOT alternate (O,O break)
  query(3, 5) -> altRun[3]=5 >= 5? YES  -> [5,2,7] alternates (O,E,O)
  query(1, 4) -> altRun[1]=2 >= 4? NO   -> [8,5,5,2] does NOT alternate
```

**Preprocessing:** O(n) | **Per query:** O(1) | **Space:** O(n)

---

## Problem 5: Check Pivot After Removing One Element

### Pattern: Prefix Sums with Element Removal

### Key Insight
A **pivot** index `p` in an array satisfies: sum of elements to its left == sum
of elements to its right. After removing element at index `r`, we need to check
if any pivot exists in the resulting `n-1` element array.

**Prefix sum trick:** Let `prefix[i] = nums[0] + ... + nums[i-1]` (with `prefix[0] = 0`).
Let `total = prefix[n]`. After removing index `r`, the new total is `total - nums[r]`.

For a candidate pivot at original index `p` in the modified array:
- **Case 1: p < r** (pivot is before the removed element)
  - Left sum  = `prefix[p]` (none of the left elements were removed)
  - Right sum = `total - nums[r] - prefix[p+1]`
  - Pivot condition: `prefix[p] == total - nums[r] - prefix[p+1]`
  - Simplify: `2 * prefix[p] + nums[p] == total - nums[r]`
    (since `prefix[p+1] = prefix[p] + nums[p]`)

- **Case 2: p > r** (pivot is after the removed element)
  - Left sum  = `prefix[p] - nums[r]` (the removed element was in the left portion)
  - Right sum = `total - prefix[p+1]`
  - Pivot condition: `prefix[p] - nums[r] == total - prefix[p+1]`
  - Simplify: `prefix[p] - nums[r] + prefix[p+1] - total == 0`
  - Or: `2 * prefix[p] + nums[p] == total + nums[r]`

- **Case 3: p == r** -- we skip this, the removed element cannot be a pivot.

**O(n^2) straightforward approach** (try each removal, scan for pivot):

```cpp
#include <vector>

std::vector<bool> hasPivotAfterRemoval(const std::vector<int>& nums) {
    /*
     * For each removal index r, check if any pivot exists in the remaining array.
     * Return a vector of booleans, one per removal index.
     */
    int n = (int)nums.size();

    // Build prefix sum array: prefix[i] = nums[0] + nums[1] + ... + nums[i-1]
    // prefix[0] = 0, prefix[n] = total sum
    std::vector<long long> prefix(n + 1, 0);
    for (int i = 0; i < n; ++i) {
        prefix[i + 1] = prefix[i] + nums[i];
    }
    long long total = prefix[n];

    std::vector<bool> results;

    for (int r = 0; r < n; ++r) {
        // After removing index r, new total = total - nums[r]
        long long new_total = total - nums[r];
        bool found_pivot = false;

        for (int p = 0; p < n; ++p) {
            if (p == r) {
                // The removed element cannot serve as a pivot
                continue;
            }

            long long left_sum, right_sum;

            if (p < r) {
                // Pivot is before the removed element
                // Left sum of pivot = prefix[p] (elements 0..p-1)
                // The pivot element itself is nums[p]
                // Right sum of pivot = new_total - prefix[p] - nums[p]
                //                    = (total - nums[r]) - prefix[p] - nums[p]
                left_sum = prefix[p];
                right_sum = new_total - prefix[p] - nums[p];
            } else {
                // p > r: Pivot is after the removed element
                // Left sum of pivot = prefix[p] - nums[r]
                //   (original prefix up to p, minus the removed element)
                // Right sum = total - prefix[p+1]
                //   (elements after p are unaffected)
                left_sum = prefix[p] - nums[r];
                right_sum = total - prefix[p + 1];
            }

            if (left_sum == right_sum) {
                found_pivot = true;
                break;
            }
        }

        results.push_back(found_pivot);
    }

    return results;
}
```

**O(n) optimized approach using hash sets:**

```cpp
#include <vector>
#include <unordered_map>

std::vector<bool> hasPivotAfterRemovalOptimized(const std::vector<int>& nums) {
    /*
     * O(n) per removal can be improved by precomputing the set of
     * 'pivot signatures'. For each potential pivot p, the value
     * 2*prefix[p] + nums[p] characterizes the pivot condition.
     *
     * For removal at index r:
     *   - Pivots with p < r need: 2*prefix[p] + nums[p] == total - nums[r]
     *   - Pivots with p > r need: 2*prefix[p] + nums[p] == total + nums[r]
     *
     * We scan left to right. For each index considered as a removal candidate,
     * all indices to its left are potential "p < r" pivots, and all to its
     * right are "p > r" pivots.
     *
     * We maintain two maps of pivot signatures:
     *   left_sigs:  signatures of indices 0..r-1  (for p < r case)
     *   right_sigs: signatures of indices r+1..n-1 (for p > r case)
     */
    int n = (int)nums.size();
    std::vector<long long> prefix(n + 1, 0);
    for (int i = 0; i < n; ++i) {
        prefix[i + 1] = prefix[i] + nums[i];
    }
    long long total = prefix[n];

    // Compute signature for each index: sig[p] = 2*prefix[p] + nums[p]
    std::vector<long long> sig(n);
    for (int p = 0; p < n; ++p) {
        sig[p] = 2 * prefix[p] + nums[p];
    }

    // Initialize: left_sigs is empty (no indices before r=0)
    // right_sigs contains signatures for indices 1..n-1
    // We use counts because signatures may repeat; we need to know if any exist.
    std::unordered_map<long long, int> left_sigs;
    std::unordered_map<long long, int> right_sigs;
    for (int i = 1; i < n; ++i) {
        right_sigs[sig[i]] += 1;
    }

    std::vector<bool> results;

    for (int r = 0; r < n; ++r) {
        // For p < r: need sig[p] == total - nums[r]
        long long target_left = total - nums[r];
        // For p > r: need sig[p] == total + nums[r]
        long long target_right = total + nums[r];

        bool found = (left_sigs.count(target_left) && left_sigs[target_left] > 0) ||
                     (right_sigs.count(target_right) && right_sigs[target_right] > 0);
        results.push_back(found);

        // Move index r from "future" to "past":
        // Add sig[r] to left_sigs (it's now available as a p < r' candidate)
        left_sigs[sig[r]] += 1;
        // Remove sig[r+1] from right_sigs (it's no longer in the "future" pool)
        if (r + 1 < n) {
            right_sigs[sig[r + 1]] -= 1;
            if (right_sigs[sig[r + 1]] == 0) {
                right_sigs.erase(sig[r + 1]);
            }
        }
    }

    return results;
}
```

### Dry Run (O(n) version): `nums = [1, 2, 3, 4, 1], total = 11`

```
prefix = [0, 1, 3, 6, 10, 11]
sig[p] = 2*prefix[p] + nums[p]:
  sig[0] = 2*0 + 1 = 1
  sig[1] = 2*1 + 2 = 4
  sig[2] = 2*3 + 3 = 9
  sig[3] = 2*6 + 4 = 16
  sig[4] = 2*10 + 1 = 21

Initial:
  left_sigs  = {}
  right_sigs = {4:1, 9:1, 16:1, 21:1}   (sig[1], sig[2], sig[3], sig[4])

--- r=0 (remove nums[0]=1) ---
  target_left  = 11 - 1 = 10   (need sig[p]=10 in left_sigs for p<0) -> none, impossible
  target_right = 11 + 1 = 12   (need sig[p]=12 in right_sigs for p>0)
  left_sigs[10] = 0, right_sigs[12] = 0 -> found = False

  Move: left_sigs += sig[0]=1 -> left_sigs = {1:1}
        right_sigs -= sig[1]=4 -> right_sigs = {9:1, 16:1, 21:1}

--- r=1 (remove nums[1]=2) ---
  target_left  = 11 - 2 = 9    left_sigs[9] = 0
  target_right = 11 + 2 = 13   right_sigs[13] = 0
  found = False

  Move: left_sigs += sig[1]=4 -> left_sigs = {1:1, 4:1}
        right_sigs -= sig[2]=9 -> right_sigs = {16:1, 21:1}

--- r=2 (remove nums[2]=3) ---
  target_left  = 11 - 3 = 8    left_sigs[8] = 0
  target_right = 11 + 3 = 14   right_sigs[14] = 0
  found = False

  Move: left_sigs += sig[2]=9 -> left_sigs = {1:1, 4:1, 9:1}
        right_sigs -= sig[3]=16 -> right_sigs = {21:1}

--- r=3 (remove nums[3]=4) ---
  target_left  = 11 - 4 = 7    left_sigs[7] = 0
  target_right = 11 + 4 = 15   right_sigs[15] = 0
  found = False

  Move: left_sigs += sig[3]=16 -> left_sigs = {1:1, 4:1, 9:1, 16:1}
        right_sigs -= sig[4]=21 -> right_sigs = {}

--- r=4 (remove nums[4]=1) ---
  target_left  = 11 - 1 = 10   left_sigs[10] = 0
  target_right = 11 + 1 = 12   right_sigs is empty
  found = False

Results = [False, False, False, False, False]

Let's verify r=2 manually: remove index 2 -> array [1,2,4,1], total=8
  Pivot at modified index 0 (original 0): left=0, right=2+4+1=7 -> NO
  Pivot at modified index 1 (original 1): left=1, right=4+1=5 -> NO
  Pivot at modified index 2 (original 3): left=1+2=3, right=1 -> NO
  Pivot at modified index 3 (original 4): left=1+2+4=7, right=0 -> NO
  Confirmed: no pivot. Correct!
```

### Dry Run with a positive case: `nums = [2, 1, 2, 1, 2]`, total = 8

```
prefix = [0, 2, 3, 5, 6, 8]
sig = [2*0+2, 2*2+1, 2*3+2, 2*5+1, 2*6+2] = [2, 5, 8, 11, 14]

Initial:
  left_sigs  = {}
  right_sigs = {5:1, 8:1, 11:1, 14:1}

--- r=0 (remove 2, array=[1,2,1,2], total=6) ---
  target_left  = 8-2 = 6
  target_right = 8+2 = 10
  left_sigs[6]=0, right_sigs[10]=0 -> False

  Move: left_sigs={2:1}, right_sigs={8:1, 11:1, 14:1}

--- r=1 (remove 1, array=[2,2,1,2], total=7) ---
  target_left  = 8-1 = 7
  target_right = 8+1 = 9
  left_sigs[7]=0, right_sigs[9]=0 -> False

  Move: left_sigs={2:1, 5:1}, right_sigs={11:1, 14:1}

--- r=2 (remove middle 2, array=[2,1,1,2], total=6) ---
  target_left  = 8-2 = 6
  target_right = 8+2 = 10
  left_sigs[6]=0, right_sigs[10]=0 -> False

  Move: left_sigs={2:1, 5:1, 8:1}, right_sigs={14:1}

--- r=3 (remove 1, array=[2,1,2,2], total=7) ---
  target_left  = 8-1 = 7
  target_right = 8+1 = 9
  left_sigs[7]=0, right_sigs[9]=0 -> False

  Move: left_sigs={2:1, 5:1, 8:1, 11:1}, right_sigs={}

--- r=4 (remove last 2, array=[2,1,2,1], total=6) ---
  target_left  = 8-2 = 6
  target_right = 8+2 = 10
  left_sigs[6]=0, right_sigs empty -> False

Results = all False. Let's try nums = [1, 3, 3, 1], total=8:

prefix = [0,1,4,7,8]
sig = [1, 5, 11, 15]

--- r=0 (remove 1, arr=[3,3,1], total=7) ---
  target_right = 8+1 = 9, right_sigs={5:1,11:1,15:1}, 9 not in -> False

--- r=1 (remove 3, arr=[1,3,1], total=5) ---
  target_left  = 8-3 = 5, left_sigs = {1:1}, 5 not in
  target_right = 8+3 = 11, right_sigs = {11:1,15:1}, 11 IS IN -> TRUE!
  Verify: arr=[1,3,1], pivot at original index 2 (arr index 1):
    left=1, right=1. YES!

Results for [1,3,3,1]: [False, True, ...]
```

**Time:** O(n) | **Space:** O(n)

---

## Problem 6: Maximum-Sum Subarray with Equal Endpoints

### Pattern: Group by Value + Prefix Sums

### Key Insight
We want to find `(i, j)` with `i <= j`, `a[i] == a[j]`, and `sum(a[i..j])` maximized.

Using prefix sums: `sum(a[i..j]) = prefix[j+1] - prefix[i]`.

Group all indices by their value. For each value `v`, we have a list of indices
where `a[index] == v`. Among these indices, we want to maximize
`prefix[j+1] - prefix[i]` where `i <= j` and both `i, j` are in the group.

For a fixed group, this is equivalent to: find the pair that maximizes
`prefix[j+1] - prefix[i]`. As we scan `j` left to right, we track the
minimum `prefix[i]` seen so far (for `i` in this group, `i <= j`).

Note: `i == j` is allowed (a single element), so every element is a candidate.

```cpp
#include <vector>
#include <unordered_map>
#include <climits>
#include <algorithm>

long long maxSumEqualEndpoints(const std::vector<int>& a) {
    int n = (int)a.size();

    // Build prefix sum: prefix[0] = 0, prefix[i] = a[0] + ... + a[i-1]
    std::vector<long long> prefix(n + 1, 0);
    for (int i = 0; i < n; ++i) {
        prefix[i + 1] = prefix[i] + a[i];
    }

    // For each value v, track the minimum prefix[i] among all indices i
    // where a[i] == v and i <= current position.
    // min_prefix_for_value[v] = minimum prefix[i] for any i with a[i] == v seen so far
    std::unordered_map<int, long long> min_prefix_for_value;

    long long max_sum = LLONG_MIN;

    for (int j = 0; j < n; ++j) {
        int v = a[j];

        auto it = min_prefix_for_value.find(v);
        if (it == min_prefix_for_value.end()) {
            // First time seeing this value; the minimum prefix is prefix[j]
            min_prefix_for_value[v] = prefix[j];
        } else {
            // Update: maybe prefix[j] is smaller than what we recorded
            it->second = std::min(it->second, prefix[j]);
        }

        // Best subarray ending at j with a[i]==a[j]: prefix[j+1] - min_prefix[v]
        long long candidate = prefix[j + 1] - min_prefix_for_value[v];
        max_sum = std::max(max_sum, candidate);
    }

    return max_sum;
}
```

### Dry Run: `a = [2, -1, 3, 2, -1]`

```
prefix = [0, 2, 1, 4, 6, 5]

Initial: min_prefix_for_value = {},  max_sum = -inf

--- j=0, a[0]=2 ---
  v=2, first time -> min_prefix_for_value = {2: prefix[0]} = {2: 0}
  candidate = prefix[1] - 0 = 2 - 0 = 2
  max_sum = max(-inf, 2) = 2
  (subarray [2], i=0,j=0)

--- j=1, a[1]=-1 ---
  v=-1, first time -> min_prefix_for_value = {2:0, -1: prefix[1]} = {2:0, -1:1}
  candidate = prefix[2] - 1 = 1 - 1 = 0
  max_sum = max(2, 0) = 2
  (subarray [-1], i=1,j=1 -- sum is -1? Wait, let's recheck.)

  Actually, candidate = prefix[j+1] - min_prefix_for_value[v]
  = prefix[2] - min_prefix_for_value[-1]
  = 1 - 1 = 0  Hmm, that's not right. prefix[2] = a[0]+a[1] = 2+(-1) = 1.
  And min_prefix_for_value[-1] = prefix[1] = 2.

  Let me recompute:
  prefix[0]=0, prefix[1]=0+2=2, prefix[2]=2+(-1)=1, prefix[3]=1+3=4,
  prefix[4]=4+2=6, prefix[5]=6+(-1)=5

  v=-1, first time -> min_prefix_for_value[-1] = prefix[1] = 2
  candidate = prefix[2] - 2 = 1 - 2 = -1
  max_sum = max(2, -1) = 2
  (subarray [-1] alone, sum = -1. Correct.)

--- j=2, a[2]=3 ---
  v=3, first time -> min_prefix_for_value = {2:0, -1:2, 3: prefix[2]} = {2:0, -1:2, 3:1}
  candidate = prefix[3] - 1 = 4 - 1 = 3
  max_sum = max(2, 3) = 3
  (subarray [3], i=2,j=2)

--- j=3, a[3]=2 ---
  v=2, already seen. min_prefix_for_value[2] = min(0, prefix[3]) = min(0, 4) = 0
  candidate = prefix[4] - 0 = 6 - 0 = 6
  max_sum = max(3, 6) = 6
  (subarray a[0..3] = [2,-1,3,2], sum = 6. Endpoints: a[0]=2, a[3]=2. Match!)

--- j=4, a[4]=-1 ---
  v=-1, already seen. min_prefix_for_value[-1] = min(2, prefix[4]) = min(2, 6) = 2
  candidate = prefix[5] - 2 = 5 - 2 = 3
  max_sum = max(6, 3) = 6
  (subarray a[1..4] = [-1,3,2,-1], sum = 3. Endpoints: a[1]=-1, a[4]=-1. Match.)

Final: max_sum = 6, achieved by subarray [2,-1,3,2] (indices 0 to 3).
```

**Time:** O(n) | **Space:** O(n)

---

## Problem 7: Find Longest Increasing Contiguous Subarray (With One Modification Allowed)

### Pattern: Forward/Backward Increasing Runs + Bridge Check

### Part 1: No modification (simple linear scan)

```cpp
#include <vector>
#include <algorithm>

int longestIncreasingSubarray(const std::vector<int>& nums) {
    int n = (int)nums.size();
    if (n == 0) return 0;

    int max_len = 1;   // at least one element
    int curr_len = 1;  // current streak length

    for (int i = 1; i < n; ++i) {
        if (nums[i] > nums[i - 1]) {
            // Extend the current increasing streak
            curr_len += 1;
            max_len = std::max(max_len, curr_len);
        } else {
            // Streak breaks; reset
            curr_len = 1;
        }
    }

    return max_len;
}
```

### Part 2: One replacement allowed

**Key Insight:** Compute two arrays:
- `inc[i]` = length of the longest strictly increasing contiguous run **ending at** index `i`
- `suf[i]` = length of the longest strictly increasing contiguous run **starting at** index `i`

Then for each index `i` (the element we replace):
- If `nums[i-1] + 1 < nums[i+1]` (there is an integer gap to place a replacement):
  We can bridge the run ending at `i-1` with the run starting at `i+1`,
  giving length `inc[i-1] + 1 + suf[i+1]`.
- If the gap condition fails, we can still extend one side by 1:
  `max(inc[i-1] + 1, suf[i+1] + 1)`.
- Edge cases: replacing the first or last element.

```cpp
#include <vector>
#include <algorithm>

int longestIncreasingOneChange(const std::vector<int>& nums) {
    int n = (int)nums.size();
    if (n <= 2) return n;  // can always make an array of size <= 2 increasing

    // inc[i] = length of strictly increasing run ending at i
    std::vector<int> inc(n, 1);
    for (int i = 1; i < n; ++i) {
        if (nums[i] > nums[i - 1]) {
            inc[i] = inc[i - 1] + 1;
        }
    }

    // suf[i] = length of strictly increasing run starting at i
    std::vector<int> suf(n, 1);
    for (int i = n - 2; i >= 0; --i) {
        if (nums[i] < nums[i + 1]) {
            suf[i] = suf[i + 1] + 1;
        }
    }

    // Base answer: best without any replacement
    int best = std::max(*std::max_element(inc.begin(), inc.end()),
                        *std::max_element(suf.begin(), suf.end()));

    // Try replacing each index i
    for (int i = 0; i < n; ++i) {
        if (i == 0) {
            // Replace first element: can extend the run starting at index 1 by 1
            // (place a value smaller than nums[1] at index 0)
            best = std::max(best, suf[1] + 1);
        } else if (i == n - 1) {
            // Replace last element: can extend the run ending at index n-2 by 1
            best = std::max(best, inc[n - 2] + 1);
        } else {
            // Replace middle element at index i
            // Can always extend one side
            best = std::max(best, inc[i - 1] + 1);  // replace i, extend left run
            best = std::max(best, suf[i + 1] + 1);  // replace i, extend right run

            // Can we bridge both sides through the replacement?
            // Need a gap: nums[i-1] + 1 < nums[i+1] so we can fit an integer
            // strictly between nums[i-1] and nums[i+1]
            if (nums[i - 1] + 1 < nums[i + 1]) {
                // Bridge: ...inc ending at i-1, replacement at i, suf starting at i+1...
                int bridged = inc[i - 1] + 1 + suf[i + 1];
                best = std::max(best, bridged);
            }
        }
    }

    return best;
}
```

### Dry Run: `nums = [1, 5, 3, 4]`

```
Step 1: Compute inc[] (increasing runs ending at i)
  inc[0] = 1                       (just [1])
  i=1: nums[1]=5 > nums[0]=1 -> inc[1] = inc[0]+1 = 2   ([1,5])
  i=2: nums[2]=3 > nums[1]=5? NO  -> inc[2] = 1          ([3])
  i=3: nums[3]=4 > nums[2]=3? YES -> inc[3] = inc[2]+1 = 2 ([3,4])

  inc = [1, 2, 1, 2]

Step 2: Compute suf[] (increasing runs starting at i)
  suf[3] = 1                       (just [4])
  i=2: nums[2]=3 < nums[3]=4? YES -> suf[2] = suf[3]+1 = 2  ([3,4])
  i=1: nums[1]=5 < nums[2]=3? NO  -> suf[1] = 1             ([5])
  i=0: nums[0]=1 < nums[1]=5? YES -> suf[0] = suf[1]+1 = 2  ([1,5])

  suf = [2, 1, 2, 1]

Step 3: Base best (no replacement) = max(inc) = max(suf) = 2

Step 4: Try replacements:
  i=0 (replace nums[0]=1):
    best = max(2, suf[1]+1) = max(2, 1+1) = 2

  i=1 (replace nums[1]=5):
    best = max(2, inc[0]+1) = max(2, 1+1) = 2     (extend left)
    best = max(2, suf[2]+1) = max(2, 2+1) = 3     (extend right: replace 5, get _,3,4)
    Bridge check: nums[0]+1 < nums[2]? -> 1+1 < 3? -> 2 < 3? YES!
      bridged = inc[0] + 1 + suf[2] = 1 + 1 + 2 = 4
      best = max(3, 4) = 4
    (Replace 5 with 2: array becomes [1,2,3,4] -- fully increasing, length 4!)

  i=2 (replace nums[2]=3):
    best = max(4, inc[1]+1) = max(4, 2+1) = 4
    best = max(4, suf[3]+1) = max(4, 1+1) = 4
    Bridge: nums[1]+1 < nums[3]? -> 5+1 < 4? -> 6 < 4? NO -- cannot bridge.

  i=3 (replace nums[3]=4):
    best = max(4, inc[2]+1) = max(4, 1+1) = 4

Final answer: 4 (replace index 1: [1,5,3,4] -> [1,2,3,4])
```

**Time:** O(n) | **Space:** O(n)

---

## Problem 8: Compute Sliding-Window Average Excluding Top K

### Pattern: Dual Sorted Structures (Two Multisets)

### Key Insight
Maintain two sorted containers for each window of size `w`:
- **`top`**: a multiset of the `k` largest elements (to be excluded)
- **`rest`**: a multiset of the remaining `w - k` elements (to be averaged)

Also maintain `sum_rest` = sum of elements in `rest`.

When the window slides (remove one element, add one element):
1. Determine which set the outgoing element belongs to, remove it.
2. Add the incoming element to the appropriate set.
3. **Rebalance**: ensure `|top| == k` and `|rest| == w - k`.
4. Answer = `sum_rest / (w - k)`.

In C++, we use `std::multiset` for O(log n) insertion, deletion, and
access to min/max via iterators.

```cpp
#include <vector>
#include <set>

std::vector<double> slidingWindowAvgExcludeTopK(const std::vector<int>& nums, int w, int k) {
    /*
     * For each window of size w, remove the k largest elements,
     * return the average of the remaining (w - k) elements.
     *
     * Returns a vector of doubles, one per window position.
     */
    int n = (int)nums.size();
    if (w - k <= 0) {
        // Nothing left to average after removing k elements
        return std::vector<double>(n - w + 1, 0.0);
    }

    // 'top' holds the k largest elements in the current window.
    // 'rest' holds the remaining w-k elements.
    std::multiset<int> top;
    std::multiset<int> rest;
    long long sum_rest = 0;  // running sum of elements in 'rest'

    std::vector<double> results;

    // Rebalance: ensure |top| == k and |rest| == w_current.
    // Move elements between top and rest as needed.
    // The smallest element in 'top' and the largest in 'rest' are the boundary.
    auto rebalance = [&]() {
        // If top has too many elements, move its smallest to rest
        while ((int)top.size() > k) {
            auto it = top.begin();   // smallest in top
            int val = *it;
            top.erase(it);
            rest.insert(val);
            sum_rest += val;
        }

        // If top has too few elements, move the largest from rest to top
        while ((int)top.size() < k && !rest.empty()) {
            auto it = std::prev(rest.end());  // largest in rest
            int val = *it;
            rest.erase(it);
            top.insert(val);
            sum_rest -= val;
        }
    };

    // Initialize the first window
    for (int i = 0; i < w; ++i) {
        rest.insert(nums[i]);
        sum_rest += nums[i];
    }
    // Move the k largest from rest to top
    rebalance();

    results.push_back((double)sum_rest / (w - k));

    // Slide the window
    for (int i = w; i < n; ++i) {
        int outgoing = nums[i - w];   // element leaving the window
        int incoming = nums[i];       // element entering the window

        // --- Remove outgoing ---
        auto it_top = top.find(outgoing);
        if (it_top != top.end()) {
            // outgoing is among the k largest; remove from top
            top.erase(it_top);
        } else {
            // outgoing is in the rest set
            auto it_rest = rest.find(outgoing);
            rest.erase(it_rest);
            sum_rest -= outgoing;
        }

        // --- Add incoming ---
        // Decide where to place incoming:
        // If top is not empty and incoming >= smallest in top, it goes to top.
        // Otherwise it goes to rest.
        if (!top.empty() && incoming >= *top.begin()) {
            top.insert(incoming);
        } else {
            rest.insert(incoming);
            sum_rest += incoming;
        }

        // --- Rebalance to ensure |top| == k ---
        rebalance();

        results.push_back((double)sum_rest / (w - k));
    }

    return results;
}
```

### Dry Run: `nums = [5, 2, 8, 3, 7, 1], w = 4, k = 1`

We exclude the 1 largest element from each window of size 4, then average the rest (3 elements).

```
=== First window: [5, 2, 8, 3] ===

Initialize all into rest:
  rest = [2, 3, 5, 8],  sum_rest = 18,  top = []

Rebalance (need |top|=1):
  Move rest[-1]=8 to top:
    rest = [2, 3, 5],  sum_rest = 18-8 = 10,  top = [8]
  |top|=1 = k -> done

Answer = 10 / 3 = 3.333...
  (Excluded: 8. Averaged: 5+2+3 = 10, mean = 3.33)

=== Slide to window [2, 8, 3, 7] ===
  outgoing = nums[0] = 5
  incoming = nums[4] = 7

  Remove outgoing=5:
    5 in top? top=[8], no.
    5 in rest? rest=[2,3,5], yes.
    rest.remove(5) -> rest = [2, 3],  sum_rest = 10-5 = 5

  Add incoming=7:
    top[0]=8, incoming=7 >= 8? No.
    -> rest.add(7): rest = [2, 3, 7],  sum_rest = 5+7 = 12

  Rebalance (|top|=1 = k, |rest|=3 = w-k):
    Already balanced!

  But wait -- we need to check: the smallest in top (8) should be >= largest
  in rest (7). 8 >= 7? Yes. Properly balanced.

  Answer = 12 / 3 = 4.0
  (Excluded: 8. Averaged: 2+3+7 = 12, mean = 4.0)

=== Slide to window [8, 3, 7, 1] ===
  outgoing = nums[1] = 2
  incoming = nums[5] = 1

  Remove outgoing=2:
    2 in top? top=[8], no.
    2 in rest? rest=[2,3,7], yes.
    rest.remove(2) -> rest = [3, 7],  sum_rest = 12-2 = 10

  Add incoming=1:
    top[0]=8, incoming=1 >= 8? No.
    -> rest.add(1): rest = [1, 3, 7],  sum_rest = 10+1 = 11

  Rebalance (|top|=1 = k, |rest|=3 = w-k):
    Already balanced! top=[8], rest=[1,3,7]. 8 >= 7? Yes.

  Answer = 11 / 3 = 3.666...
  (Excluded: 8. Averaged: 1+3+7 = 11, mean = 3.67)

Final results = [3.333, 4.0, 3.667]

Full verification:
  Window [5,2,8,3]: drop 8 -> avg(5,2,3) = 10/3 = 3.33  Correct.
  Window [2,8,3,7]: drop 8 -> avg(2,3,7) = 12/3 = 4.00  Correct.
  Window [8,3,7,1]: drop 8 -> avg(3,7,1) = 11/3 = 3.67  Correct.
```

### Rebalance example (where it actually does work):

`nums = [1, 9, 2, 8], w = 3, k = 1`

```
=== First window: [1, 9, 2] ===
  rest = [1, 2, 9], sum_rest = 12, top = []
  Rebalance: move 9 to top -> rest = [1, 2], sum_rest = 3, top = [9]
  Answer = 3/2 = 1.5

=== Slide to window [9, 2, 8] ===
  outgoing = 1
  incoming = 8

  Remove outgoing=1:
    1 in top=[9]? No.
    rest.remove(1) -> rest = [2], sum_rest = 3-1 = 2

  Add incoming=8:
    top[0]=9, 8 >= 9? No.
    rest.add(8) -> rest = [2, 8], sum_rest = 2+8 = 10

  Rebalance: |top|=1=k, |rest|=2=w-k. But is top's min >= rest's max?
    top[0]=9 >= rest[-1]=8? Yes. Fine, no swap needed.

  Answer = 10/2 = 5.0

Now imagine incoming was 10 instead of 8:
  Add incoming=10:
    top[0]=9, 10 >= 9? YES -> top.add(10): top = [9, 10]
  Rebalance: |top|=2 > k=1! Move top[0]=9 to rest:
    top = [10], rest = [2, 9], sum_rest = 2 + 9 = 11
  Answer = 11/2 = 5.5
  (Excluded: 10. Averaged: 9+2 = 11.)
```

**Time per window slide:** O(log w) for multiset operations
**Total time:** O(n log w) | **Space:** O(w)

---

## Summary Table

| # | Problem | Pattern | Time | Space |
|---|---------|---------|------|-------|
| 1 | Subarray Sum = K | Prefix + HashMap | O(n) | O(n) |
| 2 | Stream Subarray Count | Incremental Prefix + HashMap | O(1)/arrival | O(n) |
| 3 | Shortest Subarray K Distinct | Shrink-While-Valid Window | O(n) | O(n) |
| 4 | Parity Alternation Queries | Precompute altRun[] R-to-L | O(n) + O(1)/query | O(n) |
| 5 | Pivot After Removal | Prefix Sums + Signature Sets | O(n) | O(n) |
| 6 | Max-Sum Equal Endpoints | Group by Value + Prefix Min | O(n) | O(n) |
| 7 | Longest Increasing (1 mod) | Forward/Backward Runs + Bridge | O(n) | O(n) |
| 8 | Window Avg Excl Top K | Dual Multiset + Rebalance | O(n log w) | O(w) |
