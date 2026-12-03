# Day 21 (Tue Sep 1) — Greedy — 5 problems

Concepts: `concepts/greedy/`

**Today's single idea:** a greedy solution is worthless without the **exchange
argument** — the sentence that explains why the locally-best choice cannot be beaten.
In an interview, the proof sketch *is* the answer; the code is 10 lines. For each of
today's five, memorize the one-sentence justification, not just the loop.

**The five justification patterns you will reuse forever:**

| Problem | Greedy choice | Why it is safe (one sentence) |
|---|---|---|
| 45 | extend to the farthest reachable index within the current layer | BFS layers: any index reachable in `k` jumps is inside layer `k`, so taking the farthest never loses a reachable index |
| 134 | restart the candidate start right after any prefix that goes negative | if a prefix from `s` goes negative at `i`, no start in `[s, i]` can survive `i` either |
| 135 | satisfy the left neighbour constraint, then the right one | the two constraints are independent; `max` of the two passes satisfies both minimally |
| 763 | close the partition at the last occurrence of everything seen | a letter must live in one partition, so the partition cannot end before that letter's last index |
| 871 | decide *in hindsight* which fuel you took, using a max-heap | any station you have passed is still available to "have taken"; taking the biggest first minimizes the count |

**871 is the gateway pattern.** "Retrospective greedy" — pass over the input pushing
options into a heap, and only *commit* to an option at the moment you are forced to.
Six problems fall to it (see the unlocks). Learn it as a template, not as one
problem.

---

## LC 45 — Jump Game II

**Recognize (target <2 min):**
"Minimum number of jumps to reach the last index" → **minimum steps** on an implicit
graph where node `i` has edges to `i+1 .. i+nums[i]` → BFS. But the graph has a
special shape (every edge goes forward to a contiguous range), so BFS layers are
**contiguous intervals of indices** and can be tracked with two integers instead of a
queue. That collapse is the insight.

**Plan (say aloud before coding) — say "BFS layers over an array":**
- `curEnd` = the last index of the current BFS layer (everything reachable in
  `jumps` jumps).
- `farthest` = the farthest index reachable from anywhere in the current layer, i.e.
  the last index of the **next** layer.
- Sweep `i` from `0` to `n-2` (**stop before the last index** — arriving at it needs
  no further jump). Update `farthest = max(farthest, i + nums[i])`. When `i == curEnd`
  you have exhausted the layer → `++jumps; curEnd = farthest;`
- Complexity: **O(n)** time, **O(1)** space. Contrast with the DP `O(n²)` and the
  explicit BFS `O(n)`-with-a-queue: same asymptotics, better constants and no queue.

**Edge cases to state:**
- `n == 1` → answer 0. The loop condition `i + 1 < n` handles it without a special
  case (nice property to point out).
- `nums[0] == 0` with `n > 1` → unreachable; LC guarantees reachability, so say
  "given the guarantee, I don't need the `curEnd == i && farthest == i` check —
  otherwise I'd add it and return -1". That is LC 55's territory.
- Big jumps overshooting the end (`i + nums[i] >= n`) — harmless, `max` just saturates;
  no clamping needed.
- All ones → answer `n - 1`.
- Overflow: `i + nums[i]` fits `int` at LC bounds; mention it.

**C++ reference:**

```cpp
class Solution {
public:
    int jump(vector<int>& nums) {
        const int n = nums.size();
        int jumps = 0;        // layers consumed so far
        int curEnd = 0;       // last index of the current BFS layer
        int farthest = 0;     // last index of the NEXT layer

        // stop at n-2: standing on the last index means we already arrived
        for (int i = 0; i + 1 < n; ++i) {
            farthest = max(farthest, i + nums[i]);
            if (i == curEnd) {          // current layer exhausted → step into the next
                ++jumps;
                curEnd = farthest;
            }
        }
        return jumps;
    }
};
```

**Dry run:** `nums = [2,3,1,1,4]` (n = 5, expected 2).

