# Monotonic Stack - Visual Walkthroughs

## Walkthrough 1: Next Greater Element

Array: [2, 1, 2, 4, 3]
Stack type: Decreasing (stores indices)

```
Step 1: i=0, val=2
  Stack: []  → push 0
  Stack: [0(2)]

Step 2: i=1, val=1
  1 < 2? No pop
  Stack: [0(2)] → push 1
  Stack: [0(2), 1(1)]

Step 3: i=2, val=2
  2 > 1? YES → pop 1, result[1] = 2
  2 > 2? No (not strictly greater)
  Stack: [0(2)] → push 2
  Stack: [0(2), 2(2)]

Step 4: i=3, val=4
  4 > 2? YES → pop 2, result[2] = 4
  4 > 2? YES → pop 0, result[0] = 4
  Stack: [] → push 3
  Stack: [3(4)]

Step 5: i=4, val=3
  3 < 4? No pop
  Stack: [3(4)] → push 4
  Stack: [3(4), 4(3)]

Remaining in stack: result[3] = -1, result[4] = -1

Result: [4, 2, 4, -1, -1]
```

---

## Walkthrough 2: Largest Rectangle in Histogram

Heights: [2, 1, 5, 6, 2, 3]
Stack type: Increasing (stores indices)

```
Step 1: i=0, h=2
  Stack: [] → push 0
  Stack: [0(2)]

Step 2: i=1, h=1
  1 < 2? POP index 0:
    height = 2, width = 1 (stack empty, so width = i = 1)
    area = 2*1 = 2
  Stack: [] → push 1
  Stack: [1(1)]

Step 3: i=2, h=5
  5 > 1? No pop → push 2
  Stack: [1(1), 2(5)]

Step 4: i=3, h=6
  6 > 5? No pop → push 3
  Stack: [1(1), 2(5), 3(6)]

Step 5: i=4, h=2
  2 < 6? POP index 3:
    height = 6, width = 4 - 2 - 1 = 1
    area = 6*1 = 6
  2 < 5? POP index 2:
    height = 5, width = 4 - 1 - 1 = 2
    area = 5*2 = 10  ★ max so far
  2 > 1? No pop → push 4
  Stack: [1(1), 4(2)]

Step 6: i=5, h=3
  3 > 2? No pop → push 5
  Stack: [1(1), 4(2), 5(3)]

Sentinel: i=6, h=0 (flush remaining)
  0 < 3? POP index 5:
    height = 3, width = 6 - 4 - 1 = 1, area = 3
  0 < 2? POP index 4:
    height = 2, width = 6 - 1 - 1 = 4, area = 8
  0 < 1? POP index 1:
    height = 1, width = 6 (stack empty), area = 6

Maximum area = 10
```

---

## Walkthrough 3: Trapping Rain Water

Heights: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]
Stack type: Decreasing (stores indices)

```
i=0, h=0: push 0. Stack: [0(0)]
i=1, h=1: h > h[0]=0
  POP 0: bottom=0, stack empty → break (no left wall)
  push 1. Stack: [1(1)]
i=2, h=0: push 2. Stack: [1(1), 2(0)]
i=3, h=2: h > h[2]=0
  POP 2: bottom=0, left wall=h[1]=1, right wall=h[3]=2
    water height = min(1,2) - 0 = 1
    width = 3 - 1 - 1 = 1
    water += 1*1 = 1
  h > h[1]=1? YES
  POP 1: bottom=1, stack empty → break
  push 3. Stack: [3(2)]
i=4, h=1: push 4. Stack: [3(2), 4(1)]
i=5, h=0: push 5. Stack: [3(2), 4(1), 5(0)]
i=6, h=1: h > h[5]=0
  POP 5: bottom=0, left=h[4]=1, right=h[6]=1
    water height = min(1,1) - 0 = 1
    width = 6 - 4 - 1 = 1
    water += 1*1 = 1  (total: 2)
  h >= h[4]=1? No (equal, not greater)
  push 6. Stack: [3(2), 4(1), 6(1)]
i=7, h=3: h > h[6]=1
  POP 6: bottom=1, left=h[4]=1, right=h[7]=3
    water height = min(1,3) - 1 = 0 → no water
  POP 4: bottom=1, left=h[3]=2, right=h[7]=3
    water height = min(2,3) - 1 = 1
    width = 7 - 3 - 1 = 3
    water += 1*3 = 3  (total: 5)
  POP 3: bottom=2, stack empty → break
  push 7. Stack: [7(3)]
i=8, h=2: push. Stack: [7(3), 8(2)]
i=9, h=1: push. Stack: [7(3), 8(2), 9(1)]
i=10, h=2: h > h[9]=1
  POP 9: bottom=1, left=h[8]=2, right=h[10]=2
    water height = min(2,2) - 1 = 1
    width = 10 - 8 - 1 = 1
    water += 1*1 = 1  (total: 6)
  h >= h[8]=2? Equal, no pop
  push 10. Stack: [7(3), 8(2), 10(2)]
i=11, h=1: push. Stack: [7(3), 8(2), 10(2), 11(1)]

Total water = 6
```

