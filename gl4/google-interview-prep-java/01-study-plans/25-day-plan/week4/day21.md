# Day 21 (Tue Sep 1) — Greedy — 5 problems

Concepts: `concepts/greedy/`

**Today's one idea.** A greedy loop is short. The reason it is correct is the real
answer. For each problem below, learn the one-sentence reason next to the code.

## The five reasons, in one table

| Problem | The greedy move | Why it cannot be beaten |
|---|---|---|
| LC 45 | Jump to the farthest index the current level can reach | Every index reachable in k jumps sits inside level k, so the farthest choice loses nothing |
| LC 134 | Restart the candidate right after any stretch that runs dry | If a stretch from S runs dry at F, every start between S and F also runs dry at F |
| LC 135 | Satisfy the left neighbour, then the right neighbour | The two constraints are independent, so the larger of the two passes satisfies both |
| LC 763 | Close a piece at the last occurrence of every letter seen | A letter lives in one piece, so the piece cannot end before that letter's last index |
| LC 871 | Decide in hindsight with a max-heap | A station already passed stays available, so taking the biggest keeps the count lowest |

**LC 871 is the template to learn.** Scan the input pushing options into a heap. Commit
to an option only at the moment the constraint breaks. Six other problems reuse it.

---

## Q1. Fewest hops across a row of stepping stones · LC 45 — Jump Game II

**The problem (as an interviewer would say it)**
A path across a stream has stones in a line. Each stone carries a number, and that
number is the largest number of stones you may skip forward from it. You start on the
first stone and want to land on the last one. Report the smallest number of hops needed.
Assume the last stone is always reachable.

**Input / Output**
- Input: `nums` (array of non-negative ints, `nums[i]` is the reach from index i)
- Output: the least number of jumps to reach the last index
- Constraints: 1 <= n <= 10000, values 0..1000, last index always reachable

**Example**
```
Input:  nums = [2,3,1,1,4]
Output: 2
Why:    hop from index 0 to index 1, then index 1 reaches index 4 directly.
```

**How to recognise it (under 2 minutes)**
- "smallest number of jumps" -> a shortest-path count, so think in levels.
- Every jump from index i lands anywhere in `i+1 .. i+nums[i]` -> a forward block of indices.
- A level is therefore a run of neighbouring indices, not a scattered set.
- A run can be described by two numbers, so no queue is needed.

**The idea in plain words**
Think of levels. Level 0 is index 0 alone. Level 1 is every index reachable in one hop.
Level 2 is every index reachable in two hops, and so on. Because each jump lands inside a
forward block, each level is a run of neighbouring indices.

Walk left to right with two markers. `currentReach` is the last index of the level you
are standing in. `farthestReach` is the last index the next level will contain. When you
step past `currentReach`, one more hop has been spent.

*Key insight:* the level count only grows at the boundary of a level. Between boundaries
you are only collecting reach for the next level.

**Approach step by step**
1. Set `jumps = 0`, `currentReach = 0`, `farthestReach = 0`.
2. Loop `index` from 0 up to but not including the last index.
3. Update `farthestReach` to the larger of itself and `index + nums[index]`.
4. When `index` equals `currentReach`, add one jump and set `currentReach = farthestReach`.
5. Return `jumps`.

**Complexity**
- Time: O(n) because each index is read once.
- Space: O(1) because only three counters are kept.

**Edge cases to say out loud**
- n = 1: the answer is 0, and the loop never runs because it stops before the last index.
- All values 1: the answer is n - 1, one hop per stone.
- A big value that overshoots the end: harmless, because the maximum simply saturates.
- A zero that strands you: only possible when reachability is not guaranteed, which is LC 55.
- `index + nums[index]` stays inside int range at these bounds.