| i | nums[i] | farthest | i == curEnd? | jumps | curEnd |
|---|---|---|---|---|---|
| 0 | 2 | max(0, 2) = 2 | 0 == 0 ✔ | 1 | 2 |
| 1 | 3 | max(2, 4) = 4 | 1 == 2 ✘ | 1 | 2 |
| 2 | 1 | max(4, 3) = 4 | 2 == 2 ✔ | 2 | 4 |
| 3 | 1 | max(4, 4) = 4 | 3 == 4 ✘ | 2 | 4 |
| — | loop ends at i = 3 (n-2) | | | **2** | |

Read the layers off the table: layer 0 = `{0}`, layer 1 = `{1,2}`, layer 2 =
`{3,4}` — index 4 lives in layer 2, so the answer is 2. ✔ Saying it in layer language
is what makes the interviewer trust the greedy.

**Unlocks:**
- **55 Jump Game** (can you reach the end at all) — one variable: sweep keeping
  `reach = max(reach, i + nums[i])`, and `if (i > reach) return false;`. Same
  farthest-reachable idea with the layer bookkeeping deleted. Edge case it adds: a
  `0` that strands you mid-array.
- **1306 Jump Game III** (jump `±arr[i]`, reach a zero) — edges now go **backwards
  too**, so the contiguous-interval collapse dies and you need a real BFS/DFS with a
  visited array. This is the problem that shows you *why* 45's two-integer trick works
  only for forward-contiguous edges — a great thing to say aloud.
- **1340 / 3660-type** (jump with a distance limit and value constraints) — the graph
  view again, but edges are filtered by a predicate, so it becomes DP over a sorted
  order or memoized DFS. Cue: once the reachable set stops being an interval,
  abandon greedy.

---

### 45-min SIM

## LC 134 — Gas Station

> **Full interview format.** Clarify → examples → approach + complexity **before**
> typing → code → dry run → edge sweep. The whole value of this problem is the
> **proof**; if you code it in 3 minutes and cannot justify the reset, you failed the
> round.

**Clarifying questions to actually ask:** Is the answer guaranteed unique if it
exists? (Yes — worth confirming; it constrains the solution.) Can the arrays be
empty? Are values non-negative? Do I travel only clockwise? Must I return the
*index*, not the amount of gas?

**Recognize (target <2 min):**
Circular array, "start somewhere and never go negative", "answer is unique if it
exists" → **single-pass greedy with a reset**, `O(n)` / `O(1)`. The brute force is
`O(n²)` (try every start); the cue that greedy exists is the uniqueness guarantee
plus the fact that `diff[i] = gas[i] - cost[i]` turns it into "find a rotation whose
every prefix sum is ≥ 0".

**Plan (say aloud before coding):**
1. Reduce to one array: `d[i] = gas[i] - cost[i]`. The question becomes: find a
   rotation start `s` such that every prefix sum of the rotated `d` is ≥ 0.
2. **Feasibility:** an answer exists **iff `total = Σ d[i] ≥ 0`**. If the total is
   negative you burn more than you carry, whatever the start.
3. **Locating it:** walk once with a running `tank`. Whenever `tank` drops below 0 at
   index `i`, set `start = i + 1` and `tank = 0`.
4. Answer: `total >= 0 ? start : -1`.
- Complexity: **O(n)** time, **O(1)** space, single pass.

**The reset proof — deliver this verbatim, it is the answer:**

> Suppose we start at `s` and the tank first goes negative arriving at `i`. Then for
> every `j` in `[s, i]`, starting at `j` also fails to pass `i`. Why: the prefix sum
> from `s` to `j-1` was ≥ 0 at every step (otherwise we would have failed earlier),
> so `sum(j..i) = sum(s..i) - sum(s..j-1) ≤ sum(s..i) < 0`. Subtracting a
> non-negative quantity from a negative one keeps it negative. So no start in
> `[s, i]` can work, and it is safe to jump the candidate all the way to `i + 1` —
> that is why one pass suffices instead of n.
>
> And if `total ≥ 0`, the final surviving `start` **must** work: the segment from
> `start` to the end never went negative by construction, and the wrap-around segment
> `[0, start-1]` has sum `total - sum(start..n-1) ≤ 0`… i.e. all the deficit lives
> before `start`, and we arrive at `start` having already banked the surplus. Since
> the answer is unique when it exists, that surviving candidate is it.

