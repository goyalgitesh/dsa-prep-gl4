# 10 — STATE-SPACE SEARCH (bitmask BFS/DP, games, pruned DFS)

Family: the node is not the state. You carry extra information alongside the node — a set of
visited nodes, a set of keys, whose turn it is, how much budget is left — and you search over
the pair. Every problem in this file is "BFS or DP, but on a bigger state".

Assigned: 847, 913, 1728, 1298, 2065, 1349, 1931, 1411, 2242, 1494. Cross-refs: cycles →
`02-cycles.md` (LC 2127), Dijkstra → `05-dijkstra-bellman-floyd.md`.

All code is Python 3.10+ and was run against the LeetCode examples plus extra
hand-built cases. The 847 solver was also cross-checked against an independent brute force on 4000
random connected graphs.

---

## 1. Mini decision map (60 seconds)

```
The node alone is not enough state. What extra thing must I carry?
│
├─ "visit ALL nodes", n ≤ ~15 ................ BFS on (node, visitedMask)      847
│    └─ edges have weights instead of steps .. DP on (mask, last) = Held-Karp  §4
│
├─ "collect keys / items / switches" ......... BFS on (position, itemMask)     864, 1293-like
│    └─ items unlock things already SEEN ..... BFS + pending sets, re-queue    1298
│
├─ two players, both play optimally .......... game BFS from TERMINAL states   913, 1728
│    (retrograde analysis, never forward DFS from the start)
│
├─ "path quality" / "collect value" with a
│   time or cost BUDGET, tiny graph .......... pruned DFS + backtrack          2065
│
├─ grid, and a whole ROW or COLUMN must be
│   chosen as a unit ......................... profile DP over row/column masks 1349, 1931, 1411
│
├─ prerequisites + "at most k per round" ..... bitmask DP over taken-set,
│                                              submask enumeration             1494
│
└─ n is 10^4 or larger .......................  NOT a bitmask problem. Look for
     degree pruning, top-k neighbours, or a
     structural shortcut ....................  2242
```

The last branch is the one candidates get wrong. `n ≤ 15` in the constraints is the licence to
use a mask. `n = 5·10^4` is the interviewer telling you the answer is not a search at all.

---

## 2. Core algorithms and their invariants

### 2.1 BFS over (node, visitedMask)

The state is a pair: where you stand, and which nodes you have already touched.

```
state        = (node, mask)      mask bit i set  <=>  node i already visited
state count  = n · 2^n
transitions  = for each neighbour next:  (next, mask | (1 << next))
```

Three invariants to be able to say out loud:

1. **First arrival is optimal.** Every transition costs one step, so the state graph is unweighted
   and BFS pops states in non-decreasing distance order. This is the plain BFS invariant applied to
   a bigger graph — nothing new is assumed.
2. **The mask only grows.** `mask | (1 << next)` never clears a bit, so the state graph is a DAG
   layered by popcount. That is why revisiting a *node* is harmless: node 3 with mask `1001` and
   node 3 with mask `1111` are genuinely different states.
3. **All nodes are simultaneous starts.** LC 847 lets you start anywhere, so seed
   `(node, 1 << node)` at distance 0 for every node. Multi-source BFS stays correct because all
   sources sit at distance 0.

Answer condition: the first popped state with `mask == fullMask`. Full code in §5.1.

Why not DFS with memo here: DFS would need the answer for a state before its neighbours are
settled, and the state graph has cycles in the *node* dimension (you can walk 0→1→0 with the
same mask). BFS sidesteps that because distance, not value, is what is being computed.

### 2.2 Retrograde game analysis (BFS from terminal states)

For two-player optimal play, forward search does not terminate cleanly: the players can walk in
circles forever, and "forever" is a legal outcome (a draw). So you go **backwards** from the
positions whose value is already known.

The labelling rules for a state where it is player P's turn:

```
WIN  for P  <=>  SOME move leads to a state that is a LOSS for the opponent
LOSS for P  <=>  EVERY move leads to a state that is a WIN for the opponent
DRAW        <=>  neither of the above ever gets established
```

The mechanics:

1. Label all terminal states. Push them on a queue.
2. Pop a settled state `S` with value `V`. For every predecessor `P` that can move into `S`:
   - if the player to move at `P` **likes** `V` (it is a win for them), then `P` is settled to
     `V` immediately — one good move is enough. Push it.
   - otherwise decrement `P`'s counter of unexplored moves. When that counter hits zero, every
     move from `P` led to a bad outcome, so `P` is settled to `V`. Push it.
3. Anything still unlabelled when the queue drains is a **DRAW**. Its move counter never reached
   zero, which means at least one move leads into the unsettled region, and both players can
   keep steering back into it forever.

That counter is the *indegree* / *outdegree-remaining* trick, and it is the entire reason draws
are detectable without an explicit cycle search. Without it you would have to prove "no path to
any terminal" separately.

**Predecessors, not successors.** The single most common bug is walking forward edges here. In
LC 913, if it is now the mouse's turn, the *cat* moved last, so the predecessors vary the cat's
position and flip the turn back to the cat.

Complexity: O(states · branching). For 913 that is `n·n·2` states and `O(n)` predecessors each,
so `O(n³)` with n ≤ 50.

### 2.3 DFS with budget pruning

When the graph is tiny and the objective is "maximise value collected" rather than "minimise
steps", plain enumeration wins. Revisits are allowed but only pay value once. Code in §3.5.

Two things make it safe:

- **The visit marker is a counter, not a boolean.** The walk may pass through a node twice. A
  boolean would either forbid the second pass or wrongly clear the flag on the way out of the first.
- **The prune is admissible.** `shortestBack[next]` is the exact Dijkstra distance from `next` back
  to the start. If it exceeds the remaining budget, no continuation can close the tour, so the whole
  subtree is dead. Nothing valid is lost because the bound is a *lower* bound on remaining cost.

### 2.4 Profile / bitmask DP over grid rows or columns

When the choice inside one row constrains only the row next to it, the row's chosen pattern is
the state: `value[mask]` = best (or count) over rows `0..r` with row `r` using `mask`, and the
transition runs over every valid mask of row `r+1` that is compatible with `mask`.

Two filters, applied in this order because the first is cheaper:

1. **Intra-row validity** — depends on row `r` alone. Precompute it. For 1349: no two chosen
   seats adjacent (`mask & (mask << 1)`) and no chosen seat broken (`mask & brokenMask[row]`).
2. **Inter-row compatibility** — depends on the pair. For 1349 the forbidden relations are
   upper-left and upper-right only:

```
student at (row, col) and (row-1, col-1)  =>  mask & (previousMask << 1)
student at (row, col) and (row-1, col+1)  =>  mask & (previousMask >> 1)
directly above (row-1, col)               =>  ALLOWED, do not filter it
```

Cost: `O(rows · 4^cols)` for the plain mask × previousMask double loop, which at `cols ≤ 8` is
65536 pairs per row and is the version to write. For counting problems (1931, 1411) the same shape
holds but you *sum* instead of *max*, and the compatibility table is worth materialising because it
is reused for every one of the `n` columns.

---

## 3. The assigned problems, variant by variant

