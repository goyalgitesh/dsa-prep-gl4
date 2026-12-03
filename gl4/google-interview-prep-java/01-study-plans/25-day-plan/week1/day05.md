# Day 5 (Sun Aug 16) — Monotonic Stack — 9 problems (weekend)

**Problems:** LC 739, LC 503, LC 84 (**SIM**), LC 907, LC 901, LC 962, LC 1944, LC 402, LC 735
**Read-only:** LC 975, LC 862
**Concepts folder:** `concepts/monotonic-stack/`
**Weekly checkpoint:** after the 9 problems, spend 30 minutes re-deriving the AGAIN pile from Day 1 to Day 4.

Everything today is one algorithm with one or two settings changed. Learn the template first.
Then each problem is a short diff from it.

---

## The one template — next greater element

You have a row of numbers. For each one, you want the position of the first larger number to its
right. A plain double loop is O(n²). The template does it in one pass.

Keep a stack of positions whose answer is still unknown. When a new number arrives, it is the
answer for every unresolved position holding a smaller value. Pop those, record their answer, then
push the new position.

```java
// For every index, the index of the next strictly greater value.
// nextGreaterIndex[i] == -1 means no such value exists.
int[] findNextGreaterIndex(int[] values) {
    final int n = values.length;
    int[] nextGreaterIndex = new int[n];
    Arrays.fill(nextGreaterIndex, -1);
    Deque<Integer> waitingIndices = new ArrayDeque<>();   // indices whose answer is not known yet

    for (int i = 0; i < n; ++i) {
        // values[i] is the first strictly greater value for everything it pops.
        while (!waitingIndices.isEmpty() && values[waitingIndices.peek()] < values[i]) {
            final int resolved = waitingIndices.pop();
            nextGreaterIndex[resolved] = i;      // the answer moment
        }
        waitingIndices.push(i);                  // i now waits for its own answer
    }
    return nextGreaterIndex;                     // leftovers keep -1
}
```

Two facts to state in an interview:

- The stack holds unresolved indices, and their values are non-increasing from bottom to top.
- An index enters the stack once and leaves once. So the nested loop is still O(n) in total.

**Reading the comparison operator.** When the `while` stops, the top is the first value that failed
the pop test. Popping on `<` leaves a `>=` neighbour on top. Popping on `<=` leaves a `>` neighbour.
Write down the neighbour you want, then negate it to get the operator.

**The four settings.** Every problem today changes one or two of these.

| Setting | Options | Where it shows up |
|---|---|---|
| Scan direction | left to right, or right to left | LC 962 and LC 1944 scan right to left |
| Comparison in the `while` | `<` keeps equal values, `<=` pops them | LC 907 and LC 84 |
| What the stack stores | an index, a value, or a value plus a running total | LC 901 stores price plus span |
| What you do at the pop | record an index, a distance, an area, a count, or a survival choice | the actual problem |

Flip `<` to `>` and next-greater becomes next-smaller. That is the whole family.

---

## Q1. How many days until it gets warmer · LC 739 — Daily Temperatures

**The problem (as an interviewer would say it)**
A weather station records one temperature per day, in order. A gardener wants a simple planting
guide. For each day, tell them how many days they must wait before a day that is strictly warmer
than that day. If no later day is warmer, the answer for that day is 0.

**Input / Output**
- Input: `temperatures` (array of ints, one per day)
- Output: array of the same length, each entry a number of days to wait
- Constraints: 1 <= n <= 100000, values 30..100

**Example**
```
Input:  temperatures = [73,74,75,71,69,72,76,73]
Output: [1,1,4,2,1,1,0,0]
Why:    day 2 (75) waits until day 6 (76), which is four days later.
```

**How to recognise it (under 2 minutes)**
- "how many days until warmer" -> next strictly greater value.
- The answer is a gap between two days, not a temperature.
- "strictly warmer" -> an equal temperature does not count, so equals must stay on the stack.
- Days with no warmer future day keep the default 0.

**The idea in plain words**
**Change from the template:** at the pop, record the distance `today - waitingDay` instead of the
index `today`.

Walk the days in order. Keep a stack of days that are still waiting for a warmer day. Today's
temperature settles every waiting day that is cooler than today. For each of those, the wait is the
number of days between them and today. Push today, because today is now waiting too.

**Approach step by step**
1. Create `daysToWait` filled with 0.
2. Walk `today` from 0 to n-1.
3. While the stack is not empty and the top day is cooler than today, pop it.
4. Set the popped day's wait to `today - poppedDay`.
5. Push `today`.
6. Return `daysToWait`. Days still on the stack keep 0.

**Complexity**
- Time: O(n) because each day is pushed once and popped at most once.
- Space: O(n) for the stack in the worst case.

**Edge cases to say out loud**
- One day only -> `[0]`.
- Temperatures strictly falling -> all zeros, and the stack grows to n.
- Temperatures strictly rising -> every day pops at once, and the stack never exceeds size 1.
- All temperatures equal -> all zeros, which is what the strict `<` buys.
- Values are 30..100, so nothing overflows.

**Java solution**
```java
class Solution {
    public int[] dailyTemperatures(int[] temperatures) {
        final int n = temperatures.length;
        int[] daysToWait = new int[n];                    // 0 means no warmer day ever arrives
        Deque<Integer> waitingIndices = new ArrayDeque<>();   // days waiting, temperatures non-increasing

        for (int today = 0; today < n; ++today) {
            while (!waitingIndices.isEmpty() &&
                   temperatures[waitingIndices.peek()] < temperatures[today]) {
                final int waitingDay = waitingIndices.pop();
                daysToWait[waitingDay] = today - waitingDay;   // a distance, not an index
            }
            waitingIndices.push(today);
        }
        return daysToWait;
    }
}
```

**State-wise dry run**
Input: `temperatures = [73,74,75,71,69,72,76,73]`