**Java solution**
```java
class Solution {
    public int jump(int[] nums) {
        final int n = nums.length;
        int jumps = 0;              // levels crossed so far
        int currentReach = 0;       // last index of the level we stand in
        int farthestReach = 0;      // last index the next level will contain

        // Standing on the last index means we already arrived, so stop before it.
        for (int index = 0; index + 1 < n; ++index) {
            final int reachFromHere = index + nums[index];
            farthestReach = Math.max(farthestReach, reachFromHere);

            final boolean levelFinished = (index == currentReach);
            if (levelFinished) {
                ++jumps;
                currentReach = farthestReach;
            }
        }
        return jumps;
    }
}
```

**State-wise dry run**
Input: `nums = [2,3,1,1,4]`, so n = 5 and the loop runs for indices 0 to 3.

| Step | index | nums[index] | reachFromHere | farthestReach | index == currentReach? | jumps | currentReach | What happened |
|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 2 | 2 | 2 | yes | 1 | 2 | Level 0 was index 0 alone, so one hop now covers indices 1 and 2 |
| 2 | 1 | 3 | 4 | 4 | no | 1 | 2 | Still inside level 1, but index 4 is now within reach of the next level |
| 3 | 2 | 1 | 3 | 4 | yes | 2 | 4 | Level 1 ended at index 2, so two hops now cover up to index 4 |
| 4 | 3 | 1 | 4 | 4 | no | 2 | 4 | Still inside level 2, and the loop ends after this index |

Answer: **2**. Read the levels off the table: level 1 holds indices 1 and 2, level 2 holds
indices 3 and 4, and the last index sits in level 2.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 55 — Jump Game**: only asks whether the end is reachable. Keep one marker,
  `reach = max(reach, index + nums[index])`, and return false when `index > reach`. New
  case: a zero that strands you mid-array.
- **LC 1306 — Jump Game III**: jumps go both forward and backward, so a level is no longer
  a run of neighbouring indices. Use a real breadth-first search with a visited array.
- **LC 1340 — Jump Game V**: jumps are filtered by a height rule, so the reachable set is
  not a run either. Use memoised depth-first search over a sorted order. The cue is
  general: once the reachable set stops being a run, drop the greedy.

---

### 45-min SIM — do this one as a full timed interview

## Q2. Which depot can the van start from · LC 134 — Gas Station

**The problem (as an interviewer would say it)**
A delivery van drives a loop that visits depots in a fixed order. At each depot it can
load a known amount of fuel, and driving to the next depot burns a known amount. The tank
starts empty and has no limit, and the van only drives forward around the loop. Report the
index of a depot the van can start from and finish the whole loop, or -1 if none exists.
Assume the answer is unique when it exists.

**Input / Output**
- Input: `gas` (array of ints), `cost` (array of ints), same length
- Output: a valid starting index, otherwise -1
- Constraints: 1 <= n <= 100000, values 0..10000

**Example**
```
Input:  gas = [1,2,3,4,5], cost = [3,4,5,1,2]
Output: 3
Why:    starting at depot 3 the tank holds 3, 6, 4, 2, 0 and never goes negative.
```

**How to recognise it (under 2 minutes)**
- A loop plus "never run dry" -> reduce each depot to one number, `gas - cost`.
- The question becomes: find a rotation whose every running total stays at or above zero.
- "the answer is unique when it exists" -> a single scan can find it, no retrying starts.
- Brute force tries every start at O(n^2), so the uniqueness hint points at O(n).

**The idea in plain words**
Give each depot one number, its surplus, which is `gas[i] - cost[i]`. Add the surpluses as
you drive. If the running total drops below zero, the current candidate start fails.

When that happens, move the candidate to the very next depot and reset the running total.
One separate total over all depots decides whether any answer exists at all.

*Key insight:* a failed stretch rules out every start inside it, not just its first depot.
That is why one pass replaces n passes.

**Why the single pass is enough, in plain words**
Say you start at depot S and run dry arriving at depot F. Pick any middle depot M between
them. The fuel from S to just before M was never negative, or you would have failed
earlier. So the fuel from M to F is at most the fuel from S to F, which is negative. So M
also fails at F, and every depot from S through F can be skipped.