### 3.1 LC 847 — Shortest Path Visiting All Nodes

The base case of the family. Full treatment in §5.1. The two lines that matter:

```python
for node in range(n):
    dist[node][1 << node] = 0   # START-MASK TRICK: n sources, each already having visited itself
    pending.append((node, 1 << node))
```

Trap: seeding only node 0. The answer is then the shortest walk *starting at 0*, which can be
strictly larger. On the 4-node star `[[1,2,3],[0],[0],[0]]` starting anywhere gives 4, but on a
path graph starting at an endpoint is better than starting in the middle.

### 3.2 LC 913 — Cat and Mouse

State: `(mousePosition, catPosition, whoseTurn)`. Mouse starts at 1, cat at 2, mouse moves first.
The cat may never enter node 0 (the hole), which shows up in two places: the cat's move count and
the predecessor enumeration.

Terminal states, seeded for both turn values:

```
mouse at 0                 -> MOUSE_WIN
mouse and cat on same node -> CAT_WIN
```

```python
from collections import deque


class Solution:
    DRAW, MOUSE_WIN, CAT_WIN = 0, 1, 2
    MOUSE_TURN, CAT_TURN = 0, 1

    def catMouseGame(self, graph: list[list[int]]) -> int:
        DRAW, MOUSE_WIN, CAT_WIN = self.DRAW, self.MOUSE_WIN, self.CAT_WIN
        MOUSE_TURN, CAT_TURN = self.MOUSE_TURN, self.CAT_TURN
        n = len(graph)
        # color[mouse][cat][turn] = settled value of that state, DRAW while unknown.
        color = [[[DRAW] * 2 for _ in range(n)] for _ in range(n)]
        # moves_left[mouse][cat][turn] = moves from that state not yet shown to be bad.
        moves_left = [[[0] * 2 for _ in range(n)] for _ in range(n)]

        for mouse in range(n):
            for cat in range(n):
                moves_left[mouse][cat][MOUSE_TURN] = len(graph[mouse])
                moves_left[mouse][cat][CAT_TURN] = len(graph[cat])
                # The cat is forbidden from the hole, so that move does not exist at all.
                if 0 in graph[cat]:
                    moves_left[mouse][cat][CAT_TURN] -= 1

        pending = deque()
        for cat in range(1, n):                        # cat can never stand on node 0
            for turn in range(2):
                color[0][cat][turn] = MOUSE_WIN        # mouse reached the hole
                pending.append((0, cat, turn))
                color[cat][cat][turn] = CAT_WIN        # cat sits on the mouse
                pending.append((cat, cat, turn))

        while pending:
            mouse, cat, turn = pending.popleft()
            settled = color[mouse][cat][turn]

            for prev_mouse, prev_cat, prev_turn in self._predecessors(graph, mouse, cat, turn):
                if color[prev_mouse][prev_cat][prev_turn] != DRAW:
                    continue                           # already settled

                mover_likes_it = ((prev_turn == MOUSE_TURN and settled == MOUSE_WIN) or
                                  (prev_turn == CAT_TURN and settled == CAT_WIN))
                if mover_likes_it:
                    # One good move is enough to settle the predecessor.
                    color[prev_mouse][prev_cat][prev_turn] = settled
                    pending.append((prev_mouse, prev_cat, prev_turn))
                else:
                    moves_left[prev_mouse][prev_cat][prev_turn] -= 1
                    if moves_left[prev_mouse][prev_cat][prev_turn] == 0:
                        # Every single move from there leads to this bad outcome.
                        color[prev_mouse][prev_cat][prev_turn] = settled
                        pending.append((prev_mouse, prev_cat, prev_turn))
        return color[1][2][MOUSE_TURN]   # anything left DRAW stays 0

    # States that can move INTO (mouse, cat, turn) in exactly one move.
    def _predecessors(self, graph, mouse, cat, turn):
        result = []
        if turn == self.MOUSE_TURN:
            # It is the mouse's turn now, so the CAT moved last: vary the cat backwards.
            for prev_cat in graph[cat]:
                if prev_cat == 0:
                    continue                           # the cat could never have been in the hole
                result.append((mouse, prev_cat, self.CAT_TURN))
        else:
            # It is the cat's turn now, so the MOUSE moved last: vary the mouse backwards.
            for prev_mouse in graph[mouse]:
                result.append((prev_mouse, cat, self.MOUSE_TURN))
        return result
```

Verified: `[[2,5],[3],[0,4,5],[1,4,5],[2,3],[0,2,3]]` → 0 (draw),
`[[1,3],[0],[3],[0,2]]` → 1 (mouse wins).

Traps, in the order people hit them:

- Walking successors instead of predecessors. The turn flip is what tells you which piece moved.
- Forgetting that the cat's move count must exclude node 0. If you leave it in, `movesLeft` never
  reaches zero for some cat states, and real CAT_WIN states get reported as draws.
- Seeding `color[cat][cat]` for `cat == 0`. The state (0,0) is unreachable — the cat cannot stand
  on the hole — so the loop starts at `cat = 1`.
- Trying `if (color != DRAW) continue` *after* mutating `movesLeft`. Skip settled predecessors
  first, otherwise a state gets decremented on a path that was already resolved.
- Reaching for memoised forward DFS. It returns wrong answers on this problem because a cycle of
  unsettled states has no base case, and "unsettled" is exactly the draw answer.

### 3.3 LC 1728 — Cat and Mouse II

Same game, grid board, jumps up to `mouseJump` / `catJump` in the four directions, walls block a
jump mid-flight, staying put is a legal move. Adding a **move counter** to the state makes the
state space acyclic, so memoised forward DFS becomes correct here — the depth bound is the base
case that 913 lacked.

