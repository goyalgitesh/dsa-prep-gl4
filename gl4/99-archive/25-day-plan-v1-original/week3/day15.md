# Day 15 (Wed Aug 26) — Intervals & Sweep — 5 problems

**Skill of the day: SORT BY THE RIGHT ENDPOINT, THEN SWEEP ONCE.**

Every interval problem is decided before you write a loop, by one question:
**sort by start, or sort by end?**

| Sort by | Use when | Today |
|---|---|---|
| **start** | you are *merging* / *unioning* overlaps, or asking "how many are live at time t" | 56, 253, 759 |
| **end** | you are *choosing* a maximum non-conflicting subset (greedy), or building DP over "everything that finished before me" | 435, 1235 |

The second decision is the tie-break: **is `[1,2]` and `[2,3]` an overlap?**
There is no universal answer — it depends on whether the endpoint is a *closed
point* (a range of integers: touching **is** an overlap) or a *half-open instant*
(a meeting ending at 2 frees the room at 2: touching is **not** an overlap).
Ask the interviewer. Then write the comparison (`>` vs `>=`) to match, and say
which convention you chose out loud. Half of all interval bugs live in that one
character.

Concepts folder: `concepts/intervals/` (you already have strong material here —
reuse the endpoint-convention table).

---

## LC 56 — Merge Intervals

**Recognize (target <2 min):**
Union of overlapping ranges. Sort by start, then one pass extending the last
output interval. This is *the* template — 57, 435, 253, 759, 1288 are all edits to
it, so the muscle memory has to be exact.

**Plan (say aloud before coding):**
- `sort(intervals.begin(), intervals.end())` — lexicographic on `vector<int>` is start-then-end, which is exactly what you want; no custom comparator needed. Say that you know why the default works, rather than writing a lambda by reflex.
- Walk the sorted list keeping an output vector. For each interval:
  - **No overlap** iff `iv[0] > out.back()[1]` → push a new interval.
  - **Overlap** → `out.back()[1] = max(out.back()[1], iv[1])`.
- The `max` is not optional: sorted-by-start does **not** imply sorted-by-end. `[[1,10],[2,3]]` would collapse to `[1,3]` if you assigned instead of maxing. This is the bug to name before the interviewer finds it.
- Complexity: O(n log n) time (sort dominates), O(n) output / O(1) auxiliary if you merge in place.
- Merging in place: keep a write index `w`, same logic, then `resize(w+1)`. Mention it as the space-optimal variant.

**Edge cases to state:**
- **Touching intervals `[1,2]` and `[2,3]`** → LC 56 wants `[1,3]` merged (closed endpoints), so the no-overlap test must be **strict** `>`. If the interviewer says a meeting ending at 2 does not conflict with one starting at 2, flip to `>=` and you get `[1,2],[2,3]` — same code, one character.
- One interval fully inside another `[[1,10],[2,3]]` → `[[1,10]]` (the `max` case).
- Identical intervals / exact duplicates → merge to one.
- Empty input → empty output (`out.empty()` guard on the first push).
- Single interval → returned unchanged.
- Already disjoint and already sorted → n pushes, no merges.
- Zero-width interval `[5,5]` → merges into anything containing 5.
- Unsorted input with the widest interval last (`[[2,3],[1,10]]`) — the sort is what makes it work; never assume the input is sorted.

**C++ reference:**
```cpp
class Solution {
public:
    vector<vector<int>> merge(vector<vector<int>>& intervals) {
        // Default vector<int> comparison is lexicographic = (start, then end),
        // which is exactly the order we want. No custom comparator required.
        sort(intervals.begin(), intervals.end());

        vector<vector<int>> out;
        out.reserve(intervals.size());

        for (const auto& iv : intervals) {
            // Strict '>' => touching intervals [1,2],[2,3] MERGE (closed endpoints).
            // Use '>=' instead if touching must stay separate (half-open convention).
            if (out.empty() || iv[0] > out.back()[1]) {
                out.push_back(iv);                                  // disjoint: start a new run
            } else {
                // max, NOT assign: sorted-by-start does not mean sorted-by-end,
                // so [[1,10],[2,3]] must stay [1,10].
                out.back()[1] = max(out.back()[1], iv[1]);
            }
        }
        return out;
    }
};
```

