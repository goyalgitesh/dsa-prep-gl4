# Day 20 (Mon Aug 31) — Backtracking — 5 problems

Concepts: `concepts/backtracking/`

**Today's one idea.** Every problem here is the same three moves: choose, go deeper,
undo the choice. What changes between problems is the rule that skips a branch.

## The one duplicate rule for today

Sort the values first. Then, at a single decision level, skip a value that equals the
value just before it. Only the first copy in a run of equal values may start a branch.

```cpp
sort(values.begin(), values.end());
for (int index = startIndex; index < (int)values.size(); ++index) {
    const bool isRepeatAtThisLevel =
        index > startIndex && values[index] == values[index - 1];
    if (isRepeatAtThisLevel) continue;
    // choose values[index], go deeper, undo
}
```

Why `index > startIndex` and not `index > 0`. The guard must only block siblings at the
same level. A later copy of the same value is still allowed deeper in the tree.

This rule covers **LC 90** and **LC 40**. Both build combinations, so each index is
visited at most once per path, and `startIndex` marks the current level.

**LC 47 needs a different rule.** A permutation revisits every index at every level,
so there is no `startIndex` to compare against. There the rule is: skip a value equal
to the previous one while that previous copy is still unused. That forces equal values
to be consumed left to right, which removes mirror branches.

One sentence for the contrast: combinations skip repeats across siblings at one level.
Permutations skip repeats by fixing the order in which equal values are used.

---

## Q1. List every distinct discount bundle · LC 90 — Subsets II

**The problem (as an interviewer would say it)**
A shop hands out coupons at the door. Some coupons are worth the same amount, so the
pile contains repeats. The manager wants a catalogue of every bundle a customer could
walk out with, including the empty bundle. Two bundles count as the same if they hold
the same coupon values. Return every distinct bundle.

**Input / Output**
- Input: `nums` (array of ints, may contain duplicates)
- Output: list of all distinct subsets, in any order
- Constraints: 1 <= n <= 10, values -10..10

**Example**
```
Input:  nums = [1,2,2]
Output: [[], [1], [1,2], [1,2,2], [2], [2,2]]
Why:    six distinct bundles, not eight, because the two 2s are interchangeable.
```

**How to recognise it (under 2 minutes)**
- "every possible subset" -> enumerate the whole tree, so every node is an answer.
- "no duplicate subsets" plus repeats in the input -> sort, then apply the duplicate rule.
- Order inside a bundle does not matter -> a combination, so carry a `startIndex`.
- No sum or length target -> no base case that filters, and no pruning.

**The idea in plain words**
Walk the sorted values left to right. At each step you may take the current value and
go deeper, or move on. Record the bundle the moment you enter a node, because a partial
bundle is already a valid bundle. When you come back up, remove the value you took.

*Key insight:* two equal values at the same decision level grow identical subtrees.
Letting only the first copy start a branch removes every duplicate bundle, once.

**Approach step by step**
1. Sort `nums` so equal values sit next to each other.
2. Enter a node: append a copy of the current bundle to the answer list.
3. Loop `index` from `startIndex` to the end.
4. Skip when `index > startIndex` and this value equals the previous value.
5. Take the value, recurse with `startIndex = index + 1`, then remove the value.

**Complexity**
- Time: O(n · 2^n) because there are up to 2^n bundles and each copy costs O(n).
- Space: O(n) extra because the recursion depth and the current bundle are both n.

**Edge cases to say out loud**
- Empty input: the answer is `[[]]`, one empty bundle, not an empty list.
- All values identical, such as `[2,2,2]`: the answer has n+1 bundles, not 2^n.
- One value: the answer is `[[], [x]]`.
- Negative values change nothing here, because there is no sum to prune.
- Sorting rewrites the caller's array. Copy the input first if that is not allowed.

**C++ solution**
```cpp
class Solution {
public:
    vector<vector<int>> subsetsWithDup(vector<int>& nums) {
        sort(nums.begin(), nums.end());        // equal values must sit next to each other
        vector<vector<int>> allSubsets;
        vector<int> currentSubset;
        collect(nums, 0, currentSubset, allSubsets);
        return allSubsets;
    }

private:
    void collect(const vector<int>& values, int startIndex,
                 vector<int>& currentSubset, vector<vector<int>>& allSubsets) {
        allSubsets.push_back(currentSubset);   // every node of the tree is a valid subset

        for (int index = startIndex; index < (int)values.size(); ++index) {
            // The one duplicate rule: only the first of equal values starts a branch here.
            const bool isRepeatAtThisLevel =
                index > startIndex && values[index] == values[index - 1];
            if (isRepeatAtThisLevel) continue;

            currentSubset.push_back(values[index]);                 // choose
            collect(values, index + 1, currentSubset, allSubsets);   // go deeper
            currentSubset.pop_back();                                // undo the choice
        }
    }
};
```

**State-wise dry run**
Input: `nums = [1,2,2]`, already sorted.

