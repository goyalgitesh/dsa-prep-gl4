# Toolkit 12 — Hash Map as the Index Into Another Algorithm (Hybrid Patterns)

> Covers: the hybrids — hash + BFS (word ladder, bus routes, jump game IV), hash + DFS/DP
> (word break, letter combinations), hash + backtracking (sudoku), hash + DSU (islands II,
> good paths), hash + tree traversal (vertical order, distance K, delete nodes), hash +
> memoized expansion, and hash + monotonic stack.

**The pattern behind all of them:** the hash map is **not the algorithm** — it's the *adjacency
oracle*, the *memo*, the *bucket index*, or the *coordinate translator* that makes a second
algorithm run fast. Two sentences to say when you spot one:

> *"The graph/DP here is standard. The interesting part is that the edges aren't given — I have
> to build the neighbor relation with a hash map, and doing it naively is what blows up the
> complexity."*

**How to recognize a hybrid:** the problem gives you **values or strings**, not indices, and asks
a **shortest-path / count-ways / feasibility** question. That mismatch — value space vs index
space — is exactly the gap a hash map closes.

---

## 1. Hash-bucketed BFS — the "don't compare all pairs" move

The single most valuable idea in this file. When BFS neighbors are "differs in one position",
comparing every pair is O(n²·L). Instead, **invert the relation with a hash map**: bucket every
word under each of its wildcard patterns, so two words share a bucket iff they're neighbors.

```python
# LC 127 Word Ladder — shortest transformation sequence length.
from collections import deque

def ladder_length(begin_word: str, end_word: str, word_list: list[str]) -> int:
    dict_ = set(word_list)
    if end_word not in dict_:
        return 0                                    # ALWAYS check first — cheap and load-bearing

    # BFS over the implicit graph. Neighbors are generated on the fly by mutating each
    # position through all 26 letters: O(L·26) per word, versus O(n·L) to scan the dictionary.
    # Which generator is cheaper depends on n vs 26·L — say that comparison out loud.
    q = deque([begin_word])
    dict_.discard(begin_word)
    steps = 1                                       # the problem counts WORDS, not edges
    while q:
        for _ in range(len(q)):                     # level-by-level so `steps` is meaningful
            w = q.popleft()
            if w == end_word:
                return steps
            for i in range(len(w)):
                orig = w[i]
                for c in 'abcdefghijklmnopqrstuvwxyz':
                    if c == orig:
                        continue
                    nw = w[:i] + c + w[i + 1:]      # strings are immutable: build a new one
                    # ERASE ON VISIT, not on pop: prevents the same word entering the queue
                    # from two different parents at the same level (the classic TLE bug).
                    if nw in dict_:
                        dict_.remove(nw)
                        q.append(nw)
        steps += 1
    return 0
# O(n · L · 26) time. Two upgrades to mention:
#  (a) BIDIRECTIONAL BFS — expand from both ends, always the smaller frontier. Cuts the
#      explored volume from b^d to 2·b^(d/2). This is the expected optimization at Google.
#  (b) WILDCARD BUCKETS — precompute defaultdict(list) keyed by
#      "h*t", "*ot", "ho*". Better when the alphabet is large; worse (more memory) for 26.
```

```python
# LC 126 Word Ladder II — return ALL shortest sequences. BFS to build a DAG, then DFS it.
from collections import defaultdict

def find_ladders(begin_word: str, end_word: str, word_list: list[str]) -> list[list[str]]:
    dict_ = set(word_list)
    res: list[list[str]] = []
    if end_word not in dict_:
        return res
    dict_.discard(begin_word)

    # PARENTS map: word -> all words at the PREVIOUS level that reach it. This is the DAG of
    # shortest paths — the reason we can't just track a single predecessor.
    parents: dict[str, list[str]] = defaultdict(list)
    cur = {begin_word}
    found = False
    while cur and not found:
        nxt: set[str] = set()
        # Delete this whole level from the dict only AFTER processing it, so two words on the
        # same level can both claim the same child (that's what makes multiple paths appear).
        for w in cur:
            dict_.discard(w)
        for w in cur:
            for i in range(len(w)):
                for c in 'abcdefghijklmnopqrstuvwxyz':
                    t = w[:i] + c + w[i + 1:]
                    if t != w and t in dict_:
                        nxt.add(t)
                        parents[t].append(w)
                        if t == end_word:
                            found = True
        cur = nxt
    if not found:
        return res
    # Walk the DAG BACKWARDS from end_word; every root-to-leaf path is a shortest ladder.
    path = [end_word]

    def back(w: str) -> None:
        if w == begin_word:
            res.append(path[::-1])
            return
        for p in parents[w]:
            path.append(p)
            back(p)
            path.pop()

    back(end_word)
    return res
# THE STRUCTURAL LESSON, which transfers to every "all shortest paths" problem: BFS computes
# the layered DAG, DFS enumerates paths in it. Never try to enumerate paths during the BFS —
# you'd hold exponentially many partial paths in the queue.
# The level-set (not queue) formulation is what lets you erase per level instead of per node.
# 433 Minimum Genetic Mutation is byte-for-byte the same as 127 with the alphabet "ACGT".
```