Now say the total surplus is at least zero. The last surviving candidate must work. The
stretch from it to the end never went negative by construction. All the deficit sits before
it, and the total surplus covers that deficit.

**Approach step by step**
1. Set `totalSurplus = 0`, `tank = 0`, `candidateStart = 0`.
2. For each depot, compute `surplus = gas[i] - cost[i]`.
3. Add the surplus to both `totalSurplus` and `tank`.
4. When `tank` drops below zero, set `candidateStart = i + 1` and reset `tank` to 0.
5. Return `candidateStart` when `totalSurplus >= 0`, otherwise -1.

**Complexity**
- Time: O(n) because it is a single scan.
- Space: O(1) because only three counters are kept.

**Edge cases to say out loud**
- Total surplus below zero: return -1, because the loop alone still leaves a candidate set.
- n = 1: the answer is 0 when `gas[0] >= cost[0]`, otherwise -1, straight from the code.
- `candidateStart` can end at n, but only when the total surplus is negative, so -1 covers it.
- Every depot breaking even: returns 0, which is correct.
- Confirm the return value is an index, not an amount of fuel.
- Totals fit int at these bounds, but use `long` if the bounds grow.

**Java solution**
```java
class Solution {
    public int canCompleteCircuit(int[] gas, int[] cost) {
        final int n = gas.length;
        int totalSurplus = 0;       // decides whether any answer exists at all
        int tank = 0;               // fuel banked since the current candidate start
        int candidateStart = 0;

        for (int depot = 0; depot < n; ++depot) {
            final int surplus = gas[depot] - cost[depot];
            totalSurplus += surplus;
            tank += surplus;

            final boolean ranDry = (tank < 0);
            if (ranDry) {
                candidateStart = depot + 1;   // no start inside the failed stretch survives
                tank = 0;
            }
        }
        return totalSurplus >= 0 ? candidateStart : -1;
    }
}
```

**State-wise dry run**
Input: `gas = [1,2,3,4,5]`, `cost = [3,4,5,1,2]`, so surpluses are `[-2,-2,-2,3,3]`.

| Step | depot | surplus | tank before | tank after | totalSurplus | candidateStart | What happened |
|---|---|---|---|---|---|---|---|
| 1 | 0 | -2 | 0 | -2 | -2 | 1 | Ran dry, so depot 0 is out and the candidate moves to 1 |
| 2 | 1 | -2 | 0 | -2 | -4 | 2 | Ran dry again, candidate moves to 2 |
| 3 | 2 | -2 | 0 | -2 | -6 | 3 | Ran dry again, candidate moves to 3 |
| 4 | 3 | 3 | 0 | 3 | -3 | 3 | Fuel banked, candidate 3 survives |
| 5 | 4 | 3 | 3 | 6 | 0 | 3 | Fuel banked again, scan ends with total surplus 0 |

Answer: **3**. The total surplus is 0, so the surviving candidate 3 is valid. Checking by
hand from depot 3 gives tank values 3, 6, 4, 2, 0.

Second run, the impossible case. Input: `gas = [2,3,4]`, `cost = [3,4,3]`, surpluses
`[-1,-1,1]`.

| Step | depot | surplus | tank after | totalSurplus | candidateStart | What happened |
|---|---|---|---|---|---|---|
| 1 | 0 | -1 | -1 | -1 | 1 | Ran dry, candidate moves to 1 |
| 2 | 1 | -1 | -1 | -2 | 2 | Ran dry, candidate moves to 2 |
| 3 | 2 | 1 | 1 | -1 | 2 | Banked fuel, but the total is still negative |

Answer: **-1**. A candidate survived the loop, so the total-surplus check is what produces
the correct answer here.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 53 — Maximum Subarray**: the same reset shape, without the loop and the feasibility
  test. Reset the running sum to 0 whenever it goes negative, and track the best sum seen.