**Dry run:**
`intervals = [[1,3],[2,6],[8,10],[15,18]]` → sorted unchanged.
- `out` empty → push `[1,3]`.
- `[2,6]`: `2 > 3`? no → extend → `out.back() = [1, max(3,6)] = [1,6]`.
- `[8,10]`: `8 > 6`? yes → push → `[[1,6],[8,10]]`.
- `[15,18]`: `15 > 10`? yes → push → `[[1,6],[8,10],[15,18]]`. ✓

Second: `[[1,4],[4,5]]` → `4 > 4`? no → extend → `[[1,5]]` ✓ (touching merges).
Third: `[[1,10],[2,3]]` → `2 > 10`? no → `[1, max(10,3)] = [1,10]` ✓ (the `max` earns its keep).

**Unlocks:**
57 Insert Interval — **do not re-sort**; the list is already sorted, so do three
linear phases: copy everything ending before `newInterval` starts, absorb every
overlapper into a running `[min(start), max(end)]`, push it, copy the rest. O(n),
and refusing the O(n log n) re-sort is the point of the problem. Binary-searching
the insertion position is the follow-up. · 1288 Remove Covered Intervals — sort by
start **ascending, end descending**, then count intervals whose end exceeds the
running max end; the descending tie-break is what makes identical starts behave ·
986 Interval List Intersections (two pointers, `[max(starts), min(ends)]`) · 763
Partition Labels (build intervals from last-occurrence, then merge).

---

### 45-min SIM

> ⏱ **SIM problem — run this one as a full interview.**
> Clarify (**ask the endpoint convention**) → 2 examples → approach + complexity
> **before** typing → code → dry run → edge sweep. Talk continuously. Timer 45:00.
> **Deliver both solutions today**: the sweep-line and the min-heap, and say which
> you prefer and why. Interviewers commonly ask for the second one after you finish
> the first, and the transition should look rehearsed.

## LC 253 — Meeting Rooms II

**Recognize (target <2 min):**
"Minimum rooms" = **maximum number of intervals live at any instant**. That
rephrasing is the whole problem — say it out loud immediately, because it turns a
resource-allocation question into a max-concurrency question with two standard
answers.

**Plan (say aloud before coding):**

*Method A — sweep line (two sorted endpoint arrays):*
- Split into `starts` and `ends`, sort each **independently** — you deliberately destroy the pairing, because concurrency only depends on the multiset of events.
- Walk `starts` with a lagging pointer `j` into `ends`. Before counting a new start, release every room whose `ends[j] <= starts[i]`. Then `++rooms` and track the max.
- `<=` here means *a meeting ending at 2 frees the room for one starting at 2* (half-open). With closed endpoints use `<`.
- O(n log n) time, O(n) space, no heap. This is the version to lead with — it generalises directly to the difference-array / event-count family.

*Method B — min-heap of end times:*
- Sort intervals by start. Keep a min-heap of end times = "when each occupied room frees up".
- For each meeting: if the earliest-freeing room is already free (`heap.top() <= start`), **pop once**, then push this meeting's end. The answer is the final heap size.
- Why a single `pop`, not a `while`: you need at most one room for the current meeting, so freeing one is enough to avoid growing. The heap size is therefore **non-decreasing**, and it reaches the true maximum at the moment the `k`-th concurrent meeting starts (all `k-1` others still have ends > its start, so no pop is possible). Final size = peak concurrency. A `while`-pop version is also correct **provided you track the maximum size separately** — with a `while` the size can shrink, so `return heap.size()` would then be wrong. State that trade-off; it is a favourite follow-up.
- O(n log n) time, O(n) space.

**Edge cases to state:**
- **Touching meetings `[1,2]`, `[2,3]`** → **1 room** under the half-open reading (`<=` / `heap.top() <= start`). This is the opposite convention from LC 56 on the *same* input shape — call the difference out explicitly, it is the highest-value sentence you will say today.
- Empty input → `0`; the heap version returns `heap.size() == 0` naturally.
- One meeting → `1`.
- All meetings identical → `n`.
- Fully nested meetings `[[1,10],[2,9],[3,8]]` → `3`.
- All disjoint → `1`.
- Zero-length meeting `[5,5]` → occupies no time; with `<=` it needs no room of its own.
- **Empty-heap pop**: the `!endTimes.empty()` guard must come *before* `endTimes.top()` in the `&&` — short-circuit order is the correctness argument, not a style choice.
- Unsorted input — the heap method requires the sort by start; forgetting it is a silent wrong answer.