```python
# LC 815 Bus Routes — the hash map turns "stops" into "routes", which is the real graph.
from collections import defaultdict, deque

def num_buses_to_destination(routes: list[list[int]], source: int, target: int) -> int:
    if source == target:
        return 0                                    # guard FIRST: zero buses needed
    # KEY INSIGHT: BFS over ROUTES, not stops. The answer counts buses, so each BFS level is
    # one bus ride. The map stop -> routes containing it supplies the transfer edges.
    stop_to_routes: dict[int, list[int]] = defaultdict(list)
    for r, route in enumerate(routes):
        for s in route:
            stop_to_routes[s].append(r)

    used_route = [False] * len(routes)
    visited_stop = {source}
    q = deque([source])                             # queue of STOPS, levels = buses taken
    buses = 0
    while q:
        buses += 1                                  # boarding a bus at this level
        for _ in range(len(q)):
            stop = q.popleft()
            for r in stop_to_routes[stop]:
                if used_route[r]:
                    continue                        # a route is worth riding at most once
                used_route[r] = True
                for nxt in routes[r]:
                    if nxt == target:
                        return buses
                    if nxt not in visited_stop:
                        visited_stop.add(nxt)
                        q.append(nxt)
    return -1
# Both visited sets are required: `used_route` keeps the total work O(total stops) — without it
# you re-expand a long route once per stop on it. Two-level dedup (routes AND stops) is the
# signature of this problem family.
```

```python
# LC 1345 Jump Game IV — the "clear the bucket after use" trick.
from collections import defaultdict, deque

def min_jumps(arr: list[int]) -> int:
    n = len(arr)
    # Edges: i→i±1, plus i→j for every j with arr[j] == arr[i]. That value class can be huge,
    # so the map gives all same-value jumps at once.
    idx: dict[int, list[int]] = defaultdict(list)
    for i, v in enumerate(arr):
        idx[v].append(i)
    vis = [False] * n
    q = deque([0])
    vis[0] = True
    steps = 0
    while q:
        for _ in range(len(q)):
            i = q.popleft()
            if i == n - 1:
                return steps
            for j in idx[arr[i]]:
                if not vis[j]:
                    vis[j] = True
                    q.append(j)
            # CRITICAL: after expanding a value class once, CLEAR it. Every member is now
            # enqueued at this level, so revisiting the list later is pure waste — and
            # without this the total work is O(n²) on input like [7,7,7,…,7,11].
            idx[arr[i]] = []
            for j in (i - 1, i + 1):
                if 0 <= j < n and not vis[j]:
                    vis[j] = True
                    q.append(j)
        steps += 1
    return -1
# The amortization sentence: "each value class is expanded exactly once over the whole BFS, so
# the total edge work is O(n) even though the graph has O(n²) edges."
# 3629 Prime Teleportation is the same shape: build value/prime-class buckets, BFS over levels,
# and erase (or mark) a class after its first expansion so the linear bound holds.
```

| Problem | The map that builds the edges | Level = |
|---|---|---|
| 127 / 126 / 433 | wildcard pattern → words, or on-the-fly mutation | one transformation |
| 815 Bus Routes | stop → routes | one bus |
| 1345 Jump Game IV | value → indices (erase after use) | one jump |
| 3629 Prime Teleportation | prime/value class → indices | one teleport |
| 3532 Path Existence Queries | sorted values + reachability prefix, or DSU by gap ≤ maxDiff | — |
| 909 Snakes and Ladders | board position → destination | one dice roll |
| 752 Open the Lock | digit turns; deadends as a hash set | one turn |

