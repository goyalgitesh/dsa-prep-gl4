# Prefix Sum - Problem Solving Framework

## Step-by-Step Decision Process

### Step 1: Identify if Prefix Sum Applies

Ask these questions:
1. Does the problem involve **subarray sums** or range queries?
2. Are there **multiple range queries** on static data?
3. Does the problem involve **multiple range updates**?
4. Can the condition be expressed as `prefix[j] - prefix[i] = something`?
5. Does the problem reduce to "count subarrays with property"?

### Step 2: Determine the Variant

```
Static range queries → Build prefix sum, query O(1)
Count subarrays with sum = k → Prefix + hashmap
Longest subarray with sum = k → Prefix + hashmap (first occurrence)
Divisibility condition → Prefix mod + hashmap
Multiple range updates → Difference array
2D queries → 2D prefix sum
XOR queries → Prefix XOR
```

### Step 3: The Core Identity

```
sum(l, r) = prefix[r+1] - prefix[l]

Rearranged for "sum = k":
prefix[j] - prefix[i] = k
→ prefix[i] = prefix[j] - k
→ For each j, look up how many prefix[i] = prefix[j] - k exist before j
```

---

## Common Mistakes and Fixes

### Mistake 1: Off-by-one in prefix array
```
WRONG: prefix[i] = sum of nums[0..i] (prefix has size n)
RIGHT: prefix[i+1] = sum of nums[0..i] (prefix has size n+1, prefix[0] = 0)
```

### Mistake 2: Forgetting prefix[0] = 0 in hashmap
```
WRONG: unordered_map<int,int> count; // empty
RIGHT: count[0] = 1; // empty prefix exists once (subarray starting from index 0)
```

### Mistake 3: Negative modulo in "divisible by k"
```
WRONG: prefix % k (negative in C++ for negative prefix)
RIGHT: ((prefix % k) + k) % k
```

### Mistake 4: Using prefix sum with negative numbers for shortest subarray
```
WRONG: Sliding window (sum isn't monotonic with negatives)
RIGHT: Prefix sum + monotonic deque (LC 862)
```

### Mistake 5: 2D prefix sum inclusion-exclusion error
```
sum(r1,c1,r2,c2) = prefix[r2+1][c2+1] 
                  - prefix[r1][c2+1] 
                  - prefix[r2+1][c1] 
                  + prefix[r1][c1]    ← ADD back double-subtracted corner
```

---

## Interview Tips

### 1. Recognize the "complement" pattern
"If I fix one endpoint of the subarray and look for the other, what prefix value do I need?"

### 2. State the time trade-off
"I preprocess in O(n) to answer each query in O(1), giving O(n + q) total instead of O(n × q)."

### 3. For 2D problems
Draw the inclusion-exclusion diagram. It's easy to get the signs wrong.

### 4. Difference array recognition
"Multiple range updates + single final read" → difference array. "Single build + multiple range reads" → prefix sum. They're inverses.