**C++ reference:**
```cpp
class Solution {
public:
    // --- Method A: sweep line. Sort the two endpoint multisets independently. ---
    int minMeetingRooms(vector<vector<int>>& intervals) {
        const int n = intervals.size();
        if (n == 0) return 0;

        vector<int> starts(n), ends(n);
        for (int i = 0; i < n; ++i) {
            starts[i] = intervals[i][0];
            ends[i]   = intervals[i][1];
        }
        // Pairing is intentionally discarded: concurrency depends only on the
        // multiset of event times.
        sort(starts.begin(), starts.end());
        sort(ends.begin(), ends.end());

        int rooms = 0, best = 0, j = 0;
        for (int i = 0; i < n; ++i) {
            // Release rooms FIRST. '<=' => a meeting ending at t frees the room
            // for one starting at t (half-open). Use '<' for closed endpoints.
            while (j < n && ends[j] <= starts[i]) { --rooms; ++j; }
            ++rooms;                          // this meeting takes a room
            best = max(best, rooms);
        }
        return best;
    }

    // --- Method B: min-heap of end times. Heap size == rooms in use. ---
    int minMeetingRoomsHeap(vector<vector<int>>& intervals) {
        if (intervals.empty()) return 0;
        sort(intervals.begin(), intervals.end());          // by start

        priority_queue<int, vector<int>, greater<int>> endTimes;   // min-heap
        for (const auto& iv : intervals) {
            // !empty() must be evaluated first: never top() an empty heap.
            // Exactly ONE pop: we need one room, so freeing one suffices, and
            // that keeps the heap size non-decreasing == peak concurrency.
            if (!endTimes.empty() && endTimes.top() <= iv[0]) endTimes.pop();
            endTimes.push(iv[1]);
        }
        return static_cast<int>(endTimes.size());
    }
};
```

**Dry run:**
`intervals = [[0,30],[5,10],[15,20]]`, answer 2.

*Sweep:* `starts = [0,5,15]`, `ends = [10,20,30]`.
- `i=0` (start 0): `ends[0]=10 <= 0`? no. `rooms=1`, `best=1`.
- `i=1` (start 5): `10 <= 5`? no. `rooms=2`, `best=2`.
- `i=2` (start 15): `10 <= 15`? yes → `rooms=1`, `j=1`. `20 <= 15`? no. `rooms=2`, `best=2`. → **2** ✓

*Heap:* sorted `[[0,30],[5,10],[15,20]]`.
- `[0,30]`: heap empty → push 30 → `{30}`, size 1.
- `[5,10]`: `30 <= 5`? no → push 10 → `{10,30}`, size 2.
- `[15,20]`: `10 <= 15`? yes → pop → `{30}`; push 20 → `{20,30}`, size 2. → **2** ✓

*Convention check:* `[[1,2],[2,3]]` → heap: push 2; then `2 <= 2` → pop, push 3 → size **1** ✓ (vs LC 56 which *merges* the same pair).

**Unlocks:**
2402 Meeting Rooms III — **two** heaps: available room ids (min-heap by id) and
occupied `(endTime, roomId)`; delayed meetings take the lowest-numbered free room
and shift their duration, so you must free rooms in a `while` loop before
assigning · 1229 Meeting Scheduler (two pointers over two sorted lists, find the
first overlap of length ≥ `duration`) · 1094 Car Pooling — the same sweep as a
**difference array** over a bounded coordinate (`to[1001]`), O(n) with no sort,
which is the right answer whenever the time axis is small · 1854/2251/731 —
"max live at time t" in every disguise · 452 (the greedy cousin, tomorrow's
neighbour below).

---

## LC 435 — Non-overlapping Intervals

**Recognize (target <2 min):**
"Minimum removals so nothing overlaps" = "**maximum** kept non-overlapping subset",
then subtract. That is the classic **activity-selection** greedy: sort by **end**
ascending and keep every interval that starts at or after the last kept end. The
moment a problem asks for a maximum conflict-free *subset*, sorting by end is the
reflex — sorting by start or by length both produce wrong answers and you should
be able to name a counterexample for each.

