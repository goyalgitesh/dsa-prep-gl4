# 1-Day Plan: Write Correct Code Under Pressure — Google L4

## Your Situation
- You know 90-95% of algorithms and patterns
- You can identify patterns quickly
- Your gap: **writing bug-free code within time limits**

## The Real Problem at Google L4

It's NOT about knowing more algorithms. It's about:
1. **Not making off-by-one mistakes** under pressure
2. **Handling edge cases** without being told
3. **Writing clean code the first time** (no "let me rewrite this")
4. **Finishing in 30 minutes** including testing

---

## The 1-Day Plan (8 hours)

### Block 1: The 7 Bug Patterns That Fail Google Candidates (1 hour — READ ONLY)

These are the bugs that cost people offers. Memorize the fix for each.

---

#### Bug 1: Off-by-one in Binary Search
```java
// WRONG: infinite loop when lo=3, hi=4
int mid = lo + (hi - lo) / 2; // mid=3, lo=mid=3 → stuck
// FIX for maximize pattern:
int mid = lo + (hi - lo + 1) / 2; // round UP when using lo=mid

// RULE:
// Minimize (hi=mid):     mid = lo + (hi-lo)/2       ← round down
// Maximize (lo=mid):     mid = lo + (hi-lo+1)/2     ← round UP
```

#### Bug 2: Forgetting to handle empty/single-element input
```java
// ALWAYS add at the top of your solution:
if (nums.length == 0) return new int[0];  // or 0, or "", depending on problem
if (nums.length == 1) return /* base answer */;
```

#### Bug 3: Integer overflow
```java
// WRONG:
int mid = (lo + hi) / 2;          // overflows if lo+hi > Integer.MAX_VALUE
int area = width * height;         // overflows for large values

// FIX:
int mid = lo + (hi - lo) / 2;
long area = (long) width * height;

// RULE: Whenever you multiply two ints or add two large ints, cast to long
// (Java int overflow wraps silently — no exception; use Math.multiplyExact to fail loudly)
```

#### Bug 4: Modifying collection while iterating
```java
// WRONG:
for (Iterator<Map.Entry<K, V>> it = map.entrySet().iterator(); it.hasNext(); ) {
    Map.Entry<K, V> e = it.next();
    if (condition) map.remove(e.getKey()); // ConcurrentModificationException (Java fails fast instead of UB)
}

// FIX:
for (Iterator<Map.Entry<K, V>> it = map.entrySet().iterator(); it.hasNext(); ) {
    Map.Entry<K, V> e = it.next();
    if (condition) it.remove();
}

// Or better: map.entrySet().removeIf(e -> condition);
// Or: collect keys to delete, delete after loop
```

#### Bug 5: Wrong comparison in PriorityQueue
```java
// Java PriorityQueue is a MIN-heap by default (opposite of C++)!
PriorityQueue<Integer> minPq = new PriorityQueue<>();                          // MIN on top
PriorityQueue<Integer> maxPq = new PriorityQueue<>(Collections.reverseOrder()); // MAX on top

// For custom: comparator returns negative if a should come out BEFORE b
// (same convention as sort, unlike C++ PriorityQueue)
PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0])); // min-heap
// WRONG: (a, b) -> a[0] - b[0] can overflow for extreme values
```

#### Bug 6: Confusing the sliding window shrink direction
```java
// LONGEST valid window: shrink while INVALID
while (/* INVALID */) { /* shrink left */ }
result = Math.max(result, right - left + 1); // update AFTER shrink

// SHORTEST valid window: shrink while VALID
while (/* VALID */) {
    result = Math.min(result, right - left + 1); // update BEFORE shrink
    /* shrink left */
}
```

#### Bug 7: Tree recursion — returning global instead of local
```java
// RULE: If your function updates a global AND returns something,
//       they are NEVER the same value.
// Global uses BOTH children. Return uses only ONE.
ans = Math.max(ans, left + right + val);     // global: both arms
return Math.max(left, right) + val;          // return: one arm to parent
```

---

### Block 2: Speed Coding Practice — 10 Problems, 25 min each (4 hours)

**Rules:**
- Set a 25-minute timer for EACH problem
- Write on paper or in an editor WITHOUT running
- After 25 min, check against solution — note every bug
- The goal is not to solve new problems — it's to write CORRECT code FAST

**Pick these 10 problems** (sorted by "most likely to have bugs"):

| # | Problem | Why It Tests Clean Coding |
|---|---------|--------------------------|
| 1 | **Meeting Rooms III (LC 2402)** | Two heaps, long overflow, tie-breaking |
| 2 | **Subarray Sum = K (LC 560)** | Off-by-one in prefix, forgetting count[0]=1 |
| 3 | **Minimum Window Substring (LC 76)** | Shrink direction, counter management, edge cases |
| 4 | **Binary Tree Max Path Sum (LC 124)** | Return vs global, max(0, child), negative values |
| 5 | **Search in Rotated Sorted Array (LC 33)** | Boundary conditions, which half is sorted |
| 6 | **LRU Cache (LC 146)** | Pointer management, splice, eviction order |
| 7 | **Course Schedule II (LC 210)** | Cycle detection, empty result vs valid order |
| 8 | **Koko Eating Bananas (LC 875)** | Ceil division, correct bounds, feasibility |
| 9 | **3Sum (LC 15)** | Duplicate skipping at ALL levels, pointer logic |
| 10 | **Merge Intervals (LC 56)** | Sort + edge case: single interval, contained intervals |

