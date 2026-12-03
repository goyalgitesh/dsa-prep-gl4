# Day 18 (Sat Aug 29) — Grid + String DP — 9 problems (weekend)

Concepts: `concepts/dp-master-framework/` (`02-grid-toolkit.md`, `04-string-dp-toolkit.md`)
**Warm-up (10 min):** re-derive Day 17's coin-change loop-order rule from memory — why `for coin: for target` counts *combinations* and the swap counts *permutations*.

**Today's one idea:** every problem here is a table `dp[i][j]` where `i` and `j` are *prefix lengths* (strings) or *coordinates* (grids). The whole job is answering two questions out loud before you type:
1. **What does `dp[i][j]` mean in English?** (a count, a min cost, a boolean, a *requirement*)
2. **Which direction does the table fill?** Forward for 8 of these 9 — and **backward** for 174, which is why 174 is the one people fail.

Order: 62 → 64 → 174 → 221 → **72 (SIM)** → 1143 → 5 → 10 → 97.

---

## LC 62 — Unique Paths

**Recognize (target <2 min):**
"Count the number of ways to reach (m−1, n−1) moving only right/down." *Count* + *monotone moves* = additive grid DP. The moment the word is **count** (not min, not max), the recurrence is a sum of the cells you can arrive from. No obstacles, no weights → there is also a closed form, which is the follow-up they want.

**Plan (say aloud before coding):**
- `dp[i][j]` = number of paths from (0,0) to (i,j). You can only arrive from above or from the left → `dp[i][j] = dp[i-1][j] + dp[i][j-1]`.
- Base: entire first row and first column = 1 (exactly one straight-line path).
- Row-by-row, so a **1-D rolling array** suffices: `dp[j] += dp[j-1]` where the left-hand `dp[j]` is the previous row (up) and `dp[j-1]` is the current row (left). Initialize all 1s to bake in row 0.
- Closed form: every path is a fixed multiset of (m−1) downs and (n−1) rights → `C(m+n−2, m−1)`. Compute incrementally in 64-bit so nothing overflows.
- **Complexity:** DP `O(mn)` time / `O(n)` space. Math `O(min(m,n))` time / `O(1)` space.

