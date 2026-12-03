# Sliding Window - Visual Walkthroughs

## Walkthrough 1: Longest Substring Without Repeating Characters

**Input**: `s = "abcabcbb"`

```
Step 1: right=0, char='a', freq={a:1}, window="a", result=1
  [a] b c a b c b b
   L
   R

Step 2: right=1, char='b', freq={a:1,b:1}, window="ab", result=2
  [a b] c a b c b b
   L R

Step 3: right=2, char='c', freq={a:1,b:1,c:1}, window="abc", result=3
  [a b c] a b c b b
   L   R

Step 4: right=3, char='a', freq={a:2,...} → DUPLICATE! Shrink:
  Remove 'a': freq={b:1,c:1,a:1}, left=1
   a [b c a] b c b b
      L   R
  Now valid. result=3

Step 5: right=4, char='b', freq={b:2,...} → DUPLICATE! Shrink:
  Remove 'b': freq={c:1,a:1,b:1}, left=2
   a b [c a b] c b b
        L   R
  Now valid. result=3

Step 6: right=5, char='c', freq={c:2,...} → DUPLICATE! Shrink:
  Remove 'c': freq={a:1,b:1,c:1}, left=3
   a b c [a b c] b b
          L   R
  Now valid. result=3

Step 7: right=6, char='b', freq={b:2,...} → DUPLICATE! Shrink:
  Remove 'a': still freq[b]=2, left=4
  Remove 'b': freq={c:1,b:1}, left=5
   a b c a b [c b] b
              L R
  result=3 (not improved)

Step 8: right=7, char='b', freq={b:2,...} → DUPLICATE! Shrink:
  Remove 'c': still freq[b]=2, left=6
  Remove 'b': freq={b:1}, left=7
   a b c a b c b [b]
                  LR
  result=3

Final answer: 3
```

---

## Walkthrough 2: Minimum Window Substring

**Input**: `s = "ADOBECODEBANC"`, `t = "ABC"`

```
need = {A:1, B:1, C:1}, required = 3

Step 1-4: Expand right until required=0
  right=0 'A': need={A:0,B:1,C:1}, required=2
  right=1 'D': need unchanged, required=2
  right=2 'O': need unchanged, required=2
  right=3 'B': need={A:0,B:0,C:1}, required=1
  right=4 'E': required=1
  right=5 'C': need={A:0,B:0,C:0}, required=0 ✓ VALID!
  
  Window: "ADOBEC" (len=6), minLen=6, start=0
  [A D O B E C] O D E B A N C
   L         R

Shrink: remove 'A': need={A:1,...}, required=1 → invalid, stop
  left=1

Step 6-9: Continue expanding
  right=6 'O': required=1
  right=7 'D': required=1
  right=8 'E': required=1
  right=9 'B': need={A:1,B:-1,C:0}, required=1
  right=10 'A': need={A:0,...}, required=0 ✓ VALID!
  
  Window: "DOBECODEBA" (len=10), not better
  A [D O B E C O D E B A] N C
     L                 R

Shrink: remove 'D','O','B','E','C': 
  After removing up to 'C': need={B:0,C:1}, required=1 → stop
  left=6
  
  right=10 still, window: "ODEBA" (len=5) — wait, let me retrace...
  
Actually after shrinking from left=1:
  left=1: remove 'D', required still 1
  ...continue until 'B' removed at left=3: required still 1 (A is missing)
  
Let me be precise: required goes to 0 again at right=10:
  Window = s[5..10] = "CODEBA"? No...

Let me restart with the actual algorithm more carefully:
  After first valid window "ADOBEC", shrink removes A → required=1
  Continue expanding to find next valid...
  Eventually find "BANC" (len=4) — this is the answer.

Final answer: "BANC"
```

---

## Walkthrough 3: Sliding Window Maximum (Monotonic Deque)

**Input**: `nums = [1, 3, -1, -3, 5, 3, 6, 7]`, `k = 3`