- **LC 1749 — Maximum Absolute Sum of Any Subarray**: run the reset scan twice, once for
  the largest sum and once for the smallest, then take the larger magnitude.

---

## Q3. Bonuses along a row of ranked staff · LC 135 — Candy

**The problem (as an interviewer would say it)**
Staff sit in a row and each has a performance score. Everyone must get at least one bonus
unit. Anyone scoring higher than the person directly beside them must get strictly more
than that person, and this applies on both sides. Report the smallest total number of bonus
units that satisfies every rule.

**Input / Output**
- Input: `ratings` (array of ints, one score per person in row order)
- Output: the smallest total bonus units
- Constraints: 1 <= n <= 20000, values 0..20000

**Example**
```
Input:  ratings = [1,0,2]
Output: 5
Why:    the shares are 2, 1, 2, which respects both neighbours and totals 5.
```

**How to recognise it (under 2 minutes)**
- Constraints point both left and right -> one sweep can only enforce one direction.
- "smallest total" plus a floor of one -> start everyone at the floor and raise as forced.
- Comparisons are strict, so equal scores impose no rule at all.
- Two sweeps plus a maximum is the standard shape for two-sided local constraints.

**The idea in plain words**
Give everyone one unit. Sweep left to right and fix every rise: when a score beats the
person on the left, give that person one more than the left neighbour.

Sweep right to left and fix the rises in that direction the same way. Take the larger of
the two values at each seat, because the first sweep's result must survive.

*Key insight:* plain assignment in the second sweep would destroy the first sweep's work.
The maximum is what makes both constraints hold at the same time.

**Approach step by step**
1. Fill a `candies` array with 1 for everyone.
2. Sweep left to right. If `ratings[i] > ratings[i-1]`, set `candies[i] = candies[i-1] + 1`.
3. Sweep right to left. If `ratings[i] > ratings[i+1]`, set `candies[i]` to the larger of
   itself and `candies[i+1] + 1`.
4. Add up the array.

**Complexity**
- Time: O(n) because there are two linear sweeps.
- Space: O(n) for the per-person array.

**Edge cases to say out loud**
- n = 1: the answer is 1.
- Strictly rising scores: the total is 1 + 2 + ... + n. Strictly falling gives the same total.
- Equal neighbours impose nothing, so both may stay at one unit. This is the usual bug.
- A peak with steep sides is exactly where the maximum in the second sweep matters.
- The total can reach roughly n squared over two, so add it up in `long`.

**Java solution**
```java
class Solution {
    public int candy(int[] ratings) {
        final int n = ratings.length;
        int[] candies = new int[n];       // everyone starts at the floor of one unit
        Arrays.fill(candies, 1);

        // Sweep 1: beat the left neighbour wherever the score rises to the right.
        for (int person = 1; person < n; ++person)
            if (ratings[person] > ratings[person - 1])
                candies[person] = candies[person - 1] + 1;

        // Sweep 2: beat the right neighbour without undoing sweep 1, hence the max.
        for (int person = n - 2; person >= 0; --person)
            if (ratings[person] > ratings[person + 1])
                candies[person] = Math.max(candies[person], candies[person + 1] + 1);

        long total = 0;                   // the total can be large, so widen it
        for (int amount : candies) total += amount;
        return (int) total;
    }
}
```

**State-wise dry run**
Input: `ratings = [1,0,2]`.

| Step | Sweep | person | Rule checked | candies after | What happened |
|---|---|---|---|---|---|
| 1 | start | - | - | `[1,1,1]` | Everyone gets the floor of one unit |
| 2 | left to right | 1 | is 0 > 1? no | `[1,1,1]` | No rise here, leave it alone |
| 3 | left to right | 2 | is 2 > 0? yes | `[1,1,2]` | Beat the left neighbour by one |
| 4 | right to left | 1 | is 0 > 2? no | `[1,1,2]` | No rise to the right, leave it alone |
| 5 | right to left | 0 | is 1 > 0? yes | `[2,1,2]` | Beat the right neighbour, and the max keeps sweep 1 intact |