| Step | Depth | Bundle so far | startIndex | Index tried | Value | Decision | What happened |
|---|---|---|---|---|---|---|---|
| 1 | 0 | `[]` | 0 | - | - | recorded | Every node is a bundle, so the empty one is saved |
| 2 | 0 | `[]` | 0 | 0 | 1 | chose | Index equals startIndex, so no duplicate check applies |
| 3 | 1 | `[1]` | 1 | - | - | recorded | Saved `[1]` |
| 4 | 1 | `[1]` | 1 | 1 | 2 | chose | Index equals startIndex again, first 2 allowed |
| 5 | 2 | `[1,2]` | 2 | - | - | recorded | Saved `[1,2]` |
| 6 | 2 | `[1,2]` | 2 | 2 | 2 | chose | Index equals startIndex, so the second 2 is allowed here |
| 7 | 3 | `[1,2,2]` | 3 | - | - | recorded | Saved `[1,2,2]`, no values left |
| 8 | 2 | `[1,2]` | 2 | - | - | backtracked | Removed the last 2 |
| 9 | 1 | `[1]` | 1 | 2 | 2 | skipped as duplicate | Index 2 is past startIndex 1 and equals the previous value |
| 10 | 0 | `[]` | 0 | 1 | 2 | chose | Value 2 differs from the previous value 1, so it is allowed |
| 11 | 1 | `[2]` | 2 | - | - | recorded | Saved `[2]` |
| 12 | 1 | `[2]` | 2 | 2 | 2 | chose | Index equals startIndex, so this copy is allowed |
| 13 | 2 | `[2,2]` | 3 | - | - | recorded | Saved `[2,2]` |
| 14 | 0 | `[]` | 0 | 2 | 2 | skipped as duplicate | Index 2 is past startIndex 0 and equals the previous value |

Answer: **6 bundles** — `[]`, `[1]`, `[1,2]`, `[1,2,2]`, `[2]`, `[2,2]`. Steps 6 and 14
show the same value allowed at one level and skipped at another.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 78 — Subsets**: no duplicates in the input, so delete the sort and the skip line.
- **LC 77 — Combinations**: record only when the bundle has length k. Prune with
  `index <= n - (k - size) + 1` so short branches are never started.

---

## Q2. Every distinct playlist order · LC 47 — Permutations II

**The problem (as an interviewer would say it)**
A radio show has a set of jingles to play. Some jingles are identical recordings. The
producer wants every distinct running order of the whole set. Two orders count as the
same if the sequence of recordings sounds the same. Return every distinct order.

**Input / Output**
- Input: `nums` (array of ints, may contain duplicates)
- Output: list of all distinct full-length orderings
- Constraints: 1 <= n <= 8, values -10..10

**Example**
```
Input:  nums = [1,1,2]
Output: [[1,1,2], [1,2,1], [2,1,1]]
Why:    three distinct orders, not six, because the two 1s are identical.
```

**How to recognise it (under 2 minutes)**
- "order matters" -> a permutation, so every index is a candidate at every level.
- Full length required -> record only at the base case, not on entry.
- Repeats in the input -> sort, then use the unused-neighbour rule.
- No `startIndex` exists here, so a used-flag array replaces it.

**The idea in plain words**
Keep a flag per index saying whether that value is already placed. At each level, try
every unused index. When the order reaches full length, record it. On the way out, clear
the flag and remove the value.

Duplicates need one extra rule. Force equal values to be used left to right. If the
equal value just before this one is still unused, this branch mirrors that one.

*Key insight:* the mirror test is `values[index] == values[index - 1]` combined with
`used[index - 1] == false`. Checking the previous copy, not the count, keeps it O(1).

**Approach step by step**
1. Sort `nums` so equal values sit next to each other.
2. If the current order has full length, record it and return.
3. Loop `index` over all positions and skip any index already used.
4. Skip an index whose equal predecessor is still unused.
5. Set the flag, append the value, recurse, then remove the value and clear the flag.

**Complexity**
- Time: O(n · n!) in the worst case because each of up to n! orders costs O(n) to copy.
- Space: O(n) extra for the flags, the current order, and the recursion depth.

**Edge cases to say out loud**
- All values identical: exactly one order. This is the sharpest test of the skip rule.
- One value: one order.
- The guard uses `index > 0`, not `index > startIndex`, because permutations have no level index.
- Undo must clear both the value and the flag, or later branches silently lose results.
- Duplicates make the real count n! divided by the product of the repeat counts.

**C++ solution**
```cpp
class Solution {
public:
    vector<vector<int>> permuteUnique(vector<int>& nums) {
        sort(nums.begin(), nums.end());        // equal values must sit next to each other
        used.assign(nums.size(), false);
        vector<int> currentOrder;
        currentOrder.reserve(nums.size());
        build(nums, currentOrder);
        return allOrders;
    }

private:
    vector<vector<int>> allOrders;
    vector<bool> used;

    // This copy mirrors an earlier branch when its equal neighbour is still unused.
    bool isMirrorOfEarlierBranch(const vector<int>& values, int index) const {
        if (index == 0) return false;
        if (values[index] != values[index - 1]) return false;
        return !used[index - 1];
    }

    void build(const vector<int>& values, vector<int>& currentOrder) {
        if (currentOrder.size() == values.size()) {
            allOrders.push_back(currentOrder);
            return;
        }

        for (int index = 0; index < (int)values.size(); ++index) {
            if (used[index]) continue;
            if (isMirrorOfEarlierBranch(values, index)) continue;

            used[index] = true;
            currentOrder.push_back(values[index]);   // choose
            build(values, currentOrder);             // go deeper
            currentOrder.pop_back();                 // undo the value
            used[index] = false;                     // undo the flag
        }
    }
};
```