**After each problem, fill this checklist:**
```
[ ] Did I handle empty input?
[ ] Did I handle single-element input?
[ ] Did I check for overflow (long where needed)?
[ ] Did I get the loop boundary right (< vs <=, lo < hi vs lo <= hi)?
[ ] Did my code run correctly on the given example (mental trace)?
[ ] Did I finish in under 25 minutes?
```

---

### Block 3: Edge Case Drills — 15 min each (1.5 hours)

For each pattern below, write JUST the edge case handling (not the full solution). This trains your "before I code, what can go wrong?" instinct.

#### Intervals Edge Cases
```java
// Edge: empty input
if (intervals.length == 0) return 0;

// Edge: single interval
if (intervals.length == 1) return 1;

// Edge: all same interval
// Edge: intervals that just touch [1,2],[2,3] → depends on open/closed

// GOOGLE SPECIFIC: half-open [start, end) — touching is NOT overlapping
// So sort events: at same time, END (-1) before START (+1)
Arrays.sort(events, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1])); // {time, delta} — -1 < +1 naturally
```

#### Binary Search Edge Cases
```java
// Edge: single element
if (nums.length == 1) return nums[0] == target ? 0 : -1;

// Edge: answer is at the boundary (lo or hi itself)
// → verify: does your loop handle lo==hi correctly?

// Edge: all elements same
// → does your comparator still make progress?

// GOOGLE SPECIFIC: "minimum X such that feasible" — verify feasible(hi) is true!
// If feasible(hi) is false, the answer doesn't exist.
```

#### Tree Edge Cases
```java
// Edge: null root
if (root == null) return 0; // or null, or empty list

// Edge: single node (no children)
// → is your answer correct when left=0, right=0?

// Edge: skewed tree (all left or all right)
// → does your recursion depth cause StackOverflowError? (n=10^4 is fine, n=10^5 risky)

// Edge: negative values
// → did you use Math.max(0, child) where including is optional?
```

#### Graph Edge Cases
```java
// Edge: disconnected graph
// → BFS from one source won't reach all nodes — return -1

// Edge: self-loops
// → does your visited check prevent infinite loop?

// Edge: source == destination
if (src == dst) return 0;

// Edge: no edges
if (edges.length == 0) return src == dst ? 0 : -1;
```

#### Sliding Window Edge Cases
```java
// Edge: window size > array size
if (k > nums.length) return -1; // or handle appropriately

// Edge: all elements same
// → does your distinct count / frequency logic handle this?

// Edge: empty string
if (s.isEmpty()) return 0;

// Edge: target is impossible (e.g., k distinct but fewer than k unique values)
```

---

### Block 4: The "Google Style" Code Writing Drills (1 hour)

Google interviewers evaluate code READABILITY. Practice writing these patterns with perfect style:

#### Pattern: Name everything meaningfully
```java
// BAD (what Google rejects):
int l = 0, r = n - 1;
while (l < r) {
    int m = l + (r - l) / 2;
    if (f(m)) r = m;
    else l = m + 1;
}

// GOOD (what Google likes):
int lo = 0, hi = nums.length - 1;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (canShipWithCapacity(mid))
        hi = mid;      // this capacity works, try smaller
    else
        lo = mid + 1;  // can't ship with this capacity, need more
}
return lo; // minimum valid capacity
```

#### Pattern: Extract helper functions
```java
// Instead of one giant function, split:
class Solution {
    public int minDays(int[] bloomDay, int m, int k) {
        int lo = Arrays.stream(bloomDay).min().getAsInt();
        int hi = Arrays.stream(bloomDay).max().getAsInt();
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (canMakeBouquets(bloomDay, mid, m, k))
                hi = mid;
            else
                lo = mid + 1;
        }
        return lo;
    }

    // CLEAR name, CLEAR contract
    private boolean canMakeBouquets(int[] bloomDay, int day, int required, int consecutive) {
        int bouquets = 0, flowers = 0;
        for (int d : bloomDay) {
            if (d <= day) {
                if (++flowers == consecutive) { bouquets++; flowers = 0; }
            } else {
                flowers = 0;
            }
        }
        return bouquets >= required;
    }
}
```

#### Pattern: State your complexity before coding
```
"My approach is binary search on the answer. The search space is [minDay, maxDay],
and for each candidate I do a linear scan. Total: O(n log(maxDay - minDay))."
```

---

### Block 5: Mock Interview (1 hour)

Do 2 problems, 30 minutes each, talking out loud to yourself (or a friend):

