# Day 20 (Mon Aug 31) — Backtracking — 5 problems

Concepts: `concepts/backtracking/`

**Today's single idea:** every backtracking problem is the same three lines —
*choose → recurse → un-choose*. What differs is **the prune**. Two of the five
problems (90, 40) use the exact same dedup idiom; one (47) uses a different one
*for a reason you must be able to explain*. If you can say why they differ, you own
this family.

## The ONE dedup idiom (memorize verbatim)

```cpp
sort(a.begin(), a.end());
for (int i = start; i < (int)a.size(); ++i) {
    if (i > start && a[i] == a[i-1]) continue;   // <-- THE idiom
    // choose a[i], recurse with start = i or i+1, un-choose
}
```

**What it means:** at *this depth*, among a run of equal values, only the **first**
one may be picked. Every equal sibling after it would generate a subtree identical
to the first one's. `i > start` (not `i > 0`) is the whole trick: the guard only
suppresses *siblings at the same depth*, never a value being reused at a deeper
level.

**When it applies:** you are choosing a **combination / subset** — order does not
matter, and each recursion advances `start`, so each index is visited at most once
per path.

**When it does NOT apply → LC 47.** In a *permutation* you revisit every index at
every depth, so there is no `start` to compare against. There, the rule becomes:

```cpp
if (i > 0 && a[i] == a[i-1] && !used[i-1]) continue;   // skip-equal-when-previous-unused
```

**Why `!used[i-1]`:** among duplicates, force them to be consumed **left-to-right**.
If `a[i-1]` has *not* been used yet, then picking `a[i]` now would produce the same
multiset arrangement that the branch starting with `a[i-1]` will produce — a
duplicate. If `a[i-1]` *has* been used, we are legitimately deeper inside that
branch and `a[i]` is the next copy in order. Flipping the condition to `used[i-1]`
still deduplicates but is much slower (it prunes late instead of early) — say the
correct one.

**One-sentence contrast to deliver in an interview:**
> "Subsets/combinations dedup *across siblings at one depth* with `i > start`;
> permutations dedup by *forcing duplicate values to be used in index order* with
> `!used[i-1]`."

---

## LC 90 — Subsets II

**Recognize (target <2 min):**
"Return all possible subsets, must not contain duplicate subsets" + input has
duplicates → **subset enumeration + sorted skip-dup-at-depth**. The word "subsets"
means *every node of the recursion tree is an answer* (no base case that filters);
the word "duplicate" means sort first.

**Plan (say aloud before coding):**
- Sort so equal values are adjacent — this is a precondition, not an optimization.
- DFS(start): push a copy of `cur` into the result **immediately on entry** (every
  prefix is a valid subset), then loop `i` from `start`.
- Skip with the idiom `i > start && a[i] == a[i-1]`.
- Recurse with `i + 1` (each element used at most once).
- Complexity: **O(n · 2^n)** time (2^n subsets, O(n) to copy each), **O(n)** extra
  space for the recursion stack + `cur`, excluding output.

**Edge cases to state:**
- Empty input → answer is `[[]]`, not `[]`. The "push on entry" structure gives this
  for free.
- All elements identical (`[2,2,2]`) → answer size is n+1, not 2^n. Good self-check.
- Single element.
- Negative numbers / zero — irrelevant here (no sum pruning), but say so out loud so
  the interviewer knows you checked.
- Sorting mutates the caller's vector — mention it; if that is unacceptable, copy.

**C++ reference:**

```cpp
class Solution {
public:
    vector<vector<int>> subsetsWithDup(vector<int>& nums) {
        sort(nums.begin(), nums.end());     // duplicates must be adjacent
        vector<vector<int>> res;
        vector<int> cur;
        dfs(nums, 0, cur, res);
        return res;
    }

private:
    void dfs(const vector<int>& a, int start,
             vector<int>& cur, vector<vector<int>>& res) {
        res.push_back(cur);                 // EVERY node is a valid subset
        for (int i = start; i < (int)a.size(); ++i) {
            // THE idiom: at this depth, only the first of a run of equals may start
            if (i > start && a[i] == a[i - 1]) continue;
            cur.push_back(a[i]);            // choose
            dfs(a, i + 1, cur, res);        // recurse (i+1 → no reuse)
            cur.pop_back();                 // un-choose
        }
    }
};
```