**State-wise dry run**
Input: `nums = [1,1,2]`, already sorted. Flags are shown as index 0, 1, 2.

| Step | Depth | Order so far | Index tried | Value | Flags before | Decision | What happened |
|---|---|---|---|---|---|---|---|
| 1 | 0 | `[]` | 0 | 1 | F F F | chose | First index, so the mirror test does not apply |
| 2 | 1 | `[1]` | 0 | 1 | T F F | skipped as used | Index 0 already placed |
| 3 | 1 | `[1]` | 1 | 1 | T F F | chose | Equal to the previous value, but that copy is used, so this is legal |
| 4 | 2 | `[1,1]` | 2 | 2 | T T F | chose | Value differs from its neighbour |
| 5 | 3 | `[1,1,2]` | - | - | T T T | recorded | Full length reached |
| 6 | 2 | `[1,1]` | - | - | T T F | backtracked | Removed the 2 and cleared its flag |
| 7 | 1 | `[1]` | - | - | T F F | backtracked | Removed the second 1 and cleared its flag |
| 8 | 1 | `[1]` | 2 | 2 | T F F | chose | Index 2 is free |
| 9 | 2 | `[1,2]` | 1 | 1 | T F T | chose | Equal neighbour at index 0 is used, so this is legal |
| 10 | 3 | `[1,2,1]` | - | - | T T T | recorded | Full length reached |
| 11 | 0 | `[]` | 1 | 1 | F F F | skipped as duplicate | Equal to index 0, and index 0 is unused, so this mirrors that branch |
| 12 | 0 | `[]` | 2 | 2 | F F F | chose | Value differs from its neighbour |
| 13 | 1 | `[2]` | 0 | 1 | F F T | chose | Index 0 is free |
| 14 | 2 | `[2,1]` | 1 | 1 | T F T | chose | Equal neighbour is used, so this is legal |
| 15 | 3 | `[2,1,1]` | - | - | T T T | recorded | Full length reached |

Answer: **3 orders** — `[1,1,2]`, `[1,2,1]`, `[2,1,1]`. Step 11 is the single skip that
removes the mirrored half of the tree.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 46 — Permutations**: no duplicates, so delete the sort and the mirror test. A
  swap-in-place version also works, but swapping breaks the sorted order that the
  duplicate rule needs.
- **LC 60 — Permutation Sequence**: do not enumerate. The orders split into n blocks of
  (n-1)! each, so each digit is picked by division.

  ```cpp
  string getPermutation(int n, int k) {
      vector<int> factorial(n + 1, 1);
      for (int i = 1; i <= n; ++i) factorial[i] = factorial[i - 1] * i;

      vector<char> remainingDigits;
      for (int digit = 1; digit <= n; ++digit) remainingDigits.push_back('0' + digit);

      --k;                                   // switch to a zero-based rank exactly once
      string result;
      for (int slotsLeft = n; slotsLeft >= 1; --slotsLeft) {
          const int blockSize = factorial[slotsLeft - 1];
          const int choice = k / blockSize;
          k %= blockSize;
          result += remainingDigits[choice];
          remainingDigits.erase(remainingDigits.begin() + choice);
      }
      return result;
  }
  ```
  Mixing one-based and zero-based ranks is the only real bug here.

---

### 45-min SIM — do this one as a full timed interview

## Q3. Settle an invoice with each note used once · LC 40 — Combination Sum II

**The problem (as an interviewer would say it)**
A cashier has a drawer of banknotes and must pay an exact amount. Each note in the
drawer may be used at most once, and the drawer can hold several notes of the same
value. The finance team wants every distinct set of notes that pays the amount exactly.
Two sets are the same if they use the same values.

**Input / Output**
- Input: `candidates` (array of positive ints, may repeat), `target` (int)
- Output: list of all distinct sets summing to `target`
- Constraints: 1 <= n <= 100, values 1..50, target 1..30

**Example**
```
Input:  candidates = [10,1,2,7,6,1,5], target = 8
Output: [[1,1,6], [1,2,5], [1,7], [2,6]]
Why:    each set sums to 8, and the two 1s never produce a repeated set.
```

**How to recognise it (under 2 minutes)**
- "each number used once" -> recurse with `index + 1`, never `index`.
- "no duplicate combinations" plus repeats -> the same duplicate rule as LC 90.
- A sum target -> record only when the remainder hits zero.
- Values are positive and sorted -> one overshoot means every later value overshoots.