```python
# LC 3532 Path Existence Queries in a Graph — no BFS needed once you sort.
# Edge i—j iff |nums[i] − nums[j]| <= maxDiff. Sort the values: connectivity becomes
# "consecutive sorted neighbors within maxDiff", so components are CONTIGUOUS RUNS.
def path_existence_queries(n: int, nums: list[int], max_diff: int,
                           queries: list[list[int]]) -> list[bool]:
    ord_ = sorted(range(n), key=lambda i: nums[i])
    comp = [0] * n                                   # original index -> component id
    c = 0
    for i in range(n):
        if i and nums[ord_[i]] - nums[ord_[i - 1]] > max_diff:
            c += 1                                   # gap too big ⇒ new component
        comp[ord_[i]] = c
    return [comp[a] == comp[b] for a, b in queries]  # O(1) per query
# The generalizable move: SORT to make an implicit dense graph sparse. Once components are
# contiguous runs, a component id acts as the canonical key and every query is O(1).
```

---

## 2. Hash + DSU — grouping in value or coordinate space

```python
# LC 305 Number of Islands II — DSU over a hash-mapped coordinate space.
def num_islands2(m: int, n: int, positions: list[list[int]]) -> list[int]:
    parent = list(range(m * n))
    res: list[int] = []
    land = [False] * (m * n)
    count = 0

    def find(x: int) -> int:
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for r, c in positions:
        id_ = r * n + c                              # FLATTEN 2D → 1D: the coordinate "hash"
        if land[id_]:                                # duplicate add — must not recount
            res.append(count)
            continue
        land[id_] = True
        count += 1                                   # provisionally its own island
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if nr < 0 or nr >= m or nc < 0 or nc >= n:
                continue
            nid = nr * n + nc
            if not land[nid]:
                continue
            a, b = find(id_), find(nid)
            if a != b:
                parent[a] = b
                count -= 1                           # each successful merge removes an island
        res.append(count)
    return res
# "count += 1 on add, count -= 1 per successful union" is the incremental-connectivity idiom.
# `r * n + c` is the flattening hash; use a dict keyed by the tuple (r, c)
# when the grid is huge or unbounded (an infinite-grid
# follow-up is common).
# Guard: the same position appearing twice must not increment the count.
# The full DSU class (union by size, path compression) is in
# ../graph-master-framework/04-union-find-toolkit.md — reuse it, don't re-derive it.
```

```python
# LC 2421 Number of Good Paths — process values ASCENDING; the hash map counts per component.
def number_of_good_paths(vals: list[int], edges: list[list[int]]) -> int:
    n = len(vals)
    parent = list(range(n))
    # max_count[root] = how many nodes in this component equal the component's MAXIMUM value.
    # That's the only statistic a good path needs: endpoints must both be the maximum.
    max_count = [1] * n

    def find(x: int) -> int:
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    # Sort edges by the LARGER endpoint value: when we add an edge, every node already in the
    # two components has value <= that, so the component maxima are exactly comparable.
    edges.sort(key=lambda e: max(vals[e[0]], vals[e[1]]))
    ans = n                                          # every single node is a good path
    for u, v in edges:
        a, b = find(u), find(v)
        if a == b:
            continue
        if vals[a] == vals[b]:                       # (vals[root] is the component max here)
            ans += max_count[a] * max_count[b]       # every cross pair is a good path
            max_count[a] += max_count[b]
        elif vals[a] > vals[b]:
            pass  # b's nodes are all smaller: they add no new maxima
        else:
            max_count[a] = max_count[b]              # b's max dominates
        parent[b] = a                                # keep `a` as the root either way
        # NOTE: for `vals[a]` to be the component max, unions must keep the max-valued node as
        # root — which the sorted processing order guarantees.
    return ans
# The transferable idea: PROCESS IN VALUE ORDER so that a constraint about maxima becomes a
# constraint about "everything merged so far". Also: 1697/1102/778 (merge by increasing weight),
# 1631 Path With Minimum Effort.
```

| Problem | Why DSU + a map | The map's role |
|---|---|---|
| 721 Accounts Merge | transitivity ⇒ not a canonical key (toolkit 06 §6) | email → interned id |
| 947 Most Stones Removed | row/col as nodes | `c + 10001` namespace offset |
| 305 Islands II | incremental connectivity | `r*n+c` flatten |
| 2421 Good Paths | value-ordered merging | per-root max count |
| 3532 Path Existence | sorted runs beat DSU here | value → component |
| 128 Longest Consecutive | *don't* use DSU — see §6 | value set + "start of run" test |