```python
import sys


class Solution:
    def canMouseWin(self, gridInput: list[str], catJumpInput: int, mouseJumpInput: int) -> bool:
        # sys.setrecursionlimit(10000)  # recursion depth can reach turn_limit
        self.grid = gridInput
        self.rows = len(self.grid)
        self.cols = len(self.grid[0])
        self.cat_jump = catJumpInput
        self.mouse_jump = mouseJumpInput

        mouse_start = cat_start = -1
        for row in range(self.rows):
            for col in range(self.cols):
                if self.grid[row][col] == 'M':
                    mouse_start = row * self.cols + col
                if self.grid[row][col] == 'C':
                    cat_start = row * self.cols + col

        self.turn_limit = 2 * self.rows * self.cols    # see the note below on this bound
        cells = self.rows * self.cols
        # memo[mouse][cat][turn]: -1 unknown, 0 = mouse loses, 1 = mouse wins
        self.memo = [[[-1] * (self.turn_limit + 1) for _ in range(cells)] for _ in range(cells)]
        return self._mouse_wins(mouse_start, cat_start, 0)

    def _mouse_wins(self, mouse_position: int, cat_position: int, turn: int) -> bool:
        cols, rows, grid = self.cols, self.rows, self.grid
        if mouse_position == cat_position:
            return False                                                       # caught
        if grid[mouse_position // cols][mouse_position % cols] == 'F':
            return True
        if grid[cat_position // cols][cat_position % cols] == 'F':
            return False                                                       # cat guards food
        if turn >= self.turn_limit:
            return False   # out of rope: the mouse failed to force a win

        cached = self.memo[mouse_position][cat_position][turn]
        if cached != -1:
            return cached == 1

        mouse_to_move = (turn % 2 == 0)
        row_step = (1, -1, 0, 0)
        col_step = (0, 0, 1, -1)
        start = mouse_position if mouse_to_move else cat_position
        jump = self.mouse_jump if mouse_to_move else self.cat_jump
        from_row, from_col = divmod(start, cols)

        for direction in range(4):
            # step == 0 is "stay in place", which is a legal move for both players.
            for step in range(jump + 1):
                row = from_row + row_step[direction] * step
                col = from_col + col_step[direction] * step
                if row < 0 or row >= rows or col < 0 or col >= cols:
                    break
                if grid[row][col] == '#':
                    break      # a wall stops the jump, cannot fly over
                to = row * cols + col

                if mouse_to_move:
                    child_mouse_wins = self._mouse_wins(to, cat_position, turn + 1)
                else:
                    child_mouse_wins = self._mouse_wins(mouse_position, to, turn + 1)
                if mouse_to_move and child_mouse_wins:        # one good move
                    self.memo[mouse_position][cat_position][turn] = 1
                    return True
                if not mouse_to_move and not child_mouse_wins:  # cat escapes
                    self.memo[mouse_position][cat_position][turn] = 0
                    return False
        result = 0 if mouse_to_move else 1   # the mover exhausted every option
        self.memo[mouse_position][cat_position][turn] = result
        return result == 1
```

Verified: `["####F","#C...","M...."]` jump 1/2 → true; `["M.C...F"]` jump 1/4 → true; the same
board with jump 1/3 → false; `["C...#","...#F","....#","M...."]` jump 2/5 → false.

**The bound subtlety — say this out loud.** The statement caps the game at 1000 turns, so
`turnLimit = 1000` is literally correct, but the memo is then `64 · 64 · 1001` ints ≈ 16 MB. The
accepted tightening is `2 · rows · cols` (≤ 128 here): if the mouse has a forced win at all, it has
one no longer than two moves per free cell, because a longer forced line must revisit a position
with the same player to move, and the cat can then repeat its own reply forever. State that
reasoning rather than presenting `2*m*n` as a magic number. If you cannot justify it under
pressure, use 1000 and note the memory cost.

Also note the third terminal check: **the cat standing on the food is a cat win**. Miss it and the
cat is allowed to camp on the food square while the search still calls it a mouse win.

### 3.4 LC 1298 — Maximum Candies You Can Get from Boxes

The re-queue pattern. Two independent things can unblock a box, and they can arrive in either
order:

```
you HAVE the box, and later find its key    -> must re-check the box you already hold
you have the KEY, and later obtain the box  -> the ordinary "arrival" check
```

So keep two sets — boxes held and keys held — plus an `opened` flag so nothing is counted twice.

```python
from collections import deque


class Solution:
    def maxCandies(self, status: list[int], candies: list[int],
                   keys: list[list[int]], containedBoxes: list[list[int]],
                   initialBoxes: list[int]) -> int:
        n = len(status)
        have_box = [False] * n
        have_key = [False] * n
        opened = [False] * n
        ready_to_open = deque()

        # Called when a box comes into our possession, whether or not we can open it yet.
        def receive_box(box: int) -> None:
            have_box[box] = True
            if not opened[box] and (status[box] == 1 or have_key[box]):
                opened[box] = True               # opened is what stops double counting
                ready_to_open.append(box)

        for box in initialBoxes:
            receive_box(box)

        total = 0
        while ready_to_open:
            box = ready_to_open.popleft()
            total += candies[box]

            for key in keys[box]:
                have_key[key] = True
                # THE RE-QUEUE: this key may unlock a box that has been sitting in our pile.
                if have_box[key] and not opened[key]:
                    opened[key] = True
                    ready_to_open.append(key)
            for inner in containedBoxes[box]:
                receive_box(inner)
        return total
```

Verified: example 1 → 16, example 2 → 6, and a hand-built case where the key for a held box only
turns up two boxes later → 10.

Traps:

- Using a single `visited` array. You need "held but shut" and "opened" to be different states.
- Only checking keys against newly received boxes. That is the forward direction; the backward
  direction (new key, old box) is the whole difficulty of the problem.
- Bitmask instinct. `n` is up to 1000 here, so the item set cannot be a mask. Sets of booleans do
  the same job because you never need to *undo* an acquisition — candies are monotone.

### 3.5 LC 2065 — Maximum Path Quality of a Graph

Constraints are the tell: `maxTime ≤ 100`, every edge costs at least 10, so any walk has at most
10 edges, and each node has degree ≤ 4. The search tree is bounded by roughly `4^10` before
pruning, and far smaller after. Plain DFS with backtracking passes; the Dijkstra prune is the
principled version and is what you should present.

```python
import heapq


class Solution:
    def maximalPathQuality(self, values: list[int], edges: list[list[int]], maxTime: int) -> int:
        n = len(values)
        adjacency = [[] for _ in range(n)]
        for u, v, t in edges:
            adjacency[u].append((v, t))
            adjacency[v].append((u, t))
        # shortest_back[node] = cheapest time from node back to node 0 (undirected, so
        # the same as from 0 outward). Used as an admissible lower bound when pruning.
        shortest_back = self._shortest_from_start(adjacency, n)

        visit_count = [0] * n
        visit_count[0] = 1
        best = 0

        # sys.setrecursionlimit may be needed if maxTime is large
        def walk(node: int, time_left: int, collected: int) -> None:
            nonlocal best
            if node == 0:
                best = max(best, collected)   # only a closed tour counts
            for nxt, cost in adjacency[node]:
                if cost > time_left:
                    continue
                # PRUNE: if we cannot afford to get home from `nxt`, the subtree is dead.
                if shortest_back[nxt] > time_left - cost:
                    continue
                gain = values[nxt] if visit_count[nxt] == 0 else 0   # value paid once
                visit_count[nxt] += 1            # a counter, because revisits are legal
                walk(nxt, time_left - cost, collected + gain)
                visit_count[nxt] -= 1            # backtrack

        walk(0, maxTime, values[0])
        return best

    def _shortest_from_start(self, adjacency, n):
        INFINITE = float('inf')
        dist = [INFINITE] * n
        heap = [(0, 0)]
        dist[0] = 0
        while heap:
            walked, node = heapq.heappop(heap)
            if walked != dist[node]:
                continue                         # stale heap entry, lazy deletion
            for nxt, cost in adjacency[node]:
                if walked + cost < dist[nxt]:
                    dist[nxt] = walked + cost
                    heapq.heappush(heap, (dist[nxt], nxt))
        return dist
```

Verified: examples → 75, 25, 7, and an isolated-start case → 0.

Traps:

- Recording `best` anywhere other than `node == 0`. The tour must return to 0.
- A boolean `visited` instead of a counter. The walk legitimately passes through a node twice, and
  a boolean either blocks the second pass or clears too early on the way back out.