**Edge cases to state:**
- `total < 0` → `-1`. Must be checked; the loop alone will happily return a `start`.
- `n == 1` → answer is `0` if `gas[0] >= cost[0]`, else `-1`. Falls out of the code.
- `start` can end up equal to `n` (the tank went negative on the last step) — but
  that only happens when `total < 0`, so the `-1` branch catches it. **Say this out
  loud**, because an interviewer will ask whether you can return an out-of-range
  index. (Proof: if `start == n`, the last leg was negative, and every earlier
  segment we abandoned was also negative, so the sum of all of them — which is
  `total` — is negative.)
- All stations exactly break even (`d[i] == 0` for all) → returns 0, correct.
- Overflow: sums bounded by `n · max(gas)`; at LC bounds `int` is fine, but say
  "I'd use `long long` if the bounds grew".

**C++ reference:**

```cpp
class Solution {
public:
    int canCompleteCircuit(vector<int>& gas, vector<int>& cost) {
        int total = 0;    // Σ (gas[i] - cost[i]) → decides IF an answer exists
        int tank  = 0;    // running fuel from the current candidate start
        int start = 0;    // current candidate

        for (int i = 0; i < (int)gas.size(); ++i) {
            const int d = gas[i] - cost[i];
            total += d;
            tank  += d;
            if (tank < 0) {       // cannot pass i from `start` → and neither can any
                start = i + 1;    // index in [start, i]  (see the proof)
                tank  = 0;
            }
        }
        return total >= 0 ? start : -1;
    }
};
```

**Dry run:** `gas = [1,2,3,4,5]`, `cost = [3,4,5,1,2]` → `d = [-2,-2,-2,3,3]`,
expected answer 3.

| i | d | total | tank before | tank after | reset? | start |
|---|---|---|---|---|---|---|
| 0 | -2 | -2 | 0 | -2 | yes | 1 |
| 1 | -2 | -4 | 0 | -2 | yes | 2 |
| 2 | -2 | -6 | 0 | -2 | yes | 3 |
| 3 | +3 | -3 | 0 | 3 | no | 3 |
| 4 | +3 | **0** | 3 | 6 | no | 3 |

`total = 0 ≥ 0` → return **3**. ✔ Verify by hand: start at 3 → tank 4-1=3 → +5-2=6 →
+1-3=4 → +2-4=2 → +3-5=0, never negative. ✔

Second dry run (the failure case): `gas = [2,3,4]`, `cost = [3,4,3]` → `d =
[-1,-1,1]`, `total = -1 < 0` → return **-1**, even though the loop leaves
`start = 2`. This is the case that proves the `total` check is not optional.

**Post-mortem (2 min, timer still running):** did you state the feasibility test
*before* coding? did you deliver the reset proof unprompted? did you note that
`start` can reach `n`? Log recognition time in `PROGRESS.md`.

**Unlocks:** none in the master plan — but the "prefix-sum reset" shape is the same
one behind Kadane (LC 53, Day 16: reset the running sum at 0) and LC 1749. Point out
the family resemblance if asked; 134 is Kadane with a feasibility test bolted on.

---

## LC 135 — Candy

**Recognize (target <2 min):**
Each child needs strictly more candy than a *lower-rated neighbour*, on **both**
sides, minimize the total → **two-pass local-constraint propagation** (left→right,
then right→left, take the max). The recognition cue: the constraint mentions two
directions, and a single sweep can only enforce one of them.

**Plan (say aloud before coding):**
- Start everyone at 1 (the "≥ 1 candy" floor).
- **Pass 1, left→right:** if `ratings[i] > ratings[i-1]`, then `c[i] = c[i-1] + 1`.
  This enforces every *rising* constraint.
- **Pass 2, right→left:** if `ratings[i] > ratings[i+1]`, then
  `c[i] = max(c[i], c[i+1] + 1)`. The **`max` is the crux** — plain assignment would
  destroy the left constraint you just satisfied.