**Dry run:** `nums = [1,2,2]` (already sorted).

| call | cur pushed | loop i | action |
|---|---|---|---|
| dfs(0) | `[]` | i=0 (1) | choose 1 |
| dfs(1) | `[1]` | i=1 (2) | choose 2 |
| dfs(2) | `[1,2]` | i=2 (2) | choose 2 |
| dfs(3) | `[1,2,2]` | — | return |
| back in dfs(1) | | i=2 (2) | `i>start(1) && a[2]==a[1]` → **skip** |
| back in dfs(0) | | i=1 (2) | `i>start(0)`, `a[1]==a[0]`? 2≠1 → allowed, choose 2 |
| dfs(2) | `[2]` | i=2 (2) | choose 2 |
| dfs(3) | `[2,2]` | — | return |
| back in dfs(0) | | i=2 (2) | `i>start(0) && a[2]==a[1]` → **skip** |

Result: `[], [1], [1,2], [1,2,2], [2], [2,2]` — 6 subsets, no duplicates. ✔
Note how the *same* `i=2` value was **allowed** at depth 1 (as the second 2 inside
`[1,2,...]`) and **skipped** at depth 0. That is exactly what `i > start` buys.

**Unlocks:**
- **78 Subsets** — same code, delete the sort and the skip line. Nothing else changes.
- **77 Combinations (n, k)** — same loop over `start..n`, base case `cur.size()==k`
  instead of push-on-entry; prune with `i <= n - (k - cur.size()) + 1` so you stop
  starting branches that can no longer reach length k.

---

## LC 47 — Permutations II

**Recognize (target <2 min):**
"All *unique* permutations" → **order matters**, so every index is a candidate at
every depth → you need a `used[]` array, **not** a `start` index. Duplicates present
→ the `!used[i-1]` ordering rule.

**Plan (say aloud before coding):**
- Sort (again: duplicates must be adjacent for any dedup rule to work).
- `used[n]` bool array. Base case: `cur.size() == n` → record.
- Loop `i` over **all** indices `0..n-1`; skip if `used[i]`.
- Dedup: `if (i > 0 && a[i] == a[i-1] && !used[i-1]) continue;`
- Complexity: **O(n · n!)** worst case time (fewer with duplicates), **O(n)** extra
  space.

**Edge cases to state:**
- All identical → exactly 1 permutation. Best test that your prune is right.
- n = 1.
- The `i > 0` here is genuinely `0`, not `start` — there is no `start` in a
  permutation. Confusing the two is the classic bug; say the distinction out loud.
- Forgetting to reset `used[i] = false` on the way out → silently missing results.

**C++ reference:**

```cpp
class Solution {
public:
    vector<vector<int>> permuteUnique(vector<int>& nums) {
        sort(nums.begin(), nums.end());
        used_.assign(nums.size(), false);
        vector<int> cur;
        cur.reserve(nums.size());
        dfs(nums, cur);
        return res_;
    }

private:
    vector<vector<int>> res_;
    vector<bool> used_;

    void dfs(const vector<int>& a, vector<int>& cur) {
        if (cur.size() == a.size()) { res_.push_back(cur); return; }

        for (int i = 0; i < (int)a.size(); ++i) {
            if (used_[i]) continue;
            // duplicates must be consumed left-to-right: if the previous equal copy
            // is still unused, this branch is a mirror of that one → prune.
            if (i > 0 && a[i] == a[i - 1] && !used_[i - 1]) continue;

            used_[i] = true;  cur.push_back(a[i]);   // choose
            dfs(a, cur);                             // recurse
            cur.pop_back();   used_[i] = false;      // un-choose (BOTH lines!)
        }
    }
};
```

**Dry run:** `nums = [1,1,2]`.

Depth 0: `i=0` (1) allowed → `used=[T,F,F]`, cur=`[1]`.
&nbsp;&nbsp;Depth 1: `i=1` (1): `a[1]==a[0]` but `used[0]==true` → **allowed** →
cur=`[1,1]`. Depth 2: `i=2` → `[1,1,2]` ✔
&nbsp;&nbsp;Depth 1: `i=2` (2) → cur=`[1,2]`; depth 2 picks `i=1` → `[1,2,1]` ✔
Depth 0: `i=1` (1): `a[1]==a[0]` and `used[0]==false` → **skipped** (this is the
prune that kills the duplicate of the whole `[1,...]` subtree).
Depth 0: `i=2` (2) → cur=`[2]` → `[2,1,1]` ✔ (the inner second 1 is allowed because
by then `used[0]` is true).