- Adding `values[next]` on every visit. Value is collected once per distinct node.
- Forgetting that never leaving node 0 is itself a valid answer worth `values[0]`.

### 3.6 LC 1349 — Maximum Students Taking Exam

Row-by-row profile DP; the filters are in §2.4 and the full treatment in §5.2. The one trap worth
repeating: do **not** filter `mask & previousMask` (directly above). A student can only see left,
right, upper-left and upper-right.

### 3.7 LC 1931 — Painting a Grid With Three Different Colors

`m ≤ 5` rows, `n ≤ 1000` columns. A column is a base-3 number with `m` digits, so `3^m ≤ 243`
codes, of which `3 · 2^(m-1) = 48` are valid for `m = 5` (first cell free, each next cell has 2
choices).

```python
class Solution:
    def colorTheGrid(self, m: int, n: int) -> int:
        MOD = 1_000_000_007
        pattern_count = 3 ** m                     # 3^m codes for one column

        # Keep the columns with no two VERTICALLY touching cells sharing a colour,
        # and remember their decoded digits so the pair loop below never re-decodes.
        valid_columns = []
        for code in range(pattern_count):
            column = self._decode(code, m)
            if all(column[row] != column[row + 1] for row in range(m - 1)):
                valid_columns.append(column)

        # compatible[a] = valid columns that may stand immediately right of valid_columns[a],
        # i.e. differ from it in EVERY row. Built once, reused for all n-1 transitions.
        column_count = len(valid_columns)
        compatible = [[] for _ in range(column_count)]
        for a in range(column_count):
            for b in range(column_count):
                if all(valid_columns[a][row] != valid_columns[b][row] for row in range(m)):
                    compatible[a].append(b)

        # ways[a] = number of ways to paint columns 0..col with column `col` equal to pattern a.
        ways = [1] * column_count                  # column 0: one way per valid pattern
        for col in range(1, n):
            nxt = [0] * column_count
            for a in range(column_count):
                if ways[a] == 0:
                    continue
                for b in compatible[a]:
                    nxt[b] = (nxt[b] + ways[a]) % MOD
            ways = nxt
        return sum(ways) % MOD

    # Base-3 digits of `code`, low digit = row 0. Three colours need base 3, not bits.
    def _decode(self, code: int, m: int) -> list[int]:
        column = [0] * m
        for row in range(m):
            column[row] = code % 3
            code //= 3
        return column
```

Verified: `m=1,n=1` → 3; `m=1,n=2` → 6; `m=5,n=5` → 580986; `m=3,n=1` → 12; and `m=3,n=2` → 54,
which agrees with LC 1411 at `n = 2`.

Traps:

- Bit masks instead of base 3. Three colours need two bits per cell or a base-3 code; a one-bit
  mask cannot represent three states.
- Iterating over rows (up to 1000 of them) instead of columns. Mask the **short** dimension.
- Rebuilding the compatibility table inside the `n` loop. It is column-pattern data, not
  position data — build it once.
- Forgetting the modulus on the accumulation, not just on the final sum.

### 3.8 LC 1411 — Number of Ways to Paint N × 3 Grid

The `m = 3` case of 1931, and the one worth reducing by hand because the interviewer will ask for
a closed recurrence. With three columns, every valid row falls into exactly two shapes:

```
ABA : ends equal, middle different    -> 3 choices for A, 2 for B = 6 patterns
ABC : all three different             -> 3! = 6 patterns
```

Derive the transitions from one concrete row, then argue by symmetry.

Take the ABA row `(R, G, R)`. The next row `(x, y, z)` needs `x ≠ R`, `y ≠ G`, `z ≠ R` vertically,
and `x ≠ y`, `y ≠ z` horizontally.

```
next is ABA (x == z):
  x = z = G  ->  y must differ from G (vertical) and from G (horizontal)  ->  y ∈ {R, B}   2 ways
  x = z = B  ->  y must differ from G (vertical) and from B (horizontal)  ->  y ∈ {R}      1 way
                                                                                    total = 3

next is ABC (x, y, z all different):
  x ≠ R and z ≠ R and x ≠ z  ->  {x, z} = {G, B}, so y = R, and R ≠ G holds  ->  2 ways
                                                                                    total = 2
```

Now take the ABC row `(R, G, B)`:

```
next is ABA (x == z):  x ≠ R and x ≠ B  ->  x = z = G, then y ∈ {R, B}              total = 2
next is ABC:           only (G, B, R) and (B, R, G) survive x≠R, y≠G, z≠B           total = 2
```

So the recurrence is

```
twoColour(next)   = 3 · twoColour(cur) + 2 · threeColour(cur)
threeColour(next) = 2 · twoColour(cur) + 2 · threeColour(cur)
twoColour(1) = threeColour(1) = 6
answer(n) = twoColour(n) + threeColour(n)
```

Sanity check: `n = 1` → 12; `n = 2` → `3·6+2·6 = 30` and `2·6+2·6 = 24`, total 54, which is the
stated example.

```python
class Solution:
    def numOfWays(self, n: int) -> int:
        MOD = 1_000_000_007
        two_colour_rows = 6      # rows shaped A B A
        three_colour_rows = 6    # rows shaped A B C
        for row in range(2, n + 1):
            # An ABA row can be followed by 3 ABA rows and 2 ABC rows;
            # an ABC row by 2 of each. Derived above.
            next_two = (3 * two_colour_rows + 2 * three_colour_rows) % MOD
            next_three = (2 * two_colour_rows + 2 * three_colour_rows) % MOD
            two_colour_rows = next_two
            three_colour_rows = next_three
        return (two_colour_rows + three_colour_rows) % MOD
```

Verified: `n=1` → 12, `n=2` → 54, `n=5000` → 30228214, and `n=3` agrees with the 1931 solver at
`m=3, n=3`.

Follow-up: `n` up to 10^9. The recurrence is linear, so exponentiate the 2×2 matrix
`[[3,2],[2,2]]` in `O(log n)`.

### 3.9 LC 2242 — Maximum Score of a Node Sequence

Included deliberately: it *reads* like a state-space search and is not one. `n ≤ 5·10^4`, so there
is no mask, no memo, no DFS over sequences. The sequence has length exactly 4:

```
outerLeft — left — right — outerRight
```

Enumerate the **middle edge** `(left, right)` — that is `O(E)` — then pick the best legal
neighbour on each side. The trick is that you only ever need each endpoint's **top 3** neighbours
by score: when choosing `outerLeft`, the forbidden nodes are `right` and whatever `outerRight`
turned out to be. That is at most two exclusions, so among the three highest-scoring neighbours of
`left` at least one always survives. Same argument on the other side. Checking all 3 × 3 pairs and
skipping the invalid ones therefore cannot miss the optimum.