- Sum.
- Complexity: **O(n)** time, **O(n)** space. Mention the O(1)-space slope-counting
  variant exists (count up-runs and down-runs and add the triangular numbers, fixing
  the peak) but that the two-pass is the one you write under time pressure.
- Why it is minimal: each `c[i]` is set to the smallest value satisfying its two
  constraints given its neighbours; no assignment is ever larger than forced.

**Edge cases to state:**
- `n == 1` → 1.
- Strictly increasing → `1+2+...+n`. Strictly decreasing → same total (mirrored).
- **Plateaus** (equal adjacent ratings) impose **no** constraint — both comparisons
  are strict `>`, so equal neighbours are free to both be 1. This is the #1 bug
  source. Hand-test `[1,2,2,1]`: pass 1 → `[1,2,1,1]`; pass 2 at i=2 (`2 > 1`) →
  `c[2] = max(1, c[3]+1) = 2`, at i=1 (`2 > 2` false) → unchanged, at i=0
  (`1 > 2` false) → unchanged → `[1,2,2,1]`, total **6**. The two 2s coexist at
  different candy counts only because of the *outer* constraints, not each other.
- A peak with steep sides, e.g. `[1,3,2,2,1]` — the `max` in pass 2 matters exactly
  at the peak.
- Overflow: total ≤ ~n²/2; at n = 2·10⁴ that is 2·10⁸ — **fits int but is close**.
  Accumulate into `long long` or `int` with `0` as the init type (`accumulate(...,
  0LL)`); say this, it is a real trap.

**C++ reference:**

```cpp
class Solution {
public:
    int candy(vector<int>& ratings) {
        const int n = ratings.size();
        vector<int> c(n, 1);                       // floor: everyone gets ≥ 1

        // pass 1: satisfy every "greater than my LEFT neighbour" constraint
        for (int i = 1; i < n; ++i)
            if (ratings[i] > ratings[i - 1]) c[i] = c[i - 1] + 1;

        // pass 2: satisfy every "greater than my RIGHT neighbour" constraint,
        // WITHOUT breaking pass 1 → hence max(), not assignment
        for (int i = n - 2; i >= 0; --i)
            if (ratings[i] > ratings[i + 1]) c[i] = max(c[i], c[i + 1] + 1);

        return (int)accumulate(c.begin(), c.end(), 0LL);   // 0LL: total can be ~n²/2
    }
};
```

**Dry run:** `ratings = [1,0,2]` (expected 5).

Init `c = [1,1,1]`.
Pass 1: i=1 → `0 > 1`? no. i=2 → `2 > 0`? yes → `c[2] = c[1]+1 = 2`. → `c = [1,1,2]`.
Pass 2: i=1 → `0 > 2`? no. i=0 → `1 > 0`? yes → `c[0] = max(1, c[1]+1) = 2`. →
`c = [2,1,2]`. Total **5**. ✔

Second dry run showing why `max` is mandatory: `ratings = [1,2,87,87,87,2,1]`.
Pass 1 → `[1,2,3,1,1,1,1]`. Pass 2 from the right → i=5: `2>1` → `c[5] = 2`; i=4:
`87>2` → `c[4] = 3`; i=3: `87>87`? no → stays 1; i=2: `87>87`? no → **stays 3**
(this is where a plain assignment would have wiped the 3 down to 1 and broken
`c[2] > c[1]`). Result `[1,2,3,1,3,2,1] = 13`. ✔

**Unlocks:**
- **1846 Maximum Element After Decreasing and Rearranging** — sort ascending, then a
  single left→right pass with `a[i] = min(a[i], a[i-1] + 1)`. Same "propagate a local
  constraint in one sweep" shape, but the constraint is one-directional, so **one**
  pass suffices — the useful contrast with 135. Edge: first element is forced to 1.