| Step | today | temp | Popped days | Answers written | Stack after (index:temp) | What happened |
|---|---|---|---|---|---|---|
| 1 | 0 | 73 | none | - | `[0:73]` | Nothing to settle, day 0 starts waiting |
| 2 | 1 | 74 | 0 | `wait[0]=1` | `[1:74]` | 74 beats 73, so day 0 waited one day |
| 3 | 2 | 75 | 1 | `wait[1]=1` | `[2:75]` | 75 beats 74, day 1 waited one day |
| 4 | 3 | 71 | none | - | `[2:75, 3:71]` | 71 is cooler than 75, it just waits |
| 5 | 4 | 69 | none | - | `[2:75, 3:71, 4:69]` | Still falling, stack keeps growing |
| 6 | 5 | 72 | 4, then 3 | `wait[4]=1`, `wait[3]=2` | `[2:75, 5:72]` | 72 settles both cooler days, then stops at 75 |
| 7 | 6 | 76 | 5, then 2 | `wait[5]=1`, `wait[2]=4` | `[6:76]` | 76 is a new high, it clears the stack |
| 8 | 7 | 73 | none | - | `[6:76, 7:73]` | Scan ends, days 6 and 7 keep 0 |

Answer: **[1,1,4,2,1,1,0,0]**. Day 2 waited longest, settled at step 7 by the 76 on day 6.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 496 — Next Greater Element I**: run this pass over `nums2`, store value to answer in a hash
  map, then read off answers for `nums1`.

---

## Q2. Next higher price on a looping ticker · LC 503 — Next Greater Element II

**The problem (as an interviewer would say it)**
A trading display shows a fixed set of prices on a loop. After the last price it wraps back to the
first. For each price, report the first price you would see, going forward around the loop, that is
strictly higher. Report -1 for a price that nothing beats.

**Input / Output**
- Input: `nums` (array of ints, treated as a circle)
- Output: array of the same length, each entry the next greater value or -1
- Constraints: 1 <= n <= 10000, values fit in int

**Example**
```
Input:  nums = [1,2,1]
Output: [2,-1,2]
Why:    the last 1 wraps around and meets the 2 at index 1.
```

**How to recognise it (under 2 minutes)**
- The word "circular" in a stack problem always means the same trick.
- Answer is a value, not a distance or an index.
- "strictly higher" -> equal values do not settle anything.
- The global maximum, and every copy of it, must return -1.

**The idea in plain words**
**Change from the template:** walk `2n` steps using `step % n` as the position, and only push during
the first lap. Record the value instead of the index.

One extra lap is enough. A position that survives a full extra lap has nothing greater anywhere on
the circle. Pushing during the second lap would create a waiter that could wrap twice, which is not
allowed.

**Approach step by step**
1. Fill `nextGreaterValue` with -1.
2. Walk `step` from 0 to 2n-1 and set `position = step % n`.
3. Pop every waiting index whose value is below `nums[position]`, recording `nums[position]`.
4. Push `position` only when `step < n`.
5. Return `nextGreaterValue`.

**Complexity**
- Time: O(n) because 2n steps each do amortised constant work.
- Space: O(n) for the stack.

**Edge cases to say out loud**
- One element -> `[-1]`, since nothing is greater than itself.
- All equal -> all -1, again from the strict `<`.
- Global maximum and its duplicates -> -1.
- A wrap-only answer, like the last element of `[1,2,1]`, must be found on lap two.

**Java solution**
```java
class Solution {
    public int[] nextGreaterElements(int[] nums) {
        final int n = nums.length;
        int[] nextGreaterValue = new int[n];
        Arrays.fill(nextGreaterValue, -1);
        Deque<Integer> waitingIndices = new ArrayDeque<>();     // values non-increasing bottom to top

        for (int step = 0; step < 2 * n; ++step) {  // two laps around the circle
            final int position = step % n;
            final int current = nums[position];

            while (!waitingIndices.isEmpty() && nums[waitingIndices.peek()] < current) {
                nextGreaterValue[waitingIndices.pop()] = current;    // record the value
            }
            if (step < n) waitingIndices.push(position);             // only lap one may wait
        }
        return nextGreaterValue;
    }
}
```

**State-wise dry run**
Input: `nums = [1,2,1]`

| Step | step | Lap | position | value | Popped | Answers written | Stack after (index:value) | What happened |
|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 1 | 0 | 1 | none | - | `[0:1]` | Index 0 starts waiting |
| 2 | 1 | 1 | 1 | 2 | 0 | `ans[0]=2` | `[1:2]` | 2 settles index 0, then waits itself |
| 3 | 2 | 1 | 2 | 1 | none | - | `[1:2, 2:1]` | 1 cannot settle the 2, so it waits |
| 4 | 3 | 2 | 0 | 1 | none | - | `[1:2, 2:1]` | Lap two, no pop and no push |
| 5 | 4 | 2 | 1 | 2 | 2 | `ans[2]=2` | `[1:2]` | The wrapped 2 settles index 2 |
| 6 | 5 | 2 | 2 | 1 | none | - | `[1:2]` | Index 1 survives both laps, keeps -1 |

Answer: **[2,-1,2]**. Index 2 got its answer only on lap two, at step 5.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 556 — Next Greater Element III**: same "next greater" wording, but on the digits of one
  number, solved by the next-permutation swap instead of a stack.

---

### 45-min SIM — do this one as a full timed interview

Clarify first: can a bar have height 0, is the array guaranteed non-empty, is every bar width 1.
Then write two examples. State the approach and the complexity before typing code. Code it, dry run
it on the example, then sweep the edge cases. Budget: 5 clarify, 5 approach, 20 code, 10 dry run and
edges, 5 spare.

## Q3. Biggest billboard on an uneven skyline · LC 84 — Largest Rectangle in Histogram

**The problem (as an interviewer would say it)**
A city block is a row of buildings, all one metre wide, each with its own height. You want to hang
one solid rectangular billboard flat against the buildings. The billboard must be fully backed by
building, so its height cannot exceed the shortest building it spans. Find the largest area you can
cover.

**Input / Output**
- Input: `heights` (array of non-negative ints, one per building)
- Output: the largest rectangle area
- Constraints: 1 <= n <= 100000, heights 0..10000

**Example**
```
Input:  heights = [2,1,5,6,2,3]
Output: 10
Why:    the bars of height 5 and 6 give a 5-by-2 rectangle.
```

**How to recognise it (under 2 minutes)**
- Every candidate rectangle is limited by exactly one shortest bar inside it.
- So ask, for each bar, how far can it stretch while staying the shortest.
- That distance runs between the previous smaller bar and the next smaller bar.
- "previous and next smaller" -> the template with the comparison flipped.

**The idea in plain words**
**Change from the template:** pop on `>=` instead of `<`, and at the pop compute an area instead of
recording an index.

Keep a stack whose heights increase from bottom to top. When a shorter bar arrives, every taller bar
on the stack can stretch no further right, so settle them now.