---

## 3. Hash + tree traversal — when the answer is keyed by something other than shape

```python
# LC 987 Vertical Order Traversal — key by COLUMN, tie-break by (row, value).
from collections import defaultdict

def vertical_traversal(root: "TreeNode | None") -> list[list[int]]:
    # dict[col][row] -> list of values; sort at the end to get the full ordering:
    #   columns ascending, then rows ascending, then values ascending. The statement
    #   specifies exactly that. (C++ used nested ordered map/multiset; Python's dict is
    #   unordered-for-sorting, so we sort the keys — or use sortedcontainers.SortedDict.)
    grid: dict[int, dict[int, list[int]]] = defaultdict(lambda: defaultdict(list))

    # (deep trees: sys.setrecursionlimit may be needed)
    def dfs(n: "TreeNode | None", r: int, c: int) -> None:
        if not n:
            return
        grid[c][r].append(n.val)
        dfs(n.left, r + 1, c - 1)
        dfs(n.right, r + 1, c + 1)

    dfs(root, 0, 0)
    res: list[list[int]] = []
    for c in sorted(grid):
        col: list[int] = []
        for r in sorted(grid[c]):
            col.extend(sorted(grid[c][r]))
        res.append(col)
    return res
# An unsorted dict forces you to sort the columns afterwards — the sort of the keys IS the
# algorithm. Whenever the output ordering is multi-key, nest keyed containers in that exact
# key order and the traversal order stops mattering.
# 314 Vertical Order (no value tie-break) can use BFS + dict[int, list[int]], since BFS
# already visits rows in order — cheaper, and worth mentioning as the specialization.
```

```python
# LC 863 All Nodes Distance K in Binary Tree — the map makes a tree into a graph.
from collections import deque

def distance_k(root: "TreeNode", target: "TreeNode", k: int) -> list[int]:
    # A binary tree has no parent pointers, but distance-K needs to walk UPWARD.
    # The map supplies the missing edges — then it's a plain BFS on an undirected graph.
    parent: dict = {}

    def link(n, p) -> None:
        if not n:
            return
        parent[n] = p
        link(n.left, n)
        link(n.right, n)

    link(root, None)

    q = deque([target])
    seen = {target}
    dist = 0
    while q:
        if dist == k:                                # check BEFORE expanding another level
            return [n.val for n in q]
        for _ in range(len(q)):
            n = q.popleft()
            for nb in (n.left, n.right, parent[n]):
                if nb and nb not in seen:
                    seen.add(nb)
                    q.append(nb)
        dist += 1
    return []
# "Add parent pointers with a hash map, then BFS" is a complete answer to a whole family:
# 863, 1372, 742 (closest leaf), 2385 (time to infect). The `seen` set is what stops the BFS
# from bouncing back down the branch it came from.
```

```python
# LC 1110 Delete Nodes And Return Forest — a hash SET as the delete oracle.
def del_nodes(root: "TreeNode | None", to_delete: list[int]) -> list["TreeNode"]:
    del_ = set(to_delete)
    forest: list["TreeNode"] = []

    # A node becomes a root iff it survives AND its parent was deleted (or it's the tree root).
    # Post-order: children are processed first, so `n` is deleted only after its subtrees have
    # already registered themselves as roots.
    def dfs(n: "TreeNode | None", parent_deleted: bool) -> "TreeNode | None":
        if not n:
            return None
        deleted = n.val in del_
        if not deleted and parent_deleted:
            forest.append(n)
        n.left = dfs(n.left, deleted)
        n.right = dfs(n.right, deleted)
        return None if deleted else n                # returning None severs the link upward

    dfs(root, True)                                  # the real root has a "deleted parent"
    return forest
# Passing `parent_deleted` down and returning None up handles both directions of information
# in one traversal — that dual flow is the pattern. Values are unique (stated), which is what
# licenses keying the set by value instead of by node identity.
```