**The idea in plain words**
This is LC 90 with a running remainder and one extra stop. Sort the notes. Walk them
left to right, subtracting each note you take from the remainder. Record a set when the
remainder reaches zero.

Sorting buys a second win. Once a note is larger than the remainder, every note after it
is larger too, so stop the loop instead of skipping.

*Key insight:* `continue` skips one duplicate branch, `break` abandons the whole tail.
Using the wrong one still gives correct answers but wastes the prune.

**Approach step by step**
1. Sort `candidates` ascending.
2. If the remainder is zero, record the current set and return.
3. Loop `index` from `startIndex`, skipping a value equal to the previous at this level.
4. Break out of the loop when the current value is larger than the remainder.
5. Take the note, recurse with `index + 1` and the smaller remainder, then remove it.

**Complexity**
- Time: O(n · 2^n) in the worst case because every subset can be visited.
- Space: O(n) extra for the recursion depth and the current set.

**Edge cases to say out loud**
- No set reaches the target: return an empty list, because the base case needs remainder zero.
- Every note larger than the target: empty list, and the break fires immediately.
- All notes identical, such as `[2,2,2,2]` with target 4: exactly one set, `[2,2]`.
- A note equal to the target: a one-note set.
- Zero or negative values would break the break, so confirm values are at least 1.
- Ask whether the input may be reordered, because the sort mutates it.
- Sums never exceed the target, so `int` is safe.

**C++ solution**
```cpp
class Solution {
public:
    vector<vector<int>> combinationSum2(vector<int>& candidates, int target) {
        sort(candidates.begin(), candidates.end());   // groups duplicates, enables the break
        vector<int> currentSet;
        collect(candidates, 0, target, currentSet);
        return allSets;
    }

private:
    vector<vector<int>> allSets;

    void collect(const vector<int>& notes, int startIndex, int remaining,
                 vector<int>& currentSet) {
        if (remaining == 0) {
            allSets.push_back(currentSet);
            return;
        }

        for (int index = startIndex; index < (int)notes.size(); ++index) {
            // Same duplicate rule as LC 90.
            const bool isRepeatAtThisLevel =
                index > startIndex && notes[index] == notes[index - 1];
            if (isRepeatAtThisLevel) continue;

            // Sorted values, so one overshoot means every later value overshoots.
            const bool overshoots = notes[index] > remaining;
            if (overshoots) break;

            currentSet.push_back(notes[index]);                             // choose
            collect(notes, index + 1, remaining - notes[index], currentSet); // go deeper
            currentSet.pop_back();                                           // undo
        }
    }
};
```

**State-wise dry run**
Input: `candidates = [10,1,2,7,6,1,5]`, `target = 8`. Sorted: `[1,1,2,5,6,7,10]`.

| Step | Depth | Set so far | Remaining | startIndex | Index tried | Value | Decision | What happened |
|---|---|---|---|---|---|---|---|---|
| 1 | 0 | `[]` | 8 | 0 | 0 | 1 | chose | First index at this level, value fits |
| 2 | 1 | `[1]` | 7 | 1 | 1 | 1 | chose | Index equals startIndex, so the second 1 is allowed here |
| 3 | 2 | `[1,1]` | 6 | 2 | 2 | 2 | chose | Value fits inside the remainder |
| 4 | 3 | `[1,1,2]` | 4 | 3 | 3 | 5 | pruned by break | 5 exceeds 4, and every later value is larger |
| 5 | 2 | `[1,1]` | 6 | 2 | 3 | 5 | chose | Value differs from previous, and 5 fits in 6 |
| 6 | 3 | `[1,1,5]` | 1 | 4 | 4 | 6 | pruned by break | 6 exceeds 1, dead end |
| 7 | 2 | `[1,1]` | 6 | 2 | 4 | 6 | chose | 6 fits exactly |
| 8 | 3 | `[1,1,6]` | 0 | 5 | - | - | recorded | Remainder is zero, first answer found |
| 9 | 2 | `[1,1]` | 6 | 2 | 5 | 7 | pruned by break | 7 exceeds 6 |
| 10 | 1 | `[1]` | 7 | 1 | 2 | 2 | chose | Value 2 differs from previous value 1 |
| 11 | 2 | `[1,2]` | 5 | 3 | 3 | 5 | chose | 5 fits exactly |
| 12 | 3 | `[1,2,5]` | 0 | 4 | - | - | recorded | Second answer found |
| 13 | 2 | `[1,2]` | 5 | 3 | 4 | 6 | pruned by break | 6 exceeds 5 |
| 14 | 1 | `[1]` | 7 | 1 | 3 | 5 | chose | 5 fits in 7 |
| 15 | 2 | `[1,5]` | 2 | 4 | 4 | 6 | pruned by break | 6 exceeds 2, dead end |
| 16 | 1 | `[1]` | 7 | 1 | 4 | 6 | chose | 6 fits in 7 |
| 17 | 2 | `[1,6]` | 1 | 5 | 5 | 7 | pruned by break | 7 exceeds 1, dead end |
| 18 | 1 | `[1]` | 7 | 1 | 5 | 7 | chose | 7 fits exactly |
| 19 | 2 | `[1,7]` | 0 | 6 | - | - | recorded | Third answer found |
| 20 | 1 | `[1]` | 7 | 1 | 6 | 10 | pruned by break | 10 exceeds 7, level finished |
| 21 | 0 | `[]` | 8 | 0 | 1 | 1 | skipped as duplicate | Index 1 is past startIndex 0 and equals the previous value |
| 22 | 0 | `[]` | 8 | 0 | 2 | 2 | chose | Value 2 differs from previous value 1 |
| 23 | 1 | `[2]` | 6 | 3 | 3 | 5 | chose | 5 fits in 6 |
| 24 | 2 | `[2,5]` | 1 | 4 | 4 | 6 | pruned by break | 6 exceeds 1, dead end |
| 25 | 1 | `[2]` | 6 | 3 | 4 | 6 | chose | 6 fits exactly |
| 26 | 2 | `[2,6]` | 0 | 5 | - | - | recorded | Fourth answer found |
| 27 | 1 | `[2]` | 6 | 3 | 5 | 7 | pruned by break | 7 exceeds 6 |
| 28 | 0 | `[]` | 8 | 0 | 3 | 5 | chose | 5 fits in 8 |
| 29 | 1 | `[5]` | 3 | 4 | 4 | 6 | pruned by break | 6 exceeds 3, dead end |
| 30 | 0 | `[]` | 8 | 0 | 4 | 6 | chose | 6 fits in 8 |
| 31 | 1 | `[6]` | 2 | 5 | 5 | 7 | pruned by break | 7 exceeds 2, dead end |
| 32 | 0 | `[]` | 8 | 0 | 5 | 7 | chose | 7 fits in 8 |
| 33 | 1 | `[7]` | 1 | 6 | 6 | 10 | pruned by break | 10 exceeds 1, dead end |
| 34 | 0 | `[]` | 8 | 0 | 6 | 10 | pruned by break | 10 exceeds 8, search finished |