Answer: **5**, the total of `[2,1,2]`.

Second run, showing why the maximum is required. Input: `ratings = [1,2,87,87,87,2,1]`.
Sweep 1 gives `[1,2,3,1,1,1,1]`.

| Step | person | Rule checked | candies after | What happened |
|---|---|---|---|---|
| 1 | 5 | is 2 > 1? yes | `[1,2,3,1,1,2,1]` | Raised to one more than the right neighbour |
| 2 | 4 | is 87 > 2? yes | `[1,2,3,1,3,2,1]` | Raised to one more than the right neighbour |
| 3 | 3 | is 87 > 87? no | `[1,2,3,1,3,2,1]` | Equal scores impose no rule, so it stays at one |
| 4 | 2 | is 87 > 87? no | `[1,2,3,1,3,2,1]` | Keeps the 3 from sweep 1, which a plain assignment would have wiped |
| 5 | 1 | is 2 > 87? no | `[1,2,3,1,3,2,1]` | No change |
| 6 | 0 | is 1 > 2? no | `[1,2,3,1,3,2,1]` | No change |

Answer: **13**. Step 4 is the row that proves the maximum is not optional.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1846 — Maximum Element After Decreasing and Rearranging**: sort ascending, then one
  sweep with `values[i] = min(values[i], values[i-1] + 1)`. The constraint points one way,
  so one sweep is enough. The first element is forced to 1.
- **LC 406 — Queue Reconstruction by Height**: sort by height descending, ties by the count
  ascending, then insert each person at the index equal to their count. Everyone already
  placed is at least as tall, so that index is exact and later inserts cannot break it.
  `ArrayList.add(index, x)` makes it O(n^2), and a Fenwick tree finding the k-th empty slot gives
  O(n log n).

---

## Q4. Split a label so no letter spans two pieces · LC 763 — Partition Labels

**The problem (as an interviewer would say it)**
A packing line prints one long label of lowercase letters. It must be cut into pieces so
that each letter appears in exactly one piece. Cut it into as many pieces as possible, and
report the length of each piece in order.

**Input / Output**
- Input: `text` (string of lowercase letters)
- Output: list of piece lengths, left to right
- Constraints: 1 <= length <= 500, lowercase letters only

**Example**
```
Input:  text = "ababcbacadefegdehijhklij"
Output: [9,7,8]
Why:    a, b and c all finish by index 8, so the first cut cannot come earlier.
```

**How to recognise it (under 2 minutes)**
- "each letter in one piece only" -> every letter's last position must sit inside its piece.
- "as many pieces as possible" -> cut at the earliest legal point every time.
- The alphabet is fixed at 26 -> one small array holds every last position.
- Each letter behaves like the span from its first to its last index, so this is interval merging.

**The idea in plain words**
First record where each letter appears for the last time. Then walk the label keeping a
window. For each character, stretch the window end to that letter's last position.

When the walk reaches the window end, every letter inside the window has finished. Cut
there, record the length, and start a new window on the next character.

*Key insight:* the earliest legal cut is also the best cut. Cutting earlier would split a
letter, and cutting later would merge two pieces that could have been separate.

**Approach step by step**
1. Scan once and store the last index of each of the 26 letters.
2. Set `windowStart = 0` and `windowEnd = 0`.
3. Walk positions left to right, stretching `windowEnd` to the current letter's last index.
4. When the position equals `windowEnd`, record `windowEnd - windowStart + 1`.
5. Set `windowStart` to the next position and continue.

**Complexity**
- Time: O(n) because there are two linear scans.
- Space: O(1) extra because the last-index table is a fixed 26 entries.