**Plan (say aloud before coding):**
- Sort by `end` ascending.
- `kept = 0`, `lastEnd = LLONG_MIN` (or `INT_MIN`, but the intervals can hit `INT_MIN`/`INT_MAX`, so widen the sentinel rather than hoping).
- For each interval: `if (iv[0] >= lastEnd) { ++kept; lastEnd = iv[1]; }`. Answer `n - kept`.
- **Exchange argument** (say this, it is what the interviewer is buying): let `x` be the interval with the smallest end, and let `OPT` be any optimal solution. If `OPT` does not contain `x`, take `OPT`'s first interval `y` (by end). Since `end(x) <= end(y)` and everything else in `OPT` starts at or after `end(y) >= end(x)`, swapping `y` for `x` keeps the set conflict-free and the same size. So *some* optimal solution contains `x` — greedily taking it is never a mistake. Induct on the remainder.
- Counterexamples to have loaded: **sort by start** fails on `[[1,100],[2,3],[3,4]]` (takes the giant, keeps 1 instead of 2). **Sort by length** fails on `[[1,5],[4,6],[5,9]]`-style constructions where the shortest interval straddles two others.
- Complexity: O(n log n) time, O(1) extra space.

**Edge cases to state:**
- **Touching `[1,2]`, `[2,3]`** → *not* an overlap for LC 435, so the keep test is `>=`. Third convention of the day on the same input; verify it deliberately.
- Empty or single interval → `0` removals.
- All identical intervals (`n` copies) → keep 1, remove `n-1`.
- All disjoint → `0`.
- Fully nested `[[1,100],[2,3],[4,5]]` → sorting by end puts `[2,3]` first → keep `[2,3],[4,5]`, remove 1.
- `INT_MIN` / `INT_MAX` endpoints → the `long long` sentinel; also do not compute `end - start` anywhere (that would overflow).
- Duplicate ends with different starts → the greedy is still correct; the tie order does not matter because both have the same end.

**C++ reference:**
```cpp
class Solution {
public:
    int eraseOverlapIntervals(vector<vector<int>>& intervals) {
        if (intervals.size() <= 1) return 0;

        // Sort by END ascending: the earliest-finishing interval is always safe
        // to keep (exchange argument), leaving the most room for the rest.
        sort(intervals.begin(), intervals.end(),
             [](const vector<int>& a, const vector<int>& b) { return a[1] < b[1]; });

        int kept = 0;
        long long lastEnd = LLONG_MIN;      // widened: endpoints can be INT_MIN

        for (const auto& iv : intervals) {
            // '>=' => touching [1,2],[2,3] do NOT overlap for this problem.
            if (iv[0] >= lastEnd) {
                ++kept;
                lastEnd = iv[1];            // advance the frontier to this end
            }
            // else: overlaps the kept one; drop it. Dropping the LATER-ending
            // interval is exactly what sorting by end guarantees we do.
        }
        return static_cast<int>(intervals.size()) - kept;
    }
};
```

**Dry run:**
`intervals = [[1,2],[2,3],[3,4],[1,3]]`, answer 1.
Sort by end → `[[1,2],[2,3],[1,3],[3,4]]` (ends 2,3,3,4).
- `[1,2]`: `1 >= LLONG_MIN` → keep, `lastEnd = 2`, `kept = 1`.
- `[2,3]`: `2 >= 2` → keep, `lastEnd = 3`, `kept = 2`.
- `[1,3]`: `1 >= 3`? no → drop.
- `[3,4]`: `3 >= 3` → keep, `lastEnd = 4`, `kept = 3`.
Answer `4 - 3 = 1` ✓ (remove `[1,3]`).

Counterexample check: `[[1,100],[2,3],[3,4]]` sorted by end → `[[2,3],[3,4],[1,100]]`
→ keep `[2,3]`, `[3,4]`, drop `[1,100]` → 1 removal. Sorting by **start** would
have kept `[1,100]` first and dropped both others → 2 removals. ✓ the greedy
direction matters.

**Unlocks:**
452 Minimum Arrows to Burst Balloons — identical greedy; the answer is the number
of kept "shots", and here touching balloons `[1,2],[2,3]` **do** share an arrow, so
the comparison flips to `>` — same code, opposite convention, which is the whole
lesson · 646 Maximum Length of Pair Chain (sort by second, strict `>`, count the
chain — literally activity selection with a rename) · 1288 Remove Covered
Intervals (sort by start asc / end desc instead) · 300 LIS-by-intervals framings
and 1235 below, which is what you write when each interval carries a **weight** and
greedy stops working.

---

## LC 1235 — Maximum Profit in Job Scheduling

**Recognize (target <2 min):**
LC 435 with **weights**. The moment intervals carry profits, the earliest-end
greedy dies (one fat job can outweigh three thin ones), so you need DP. The state
must be over **end times**, because the only thing that matters when you take job
`i` is "the best profit achievable among jobs that finished at or before
`start(i)`". Sort by end, and that set is a **prefix** — which is exactly what
makes a binary search possible. Sort + DP + binary search is the hybrid; be able to
say which of the three does what.