| Problem | Map/set role |
|---|---|
| 987 / 314 | column key + multi-key output ordering |
| 863 / 742 / 2385 | node → parent, converting tree to graph |
| 1110 | delete-set oracle + parent-deleted flag |
| 105 / 106 | value → inorder index, making construction O(n) — toolkit 06 §9 |
| 572 / 652 | subtree serialization as a key — toolkit 06 §7 |
| 2196 Create Binary Tree From Descriptions | value → node, get-or-create; root is unclaimed — toolkit 06 §8 |
| 653 Two Sum IV | seen-set during traversal — the complement pattern on a tree (toolkit 02 §1) |
| 1483 Kth Ancestor | binary lifting — toolkit 10 §5 |

---

## 4. Hash + backtracking — the constraint index

```python
# LC 36 Valid Sudoku — three arrays of bitmasks, one linear pass.
def is_valid_sudoku(board: list[list[str]]) -> bool:
    row, col, box = [0] * 9, [0] * 9, [0] * 9        # 9-bit masks of digits already used
    for r in range(9):
        for c in range(9):
            if board[r][c] == '.':
                continue
            d = ord(board[r][c]) - ord('1')
            bit = 1 << d
            b = (r // 3) * 3 + c // 3                # the box index formula — memorize it
            if (row[r] & bit) or (col[c] & bit) or (box[b] & bit):
                return False
            row[r] |= bit
            col[c] |= bit
            box[b] |= bit
    return True

# LC 37 Sudoku Solver — the same three masks, now UNDONE on backtrack.
def solve_sudoku(board: list[list[str]]) -> None:
    row, col, box = [0] * 9, [0] * 9, [0] * 9

    def box_of(r: int, c: int) -> int:
        return (r // 3) * 3 + c // 3

    for r in range(9):
        for c in range(9):
            if board[r][c] != '.':
                bit = 1 << (ord(board[r][c]) - ord('1'))
                row[r] |= bit
                col[c] |= bit
                box[box_of(r, c)] |= bit

    def solve(pos: int) -> bool:
        if pos == 81:
            return True
        r, c = divmod(pos, 9)
        if board[r][c] != '.':
            return solve(pos + 1)
        used = row[r] | col[c] | box[box_of(r, c)]
        for d in range(9):
            bit = 1 << d
            if used & bit:
                continue                             # O(1) feasibility — the whole point
            board[r][c] = chr(ord('1') + d)
            row[r] |= bit
            col[c] |= bit
            box[box_of(r, c)] |= bit
            if solve(pos + 1):
                return True
            row[r] ^= bit                            # UNDO, exactly mirrored
            col[c] ^= bit
            box[box_of(r, c)] ^= bit
            board[r][c] = '.'
        return False

    solve(0)
# The design lesson: the masks are an INCREMENTALLY MAINTAINED index over the constraints.
# Rescanning the row/column/box at each step would be O(27) per candidate; the mask is O(1).
# Every set on the way down needs an exact unset on the way up — write them as a mirrored pair
# on adjacent lines so a missing undo is visible.
# Optimization to mention: pick the cell with the FEWEST candidates next (`int.bit_count()` of the mask)
# — most-constrained-variable ordering, a large practical speedup.
# Same shape: 51 N-Queens (col / diag / anti-diag masks, `r+c` and `r-c+n` as the diagonal keys).
```

```python
# LC 17 Letter Combinations of a Phone Number — the map IS the problem statement.
def letter_combinations(digits: str) -> list[str]:
    if not digits:
        return []                                    # MUST return empty, not [""]
    pad = {
        '2': "abc", '3': "def", '4': "ghi", '5': "jkl",
        '6': "mno", '7': "pqrs", '8': "tuv", '9': "wxyz",
    }
    res: list[str] = []
    cur: list[str] = []

    def back(i: int) -> None:
        if i == len(digits):
            res.append(''.join(cur))
            return
        for c in pad[digits[i]]:
            cur.append(c)
            back(i + 1)
            cur.pop()                                # undo — mirrored with the append above

    back(0)
    return res
# Table-driven lookup instead of arithmetic on the digit: 7 and 9 have four letters, so any
# formula you invent will be wrong. Hardcode the table — the same lesson as 13/12 Roman
# numerals (toolkit 01 §8).
```

---

## 5. Hash as the memo — string-keyed DP

