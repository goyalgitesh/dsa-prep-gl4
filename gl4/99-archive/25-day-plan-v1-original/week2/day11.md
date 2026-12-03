# Day 11 (Sat Aug 22) — Grid BFS/DFS — 9 problems (weekend)

Concepts: `concepts/graphs/`, `concepts/graph-master-framework/`

**Warm-up (10 min):** re-derive LC 987 vertical order from memory — the `(col, row, val)` sort key.

**Today's thesis:** a grid *is* a graph with implicit edges. You write **one** flood-fill and **one** multi-source BFS today; the other seven problems are 1–3 line deltas on those two. If you find yourself re-deriving the traversal, you have failed the drill — the traversal is muscle memory, the *thinking* goes into "what are my sources" and "what do I mark".

---

## The two templates (write these from memory before problem 1)

```cpp
// ============ TEMPLATE A: flood fill (DFS) ============
// Direction arrays — write these ONCE at the top of every grid problem.
static constexpr int DIR4[4][2] = {{-1,0},{1,0},{0,-1},{0,1}};                  // up down left right
static constexpr int DIR8[8][2] = {{-1,-1},{-1,0},{-1,1},{0,-1},
                                   {0,1},{1,-1},{1,0},{1,1}};                    // + diagonals

int m, n;                                  // set once from grid.size() / grid[0].size()
bool in(int r, int c) { return r >= 0 && r < m && c >= 0 && c < n; }   // add `const` inside a class

void dfs(int r, int c, vector<vector<char>>& g) {
    if (!in(r, c) || g[r][c] != '1') return;   // (1) BOUNDS first, then cell state
    g[r][c] = '#';                             // (2) mark on ENTRY, not on exit -> no visited[]
    for (auto& d : DIR4)                       // (3) neighbours from the array, never 4 copy-pasted calls
        dfs(r + d[0], c + d[1], g);
}
```

Three invariants, and every grid bug you will ever write is a violation of one of them:
1. **Bounds before state.** Swapping these is an out-of-bounds read on the first border cell.
2. **Mark on entry.** Marking after the loop = infinite recursion. Marking on push (BFS) not on pop = each cell enqueued once.
3. **Recursion depth is `m*n`.** At 300×300 (typical constraint) DFS is safe. If a problem allows 10⁶ cells, convert to an explicit `stack` or use BFS.

```cpp
// ============ TEMPLATE B: multi-source BFS ============
// The whole trick: seed the queue with ALL sources BEFORE the loop.
// Then BFS computes, in one pass, the distance to the NEAREST source for every cell.
queue<pair<int,int>> q;
for (all source cells s) { mark(s); q.push(s); }

// Flavour B1 — LEVEL COUNTING (use when the answer is "how many steps total"):
int steps = 0;
while (!q.empty()) {
    int sz = q.size();                 // freeze the level size — this is the whole mechanism
    while (sz--) {
        auto [r, c] = q.front(); q.pop();
        for (auto& d : DIR4) { /* push unvisited valid neighbours, marking on push */ }
    }
    ++steps;
}

// Flavour B2 — DISTANCE ARRAY (use when the answer is per-cell):
// dist[][] doubles as the visited set: dist == -1 means unvisited.
while (!q.empty()) {
    auto [r, c] = q.front(); q.pop();
    for (auto& d : DIR4)
        if (in(nr,nc) && dist[nr][nc] == -1) { dist[nr][nc] = dist[r][c] + 1; q.push({nr,nc}); }
}
```

**Say this out loud when you pick BFS over DFS:** "unweighted edges, shortest path ⇒ BFS; connectivity or area only ⇒ DFS, it's shorter to write."

---

## LC 200 — Number of Islands

**Recognize (target <2 min):**
"Count connected components in a grid of 1s." The word *count* + *connected* = flood fill. There is no shortest path, so DFS. This is Template A with a counter around it — nothing else.

**Plan (say aloud before coding):**
- Scan every cell. On an unvisited `'1'`, increment the answer and sink the whole component so it is never counted again.
- Sink = DFS marking `'1' → '0'` in place. Mutating the input is the cheapest visited set; **ask the interviewer if mutation is allowed**, and offer a `vector<vector<char>> seen` if not.
- Time **O(m·n)** — every cell is entered at most once across all DFS calls. Space **O(m·n)** worst case for the recursion stack (a snake-shaped island).

**Edge cases to state:**
- Empty grid / empty first row → 0.
- All water → 0. All land → 1.
- Single cell `[["1"]]` → 1.
- One row or one column (degenerate 1-D grid).
- Diagonal touching is **not** connected here (4-dir only) — confirm with the interviewer.