**Plan (say aloud before coding):**
- Pack `{end, start, profit}` and sort ascending — sorting by end first is what turns "compatible jobs" into "a prefix of the array".
- Extract `ends[i] = jobs[i].end` (already sorted) so it is binary-searchable.
- `dp[i] = best profit using only the first i jobs` in end order, `dp[0] = 0`.
- Transition, the standard take/skip:
  - **skip** job `i` → `dp[i-1]`
  - **take** it → `dp[cnt] + profit`, where `cnt = ` number of jobs among the first `i-1` whose `end <= start(i)` = `upper_bound(ends.begin(), ends.begin() + (i-1), start) - ends.begin()`.
  - `dp[i] = max(skip, take)`.
- Why `upper_bound` and not `lower_bound`: you want the count of ends **≤ start** (a job ending exactly at your start is compatible). `upper_bound(start)` sits just past the last such element, so the iterator difference *is* the count — no `-1`, no off-by-one. If the convention were "end must be strictly before start", it becomes `lower_bound`.
- `dp` is non-decreasing by construction, which is what licenses the prefix lookup: `dp[cnt]` really is the best over *all* compatible subsets, not just the last one.
- Complexity: O(n log n) sort + O(n log n) binary searches, O(n) space. `n <= 5·10⁴`.
- Space-optimal variant to name: a monotone `vector<pair<end, bestProfit>>` pushed only when the profit strictly improves, binary-searched the same way — same complexity, marginally less memory.

**Edge cases to state:**
- **A job ending exactly when another starts** (`[1,2]` then `[2,3]`) → compatible, both takeable. Fourth convention of the day; here it is baked into `upper_bound` + `<=`.
- Single job → its profit.
- All jobs mutually overlapping → the single maximum profit.
- All jobs disjoint → the sum of all profits.
- Two jobs with the **same end time** → `ends` is non-decreasing (not strictly), and `upper_bound` still returns the count past *all* equal elements, so both are visible. Verify this deliberately; duplicate keys are where binary-search DP usually breaks.
- Overflow: `n <= 5·10⁴`, `profit <= 10⁴` → max total `5·10⁸`, fits in `int` — say that you checked rather than reflexively reaching for `long long`.
- Zero-length job `[3,3]` → compatible with everything ending ≤ 3.
- The binary search range must be `ends.begin() + (i-1)`, **not** `ends.end()` — searching the full array would let a job be compatible with itself or with a later job. This is the bug to point at in your own dry run.

**C++ reference:**
```cpp
class Solution {
public:
    int jobScheduling(vector<int>& startTime, vector<int>& endTime, vector<int>& profit) {
        const int n = startTime.size();

        // {end, start, profit} so the default sort orders by END ascending.
        // Sorting by end is what makes "compatible jobs" a PREFIX of the array,
        // which is what makes the binary search legal.
        vector<array<int, 3>> jobs(n);
        for (int i = 0; i < n; ++i) jobs[i] = {endTime[i], startTime[i], profit[i]};
        sort(jobs.begin(), jobs.end());

        vector<int> ends(n);
        for (int i = 0; i < n; ++i) ends[i] = jobs[i][0];      // sorted ascending

        // dp[i] = max profit using only the first i jobs (end-time order).
        // dp is non-decreasing, which is why dp[cnt] is a valid "best so far".
        vector<int> dp(n + 1, 0);

        for (int i = 1; i <= n; ++i) {
            const int s = jobs[i - 1][1];
            const int p = jobs[i - 1][2];

            // How many of the first i-1 jobs end at or before s?
            // upper_bound gives the count directly (a job ending exactly at s
            // IS compatible). Range is capped at i-1: never see self/later jobs.
            const int cnt = static_cast<int>(
                upper_bound(ends.begin(), ends.begin() + (i - 1), s) - ends.begin());

            dp[i] = max(dp[i - 1],        // skip this job
                        dp[cnt] + p);     // take it, on top of the best compatible prefix
        }
        return dp[n];
    }
};
```