- **406 Queue Reconstruction by Height** — greedy with a different flavour: sort by
  height **descending**, ties by `k` **ascending**, then `insert` each person at index
  `k`. It works because everyone already placed is taller-or-equal, so a newcomer's
  `k` is exactly its insertion index and later (shorter) insertions cannot invalidate
  it. `O(n²)` with `vector::insert`; mention a BIT/segment-tree "find the k-th empty
  slot" version for `O(n log n)`. The transferable idea: **process in an order that
  makes each greedy decision permanent.**

---

## LC 763 — Partition Labels

**Recognize (target <2 min):**
"Partition the string so that each letter appears in at most one part" + "as many
parts as possible" → **last-occurrence window**. Cue: the constraint is per-letter
containment, so precomputing each letter's final index converts the problem into
"extend the current window to the max last-occurrence seen, cut when i reaches it".
This is 56-Merge-Intervals in disguise (each letter is the interval
`[first, last]`), which is the sentence to say.

**Plan (say aloud before coding):**
- Pass 1: `last[26]` = last index of each letter. (Only 26 letters — say the bound.)
- Pass 2: keep `start` and `end`. For each `i`: `end = max(end, last[s[i]])`. When
  `i == end`, close the partition: push `end - start + 1`, set `start = i + 1`.
- Why maximal: cutting any earlier would split a letter across parts (its last
  occurrence lies beyond the cut), so `i == end` is the **earliest legal** cut — and
  cutting as early as legally possible maximizes the number of parts.
- Complexity: **O(n)** time, **O(1)** space (26 ints, alphabet-bounded).

**Edge cases to state:**
- Single character → `[1]`.
- All distinct letters → n parts of size 1.
- All the same letter → one part of size n.
- The whole string is one part (`"abca"`) → `[4]`.
- If the alphabet were Unicode/arbitrary, swap `int[26]` for a hash map — say it; the
  algorithm is unchanged.

**C++ reference:**

```cpp
class Solution {
public:
    vector<int> partitionLabels(string s) {
        int last[26] = {};                                   // letter → final index
        for (int i = 0; i < (int)s.size(); ++i) last[s[i] - 'a'] = i;

        vector<int> res;
        int start = 0, end = 0;
        for (int i = 0; i < (int)s.size(); ++i) {
            end = max(end, last[s[i] - 'a']);                // window must reach here
            if (i == end) {                                  // earliest legal cut
                res.push_back(end - start + 1);
                start = i + 1;
            }
        }
        return res;
    }
};
```

**Dry run:** `s = "ababcbacadefegdehijhklij"` (expected `[9,7,8]`).

`last`: a→8, b→5, c→7, d→14, e→15, f→11, g→13, h→19, i→22, j→23, k→20, l→21.

| i | s[i] | last | end | cut? |
|---|---|---|---|---|
| 0 | a | 8 | 8 | no |
| 1..4 | b,a,b,c | 5,8,5,7 | 8 | no |
| 5..7 | b,a,c | 5,8,7 | 8 | no |
| 8 | a | 8 | 8 | **i == end → part [0,8], len 9**, start = 9 |
| 9 | d | 14 | 14 | no |
| 10..14 | e,f,e,g,d | 15,11,15,13,14 | 15 | no (end grew to 15 at i=10) |
| 15 | e | 15 | 15 | **part [9,15], len 7**, start = 16 |
| 16 | h | 19 | 19 | no |
| 17..22 | i,j,h,k,l,i | 22,23,19,20,21,22 | 23 | no |
| 23 | j | 23 | 23 | **part [16,23], len 8** |

→ `[9,7,8]` ✔

**Unlocks:**
- **56 Merge Intervals** (link) — make each letter the interval `[first, last]`, sort
  by start, merge overlaps: you get today's partitions. Two different-looking problems,
  one algorithm. If asked to *generalize* 763 to arbitrary tokens with arbitrary
  spans, that is literally 56 (Day 15 material) — and 763 is the O(n) special case
  because the "intervals" are already generated in start order by the scan.

---

## LC 871 — Minimum Number of Refueling Stops