Answer: **`[1,1,6]`, `[1,2,5]`, `[1,7]`, `[2,6]`**. Step 21 is the only duplicate skip. It
is what stops a second copy of the three sets that start with 1.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 39 — Combination Sum**: values are distinct and reusable. Recurse with `index`
  instead of `index + 1` and drop the duplicate rule. Positive values keep it finite.
- **LC 17 — Letter Combinations of a Phone Number**: the depth is fixed at the number of
  digits. The level index becomes the digit position, and the inner loop runs over that
  digit's letters. Empty input returns an empty list.
- **LC 22 — Generate Parentheses**: the prune is the whole problem. Add `(` while the
  open count is below n, and add `)` only while the close count is below the open count.

---

## Q4. Seat guards with no shared line of sight · LC 51 — N-Queens

**The problem (as an interviewer would say it)**
A museum has a square grid of rooms. You must post one guard per row so that no two
guards share a column, and no two share either diagonal. Return every valid layout as a
grid of characters, with `Q` for a guard and `.` for an empty room.

**Input / Output**
- Input: `boardSize` (int n)
- Output: list of layouts, each a vector of n strings of length n
- Constraints: 1 <= n <= 9

**Example**
```
Input:  boardSize = 4
Output: [[".Q..","...Q","Q...","..Q."], ["..Q.","Q...","...Q",".Q.."]]
Why:    exactly two layouts exist for a 4 by 4 grid.
```

**How to recognise it (under 2 minutes)**
- One guard per row is forced -> the only decision per level is which column.
- Attacks travel along a column and two diagonals -> three occupancy sets.
- "return all layouts" -> enumerate everything, no early exit.
- The grid is square and small -> plain backtracking is fast enough.

**The idea in plain words**
Fill one row at a time. For the current row, try each column that no earlier guard
attacks. Mark the column and the two diagonals, place the guard, and move to the next
row. When the row index passes the last row, the layout is complete.

Both diagonals get a numeric key. Cells on the same down-left diagonal share
`row + col`. Cells on the same down-right diagonal share `row - col`. Adding `size` to
the second key keeps it non-negative.

*Key insight:* undoing a guard means undoing four things: the column, both diagonal
keys, and the `Q` character on the board.

**Approach step by step**
1. Build a board of n strings filled with dots.
2. If the row index equals n, save a copy of the board and return.
3. For each column, skip it when the column or either diagonal key is taken.
4. Insert all three keys, write `Q`, and recurse on the next row.
5. Erase all three keys and restore the dot.

**Complexity**
- Time: O(n!) branches in the rough worst case, and O(n^2) to copy each finished board.
- Space: O(n) extra for the three sets and the recursion depth, plus the board itself.

**Edge cases to say out loud**
- n = 1: one layout, a single `Q`.
- n = 2 and n = 3: zero layouts, so return an empty list without crashing.
- The `row - col` key can be negative, so shift it by `size` before using it.
- Forgetting to restore the dot leaves stale guards in later boards.
- n = 9 is the largest input, so no bitmask speedup is needed here.