**Dry run:**
`startTime = [1,2,3,3]`, `endTime = [3,4,5,6]`, `profit = [50,10,40,70]`, answer 120.
Packed + sorted by end: `{3,1,50}, {4,2,10}, {5,3,40}, {6,3,70}`; `ends = [3,4,5,6]`.
- `i=1` job `{3,1,50}`: search `ends[0..-1]` (empty) for `s=1` → `cnt=0`. `dp[1] = max(dp[0]=0, dp[0]+50) = 50`.
- `i=2` job `{4,2,10}`: search `ends[0..0] = [3]` for `s=2` → `3 <= 2`? no → `cnt=0`. `dp[2] = max(50, 0+10) = 50`.
- `i=3` job `{5,3,40}`: search `ends[0..1] = [3,4]` for `s=3` → ends ≤ 3 is just `{3}` → `cnt=1`. `dp[3] = max(dp[2]=50, dp[1]+40 = 90) = 90`.
- `i=4` job `{6,3,70}`: search `ends[0..2] = [3,4,5]` for `s=3` → `cnt=1`. `dp[4] = max(90, dp[1]+70 = 120) = 120`. → **120** ✓
(Chosen jobs: `[1,3]` profit 50 and `[3,6]` profit 70 — compatible because end 3 == start 3.)

**Unlocks:**
2054 Two Best Non-Overlapping Events — same sort-by-end + binary search, but with
a suffix-max array instead of a full DP because you take exactly **two** ·
1751 Maximum Number of Events That Can Be Attended II (the `k`-events version:
`dp[i][k]`, same binary search inside) · 1353 Maximum Number of Events That Can Be
Attended — the **contrast** case: unweighted and one-unit attendance, so a greedy
min-heap over days beats DP; knowing why 1235 needs DP and 1353 does not is the
real skill · 1027/300 (LIS as "DP over a sorted key") · 646 (the unweighted
ancestor).

---

## LC 759 — Employee Free Time

**Recognize (target <2 min):**
`k` employees, each with a list of busy intervals *already sorted and disjoint*.
Free time = the **gaps in the union** of all the busy intervals. So: build the
union (LC 56), then report the holes. Two routes, both fine:
1. **Flatten + sort** — O(N log N), 6 lines, and you already own the template.
2. **k-way merge with a min-heap** of `(start, employeeIdx, jobIdx)` — O(N log k), and it is the answer to give if the interviewer says "the lists are huge and already sorted; do not re-sort" (the streaming/external-merge framing).

**Plan (say aloud before coding):**
- Flatten every employee's intervals into one vector; sort by `start`.
- Sweep with a single scalar `reach` = the furthest end covered so far, initialised to `all[0].end`.
- For each subsequent interval: if `all[i].start > reach`, the open span `(reach, all[i].start)` is free for everyone → emit `Interval(reach, all[i].start)`. Then `reach = max(reach, all[i].end)`.
- The `max` matters for the same reason as LC 56: a nested interval must not shrink `reach`.
- **Strict `>`** — touching busy blocks leave a zero-length gap, and a zero-length free interval is not an answer.
- Never emit anything before the first busy interval or after the last: free time is only *between* commitments. Say this — it is the spec detail candidates miss.
- Complexity: flatten/sort O(N log N) time, O(N) space. Heap variant O(N log k) time, O(k) space.

**Edge cases to state:**
- **Touching busy blocks `[1,2]`, `[2,3]`** → no free interval (zero width), so the test is strict `>`. Fifth and final convention of the day.
- One employee with one interval → no free time at all (empty output).
- All employees perfectly overlapping → one merged block, empty output.
- A nested interval `[[1,10]]` and `[[2,3]]` → `reach` must stay 10, output empty.
- Every employee free at the same time → one gap.
- An employee with an empty schedule → contributes nothing; the flatten must tolerate empty inner vectors.
- `all` empty after flattening → return empty, and guard `all[0]` before touching it.
- Output must be inside the common window only — nothing before the global first start, nothing after the global last end.

**C++ reference:**
```cpp
/*
 * // Definition for an Interval.
 * class Interval {
 * public:
 *     int start;
 *     int end;
 *     Interval() {}
 *     Interval(int _start, int _end) {
 *         start = _start;
 *         end = _end;
 *     }
 * };
 */
class Solution {
public:
    vector<Interval> employeeFreeTime(vector<vector<Interval>>& schedule) {
        // Flatten every employee's busy blocks, then merge and report the holes.
        vector<Interval> all;
        for (const auto& emp : schedule)
            all.insert(all.end(), emp.begin(), emp.end());     // tolerates empty schedules

        vector<Interval> freeTime;
        if (all.empty()) return freeTime;

        sort(all.begin(), all.end(),
             [](const Interval& a, const Interval& b) { return a.start < b.start; });

        int reach = all[0].end;               // furthest busy point covered so far
        for (size_t i = 1; i < all.size(); ++i) {
            // Strict '>': touching blocks leave a zero-width gap, which is not
            // free time. Free time exists only BETWEEN commitments, so nothing
            // is emitted before the first start or after the last end.
            if (all[i].start > reach)
                freeTime.emplace_back(reach, all[i].start);

            // max, not assign: a nested interval must never shrink the frontier.
            reach = max(reach, all[i].end);
        }
        return freeTime;
    }
};
```

