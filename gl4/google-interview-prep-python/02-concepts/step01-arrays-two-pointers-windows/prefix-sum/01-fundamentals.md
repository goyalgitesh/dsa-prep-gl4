# Prefix Sum - Fundamentals

## What is a Prefix Sum?

A prefix sum array stores cumulative sums: `prefix[i] = sum of arr[0..i-1]`. This allows computing any subarray sum in O(1): `sum(arr[l..r]) = prefix[r+1] - prefix[l]`.

## Core Insight

> **Prefix sums trade O(n) preprocessing for O(1) range queries. The key identity is: `sum(l, r) = prefix[r+1] - prefix[l]`.**

## Template 1: 1D Prefix Sum

```python
def build_prefix(nums: list[int]) -> list[int]:
    n = len(nums)
    prefix = [0] * (n + 1)   # Python ints never overflow, so no wider type is needed
    for i in range(n):
        prefix[i + 1] = prefix[i] + nums[i]
    return prefix


# Query: sum of nums[l..r]
def range_sum(prefix: list[int], l: int, r: int) -> int:
    return prefix[r + 1] - prefix[l]
```

## Template 2: 2D Prefix Sum

```python
def build_2d_prefix(matrix: list[list[int]]) -> list[list[int]]:
    m, n = len(matrix), len(matrix[0])
    prefix = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            prefix[i][j] = (matrix[i - 1][j - 1] + prefix[i - 1][j]
                            + prefix[i][j - 1] - prefix[i - 1][j - 1])
    return prefix


# Query: sum of submatrix (r1,c1) to (r2,c2) inclusive
def region_sum(prefix: list[list[int]], r1: int, c1: int, r2: int, c2: int) -> int:
    return prefix[r2 + 1][c2 + 1] - prefix[r1][c2 + 1] - prefix[r2 + 1][c1] + prefix[r1][c1]
```

## Template 3: Difference Array

```python
# Apply multiple range updates [l, r] += val in O(1) each, then reconstruct
diff = [0] * (n + 1)


def range_add(diff: list[int], l: int, r: int, val: int) -> None:
    diff[l] += val
    diff[r + 1] -= val


def reconstruct(diff: list[int], n: int) -> list[int]:
    result = [0] * n
    result[0] = diff[0]
    for i in range(1, n):
        result[i] = result[i - 1] + diff[i]
    return result
```

## Template 4: Prefix XOR

```python
def build_prefix_xor(nums: list[int]) -> list[int]:
    n = len(nums)
    prefix = [0] * (n + 1)
    for i in range(n):
        prefix[i + 1] = prefix[i] ^ nums[i]
    return prefix
# XOR of nums[l..r] = prefix[r+1] ^ prefix[l]
```

## When to Use - Identification Checklist

1. **"Sum of subarray"** → Direct prefix sum
2. **"Number of subarrays with sum = k"** → Prefix sum + hashmap
3. **"Range sum query"** → Prefix sum for O(1) queries
4. **"Subarray sum divisible by k"** → Prefix sum + modular arithmetic
5. **"Multiple range updates"** → Difference array
6. **"XOR of subarray"** → Prefix XOR
7. **"2D region sum"** → 2D prefix sum

## The "Prefix Sum + HashMap" Pattern

The most important combination: count subarrays with sum = k.

```python
from collections import Counter


# prefix[j] - prefix[i] = k → prefix[j] - k = prefix[i]
# For each j, count how many previous prefix[i] == prefix[j] - k
def subarray_sum(nums: list[int], k: int) -> int:
    count = Counter()   # Counter returns 0 for missing keys without inserting them
    count[0] = 1  # empty prefix
    prefix = result = 0
    for num in nums:
        prefix += num
        result += count[prefix - k]
        count[prefix] += 1
    return result
```

## Time & Space Complexity

| Operation | Time | Space |
|-----------|------|-------|
| Build prefix (1D) | O(n) | O(n) |
| Range query | O(1) | - |
| Build prefix (2D) | O(m×n) | O(m×n) |
| 2D region query | O(1) | - |
| Difference array update | O(1) per update | O(n) |
| Difference array reconstruct | O(n) | - |