```python
# LC 139 Word Break — reachability DP with a hash set as the dictionary.
def word_break(s: str, word_dict: list[str]) -> bool:
    dict_ = set(word_dict)
    max_len = max((len(w) for w in word_dict), default=0)
    n = len(s)
    # dp[i] = "s[0..i-1] is segmentable". dp[0] = True is the empty-prefix seed — the same
    # seeding idea as cnt[0]=1 in prefix sums (toolkit 03 §1).
    dp = [False] * (n + 1)
    dp[0] = True
    for i in range(1, n + 1):
        for j in range(max(0, i - max_len), i):      # capping by max_len prunes hard
            if dp[j] and s[j:i] in dict_:
                dp[i] = True
                break
    return dp[n]
# O(n² · L) with slicing; the max_len cap makes it O(n · max_len · L) in practice. The trie
# alternative avoids building substrings at all — worth naming if the dictionary is large.

# LC 140 Word Break II — return all sentences. MEMOIZE ON THE SUFFIX STRING.
def word_break_ii(s: str, word_dict: list[str]) -> list[str]:
    dict_ = set(word_dict)
    memo: dict[str, list[str]] = {}                  # suffix -> all its segmentations

    def solve(rest: str) -> list[str]:
        if rest in memo:
            return memo[rest]                        # the memo is what kills the exponential
        out: list[str] = []
        if not rest:
            out.append("")
            memo[rest] = out
            return out
        for length in range(1, len(rest) + 1):
            word = rest[:length]
            if word not in dict_:
                continue
            for tail in solve(rest[length:]):
                out.append(word if not tail else word + " " + tail)
        memo[rest] = out
        return out

    return solve(s)
# Keying the memo by the SUFFIX STRING (or equivalently its start index — cheaper, and lets you
# use @functools.cache) is the pattern. Note that the output can still be exponential; memoization
# removes REPEATED work, not the enumeration cost. Say that distinction — it's the difference
# between understanding the technique and reciting it.
# Same family: 472 Concatenated Words, 291 Word Pattern II, 3481 Apply Substitutions
# (memoize each key's fully-expanded value; detect cycles with an in-progress marker).
```

```python
# LC 3481 Apply Substitutions — memoized recursive expansion of %key% placeholders.
def apply_substitutions(replacements: list[list[str]], text: str) -> str:
    raw = {k: v for k, v in replacements}            # key -> its (unexpanded) template
    done: dict[str, str] = {}                        # key -> fully expanded value (the MEMO)
    in_progress: set[str] = set()                    # cycle detection, if not guaranteed acyclic

    def expand(tpl: str) -> str:
        out: list[str] = []
        i = 0
        while i < len(tpl):
            if tpl[i] != '%':
                out.append(tpl[i])
                i += 1
                continue
            j = tpl.find('%', i + 1)
            key = tpl[i + 1:j]
            if key not in done:
                in_progress.add(key)                 # a re-entry here means a cycle
                done[key] = expand(raw[key])
                in_progress.discard(key)
            out.append(done[key])
            i = j + 1                                # skip past the closing '%'
        return ''.join(out)

    return expand(text)
# Each key is expanded once and cached, so the work is linear in the total output size.
# This is the same skeleton as 1948/399-style "resolve definitions" problems: parse → recurse
# → memoize → detect cycles.
```

---

## 6. Hash sets that replace a whole algorithm

```python
# LC 128 Longest Consecutive Sequence — O(n) WITHOUT sorting or DSU.
def longest_consecutive(nums: list[int]) -> int:
    s = set(nums)
    best = 0
    for x in s:
        # ONLY start counting at a run's START. This single guard is what makes it O(n):
        # every element is walked at most once across all runs.
        if x - 1 in s:
            continue
        length = 1
        while x + length in s:
            length += 1
        best = max(best, length)
    return best
# The complexity argument is the interview: "the inner while only runs for run starts, and the
# runs are disjoint, so the total inner work is O(n)." Without the `x-1` guard it's O(n²).
# Iterate the SET, not the array — duplicates in the array would redo work.
```

| Problem | The set/map replaces | Note |
|---|---|---|
| 128 Longest Consecutive | sorting / DSU | run-start guard is the O(n) proof |
| 217 / 219 / 220 | pairwise comparison | 220 needs an *ordered* set (bucket or `set`) |
| 2965 Missing and Repeated | second pass | or index-as-hash, toolkit 05 §3 |
| 2840 / 2913 / 1684 | substring/subset re-checking | count signature or bitmask |
| 2540 Minimum Common Value | nested scan | two pointers is better on sorted input |
| 349 / 350 | nested loops | hash the smaller side (toolkit 02 §2) |
| 3020 / 2215 / 2001 | pair enumeration | see toolkit 02 |
| 1763 Longest Nice Substring | full recheck | two masks (upper/lower) must be equal |
| 3548 / 2768 | recomputing submatrices | 2D prefix sums + a set of seen sums |