Result: `[1,1,2], [1,2,1], [2,1,1]` — 3, not 6. ✔

**Unlocks:**
- **46 Permutations** (no duplicates) — delete the sort and the dedup line. Or, if
  you are allowed to mutate the input, use the swap-in-place variant: `swap(a[start],
  a[i]); dfs(start+1); swap back` — O(1) extra space, but note it does **not**
  generalize to duplicates (swapping destroys the sorted adjacency the dedup rule
  depends on). Say that trade-off out loud; it is a frequent follow-up.
- **60 Permutation Sequence (kth permutation)** — *do not backtrack*. Brief:

  **Factorial number system.** With `n` distinct digits, the permutations in
  lexicographic order split into `n` blocks of `(n-1)!` each. So the first digit is
  the `(k-1) / (n-1)!`-th remaining digit; then `k = (k-1) % (n-1)!` and recurse on
  `n-1`. Convert to 0-based **once** at the top (`--k`) and never again — mixing 1-
  and 0-based is the only bug in this problem.

  ```cpp
  string getPermutation(int n, int k) {
      vector<int> fact(n + 1, 1);
      for (int i = 1; i <= n; ++i) fact[i] = fact[i - 1] * i;   // n ≤ 9 → fits int
      vector<char> digits;
      for (int d = 1; d <= n; ++d) digits.push_back('0' + d);
      --k;                                   // 0-based rank, ONCE
      string res;
      for (int slot = n; slot >= 1; --slot) {
          int block = fact[slot - 1];         // permutations per first-digit block
          int idx   = k / block;
          k        %= block;
          res += digits[idx];
          digits.erase(digits.begin() + idx); // chosen digit is consumed
      }
      return res;
  }
  ```
  O(n²) from the erases (n ≤ 9, so fine). Complexity contrast to state: backtracking
  to the kth permutation is O(k·n); this is O(n²) regardless of k.

---

### 45-min SIM

## LC 40 — Combination Sum II

> **Run this as a full interview.** Clarify → examples → approach + complexity
> **before** typing → code → dry run the given example → edge sweep. Talk the whole
> time. Timer on.

**Clarifying questions to actually ask:** Can candidates be negative or zero? (If
yes, the sorted `break` prune is invalid and the recursion may not terminate — this
is the question that shows seniority.) Each number usable **once**? Must output be
in any particular order? Are duplicate *combinations* allowed? Bounds on n and
target?

**Recognize (target <2 min):**
"Each number used **once**", "no duplicate combinations", candidates contain
duplicates → **exactly LC 90's skeleton** with a sum base case and a sorted prune.
Same dedup idiom, same `i + 1`. Recognizing it as "90 with a target" is the win.

**Plan (say aloud before coding):**
- Sort ascending. Two jobs: (a) make duplicates adjacent for dedup, (b) enable the
  `break` prune.
- DFS(start, remain): if `remain == 0` record and return.
- Loop from `start`: skip dup with `i > start && a[i] == a[i-1]`; then
  `if (a[i] > remain) break;` — because the array is sorted, if this candidate
  already overshoots, so does every candidate after it. `break`, not `continue`.
- Recurse with `i + 1` and `remain - a[i]`.
- Complexity: **O(2^n · n)** worst case time, **O(n)** extra space. Note the prune
  makes it dramatically faster in practice but does not change the bound.

**Edge cases to state:**
- No combination sums to target → return `[]` (not `[[]]`). Guaranteed because the
  base case is `remain == 0`, not "push on entry".
- `target` smaller than every candidate → empty.
- All candidates identical, e.g. `[2,2,2,2], target=4` → exactly one combination
  `[2,2]`. Excellent dedup test.
- A candidate equal to target → single-element combination.
- **Zeros or negatives would break the `break`** — state the assumption explicitly
  (LC guarantees candidates ≥ 1).
- Overflow: sums bounded by target, so `int` is safe here — say it, then move on.

**C++ reference:**