**C++ solution**
```cpp
class Solution {
public:
    vector<vector<string>> solveNQueens(int boardSize) {
        size = boardSize;
        board.assign(boardSize, string(boardSize, '.'));
        placeGuardInRow(0);
        return allBoards;
    }

private:
    int size = 0;
    vector<string> board;
    vector<vector<string>> allBoards;

    unordered_set<int> takenColumns;
    unordered_set<int> takenDownLeftDiagonals;    // cells share row + col
    unordered_set<int> takenDownRightDiagonals;   // cells share row - col

    static int downLeftKey(int row, int col) { return row + col; }
    int downRightKey(int row, int col) const { return row - col + size; }

    bool isAttacked(int row, int col) const {
        if (takenColumns.count(col) != 0) return true;
        if (takenDownLeftDiagonals.count(downLeftKey(row, col)) != 0) return true;
        return takenDownRightDiagonals.count(downRightKey(row, col)) != 0;
    }

    void placeGuardInRow(int row) {
        if (row == size) { allBoards.push_back(board); return; }

        for (int col = 0; col < size; ++col) {
            if (isAttacked(row, col)) continue;

            takenColumns.insert(col);                                  // choose
            takenDownLeftDiagonals.insert(downLeftKey(row, col));
            takenDownRightDiagonals.insert(downRightKey(row, col));
            board[row][col] = 'Q';

            placeGuardInRow(row + 1);                                  // go deeper

            board[row][col] = '.';                                     // undo all four
            takenColumns.erase(col);
            takenDownLeftDiagonals.erase(downLeftKey(row, col));
            takenDownRightDiagonals.erase(downRightKey(row, col));
        }
    }
};
```

**State-wise dry run**
Input: `boardSize = 4`. Keys are `row + col` and `row - col + 4`. The table follows the
first two choices for row 0. "Guards" lists the chosen column for rows 0 upward.

| Step | Row (depth) | Guards so far | Col tried | row+col | row-col+4 | Decision | What happened |
|---|---|---|---|---|---|---|---|
| 1 | 0 | - | 0 | 0 | 4 | chose | All three sets are empty, guard at row 0 col 0 |
| 2 | 1 | 0 | 0 | 1 | 3 | pruned | Column 0 already taken |
| 3 | 1 | 0 | 1 | 2 | 4 | pruned | Down-right key 4 taken by row 0 col 0 |
| 4 | 1 | 0 | 2 | 3 | 3 | chose | Nothing taken, guard at row 1 col 2 |
| 5 | 2 | 0,2 | 0 | 2 | 6 | pruned | Column 0 taken |
| 6 | 2 | 0,2 | 1 | 3 | 5 | pruned | Down-left key 3 taken by row 1 col 2 |
| 7 | 2 | 0,2 | 2 | 4 | 4 | pruned | Column 2 taken |
| 8 | 2 | 0,2 | 3 | 5 | 3 | pruned | Down-right key 3 taken by row 1 col 2 |
| 9 | 1 | 0 | - | - | - | backtracked | Row 2 had no free column, guard at row 1 col 2 removed |
| 10 | 1 | 0 | 3 | 4 | 2 | chose | Guard at row 1 col 3 |
| 11 | 2 | 0,3 | 0 | 2 | 6 | pruned | Column 0 taken |
| 12 | 2 | 0,3 | 1 | 3 | 5 | chose | Guard at row 2 col 1 |
| 13 | 3 | 0,3,1 | 0 | 3 | 7 | pruned | Column 0 taken |
| 14 | 3 | 0,3,1 | 1 | 4 | 6 | pruned | Column 1 taken |
| 15 | 3 | 0,3,1 | 2 | 5 | 5 | pruned | Down-right key 5 taken by row 2 col 1 |
| 16 | 3 | 0,3,1 | 3 | 6 | 4 | pruned | Column 3 taken |
| 17 | 2 | 0,3 | - | - | - | backtracked | Row 3 dead end, guard at row 2 col 1 removed |
| 18 | 2 | 0,3 | 2 | 4 | 4 | pruned | Down-left key 4 taken by row 1 col 3 |
| 19 | 2 | 0,3 | 3 | 5 | 3 | pruned | Column 3 taken |
| 20 | 0 | - | - | - | - | backtracked | Column 0 for row 0 yields nothing |
| 21 | 0 | - | 1 | 1 | 3 | chose | Guard at row 0 col 1 |
| 22 | 1 | 1 | 0 | 1 | 3 | pruned | Down-left key 1 taken by row 0 col 1 |
| 23 | 1 | 1 | 1 | 2 | 4 | pruned | Column 1 taken |
| 24 | 1 | 1 | 2 | 3 | 3 | pruned | Down-right key 3 taken by row 0 col 1 |
| 25 | 1 | 1 | 3 | 4 | 2 | chose | Guard at row 1 col 3 |
| 26 | 2 | 1,3 | 0 | 2 | 6 | chose | Guard at row 2 col 0 |
| 27 | 3 | 1,3,0 | 0 | 3 | 7 | pruned | Column 0 taken |
| 28 | 3 | 1,3,0 | 1 | 4 | 6 | pruned | Column 1 taken |
| 29 | 3 | 1,3,0 | 2 | 5 | 5 | chose | Guard at row 3 col 2, all rows filled |
| 30 | 4 | 1,3,0,2 | - | - | - | recorded | First layout saved: `.Q..`, `...Q`, `Q...`, `..Q.` |

