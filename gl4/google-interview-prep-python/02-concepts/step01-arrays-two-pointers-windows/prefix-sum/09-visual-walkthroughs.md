# Prefix Sum - Visual Walkthroughs

## Walkthrough 1: Subarray Sum Equals K (LC 560)

**Input**: `nums = [1, 1, 1]`, `k = 2`

```
count = {0: 1}, prefix = 0, result = 0

i=0: prefix = 1. Look for 1-2 = -1 in count → 0 hits. count = {0:1, 1:1}
i=1: prefix = 2. Look for 2-2 = 0 in count → 1 hit! result=1. count = {0:1, 1:1, 2:1}
i=2: prefix = 3. Look for 3-2 = 1 in count → 1 hit! result=2. count = {0:1, 1:1, 2:1, 3:1}

Answer: 2 (subarrays [1,1] at indices 0-1 and 1-2)
```

---

## Walkthrough 2: 2D Prefix Sum Construction

**Input Matrix**:
```
3  0  1  4  2
5  6  3  2  1
1  2  0  1  5
4  1  0  1  7
2  3  4  2  2
```

**Prefix[i][j]** = sum of submatrix (0,0) to (i-1,j-1):
```
prefix[2][3] = sum of:     prefix uses inclusion-exclusion:
  3  0  1                  prefix[2][3] = matrix[1][2] + prefix[1][3] + prefix[2][2] - prefix[1][2]
  5  6  3                            = 3 + (3+0+1) + (3+0+5+6) - (3+0)
= 3+0+1+5+6+3 = 18                  = 3 + 4 + 14 - 3 = 18 ✓
```

**Query: sumRegion(2,1,4,3)**
```
= prefix[5][4] - prefix[2][4] - prefix[5][1] - prefix[2][1]
         ↑             ↑             ↑             ↑
    full rect     top strip     left strip   add back corner
```

---

## Walkthrough 3: Difference Array (Corporate Flight Bookings)

**Input**: `bookings = [[1,2,10],[2,3,20],[2,5,25]]`, `n = 5`

```
Initialize diff = [0, 0, 0, 0, 0, 0] (size n+1)

Booking [1,2,10]: diff[0] += 10, diff[2] -= 10
  diff = [10, 0, -10, 0, 0, 0]

Booking [2,3,20]: diff[1] += 20, diff[3] -= 20
  diff = [10, 20, -10, -20, 0, 0]

Booking [2,5,25]: diff[1] += 25, diff[5] -= 25
  diff = [10, 45, -10, -20, 0, -25]

Reconstruct (running sum):
  result[0] = 10
  result[1] = 10 + 45 = 55
  result[2] = 55 + (-10) = 45
  result[3] = 45 + (-20) = 25
  result[4] = 25 + 0 = 25

Answer: [10, 55, 45, 25, 25]
```

---

## Walkthrough 4: Contiguous Array (LC 525)

**Input**: `nums = [0, 1, 0, 0, 1, 1, 0]` → transform 0→-1: `[-1, 1, -1, -1, 1, 1, -1]`

```
Find longest subarray with sum = 0. Store FIRST occurrence of each prefix.

first = {0: -1}  (empty prefix at index -1)

i=0: prefix = -1. Not in first → first[-1] = 0
i=1: prefix = 0. In first at -1! length = 1-(-1) = 2. result=2
i=2: prefix = -1. In first at 0! length = 2-0 = 2. result=2
i=3: prefix = -2. Not in first → first[-2] = 3
i=4: prefix = -1. In first at 0! length = 4-0 = 4. result=4
i=5: prefix = 0. In first at -1! length = 5-(-1) = 6. result=6
i=6: prefix = -1. In first at 0! length = 6-0 = 6. result=6

Answer: 6 (subarray [1,0,0,1,1,0] has 3 zeros and 3 ones)
```

---

## Walkthrough 5: Subarray Sums Divisible by K (LC 974)

**Input**: `nums = [4, 5, 0, -2, -3, 1]`, `k = 5`

```
count = {0: 1}, prefix = 0, result = 0

i=0: prefix = 4. mod = 4. count[4]=0. result+=0. count={0:1, 4:1}
i=1: prefix = 9. mod = 4. count[4]=1. result+=1. count={0:1, 4:2}
i=2: prefix = 9. mod = 4. count[4]=2. result+=2. count={0:1, 4:3}
i=3: prefix = 7. mod = 2. count[2]=0. result+=0. count={0:1, 4:3, 2:1}
i=4: prefix = 4. mod = 4. count[4]=3. result+=3. count={0:1, 4:4, 2:1}
i=5: prefix = 5. mod = 0. count[0]=1. result+=1. count={0:2, 4:4, 2:1}

Total result = 0+1+2+0+3+1 = 7 ✓

Subarrays: [4,5,0,-2,-3,1], [5], [5,0], [5,0,-2,-3], [0], [0,-2,-3], [-2,-3]
```