**Recognize (target <2 min):**
"Minimum number of stops", you pass options in order, and **you may skip an option
now and regret it later** → **retrospective greedy with a max-heap**. The cue that
separates this from ordinary greedy: at a station you cannot tell whether refueling is
optimal, but you *can* defer the decision — pretend you did not stop, and if you run
dry later, retroactively claim the biggest station you have already passed.

This is the **gateway pattern for six problems** (see unlocks). Learn the template.

**The retrospective-greedy template (memorize the shape):**

```
sort/iterate the options in the order you encounter them
for each option in order:
    push option into a max-heap of "things I could still have taken"
    while (constraint violated):
        if heap empty → impossible
        commit to heap.top(); pop; ++count
```
Because the options are only *offered* by the scan and *committed* by the violation,
you never take a stop you did not need, and when you must take one you take the most
valuable available. **Exchange argument:** if an optimal solution uses `k` stops and
you have used `j ≤ k` stops with at least as much fuel at every point (you always
took the largest available), you can always match it — so your count is minimal.

**Plan (say aloud before coding):**
- `fuel = startFuel`, `stops = 0`, `i = 0`, max-heap of station capacities.
- While `fuel < target`: push every station at position `≤ fuel` into the heap
  (they are reachable, so they are *available in hindsight*); if the heap is empty,
  return `-1`; else pop the biggest, add it to `fuel`, `++stops`.
- Complexity: **O(n log n)** time, **O(n)** space. Contrast with the DP
  `dp[t] = farthest distance using t stops` which is `O(n²)` time / `O(n)` space —
  mention it, because interviewers often ask for a second solution, and the DP is the
  one that generalizes when stations are not sorted by position.

**Edge cases to state:**
- `startFuel >= target` → 0 stops, no loop iterations. Verify your loop is
  `while (fuel < target)` not `do..while`.
- Empty `stations` → 0 if reachable, else -1.
- A station exactly at `fuel` is reachable (`<=`, not `<`) — off-by-one that silently
  loses answers.
- A station exactly at `target` is useless but harmless.
- Stations with **0 fuel** → pushing them is fine; popping a 0 makes no progress, but
  the heap will only hand you a 0 when nothing better exists, and then the next
  iteration finds the heap empty (or another 0) → terminates. Worth stating: no
  infinite loop, because every iteration pops one element and never re-pushes.
- Overflow: `startFuel + Σ capacities` can exceed `int` at LC bounds → accumulate
  `fuel` in **`long long`**. This is the trap that fails submissions.
- Stations are guaranteed sorted by position; if not, sort first (say it).

**C++ reference:**

```cpp
class Solution {
public:
    int minRefuelStops(int target, int startFuel, vector<vector<int>>& stations) {
        priority_queue<int> avail;      // capacities of stations already PASSED
        long long fuel = startFuel;     // long long: sum can exceed int
        int stops = 0, i = 0;
        const int n = stations.size();

        while (fuel < target) {
            // every station we can already reach becomes available "in hindsight"
            while (i < n && stations[i][0] <= fuel) {
                avail.push(stations[i][1]);
                ++i;
            }
            if (avail.empty()) return -1;      // stuck: nothing left to have taken
            fuel += avail.top();               // retroactively take the biggest
            avail.pop();
            ++stops;
        }
        return stops;
    }
};
```

**Dry run:** `target = 100`, `startFuel = 10`,
`stations = [[10,60],[20,30],[30,30],[60,40]]` (expected 2).

| iteration | fuel | stations pushed (pos ≤ fuel) | heap | pop | fuel after | stops |
|---|---|---|---|---|---|---|
| 1 | 10 | `[10,60]` | {60} | 60 | 70 | 1 |
| 2 | 70 | `[20,30]`, `[30,30]`, `[60,40]` | {40,30,30} | 40 | 110 | 2 |
| — | 110 ≥ 100 → exit | | | | | **2** |

✔ Notice what the heap bought us: at position 10 we did not know whether to stop; by
the time we needed fuel we could pick the 60 **and** later the 40 in the best order,
without any lookahead.

Failure dry run: `target = 100`, `startFuel = 1`, `stations = [[10,100]]` → loop:
`fuel = 1 < 100`; no station has `pos ≤ 1`; heap empty → **-1** ✔.