*Key insight:* at the moment you pop a bar, you know both of its limits at once. The right limit is
the current position. The left limit is the new stack top after the pop, or -1 if the stack is
empty. Width is the open gap between them, `rightBoundary - leftBoundary - 1`.

Run the loop one step past the end and treat that step as a bar of height 0. That flushes everything
still on the stack with the correct right limit, so no cleanup loop is needed.

**Approach step by step**
1. Walk `position` from 0 to n inclusive. At `position == n`, use height 0.
2. While the stack top is at least as tall as the current height, pop it.
3. For the popped bar, read `leftBoundary` from the new stack top, or -1 when empty.
4. Compute `width = position - leftBoundary - 1` and update the best area.
5. Push `position`, but never push the virtual step at `n`.

**Complexity**
- Time: O(n) because each bar is pushed once and popped once.
- Space: O(n) for the stack.

**Edge cases to say out loud**
- One bar -> its own height.
- All bars equal -> `height * n`.
- Strictly rising input -> nothing pops until the virtual bar.
- Strictly falling input -> everything pops early. Both shapes break a missing virtual bar.
- Bars of height 0 split the row and must be popped, not skipped.
- Max area is 10000 * 100000, which is 1e9 and only just fits in `int`. Use `long` if the
  interviewer widens the limits.
- Equal heights: the earlier of two equal bars gets a shorter width. The last bar of an equal run
  still computes the full width, and the answer is a maximum, so nothing is lost.

**Java solution**
```java
class Solution {
    public int largestRectangleArea(int[] heights) {
        final int n = heights.length;
        int bestArea = 0;
        Deque<Integer> increasingIndices = new ArrayDeque<>();   // heights increase from bottom to top

        for (int position = 0; position <= n; ++position) {
            final int currentHeight = (position == n) ? 0 : heights[position];  // virtual closer

            while (!increasingIndices.isEmpty() &&
                   heights[increasingIndices.peek()] >= currentHeight) {
                final int barHeight = heights[increasingIndices.pop()];

                final int leftBoundary  = increasingIndices.isEmpty() ? -1 : increasingIndices.peek();
                final int rightBoundary = position;
                final int width = rightBoundary - leftBoundary - 1;   // open gap between limits
                bestArea = Math.max(bestArea, barHeight * width);
            }
            if (position < n) increasingIndices.push(position);       // never push the virtual step
        }
        return bestArea;
    }
}
```

**State-wise dry run**
Input: `heights = [2,1,5,6,2,3]`

| Step | position | current | Popped height | leftBoundary | width | area | bestArea | Stack after (index:height) | What happened |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 2 | none | - | - | - | 0 | `[0:2]` | Empty stack, just push |
| 2 | 1 | 1 | 2 | -1 | 1 | 2 | 2 | `[]` | The 1 blocks the 2, so the 2 settles at width 1 |
| 3 | 1 | 1 | none | - | - | - | 2 | `[1:1]` | Push the 1 |
| 4 | 2 | 5 | none | - | - | - | 2 | `[1:1, 2:5]` | Rising, so nothing settles |
| 5 | 3 | 6 | none | - | - | - | 2 | `[1:1, 2:5, 3:6]` | Still rising |
| 6 | 4 | 2 | 6 | 2 | 1 | 6 | 6 | `[1:1, 2:5]` | The 2 blocks the 6, width is only 1 |
| 7 | 4 | 2 | 5 | 1 | 2 | 10 | **10** | `[1:1]` | The 5 spans two bars, area 10 |
| 8 | 4 | 2 | none | - | - | - | 10 | `[1:1, 4:2]` | The 1 is shorter than 2, push the 2 |
| 9 | 5 | 3 | none | - | - | - | 10 | `[1:1, 4:2, 5:3]` | Rising again |
| 10 | 6 | 0 | 3 | 4 | 1 | 3 | 10 | `[1:1, 4:2]` | Virtual bar flushes the 3 |
| 11 | 6 | 0 | 2 | 1 | 4 | 8 | 10 | `[1:1]` | The 2 spans four bars, area 8 |
| 12 | 6 | 0 | 1 | -1 | 6 | 6 | 10 | `[]` | The 1 spans the whole row, area 6 |

Answer: **10**. Step 7 is the winner, where the bar of height 5 stretched across positions 2 and 3.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 85 — Maximal Rectangle**: for each row, build a histogram of consecutive 1s above it, then
  run this exact routine per row.
- **LC 1727 — Largest Submatrix With Rearrangements**: same column heights, but sort each row's
  heights first, so the width is just the count of tall columns.

---

## Q4. Adding up the weakest sensor in every stretch · LC 907 — Sum of Subarray Minimums

**The problem (as an interviewer would say it)**
A pipeline has sensors in a line, each reporting a flow rate. For any stretch of back-to-back
sensors, the stretch's capacity is its weakest sensor. Audit every possible stretch and add all the
capacities together. Return the total, taken modulo 1e9+7.

**Input / Output**
- Input: `values` (array of positive ints)
- Output: sum over all contiguous stretches of the stretch minimum, modulo 1e9+7
- Constraints: 1 <= n <= 30000, values 1..30000

**Example**
```
Input:  values = [3,1,2,4]
Output: 17
Why:    single sensors give 3+1+2+4, pairs give 1+1+2, triples give 1+1, and the whole line gives 1.
```

**How to recognise it (under 2 minutes)**
- "sum over all subarrays of the minimum" -> counting, not enumerating.
- There are O(n²) stretches, so enumerating them is too slow.
- Flip the question: for each sensor, how many stretches does it own as the minimum.
- Owning a stretch needs the same left and right limits as LC 84.

**The idea in plain words**
**Change from the template:** run it twice to record boundary indices, then add up contributions in
a third pass.

*Key insight:* each element is the minimum of exactly `(i - leftBoundary) * (rightBoundary - i)`
stretches. `leftBoundary` is the index of the blocking element on the left. `rightBoundary` is the
index of the blocking element on the right. A stretch that keeps `values[i]` as its minimum must
start after `leftBoundary` and end before `rightBoundary`.

Worked example on `values = [3,1,2,4]`, looking at the 1 at index 1. Its left limit is -1 and its
right limit is 4. Left choices are `1 - (-1) = 2`, meaning start at index 0 or 1. Right choices are
`4 - 1 = 3`, meaning end at index 1, 2 or 3. That is `2 * 3 = 6` stretches: `[3,1]`, `[1]`,
`[3,1,2]`, `[1,2]`, `[3,1,2,4]`, `[1,2,4]`. Each contributes 1, for a total of 6.