**C++ reference:**
```cpp
class Solution {
    static constexpr int DIR4[4][2] = {{-1,0},{1,0},{0,-1},{0,1}};
    int m = 0, n = 0;
    bool in(int r, int c) const { return r >= 0 && r < m && c >= 0 && c < n; }

    // Sinks the entire island containing (r,c) so it is counted exactly once.
    void sink(vector<vector<char>>& g, int r, int c) {
        if (!in(r, c) || g[r][c] != '1') return;   // bounds first, then state
        g[r][c] = '0';                             // mark on entry => no separate visited[]
        for (auto& d : DIR4) sink(g, r + d[0], c + d[1]);
    }

public:
    int numIslands(vector<vector<char>>& grid) {
        if (grid.empty() || grid[0].empty()) return 0;
        m = grid.size();
        n = grid[0].size();
        int islands = 0;
        for (int r = 0; r < m; ++r)
            for (int c = 0; c < n; ++c)
                if (grid[r][c] == '1') {           // a cell we have never reached
                    ++islands;
                    sink(grid, r, c);
                }
        return islands;
    }
};
```

**Dry run:**
`[["1","1","0"],["1","0","0"],["0","0","1"]]`
- `(0,0)` is `'1'` → islands=1, sink visits `(0,0),(0,1),(1,0)` → grid row0 = `0 0 0`, row1 = `0 0 0`.
- Scan continues; `(0,1)` now `'0'`, skipped. `(1,0)` `'0'`, skipped.
- `(2,2)` is `'1'` → islands=2, sink marks it.
- Return **2**.

**Unlocks:** 695 (return an area instead of void) · 1254 (kill border components first) · 130 (invert the marking) · 305 (same count, but incremental ⇒ union-find).

---

## LC 695 — Max Area of an Island

**Recognize (target <2 min):**
Same scan as 200, but the DFS must **report** something. Change `void` → `int` and sum the children. That is the entire delta.

**Plan (say aloud before coding):**
- `area(r,c)` returns `0` if out of bounds or not land; otherwise `1 + sum of the four recursive areas`.
- Mark before recursing, or the same cell contributes to the sum twice.
- Time **O(m·n)**, space **O(m·n)** stack.

**Edge cases to state:**
- No land at all → 0 (not `INT_MIN` — initialise `best = 0`).
- Whole grid is land → `m*n`.
- Grid values are `int` `0/1` here, not `char` `'0'/'1'` like 200 — a classic copy-paste bug between these two problems.

**C++ reference:**
```cpp
class Solution {
    static constexpr int DIR4[4][2] = {{-1,0},{1,0},{0,-1},{0,1}};
    int m = 0, n = 0;
    bool in(int r, int c) const { return r >= 0 && r < m && c >= 0 && c < n; }

    // DELTA vs 200: returns the size of the component instead of void.
    int area(vector<vector<int>>& g, int r, int c) {
        if (!in(r, c) || g[r][c] != 1) return 0;
        g[r][c] = 0;                                // mark BEFORE recursing
        int a = 1;
        for (auto& d : DIR4) a += area(g, r + d[0], c + d[1]);
        return a;
    }

public:
    int maxAreaOfIsland(vector<vector<int>>& grid) {
        m = grid.size();
        n = grid[0].size();
        int best = 0;
        for (int r = 0; r < m; ++r)
            for (int c = 0; c < n; ++c)
                if (grid[r][c] == 1) best = max(best, area(grid, r, c));
        return best;
    }
};
```

**Dry run:**
`[[1,1,0],[1,0,0],[0,0,1]]` → at `(0,0)`: `1 + area(1,0) + area(0,1) = 1 + 1 + 1 = 3`; `best=3`. At `(2,2)`: `1`; `best` stays 3. Return **3**.

