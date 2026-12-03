# Prefix Sum - Common Variations & Tricks

## Trick 1: Prefix XOR

```python
# XOR has the same "prefix cancellation" property as addition:
# XOR(l, r) = prefixXOR[r+1] ^ prefixXOR[l]
# Because x ^ x = 0 (self-cancellation)

prefixXOR = [0] * (n + 1)
for i in range(n):
    prefixXOR[i + 1] = prefixXOR[i] ^ nums[i]
xorRange = prefixXOR[r + 1] ^ prefixXOR[l]
```

## Trick 2: Prefix Product (with zeros handling)

```python
# For product queries, zeros need special handling:
# Option 1: Track count of zeros in each prefix
# Option 2: Use log for non-zero, track zeros separately

# Simpler: suffix and prefix product (LC 238 approach)
```

## Trick 3: Handling Negative Modulo

```python
# In C++/Java, -7 % 5 = -2, but we want 3
# In Python, -7 % 5 is already 3 (result takes the sign of the divisor),
# but the explicit form is still handy when porting
def safeMod(a: int, k: int) -> int:
    return ((a % k) + k) % k
```

## Trick 4: Prefix Sum of Prefix Sums

For problems needing sum of all subarray sums in a range (LC 2281):
```python
# prefix[i] = sum of nums[0..i-1]
# prefixOfPrefix[i] = sum of prefix[0..i-1]
# Sum of all subarray sums starting at index l and ending at or before r:
#   = prefixOfPrefix[r+1] - prefixOfPrefix[l] - prefix[l] * (r - l + 1)
# (This formula powers "Sum of Total Strength of Wizards")
```

## Trick 5: 2D Prefix Sum Inclusion-Exclusion

```
To remember the formula, visualize:

+--------+--------+
|   A    |   B    |
|        |        |
+--------+--------+
|   C    | TARGET |
|        |        |
+--------+--------+

sum(TARGET) = sum(A+B+C+TARGET) - sum(A+B) - sum(A+C) + sum(A)
            = prefix[r2+1][c2+1] - prefix[r1][c2+1] - prefix[r2+1][c1] + prefix[r1][c1]
```

## Trick 6: Difference Array for Range Updates

```python
# Inverse of prefix sum: if prefix sum converts point values to cumulative,
# difference array converts range updates to point updates.

# Range [l, r] += val:
diff[l] += val
diff[r + 1] -= val

# Final values = prefix sum of diff
# Works because prefix sum of [0..0..val..0..0..-val..0..0]
#                                   l           r+1
# gives [0..0..val..val..val..0..0]
```

## Trick 7: Counting with First Occurrence vs All Occurrences

```python
# LONGEST subarray with sum = k → store FIRST occurrence only
if prefix not in first:
    first[prefix] = i
# length = i - first[prefix - k]

# COUNT subarrays with sum = k → store ALL occurrences (count)
count[prefix] += 1  # count is a defaultdict(int) / Counter
# result += count[prefix - k]
```

## Trick 8: Transform Array Before Prefix Sum

Common transforms:
```python
# Equal 0s and 1s → replace 0 with -1, find sum = 0
# More odds than evens → replace even with -1, odd with +1
# Character matching → +1 for match, -1 for mismatch
```

## Trick 9: 2D Difference Array

```python
# For rectangular range updates:
def rangeUpdate(diff: list[list[int]], r1: int, c1: int, r2: int, c2: int, val: int) -> None:
    diff[r1][c1] += val
    diff[r1][c2 + 1] -= val
    diff[r2 + 1][c1] -= val
    diff[r2 + 1][c2 + 1] += val
# Reconstruct by running 2D prefix sum on the diff array
```

## Trick 10: Prefix Sum as Coordinate Compression

```python
# "How many elements up to index i satisfy property?"
# Build prefix count array, then range query for count in [l, r]
# count(l, r) = prefixCount[r+1] - prefixCount[l]
```

## Quick Reference

| Variant | Formula | Use Case |
|---------|---------|----------|
| 1D sum | `prefix[r+1] - prefix[l]` | Range sum |
| 2D sum | `p[r2+1][c2+1] - p[r1][c2+1] - p[r2+1][c1] + p[r1][c1]` | Submatrix sum |
| Difference array | `diff[l]++, diff[r+1]--` | Range update |
| Prefix XOR | `prefix[r+1] ^ prefix[l]` | Range XOR |
| Count sum=k | `result += count[prefix - k]` | Subarray counting |
| Longest sum=k | `result = max(result, i - first[prefix-k])` | Longest subarray |
| Divisible by k | `result += count[prefix % k]` | Divisibility |