**Edge cases to say out loud**
- One character: the answer is `[1]`.
- All letters distinct: n pieces of length 1.
- All characters the same letter: one piece of length n.
- A letter that reappears at the very end, such as "abca": one piece of length 4.
- For an arbitrary alphabet, swap the 26-entry array for a hash map, and nothing else changes.

**Java solution**
```java
class Solution {
    public List<Integer> partitionLabels(String text) {
        int[] lastIndex = new int[26];
        Arrays.fill(lastIndex, -1);
        for (int position = 0; position < text.length(); ++position)
            lastIndex[letterNumber(text.charAt(position))] = position;

        List<Integer> pieceLengths = new ArrayList<>();
        int windowStart = 0;
        int windowEnd = 0;

        for (int position = 0; position < text.length(); ++position) {
            windowEnd = Math.max(windowEnd, lastIndex[letterNumber(text.charAt(position))]);

            final boolean everyLetterInsideHasFinished = (position == windowEnd);
            if (everyLetterInsideHasFinished) {
                pieceLengths.add(windowEnd - windowStart + 1);
                windowStart = position + 1;
            }
        }
        return pieceLengths;
    }

    private static int letterNumber(char character) { return character - 'a'; }
}
```

**State-wise dry run**
Input: `text = "ababcbacadefegdehijhklij"`. Last positions: a 8, b 5, c 7, d 14, e 15,
f 11, g 13, h 19, i 22, j 23, k 20, l 21.

| Step | position | letter | its last index | windowEnd | windowStart | What happened |
|---|---|---|---|---|---|---|
| 1 | 0 | a | 8 | 8 | 0 | Window must stretch to index 8 |
| 2 | 1 | b | 5 | 8 | 0 | Already covered |
| 3 | 2 | a | 8 | 8 | 0 | Already covered |
| 4 | 3 | b | 5 | 8 | 0 | Already covered |
| 5 | 4 | c | 7 | 8 | 0 | Already covered |
| 6 | 5 | b | 5 | 8 | 0 | Last b, but the window still runs to 8 |
| 7 | 6 | a | 8 | 8 | 0 | Already covered |
| 8 | 7 | c | 7 | 8 | 0 | Last c, still inside the window |
| 9 | 8 | a | 8 | 8 | 9 | Position met the window end, cut a piece of length 9 |
| 10 | 9 | d | 14 | 14 | 9 | New window must stretch to index 14 |
| 11 | 10 | e | 15 | 15 | 9 | Stretched further to index 15 |
| 12 | 11 | f | 11 | 15 | 9 | Already covered |
| 13 | 12 | e | 15 | 15 | 9 | Already covered |
| 14 | 13 | g | 13 | 15 | 9 | Already covered |
| 15 | 14 | d | 14 | 15 | 9 | Last d, still inside the window |
| 16 | 15 | e | 15 | 15 | 16 | Position met the window end, cut a piece of length 7 |
| 17 | 16 | h | 19 | 19 | 16 | New window must stretch to index 19 |
| 18 | 17 | i | 22 | 22 | 16 | Stretched to index 22 |
| 19 | 18 | j | 23 | 23 | 16 | Stretched to index 23 |
| 20 | 19 | h | 19 | 23 | 16 | Last h, still inside the window |
| 21 | 20 | k | 20 | 23 | 16 | Already covered |
| 22 | 21 | l | 21 | 23 | 16 | Already covered |
| 23 | 22 | i | 22 | 23 | 16 | Already covered |
| 24 | 23 | j | 23 | 23 | 24 | Position met the window end, cut a piece of length 8 |

Answer: **`[9,7,8]`**. The three cuts happen at steps 9, 16 and 24, each at the first
position where nothing inside the window reappears later.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 56 — Merge Intervals**: treat each letter as the interval from its first to its last
  index, sort by start, and merge overlaps. The merged intervals are today's pieces. LC 763
  is the O(n) special case, because the scan already meets those intervals in start order.