**Why one side is strict and the other is not.** With duplicates, a stretch whose minimum appears
twice has two possible owners. Make one side treat an equal value as a blocker and the other side
not. Then every stretch belongs to the leftmost copy of its minimum, and is counted once.

- Left pass pops on `>=`, so an equal value gets popped and does **not** block. `leftBoundary` is
  the previous strictly smaller index.
- Right pass pops on `>`, so an equal value survives and **does** block. `rightBoundary` is the next
  smaller-or-equal index.

Proof on `values = [2,2]`, whose true answer is `2 + 2 + 2 = 6`.

| Rule used | leftBoundary | rightBoundary | Contributions | Total |
|---|---|---|---|---|
| Strict on both sides | `[-1,-1]` | `[2,2]` | `2*1*2 = 4` and `2*2*1 = 4` | 8, too high |
| Strict on one side | `[-1,-1]` | `[1,2]` | `2*1*1 = 2` and `2*2*1 = 4` | 6, correct |

The both-strict version counts the stretch `[2,2]` twice, once for each copy.

**Approach step by step**
1. Left to right, pop while the top value is `>= values[i]`, then read `leftBoundary[i]`.
2. Right to left, pop while the top value is `> values[i]`, then read `rightBoundary[i]`.
3. For each index, multiply the left choices by the right choices to get its stretch count.
4. Add `values[i] * count` into the running total and reduce modulo 1e9+7.

**Complexity**
- Time: O(n) because three passes each do amortised constant work per index.
- Space: O(n) for the two boundary arrays and the stack.

**Edge cases to say out loud**
- One element -> that element.
- All equal -> only the one-sided rule keeps this correct.
- Strictly rising -> every `leftBoundary` is `i-1` and every `rightBoundary` is `n`.
- Counts reach about 2.25e8, and times a value of 30000 that is about 6.75e12. Use `long`.
- The modulo applies to the total. Never compare or branch on a reduced value.

**Java solution**
```java
class Solution {
    public int sumSubarrayMins(int[] values) {
        final long MOD = 1_000_000_007L;
        final int n = values.length;
        int[] leftBoundary = new int[n];
        int[] rightBoundary = new int[n];
        Deque<Integer> pendingIndices = new ArrayDeque<>();

        // leftBoundary[i] = index of the previous strictly smaller value, or -1.
        // Popping on '>=' means an equal value does NOT block on the left.
        for (int i = 0; i < n; ++i) {
            while (!pendingIndices.isEmpty() && values[pendingIndices.peek()] >= values[i]) {
                pendingIndices.pop();
            }
            leftBoundary[i] = pendingIndices.isEmpty() ? -1 : pendingIndices.peek();
            pendingIndices.push(i);
        }

        pendingIndices.clear();

        // rightBoundary[i] = index of the next smaller-or-equal value, or n.
        // Popping on '>' means an equal value DOES block on the right.
        for (int i = n - 1; i >= 0; --i) {
            while (!pendingIndices.isEmpty() && values[pendingIndices.peek()] > values[i]) {
                pendingIndices.pop();
            }
            rightBoundary[i] = pendingIndices.isEmpty() ? n : pendingIndices.peek();
            pendingIndices.push(i);
        }

        // How many stretches have values[i] as their minimum.
        IntToLongFunction stretchCount = i -> {
            final long leftChoices  = i - leftBoundary[i];
            final long rightChoices = rightBoundary[i] - i;
            return leftChoices * rightChoices % MOD;
        };

        long total = 0;
        for (int i = 0; i < n; ++i) {
            total = (total + values[i] * stretchCount.applyAsLong(i)) % MOD;
        }
        return (int) total;
    }
}
```

**State-wise dry run**
Input: `values = [3,1,2,4]`

Pass 1, left boundaries, popping on `>=`:

| Step | i | value | Popped | leftBoundary[i] | Stack after (index:value) | What happened |
|---|---|---|---|---|---|---|
| 1 | 0 | 3 | none | -1 | `[0:3]` | Empty stack, so nothing blocks on the left |
| 2 | 1 | 1 | 0 | -1 | `[1:1]` | The 3 is not smaller, it is popped and cannot block |
| 3 | 2 | 2 | none | 1 | `[1:1, 2:2]` | The 1 is smaller, so it blocks index 2 |
| 4 | 3 | 4 | none | 2 | `[1:1, 2:2, 3:4]` | The 2 is smaller, so it blocks index 3 |

Pass 2, right boundaries, popping on `>`, scanning backwards:

| Step | i | value | Popped | rightBoundary[i] | Stack after (index:value) | What happened |
|---|---|---|---|---|---|---|
| 1 | 3 | 4 | none | 4 | `[3:4]` | Empty stack, so nothing blocks on the right |
| 2 | 2 | 2 | 3 | 4 | `[2:2]` | The 4 is bigger, popped, so nothing blocks index 2 |
| 3 | 1 | 1 | 2 | 4 | `[1:1]` | The 2 is bigger, popped, nothing blocks index 1 |
| 4 | 0 | 3 | none | 1 | `[1:1, 0:3]` | The 1 is smaller, so it blocks index 0 |

Pass 3, contributions:

| Step | i | value | leftBoundary | rightBoundary | left choices | right choices | contribution | running total | What happened |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 3 | -1 | 1 | 1 | 1 | 3 | 3 | The 3 owns only the stretch `[3]` |
| 2 | 1 | 1 | -1 | 4 | 2 | 3 | 6 | 9 | The 1 is the minimum of six stretches |
| 3 | 2 | 2 | 1 | 4 | 1 | 2 | 4 | 13 | The 2 owns `[2]` and `[2,4]` |
| 4 | 3 | 4 | 2 | 4 | 1 | 1 | 4 | 17 | The 4 owns only itself |

Answer: **17**. The four contributions in the last table add to 17, matching the brute-force sum.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 2104 — Sum of Subarray Ranges**: run this twice, once for minimums and once for maximums with
  the comparisons flipped, then subtract.
- **LC 1856 — Maximum Subarray Min-Product**: same left and right limits, but combine each minimum
  with a prefix sum instead of a plain count.

---

## Q5. Days a price has held its lead · LC 901 — Online Stock Span