---

## Walkthrough 4: Sum of Subarray Minimums

Array: [3, 1, 2, 4]
Goal: For each element, count subarrays where it's the minimum.

```
PSE (previous smaller, strictly <):
  i=0: stack empty → left[0] = 0+1 = 1
  i=1: pop 0 (3>=1) → stack empty → left[1] = 1+1 = 2
  i=2: 1 < 2, no pop → left[2] = 2 - 1 = 1
  i=3: 2 < 4, no pop → left[3] = 3 - 2 = 1

NSE (next smaller, strictly <):
  i=3: stack empty → right[3] = 4-3 = 1
  i=2: 4 > 2, pop 3 → stack empty → right[2] = 4-2 = 2
       Wait, let me redo right-to-left:
  
  Process right to left:
  i=3: stack empty → right[3] = 4-3 = 1. push 3
  i=2: arr[3]=4 > arr[2]=2? pop 3 → stack empty → right[2] = 4-2 = 2. push 2
       Wait — for NSE we pop elements GREATER than current.
  
  Let me use the standard approach:
  
NSE (next smaller or equal, using > to handle duplicates):
  Right to left, increasing stack, pop when stack.top() > current:
  i=3: stack empty → right[3] = 4-3 = 1. push 3.
  i=2: arr[3]=4 > arr[2]=2? YES pop → stack empty → right[2] = 4-2 = 2. push 2.
  i=1: arr[2]=2 > arr[1]=1? YES pop → stack empty → right[1] = 4-1 = 3. push 1.
  i=0: arr[1]=1 > arr[0]=3? NO → right[0] = 1-0 = 1. push 0.

Results:
  left = [1, 2, 1, 1]
  right = [1, 3, 2, 1]

Contributions:
  arr[0]=3: 3 * 1 * 1 = 3
  arr[1]=1: 1 * 2 * 3 = 6
  arr[2]=2: 2 * 1 * 2 = 4
  arr[3]=4: 4 * 1 * 1 = 4
  
Total = 3 + 6 + 4 + 4 = 17

Verify: All subarrays and their mins:
  [3]=3, [1]=1, [2]=2, [4]=4
  [3,1]=1, [1,2]=1, [2,4]=2
  [3,1,2]=1, [1,2,4]=1
  [3,1,2,4]=1
  Sum = 3+1+2+4+1+1+2+1+1+1 = 17 ✓
```

---

## Walkthrough 5: 132 Pattern

Array: [3, 1, 4, 2]
Goal: Find i < j < k with nums[i] < nums[k] < nums[j]

```
Traverse right to left, decreasing stack, track "third" (nums[k] candidate):

i=3, val=2:
  Stack: [] → push 2
  Stack: [2], third = Integer.MIN_VALUE

i=2, val=4:
  4 > 2? YES → pop 2, third = max(Integer.MIN_VALUE, 2) = 2
  Stack: [] → push 4
  Stack: [4], third = 2

i=1, val=1:
  Check: 1 < third(2)? YES → FOUND! Return true.

Pattern found: nums[1]=1 < nums[3]=2 < nums[2]=4
             (index 1 < index 2 < index 3, value: 1 < 2 < 4)
```

---

## Key Visualization Rules

1. **Draw the stack vertically** — bottom at the bottom, top at the top
2. **Show the invariant** — arrow indicating increasing/decreasing direction
3. **Circle the answer moment** — when pop happens, that's when answers are determined
4. **Track both sides** — popped element gets answer from BOTH the incoming element AND the element below

```
DECREASING STACK:         INCREASING STACK:
    ┌───┐                     ┌───┐
    │ 2 │ ← top (smallest)   │ 8 │ ← top (largest)
    ├───┤                     ├───┤
    │ 5 │                     │ 5 │
    ├───┤                     ├───┤
    │ 8 │ ← bottom (largest) │ 2 │ ← bottom (smallest)
    └───┘                     └───┘
```