Answer: **2 layouts**. Step 30 records the first. Starting row 0 at column 2 gives its
mirror, and columns 0 and 3 give nothing.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 37 — Sudoku Solver**: the decision unit is a cell, not a row. Try digits 1 to 9
  against three tables keyed by row, column, and 3 by 3 box. Return a bool, because only
  the first solution is wanted. Seed the tables from the pre-filled cells.

  ```cpp
  bool solveFrom(vector<vector<char>>& board, int cell,
                 bool rowUsed[9][9], bool colUsed[9][9], bool boxUsed[9][9]) {
      if (cell == 81) return true;
      const int row = cell / 9;
      const int col = cell % 9;
      if (board[row][col] != '.')
          return solveFrom(board, cell + 1, rowUsed, colUsed, boxUsed);

      const int box = (row / 3) * 3 + col / 3;
      for (int digit = 0; digit < 9; ++digit) {
          if (rowUsed[row][digit] || colUsed[col][digit] || boxUsed[box][digit]) continue;

          rowUsed[row][digit] = colUsed[col][digit] = boxUsed[box][digit] = true;
          board[row][col] = char('1' + digit);

          if (solveFrom(board, cell + 1, rowUsed, colUsed, boxUsed)) return true;

          board[row][col] = '.';
          rowUsed[row][digit] = colUsed[col][digit] = boxUsed[box][digit] = false;
      }
      return false;
  }
  ```
  An unsolvable board must return false cleanly.

---

## Q5. Trace a code word across a letter grid · LC 79 — Word Search

**The problem (as an interviewer would say it)**
A puzzle page prints a grid of letters. A code word is hidden in it. You may step from a
cell to a neighbour up, down, left, or right. Each cell may be used at most once per
attempt. Report whether the code word can be traced in the grid.

**Input / Output**
- Input: `board` (grid of chars), `word` (string)
- Output: true when the word can be traced, otherwise false
- Constraints: grid up to 6 by 6 on LeetCode, word up to 15 chars, letters only

**Example**
```
Input:  board = [[A,B,C,E],[S,F,C,S],[A,D,E,E]], word = "SEE"
Output: true
Why:    S at row 1 col 3, then E at row 2 col 3, then E at row 2 col 2.
```

**How to recognise it (under 2 minutes)**
- "adjacent cells" plus "same cell not used twice" -> grid search with undo.
- The reuse ban is per attempt, not global, so a mark must be undone.
- One yes or no answer -> stop at the first success.
- The word is short and the grid small -> plain depth-first search suffices.

**The idea in plain words**
Start a search from every cell. At each step, fail when the cell is off the grid or its
letter does not match the wanted letter. Succeed when the matched letter was the last
one.

Otherwise mark the cell as visited by overwriting it with `#`, try the four neighbours,
and put the original letter back. The restore is what lets a blocked cell be reused on
another route.

*Key insight:* check for success before recursing. Otherwise a one-letter word walks off
into the neighbours and never reports a match.

**Approach step by step**
1. Reject an empty grid, and reject a word longer than the number of cells.
2. Start a search at every cell.
3. In the search, fail on an off-grid cell or a letter mismatch.
4. Succeed when this letter was the final one in the word.
5. Overwrite the cell with `#`, try all four neighbours, then restore the letter.

**Complexity**
- Time: O(rows · cols · 3^L) where L is the word length, because the step back is blocked.
- Space: O(L) for the recursion depth, and O(1) extra because the marks live in the grid.

**Edge cases to say out loud**
- Empty grid or empty first row: return false before reading any cell.
- Word longer than the cell count: return false immediately.
- One-letter word that matches: return true, which needs the success check placed first.
- Word absent: return false after every start cell fails.
- Restore the letter on the success path too, or the caller sees a corrupted grid.
- If the grid must stay unchanged, use a separate visited grid at O(rows · cols) space.