**The problem (as an interviewer would say it)**
A dashboard receives one closing price per day, live, one call at a time. After each price, report
how many consecutive days ending today had a price less than or equal to today's price. Today always
counts. You cannot re-read the price history.

**Input / Output**
- Input: repeated calls to `next(price)`
- Output: for each call, the span ending at today
- Constraints: up to 10000 calls, prices 1..100000

**Example**
```
Input:  next(100), next(80), next(60), next(70), next(60), next(75), next(85)
Output: 1, 1, 1, 2, 1, 4, 6
Why:    the 75 covers itself, the 60 before it, and the 70 with its own 60.
```

**How to recognise it (under 2 minutes)**
- "previous greater element" but streaming, one call at a time.
- You need amortised O(1) per call, so no re-scanning.
- "less than or equal" -> equal prices are included, so pop on `<=`.
- Each answer is a count of days, so the stack must remember counts.

**The idea in plain words**
**Change from the template:** each stack entry stores a price plus the span it already covers. At the
pop, add that span into today's span instead of throwing it away.

Keep prices decreasing from bottom to top. When today's price is at least the top price, that whole
run of days is also covered by today, so absorb its span and pop it. Push today with the total.

*Key insight:* a popped entry's span already summarises a block of days that are all at or below
today's price. Folding the number in keeps the history without keeping the days.

**Approach step by step**
1. Start `span = 1` for today.
2. While the top entry's price is `<= price`, add its span to `span` and pop it.
3. Push the pair `(price, span)`.
4. Return `span`.

**Complexity**
- Time: amortised O(1) per call, because each day is pushed once and popped once.
- Space: O(n) for the stack across n calls.

**Edge cases to say out loud**
- First call -> always 1.
- Rising prices -> spans 1, 2, 3, and the stack stays at size 1.
- Falling prices -> every span is 1, and the stack grows to the number of calls.
- All prices equal -> spans 1, 2, 3, which is what the `<=` gives.
- Spans never exceed the call count, so no overflow.

**Java solution**
```java
class StockSpanner {
    // Each entry is one price plus the number of days that price already covers.
    private final Deque<int[]> priceRuns = new ArrayDeque<>();    // prices decrease from bottom to top

    public StockSpanner() {}

    public int next(int price) {
        int span = 1;                               // today always counts
        while (!priceRuns.isEmpty() && priceRuns.peek()[0] <= price) {
            span += priceRuns.pop()[1];             // absorb the run behind us
        }
        priceRuns.push(new int[]{price, span});
        return span;
    }
}
```

**State-wise dry run**
Input: calls `100, 80, 60, 70, 60, 75, 85`

| Step | price | Absorbed spans | span returned | Stack after (price,span) | What happened |
|---|---|---|---|---|---|
| 1 | 100 | none | 1 | `[(100,1)]` | Nothing behind it, span is just today |
| 2 | 80 | none | 1 | `[(100,1), (80,1)]` | 100 is higher, so it blocks and stays |
| 3 | 60 | none | 1 | `[(100,1), (80,1), (60,1)]` | 80 blocks, span is 1 again |
| 4 | 70 | 1 from `(60,1)` | 2 | `[(100,1), (80,1), (70,2)]` | 70 swallows the 60 day |
| 5 | 60 | none | 1 | `[(100,1), (80,1), (70,2), (60,1)]` | 70 blocks, span is 1 |
| 6 | 75 | 1 then 2 | 4 | `[(100,1), (80,1), (75,4)]` | 75 swallows the 60 and the whole 70 run |
| 7 | 85 | 4 then 1 | 6 | `[(100,1), (85,6)]` | 85 swallows the 75 run and the 80, stops at 100 |

Answer: **1, 1, 1, 2, 1, 4, 6**. Step 6 shows the absorb rule, where two popped spans became 4.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1776 — Car Fleet II**: each stack entry stores a collision time, and a pop folds that time
  into the survivor.
- **LC 2261 — K Divisible Elements Subarrays**: same habit of hanging extra state off each entry
  rather than recomputing it.

---

## Q6. Longest gap between two readings that did not drop · LC 962 — Maximum Width Ramp

**The problem (as an interviewer would say it)**
A logger stores one pressure reading per tick. An engineer wants the longest interval where the
pressure at the end is at least the pressure at the start. Return the number of ticks between the two
positions, or 0 if no such interval exists.

**Input / Output**
- Input: `nums` (array of ints)
- Output: the largest `right - left` where `nums[left] <= nums[right]` and `left < right`
- Constraints: 2 <= n <= 50000, values 0..50000

**Example**
```
Input:  nums = [6,0,8,2,1,5]
Output: 4
Why:    the 0 at index 1 pairs with the 5 at index 5.
```

**How to recognise it (under 2 minutes)**
- You want to maximise a distance, not find a nearest neighbour.
- A start position is only useful if nothing before it is smaller or equal.
- So the useful starts form a strictly decreasing list, built in one forward pass.
- Scanning ends from the right makes the first match the farthest match.

**The idea in plain words**
**Change from the template:** build the stack in one pass without popping, then pop in a second pass
that scans backwards.

Pass one collects candidate starts. Push index `i` only when the stack is empty or the top value is
strictly greater than `nums[i]`. Any other index is useless as a start. If `laterIndex` sits after
`earlierIndex` and its value is not smaller, then `earlierIndex` pairs with everything `laterIndex`
does, and gives a wider interval.

Pass two walks ends from right to left. While the top candidate's value is at most the current
value, record the width and pop. Popping is safe, because later ends are further left and can only
be narrower.

**Approach step by step**
1. Walk left to right and push `i` when the stack is empty or the top value is greater than `nums[i]`.
2. Walk `right` from n-1 down to 0.
3. While the top candidate's value is `<= nums[right]`, update the best width and pop it.
4. Return the best width, which stays 0 if nothing ever matched.

**Complexity**
- Time: O(n) because each index is pushed at most once and popped at most once.
- Space: O(n) for the candidate stack.

**Edge cases to say out loud**
- Strictly falling input -> no valid interval, return 0.
- All equal -> `n - 1`, which needs `<=` rather than `<` in pass two.
- Equal endpoints are allowed, so `nums[left] == nums[right]` counts.
- Do not break out of the inner loop early. Keep popping while the test holds.
- The best interval may not involve the global minimum or maximum.

