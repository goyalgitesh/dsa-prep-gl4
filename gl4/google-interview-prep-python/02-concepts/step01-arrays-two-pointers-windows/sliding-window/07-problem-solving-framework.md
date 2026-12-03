# Sliding Window - Problem Solving Framework

## Step-by-Step Decision Process

### Step 1: Identify if Sliding Window Applies

Ask these questions:
1. Does the problem involve a **contiguous** subarray or substring?
2. Is there a **constraint** that defines valid windows?
3. Are we optimizing **length** (longest/shortest) or **counting** valid subarrays?
4. Can we maintain window state **incrementally** (add right, remove left)?

If YES to all → Sliding window applies.

**Sliding window does NOT apply when**:
- Subsequence (not contiguous)
- Need all combinations, not just contiguous
- Negative numbers with sum constraint (use prefix sum + deque instead)

### Step 2: Determine Window Type

```
Window size given (k) → Fixed-size window
Find longest valid → Variable window (shrink when invalid)
Find shortest valid → Variable window (shrink while valid)
Count valid subarrays → Variable window + counting trick
Exactly K → atMost(K) - atMost(K-1)
```

### Step 3: Define the Invariant

What property does the window maintain?
- "At most K distinct characters"
- "Sum >= target"
- "No duplicates"
- "Frequency of each char matches pattern"

### Step 4: Choose State Tracking

```
Character frequency → freq = [0] * 26 or [0] * 128 (or Counter / dict)
Distinct count → len(freq_dict)
Running sum → total (int)
Running product → product (Python int, no overflow)
Match count → matched (int, against pattern)
```

### Step 5: Code the Template

Fill in the expand/shrink/update logic based on the invariant.

---

## Common Mistakes and Fixes

### Mistake 1: Off-by-one in fixed window
```
WRONG: if (i >= k) → starts processing at index k (window has k+1 elements)
RIGHT: if (i >= k - 1) → starts processing when window has exactly k elements
       Remove: use i - k (not i - k + 1) as the element leaving
```

### Mistake 2: Wrong shrink condition (longest vs shortest)
```
Longest: shrink WHILE invalid, update AFTER shrink loop
Shortest: shrink WHILE valid, update INSIDE shrink loop (before shrinking)
```

### Mistake 3: Forgetting to handle map.erase when count hits 0
```
WRONG: freq[s[left]] -= 1; left += 1
RIGHT: freq[s[left]] -= 1; if freq[s[left]] == 0: del freq[s[left]]; left += 1
       (otherwise len(freq) stays inflated with zero-count entries)
```

### Mistake 4: Using sliding window with negative numbers
```
WRONG: Standard shrink logic with negative numbers (sum can decrease on expansion!)
RIGHT: Use prefix sum + monotonic deque (LC 862 pattern)
```

### Mistake 5: Confusing "at most K" with "exactly K"
```
exactly(K) subarrays = atMost(K) - atMost(K-1)
This works because atMost is the natural sliding window condition
```

---

## Interview Tips

### 1. State the invariant out loud
"My window maintains the invariant that [condition]. I expand right to explore, and shrink left to restore the invariant."

### 2. Clarify what "valid" means
Before coding, explicitly state: "A valid window is one where [constraint is satisfied]."

### 3. Verify O(n) claim
"Each element enters the window once (right pointer) and leaves once (left pointer), so total operations are O(2n) = O(n)."

### 4. Handle edge cases
- Empty string/array
- k > array length
- All elements same
- Single element

### 5. The counting trick
When counting subarrays: "For each valid window [left, right], the number of valid subarrays ending at right is `right - left + 1`."

---

## Pattern Recognition Cheat Sheet

| Problem asks for... | Technique |
|---|---|
| Longest substring with constraint | Variable window (shrink when invalid) |
| Shortest subarray with condition | Variable window (shrink while valid) |
| Number of subarrays with exactly K | atMost(K) - atMost(K-1) |
| Fixed-size window max/min | Monotonic deque |
| Anagram/permutation detection | Fixed window + frequency matching |
| Max sum of k elements | Fixed window |
| Contains duplicate within distance k | Fixed window + set/map |