**C++ solution**
```cpp
class Solution {
public:
    bool exist(vector<vector<char>>& board, string word) {
        if (board.empty() || board[0].empty()) return false;
        const int rows = board.size();
        const int cols = board[0].size();
        if ((int)word.size() > rows * cols) return false;   // cheap impossible check

        for (int row = 0; row < rows; ++row)
            for (int col = 0; col < cols; ++col)
                if (search(board, row, col, word, 0)) return true;
        return false;
    }

private:
    static const char VISITED_MARK = '#';   // never appears in the word

    bool isInside(const vector<vector<char>>& board, int row, int col) const {
        if (row < 0 || row >= (int)board.size()) return false;
        return col >= 0 && col < (int)board[0].size();
    }

    bool search(vector<vector<char>>& board, int row, int col,
                const string& word, int position) {
        if (!isInside(board, row, col)) return false;
        if (board[row][col] != word[position]) return false;             // check before marking
        if (position + 1 == (int)word.size()) return true;               // success before recursing

        const char originalLetter = board[row][col];
        board[row][col] = VISITED_MARK;                                  // mark in place

        static const int rowStep[4] = {1, -1, 0, 0};
        static const int colStep[4] = {0, 0, 1, -1};
        bool found = false;
        for (int direction = 0; direction < 4 && !found; ++direction)
            found = search(board, row + rowStep[direction], col + colStep[direction],
                           word, position + 1);

        board[row][col] = originalLetter;                                // restore on every path
        return found;
    }
};
```

**State-wise dry run**
Input: `board = [[A,B,C,E],[S,F,C,S],[A,D,E,E]]`, `word = "SEE"`.

| Step | Depth | Cell | Letter there | Wanted letter | Decision | What happened |
|---|---|---|---|---|---|---|
| 1 | 0 | (0,0) to (0,3) | A, B, C, E | S | pruned | No start letter in row 0 matches |
| 2 | 0 | (1,0) | S | S | chose | Match, mark (1,0) as `#` |
| 3 | 1 | (2,0) | A | E | pruned | Neighbour below does not match |
| 4 | 1 | (0,0) | A | E | pruned | Neighbour above does not match |
| 5 | 1 | (1,1) | F | E | pruned | Neighbour right does not match |
| 6 | 1 | (1,-1) | off grid | E | pruned | Neighbour left is outside the grid |
| 7 | 0 | (1,0) | `#` back to S | - | backtracked | Restored the letter so this cell is reusable |
| 8 | 0 | (1,1) to (1,2) | F, C | S | pruned | Neither matches the start letter |
| 9 | 0 | (1,3) | S | S | chose | Match, mark (1,3) as `#` |
| 10 | 1 | (2,3) | E | E | chose | Match and not the last letter, mark (2,3) as `#` |
| 11 | 2 | (3,3) | off grid | E | pruned | Below the last row |
| 12 | 2 | (1,3) | `#` | E | pruned | Already visited on this route |
| 13 | 2 | (2,4) | off grid | E | pruned | Past the last column |
| 14 | 2 | (2,2) | E | E | matched last | Third letter matched, so the search returns true |
| 15 | - | (2,3), (1,3) | restored | - | unwound | Both marks put back, grid identical to the input |

Answer: **true**. Step 14 completes the route S at (1,3), E at (2,3), E at (2,2), and
step 15 shows the grid left unchanged.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 212 — Word Search II**: searching each word separately costs O(W · rows · cols · 3^L).
  Instead build a trie of all words and walk the grid once, carrying a trie node with the
  cell. A letter with no child prunes every word sharing that prefix. Store the word on
  terminal nodes, clear the marker after reporting it, and prune empty trie leaves on the
  way back up. Same `#` marking and restore. New cases: duplicate words, and a word that
  is a prefix of another.
- **LC 679 — 24 Game**: the search is over pairs, not cells. Pick any two of the current
  numbers, apply plus, minus, times, or divide, and recurse on the smaller multiset. Use
  `double` with a tolerance such as `1e-6`, guard division by a near-zero value, and try
  both orders for minus and divide. The state count is small, so no pruning is needed.
- **LC 1723 — Find Minimum Time to Finish All Jobs**: assign jobs to k workers and
  minimise the largest load. Three prunes carry it. Sort jobs descending so the big
  decisions come first. Skip a worker whose load would pass the best answer so far. Skip a
  worker whose load equals an earlier worker's load, because that assignment is a mirror.
  Stop after the first empty worker for the same reason.

---

## 60-second recap

**The skeleton, all five problems:** choose, go deeper, undo. Only the skip rule changes.

**Combinations and subsets — LC 90, 40, 39, 77, 78**
- Sort first. Skip when `index > startIndex && values[index] == values[index - 1]`.
- Recurse with `index + 1` to use each value once, or `index` to reuse it (LC 39).
- Sorted values plus a target: `break` when the value passes the remainder, not `continue`.
- LC 90 records on entry. LC 40 records only when the remainder is zero.

**Permutations — LC 47, 46**
- No level index. Use a used-flag array over all positions.
- Skip when the equal previous value is still unused, which fixes the order of equal values.
- Undo clears both the value and the flag.

**Boards and grids — LC 51, 37, 79, 212**
- LC 51: one guard per row. Keys are column, `row + col`, and `row - col + size`.
- LC 37: one decision per cell, return a bool, seed the tables from pre-filled cells.
- LC 79: mark with `#`, restore on every exit, check success before recursing.
- LC 212: same walk plus a trie node, so a dead prefix prunes many words at once.

**Self-checks**
- LC 90 on `[2,2,2]` gives n+1 subsets.
- LC 47 on all-equal values gives exactly one order.
- LC 51 with n = 4 gives 2 layouts, and n = 2 or 3 gives none.