**Java solution**
```java
class Solution {
    public int maxWidthRamp(int[] nums) {
        final int n = nums.length;
        Deque<Integer> candidateStarts = new ArrayDeque<>();   // values strictly decreasing, indices increasing

        for (int i = 0; i < n; ++i) {
            final boolean isUsefulStart = candidateStarts.isEmpty() ||
                                          nums[candidateStarts.peek()] > nums[i];
            if (isUsefulStart) candidateStarts.push(i);
        }

        int bestWidth = 0;
        for (int right = n - 1; right >= 0; --right) {   // backwards, so the first match is farthest
            while (!candidateStarts.isEmpty() && nums[candidateStarts.peek()] <= nums[right]) {
                bestWidth = Math.max(bestWidth, right - candidateStarts.peek());
                candidateStarts.pop();                   // this start can never do better
            }
        }
        return bestWidth;
    }
}
```

**State-wise dry run**
Input: `nums = [6,0,8,2,1,5]`

Pass 1, collect candidate starts:

| Step | i | value | Pushed | Stack after (index:value) | What happened |
|---|---|---|---|---|---|
| 1 | 0 | 6 | yes | `[0:6]` | Empty stack, so the first index is always a candidate |
| 2 | 1 | 0 | yes | `[0:6, 1:0]` | 0 is below 6, so it is a new useful start |
| 3 | 2 | 8 | no | `[0:6, 1:0]` | 8 is above 0, so index 1 already beats it |
| 4 | 3 | 2 | no | `[0:6, 1:0]` | Same reason, index 1 dominates |
| 5 | 4 | 1 | no | `[0:6, 1:0]` | Same reason |
| 6 | 5 | 5 | no | `[0:6, 1:0]` | Same reason, pass one ends |

Pass 2, scan ends backwards:

| Step | right | value | Matched start | width | bestWidth | Stack after (index:value) | What happened |
|---|---|---|---|---|---|---|---|
| 1 | 5 | 5 | index 1 (value 0) | 4 | 4 | `[0:6]` | 0 pairs with 5, width 4, that start is done |
| 2 | 5 | 5 | none | - | 4 | `[0:6]` | 6 is above 5, so no more matches here |
| 3 | 4 | 1 | none | - | 4 | `[0:6]` | 6 is above 1 |
| 4 | 3 | 2 | none | - | 4 | `[0:6]` | 6 is above 2 |
| 5 | 2 | 8 | index 0 (value 6) | 2 | 4 | `[]` | 6 pairs with 8, width 2, which does not beat 4 |
| 6 | 1, 0 | - | none | - | 4 | `[]` | Stack is empty, scan ends |

Answer: **4**. Step 1 found it, the 0 at index 1 pairing with the 5 at index 5.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1124 — Longest Well-Performing Interval**: turn the array into prefix sums, then run this
  exact two-pass algorithm with `>` instead of `<=`.

---

## Q7. How many riders each person can see ahead · LC 1944 — Number of Visible People in a Queue

**The problem (as an interviewer would say it)**
People stand in a single queue facing right. Everyone has a different height. A person can see
another person to their right if nobody strictly between them is at least as tall as both. For each
person, count how many people they can see.

**Input / Output**
- Input: `heights` (array of distinct positive ints, queue order)
- Output: array of the same length, each entry a count of visible people
- Constraints: 1 <= n <= 100000, heights distinct

**Example**
```
Input:  heights = [10,6,8,5,11,9]
Output: [3,1,2,1,1,0]
Why:    the first person sees the 6, the 8, and then the 11 that blocks the rest.
```

**How to recognise it (under 2 minutes)**
- Each person sees a run of increasing heights, then one final blocker.
- The blocker is the first person taller than them, and is itself visible.
- "look to the right" -> scan right to left with a stack.
- The answer is a count of pops, plus one for the blocker.

**The idea in plain words**
**Change from the template:** scan backwards, store heights instead of indices, and count the pops
instead of recording an index.

Keep heights decreasing from bottom to top. For the current person, every shorter height on the
stack is somebody they can see. Pop those and count them. Those people are also permanently hidden
from anyone further left, which is why popping is correct.

*Key insight:* after the popping stops, the stack top is the first person not shorter than the
current one. That person is visible too, and is the last one visible. So add 1 whenever the stack is
not empty.

**Approach step by step**
1. Walk `person` from n-1 down to 0 with a stack of heights.
2. Set `seen = 0`, then pop every stack height below `heights[person]`, counting each pop.
3. If the stack is not empty, add 1 for the blocker.
4. Store `seen` and push `heights[person]`.

**Complexity**
- Time: O(n) because each height is pushed once and popped once.
- Space: O(n) for the stack.

**Edge cases to say out loud**
- The last person sees 0, since the stack is empty on the first iteration.
- Rising heights like `[1,2,3,4]` -> each sees exactly 1, because the taller neighbour blocks.
- Falling heights like `[4,3,2,1]` -> also each sees exactly 1. Person 0 does not see the queue.
- To make person 0 see `n-1`, use a tall head then a rising tail, like `[5,1,2,3,4]`.
- One person -> `[0]`.
- Heights are distinct here. With duplicates, pop on `<` so an equal person blocks but stays visible.

**Java solution**
```java
class Solution {
    public int[] canSeePersonsCount(int[] heights) {
        final int n = heights.length;
        int[] visibleCount = new int[n];
        Deque<Integer> heightsToTheRight = new ArrayDeque<>();   // decreasing from bottom to top

        for (int person = n - 1; person >= 0; --person) {
            int seen = 0;

            // Everyone shorter is visible now, and hidden from everyone further left.
            while (!heightsToTheRight.isEmpty() && heightsToTheRight.peek() < heights[person]) {
                heightsToTheRight.pop();
                ++seen;
            }
            // The first person who is not shorter is the last one visible.
            if (!heightsToTheRight.isEmpty()) ++seen;

            visibleCount[person] = seen;
            heightsToTheRight.push(heights[person]);
        }
        return visibleCount;
    }
}
```

**State-wise dry run**
Input: `heights = [10,6,8,5,11,9]`

| Step | person | height | Popped heights | Blocker bonus | visibleCount | Stack after (bottom to top) | What happened |
|---|---|---|---|---|---|---|---|
| 1 | 5 | 9 | none | no | 0 | `[9]` | Nobody to the right, so 0 |
| 2 | 4 | 11 | 9 | no | 1 | `[11]` | Sees the 9, then the stack is empty |
| 3 | 3 | 5 | none | yes | 1 | `[11, 5]` | 11 blocks immediately, but is itself visible |
| 4 | 2 | 8 | 5 | yes | 2 | `[11, 8]` | Sees the 5, then the 11 blocks |
| 5 | 1 | 6 | none | yes | 1 | `[11, 8, 6]` | 8 blocks straight away |
| 6 | 0 | 10 | 6, then 8 | yes | 3 | `[11, 10]` | Sees the 6 and the 8, then the 11 blocks |