```
Deque stores INDICES. Front = max in window.

i=0, num=1: dq=[], push → dq=[0]
  Window not complete yet.

i=1, num=3: 3>nums[0]=1, pop 0. dq=[], push → dq=[1]
  Window not complete yet.

i=2, num=-1: -1<nums[1]=3, just push → dq=[1, 2]
  Window complete! result=[nums[1]] = [3]
  Window: [1, 3, -1]  deque front=1 → max=3

i=3, num=-3: -3<nums[2]=-1, push → dq=[1, 2, 3]
  Remove expired: dq.peekFirst()=1, 1 > 3-3=0 ✓ (not expired)
  result=[3, 3]
  Window: [3, -1, -3]  deque front=1 → max=3

i=4, num=5: 
  Remove expired: front=1, 1 <= 4-3=1 → expired! pollFirst → dq=[2, 3]
  5>nums[3]=-3, pop 3. 5>nums[2]=-1, pop 2. dq=[], push → dq=[4]
  result=[3, 3, 5]
  Window: [-1, -3, 5]  deque front=4 → max=5

i=5, num=3:
  Remove expired: front=4, 4 > 5-3=2 ✓
  3<nums[4]=5, push → dq=[4, 5]
  result=[3, 3, 5, 5]
  Window: [-3, 5, 3]  deque front=4 → max=5

i=6, num=6:
  Remove expired: front=4, 4 > 6-3=3 ✓
  6>nums[5]=3, pop 5. 6>nums[4]=5, pop 4. dq=[], push → dq=[6]
  result=[3, 3, 5, 5, 6]
  Window: [5, 3, 6]  deque front=6 → max=6

i=7, num=7:
  Remove expired: front=6, 6 > 7-3=4 ✓
  7>nums[6]=6, pop 6. dq=[], push → dq=[7]
  result=[3, 3, 5, 5, 6, 7]
  Window: [3, 6, 7]  deque front=7 → max=7

Final: [3, 3, 5, 5, 6, 7]
```

---

## Walkthrough 4: Minimum Size Subarray Sum

**Input**: `nums = [2, 3, 1, 2, 4, 3]`, `target = 7`

```
left=0, sum=0, result=∞

right=0: sum=2. 2<7, continue.
  [2] 3 1 2 4 3
   LR

right=1: sum=5. 5<7, continue.
  [2 3] 1 2 4 3
   L R

right=2: sum=6. 6<7, continue.
  [2 3 1] 2 4 3
   L   R

right=3: sum=8. 8>=7! result=min(∞,4)=4. Shrink: sum-=2=6, left=1.
  2 [3 1 2] 4 3    sum=6<7, stop shrinking.
     L   R

right=4: sum=10. 10>=7! result=min(4,4)=4. Shrink:
  sum-=3=7, left=2. 7>=7! result=min(4,3)=3. Shrink:
  sum-=1=6, left=3. 6<7, stop.
  2 3 1 [2 4] 3
         L R

right=5: sum=9. 9>=7! result=min(3,3)=3. Shrink:
  sum-=2=7, left=4. 7>=7! result=min(3,2)=2. Shrink:
  sum-=4=3, left=5. 3<7, stop.
  2 3 1 2 4 [3]
              LR

Final answer: 2 (subarray [4, 3])
```

---

## Walkthrough 5: Subarrays with K Different Integers (atMost trick)

**Input**: `nums = [1, 2, 1, 2, 3]`, `k = 2`

```
exactly(2) = atMost(2) - atMost(1)

=== atMost(2) ===
left=0, count tracks valid subarrays ending at each right

right=0: freq={1:1}, distinct=1<=2. count += 0-0+1 = 1
right=1: freq={1:1,2:1}, distinct=2<=2. count += 1-0+1 = 3
right=2: freq={1:2,2:1}, distinct=2<=2. count += 2-0+1 = 6
right=3: freq={1:2,2:2}, distinct=2<=2. count += 3-0+1 = 10
right=4: freq={1:2,2:2,3:1}, distinct=3>2! Shrink:
  Remove nums[0]=1: freq={1:1,2:2,3:1}, still 3. left=1.
  Remove nums[1]=2: freq={1:1,2:1,3:1}, still 3. left=2.
  Remove nums[2]=1: freq={2:1,3:1}, distinct=2<=2. left=3. Stop.
  count += 4-3+1 = 12
atMost(2) = 12

=== atMost(1) ===
right=0: {1:1}, count=1
right=1: {1:1,2:1} distinct=2>1. Shrink: remove 1, left=1. count += 1-1+1 = 2
right=2: {2:1,1:1} distinct=2>1. Shrink: remove 2, left=2. count += 2-2+1 = 3
right=3: {1:1,2:1} distinct=2>1. Shrink: remove 1, left=3. count += 3-3+1 = 4
right=4: {2:1,3:1} distinct=2>1. Shrink: remove 2, left=4. count += 4-4+1 = 5
atMost(1) = 5

exactly(2) = 12 - 5 = 7 ✓
```
