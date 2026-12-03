# Prefix Sum - Fundamentals

## What is a Prefix Sum?

A prefix sum array stores cumulative sums: `prefix[i] = sum of arr[0..i-1]`. This allows computing any subarray sum in O(1): `sum(arr[l..r]) = prefix[r+1] - prefix[l]`.

## Core Insight

> **Prefix sums trade O(n) preprocessing for O(1) range queries. The key identity is: `sum(l, r) = prefix[r+1] - prefix[l]`.**

## Template 1: 1D Prefix Sum

```cpp
vector<long> buildPrefix(vector<int>& nums) {
    int n = nums.size();
    vector<long> prefix(n + 1, 0);
    for (int i = 0; i < n; i++)
        prefix[i + 1] = prefix[i] + nums[i];
    return prefix;
}

// Query: sum of nums[l..r]
long rangeSum(vector<long>& prefix, int l, int r) {
    return prefix[r + 1] - prefix[l];
}
```

## Template 2: 2D Prefix Sum

```cpp
vector<vector<int>> build2DPrefix(vector<vector<int>>& matrix) {
    int m = matrix.size(), n = matrix[0].size();
    vector<vector<int>> prefix(m + 1, vector<int>(n + 1, 0));
    for (int i = 1; i <= m; i++)
        for (int j = 1; j <= n; j++)
            prefix[i][j] = matrix[i-1][j-1] + prefix[i-1][j] 
                         + prefix[i][j-1] - prefix[i-1][j-1];
    return prefix;
}

// Query: sum of submatrix (r1,c1) to (r2,c2) inclusive
int regionSum(vector<vector<int>>& prefix, int r1, int c1, int r2, int c2) {
    return prefix[r2+1][c2+1] - prefix[r1][c2+1] - prefix[r2+1][c1] + prefix[r1][c1];
}
```

## Template 3: Difference Array

```cpp
// Apply multiple range updates [l, r] += val in O(1) each, then reconstruct
vector<int> diff(n + 1, 0);

void rangeAdd(vector<int>& diff, int l, int r, int val) {
    diff[l] += val;
    diff[r + 1] -= val;
}

vector<int> reconstruct(vector<int>& diff, int n) {
    vector<int> result(n);
    result[0] = diff[0];
    for (int i = 1; i < n; i++)
        result[i] = result[i-1] + diff[i];
    return result;
}
```

## Template 4: Prefix XOR

```cpp
vector<int> buildPrefixXOR(vector<int>& nums) {
    int n = nums.size();
    vector<int> prefix(n + 1, 0);
    for (int i = 0; i < n; i++)
        prefix[i + 1] = prefix[i] ^ nums[i];
    return prefix;
}
// XOR of nums[l..r] = prefix[r+1] ^ prefix[l]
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

```cpp
// prefix[j] - prefix[i] = k → prefix[j] - k = prefix[i]
// For each j, count how many previous prefix[i] == prefix[j] - k
int subarraySum(vector<int>& nums, int k) {
    unordered_map<int, int> count;
    count[0] = 1; // empty prefix
    int prefix = 0, result = 0;
    for (int num : nums) {
        prefix += num;
        result += count[prefix - k];
        count[prefix]++;
    }
    return result;
}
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