Answer: **[3,1,2,1,1,0]**. Step 6 shows the rule: two pops plus one blocker gives 3.

**Same pattern, small change (submit these on LeetCode too)**
- No new problem in this list. The same pop-counting move appears inside **LC 84**'s flush loop,
  where each pop settles one bar.

---

## Q8. Cheapest number after dropping k digits · LC 402 — Remove K Digits

**The problem (as an interviewer would say it)**
A meter reading arrives as a long string of digits. You must delete exactly k digits and keep the
rest in their original order. Return the smallest number you can produce, written without leading
zeros.

**Input / Output**
- Input: `num` (string of digits), `k` (int)
- Output: the smallest resulting number as a string
- Constraints: 1 <= n <= 100000, 0 <= k <= n

**Example**
```
Input:  num = "1432219", k = 3
Output: "1219"
Why:    dropping the 4, a 3 and a 2 moves smaller digits into the higher places.
```

**How to recognise it (under 2 minutes)**
- "remove k characters to make it smallest" -> greedy stack over characters.
- A digit should go the moment a smaller digit follows it.
- A smaller digit in a more significant place always wins.
- Two guards are needed after the scan, for leftover budget and for leading zeros.

**The idea in plain words**
**Change from the template:** the result string is the stack, and the pop is a deletion that costs
one unit of budget.

Walk the digits. While the last kept digit is bigger than the incoming digit and budget remains,
delete the last kept digit. Then keep the incoming digit.

Two things must happen after the scan. If budget remains, the kept string is non-decreasing, so its
largest digits sit at the end. Cut them from the back. Then strip leading zeros. An empty result
means zero, so return `"0"`.

**Approach step by step**
1. For each digit, pop while the last kept digit is greater, budget remains, and the string is not
   empty.
2. Push the digit.
3. After the scan, drop `k` more digits from the back if budget remains.
4. Skip leading zeros, then return the rest or `"0"`.

**Complexity**
- Time: O(n) because each digit is pushed once and popped at most once.
- Space: O(n) for the result string.

**Edge cases to say out loud**
- `k == 0` -> return the input unchanged.
- `k == num.length()` -> `"0"`.
- Non-decreasing input like `"12345"` -> the main loop never pops, so the tail cut does all the work.
- Leading zeros in the result, like `"10200"` with `k = 1` -> `"200"`.
- A result of all zeros -> `"0"`.
- Pop on `>` and not `>=`. Deleting an equal digit spends budget and improves nothing.
- Never convert to an integer. The string can be 100000 digits long.

**Java solution**
```java
class Solution {
    public String removeKdigits(String num, int k) {
        StringBuilder kept = new StringBuilder();     // the answer so far, used as a stack

        for (char digit : num.toCharArray()) {
            // A bigger digit sitting in front of a smaller one is always worth deleting.
            while (kept.length() > 0 && k > 0 && kept.charAt(kept.length() - 1) > digit) {
                kept.deleteCharAt(kept.length() - 1);
                --k;
            }
            kept.append(digit);
        }

        // Budget left over: the string is non-decreasing, so the worst digits are at the end.
        while (k > 0 && kept.length() > 0) {
            kept.deleteCharAt(kept.length() - 1);
            --k;
        }

        int firstNonZero = 0;
        while (firstNonZero < kept.length() && kept.charAt(firstNonZero) == '0') ++firstNonZero;
        final String result = kept.substring(firstNonZero);

        return result.isEmpty() ? "0" : result;   // never return an empty string
    }
}
```

**State-wise dry run**
Input: `num = "1432219"`, `k = 3`

| Step | digit | Popped digits | k left | Stack after (kept string) | What happened |
|---|---|---|---|---|---|
| 1 | 1 | none | 3 | `"1"` | Empty string, just keep it |
| 2 | 4 | none | 3 | `"14"` | 1 is smaller than 4, so nothing to gain |
| 3 | 3 | 4 | 2 | `"13"` | 4 in front of 3 is waste, delete it |
| 4 | 2 | 3 | 1 | `"12"` | 3 in front of 2 is waste, delete it |
| 5 | 2 | none | 1 | `"122"` | Equal digits, so no deletion |
| 6 | 1 | 2 | 0 | `"121"` | Delete one 2, then the budget is gone |
| 7 | 9 | none | 0 | `"1219"` | No budget left, keep everything |

Answer: **"1219"**. No tail cut and no leading zero, so the kept string at step 7 is the answer.

Second dry run for the two guards:

| Input | Main loop result | k left | After tail cut | After zero strip | Answer |
|---|---|---|---|---|---|
| `"10200"`, k=1 | `"0200"` | 0 | `"0200"` | `"200"` | **"200"** |
| `"12345"`, k=2 | `"12345"` | 2 | `"123"` | `"123"` | **"123"** |

Answer: **"200"** and **"123"**. The first needs the zero strip, the second needs the tail cut.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 316 — Remove Duplicate Letters** and **LC 1081 — Smallest Subsequence of Distinct
  Characters**: same greedy stack plus a "appears again later" count and an in-stack seen set.
- **LC 321 — Create Maximum Number**: this greedy becomes a subroutine, flipped to `<` for the
  largest result.

---

## Q9. Asteroids on a single lane · LC 735 — Asteroid Collision

**The problem (as an interviewer would say it)**
Asteroids move along one line at the same speed. A positive number moves right, a negative number
moves left, and the size is the absolute value. When two meet, the smaller one is destroyed, and if
they are the same size both are destroyed. Asteroids moving the same way never meet. Return the
asteroids that survive, in order.

**Input / Output**
- Input: `asteroids` (array of non-zero ints)
- Output: array of surviving asteroids in the original order
- Constraints: 2 <= n <= 10000, values -1000..1000, never 0

**Example**
```
Input:  asteroids = [5,10,-5]
Output: [5,10]
Why:    the -5 meets the 10 and loses, and the 5 is shielded by the 10.
```