```cpp
class Solution {
public:
    vector<vector<int>> combinationSum2(vector<int>& candidates, int target) {
        sort(candidates.begin(), candidates.end());   // dedup + enables the break
        vector<int> cur;
        dfs(candidates, 0, target, cur);
        return res_;
    }

private:
    vector<vector<int>> res_;

    void dfs(const vector<int>& a, int start, int remain, vector<int>& cur) {
        if (remain == 0) { res_.push_back(cur); return; }

        for (int i = start; i < (int)a.size(); ++i) {
            // same idiom as LC 90: only the first of a run of equals starts a branch
            if (i > start && a[i] == a[i - 1]) continue;
            // sorted ⇒ if a[i] overshoots, so does everything to its right
            if (a[i] > remain) break;

            cur.push_back(a[i]);                       // choose
            dfs(a, i + 1, remain - a[i], cur);         // each index used once
            cur.pop_back();                            // un-choose
        }
    }
};
```

**Dry run:** `candidates = [10,1,2,7,6,1,5]`, `target = 8` → sorted
`[1,1,2,5,6,7,10]`.

- `i=0` (1) → remain 7.
  - `i=1` (1): `i>start(1)`? `1>1` false → **allowed** → remain 6.
    - `i=2` (2) → remain 4; `i=3` (5) > 4 → break. dead end.
    - `i=3` (5) → remain 1; `i=4` (6) > 1 → break. dead end.
    - `i=4` (6) → remain 0 → record **[1,1,6]** ✔
    - `i=5` (7) > 6 → break.
  - `i=2` (2) → remain 5 → `i=3` (5) → remain 0 → **[1,2,5]** ✔
  - `i=3` (5) → remain 2 → 6 > 2 → break.
  - `i=4` (6) → remain 1 → break.
  - `i=5` (7) → remain 0 → **[1,7]** ✔
  - `i=6` (10) > 7 → break.
- `i=1` (1) at depth 0: `i>start(0) && a[1]==a[0]` → **skipped** (this is what stops
  a second copy of `[1,7]`, `[1,2,5]`, `[1,1,6]`).
- `i=2` (2) → remain 6 → `i=4` (6) → **[2,6]** ✔ ; `i=3` (5) → remain 1 → break.
- `i=3` (5) → remain 3 → 6 > 3 → break. `i=4` (6) → remain 2 → break. etc.

Result: `[1,1,6], [1,2,5], [1,7], [2,6]` ✔

**Post-mortem to do while the timer is still running (2 min):** did you say
complexity before coding? did you name the `break`-vs-`continue` choice? did you
test all-identical? Log recognition time in `PROGRESS.md`.

**Unlocks:**
- **39 Combination Sum** (unlimited reuse, distinct candidates) — recurse with `i`
  instead of `i + 1`; drop the dedup line (candidates are distinct). *That one
  character is the entire difference.* Termination relies on candidates ≥ 1.
- **17 Letter Combinations of a Phone Number** — the same tree with a fixed depth =
  `digits.size()`; "start" becomes the digit index and the inner loop is over that
  digit's letters. No dedup needed. Edge case: empty input → `[]`, not `[""]`.
- **22 Generate Parentheses** — backtracking where the prune *is* the problem: track
  `open` and `close` counts, add `(` while `open < n`, add `)` only while
  `close < open`. That invariant replaces the dedup rule; every leaf is valid, so
  there is no filtering at the base case.

---

## LC 51 — N-Queens

**Recognize (target <2 min):**
"Place n queens so none attack each other, return all boards" → **row-by-row
backtracking with three occupancy sets**. The recognition cue: exactly one queen per
row is forced, so the decision at depth `row` is only *which column*. That collapses
an n²-choice problem into an n-choice-per-row problem.

**The diagonal keys (memorize):**
- `↘` anti-slope diagonal: **`row + col`** is constant. Range `0 .. 2n-2`.
- `↙` diagonal: **`row - col`** is constant. Range `-(n-1) .. n-1` → shift by `n` to
  make it a non-negative index: **`row - col + n`**.

Being able to write those two expressions instantly is 80% of this problem.

**Plan (say aloud before coding):**
- `board` = `n` strings of `n` dots. Recurse on `row`.
- Base case `row == n` → push a copy of `board`.
- For each `col`: reject if `cols`, `diag1 (row+col)`, or `diag2 (row-col+n)` is
  occupied. Otherwise mark all three + set `'Q'`, recurse `row+1`, then **unmark all
  four things**.
