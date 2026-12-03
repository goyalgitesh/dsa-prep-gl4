# Two Heaps - Visual Walkthroughs

## Walkthrough 1: Find Median from Data Stream

**Operations**: addNum(1), addNum(2), findMedian(), addNum(3), findMedian()

```
addNum(1):
  lo.push(1) → lo=[1], hi=[]
  hi.push(lo.top()=1) → lo=[], hi=[1]
  hi.size() > lo.size() → lo.push(hi.top()=1) → lo=[1], hi=[]
  State: lo=[1], hi=[]

addNum(2):
  lo.push(2) → lo=[2,1], hi=[]
  hi.push(lo.top()=2) → lo=[1], hi=[2]
  hi.size() == lo.size(), ok
  State: lo=[1], hi=[2]

findMedian():
  lo.size() == hi.size() → (lo.top() + hi.top()) / 2 = (1+2)/2 = 1.5

addNum(3):
  lo.push(3) → lo=[3,1], hi=[2]
  hi.push(lo.top()=3) → lo=[1], hi=[2,3]
  hi.size() > lo.size() → lo.push(hi.top()=2) → lo=[2,1], hi=[3]
  State: lo=[2,1], hi=[3]  (lo.top()=2)

findMedian():
  lo.size() > hi.size() → lo.top() = 2
```

---

## Walkthrough 2: IPO (Maximize Capital)

**Input**: `k=2, w=0, profits=[1,2,3], capital=[0,1,1]`

```
Projects sorted by capital: [(0,1), (1,2), (1,3)]

Round 1: w=0
  Release: capital[0]=0 <= w=0 → available.push(profit=1)
  Release: capital[1]=1 > 0 → stop
  Pick best: profit=1. w = 0+1 = 1
  available=[], i=1

Round 2: w=1
  Release: capital[1]=1 <= w=1 → available.push(profit=2)
  Release: capital[2]=1 <= w=1 → available.push(profit=3)
  Pick best: profit=3. w = 1+3 = 4
  available=[2], i=3

Answer: w = 4
```

---

## Walkthrough 3: Task Scheduler

**Input**: `tasks = ['A','A','A','B','B','B']`, `n=2`

```
Frequencies: A=3, B=3. Max-heap: [3, 3]

time=1: pop A(3→2). cooldown: {A:2, available_at:3}. pq=[3]
time=2: pop B(3→2). cooldown: {A:2@3, B:2@4}. pq=[]
time=3: idle (pq empty, but A available now). 
  Actually: at time=3, A's cooldown expires → push A:2. pop A(2→1). cooldown: {B:2@4, A:1@5}. pq=[]
time=4: B available → push B:2. pop B(2→1). cooldown: {A:1@5, B:1@6}. pq=[]
time=5: A available → push A:1. pop A(1→0). cooldown: {B:1@6}. pq=[]
time=6: B available → push B:1. pop B(1→0). Done!

Schedule: A B _ A B A B → but wait, with n=2 that's A B idle A B A B = 7? 
Actually: A B idle A B idle A B = 8.

Correct answer: 8 (or the formula: (maxFreq-1)*(n+1) + countOfMax = 2*3 + 2 = 8)
```

---

## Walkthrough 4: Course Schedule III

**Input**: `courses = [[100,200],[200,1300],[1000,1250],[2000,3200]]`

```
Sorted by deadline: [[100,200],[1000,1250],[200,1300],[2000,3200]]

Process [100,200]: time=100. pq=[100]. time <= deadline ✓
Process [1000,1250]: time=1100. pq=[1000,100]. time <= 1250 ✓
Process [200,1300]: time=1300. pq=[1000,200,100]. time=1300 <= 1300 ✓
Process [2000,3200]: time=3300. pq=[2000,1000,200,100]. time=3300 > 3200 ✗
  Drop largest: remove 2000. time=3300-2000=1300. 
  Add 2000: time=1300+2000=3300 > 3200 ✗ (Wait, we're replacing the course)
  
  Actually: time=1300+2000=3300 > 3200, so take this course and drop the longest:
  pq.top()=2000 > current duration=2000? Equal, so no benefit. 
  Actually pq=[1000,200,100], time=1300. Add 2000: time=3300. 
  3300 > 3200: drop max=2000. time=3300-2000=1300. pq=[1000,200,100]. 
  Same as before (didn't take it). 
  
  Hmm, let me redo: pq.top()=1000. time+2000=3300>3200.
  Since 2000 > pq.top()=1000, we DON'T swap (would make things worse). 
  
  Actually the algorithm: add unconditionally, then if over deadline, remove largest:
  time=1300+2000=3300. 3300>3200. pq=[2000,1000,200,100]. Remove 2000. time=1300.
  pq=[1000,200,100]. 

Answer: 3 courses taken.
```

---

## Walkthrough 5: Merge K Sorted Lists

**Input**: `lists = [[1,4,5],[1,3,4],[2,6]]`

```
Initial heap (min): {1→list0, 1→list1, 2→list2}

Pop 1(list0): result=[1]. Push 4(list0). Heap: {1→list1, 2→list2, 4→list0}
Pop 1(list1): result=[1,1]. Push 3(list1). Heap: {2→list2, 3→list1, 4→list0}
Pop 2(list2): result=[1,1,2]. Push 6(list2). Heap: {3→list1, 4→list0, 6→list2}
Pop 3(list1): result=[1,1,2,3]. Push 4(list1). Heap: {4→list0, 4→list1, 6→list2}
Pop 4(list0): result=[1,1,2,3,4]. Push 5(list0). Heap: {4→list1, 5→list0, 6→list2}
Pop 4(list1): result=[1,1,2,3,4,4]. list1 done. Heap: {5→list0, 6→list2}
Pop 5(list0): result=[1,1,2,3,4,4,5]. list0 done. Heap: {6→list2}
Pop 6(list2): result=[1,1,2,3,4,4,5,6]. list2 done. Heap: {}

Answer: 1→1→2→3→4→4→5→6
```