**Edge cases to state:**
- `m == 1` or `n == 1` → exactly 1 path (the loops naturally return the initialized 1).
- Max constraint `m, n ≤ 100` → answer fits in `int` (guaranteed ≤ 2·10⁹? no — LeetCode guarantees ≤ 2·10⁹, so `int` is fine, but the *intermediate* factorial in a naive `C(n,k)` overflows — that's the trap the incremental form dodges).
- The math version must divide *inside* the loop, not after, or you overflow.

**C++ reference:**
```cpp
class Solution {
public:
    // ---- DP version: say this one first, it generalizes to LC 63 ----
    int uniquePaths(int m, int n) {
        // dp[j] = #paths to the current row's column j.
        // Init to 1 = row 0 (only one way to walk straight right).
        vector<int> dp(n, 1);
        for (int i = 1; i < m; ++i)
            for (int j = 1; j < n; ++j)
                dp[j] += dp[j - 1];   // (from above) + (from the left)
        return dp[n - 1];
    }

    // ---- Closed form: C(m+n-2, m-1), no overflow ----
    int uniquePathsMath(int m, int n) {
        int N = m + n - 2;            // total moves
        int K = min(m, n) - 1;        // pick the smaller side => fewer iterations
        long long res = 1;
        // After step i, res == C(N-K+i, i) exactly, so the division is always exact.
        for (int i = 1; i <= K; ++i)
            res = res * (N - K + i) / i;
        return static_cast<int>(res);
    }
};
```

**Dry run:** `m = n = 3`. `dp = [1,1,1]`. Row 1: `dp[1] = 1+1 = 2`, `dp[2] = 1+2 = 3` → `[1,2,3]`. Row 2: `dp[1] = 2+1 = 3`, `dp[2] = 3+3 = 6` → **6**. Math check: `C(4,2) = 6`. ✔

**Unlocks:**
- **63 Unique Paths II** — identical loop, but `if (grid[i][j] == 1) dp[j] = 0;` *before* the add, and seed row 0 with a break at the first obstacle (`dp[0] = grid[0][0] ? 0 : 1`). The closed form dies here — that's the whole point of the delta.

---

## LC 64 — Minimum Path Sum

**Recognize (target <2 min):**
Same right/down grid skeleton as 62, but the verb is **minimize a sum**. Swap `+` for `min` and add the cell's own cost. Non-negative weights + monotone movement = pure DP; no Dijkstra needed (Dijkstra only becomes necessary when you can move in 4 directions, i.e. 1631/1102-style).

**Plan (say aloud before coding):**
- `dp[i][j]` = minimum sum of any path from (0,0) to (i,j). Arrive from up or left → `dp[i][j] = min(dp[i-1][j], dp[i][j-1]) + grid[i][j]`.
- First row/column: only one predecessor each, so they are running prefix sums.
- 1-D rolling: keep `dp` as the previous row; `dp[j-1]` is already the current row (left) once you overwrite left-to-right. Seed `dp[0] = 0` and add `grid[i][0]` at the top of each row so column 0 accumulates.
- **Complexity:** `O(mn)` time, `O(n)` space (in-place on `grid` is `O(1)` extra, but mutating the input is worth a sentence of consent from the interviewer).

**Edge cases to state:**
- Single row / single column → answer is the plain sum.
- 1×1 grid → `grid[0][0]`.
- All zeros → 0. Values are non-negative on this problem; if they *could* be negative the min-path is still fine (monotone moves keep the DAG acyclic — that's LC 931's territory).
- Take the `min` **before** adding so the `INT_MAX` sentinel never participates in an addition.

**C++ reference:**
```cpp
class Solution {
public:
    int minPathSum(vector<vector<int>>& grid) {
        int m = grid.size(), n = grid[0].size();
        // dp[j] = best cost to reach column j of the row being processed.
        vector<int> dp(n, INT_MAX);
        dp[0] = 0;                      // so row 0, col 0 becomes grid[0][0]
        for (int i = 0; i < m; ++i) {
            dp[0] += grid[i][0];        // column 0 has no left neighbour
            for (int j = 1; j < n; ++j)
                // dp[j] is still the row above; dp[j-1] is already this row.
                dp[j] = min(dp[j], dp[j - 1]) + grid[i][j];
        }
        return dp[n - 1];
    }
};
```

**Dry run:** `[[1,3,1],[1,5,1],[4,2,1]]`.
`dp = [0,∞,∞]` → row 0: `[1,4,5]` → row 1: `dp[0]=2`, `dp[1]=min(4,2)+5=7`, `dp[2]=min(5,7)+1=6` → `[2,7,6]` → row 2: `dp[0]=6`, `dp[1]=min(7,6)+2=8`, `dp[2]=min(6,8)+1=7` → **7** (path 1→3→1→1→1). ✔

**Unlocks:**
- **120 Triangle** — same min-DP on a jagged grid; fill **bottom-up** (`dp[j] = min(dp[j], dp[j+1]) + row[j]`) to avoid the awkward edge cases the top-down version creates at the two slanted borders.
- **931 Minimum Falling Path Sum** — three predecessors instead of two (`j-1, j, j+1`) and values may be negative; guard the column bounds.
- **1594 Max Non-Negative Product** — same grid skeleton but you must carry **two** values per cell (running max *and* min product), because a negative flips which one is best. The tell: multiplication instead of addition.

---

## LC 174 — Dungeon Game

**Recognize (target <2 min):**
Right/down grid again — but the objective is "**minimum initial health** such that HP never drops to 0 anywhere along the path." The quantity you must optimize is measured at the **start**, while the constraint applies at **every prefix**. That combination is the signature of **reverse DP**: define the state as *"how much do I need on arrival"* and fill from the destination backwards.

**Why forward DP fails — say this out loud, it's the whole interview:**
A forward state `dp[i][j] = max HP achievable at (i,j)` is **not a sufficient state**. Two paths reaching the same cell can be incomparable: path A arrives with 50 HP but only because it dipped to −3 on the way (illegal for a small starting HP), path B arrives with 20 HP having never dipped. You'd have to track the pair *(current HP, minimum prefix HP)* and neither component dominates the other — no single scalar to maximize, so the optimal-substructure property breaks. Reversing the direction collapses the two objectives into **one scalar**: `need[i][j]` = the minimum HP you must have *upon entering* (i,j) to survive from there to the end. That number depends only on the suffix of the path, and the recurrence is a clean min over the two successors.

**Plan (say aloud before coding):**
- `dp[i][j]` = minimum HP required **on entering** (i,j) to reach the princess alive.
- From (i,j) you next enter (i+1,j) or (i,j+1), so you need `min(dp[i+1][j], dp[i][j+1])` *after* absorbing this room: `dp[i][j] = min(successors) - dungeon[i][j]`.
- Clamp with `max(1, ...)`: HP must stay **≥ 1**, so a big healing room can never reduce the requirement below 1 (you cannot "bank" health you never had).
- Base: pad row `m` and column `n` with `INF`, but set `dp[m][n-1] = dp[m-1][n] = 1` so the bottom-right cell computes `max(1, 1 - dungeon[m-1][n-1])`.
- Answer is `dp[0][0]`. **Complexity:** `O(mn)` time, `O(mn)` (or `O(n)`) space.

**Edge cases to state:**
- Bottom-right is a big **positive** room → still need ≥ 1 HP → answer must be clamped (this is the test that catches a missing `max(1, ·)`).
- Entire grid positive → answer exactly 1.
- 1×1 grid → `max(1, 1 - dungeon[0][0])`.
- Sentinel choice: use `INT_MAX/2`, not `INT_MAX` — you *subtract* a possibly-negative room value from it. (The reachable cells always have at least one finite successor, but a half-max sentinel makes that safe by construction rather than by argument.)

**C++ reference:**
```cpp
class Solution {
public:
    int calculateMinimumHP(vector<vector<int>>& dungeon) {
        int m = dungeon.size(), n = dungeon[0].size();
        const int INF = INT_MAX / 2;         // safe to subtract a negative room from
        // dp[i][j] = min HP needed ON ENTERING (i,j) to survive to (m-1,n-1).
        vector<vector<int>> dp(m + 1, vector<int>(n + 1, INF));
        dp[m][n - 1] = dp[m - 1][n] = 1;     // "just past the princess" needs 1 HP
        for (int i = m - 1; i >= 0; --i)     // BACKWARDS: bottom-right -> top-left
            for (int j = n - 1; j >= 0; --j) {
                int need = min(dp[i + 1][j], dp[i][j + 1]) - dungeon[i][j];
                dp[i][j] = max(1, need);     // HP must never fall below 1
            }
        return dp[0][0];
    }
};
```

**Dry run:** `[[-2,-3,3],[-5,-10,1],[10,30,-5]]`.
Row 2 (backwards): `dp[2][2] = max(1, 1-(-5)) = 6`; `dp[2][1] = max(1, 6-30) = 1`; `dp[2][0] = max(1, 1-10) = 1`.
Row 1: `dp[1][2] = max(1, 6-1) = 5`; `dp[1][1] = max(1, min(1,5)+10) = 11`; `dp[1][0] = max(1, min(1,11)+5) = 6`.
Row 0: `dp[0][2] = max(1, 5-3) = 2`; `dp[0][1] = max(1, min(11,2)+3) = 5`; `dp[0][0] = max(1, min(6,5)+2) = **7**`. ✔ (Path right→right→down→down with 7 HP.)

**Unlocks:**
- The *reverse-DP reflex* itself: whenever the thing you optimize lives at the **start** but the constraint binds on **every prefix**, flip the recurrence. Same move powers "minimum initial energy/fuel" variants and 1init-style problems.

---

## LC 221 — Maximal Square

**Recognize (target <2 min):**
"Largest **square** of 1s." Square (not rectangle) ⇒ a single side length per cell is a sufficient state ⇒ `dp[i][j]` = side of the largest all-1s square whose **bottom-right corner** is (i,j). Anchoring at bottom-right is the trick that makes the recurrence local. (If the word were **rectangle**, this is the wrong tool — that's LC 85, histogram-per-row.)

**Plan (say aloud before coding):**
- `dp[i][j] = min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]) + 1` when `matrix[i][j] == '1'`, else 0.
- **Why min-of-three:** a square of side `s` at (i,j) requires squares of side ≥ `s−1` ending at the cell above, the cell left, *and* the cell diagonal. The diagonal term is not redundant — without it you'd accept an L-shaped region with a hole.
- Track the running max side; answer is `side²`.
- 1-D rolling with a saved `prevDiag`: pad by one so `j-1`/`i-1` need no bounds checks.
- **Complexity:** `O(mn)` time, `O(n)` space.

**Edge cases to state:**
- All '0' → 0 (return the *area*, not the side — the classic off-by-square).
- Single row or single column → answer is 1 if any '1' exists.
- The matrix is `char`, so compare against `'1'`, not `1`.
- Empty matrix guard if the signature allows it.

**C++ reference:**
```cpp
class Solution {
public:
    int maximalSquare(vector<vector<char>>& matrix) {
        if (matrix.empty() || matrix[0].empty()) return 0;
        int m = matrix.size(), n = matrix[0].size(), best = 0;
        // dp is 1-indexed (size n+1) so column 0 acts as a zero border.
        vector<int> dp(n + 1, 0);
        for (int i = 1; i <= m; ++i) {
            int prevDiag = 0;                 // dp[i-1][j-1] of the previous row
            for (int j = 1; j <= n; ++j) {
                int up = dp[j];               // still the previous row: dp[i-1][j]
                if (matrix[i - 1][j - 1] == '1') {
                    // left = dp[j-1] (already this row), diag = prevDiag
                    dp[j] = min({up, dp[j - 1], prevDiag}) + 1;
                    best = max(best, dp[j]);
                } else {
                    dp[j] = 0;                // a '0' cannot end any square
                }
                prevDiag = up;
            }
        }
        return best * best;                   // AREA, not side
    }
};
```

**Dry run:** rows `1 0 1 0 0 / 1 0 1 1 1 / 1 1 1 1 1 / 1 0 0 1 0`.
At (2,3): `min(up dp[1][3]=1, left dp[2][2]=1, diag dp[1][2]=1) + 1 = 2` → best side 2.
At (2,4): `min(up 1, left 2, diag 1) + 1 = 2`. No cell ever reaches 3 (row 3 has zeros under the block) → **area 4**. ✔

**Unlocks:**
- **1277 Count Square Submatrices with All Ones** — **identical recurrence, different accumulator**: `dp[i][j]` is simultaneously the side of the largest square *and* the count of squares ending at (i,j) (sides 1..dp). So `answer = Σ dp[i][j]` instead of `max(dp)²`. Recognize this pair as one problem with a `sum` vs `max` switch; it is a very common bait-and-switch follow-up.
- **85 Maximal Rectangle** — *not* this recurrence. Build a per-row histogram of consecutive 1s and run LC 84's monotonic stack on each row.

---

## LC 72 — Edit Distance

### 45-min SIM
Run this one as a full interview: clarify (are the ops unit cost? case-sensitive? is a "replace" one op or delete+insert?) → two examples → **state the recurrence and complexity before typing a line** → code → dry-run the given example → edge sweep. Talk continuously. This is the canonical 2-string table; if you can produce it cold, 1143/583/712/97 all fall out of the same muscle.

**Recognize (target <2 min):**
Two strings, ops that consume one character from one or both → 2-D table over **prefix lengths**. `dp[i][j]` compares `word1[0..i)` with `word2[0..j)`. Any problem phrased "transform A into B with these unit-cost single-character ops" is this table.

**Plan (say aloud before coding):**
- `dp[i][j]` = min ops to turn the first `i` chars of `word1` into the first `j` chars of `word2`.
- **If `word1[i-1] == word2[j-1]`:** free — `dp[i][j] = dp[i-1][j-1]`. Nothing to pay for a matching pair.
- **Else `1 + min` of three, and name each one:**
  - `dp[i-1][j-1]` → **replace** `word1[i-1]` with `word2[j-1]` (both prefixes shrink by one).
  - `dp[i][j-1]` → **insert** `word2[j-1]` into `word1` (word2's prefix shrinks; word1's does not).
  - `dp[i-1][j]` → **delete** `word1[i-1]` (word1's prefix shrinks; word2's does not).
- **Init, and why:** `dp[0][j] = j` — from an empty string you must insert `j` characters. `dp[i][0] = i` — to reach empty you must delete `i` characters. Getting this row/column right is half the bugs in this problem.
- **Complexity:** `O(nm)` time; `O(min(n,m))` space with a rolling row plus a `prevDiag` scalar.

**Edge cases to state:**
- Either string empty → the other's length.
- Identical strings → 0.
- No common characters at all → `max(n, m)` (replace the overlap, then insert/delete the tail).
- Rolling-array hazard: you must stash `dp[j]` **before** overwriting it, because it is this iteration's `dp[i-1][j]` and next iteration's `dp[i-1][j-1]`.

**C++ reference:**
```cpp
class Solution {
public:
    int minDistance(string word1, string word2) {
        int n = word1.size(), m = word2.size();
        // dp[j] = edit distance between word1[0..i) and word2[0..j)
        vector<int> dp(m + 1);
        for (int j = 0; j <= m; ++j) dp[j] = j;      // i == 0: insert j chars
        for (int i = 1; i <= n; ++i) {
            int prevDiag = dp[0];                    // dp[i-1][0]
            dp[0] = i;                               // j == 0: delete i chars
            for (int j = 1; j <= m; ++j) {
                int up = dp[j];                      // dp[i-1][j]  (delete)
                if (word1[i - 1] == word2[j - 1]) {
                    dp[j] = prevDiag;                // match: free
                } else {
                    dp[j] = 1 + min({prevDiag,       // replace
                                     dp[j - 1],      // insert
                                     up});           // delete
                }
                prevDiag = up;
            }
        }
        return dp[m];
    }
};
```

**Dry run:** `"horse" → "ros"`. Full table (rows = prefixes of `horse`, cols = prefixes of `ros`):

| | ∅ | r | o | s |
|---|---|---|---|---|
| **∅** | 0 | 1 | 2 | 3 |
| **h** | 1 | 1 | 2 | 3 |
| **o** | 2 | 2 | **1** | 2 |
| **r** | 3 | 2 | 2 | 2 |
| **s** | 4 | 3 | 3 | **2** |
| **e** | 5 | 4 | 4 | **3** |

Answer **3** = replace `h`→`r`, delete `r`, delete `e`. ✔ Note the `o/o` match cell inheriting the diagonal `1` — that's the free-match rule doing the work.

**Unlocks:**
- **583 Delete Operation for Two Strings** — only delete allowed → drop the replace and insert branches, or shortcut: `n + m − 2·LCS`.
- **712 Minimum ASCII Delete Sum** — same table, cost = the character's ASCII value instead of 1. The lesson: unit costs are a parameter, not part of the structure.
- **1092 Shortest Common Supersequence** — same table + **path reconstruction**: walk backwards from `(n,m)`, emitting the matched char on a diagonal step and the skipped char otherwise. Any "return the actual string, not the length" follow-up is this backtrack.

---

## LC 1143 — Longest Common Subsequence

**Recognize (target <2 min):**
Two strings, "**subsequence**" (order preserved, gaps allowed) → the same prefix-length table as 72, but maximizing matches instead of minimizing ops. The word **subsequence** vs **substring/subarray** is the single most important token in the prompt; see the contrast below.

**Plan (say aloud before coding):**
- `dp[i][j]` = LCS length of `text1[0..i)` and `text2[0..j)`.
- Match (`text1[i-1] == text2[j-1]`) → `dp[i-1][j-1] + 1`. You can safely commit to pairing these two characters (exchange argument: any LCS can be rewritten to use this pair).
- Mismatch → `max(dp[i-1][j], dp[i][j-1])` — drop one character from one side. **Carry the max forward; never reset.**
- Init row/col 0 = 0.
- **Complexity:** `O(nm)` time, `O(min(n,m))` space.

**Edge cases to state:**
- Either string empty → 0.
- No shared characters → 0.
- One string a subsequence of the other → the shorter length.
- Duplicated characters (`"aaa"` vs `"aa"`) → 2; the recurrence handles it, but say it so the interviewer knows you thought about it.

**C++ reference:**
```cpp
class Solution {
public:
    int longestCommonSubsequence(string text1, string text2) {
        int n = text1.size(), m = text2.size();
        vector<int> dp(m + 1, 0);                 // dp[j] = LCS(text1[0..i), text2[0..j))
        for (int i = 1; i <= n; ++i) {
            int prevDiag = 0;                     // dp[i-1][0] == 0 always
            for (int j = 1; j <= m; ++j) {
                int up = dp[j];                   // dp[i-1][j]
                if (text1[i - 1] == text2[j - 1])
                    dp[j] = prevDiag + 1;         // extend the common subsequence
                else
                    dp[j] = max(up, dp[j - 1]);   // CARRY the best so far
                prevDiag = up;
            }
        }
        return dp[m];
    }
};
```

**Dry run:** `"abcde"` vs `"ace"`.

| | ∅ | a | c | e |
|---|---|---|---|---|
| **∅** | 0 | 0 | 0 | 0 |
| **a** | 0 | 1 | 1 | 1 |
| **b** | 0 | 1 | 1 | 1 |
| **c** | 0 | 1 | 2 | 2 |
| **d** | 0 | 1 | 2 | 2 |
| **e** | 0 | 1 | 2 | **3** |

**3** = `"ace"`. ✔ Watch how the `1`s and `2`s *propagate sideways* on mismatch — that propagation is exactly what the substring version forbids.

**⚠️ CRITICAL contrast — LC 718 Maximum Length of Repeated Subarray (common *substring*):**
Same table shape, **two changes that flip the meaning**:
1. On mismatch, `dp[i][j] = 0` — a substring must be contiguous, so a mismatch **kills the run**; you may not carry a max sideways.
2. Because the value no longer accumulates monotonically to the corner, the answer is **`max` over the whole table**, not `dp[n][m]`.

```cpp
// LC 718 — contiguous version. Note: reset to 0, and a global max.
int findLength(vector<int>& a, vector<int>& b) {
    int n = a.size(), m = b.size(), best = 0;
    vector<int> dp(m + 1, 0);
    for (int i = 1; i <= n; ++i) {
        int prevDiag = 0;
        for (int j = 1; j <= m; ++j) {
            int up = dp[j];
            dp[j] = (a[i - 1] == b[j - 1]) ? prevDiag + 1 : 0;  // <-- RESET, not max
            best = max(best, dp[j]);                            // <-- global max
            prevDiag = up;
        }
    }
    return best;
}
```
If you can state that pair of differences in 20 seconds, you have the whole subsequence-vs-substring family.

**Unlocks:**
- **516 Longest Palindromic Subsequence** — `LCS(s, reverse(s))`. One line, and it is the expected answer.
- **1035 Uncrossed Lines / 1458 Max Dot Product** — LCS with a different match payoff.
- **1092 Shortest Common Supersequence** — `n + m − LCS`, plus reconstruction.

---

## LC 5 — Longest Palindromic Substring

**Recognize (target <2 min):**
Palindromic **substring** (contiguous) → every palindrome has a center, and there are only `2n−1` centers (`n` single-character centers + `n−1` between-character centers). Expand from each. This beats the `O(n²)` interval DP on space (`O(1)` vs `O(n²)`) and is far less bug-prone than writing the table.

**Plan (say aloud before coding):**
- For each index `i`, expand two ways:
  - **odd length**, center on the character: `expand(i, i)`.
  - **even length**, center between characters: `expand(i, i+1)`.
- `expand(l, r)` walks outward while in bounds and `s[l] == s[r]`. On exit the loop has overshot by one on both sides, so the palindrome length is `r - l - 1` and it starts at `l + 1`. **Write that arithmetic down before coding it** — the off-by-one here is the classic bug.
- Track the best `(start, length)`; return `s.substr(start, length)`.
- **Complexity:** `O(n²)` time worst case (`"aaaa...")`, `O(1)` extra space.
- Mention **Manacher's** algorithm gives `O(n)` — say it exists and that you'd only reach for it if `n` were ~10⁶; do **not** attempt it in a 45-minute slot. Naming it and choosing not to write it is the correct signal.

**Edge cases to state:**
- Empty string → `""` (LeetCode guarantees length ≥ 1, but guard anyway).
- Length 1 → the string itself.
- All identical characters → the whole string (exercises the even-center path fully).
- No palindrome longer than 1 (`"abcd"`) → return any single char; initialize `bestLen = 1`, not 0.
- Ties: first-found wins with a strict `>`; confirm the interviewer doesn't want the last one.

**C++ reference:**
```cpp
class Solution {
public:
    string longestPalindrome(string s) {
        if (s.empty()) return "";
        int n = s.size(), bestL = 0, bestLen = 1;

        // Expand outward from a center; record if it beats the best so far.
        auto expand = [&](int l, int r) {
            while (l >= 0 && r < n && s[l] == s[r]) { --l; ++r; }
            // Loop exits one step PAST both ends: length = r - l - 1, start = l + 1.
            int len = r - l - 1;
            if (len > bestLen) { bestLen = len; bestL = l + 1; }
        };

        for (int i = 0; i < n; ++i) {
            expand(i, i);        // odd-length centers:  ...a b a...
            expand(i, i + 1);    // even-length centers: ...a b b a...
        }
        return s.substr(bestL, bestLen);
    }
};
```

**Dry run:** `"babad"`.
`i=0`: odd → `"b"` (len 1); even (`b`,`a`) → len 0. `i=1`: odd expands `a`→`bab`, exits with `l=-1, r=3` → `len = 3-(-1)-1 = 3`, `start = 0` → best `"bab"`. `i=2`: odd → `"aba"` len 3, not `> 3`, so `"bab"` stands. `i=3`,`i=4`: nothing longer. → **"bab"** (`"aba"` also accepted). ✔
Even-center check on `"cbbd"`: `i=1`, `expand(1,2)` matches `b==b`, exits `l=0, r=3` → `len = 2`, `start = 1` → `"bb"`. ✔

**Unlocks:**
- **647 Palindromic Substrings** — same two-center expansion, but `count++` on every successful expansion step instead of tracking a max.
- **516 Longest Palindromic Subsequence** — *different problem*: non-contiguous, so centers don't apply → `LCS(s, reverse(s))`.
- **214 Shortest Palindrome** — KMP failure function on `s + '#' + reverse(s)`; the center trick gives the prefix-palindrome length but KMP is the clean route.

---

## LC 10 — Regular Expression Matching

**Recognize (target <2 min):**
Pattern with `.` and `*` where `*` applies to the **preceding** character and can match **zero or more** — a greedy scan cannot work (`"aa"` vs `"a*"` needs backtracking), so it's a 2-D table over prefix lengths: `dp[i][j]` = does `s[0..i)` match `p[0..j)`. The `*` case is the entire problem; everything else is one line.

**Plan (say aloud before coding):**
- `dp[0][0] = true` (empty matches empty).
- **`dp[0][j]` init — the case everyone forgets:** a non-empty pattern can still match the empty string if it is all `x*` groups. For each `j` where `p[j-1] == '*'`, set `dp[0][j] = dp[0][j-2]` (the star group matches zero occurrences). This is what makes `p = "a*b*"` match `s = ""`.
- **Explicit case table for `p[j-1]`:**

  | `p[j-1]` | rule | meaning |
  |---|---|---|
  | literal `c` | `dp[i][j] = (s[i-1] == c) && dp[i-1][j-1]` | consume one matching char from both |
  | `.` | `dp[i][j] = dp[i-1][j-1]` | consume any one char |
  | `*` (**zero occurrences**) | `dp[i][j] \|= dp[i][j-2]` | delete the whole `x*` group; `s` is untouched |
  | `*` (**one more occurrence**) | if `p[j-2] == '.' \|\| p[j-2] == s[i-1]` then `dp[i][j] \|= dp[i-1][j]` | the star eats `s[i-1]`; the **pattern index stays** so it can eat more |

- The "one more" branch keeping `j` fixed while dropping `i` is the crux: that's how `a*` stretches to arbitrary length.
- Assumption to state: a valid pattern never starts with `*`, so `j >= 2` whenever `p[j-1] == '*'` and `j-2` is safe.
- **Complexity:** `O(nm)` time and space (`O(m)` with two rolling rows).

**Edge cases to state:**
- `s = ""`, `p = "a*"` or `"a*b*c*"` → true (the `dp[0][j]` init).
- `s = ""`, `p = ""` → true; `s = "a"`, `p = ""` → false.
- `s = "aa"`, `p = "a"` → false (star-less pattern can't stretch).
- `s = "ab"`, `p = ".*"` → true.
- `s = "aab"`, `p = "c*a*b"` → true — a star matching **zero** occurrences in the middle.
- `s = "mississippi"`, `p = "mis*is*p*."` → false; the classic case where a greedy `*` over-consumes.

**C++ reference:**
```cpp
class Solution {
public:
    bool isMatch(string s, string p) {
        int n = s.size(), m = p.size();
        // dp[i][j] = does s[0..i) match p[0..j) ?
        vector<vector<bool>> dp(n + 1, vector<bool>(m + 1, false));
        dp[0][0] = true;

        // Empty string vs non-empty pattern: only "x*" groups can survive.
        // A valid pattern never starts with '*', so j >= 2 here.
        for (int j = 1; j <= m; ++j)
            if (p[j - 1] == '*') dp[0][j] = dp[0][j - 2];

        for (int i = 1; i <= n; ++i) {
            for (int j = 1; j <= m; ++j) {
                if (p[j - 1] == '*') {
                    // (a) the x* group matches ZERO occurrences -> skip both p chars
                    dp[i][j] = dp[i][j - 2];
                    // (b) x matches s[i-1] -> consume it, KEEP j (star may repeat)
                    if (p[j - 2] == '.' || p[j - 2] == s[i - 1])
                        dp[i][j] = dp[i][j] || dp[i - 1][j];
                } else {
                    // literal or '.': one char from each side must line up
                    bool charOk = (p[j - 1] == '.' || p[j - 1] == s[i - 1]);
                    dp[i][j] = charOk && dp[i - 1][j - 1];
                }
            }
        }
        return dp[n][m];
    }
};
```

**Dry run:** `s = "aab"`, `p = "c*a*b"` → true.
Init row 0: `dp[0][2] = dp[0][0] = true` (`"c*"` eats nothing), `dp[0][4] = dp[0][2] = true` (`"c*a*"` eats nothing), `dp[0][1] = dp[0][3] = dp[0][5] = false`.
`dp[1][4]`: `p[3]='*'` over `a`. Zero-branch `dp[1][2]` = does `"a"` match `"c*"`? false. One-more branch: `p[2]=='a'==s[0]` → `dp[0][4] = true` → **true**.
`dp[2][4]`: zero-branch `dp[2][2]` false; one-more: `p[2]=='a'==s[1]` → `dp[1][4] = true` → **true** (`a*` now stretched to `"aa"` — note `j` stayed at 4 across both steps).
`dp[3][5]`: `p[4]='b'` literal, `s[2]=='b'` → `dp[2][4] = true` → **true**. ✔
Counter-check: `s = "aa"`, `p = "a"` → `dp[2][1]` needs `dp[1][0]`, which is false → **false**. ✔

**Unlocks:**
- **44 Wildcard Matching** — `*` matches **any sequence on its own** (no preceding char), so the recurrence simplifies to `dp[i][j] = dp[i-1][j] || dp[i][j-1]` and `?` behaves like `.`. Strictly easier; do it after 10 and the contrast cements which `*` is which.

---

## LC 97 — Interleaving String

**Recognize (target <2 min):**
"Is `s3` an interleaving of `s1` and `s2`, preserving each one's order?" The only decision at each step is *which source supplied the next character of `s3`* — and greedy fails when both could have (`s1="aa", s2="ab"`). Two prefix pointers, and the third index is **implied**: after consuming `i` from `s1` and `j` from `s2` you are exactly at position `i+j` of `s3`. So it's a 2-D **boolean reachability** table, not a counting DP.

**Plan (say aloud before coding):**
- **Length precondition first:** if `s1.size() + s2.size() != s3.size()`, return false immediately. Without this the table is meaningless (and it's the cheapest rejection — state it before you draw anything).
- `dp[i][j]` = can `s1[0..i)` and `s2[0..j)` interleave to form exactly `s3[0..i+j)`.
- `dp[i][j] = (dp[i-1][j] && s1[i-1] == s3[i+j-1]) || (dp[i][j-1] && s2[j-1] == s3[i+j-1])` — "the last character came from `s1`" **or** "it came from `s2`".
- Base: `dp[0][0] = true`; first row/column are pure prefix matches that stop at the first mismatch (the `&&` chain does this automatically).
- **Complexity:** `O(nm)` time, `O(m)` space with a rolling row.

**Edge cases to state:**
- Length mismatch → false (the precondition).
- One string empty → the answer is `s2 == s3` (or `s1 == s3`).
- All three empty → true.
- Heavy duplicates (`s1="aaa"`, `s2="aaa"`) → the case that proves greedy/two-pointer is wrong and DP is required.
- Rolling-row order: `dp[j]` is still row `i-1` when you read it, `dp[j-1]` is already row `i` — and `dp[0]` must be updated at the top of each row.

**C++ reference:**
```cpp
class Solution {
public:
    bool isInterleave(string s1, string s2, string s3) {
        int n = s1.size(), m = s2.size();
        // Precondition: the lengths must add up, otherwise no interleaving exists.
        if (n + m != static_cast<int>(s3.size())) return false;

        // dp[j] = can s1[0..i) + s2[0..j) build s3[0..i+j) ?
        vector<char> dp(m + 1, false);
        dp[0] = true;
        for (int j = 1; j <= m; ++j)                       // i == 0: s2 only
            dp[j] = dp[j - 1] && s2[j - 1] == s3[j - 1];

        for (int i = 1; i <= n; ++i) {
            dp[0] = dp[0] && s1[i - 1] == s3[i - 1];        // j == 0: s1 only
            for (int j = 1; j <= m; ++j) {
                char c = s3[i + j - 1];                    // the char being placed
                bool fromS1 = dp[j]     && s1[i - 1] == c; // dp[j] is still row i-1
                bool fromS2 = dp[j - 1] && s2[j - 1] == c; // dp[j-1] is row i
                dp[j] = fromS1 || fromS2;
            }
        }
        return dp[m];
    }
};
```

**Dry run:** `s1="aabcc"`, `s2="dbbca"`, `s3="aadbbcbcac"` → lengths `5+5 == 10` ✔.
Row 0 (`s2` only): `"dbbca"` vs `"aadbb..."` fails at the first char → `dp = [T,F,F,F,F,F]`.
Row 1 (`i=1`, `s1[0]='a'`): `dp[0] = 'a'=='a'` → true; every `j ≥ 1` needs `s3[i+j-1]`, and only the `fromS1` path survives → `[T,F,F,F,F,F]`.
Row 2 (`i=2`): `dp[0] = 'a'=='a'` → true, so `"aa"` is placed. From here `dp[1]` picks up `s2[0]='d' == s3[2]='d'` → true, and the frontier opens up: the reachable path is `s1:"aa"` → `s2:"dbbc"` → `s1:"bc"` → `s2:"a"` → `s1:"c"`. Final `dp[5] = ` **true**. ✔
Counter-check `s3 = "aadbbbaccc"` → the same table dies because after `"aadbb"` neither source offers a `b` in the right position → **false**. ✔

**Unlocks:**
- The **"two prefix pointers, third index implied"** pattern: whenever a merge/shuffle of two sequences is being validated, drop the third pointer from the state — it is always `i + j`. Same reduction shows up in merge-validation and two-source scheduling questions.

---

## 60-second recap

> **The two questions:** what does `dp[i][j]` *mean* in English, and which direction does the table fill?
>
> | Skeleton | Recurrence | Problems |
> |---|---|---|
> | Grid, count | `dp[i][j] = up + left` | **62** (+`C(m+n−2,m−1)`), 63 |
> | Grid, min cost | `dp[i][j] = min(up, left) + cost` | **64**, 120, 931 |
> | Grid, **reverse** | `dp[i][j] = max(1, min(down, right) − room)` | **174** |
> | Square anchored bottom-right | `min(up, left, diag) + 1` | **221**; **1277 = sum instead of max** |
> | Two-string, min ops | match → diag; else `1 + min(diag=replace, left=insert, up=delete)` | **72**, 583, 712 |
> | Two-string, max match | match → `diag + 1`; else `max(up, left)` | **1143**; **718 resets to 0 + global max** |
> | Centers | expand odd `(i,i)` and even `(i,i+1)` | **5**, 647 |
> | Pattern match | `*` = zero occurrences (`dp[i][j−2]`) **or** one more (`dp[i−1][j]`); init `dp[0][j]` for `a*b*` | **10**, 44 |
> | Boolean reachability | last char came from `s1` **or** from `s2`; third index = `i+j`; check lengths first | **97** |
>
> **Three traps that cost the most points:** forgetting `max(1, ·)` in 174; carrying the max sideways in 718 (must reset); skipping the `dp[0][j]` star-init in 10.
>
> **Rolling-array rule (all of them):** stash `dp[j]` into `up` *before* overwriting, because it is this row's "from above" and next column's "diagonal".
>
> Log every problem in `PROGRESS.md` with recognition time and verdict. Anything **AGAIN** gets re-derived from memory in tomorrow's warm-up **and** at the D19 checkpoint.