- Complexity: **O(n!)** branches (roughly; heavily pruned), **O(n²)** per solution to
  copy the board, **O(n)** extra space for the sets and stack.
- Mention the bitmask variant (`cols`, `d1`, `d2` as ints, pick lowest free bit with
  `~(cols|d1|d2) & ((1<<n)-1)`) as the optimization you would reach for on LC 52
  (count only) — but code the readable set version first.

**Edge cases to state:**
- `n = 1` → one solution `[["Q"]]`.
- `n = 2`, `n = 3` → **zero** solutions; make sure you return `[]` and don't crash.
- Off-by-one on the `row - col + n` shift → negative index / wrong collisions. State
  that you shift deliberately.
- Un-marking: four things go back (`cols`, `diag1`, `diag2`, the `'Q'` character).
  Forgetting the board character is the usual bug.

**C++ reference:**

```cpp
class Solution {
public:
    vector<vector<string>> solveNQueens(int n) {
        n_ = n;
        board_.assign(n, string(n, '.'));
        place(0);
        return res_;
    }

private:
    int n_ = 0;
    vector<string> board_;
    vector<vector<string>> res_;
    unordered_set<int> cols_;    // occupied columns
    unordered_set<int> diag1_;   // key = row + col      (↘ direction)
    unordered_set<int> diag2_;   // key = row - col + n   (↙, shifted non-negative)

    void place(int row) {
        if (row == n_) { res_.push_back(board_); return; }   // one queen per row done

        for (int col = 0; col < n_; ++col) {
            const int d1 = row + col;
            const int d2 = row - col + n_;
            if (cols_.count(col) || diag1_.count(d1) || diag2_.count(d2)) continue;

            cols_.insert(col); diag1_.insert(d1); diag2_.insert(d2);   // choose
            board_[row][col] = 'Q';

            place(row + 1);                                            // recurse

            board_[row][col] = '.';                                    // un-choose (all 4)
            cols_.erase(col); diag1_.erase(d1); diag2_.erase(d2);
        }
    }
};
```

**Dry run:** `n = 4`.

Row 0, col 0 → marks `cols{0}`, `d1{0}`, `d2{4}`.
Row 1: col 0 blocked (cols); col 1 blocked (`d1 = 2`? no — `d1=1+1=2` free, but
`d2 = 1-1+4 = 4` **occupied** → blocked, correct: (0,0) and (1,1) share a ↙
diagonal); col 2 free → marks `cols{0,2}`, `d1{0,3}`, `d2{4,3}`.
Row 2: col 0 blocked, col 1 → `d1 = 3` occupied → blocked; col 2 blocked (cols);
col 3 → `d2 = 2-3+4 = 3` occupied → blocked. **Dead end → backtrack.**
Row 1 continues to col 3 → row 2 finds col 1 → row 3 has no free column → dead end
→ backtrack all the way; row 0 col 1 eventually yields `.Q.. / ...Q / Q... / ..Q.`.
Total: **2** solutions for n = 4. ✔ (Memorize this count as your sanity check.)

**Unlocks:**
- **37 Sudoku Solver** — same skeleton, but the recursion unit is a **cell**, not a
  row: find the next `'.'` (scan row-major, or precompute the list of blanks), try
  digits `'1'..'9'`, validate against three occupancy structures keyed
  `row[r][d]`, `col[c][d]`, `box[(r/3)*3 + c/3][d]`, recurse, un-mark. Return `bool`
  from the recursion (unlike N-Queens, which enumerates all solutions, Sudoku wants
  the *first* one — so propagate `true` upward and stop). Skeleton:

  ```cpp
  bool solve(vector<vector<char>>& b, int pos,
             bool row[9][9], bool col[9][9], bool box[9][9]) {
      if (pos == 81) return true;
      int r = pos / 9, c = pos % 9;
      if (b[r][c] != '.') return solve(b, pos + 1, row, col, box);
      int bi = (r / 3) * 3 + c / 3;
      for (int d = 0; d < 9; ++d) {
          if (row[r][d] || col[c][d] || box[bi][d]) continue;
          row[r][d] = col[c][d] = box[bi][d] = true;
          b[r][c] = char('1' + d);
          if (solve(b, pos + 1, row, col, box)) return true;   // first solution wins
          b[r][c] = '.';
          row[r][d] = col[c][d] = box[bi][d] = false;
      }
      return false;
  }
  ```
  Edge case it adds: the **pre-filled cells must seed the three tables before you
  recurse**, and the board may be unsolvable → return `false` cleanly.