**k-way merge variant** (give this when re-sorting is off the table):
```cpp
vector<Interval> employeeFreeTimeHeap(vector<vector<Interval>>& schedule) {
    // (start, employeeIdx, jobIdx) — pull intervals in global start order,
    // O(N log k) with only k entries resident.
    using Node = tuple<int, int, int>;
    priority_queue<Node, vector<Node>, greater<Node>> pq;      // min-heap
    for (int e = 0; e < (int)schedule.size(); ++e)
        if (!schedule[e].empty()) pq.emplace(schedule[e][0].start, e, 0);

    vector<Interval> freeTime;
    if (pq.empty()) return freeTime;

    int reach = -1;
    while (!pq.empty()) {
        auto [s, e, j] = pq.top();
        pq.pop();
        if (reach >= 0 && s > reach) freeTime.emplace_back(reach, s);
        reach = max(reach, schedule[e][j].end);
        if (j + 1 < (int)schedule[e].size())
            pq.emplace(schedule[e][j + 1].start, e, j + 1);    // advance that employee
    }
    return freeTime;
}
```

**Dry run:**
`schedule = [[[1,2],[5,6]],[[1,3]],[[4,10]]]`, answer `[[3,4]]`.
Flatten → `[[1,2],[5,6],[1,3],[4,10]]`; sort by start → `[[1,2],[1,3],[4,10],[5,6]]`.
- `reach = 2` (from `[1,2]`).
- `[1,3]`: `1 > 2`? no. `reach = max(2,3) = 3`.
- `[4,10]`: `4 > 3`? yes → emit `[3,4]`. `reach = max(3,10) = 10`.
- `[5,6]`: `5 > 10`? no. `reach = max(10,6) = 10` — the `max` prevented a bogus emit here.
Output `[[3,4]]` ✓

Touching check: `[[[1,2]],[[2,3]]]` → sorted `[[1,2],[2,3]]`, `reach = 2`,
`2 > 2`? no → empty output ✓ (no zero-width free interval).

**Unlocks:**
986 Interval List Intersections (two pointers on two sorted lists —
`[max(starts), min(ends)]`, advance whichever ends first) · 1229 Meeting Scheduler
(same two-pointer walk, but filtered by a minimum duration) · 56/57 (the union
template this is built on) · 632 Smallest Range Covering Elements from K Lists
(k-way heap frontier + track the running max — the same heap, a different reduction) ·
1272/1229-style "complement of a union" problems, which are all this sweep with the
output inverted.

---

## Brief — LC 715 Range Module (15-min read; design-day cousin)

**Why it belongs today:** everything above sorts *once* and sweeps. 715 is the
**online** version — ranges are added and removed forever — so you need an
interval *store* with ordered lookup, not a sorted array. The data structure is a
`std::map<int,int>` from `start -> end` holding a **canonical set of disjoint,
non-touching intervals**. Keeping that invariant true after every operation is the
entire problem.

- **Invariant:** intervals in the map are disjoint *and* non-adjacent (`[1,2)` and `[2,3)` are stored merged as `[1,3)`), so `queryRange` is a single lookup and the map never degenerates. Endpoints are **half-open** `[left, right)` here — the problem statement says so, which is why touching ranges merge.
- **`addRange(l, r)`:** find the first interval that could touch — `it = map.upper_bound(l); if (it != begin && prev(it)->second >= l) --it;` — then absorb forward while `it != end() && it->first <= r`: `l = min(l, it->first)`, `r = max(r, it->second)`, `it = map.erase(it)`. Finally `map[l] = r`. Amortised O(log n) per op (each erase is paid for by a past insert).
- **`queryRange(l, r)`:** `it = map.upper_bound(l); if (it == begin) return false; --it; return it->second >= r;` — one containing interval must cover the whole query, because the store is canonical.
- **`removeRange(l, r)`:** the same scan, but for each overlapper you rewrite up to **two** survivors — the left remainder `[start, l)` if `start < l`, and the right remainder `[r, end)` if `end > r`. Erase the original either way.
- **The four overlap cases** to enumerate aloud for every stored interval `[s,e)` against `[l,r)` — this is what the interviewer is checking you can enumerate without prompting:
  1. **Disjoint** (`e <= l` or `s >= r`) → leave it alone; for `add` it is also the loop's stopping condition.
  2. **Stored fully inside the operand** (`l <= s && e <= r`) → `add`: absorb and erase. `remove`: erase outright, nothing survives.
  3. **Stored strictly contains the operand** (`s < l && r < e`) → `add`: nothing to do. `remove`: **splits into two** intervals, `[s,l)` and `[r,e)`. This is the case people forget, and it is the only one that grows the map.
  4. **Partial overlap on one side** (`s < l < e <= r`, or `l <= s < r < e`) → `add`: extend the boundary and merge. `remove`: truncate the surviving side (`[s,l)` or `[r,e)`).