---

## Q5. Fewest charging stops on a long drive · LC 871 — Minimum Number of Refueling Stops

**The problem (as an interviewer would say it)**
A car drives to a destination a known distance away. It starts with a known amount of fuel,
and one unit of fuel covers one unit of distance. Charging points sit along the road at
known positions, each offering a known amount of fuel, and the tank has no limit. Report
the smallest number of stops needed to arrive, or -1 if arriving is impossible.

**Input / Output**
- Input: `target` (int), `startFuel` (int), `stations` (array of `[position, fuel]`, sorted by position)
- Output: the least number of stops, or -1
- Constraints: 1 <= target, startFuel <= 10^9, up to 500 stations, positions strictly increasing

**Example**
```
Input:  target = 100, startFuel = 10, stations = [[10,60],[20,30],[30,30],[60,40]]
Output: 2
Why:    take the 60 at position 10 and the 40 at position 60, which covers 110 in total.
```

**How to recognise it (under 2 minutes)**
- "smallest number of stops" plus options passed in order -> count commitments, not distance.
- Skipping a station now may be regretted later -> defer the decision instead of guessing.
- Fuel amounts differ, so you want the largest available option when forced to stop.
- Largest available at an arbitrary moment -> a max-heap.

**The idea in plain words**
Drive as far as the fuel allows. Every charging point you pass goes into a max-heap of
options you could still claim. You never decide at the point itself.

When the fuel cannot reach the destination, you must claim one option. Take the largest in
the heap, add its fuel, and count a stop. An empty heap means arriving is impossible.

*Key insight:* a station you drove past is still claimable. Claiming it only changes how
much fuel you had, not where you are. That is why deciding late is safe.

**The template, worth memorising**
```
walk the options in the order you meet them
    push each reachable option into a max-heap
    while the constraint is broken:
        if the heap is empty, report failure
        commit to the top of the heap, pop it, count it
```

**Approach step by step**
1. Set `fuel = startFuel`, `stops = 0`, `nextStation = 0`, and an empty max-heap.
2. While `fuel < target`, push every station whose position is at most `fuel`.
3. If the heap is empty, return -1.
4. Add the largest heap value to `fuel`, pop it, and add one stop.
5. Return `stops` once the fuel covers the target.

**Complexity**
- Time: O(n log n) because each station is pushed once and popped at most once.
- Space: O(n) for the heap.

**Edge cases to say out loud**
- `startFuel >= target`: the answer is 0, so the loop must be a while, not a do-while.
- No stations: 0 when the start fuel is enough, otherwise -1.
- A station exactly at the current fuel is reachable, so the comparison uses at most, not less than.
- A station exactly at the target is legal but useless.
- Stations offering 0 fuel are safe, because every round pops one option and never pushes it back.
- `startFuel` plus all station fuel can pass int range, so hold the fuel in `long`.
- Positions are given sorted. Sort them first if that is not guaranteed.

**Java solution**
```java
class Solution {
    public int minRefuelStops(int target, int startFuel, int[][] stations) {
        // Max-heap of the fuel at stations we already passed.
        PriorityQueue<Integer> passedStationFuel = new PriorityQueue<>(Comparator.reverseOrder());   // options we could still claim
        long fuel = startFuel;                   // widened: the sum can pass int range
        int stops = 0;
        int nextStation = 0;
        final int stationCount = stations.length;

        while (fuel < target) {
            // Every station we can already reach stays claimable in hindsight.
            while (nextStation < stationCount && stations[nextStation][0] <= fuel) {
                passedStationFuel.offer(stations[nextStation][1]);
                ++nextStation;
            }
            if (passedStationFuel.isEmpty()) return -1;   // nothing left to claim

            fuel += passedStationFuel.poll();             // claim the largest option
            ++stops;
        }
        return stops;
    }
}
```