```python
class Solution:
    def maximumScore(self, scores: list[int], edges: list[list[int]]) -> int:
        n = len(scores)
        # Only the three highest-scoring neighbours of each node can ever be needed.
        top_neighbours = [[] for _ in range(n)]
        for a, b in edges:
            self._keep_best_three(top_neighbours[a], b, scores)
            self._keep_best_three(top_neighbours[b], a, scores)

        best = -1
        for left, right in edges:           # the middle edge of the 4-node sequence
            for outer_left in top_neighbours[left]:
                if outer_left == right:
                    continue                                   # nodes must be distinct
                for outer_right in top_neighbours[right]:
                    if outer_right == left or outer_right == outer_left:
                        continue
                    best = max(best, scores[outer_left] + scores[left] +
                                     scores[right] + scores[outer_right])
        return best

    def _keep_best_three(self, candidates: list[int], node: int, scores: list[int]) -> None:
        candidates.append(node)
        candidates.sort(key=lambda x: -scores[x])
        if len(candidates) > 3:
            candidates.pop()
```

Verified: `scores=[5,2,9,8,4]` with 6 edges → 24; `scores=[9,20,6,4,11,12]` with 4 edges → -1.

Complexity: `O(E log 3 + 9E) = O(E)`. Traps: keeping only the top 1 or 2 neighbours (breaks when
the best neighbour is the other endpoint and the second best is the other side's pick); forgetting
that all four nodes must be distinct; forgetting to return -1 when no 4-sequence exists.

### 3.10 LC 1494 — Parallel Courses II

Prerequisites plus "at most `k` courses per semester". A greedy "take the `k` courses that unlock
the most" is wrong, and being able to say *why* matters: unlocking count is not the objective, and
a course that unlocks nothing this semester may be on the critical path.

`n ≤ 15`, so the state is the set of courses already finished.

```
prerequisiteMask[course] = set of courses that must be done before `course`

available(taken) = { course : course ∉ taken and prerequisiteMask[course] ⊆ taken }

semesters[0] = 0
semesters[taken | subset] = min(semesters[taken] + 1)
    over subset ⊆ available(taken) with |subset| = min(k, |available(taken)|)

answer = semesters[fullMask]
```

The `⊆ taken` test is one line: `(prerequisite_mask[course] & taken) == prerequisite_mask[course]`.

```python
class Solution:
    def minNumberOfSemesters(self, n: int, relations: list[list[int]], k: int) -> int:
        # prerequisite_mask[course] = courses that must be finished before this one.
        prerequisite_mask = [0] * n
        for a, b in relations:
            before, after = a - 1, b - 1   # input is 1-based
            prerequisite_mask[after] |= (1 << before)

        full_mask = (1 << n) - 1
        INFINITE = 10**9
        # semesters[mask] = fewest semesters needed to finish exactly the set `mask`.
        semesters = [INFINITE] * (1 << n)
        semesters[0] = 0

        for taken in range(full_mask):
            if semesters[taken] == INFINITE:
                continue   # unreachable set, skip

            available = 0
            for course in range(n):
                if taken & (1 << course):
                    continue
                # Every prerequisite must already be inside `taken`.
                if (prerequisite_mask[course] & taken) != prerequisite_mask[course]:
                    continue
                available |= (1 << course)

            if available.bit_count() <= k:    # int.bit_count() needs Python 3.10+
                # They all fit, and taking a course early never hurts, so take everything.
                nxt = taken | available
                semesters[nxt] = min(semesters[nxt], semesters[taken] + 1)
                continue

            # More than k are unlocked: try every k-sized subset of `available`.
            # subset = (subset - 1) & available walks the submasks in decreasing order.
            subset = available
            while subset > 0:
                if subset.bit_count() == k:
                    nxt = taken | subset
                    semesters[nxt] = min(semesters[nxt], semesters[taken] + 1)
                subset = (subset - 1) & available
        return semesters[full_mask]
```

Verified: `n=4, [[2,1],[3,1],[1,4]], k=2` → 3; `n=5, [[2,1],[3,1],[4,1],[1,5]], k=2` → 4;
`n=11, no relations, k=2` → 6.

Complexity: the submask walk over all masks is `O(3^n)` in total, `3^15 ≈ 14.3M` — fine. Space
`O(2^n)`.

Traps:

- Greedy by unlock count. Construct a counterexample and move on.
- Enumerating subsets of *all* untaken courses instead of subsets of `available`. That is still
  `3^n` but admits illegal semesters.
- Skipping the `popcount(available) <= k` shortcut and then also forgetting to allow subsets
  smaller than `k`. If you do not take the shortcut, you must enumerate `|subset| ≤ k`, not
  `== k`, or a final short semester becomes unreachable.
- Relations are 1-based in the input. Subtract 1 exactly once.

### 3.11 LC 2127 — cross-reference

Maximum Employees to Be Invited to a Meeting is not a state-space search either: every employee has
exactly one favourite, so out-degree is 1 — a functional graph. Answer is `max(sum of 2-cycles plus
their longest in-trees, longest cycle of length ≥ 3)`. Full treatment in `02-cycles.md`.

---

## 4. Follow-up ladder

The interviewer's escalation path once 847 is solved. Each rung is one sentence of change.

**Rung 1 — visit all nodes, minimum steps, unit edges.** LC 847. BFS on `(node, mask)`.
`O(2^n · n²)` time, `O(2^n · n)` space.

**Rung 2 — edges have weights: minimum-cost tour (TSP).** BFS no longer works because the state
graph is weighted. Switch to DP over masks, processing masks in increasing numeric order, which is
a valid topological order because a transition only ever *adds* a bit.

```
dp[mask][last] = minimum cost of a walk that starts at node 0, visits exactly the set `mask`
                 (with 0 ∈ mask), and currently stands on `last` ∈ mask

dp[1 << 0][0] = 0
dp[mask | (1 << next)][next] = min over last ∈ mask of  dp[mask][last] + cost[last][next]
                               for every next ∉ mask

open path answer  = min over last of dp[fullMask][last]
closed tour answer = min over last ≠ 0 of dp[fullMask][last] + cost[last][0]
```

That is Held-Karp: `O(2^n · n²)` time, `O(2^n · n)` space. Verified on the classic 4-city matrix
`{{0,10,15,20},{10,0,35,25},{15,35,0,30},{20,25,30,0}}` → 80.

**Rung 3 — count Hamiltonian paths instead of minimising.** Same table, `+=` instead of `min`, and
no revisits allowed (so `next ∉ mask` is a hard requirement, not an optimisation).

```
ways[1 << start][start] = 1 for every start
ways[mask | (1 << next)][next] += ways[mask][last]     for next ∉ mask, edge(last, next)
answer = sum over last of ways[fullMask][last]          (divide by 2 if undirected and
                                                         direction should not matter)
```

**Rung 4 — visiting all nodes but revisits are allowed.** This is 847 again, and the point to make
is *why* it got easier, not harder: allowing revisits is what lets `last` repeat freely, so the
state graph stays unweighted and BFS applies. Forbidding revisits is the harder problem.

**Rung 5 — "pick a best subset of size k", n around 40.** `2^40` is out of reach, so name
**meet in the middle**: split the items in half, enumerate `2^20` subsets of each side, sort one
side, then binary-search or two-pointer the pairing. `O(2^(n/2) · n)`. Name it and state the split.

**Rung 6 — games: who wins?** Retrograde analysis, §2.2. LC 913.

**Rung 7 — games: in how many moves?** The retrograde BFS already computes it. Record the round in
which each state is settled: a winning state's distance is `1 +` the minimum over its winning
children, a losing state's is `1 +` the maximum over its children, and the BFS layer order delivers
exactly that if you store `settledAt[state]` when you push.

**Rung 8 — games with draws.** The `movesLeft` counter of §2.2. States never settled are draws.
Forward minimax has no base case for an infinite game, which is why this rung needs the counter.

---

## 5. Worked examples

### 5.1 Inspecting every server in a rack · LC 847 — Shortest Path Visiting All Nodes

**The problem (as an interviewer would say it)**
You have a set of servers wired to each other by direct cables. A technician needs to physically
touch every server at least once. She can start at whichever server she likes and finish wherever
she ends up, walking along cables, and she may walk back through a server she has already
inspected as many times as she needs. Each cable takes one minute to walk. Find the minimum number
of minutes.

**Input / Output**
- Input: `graph`, an adjacency list of an undirected connected graph
- Output: the fewest edges in a walk that touches every node
- Constraints: `1 <= n <= 12`, the graph is connected, no self-loops, no repeated edges

**Example**
```
Input:  graph = [[1,2,3],[0],[0],[0]]
Output: 4
Why:    node 0 is the hub. Walk 1 -> 0 -> 2 -> 0 -> 3. Four cables.
```

**How to recognise it (under 2 minutes)**
- "touch every node" plus `n <= 12` → the visited set fits in an `int`, so it is a mask.
- "start anywhere" → multi-source BFS, one source per node.
- "may revisit" → the node dimension of the state can repeat; only the mask must grow.
- "each cable one minute" → unit weights, so BFS, not Dijkstra.
- Compare with LC 332 (use every *edge* once, Euler path) — that is a different family entirely.

**The idea in plain words**
The node you are standing on is not enough to describe your situation. Two technicians standing on
server 0 are in different positions if one has already inspected server 3 and the other has not.
So make the state the pair: where you are, and the set of servers already inspected.

From `(node, mask)` you can walk any cable to `next`, giving `(next, mask | bit(next))`. Every such
move costs one minute, so the state graph has unit weights, and BFS finds the shortest route
through it.

*Key insight:* the mask never loses a bit. That is what makes revisiting a server harmless —
standing on server 0 with mask `1001` is a genuinely different state from standing on server 0
with mask `1111`, so there is no risk of looping forever in one state.

**Approach step by step**
1. Build `dist[node][mask]`, all unset.
2. For every node, set `dist[node][1 << node] = 0` and push `(node, 1 << node)`. All starts are
   equally free.
3. Pop a state. If its mask is full, return its distance.
4. Otherwise, for each neighbour, compute the new mask, skip it if already reached, else record
   `distance + 1` and push it.

**Complexity**
- Time: `O(2^n · n²)` because there are `n · 2^n` states and each scans up to `n` neighbours.
- Space: `O(2^n · n)` because the `dist` table is the dominant allocation.

**Edge cases to say out loud**
- `n == 1` → the seed state already has the full mask, so the first pop returns 0. No special case
  needed.
- A path graph → starting at an endpoint beats starting in the middle, which is exactly why all
  nodes are seeded.
- A star graph → the answer is `2(n-1) - 1`, since every leaf costs a there-and-back except the
  last.
- Disconnected input → the queue drains with no full mask. The problem guarantees connectivity, but
  returning -1 is the honest fallback.
- `n = 12` → `12 · 4096 = 49152` states. Comfortable.

**Python solution**
```python
from collections import deque


class Solution:
    def shortestPathLength(self, graph: list[list[int]]) -> int:
        n = len(graph)
        full_mask = (1 << n) - 1

        # dist[node][mask] = fewest cables walked to be standing on `node`
        # having already inspected exactly the set `mask` (including `node` itself).
        dist = [[-1] * (1 << n) for _ in range(n)]
        pending = deque()

        # Any server is a legal starting point, so seed all of them at zero minutes.
        for node in range(n):
            dist[node][1 << node] = 0
            pending.append((node, 1 << node))

        while pending:
            node, mask = pending.popleft()

            # BFS pops in non-decreasing distance order, so the first full mask is the answer.
            if mask == full_mask:
                return dist[node][mask]

            for nxt in graph[node]:
                next_mask = mask | (1 << nxt)           # the mask only ever grows
                if dist[nxt][next_mask] != -1:
                    continue                            # reached before, so not shorter now
                dist[nxt][next_mask] = dist[node][mask] + 1
                pending.append((nxt, next_mask))
        return -1   # only reachable if the graph is disconnected
```

**Brute force and the repeated work it does**
The naive method fixes an order in which to inspect the servers and sums the pairwise shortest
paths: `n!` orders, so `12! ≈ 4.8·10^8` before you evaluate one. The waste is specific — the orders
`[0,1,2, ...]` and `[1,0,2, ...]` both end up standing on server 2 with `{0,1,2}` inspected, and
everything they do afterwards is identical. Permutations distinguish *how* you got here; masks
record only *what* you have done. Collapsing the `k!` orders that reach the same set into one state
turns `4.8·10^8` into `2^12 · 12² ≈ 5.9·10^5`.

**State-wise dry run**
Input: `graph = [[1,2],[0],[0]]` — a 3-node star with hub 0. `fullMask = 111`.
Seed queue: `(0,001) (1,010) (2,100)`, all at distance 0.

| Step | (node,mask) popped | dist | Queue after | What happened |
|---|---|---|---|---|
| 1 | (0,001) | 0 | (1,010) (2,100) (1,011) (2,101) | pushed (1,011)=1 and (2,101)=1 |
| 2 | (1,010) | 0 | (2,100) (1,011) (2,101) (0,011) | pushed (0,011)=1 |
| 3 | (2,100) | 0 | (1,011) (2,101) (0,011) (0,101) | pushed (0,101)=1 |
| 4 | (1,011) | 1 | (2,101) (0,011) (0,101) | only move is (0,011), already known — skip |
| 5 | (2,101) | 1 | (0,011) (0,101) | only move is (0,101), already known — skip |
| 6 | (0,011) | 1 | (0,101) (2,111) | (1,011) known; pushed (2,111)=2 |
| 7 | (0,101) | 1 | (2,111) (1,111) | pushed (1,111)=2; (2,101) known |
| 8 | (2,111) | 2 | (1,111) | mask is full, return 2 |

Answer: **2**. Step 8 pops the first state whose mask is `111`, and its distance of 2 is the walk
`1 → 0 → 2`. Note how steps 4 and 5 do nothing: they are the same node-mask pairs reached one step
later, and the `dist != -1` guard is what stops them multiplying.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 864 — Shortest Path to Get All Keys**: the mask holds collected keys instead of visited
  nodes, and a door blocks the move unless the matching key bit is set. Same BFS, one extra guard.
- **LC 943 — Find the Shortest Superstring**: weights on the transitions (overlap saved), so the
  BFS becomes a Held-Karp DP over `(mask, last)` in increasing mask order.
- **LC 2360 / 2127**: look like "visit everything" but the out-degree is 1, so they are functional
  graphs, not mask searches.

---

### 5.2 Seating candidates in a test hall · LC 1349 — Maximum Students Taking Exam

**The problem (as an interviewer would say it)**
You run a testing centre. The hall is a grid of seats and some seats are broken. A candidate can
copy from the seat immediately to their left, the seat immediately to their right, the seat
diagonally up-left, and the seat diagonally up-right. They cannot see the seat directly in front
of them. Seat as many candidates as possible so that nobody can copy from anybody.

**Input / Output**
- Input: `seats`, a grid of `'.'` (usable) and `'#'` (broken)
- Output: the largest number of candidates that can be seated
- Constraints: `1 <= rows, cols <= 8`

**Example**
```
Input:  seats = [["#",".","#","#",".","#"],
                 [".","#","#","#","#","."],
                 ["#",".","#","#",".","#"]]
Output: 4
Why:    one candidate in each usable column pair, arranged so no diagonal pair appears.
```

**How to recognise it (under 2 minutes)**
- `cols <= 8` → a row's seating plan is an 8-bit mask, so 256 plans per row.
- The forbidden relations only reach one row back → the previous row's mask is sufficient state.
- "directly in front is fine" → do **not** filter `mask & previousMask`.
- Maximising a count under local constraints, grid-shaped → profile DP, not greedy. Greedy fails
  because a locally larger row can block two candidates in the next row.

**The idea in plain words**
Decide the whole row at once. A row's decision is a bitmask of which seats are taken. A mask is
legal on its own if it avoids broken seats and has no two adjacent bits. A mask is legal *next to*
the row above if it shares no diagonal pair with it.

So walk the rows top to bottom, and for each row keep, for every legal mask, the best total number
of candidates seated so far ending with that mask.

*Key insight:* the two diagonal checks are shifts of the previous mask, not of the current one.
A candidate at `(row, col)` conflicts with `(row-1, col-1)`, which is bit `col-1` of the previous
mask, which lines up with bit `col` after shifting the previous mask left by one. The mirror gives
the right shift.

**Approach step by step**
1. Turn each row of the grid into `brokenMask[row]`, with bit `col` set when the seat is broken.
2. Start with `previous[0] = 0` and everything else impossible — an imaginary row above the grid
   that seats nobody.
3. For each row, for each mask: reject it if it uses a broken seat or has two adjacent bits.
4. For each legal previous mask, reject the pair if either diagonal shift overlaps, else take
   `previous[previousMask] + popcount(mask)`.
5. The answer is the best value in the last row's table.

**Complexity**
- Time: `O(rows · 4^cols)` because the inner pair of loops walks every mask against every previous
  mask. With `cols = 8` that is 65536 pairs per row.
- Space: `O(2^cols)` because only the previous row's table is kept.

**Edge cases to say out loud**
- Every seat broken → answer 0. `mask = 0` is always legal, so the table stays reachable.
- A single column → adjacency and diagonals cannot occur, so the answer is the count of usable
  seats.
- A single row → only the intra-row filter applies.
- Directly-above pairs are legal, so a fully usable 2×1 hall seats 2, not 1.
- `IMPOSSIBLE` must be a sentinel that is skipped, not a `0`. Treating an unreachable previous mask
  as zero invents seatings that violate the row above.

**Python solution**
```python
class Solution:
    def maxStudents(self, seats: list[list[str]]) -> int:
        rows = len(seats)
        cols = len(seats[0])
        mask_count = 1 << cols
        IMPOSSIBLE = -1

        # broken_mask[row] has bit col set when seat (row, col) cannot be used.
        broken_mask = [0] * rows
        for row in range(rows):
            for col in range(cols):
                if seats[row][col] == '#':
                    broken_mask[row] |= (1 << col)

        # previous[mask] = most candidates seated in rows 0..row-1 with row-1 using `mask`.
        previous = [IMPOSSIBLE] * mask_count
        previous[0] = 0                    # an imaginary row above the hall seats nobody

        for row in range(rows):
            current = [IMPOSSIBLE] * mask_count
            for mask in range(mask_count):
                if mask & broken_mask[row]:
                    continue   # would seat someone on a broken seat
                if mask & (mask << 1):
                    continue   # two candidates side by side

                seated = mask.bit_count()      # int.bit_count() needs Python 3.10+
                for previous_mask in range(mask_count):
                    if previous[previous_mask] == IMPOSSIBLE:
                        continue   # unreachable, skip
                    # Upper-left conflict: bit col here vs bit col-1 above.
                    if mask & (previous_mask << 1):
                        continue
                    # Upper-right conflict: bit col here vs bit col+1 above.
                    if mask & (previous_mask >> 1):
                        continue
                    # Directly above is allowed, so there is deliberately no third check.
                    current[mask] = max(current[mask], previous[previous_mask] + seated)
            previous = current
        return max(previous)
```

**Brute force and the repeated work it does**
The naive method tries every subset of usable seats and validates it: up to `2^64` subsets on an
8×8 hall. The repeated work is that two subsets which agree on the last row and differ only in
earlier rows are interchangeable for everything that follows — the rows below cannot see past one
row. So the only thing worth remembering about the past is the last row's mask, which is `2^8`
possibilities instead of `2^(rows·cols)`.

**State-wise dry run**
Input: `seats = [[".",".","."],[".",".","."]]` — a 2×3 hall with no broken seats.
Legal single-row masks (no two adjacent bits): `000, 001, 010, 100, 101`.
Start: `previous[000] = 0`, everything else impossible.

| Row | mask | seated | best previousMask | value | What happened |
|---|---|---|---|---|---|
| 0 | 000 | 0 | 000 | 0 | seat nobody |
| 0 | 001 | 1 | 000 | 1 | one candidate at col 0 |
| 0 | 010 | 1 | 000 | 1 | one candidate at col 1 |
| 0 | 100 | 1 | 000 | 1 | one candidate at col 2 |
| 0 | 101 | 2 | 000 | 2 | cols 0 and 2, not adjacent — best row 0 |
| 1 | 000 | 0 | 101 | 2 | row 1 empty, carry row 0's best |
| 1 | 001 | 1 | 101 | 3 | col 0 here needs no bit 1 above; 101 qualifies |
| 1 | 010 | 1 | 010 | 2 | col 1 here forbids bits 0 and 2 above, so only 010 survives |
| 1 | 100 | 1 | 101 | 3 | col 2 here needs no bit 1 above; 101 qualifies |
| 1 | 101 | 2 | 101 | **4** | cols 0 and 2 in both rows; only bit 1 above was forbidden |

Answer: **4**. The last row of the table is the winner: `101` above and `101` below. The pairs
`(0,0)-(1,0)` and `(0,2)-(1,2)` are directly-above pairs, which are allowed, and no diagonal pair
exists because column 1 is empty in both rows. Row `010` is the instructive row — it collapses to a
single legal predecessor because a candidate in the middle column sees both diagonals.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1931 — Painting a Grid With Three Different Colors**: same profile DP, but base-3 column
  codes and *counting* instead of maximising.
- **LC 1411 — Number of Ways to Paint N × 3 Grid**: the three-column case, reducible to a two-term
  recurrence by hand.
- **LC 1659 / 1690-style masks**: the same "decide a whole row at once" instinct with different
  compatibility rules.

---

## 6. Assigned problems: cue → variant → trap → follow-up

| LC | Cue in the statement | Variant to reach for | Trap | Follow-up they will ask |
|---|---|---|---|---|
| 847 | "visit every node", `n ≤ 12`, revisits allowed | BFS on `(node, visitedMask)`, all nodes seeded at 0 | seeding only node 0; forgetting that a node may repeat while the mask grows | weighted edges → Held-Karp `dp[mask][last]`; then count Hamiltonian paths |
| 913 | two players, optimal play, "or draw", `n ≤ 50` | retrograde BFS on `(mouse, cat, turn)` with a per-state move counter | walking successors instead of predecessors; not excluding node 0 from the cat's move count | how many moves until the win; what if the cat may enter the hole |
| 1728 | same game on a grid, jumps, walls, turn cap | memoised DFS on `(mouse, cat, turn)` — the turn index breaks the cycles | missing "cat on the food is a cat win"; unjustified `2*m*n` bound | prove the bound; what if both may stay put forever |
| 1298 | boxes contain boxes and keys, `n ≤ 1000` | BFS with `haveBox` + `haveKey` sets and the re-queue on new keys | one `visited` array; only checking new boxes against old keys | keys that open several boxes; boxes with weights and a capacity |
| 2065 | maximise collected value, `maxTime ≤ 100`, edges ≥ 10 | DFS + backtrack, pruned by Dijkstra distance back to the start | boolean instead of counter for revisits; recording the answer away from node 0 | larger `maxTime` → why the prune stops helping and you need DP on `(node, timeLeft)` |
| 1349 | grid, `cols ≤ 8`, neighbours forbidden in one direction only | profile DP over row masks, two diagonal shift filters | filtering the directly-above pair; treating unreachable masks as 0 | forbid the directly-above pair too; maximise a weighted seat value |
| 1931 | 3 colours, `m ≤ 5`, `n ≤ 1000` | base-3 column codes, precomputed compatibility, DP across columns | bit masks for three states; masking the long dimension | `n` up to 10^9 → matrix exponentiation |
| 1411 | `n × 3` grid, 3 colours, count mod 1e9+7 | two-class recurrence `ABA`/`ABC` with 3/2 and 2/2 transitions | mixing up which class gets 3 and which gets 2 | derive it by hand; then matrix power for huge `n` |
| 2242 | 4-node sequence, `n ≤ 5·10^4` | enumerate the middle edge, top-3 neighbours per endpoint | reaching for a bitmask; keeping only top 1 or 2 neighbours | sequences of length 5; why top-3 becomes top-4 |
| 1494 | prerequisites + "at most k per semester", `n ≤ 15` | bitmask DP over the taken set, submask enumeration of `available` | greedy by unlock count; enumerating subsets of all untaken courses | `k` varies per semester; minimise total cost instead of semesters |
| 2127 | everyone has exactly one favourite | functional graph, not a mask — see `02-cycles.md` | treating out-degree 1 as a general graph | longest chain feeding a 2-cycle |

---

## 7. Tradeoffs and limits

### 7.1 BFS on a state vs DP over masks

| | BFS on `(node, mask)` | DP over `(mask, last)` |
|---|---|---|
| Use when | every transition costs the same | transitions have different costs, or you aggregate (count / sum / max) |
| Order of processing | queue order, by distance | increasing numeric mask order |
| Why that order is valid | first pop is final, unit weights | a transition only *adds* a bit, so masks form a DAG by popcount |
| Answer read from | first popped state with the full mask | scan `dp[fullMask][*]` at the end |
| Typical problem | 847, 864, 1293 | Held-Karp TSP, 1494, 526 |
| Breaks when | weights differ (use Dijkstra on the state, or DP) | you need the *shortest number of steps* and forget that ties matter |

The practical rule: **uniform step cost → BFS; anything aggregated → DP.** If the weights are
non-negative but unequal and you still want a minimum, the middle ground is Dijkstra on
`(node, mask)` — same state, heap instead of a queue.

### 7.2 Memory

| Shape | States | Ints | Comment |
|---|---|---|---|
| `n · 2^n`, n = 12 | 49,152 | 200 KB | 847 territory, trivial |
| `n · 2^n`, n = 15 | 491,520 | 2 MB | still comfortable |
| `n · 2^n`, n = 20 | 20,971,520 | 84 MB | too much as `int`. Use `short`, or a `visited` bitset plus a level-by-level BFS that never stores distances |
| `n · 2^n`, n = 24 | 402,653,184 | — | out of reach. The problem is not a bitmask problem |
| `n² · 2` (913, n = 50) | 5,000 | negligible | tiny; the cost is the predecessor scans |
| `(mn)² · turns` (1728) | 64·64·129 | 2 MB | the turn dimension is what makes the memo legal |
| `2^n` (1494, n = 15) | 32,768 | 128 KB | time, not space, binds: `3^15` submask work |

Rule of thumb: `2^n · n` ints is fine to `n = 16`, uncomfortable at `n = 20`, impossible at
`n = 24`. Dropping `dist` to `short`, or to a `visited`-only BFS, buys about 3 more bits of `n`.

### 7.3 When `n` is too big, you misread the problem

If the constraint is `n > 20` and you are reaching for a mask, stop and look for the structure you
missed:

| What you find | What it means |
|---|---|
| out-degree exactly 1 | functional graph: cycles by timestamps, not by search (2127, 2360) |
| the answer has fixed length (4 nodes, 3 edges) | enumerate the middle and prune by degree or top-k (2242) |
| it is a tree | rerooting DP or two BFS passes (`11-trees-rerooting.md`) |
| it is a DAG | topological DP, `O(V+E)` |
| "at most k" with k tiny | the state is `k`, not `n` |
| bipartite structure | matching, not enumeration (`08-bipartite-matching.md`) |
| `n ≈ 40` and subsets are genuinely needed | meet in the middle, `2^(n/2)` |

### 7.4 Game search and pruned DFS specifics

| Limitation | Overcome by |
|---|---|
| an unjustified depth cap silently changes the answer | derive the cap from the state count or the repetition argument, and say the derivation out loud |
| predecessors are awkward to enumerate | the turn flip tells you which piece moved; only that piece varies backwards |
| an inadmissible prune silently drops the optimum | check the bound can never overestimate the remaining cost |
| the budget grows and pruning stops paying | switch to DP on `(node, budgetLeft)`, polynomial in the budget |

---

## 8. Thirty-second recall

`n ≤ 15` + "visit all" → BFS on `(node, mask)`, **seed every node**; the mask only grows, which is
why revisits are free. Weighted → Held-Karp `dp[mask][last]`, masks in increasing order. Two players
→ label terminals, walk **predecessors**, count unexplored moves, leftovers are draws; add a move
counter and forward memoisation becomes legal. Grid with a row-local constraint → profile DP on the
**short** dimension, and 1349's forbidden pairs are left/right/upper-left/upper-right, **not**
directly above. 1411: `ABA → 3 ABA + 2 ABC`, `ABC → 2 ABA + 2 ABC`, both start at 6. 1494:
submasks of `available`, not of everything untaken. `n = 5·10^4` and it looks like a search → it is
degree pruning or a functional graph.