**Unlocks (all six are the same template — this is why 871 is the anchor):**
- **502 IPO** — maximize capital with at most `k` projects. Sort projects by capital
  required; push every affordable project's *profit* into a max-heap as capital grows;
  take the top `k` times. Identical shape: scan offers options, heap commits.
- **1833 Maximum Ice Cream Bars** — the degenerate case: sort ascending and take
  greedily; no heap needed because the options never change. Good to name as "the
  version where the heap collapses to a sort".
- **2126 Destroying Asteroids** — sort ascending, accumulate mass, fail on the first
  unaffordable one. Same "sort + running capacity" skeleton, no hindsight needed;
  contrast it with 871 to show you know *when* the heap is required (only when you
  must choose a subset, not a prefix).
- **2895 Minimum Processing Time** — sort processor times ascending, task times
  descending, and pair the biggest tasks with the earliest processors. Exchange
  argument: swapping any mismatched pair does not improve the max.
- **1353 Maximum Number of Events That Can Be Attended** — sweep the day counter; push
  events whose start ≤ today into a **min-heap by end day**; pop expired; attend one
  per day. Here the heap is ordered by *deadline*, not value — the same retrospective
  structure with a different key. Frequently confused with LC 1235 (Day 15,
  weighted → DP not greedy): the cue is unweighted/count-only ⇒ greedy heap;
  weighted ⇒ DP.
- **1665 Minimum Initial Energy to Finish Tasks** — sort by `actual - minimum`
  descending, then simulate accumulating the requirement. The exchange argument is the
  interesting part: for two adjacent tasks the ordering that minimizes the needed
  start is the one with the larger `minimum - actual` slack first.

---

## 60-second recap

> ```
> ┌──────────────────────────────────────────────────────────────────────────┐
> │ DAY 21 RECAP — Greedy (the PROOF is the answer, not the loop)            │
> ├──────────────────────────────────────────────────────────────────────────┤
> │ 45  Jump Game II — BFS LAYERS over an array.                             │
> │     farthest = max(farthest, i + nums[i]); if (i == curEnd) {++jumps;    │
> │     curEnd = farthest;}   loop i to n-2.  O(n)/O(1). n==1 → 0.           │
> │     Layer k = the contiguous interval reachable in k jumps.              │
> │                                                                          │
> │ 134 Gas Station — d[i]=gas-cost. answer exists IFF total ≥ 0.            │
> │     tank<0 ⇒ start=i+1, tank=0.  PROOF: prefix s..j-1 ≥ 0 ⇒             │
> │     sum(j..i) ≤ sum(s..i) < 0 ⇒ no start in [s,i] survives i.            │
> │     start can reach n, but only when total<0 → the -1 branch covers it.  │
> │                                                                          │
> │ 135 Candy — two passes: L→R c[i]=c[i-1]+1; R→L c[i]=MAX(c[i],c[i+1]+1).  │
> │     max() is mandatory. Equal ratings impose NO constraint. Sum in 0LL.  │
> │                                                                          │
> │ 763 Partition Labels — last[26]; end=max(end,last[c]); cut when i==end.  │
> │     = Merge Intervals where each letter is [first,last].                 │
> │                                                                          │
> │ 871 Min Refueling Stops — RETROSPECTIVE GREEDY (the gateway pattern):    │
> │     scan pushes reachable options into a max-heap; only when the         │
> │     constraint breaks do you commit to heap.top(). Empty heap ⇒ -1.      │
> │     fuel in long long. Station at pos == fuel IS reachable (<=).         │
> │     Same template: 502, 1353 (min-heap by deadline), 1665, 2895;         │
> │     1833/2126 = the collapsed sort-only version.                         │
> │                                                                          │
> │ Decision cue: unweighted "how many" ⇒ greedy heap. Weighted "max value"  │
> │               ⇒ DP (LC 1235). Options stop forming an interval ⇒ BFS/DP. │
> └──────────────────────────────────────────────────────────────────────────┘
> ```