**State-wise dry run**
Input: `target = 100`, `startFuel = 10`,
`stations = [[10,60],[20,30],[30,30],[60,40]]`.

| Step | fuel before | Stations pushed | Heap | Claimed | fuel after | stops | What happened |
|---|---|---|---|---|---|---|---|
| 1 | 10 | `[10,60]` | {60} | 60 | 70 | 1 | Only one point is reachable, so claim it |
| 2 | 70 | `[20,30]`, `[30,30]`, `[60,40]` | {40,30,30} | 40 | 110 | 2 | Three more points became reachable, claim the largest |
| 3 | 110 | none | {30,30} | - | 110 | 2 | Fuel now covers the target, so the loop ends |

Answer: **2**. The heap let the 60 and then the 40 be claimed in the best order. No
lookahead was needed at either point.

Second run, the impossible case. Input: `target = 100`, `startFuel = 1`,
`stations = [[10,100]]`.

| Step | fuel before | Stations pushed | Heap | What happened |
|---|---|---|---|---|
| 1 | 1 | none, since position 10 is past the fuel | empty | Heap is empty and the target is unreached |

Answer: **-1**. Nothing was ever reachable, so no option could be claimed.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 502 — IPO**: sort projects by the capital they need, push each affordable project's
  profit into a max-heap as capital grows, and take the top up to k times. The scan offers
  options and the heap commits, exactly as here.
- **LC 1833 — Maximum Ice Cream Bars**: the collapsed case. Sort prices ascending and buy
  greedily, because the option set never changes, so no heap is needed.
- **LC 2126 — Destroying Asteroids**: sort masses ascending, accumulate, and fail on the
  first one you cannot absorb. You take a prefix, not a chosen subset, so again no heap.
- **LC 2895 — Minimum Processing Time**: sort processor times ascending and task times
  descending, then give the biggest tasks to the earliest processors. Swapping any
  mismatched pair cannot lower the maximum.
- **LC 1353 — Maximum Number of Events That Can Be Attended**: sweep the day counter, push
  events whose start has arrived into a min-heap keyed by end day, drop expired events, and
  attend one per day. The heap is ordered by deadline instead of value. Unweighted counting
  means greedy, while a weighted version becomes DP, which is LC 1235.
- **LC 1665 — Minimum Initial Energy to Finish Tasks**: sort by actual cost minus minimum
  requirement, descending, then accumulate the requirement. For two neighbouring tasks, the
  order with the larger slack first needs the smaller start.

---

## 60-second recap

**LC 45 — Jump Game II.** Levels over an array. `farthestReach = max(farthestReach, index + nums[index])`,
and at `index == currentReach` spend one jump and set `currentReach = farthestReach`. Loop
stops before the last index. O(n) time, O(1) space. n = 1 gives 0.

**LC 134 — Gas Station.** Reduce to `surplus = gas - cost`. An answer exists only when the
total surplus is at least zero. When the tank goes negative, move the candidate to the next
depot and reset the tank. Reason: a stretch that runs dry rules out every start inside it.

**LC 135 — Candy.** Two sweeps. Left to right sets `candies[i] = candies[i-1] + 1` on a
rise. Right to left takes the maximum of the current value and `candies[i+1] + 1`. Equal
scores impose no rule. Add the total in `long`.

**LC 763 — Partition Labels.** Record each letter's last index. Stretch the window end to
it, and cut when the position meets the window end. Same as merging one interval per letter.

**LC 871 — Minimum Refueling Stops.** Decide in hindsight. The scan pushes reachable options
into a max-heap, and you commit only when the constraint breaks. An empty heap means -1.
Hold the fuel in `long`. A station exactly at the current fuel is reachable.

**Choosing between them.** Unweighted "how many" points to a greedy heap. Weighted "most
value" points to DP, which is LC 1235. Once the reachable set stops being a run of
neighbouring indices, drop the greedy and run a search.