---

## 7. Hash + monotonic stack — the "next greater" designs

Monotonic stacks answer *next greater / previous smaller*; the hash map is what carries the
answer back to the right element when the input order and the answer order differ.

```python
# LC 496 Next Greater Element I — stack finds it, MAP delivers it.
def next_greater_element(nums1: list[int], nums2: list[int]) -> list[int]:
    nxt: dict[int, int] = {}                         # value -> its next greater in nums2
    st: list[int] = []                               # decreasing stack of values
    for x in nums2:
        while st and st[-1] < x:
            nxt[st.pop()] = x
        st.append(x)
    return [nxt.get(x, -1) for x in nums1]
# nums1 is a SUBSET in arbitrary order, so the answers must be looked up by value — that's the
# map's whole job, and it's only sound because the values are stated to be unique.
# 739/503/901 use the same stack with indices instead. 901 Online Stock Span and 496's design
# wrapper are in toolkit 08 §8.
```

| Problem | Stack holds | Map's role |
|---|---|---|
| 496 | decreasing values | value → answer (unique values required) |
| 739 Daily Temperatures | indices | none (answer written in place) |
| 901 Stock Span | (price, span) pairs | none; merge spans on pop |
| 1603 Parking System | — | just three counters (toolkit 08) |
| 402 / 316 / 1081 | result chars | count-remaining + in-result set |

```python
# LC 316/1081 Remove Duplicate Letters — the canonical "stack + two hash arrays" problem.
def remove_duplicate_letters(s: str) -> str:
    last = [0] * 26
    in_res = [False] * 26
    for i, ch in enumerate(s):
        last[ord(ch) - ord('a')] = i                 # last occurrence index
    st: list[str] = []
    for i, ch in enumerate(s):
        c = ord(ch) - ord('a')
        if in_res[c]:
            continue                                 # already placed; skip
        # Pop a bigger letter only if it REAPPEARS later (last[...] > i) — otherwise dropping
        # it would lose it forever. That guard is the entire problem.
        while st and st[-1] > ch and last[ord(st[-1]) - ord('a')] > i:
            in_res[ord(st.pop()) - ord('a')] = False
        st.append(ch)
        in_res[c] = True
    return ''.join(st)
# Two indices maintained by hand: "does it appear again later?" and "is it already in the
# result?" Both are hash arrays; the stack does the ordering. 402 Remove K Digits is the same
# loop with a pop budget instead of the reappearance test.
```

---

## 8. The hybrid recognition table

| You see… | The hidden algorithm | The map supplies |
|---|---|---|
| "minimum steps/transformations" over strings or values | BFS by levels | the neighbor relation |
| "all shortest paths" | BFS to a DAG, then DFS | parent lists |
| "count ways to segment/build" | DP | the dictionary + the memo |
| "merge these groups" with transitivity | DSU | id interning / coordinate flattening |
| "process in value order and merge" | sorted DSU | per-component statistics |
| grid queries added one at a time | incremental DSU | `r*n+c` flattening |
| "positions in a tree by column/distance" | traversal | the non-shape key, or parent links |
| fill a board under row/col/box constraints | backtracking | incrementally maintained masks |
| "next greater / previous smaller" for a *subset* | monotonic stack | value → answer |
| "resolve nested definitions" | recursion | memo + cycle marker |

---

## Edge-case quick list for this toolkit

- BFS: `endWord` in the dictionary? `source == target`? Mark visited **on enqueue**, never on
  pop.
- 126: erase a whole level only *after* processing it, or you lose parallel paths.
- 1345 / 3629: erase (or flag) a value class after its first expansion — that's the O(n) bound.
- 815: dedup **both** routes and stops.
- 305: repeated positions must not increment the island count.
- 2421: unions must keep the maximum-valued node as the root.
- 863: the visited set is what stops the BFS from walking back down.
- 1110: post-order, and return `None` to sever the parent link.
- 37/51: every mask set on the way down needs a mirrored unset on the way up.
- 17: empty input returns `{}`, not `{""}`; use the hardcoded pad table.
- 128: iterate the set, and only start at run starts.
- 496: value→answer is only valid when values are unique.