---

## LC 79 — Word Search

**Recognize (target <2 min):**
"Word constructed from sequentially adjacent cells, same cell may not be used more
than once" → **grid DFS with backtracking and in-place visited marking**. The "may
not be used twice" phrase is what makes it backtracking rather than plain flood fill:
the mark must be *undone*, because a cell blocked on one path must be available on
another.

**Plan (say aloud before coding):**
- Try every cell as the start.
- `dfs(i, j, k)`: bounds check → `board[i][j] != word[k]` → fail; `k+1 == word.size()`
  → success (check success **before** recursing, so a 1-char word works).
- Mark `board[i][j] = '#'` (a character guaranteed not to appear in `word`), recurse
  in 4 directions, **restore the original character on every exit path** — including
  the early `return true`.
- Complexity: **O(m · n · 3^L)** time where L = word length (3 because you never step
  back the way you came — the visited mark handles that), **O(L)** space for the
  recursion stack, **O(1)** extra space thanks to in-place marking.
- **Prune order matters** — say this out loud: compare the character *before*
  marking and recursing, and (optional, mention it) pre-check with a frequency count
  that the board even contains enough of each letter; also consider starting from the
  rarer end of the word (reverse it if `word.back()` is rarer than `word.front()`).
  These are the "how would you speed it up" answers.

**Edge cases to state:**
- Empty board / empty row → return false before touching `board[0]`.
- `word` longer than `m·n` → immediately false (cheap early exit).
- Single-character word that matches → true; make sure the success check precedes the
  recursion.
- Word not present at all → must return false, not hang.
- **In-place mutation:** if the interviewer says the board is `const`, switch to a
  `vector<vector<bool>>` visited (or a bitset) — O(mn) extra space. Offer both.
- Restoring the mark on the `return true` path: if you skip it you corrupt the board
  for a caller who reuses it (and it is an outright bug in LC 212).

**C++ reference:**

```cpp
class Solution {
public:
    bool exist(vector<vector<char>>& board, string word) {
        if (board.empty() || board[0].empty()) return false;
        const int m = board.size(), n = board[0].size();
        if ((int)word.size() > m * n) return false;          // cheap impossible check

        for (int i = 0; i < m; ++i)
            for (int j = 0; j < n; ++j)
                if (dfs(board, i, j, word, 0)) return true;
        return false;
    }

private:
    bool dfs(vector<vector<char>>& b, int i, int j, const string& w, int k) {
        if (i < 0 || i >= (int)b.size() || j < 0 || j >= (int)b[0].size()) return false;
        if (b[i][j] != w[k]) return false;                   // prune BEFORE marking
        if (k + 1 == (int)w.size()) return true;             // success before recursing

        const char saved = b[i][j];
        b[i][j] = '#';                                       // in-place visited mark
        static const int di[4] = {1, -1, 0, 0};
        static const int dj[4] = {0, 0, 1, -1};
        for (int d = 0; d < 4; ++d) {
            if (dfs(b, i + di[d], j + dj[d], w, k + 1)) {
                b[i][j] = saved;                             // restore on success too!
                return true;
            }
        }
        b[i][j] = saved;                                     // restore on failure
        return false;
    }
};
```

**Dry run:** `board = [[A,B,C,E],[S,F,C,S],[A,D,E,E]]`, `word = "SEE"`.