**Problem A** (pick one you haven't solved recently):
- Swim in Rising Water (LC 778) — Dijkstra variant
- OR Find All Recipes (topological sort)
- OR Partition to K Equal Sum Subsets (backtracking)

**Problem B** (pick one design-ish):
- LRU Cache (LC 146)
- OR Meeting Rooms III (LC 2402)
- OR Find Median from Data Stream (LC 295)

**Talk out loud following this script:**
1. "The pattern here is ___ because I see ___"
2. "My approach: ___. Time O(___), Space O(___)"
3. "Edge cases: empty input, single element, ___"
4. [Code for 20 min]
5. "Let me trace through the example: ___"
6. "Let me check: empty input → ___, single element → ___"

---

### Block 6: Night-Before Review (30 min)

Read through `QUICK-REVIEW.md` in `google-interview-problems/`. Focus on:
1. The 10 templates — can you write each in under 2 minutes?
2. The gotchas list — anything you forgot today?
3. The complexity table — can you state each instantly?

---

## The 5 Things That Separate "Correct" Code from "Almost Correct"

### 1. Boundary Definition (state it before coding)
```
"My window [left, right] is INCLUSIVE on both sides"
"My binary search range [lo, hi) is inclusive-exclusive"
"My interval [start, end) is half-open"
```
If you don't state this, you WILL have off-by-one errors.

### 2. Loop Invariant (state it as a comment)
```java
// INVARIANT: all elements in [0, write) are valid
for (int read = 0; read < n; read++) {
    if (valid(nums[read])) nums[write++] = nums[read];
}
```

### 3. The "What happens at size 0 and 1?" test
Before writing any loop, mentally check:
- Empty array → does the loop body execute? Should it?
- Single element → does the loop terminate correctly?

### 4. The "What happens at the last iteration?" test
- Does `i+1` go out of bounds?
- Does `right+1` exceed array size?
- Does the while loop terminate?

### 5. Return statement sanity check
- Did I return the right variable?
- For "no answer" cases, am I returning -1/0/{}/""?
- For min problems: did I initialize to Integer.MAX_VALUE?
- For max problems: did I initialize to Integer.MIN_VALUE (or 0 if non-negative)?

---

## Quick Reference: Init Values

| Problem type | Initialize answer to |
|---|---|
| Minimize something | `Integer.MAX_VALUE` |
| Maximize something | `Integer.MIN_VALUE` (or 0 if values are non-negative) |
| Longest subarray | `0` |
| Shortest subarray | `Integer.MAX_VALUE` (return 0 or -1 if unchanged) |
| Count something | `0` |
| Find element | `-1` (not found sentinel) |
| Boolean check | depends — usually start `true` and disprove |

---

## The 30-Second Pre-Submit Checklist (MEMORIZE THIS)

Before saying "I'm done" to the interviewer:

```
1. EMPTY?     What if input is empty?         → handled?
2. ONE?       What if input has one element?   → correct answer?
3. OVERFLOW?  Any multiplication or addition?  → long?
4. BOUNDARY?  Last iteration safe?            → no out-of-bounds?
5. EXAMPLE?   Trace through given example     → matches expected?
```

If all 5 pass in 30 seconds, say "I'm done" with confidence.

---

## Problem Sets by "Bug Difficulty" (If You Have Extra Time)

### Set A: Easy to write wrong (practice these for speed)
- Two Sum II (opposite pointers — make sure lo < hi not lo <= hi)
- Valid Palindrome II (deciding which char to skip — test both)
- Remove Duplicates II (keeping at most 2 — write pointer logic)
- Merge Sorted Array (merge from END to avoid overwriting)
- Squares of Sorted Array (fill from END because largest at edges)

### Set B: Medium — common bugs in interviews
- Subarray Sum = K (prefix map — init count[0]=1)
- 3Sum (triple-level duplicate skipping)
- Longest Repeating Character Replacement (window doesn't shrink below best)
- Course Schedule II (cycle = empty result, not false)
- Validate BST (use LONG bounds, not INT)

### Set C: Hard — where correct code really matters
- Minimum Window Substring (shrink logic + counter management)
- Binary Tree Max Path Sum (return one arm, update global with both)
- Meeting Rooms III (long for delayed end times!)
- Median of Two Sorted Arrays (partition boundaries + Integer.MIN_VALUE/MAX_VALUE sentinels)
- Trapping Rain Water (two-pointer: process SHORTER side)

---

## Final Advice for Tomorrow

1. **Sleep > cramming**. Your coding speed depends on mental clarity.

2. **If you get stuck, say something.** "I'm considering two approaches..." buys you think time without silence.

3. **Write the function signature first.** It forces you to commit to input/output types before diving into logic.

4. **If you catch a bug while writing, fix it IMMEDIATELY.** Don't say "I'll fix it later" — you'll forget.

5. **The interviewer is testing PROCESS, not just output.** Clean code with a minor bug > messy code that happens to work.

Good luck. You've prepared thoroughly — trust your preparation.