**How to recognise it (under 2 minutes)**
- A collision needs a right-mover already placed and a left-mover arriving.
- Every other combination just gets pushed.
- One arrival can destroy several survivors, so the check must be a loop.
- "simulate and resolve pairwise" -> stack of survivors.

**The idea in plain words**
**Change from the template:** the pop test uses the sign and the size, and the pop moment decides who
survives instead of recording an answer.

Keep survivors in order on a stack. For an incoming left-mover, keep comparing it with the top while
the top moves right. If the top is smaller, destroy the top and keep comparing, because the incoming
one may hit more. If sizes are equal, destroy both. If the top is bigger, the incoming one dies.

Push the incoming asteroid only if it survives all of that. A left-mover with an empty stack, or a
stack topped by another left-mover, escapes.

**Approach step by step**
1. For each asteroid, assume it is alive.
2. While it is alive, negative, and the stack top is positive, compare sizes.
3. Top smaller -> pop and keep comparing. Sizes equal -> pop and mark it dead. Top bigger -> mark it
   dead.
4. Push it if still alive.

**Complexity**
- Time: O(n) because each asteroid is pushed once and popped once.
- Space: O(n) for the survivor stack.

**Edge cases to say out loud**
- All moving right, or all moving left -> the input is returned unchanged.
- `[8,-8]` -> empty result, which is a valid answer.
- Equal sizes must destroy both, not just one.
- Chain reaction like `[10,2,-5]` -> the -5 destroys the 2 and then dies to the 10.
- A left-mover at index 0 always survives.
- Values are never 0, so the sign test is a clean two-way split.

**Java solution**
```java
class Solution {
    public int[] asteroidCollision(int[] asteroids) {
        Deque<Integer> survivors = new ArrayDeque<>();   // in original order (bottom = first)

        for (int asteroid : asteroids) {
            boolean alive = true;

            // A collision needs a right-mover on top and a left-mover arriving.
            while (alive && asteroid < 0 && !survivors.isEmpty() && survivors.peekLast() > 0) {
                final int sizeOnTop    = survivors.peekLast();
                final int sizeIncoming = -asteroid;

                if (sizeOnTop < sizeIncoming) {
                    survivors.pollLast();       // top explodes, incoming keeps travelling
                    continue;
                }
                if (sizeOnTop == sizeIncoming) survivors.pollLast();   // both explode
                alive = false;                                        // incoming is finished
            }
            if (alive) survivors.addLast(asteroid);
        }
        return survivors.stream().mapToInt(Integer::intValue).toArray();
    }
}
```

**State-wise dry run**
Input: `asteroids = [5,10,-5]`

| Step | asteroid | Collision? | Size on top | Size incoming | Outcome | Stack after (survivors) | What happened |
|---|---|---|---|---|---|---|---|
| 1 | 5 | no | - | - | survives | `[5]` | Right-mover, nothing to hit |
| 2 | 10 | no | - | - | survives | `[5, 10]` | Same direction, so no collision |
| 3 | -5 | yes | 10 | 5 | incoming dies | `[5, 10]` | The 10 is bigger, so the -5 is destroyed |

Answer: **[5,10]**. The -5 never reaches the 5, because the 10 stops it at step 3.

Two more runs to cover the other branches:

| Input | Steps | Stack at the end | Answer |
|---|---|---|---|
| `[8,-8]` | push 8, then -8 meets equal size and both explode | `[]` | **[]** |
| `[10,2,-5]` | push 10, push 2, then -5 destroys the 2 and dies to the 10 | `[10]` | **[10]** |

Answer: **[]** and **[10]**. The second shows why the collision check must be a loop.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 853 — Car Fleet**: sort cars by position descending, then use a stack of arrival times with
  the same "does the one behind catch up" test.

---

## Read-only notes (do not code today)

**LC 975 — Odd Even Jump.** This is a next-greater and next-smaller problem by **value order**, plus
a backwards DP. Define `nextHigher[i]` as the nearest index to the right holding the smallest value
that is at least `values[i]`, breaking ties by smaller index. Define `nextLower[i]` as the nearest
index to the right holding the largest value that is at most `values[i]`. Build both by scanning
right to left into a `TreeMap<Integer,Integer>` from value to index, using `ceilingKey` and
`floorKey`. An ordered map is needed because the comparison is on value order, not array
order. Then DP right to left: `oddJump[i] = evenJump[nextHigher[i]]` and
`evenJump[i] = oddJump[nextLower[i]]`, with both true at the last index. The answer counts the true
entries in `oddJump`. O(n log n). Fully coded on Day 25.

**LC 862 — Shortest Subarray with Sum at Least K.** The Day 1 carry-over. Negative numbers break the
sliding window, so use prefix sums and a deque of indices with increasing prefix values. For each
end, first record and pop from the front while the sum reaches K, then pop from the back while the
new prefix is smaller or equal. Same invariants as today, but with pops at both ends. O(n).

---

## 60-second recap

**The template.** Keep a stack of unresolved indices whose values are monotonic. Pop while the top
loses the comparison. Record the answer at the pop. Push the current index. Each index enters and
leaves once, so the scan is O(n).

**The four settings.** Direction, comparison, stored payload, and pop-moment action.

**The operator rule.** After the `while`, the top is the first value that failed the test. Popping on
`<` leaves a `>=` neighbour. Popping on `<=` leaves a `>` neighbour.

| LC | The one thing to remember |
|---|---|
| 739 | Record `today - poppedDay`, a distance. Leftovers keep 0. |
| 503 | Circular means `2n` steps with `step % n`, and push only while `step < n`. |
| 84 | Pop on `>=`, width is `rightBoundary - leftBoundary - 1`, virtual height-0 bar at `n`. |
| 907 | Count `(i - leftBoundary) * (rightBoundary - i)`. Strict on one side only. |
| 907 | On `[2,2]`, strict on both sides gives 8, strict on one side gives 6. Use `long`. |
| 901 | Store `(price, span)`, absorb popped spans, pop on `<=` for equal prices. |
| 962 | Forward pass builds decreasing candidate starts, backward pass pops on a match. |
| 1944 | Count the pops, then add 1 when the stack is not empty. |
| 402 | Pop while bigger and budget remains, then cut the tail, then strip zeros, empty means `"0"`. |
| 735 | Collide only when the top is positive and the arrival is negative. Loop for chains. |

**Read-only:** LC 975 uses an ordered map plus a backwards DP. LC 862 uses a deque.
**Checkpoint:** 30 minutes on the Day 1 to Day 4 AGAIN pile.