- **Edge cases:** `l == r` (empty range → no-op); adding a range that bridges two existing intervals (must merge all three into one); removing a range that spans several intervals (erase the middles, truncate the two ends); `queryRange` on a range straddling two *stored-adjacent* intervals — impossible by the invariant, which is exactly why the invariant is worth maintaining; and never mutate a `map` key in place — erase and re-insert.
- **Alternatives:** a segment tree with lazy propagation over the coordinate range (`10⁹`, so it must be dynamic/implicit) — more code, better worst case per op. The ordered-map version is the interview answer. Cousins: 731 My Calendar II (count overlaps), 732 My Calendar III (max concurrency online — the *online* version of LC 253), 352 Data Stream as Disjoint Intervals (the same store, insert-only).

---

## 60-second recap

```
┌─────────────────────────────────────────────────────────────────────────┐
│  DAY 15 — INTERVALS: the answer is decided by WHICH endpoint you sort   │
│  by, and by the touching convention. Ask; then be consistent.           │
├─────────────────────────────────────────────────────────────────────────┤
│  SORT BY START  -> merging / union / max-concurrency   (56, 253, 759)   │
│  SORT BY END    -> max non-conflicting subset, DP prefix (435, 1235)    │
├─────────────────────────────────────────────────────────────────────────┤
│  THE [1,2] vs [2,3] TABLE — same input, five different right answers:   │
│    56   merge  -> overlap     (strict '>' test)   => [1,3]              │
│    253  rooms  -> NOT overlap ('<=' / top<=start) => 1 room             │
│    435  keep   -> NOT overlap ('>=' keep test)    => keep both          │
│    452  arrow  -> IS overlap  ('>' )              => one arrow          │
│    759  free   -> NO gap      (strict '>')        => emit nothing       │
├─────────────────────────────────────────────────────────────────────────┤
│  56   sort; if start > back.end push else back.end = MAX(back.end,end). │
│       The max() is mandatory: sorted-by-start != sorted-by-end.         │
│  253  rooms = MAX CONCURRENCY. Sweep: sort starts & ends separately,    │
│       release (ends[j] <= starts[i]) BEFORE ++rooms.  Heap: sort by     │
│       start, pop ONCE if top <= start, push end; size is non-decreasing │
│       so final size == peak. A while-pop needs a separate max tracker.  │
│  435  sort by END, keep if start >= lastEnd, answer n - kept.           │
│       Exchange argument: earliest finisher is always safe. Sort-by-start│
│       fails on [[1,100],[2,3],[3,4]].                                   │
│  1235 weights kill greedy => sort by end, dp[i]=max(dp[i-1],dp[cnt]+p), │
│       cnt = upper_bound(ends.begin(), ends.begin()+(i-1), start).       │
│       upper_bound (not lower) because end == start is compatible.       │
│       Cap the search at i-1 or a job sees itself.                       │
│  759  flatten + sort by start, reach = max(reach,end), emit (reach,     │
│       start) when start > reach. Never before the first / after the     │
│       last. k-way heap variant is O(N log k) when re-sorting is banned. │
│  715  brief: map<start,end>, canonical disjoint + NON-TOUCHING.         │
│       add = absorb forward & erase; remove = up to TWO survivors;       │
│       the contains-case SPLIT is the one everyone forgets.              │
└─────────────────────────────────────────────────────────────────────────┘
```

**Log in `PROGRESS.md`:** recognition time, dry-run bugs, verdict AGAIN / OK / FAST.
Tomorrow's warm-up = re-derive **1235** from memory, and say the `upper_bound`
justification aloud before you write the line.
