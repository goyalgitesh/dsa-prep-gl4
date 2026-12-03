# Two Pointers - Visual Walkthroughs

## Walkthrough 1: Two Sum II (Sorted Array)

**Input**: `numbers = [2, 7, 11, 15]`, `target = 9`

```
Step 1: left=0, right=3. sum = 2+15 = 17 > 9 → right--
  [2, 7, 11, 15]
   L           R

Step 2: left=0, right=2. sum = 2+11 = 13 > 9 → right--
  [2, 7, 11, 15]
   L       R

Step 3: left=0, right=1. sum = 2+7 = 9 == target ✓ → return {1, 2}
  [2, 7, 11, 15]
   L   R

Answer: [1, 2] (1-indexed)
```

---

## Walkthrough 2: 3Sum

**Input**: `nums = [-1, 0, 1, 2, -1, -4]`

```
After sorting: [-4, -1, -1, 0, 1, 2]

i=0, nums[i]=-4, target=4, left=1, right=5:
  sum = -1+2 = 1 < 4 → left++
  sum = -1+2 = 1 < 4 → left++
  sum = 0+2 = 2 < 4 → left++
  sum = 1+2 = 3 < 4 → left++
  left >= right → done with i=0

i=1, nums[i]=-1, target=1, left=2, right=5:
  sum = -1+2 = 1 == 1 ✓ → result: [-1,-1,2]
  Skip dup left (none), skip dup right (none)
  left=3, right=4
  sum = 0+1 = 1 == 1 ✓ → result: [-1,0,1]
  left=4, right=3 → done

i=2, nums[i]=-1 == nums[1] → SKIP (duplicate)

i=3, nums[i]=0, target=0, left=4, right=5:
  sum = 1+2 = 3 > 0 → right--
  left >= right → done

Answer: [[-1,-1,2], [-1,0,1]]
```

---

## Walkthrough 3: Container With Most Water

**Input**: `height = [1, 8, 6, 2, 5, 4, 8, 3, 7]`

```
Step 1: L=0, R=8. area = min(1,7)×8 = 8. height[L]=1 < height[R]=7 → L++
  [1, 8, 6, 2, 5, 4, 8, 3, 7]
   L                          R    area=8

Step 2: L=1, R=8. area = min(8,7)×7 = 49. height[L]=8 > height[R]=7 → R--
   [1, 8, 6, 2, 5, 4, 8, 3, 7]
       L                    R      area=49 ★ best so far

Step 3: L=1, R=7. area = min(8,3)×6 = 18. height[R]=3 < 8 → R--
       L                 R                  area=18

Step 4: L=1, R=6. area = min(8,8)×5 = 40. height[L]==height[R] → R--
       L              R                     area=40

Step 5: L=1, R=5. area = min(8,4)×4 = 16. R-- 
Step 6: L=1, R=4. area = min(8,5)×3 = 15. R--
Step 7: L=1, R=3. area = min(8,2)×2 = 4.  R--
Step 8: L=1, R=2. area = min(8,6)×1 = 6.  R--
  L >= R → done

Answer: 49
```

---

## Walkthrough 4: Dutch National Flag (Sort Colors)

**Input**: `nums = [2, 0, 2, 1, 1, 0]`

```
low=0, mid=0, high=5

mid=0: nums[0]=2 → swap(nums[0], nums[5]), high--
  [0, 0, 2, 1, 1, 2]   low=0, mid=0, high=4
   M              H
   L

mid=0: nums[0]=0 → swap(nums[0], nums[0]), low++, mid++
  [0, 0, 2, 1, 1, 2]   low=1, mid=1, high=4
      M           H
      L

mid=1: nums[1]=0 → swap(nums[1], nums[1]), low++, mid++
  [0, 0, 2, 1, 1, 2]   low=2, mid=2, high=4
         M        H
         L

mid=2: nums[2]=2 → swap(nums[2], nums[4]), high--
  [0, 0, 1, 1, 2, 2]   low=2, mid=2, high=3
         M     H
         L

mid=2: nums[2]=1 → mid++
  [0, 0, 1, 1, 2, 2]   low=2, mid=3, high=3
            M  H
         L

mid=3: nums[3]=1 → mid++
  [0, 0, 1, 1, 2, 2]   low=2, mid=4, high=3
               H M
         L

mid > high → done!
Result: [0, 0, 1, 1, 2, 2] ✓
```

---

## Walkthrough 5: Linked List Cycle II (Find Cycle Start)

**Input**: `1 → 2 → 3 → 4 → 5 → 3` (cycle at node 3)

```
Phase 1: Detect cycle (fast=2x, slow=1x)
  Step 1: slow=2, fast=3
  Step 2: slow=3, fast=5
  Step 3: slow=4, fast=4  ← MEET! (both at node 4)

Phase 2: Find cycle start
  Reset slow to head. Both move 1 step at a time.
  slow=1, fast=4
  Step 1: slow=2, fast=5
  Step 2: slow=3, fast=3  ← MEET! → cycle starts at node 3 ✓

Math verification:
  a (distance to cycle start) = 2 (nodes 1→2→3)
  Cycle length = 3 (nodes 3→4→5→3)
  They meet at node 4, which is 1 step into cycle
  From meeting point, 2 more steps reach cycle start (4→5→3)
  From head, 2 steps also reach cycle start (1→2→3) ✓
```