**Unlocks:** 827 Making A Large Island (label each island with an id, store `id → size`, then for every `0` sum the *distinct* neighbouring ids + 1) · 1020, 1254 (both are 130's inversion on top of this).

---

## LC 130 — Surrounded Regions

**Recognize (target <2 min):**
"Capture regions **not** touching the border." Do **not** try to detect enclosure from the inside — you would need to prove a negative. **Invert it:** flood from the border, whatever you reach is safe, everything else was enclosed by definition. Border-first inversion is the single most reusable trick in the grid family.

**Plan (say aloud before coding):**
- Pass 1: DFS from every `'O'` on the four borders, repainting to a third symbol `'#'` (= provably connected to the outside).
- Pass 2: single sweep — `'#' → 'O'` (survived), everything else → `'X'` (any `'O'` still `'O'` was unreachable from the border, so enclosed).
- The third symbol is mandatory: with only two symbols you cannot distinguish "safe O" from "not yet visited O".
- Time **O(m·n)**, space **O(m·n)** stack. In place, no extra grid.

**Edge cases to state:**
- Every cell is on the border when `m ≤ 2` or `n ≤ 2` → nothing is ever captured.
- All `'X'` → unchanged. All `'O'` → unchanged (all border-connected).
- Corner cells are visited twice by the two border loops — harmless, the `!= 'O'` guard stops re-entry.
- Return type is `void`: mutate `board`, do not build a new one.

**C++ reference:**
```cpp
class Solution {
    static constexpr int DIR4[4][2] = {{-1,0},{1,0},{0,-1},{0,1}};
    int m = 0, n = 0;
    bool in(int r, int c) const { return r >= 0 && r < m && c >= 0 && c < n; }

    // Paints every 'O' reachable from (r,c) as '#': provably touching the border.
    void markSafe(vector<vector<char>>& b, int r, int c) {
        if (!in(r, c) || b[r][c] != 'O') return;
        b[r][c] = '#';                              // the THIRD symbol — the whole trick
        for (auto& d : DIR4) markSafe(b, r + d[0], c + d[1]);
    }

public:
    void solve(vector<vector<char>>& board) {
        if (board.empty() || board[0].empty()) return;
        m = board.size();
        n = board[0].size();

        // Pass 1: seed from the border only.
        for (int r = 0; r < m; ++r) { markSafe(board, r, 0);     markSafe(board, r, n - 1); }
        for (int c = 0; c < n; ++c) { markSafe(board, 0, c);     markSafe(board, m - 1, c); }

        // Pass 2: '#' was safe; every remaining 'O' was surrounded.
        for (auto& row : board)
            for (char& ch : row)
                ch = (ch == '#') ? 'O' : 'X';
    }
};
```

**Dry run:**
```
X X X X        X X X X
X O O X   ->   X X X X
X X O X        X X X X
X O X X        X O X X
```
- Border DFS: `(3,1)` is `'O'` → `'#'`; its neighbours are `X`/out-of-bounds, so it stops. No other border `'O'`.
- The inner block `(1,1),(1,2),(2,2)` was never reached → pass 2 turns it to `'X'`. `(3,1)`: `'#' → 'O'`.

**Unlocks:** 1254 Number of Closed Islands (same border kill, then count remaining 0-components) · 1020 Number of Enclaves (same, but sum the survivors) · 417 (below — the same "flood from an edge inward" idea, run twice).

---

### 45-min SIM

> **Run this one as a full interview.** Clarify → examples → approach **and complexity out loud before typing** → code → dry run the given example → edge sweep. Talk continuously. Set a timer; stop at 45:00 whatever state you are in and log the verdict in `PROGRESS.md`.

## LC 417 — Pacific Atlantic Water Flow

**Recognize (target <2 min):**
"Cells from which water reaches **both** oceans." Forward-simulating each cell downhill is O((m·n)²) with re-derivation everywhere. **Reverse the flow:** start at each ocean edge and climb *uphill* (`next >= current`). Run that twice — once from the Pacific edges, once from the Atlantic edges — and answer = intersection of the two reachable sets. Same inversion as 130, applied twice.

**Plan (say aloud before coding):**
- Two boolean grids `pac`, `atl`.
- Pacific sources = row 0 and column 0. Atlantic sources = row `m-1` and column `n-1`.
- Climb rule: move `cur → nxt` only if `heights[nxt] >= heights[cur]` (equal heights flow both ways, so `>=` not `>`).
- Collect every `(r,c)` with `pac && atl`.
- Time **O(m·n)** — each cell is marked at most once per ocean, so two passes. Space **O(m·n)**.

**Edge cases to state:**
- Corners `(0, n-1)` and `(m-1, 0)` touch both oceans immediately → always in the answer.
- Single cell → `[[0,0]]`. Single row/column → *every* cell qualifies.
- Plateau (all equal heights) → every cell qualifies; the `>=` rule plus the visited check is what stops the infinite loop.
- Output order is not specified — do not waste time sorting.

**C++ reference:**
```cpp
class Solution {
    static constexpr int DIR4[4][2] = {{-1,0},{1,0},{0,-1},{0,1}};
    int m = 0, n = 0;
    bool in(int r, int c) const { return r >= 0 && r < m && c >= 0 && c < n; }

    // Climbs UPHILL from an ocean-adjacent cell, marking everything that can drain to it.
    void climb(const vector<vector<int>>& h, vector<vector<char>>& seen, int r, int c) {
        seen[r][c] = 1;                                   // mark on entry
        for (auto& d : DIR4) {
            int nr = r + d[0], nc = c + d[1];
            // reverse flow: the neighbour drains INTO us iff it is at least as high
            if (in(nr, nc) && !seen[nr][nc] && h[nr][nc] >= h[r][c])
                climb(h, seen, nr, nc);
        }
    }

public:
    vector<vector<int>> pacificAtlantic(vector<vector<int>>& heights) {
        m = heights.size();
        n = heights[0].size();
        vector<vector<char>> pac(m, vector<char>(n, 0));
        vector<vector<char>> atl(m, vector<char>(n, 0));

        for (int r = 0; r < m; ++r) {
            climb(heights, pac, r, 0);        // Pacific = left edge
            climb(heights, atl, r, n - 1);    // Atlantic = right edge
        }
        for (int c = 0; c < n; ++c) {
            climb(heights, pac, 0, c);        // Pacific = top edge
            climb(heights, atl, m - 1, c);    // Atlantic = bottom edge
        }

        vector<vector<int>> res;
        for (int r = 0; r < m; ++r)
            for (int c = 0; c < n; ++c)
                if (pac[r][c] && atl[r][c]) res.push_back({r, c});
        return res;
    }
};
```

**Dry run:** `heights = [[1,2,2,3,5],[3,2,3,4,4],[2,4,5,3,1],[6,7,1,4,5],[5,1,1,2,4]]`
- Pacific climb from `(0,0)=1`: reaches `(0,1)=2 ≥ 1`, `(0,2)=2`, `(0,3)=3`, `(0,4)=5`, `(1,0)=3`, `(2,0)=2`? `2 ≥ 3` false from `(1,0)`, but `(2,0)` is itself a left-edge source, so it is seeded directly. Left+top seeding covers the upper-left triangle.
- Atlantic climb from `(4,*)` and `(*,4)`: reaches `(0,4)`, `(1,3)`, `(1,4)`, `(2,2)`, `(3,0)`, `(3,1)`, `(4,0)`…
- Intersection = `(0,4), (1,3), (1,4), (2,2), (3,0), (3,1), (4,0)` → **7 cells**, matching the expected output.

**Unlocks:** 934 (multi-source seeding, one ocean instead of two) · 1020/1254 (the same inversion) · any "reaches both X and Y" phrasing → two reverse floods + intersection.

---

## LC 994 — Rotting Oranges

**Recognize (target <2 min):**
"How many **minutes** until everything rots." Simultaneous spread from many starting points + a global step count ⇒ **multi-source BFS with level counting** (Template B1). Do not loop "scan the grid, rot neighbours, repeat" — that is O((m·n)²) and it silently rots cells inside the same minute if you forget to snapshot.

**Plan (say aloud before coding):**
- Pre-pass: push every `2` into the queue **and** count the `1`s.
- Each while-iteration processes exactly one frozen level = one minute; rot on push (set to `2` and decrement `fresh` immediately) so no cell is enqueued twice.
- Terminate on `fresh == 0` in the loop condition — that is what prevents counting one spurious final minute where nothing rots.
- Answer `-1` if any fresh orange survives (unreachable, walled off by empty cells).
- Time **O(m·n)**, space **O(m·n)** queue.

**Edge cases to state:**
- `fresh == 0` at the start → **0**, even with zero rotten oranges. (This is the #1 wrong answer.)
- Fresh oranges but no rotten → `-1`.
- All empty cells → 0.
- Fresh orange fully enclosed by empty cells → `-1`.
- Diagonal is **not** adjacency.

**C++ reference:**
```cpp
class Solution {
public:
    int orangesRotting(vector<vector<int>>& grid) {
        static constexpr int DIR4[4][2] = {{-1,0},{1,0},{0,-1},{0,1}};
        int m = grid.size(), n = grid[0].size();

        queue<pair<int,int>> q;
        int fresh = 0;
        for (int r = 0; r < m; ++r)                    // seed ALL sources first
            for (int c = 0; c < n; ++c) {
                if (grid[r][c] == 2) q.push({r, c});
                else if (grid[r][c] == 1) ++fresh;
            }
        if (fresh == 0) return 0;                      // nothing to rot: 0 minutes

        int minutes = 0;
        while (!q.empty() && fresh > 0) {              // fresh>0 guard => no spurious last minute
            int sz = q.size();                         // freeze the level = one minute
            while (sz--) {
                auto [r, c] = q.front(); q.pop();
                for (auto& d : DIR4) {
                    int nr = r + d[0], nc = c + d[1];
                    if (nr < 0 || nr >= m || nc < 0 || nc >= n) continue;
                    if (grid[nr][nc] != 1) continue;   // empty or already rotten
                    grid[nr][nc] = 2;                  // rot on PUSH, not on pop
                    --fresh;
                    q.push({nr, nc});
                }
            }
            ++minutes;
        }
        return fresh == 0 ? minutes : -1;
    }
};
```

**Dry run:** `[[2,1,1],[1,1,0],[0,1,1]]`, fresh = 6.
- min 1: level `{(0,0)}` → rots `(0,1)`, `(1,0)`. fresh=4, minutes=1.
- min 2: level `{(0,1),(1,0)}` → rots `(0,2)`, `(1,1)`. fresh=2, minutes=2.
- min 3: level `{(0,2),(1,1)}` → rots `(2,1)`. fresh=1, minutes=3.
- min 4: level `{(2,1)}` → rots `(2,2)`. fresh=0, minutes=4 → loop exits on the `fresh > 0` guard.
- Return **4**.

**Unlocks:** 286 Walls and Gates (gates are the sources, walls block) · 542 (same seeding, per-cell answer) · 1730-type "nearest food" · 2258-type (two BFS layers, fire then person).

---

## LC 542 — 01 Matrix

**Recognize (target <2 min):**
"Distance to the nearest 0, **for every cell**." Same seeding as 994; the only change is *where the answer lives*. Per-cell answer ⇒ Template B2: write into a `dist` grid instead of counting levels, and let `dist` be the visited set.

**Plan (say aloud before coding):**
- `dist` initialised to `-1` = unvisited. Push every `0` with `dist = 0`.
- Plain BFS (no level freezing needed): `dist[nxt] = dist[cur] + 1`. Because BFS dequeues in non-decreasing distance order, the **first** time a cell is written is its true minimum — so never overwrite.
- Time **O(m·n)**, space **O(m·n)**.
- Mention the alternative for interviewer credit: **two DP sweeps** (top-left → bottom-right, then bottom-right → top-left) gives the same answer in O(m·n) with O(1) extra space. Both are correct; BFS generalises to obstacles, the DP does not.

**Edge cases to state:**
- Constraints guarantee at least one `0`, so the queue is never empty — say this instead of writing a dead branch.
- All zeros → all zeros out.
- Single row / single column.
- A cell that is already `0` must stay `0`, not become 1.

**C++ reference:**
```cpp
class Solution {
public:
    vector<vector<int>> updateMatrix(vector<vector<int>>& mat) {
        static constexpr int DIR4[4][2] = {{-1,0},{1,0},{0,-1},{0,1}};
        int m = mat.size(), n = mat[0].size();

        vector<vector<int>> dist(m, vector<int>(n, -1));   // -1 doubles as "unvisited"
        queue<pair<int,int>> q;
        for (int r = 0; r < m; ++r)
            for (int c = 0; c < n; ++c)
                if (mat[r][c] == 0) { dist[r][c] = 0; q.push({r, c}); }   // ALL sources

        while (!q.empty()) {
            auto [r, c] = q.front(); q.pop();
            for (auto& d : DIR4) {
                int nr = r + d[0], nc = c + d[1];
                if (nr < 0 || nr >= m || nc < 0 || nc >= n) continue;
                if (dist[nr][nc] != -1) continue;          // first write is already minimal
                dist[nr][nc] = dist[r][c] + 1;
                q.push({nr, nc});
            }
        }
        return dist;
    }
};
```

**Dry run:** `[[0,0,0],[0,1,0],[1,1,1]]`
- Seed all zeros: `(0,0),(0,1),(0,2),(1,0),(1,2)` at 0.
- Expanding: `(1,1)` gets 1 (from `(0,1)`), `(2,0)` gets 1, `(2,2)` gets 1.
- Then `(2,1)` gets `dist[(1,1)]+1 = 2`? No — `(2,0)` is dequeued before `(1,1)`'s children, and `(2,1)` is adjacent to `(2,0)` at distance 1, so `(2,1) = 2`. Both routes give 2.
- Result `[[0,0,0],[0,1,0],[1,2,1]]`.

**Unlocks:** 1765 Map of Highest Peak (identical: seed all water) · 2812 (multi-source BFS to build a *safeness* grid, then maximise the minimum on a path) · 1162 As Far From Land as Possible (same grid, answer = `max` of it).

---

## LC 1091 — Shortest Path in Binary Matrix

**Recognize (target <2 min):**
Single source, unweighted, shortest path ⇒ plain BFS. Two specific traps: **8 directions**, and the answer counts **cells visited, not edges traversed** — so it starts at 1, not 0.

**Plan (say aloud before coding):**
- Reject immediately if either endpoint is blocked.
- Seed `(0,0)`, mark by writing `1` into the grid (reuse the input as the visited set).
- Level-counted BFS with `DIR8`; check "am I the target" on pop and return the current level.
- Time **O(n²)**, space **O(n²)**.

**Edge cases to state:**
- `grid[0][0] == 1` or `grid[n-1][n-1] == 1` → `-1`. Checking only the start is the classic miss.
- `n == 1`: if the single cell is 0 the answer is **1**, not 0.
- Fully blocked interior → `-1`.
- Grid is guaranteed square — but say it, don't assume it silently.

**C++ reference:**
```cpp
class Solution {
public:
    int shortestPathBinaryMatrix(vector<vector<int>>& grid) {
        // DELTA vs 994: DIR8 instead of DIR4, single source, count CELLS.
        static constexpr int DIR8[8][2] = {{-1,-1},{-1,0},{-1,1},{0,-1},
                                           {0,1},{1,-1},{1,0},{1,1}};
        int n = grid.size();
        if (grid[0][0] != 0 || grid[n-1][n-1] != 0) return -1;   // BOTH endpoints

        queue<pair<int,int>> q;
        q.push({0, 0});
        grid[0][0] = 1;                       // reuse the grid as visited
        int pathLen = 1;                      // path length counts cells => starts at 1

        while (!q.empty()) {
            int sz = q.size();
            while (sz--) {
                auto [r, c] = q.front(); q.pop();
                if (r == n - 1 && c == n - 1) return pathLen;     // handles n == 1 too
                for (auto& d : DIR8) {
                    int nr = r + d[0], nc = c + d[1];
                    if (nr < 0 || nr >= n || nc < 0 || nc >= n) continue;
                    if (grid[nr][nc] != 0) continue;              // blocked or visited
                    grid[nr][nc] = 1;                             // mark on push
                    q.push({nr, nc});
                }
            }
            ++pathLen;
        }
        return -1;
    }
};
```

**Dry run:** `[[0,0,0],[1,1,0],[1,1,0]]`
- level 1: pop `(0,0)`, not target. Push `(0,1)` and `(1,1)`? `(1,1)=1` blocked. Push `(0,1)`. pathLen=2.
- level 2: pop `(0,1)`. Push `(0,2)`, `(1,2)` (diagonal, value 0). pathLen=3.
- level 3: pop `(0,2)` — not target; pop `(1,2)` — not target. Push `(2,2)`. pathLen=4.
- level 4: pop `(2,2)` = target → return **4**.

**Unlocks:** 1926 Nearest Exit from Maze (4-dir, exit = any border cell, start not counted) · 2101-type on implicit graphs · any "8-adjacency" phrasing → swap the direction array, nothing else changes.

---

## LC 934 — Shortest Bridge

**Recognize (target <2 min):**
Two islands, minimum flips to connect. This is a **composite**: DFS to *identify* one island, then multi-source BFS *outward from that whole island* until you hit the other. Recognising that the entire first island is the BFS seed set (not a single cell) is the insight the interviewer is testing.

**Plan (say aloud before coding):**
- Phase 1: find the first `1`, DFS the component, repaint every cell to `2`, and push each into the queue as you paint it. Stop after exactly one island — a `done` flag, or `return` out of a helper.
- Phase 2: level-counted BFS over water. On expanding into a `1`, return the current level = number of water cells flipped. Repaint water to `2` as you push so it is never revisited.
- Level semantics: level 0 = the island itself; reaching a `1` while expanding level 0 means the islands are adjacent (impossible per constraints, but the code handles it).
- Time **O(n²)**, space **O(n²)**.

**Edge cases to state:**
- Exactly two islands is guaranteed — so `-1` is unreachable; say that rather than writing an untested path.
- Islands adjacent → 0 flips (defensive).
- Minimum grid is 2×2.
- Do not stop the phase-1 DFS early or you will seed only part of the island and overcount.

**C++ reference:**
```cpp
class Solution {
public:
    int shortestBridge(vector<vector<int>>& grid) {
        static constexpr int DIR4[4][2] = {{-1,0},{1,0},{0,-1},{0,1}};
        int n = grid.size();
        queue<pair<int,int>> q;

        // ---- Phase 1: DFS the FIRST island, repaint to 2, seed the BFS frontier ----
        function<void(int,int)> paint = [&](int r, int c) {
            if (r < 0 || r >= n || c < 0 || c >= n || grid[r][c] != 1) return;
            grid[r][c] = 2;                     // 2 = "mine / already expanded"
            q.push({r, c});                     // EVERY island cell is a BFS source
            for (auto& d : DIR4) paint(r + d[0], c + d[1]);
        };
        bool seeded = false;
        for (int r = 0; r < n && !seeded; ++r)
            for (int c = 0; c < n && !seeded; ++c)
                if (grid[r][c] == 1) { paint(r, c); seeded = true; }

        // ---- Phase 2: multi-source BFS outward; the other island is still marked 1 ----
        int flips = 0;
        while (!q.empty()) {
            int sz = q.size();
            while (sz--) {
                auto [r, c] = q.front(); q.pop();
                for (auto& d : DIR4) {
                    int nr = r + d[0], nc = c + d[1];
                    if (nr < 0 || nr >= n || nc < 0 || nc >= n) continue;
                    if (grid[nr][nc] == 2) continue;        // ours, or water we flipped
                    if (grid[nr][nc] == 1) return flips;    // reached island #2
                    grid[nr][nc] = 2;                       // water: flip and continue
                    q.push({nr, nc});
                }
            }
            ++flips;                                        // one more ring of water
        }
        return -1;   // unreachable given the constraints
    }
};
```

**Dry run:** `[[0,1,0],[0,0,0],[0,0,1]]`
- Phase 1 paints `(0,1)` → 2, queue = `{(0,1)}`.
- flips=0: expand `(0,1)` → water `(0,0)`, `(0,2)`, `(1,1)` flipped and pushed. flips→1.
- flips=1: expand those three → `(1,0)`, `(1,2)`, `(2,1)`? `(1,2)`'s neighbour `(2,2)` is `1` — but that is next level. This level flips `(1,0)`, `(1,2)`, `(2,1)`. flips→2.
- flips=2: expanding `(1,2)` sees `(2,2) == 1` → return **2**.

**Unlocks:** 1568 Min Days to Disconnect Island (island identification + brute-force one flip) · 2146-type (DFS to label, BFS to measure) · any "connect two groups" grid problem → label one group, BFS from all of it.

---

## LC 1631 — Path With Minimum Effort

**Recognize (target <2 min):**
Path cost is **max of edge costs along the path**, not the sum. Two clean attacks, and a strong candidate names both:
- **(A) Binary search on the answer + BFS reachability** — "is there a path where every step's `|Δheight| ≤ limit`?" is monotone in `limit`, so binary search the smallest feasible limit.
- **(B) Dijkstra with `max` instead of `+`** — relax with `cand = max(effortSoFar, |Δh|)`. Dijkstra's correctness only needs the relaxation to be monotone non-decreasing along a path, which `max` is.

**Plan (say aloud before coding):**
- (A) `lo = 0`, `hi = 10^6` (heights ≤ 10⁶ ⇒ max diff < 10⁶). Standard "find first true": `if (feasible(mid)) hi = mid; else lo = mid + 1;`. Cost **O(m·n·log(maxH))** ≈ 20 BFS passes.
- (B) One min-heap pass, **O(m·n·log(m·n))**, with a stale-entry guard `if (e > effort[r][c]) continue;`.
- **The tradeoff, out loud:** Dijkstra is a single pass and asymptotically better, but requires spotting the `max`-relaxation. Binary search is ~20× the work yet strictly easier to get right, and it *generalises*: the moment the feasibility predicate becomes complicated (multiple constraints, a simulation, "at most k of something"), Dijkstra has no state to hang it on but the predicate absorbs it for free. **In an interview: state both, code Dijkstra if you are confident, binary search if you are tired.** Both pass here.

**Edge cases to state:**
- 1×1 grid → **0** (no moves at all).
- All heights equal → 0.
- Answer 0 must be reachable — hence `lo = 0`, not 1.
- Single row/column → answer is just the max adjacent diff (no routing choice).
- `abs()` on `int` heights — no overflow, but say "diffs are bounded by 10⁶".

**C++ reference:**
```cpp
// ---------- (A) binary search on the threshold + BFS reachability ----------
class Solution {
public:
    int minimumEffortPath(vector<vector<int>>& heights) {
        static constexpr int DIR4[4][2] = {{-1,0},{1,0},{0,-1},{0,1}};
        int m = heights.size(), n = heights[0].size();

        // Monotone predicate: reachable(limit) true => reachable(limit+1) true.
        auto reachable = [&](int limit) {
            vector<vector<char>> seen(m, vector<char>(n, 0));
            queue<pair<int,int>> q;
            q.push({0, 0});
            seen[0][0] = 1;
            while (!q.empty()) {
                auto [r, c] = q.front(); q.pop();
                if (r == m - 1 && c == n - 1) return true;
                for (auto& d : DIR4) {
                    int nr = r + d[0], nc = c + d[1];
                    if (nr < 0 || nr >= m || nc < 0 || nc >= n) continue;
                    if (seen[nr][nc]) continue;
                    if (abs(heights[nr][nc] - heights[r][c]) > limit) continue;   // edge too steep
                    seen[nr][nc] = 1;
                    q.push({nr, nc});
                }
            }
            return false;
        };

        int lo = 0, hi = 1'000'000;                 // answer lives in [0, maxHeight]
        while (lo < hi) {                            // find the FIRST feasible limit
            int mid = lo + (hi - lo) / 2;
            if (reachable(mid)) hi = mid;
            else                lo = mid + 1;
        }
        return lo;
    }
};

// ---------- (B) Dijkstra on the MAX edge (single pass) ----------
class SolutionDijkstra {
public:
    int minimumEffortPath(vector<vector<int>>& heights) {
        static constexpr int DIR4[4][2] = {{-1,0},{1,0},{0,-1},{0,1}};
        int m = heights.size(), n = heights[0].size();

        vector<vector<int>> effort(m, vector<int>(n, INT_MAX));
        // min-heap of (effortSoFar, r, c)
        priority_queue<tuple<int,int,int>, vector<tuple<int,int,int>>, greater<>> pq;
        effort[0][0] = 0;
        pq.push({0, 0, 0});

        while (!pq.empty()) {
            auto [e, r, c] = pq.top(); pq.pop();
            if (r == m - 1 && c == n - 1) return e;   // first pop of the target is optimal
            if (e > effort[r][c]) continue;           // stale heap entry (lazy deletion)
            for (auto& d : DIR4) {
                int nr = r + d[0], nc = c + d[1];
                if (nr < 0 || nr >= m || nc < 0 || nc >= n) continue;
                // THE delta from textbook Dijkstra: max, not sum.
                int cand = max(e, abs(heights[nr][nc] - heights[r][c]));
                if (cand < effort[nr][nc]) {
                    effort[nr][nc] = cand;
                    pq.push({cand, nr, nc});
                }
            }
        }
        return 0;   // only reachable for a 1x1 grid
    }
};
```

**Dry run:** `heights = [[1,2,2],[3,8,2],[5,3,5]]`, expected **2**.
- (A) `reachable(1)`: from `(0,0)=1` we may step to `(0,1)=2` (diff 1) but not `(1,0)=3` (diff 2); from `(0,1)` to `(0,2)=2` (diff 0); from `(0,2)` to `(1,2)=2` (diff 0); from `(1,2)` to `(2,2)=5` is diff 3 > 1 → blocked. Not reachable → `lo = 2`.
- `reachable(2)`: same route to `(1,2)`, then `(2,2)` diff 3 still blocked; but `(1,2)→(1,1)=8`? diff 6, no. Alternative: `(0,0)→(1,0)=3` diff 2 ok, `(1,0)→(2,0)=5` diff 2 ok, `(2,0)→(2,1)=3` diff 2 ok, `(2,1)→(2,2)=5` diff 2 ok → **reachable** → `hi = 2`. Converges to **2**.
- (B) Dijkstra pops `(0,0)` at 0, relaxes `(0,1)` to 1 and `(1,0)` to 2; the eventual first pop of `(2,2)` carries `max` = 2.

**Unlocks:** 778 Swim in Rising Water (identical, cost = `max(cellValue)` instead of `|Δ|`) · 2812 Safest Path (maximise the minimum — flip the comparison) · 3286 Safe Walk (budget in the state) · 1102-type Path With Maximum Minimum Value.

---

## Deltas — 20-minute sweep (recognise + name the change, do not write all of them)

For each: state the parent template and the **one** thing that changes. Code the two you feel slowest on.

| LC | Parent | The delta |
|---|---|---|
| **305** Number of Islands II | 200 | Land appears **incrementally**, so you cannot re-flood after each addition. Switch to **union-find** over `r*n + c`: on `addLand`, `++count`, then for each of the 4 neighbours that is already land, `if (unite(...)) --count`. Push `count` after every operation. Guard against duplicate `addLand` on the same cell. O(k·α). |
| **1254** Number of Closed Islands | 130 + 200 | 130's border kill, then 200's count. Flood every `0` reachable from the border and mark it unusable, then count the remaining `0`-components. Values are inverted vs 200 (`0` = land here) — read the statement twice. |
| **286** Walls and Gates | 542 | Multi-source BFS seeded from every **gate** (`0`); walls (`-1`) are hard blockers; empty rooms are `INT_MAX` and act as the "unvisited" marker, so `if (rooms[nr][nc] != INT_MAX) continue;`. Return type is `void` — mutate in place. |
| **778** Swim in Rising Water | 1631 | Path cost = `max(cell height)` on the path rather than `max |Δ|`. Both 1631 solutions transfer verbatim: binary search `t` + BFS over cells with `height ≤ t`, or Dijkstra relaxing with `max(e, grid[nr][nc])`. Start value is `grid[0][0]`, not 0. |
| **2812** Find the Safest Path in a Grid | 542 + 1631 | Two phases. (1) Multi-source BFS from **all thieves** → per-cell safeness distance. (2) Maximise the minimum safeness along a path: binary search the threshold + BFS, or a **max-heap** Dijkstra relaxing with `min(safeSoFar, safeness[nxt])`. Answer is bounded by `safeness[0][0]` and `safeness[n-1][n-1]`. |
| **1559** Detect Cycles in 2D Grid | 200 | Flood fill per same-letter component, but pass the **parent cell** down and skip it: if you reach an already-visited same-letter cell that is not your parent, a cycle exists. (Only skip the immediate parent, not "any visited cell".) Union-find alternative: `unite` right/down neighbours of equal value; a `unite` that returns false = cycle. |
| **1391** Check if There is a Valid Path in a Grid | 200/BFS | The graph is not "all 4 neighbours" — each street `1..6` exposes a fixed set of open directions. Build `openDirs[7]` once, then move `cur → nxt` only if **both** agree (I open toward you *and* you open back toward me). After that it is a plain BFS/DFS from `(0,0)` to `(m-1,n-1)`. The mutual-consent check is the whole problem. |
| **3286** Find a Safe Walk Through a Grid | 1091 + 1631 | State is `(r, c, healthLeft)` — a cell can be worth revisiting with more health. Cleanest: **0-1 BFS** with a `deque` (cost 0 for a safe cell → `push_front`, cost 1 for an unsafe cell → `push_back`), or Dijkstra on damage taken. Keep `bestHealth[r][c]` and only continue when you arrive strictly healthier. Must finish with `health ≥ 1`, not `≥ 0`. |

---

## 60-second recap

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ DAY 11 — GRID BFS/DFS                                                        │
├──────────────────────────────────────────────────────────────────────────────┤
│ DECIDE IN 30 SECONDS                                                         │
│   count / area / connectivity ............ DFS flood fill      (200, 695)     │
│   "not touching the border" .............. flood FROM the border, invert      │
│                                            (130, 1254, 1020, 417 ×2)         │
│   min steps, unweighted .................. BFS, level counting  (994, 1091)   │
│   per-cell nearest-source distance ....... BFS, distance array  (542, 286)    │
│   two groups, connect them ............... DFS to label one, BFS from all     │
│                                            of it               (934)          │
│   cost = MAX (or MIN) edge on the path ... binary search + BFS, OR Dijkstra   │
│                                            with max/min relax  (1631, 778,    │
│                                            2812)                              │
│                                                                              │
│ THE THREE INVARIANTS                                                         │
│   1. bounds check BEFORE reading the cell                                    │
│   2. mark on ENTRY (DFS) / on PUSH (BFS) — never on pop                      │
│   3. seed ALL sources before the BFS loop starts                             │
│                                                                              │
│ TOP BUGS TO PRE-EMPT                                                         │
│   • 994: fresh == 0 up front returns 0 (not -1, not 1)                       │
│   • 1091: check BOTH endpoints; path length counts CELLS → starts at 1        │
│   • 130: you need a THIRD symbol ('#'), two are not enough                   │
│   • 417: climb uphill with >=, equal heights flow both ways                   │
│   • 1631: relax with max(), not +; lo = 0 so effort 0 is reachable            │
│   • 200 uses char '1', 695 uses int 1 — the copy-paste trap                   │
│                                                                              │
│ COMPLEXITY: every problem today is O(m·n) except 1631                        │
│   (O(m·n·log maxH) binary-searched, or O(m·n·log m·n) Dijkstra).              │
│ Log recognition time + dry-run bugs in PROGRESS.md. AGAIN pile → D12 warm-up. │
└──────────────────────────────────────────────────────────────────────────────┘
```