Scan finds `S` at (1,0) first. `k=0` matches → mark (1,0)='#'. Neighbours: (2,0)=`A`
≠ `E`; (0,0)=`A` ≠ `E`; (1,1)=`F` ≠ `E`; out-of-range left. All fail → restore
(1,0)=`S`, return false. **The restore is what lets (1,0) be reused later** (it
isn't here, but it would be for `word="SFCS"`).
Scan continues to `S` at (1,3). Mark '#'. Neighbour (2,3)=`E` matches `w[1]`, `k=1`,
not yet the last char → mark (2,3)='#'. Its neighbour (2,2)=`E` matches `w[2]` and
`k+1 == 3 == word.size()` → **return true**. Unwinding restores (2,3)=`E` and
(1,3)=`S`, leaving the board exactly as it was. ✔

**Unlocks:**
- **212 Word Search II (trie-pruned)** — brief. Searching each word independently is
  O(W · mn · 3^L). Instead build a **trie of all words** and DFS the grid *once*,
  carrying a trie node alongside `(i, j)`: at each step, if the current character has
  no child in the node, prune the whole branch — that is the entire win, because a
  dead prefix kills all words sharing it. Store `word` (or its index) on terminal
  nodes, and when you hit one, record it and **null the terminal marker** so it isn't
  reported twice. Killer optimization to mention: after collecting a word, **prune
  leaf trie nodes on the way back up** (delete children that are now empty and
  non-terminal) so the trie shrinks as the search proceeds. Same in-place `'#'`
  marking and restore. Edge case it adds: duplicate words in the input, and a word
  that is a prefix of another.
- **679 24 Game** — brief. Backtracking over *pairs* rather than over a grid: from a
  multiset of 4 numbers, pick any ordered pair, apply each of `+ - * /`, and recurse
  on the resulting 3 numbers until one remains. Two things carry the problem: use
  `double` with an epsilon compare (`fabs(x - 24) < 1e-6`), and **guard division by
  near-zero** (`fabs(b) < 1e-6`). Non-commutative ops need both orders (`a-b` and
  `b-a`, `a/b` and `b/a`). Search space is tiny (≤ 9216 states) so no pruning is
  needed — the point is enumerating *unordered pairs with ordered operations*
  cleanly.
- **1723 Find Minimum Time to Finish All Jobs** — brief. Assign jobs to `k` workers
  minimizing the max load: backtrack over jobs, trying each worker. Three prunes are
  what make it pass, and they generalize to every "assign items to k bins" problem:
  (1) **sort jobs descending** so big decisions happen at the top of the tree;
  (2) skip a worker whose load would exceed the best answer so far;
  (3) **if a worker's current load equals a previous worker's, skip it** — the
  assignment would be symmetric (this is a sibling of today's dedup idiom applied to
  *bins* instead of *values*), and stop after the first empty worker for the same
  reason. Alternative framing to mention: binary search on the answer + feasibility
  backtracking, or subset-mask DP `O(3^n)`.

---

## 60-second recap

> ```
> ┌──────────────────────────────────────────────────────────────────────────┐
> │ DAY 20 RECAP — Backtracking                                              │
> ├──────────────────────────────────────────────────────────────────────────┤
> │ Skeleton (all 5):    choose → recurse → un-choose. The PRUNE is the      │
> │                      problem; the skeleton is free.                      │
> │                                                                          │
> │ COMBINATIONS/SUBSETS (90, 40, 39, 77, 78):                               │
> │   sort();  for (i = start; ...)                                          │
> │       if (i > start && a[i] == a[i-1]) continue;   ← dedup at THIS depth  │
> │   recurse(i + 1)  → use once   |   recurse(i) → unlimited reuse (39)      │
> │   sorted ⇒ `if (a[i] > remain) break;`  (break, not continue)             │
> │                                                                          │
> │ PERMUTATIONS (47, 46): no `start`, use used[]; dedup rule is different:  │
> │       if (i > 0 && a[i] == a[i-1] && !used[i-1]) continue;                │
> │   = force duplicate values to be consumed left-to-right.                 │
> │   Un-choose resets BOTH cur.pop_back() and used[i] = false.              │
> │                                                                          │
> │ BOARD/GRID (51, 37, 79, 212):                                            │
> │   51: one queen per ROW; keys cols, row+col, row-col+n. n=2,3 → 0 sols.  │
> │   37: one decision per CELL; return bool (first solution wins); seed the │
> │       row/col/box tables from pre-filled cells.                          │
> │   79: mark board[i][j] = '#', restore on EVERY exit incl. return true.   │
> │       Check success BEFORE recursing (1-char words). O(mn·3^L).          │
> │   212: same DFS + trie node; dead prefix prunes all words at once.       │
> │                                                                          │
> │ Self-checks: 90 on [2,2,2] → n+1 subsets. 47 on all-equal → 1 perm.      │
> │              51 with n=4 → 2 solutions.                                  │
> │ Interview line: "subsets dedup across siblings; permutations dedup by    │
> │                  forcing duplicate values into index order."             │
> └──────────────────────────────────────────────────────────────────────────┘
> ```
