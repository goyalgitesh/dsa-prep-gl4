# Binary Search - Visual Walkthroughs

## Walkthrough 1: Lower Bound (Search Insert Position)

**Input**: `nums = [1, 3, 5, 6]`, `target = 5`

```
Initial: lo=0, hi=4

Iteration 1: mid = 2, nums[2]=5 >= 5 → hi = 2
  [1, 3, 5, 6]
   lo       hi
         ^mid

Iteration 2: lo=0, hi=2, mid=1, nums[1]=3 < 5 → lo = 2
  [1, 3, 5, 6]
   lo    hi
      ^mid

Termination: lo=2, hi=2 → return 2 ✓
```

**Input**: `nums = [1, 3, 5, 6]`, `target = 2`

```
Initial: lo=0, hi=4

Iteration 1: mid=2, nums[2]=5 >= 2 → hi = 2
  [1, 3, 5, 6]
   lo       hi
         ^mid

Iteration 2: lo=0, hi=2, mid=1, nums[1]=3 >= 2 → hi = 1
  [1, 3, 5, 6]
   lo hi
      ^mid

Iteration 3: lo=0, hi=1, mid=0, nums[0]=1 < 2 → lo = 1
  [1, 3, 5, 6]
   lo
   hi
   ^mid

Termination: lo=1, hi=1 → return 1 ✓ (insert before 3)
```

---

## Walkthrough 2: Search in Rotated Sorted Array

**Input**: `nums = [4, 5, 6, 7, 0, 1, 2]`, `target = 0`

```
Initial: lo=0, hi=6

Iteration 1: mid=3, nums[3]=7 ≠ 0
  nums[0]=4 <= nums[3]=7 → left half [4,5,6,7] is sorted
  target=0 not in [4,7] → search right: lo = 4
  [4, 5, 6, 7, 0, 1, 2]
                lo       hi
            ^mid

Iteration 2: lo=4, hi=6, mid=5, nums[5]=1 ≠ 0
  nums[4]=0 <= nums[5]=1 → left half [0,1] is sorted
  target=0 in [0,1] → search left: hi = 4
  [4, 5, 6, 7, 0, 1, 2]
                lo hi
                   ^mid

Iteration 3: lo=4, hi=4, mid=4, nums[4]=0 == 0 → return 4 ✓
```

---

## Walkthrough 3: Koko Eating Bananas (BS on Answer)

**Input**: `piles = [3, 6, 7, 11]`, `h = 8`

```
Search space: lo=1, hi=11 (max pile)

Iteration 1: mid=6
  Hours needed: ceil(3/6)+ceil(6/6)+ceil(7/6)+ceil(11/6) = 1+1+2+2 = 6 <= 8 ✓
  → hi = 6
  Search: [1, 6]

Iteration 2: lo=1, hi=6, mid=3
  Hours: ceil(3/3)+ceil(6/3)+ceil(7/3)+ceil(11/3) = 1+2+3+4 = 10 > 8 ✗
  → lo = 4
  Search: [4, 6]

Iteration 3: lo=4, hi=6, mid=5
  Hours: ceil(3/5)+ceil(6/5)+ceil(7/5)+ceil(11/5) = 1+2+2+3 = 8 <= 8 ✓
  → hi = 5
  Search: [4, 5]

Iteration 4: lo=4, hi=5, mid=4
  Hours: ceil(3/4)+ceil(6/4)+ceil(7/4)+ceil(11/4) = 1+2+2+3 = 8 <= 8 ✓
  → hi = 4
  Search: [4, 4]

Termination: lo=4, hi=4 → return 4 ✓
```

---

## Walkthrough 4: Median of Two Sorted Arrays

**Input**: `nums1 = [1, 3]`, `nums2 = [2]`

```
m=2, n=1, total=3, half=(3+1)/2=2
Binary search on nums1: lo=0, hi=2

Iteration 1: i=1 (take 1 from nums1), j=2-1=1 (take 1 from nums2)
  left1=nums1[0]=1, right1=nums1[1]=3
  left2=nums2[0]=2, right2=Integer.MAX_VALUE

  Check: left1=1 <= right2=∞ ✓ AND left2=2 <= right1=3 ✓
  Valid partition!
  
  Odd total → return max(left1, left2) = max(1, 2) = 2 ✓

Partition visualization:
  nums1: [1 | 3]      left1=1, right1=3
  nums2: [2 | ]       left2=2, right2=∞
  Left half: {1, 2}   Right half: {3}
  Median = max(left) = 2
```

---

## Walkthrough 5: Split Array Largest Sum

**Input**: `nums = [7, 2, 5, 10, 8]`, `k = 2`

```
Search space: lo=10 (max element), hi=32 (total sum)

Iteration 1: mid=21
  Greedy split: [7,2,5] sum=14, [10,8] sum=18 → 2 parts <= 2 ✓
  → hi = 21
  Search: [10, 21]

Iteration 2: lo=10, hi=21, mid=15
  Greedy: [7,2,5] sum=14, [10] sum=10, [8] — wait
  Actually: [7,2,5]=14 ✓, next: 10<=15 ✓, 10+8=18>15 → split
  Parts: [7,2,5], [10,8] → 2 parts, max=18... 
  Recount: [7,2,5]=14<=15 ✓, [10,8]=18>15 ✗, split after 10:
  [7,2,5]=14, [10]=10, [8]=8 → 3 parts > 2 ✗
  → lo = 16
  Search: [16, 21]

Iteration 3: lo=16, hi=21, mid=18
  [7,2,5]=14<=18, 14+10=24>18 → split. [7,2,5]=14
  [10,8]=18<=18 → 1 part. Total: 2 parts ≤ 2 ✓
  → hi = 18
  Search: [16, 18]

Iteration 4: lo=16, hi=18, mid=17
  [7,2,5]=14<=17, 14+10=24>17 → split. [7,2,5]=14
  [10]=10<=17, 10+8=18>17 → split. [10], [8] → 3 parts > 2 ✗
  → lo = 18
  Search: [18, 18]

Termination: return 18 ✓ (split as [7,2,5|10,8] with max sum = 18)
```
