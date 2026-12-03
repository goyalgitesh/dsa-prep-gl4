# Toolkit 06 — Canonical Keys, Grouping & Bijections

> Covers: designing a canonical key, anagram grouping, two-way bijections (isomorphic /
> word pattern), geometric keys (slopes, rectangles, ratios), DSU keyed by strings/rows,
> subtree identity, last-occurrence greedy partitioning, and the "map to a smaller universe"
> reflex.

**Trigger phrases:** "group", "same", "equivalent", "isomorphic", "follows the pattern",
"interchangeable", "on the same line", "merge accounts", "same row or column", "subtree of",
"duplicate", "partition into as many parts as possible".

**The core skill:** *design a key such that two objects are equivalent **iff** their keys are
byte-identical.* Get that right and the code is four lines. Get it wrong (forgot a
normalization) and you fail on a case you can't see.

---

## 1. The canonical-key design checklist

Before committing to a key, ask all four:

```
1. COMPLETE     — do two equivalent objects ALWAYS produce the same key?
                  (missed a normalization ⇒ false negatives)
2. SOUND        — do two DIFFERENT objects ever produce the same key?
                  (missing delimiter, symmetric hash ⇒ false positives)
3. CHEAP        — key construction cost × number of objects is within budget?
4. HASHABLE     — is it a string / integer / packed long long, not a raw struct?
```

The standard canonicalizers:

| Equivalence | Canonical key | Cost |
|---|---|---|
| Anagrams | sorted string, or 26-count signature | O(L log L) / O(L) |
| "Same multiset of counts" | sorted count list | O(L + 26 log 26) |
| Ratios `w/h` | `(w/g, h/g)` with `g = gcd` | O(log) |
| Slopes / directions | reduced `(dx, dy)` with sign normalized | O(log) |
| Unordered pairs | `(min, max)` packed | O(1) |
| Rotations/reflections | lexicographically smallest rotation | O(L) or O(L²) |
| Subtrees | preorder serialization with null markers, or an id assigned per distinct shape | O(n) |
| Sets of items | sorted list joined by a delimiter, or a bitmask | O(k log k) |
| Words differing in one position | wildcard patterns `h*t`, `*ot`, `ho*` | O(L²) per word |

---

## 2. Anagram grouping — two keys, two complexities

```python
# LC 49 Group Anagrams — key = sorted string. O(n · L log L).
from collections import defaultdict

def group_anagrams(strs: list[str]) -> list[list[str]]:
    groups: dict[str, list[str]] = defaultdict(list)
    for s in strs:
        key = ''.join(sorted(s))                  # canonical form of an anagram class
        groups[key].append(s)
    return list(groups.values())
# The O(n·L) alternative when L is large: build a count signature instead of sorting.
#   f = [0] * 26; for c in s: f[ord(c) - 97] += 1
#   key = '#'.join(map(str, f))        # or simply tuple(f), which is hashable
# The '#' delimiter is MANDATORY for string keys — without it counts {1,11} and {11,1} collide.
# Say both and pick: "sorting is simpler; the count key is O(L) if the words are long."
```

| Problem | Key |
|---|---|
| 49 Group Anagrams | sorted string / count signature |
| 242 Valid Anagram | compare counts directly (no map of groups needed) |
| 438 / 567 | count signature inside a sliding window → toolkit 04 §3 |
| 2001 Interchangeable Rectangles | reduced ratio, packed to a tuple key (Python int, no overflow) |
| 1657 Close Strings | letter-set mask + sorted count list (two invariants) → 02 §7 |
| 2840 Equal With Operations II | sorted even-index chars + sorted odd-index chars |
| 811 Subdomain Visit Count | every suffix of the domain is its own key |
| 3016 Min Pushes to Type Word | counts sorted descending, then greedy 8-key assignment |

```python
# LC 811 Subdomain Visit Count — one string yields SEVERAL keys. The pattern is "emit all
# canonical ancestors", which recurs in path/prefix problems.
from collections import defaultdict

def subdomain_visits(cpdomains: list[str]) -> list[str]:
    cnt: dict[str, int] = defaultdict(int)
    for s in cpdomains:
        num_str, dom = s.split(' ', 1)
        num = int(num_str)
        cnt[dom] += num                           # the full domain
        for i in range(len(dom)):
            if dom[i] == '.':
                cnt[dom[i + 1:]] += num           # every parent domain
    return [f"{c} {d}" for d, c in cnt.items()]
```

---

## 3. Bijections — TWO maps, checked both ways, every step

The single most common wrong answer in this family is using one map.

```python
# LC 205 Isomorphic Strings.
def is_isomorphic(s: str, t: str) -> bool:
    if len(s) != len(t):
        return False
    fwd = [0] * 128                               # 0 = unset; store index+1
    bwd = [0] * 128
    for i in range(len(s)):
        a, b = ord(s[i]), ord(t[i])
        if fwd[a] == 0 and bwd[b] == 0:
            fwd[a] = i + 1
            bwd[b] = i + 1
        elif fwd[a] != bwd[b]:
            return False                          # they must have been bound TOGETHER
    return True
# Why one map fails: s="ab", t="aa". Forward a→a, b→a is consistent; only the reverse map
# catches that 'a' is already claimed by 'b'. Always both directions.
# The "last seen index" trick above binds them in one comparison — an elegant way to say
# "these two characters were introduced at the same moment".

# LC 290 Word Pattern — same logic, one side is words.
def word_pattern(pattern: str, s: str) -> bool:
    words = s.split()                             # split() with no args handles multiple spaces
    if len(words) != len(pattern):
        return False                              # check FIRST — count mismatch is
                                                  # the most common failing test
    c2w: dict[str, str] = {}
    w2c: dict[str, str] = {}
    for c, w in zip(pattern, words):
        if c not in c2w and w not in w2c:
            c2w[c] = w
            w2c[w] = c
        elif c2w.get(c) != w or w2c.get(w) != c:
            return False
    return True
# Guard: pattern "aaa" with s "a a" → the size check catches it. `s.split()` is
# worth memorizing; it handles multiple spaces cleanly.
```

Related: 890 Word Pattern Matching (normalize each word to a canonical pattern like
`0,1,1,0` and group), 1153 String Transform (bijection + a spare-character feasibility check).

---

## 4. Geometric canonical keys — the normalization traps live here

```python
# LC 149 Max Points on a Line — for each anchor, group the others by normalized slope.
from math import gcd
from collections import defaultdict

def max_points(points: list[list[int]]) -> int:
    n = len(points)
    if n <= 2:
        return n
    best = 2
    for i in range(n):
        slope_count: dict[tuple[int, int], int] = defaultdict(int)
        for j in range(i + 1, n):
            dx = points[j][0] - points[i][0]
            dy = points[j][1] - points[i][1]
            g = gcd(abs(dx), abs(dy))
            if g:
                dx //= g
                dy //= g
            # SIGN NORMALIZATION: (1,2) and (-1,-2) are the same line through the anchor.
            if dx < 0 or (dx == 0 and dy < 0):
                dx, dy = -dx, -dy
            key = (dx, dy)                        # tuple key: no packing needed in Python
            slope_count[key] += 1
            best = max(best, slope_count[key] + 1)    # +1 for the anchor itself
    return best
# Three traps, each a wrong answer: (1) using a float slope (precision + vertical lines);
# (2) forgetting gcd reduction (2/4 vs 1/2); (3) forgetting sign normalization. Note that
# duplicate points reduce to (0,0) — with distinct points guaranteed you can ignore that,
# otherwise count duplicates separately and add them to every group.
# O(n²) is intended here (n ≤ 300).
```

```python
# LC 963 Minimum Area Rectangle II — key a DIAGONAL by (center, length).
from math import hypot
from collections import defaultdict

def min_area_free_rect(points: list[list[int]]) -> float:
    n = len(points)
    # Two segments form a rectangle's diagonals ⟺ they share a midpoint AND a length.
    # Key on (2·midX, 2·midY, len²) — doubling keeps everything integral, and len² avoids sqrt.
    by_diag: dict[tuple[int, int, int], list[tuple[int, int]]] = defaultdict(list)
    for i in range(n):
        for j in range(i + 1, n):
            cx = points[i][0] + points[j][0]               # 2 × midpoint
            cy = points[i][1] + points[j][1]
            dx = points[i][0] - points[j][0]
            dy = points[i][1] - points[j][1]
            by_diag[(cx, cy, dx * dx + dy * dy)].append((i, j))
    best = 1e18
    for v in by_diag.values():
        for a in range(len(v)):
            for b in range(a + 1, len(v)):
                # Any two diagonals in the same bucket give a rectangle; sides are the
                # distances from one endpoint of one diagonal to the endpoints of the other.
                p1 = points[v[a][0]]
                p2 = points[v[b][0]]
                p3 = points[v[b][1]]
                s1 = hypot(p1[0] - p2[0], p1[1] - p2[1])
                s2 = hypot(p1[0] - p3[0], p1[1] - p3[1])
                best = min(best, s1 * s2)
    return 0.0 if best == 1e18 else best
# The generalizable trick: key an object by its INVARIANTS (midpoint + length), keep all
# integer (double the midpoint, square the length), and only touch floating point at the end.
# The axis-aligned version (939) keys on a diagonal PAIR of corners and checks the other two
# in a point set — simpler, and worth mentioning as the easier cousin.
```

---

## 5. Last-occurrence greedy — grouping along a sequence

```python
# LC 763 Partition Labels — cut wherever the prefix is "closed".
def partition_labels(s: str) -> list[int]:
    last = [0] * 26
    for i in range(len(s)):
        last[ord(s[i]) - ord('a')] = i            # last index of each char
    res = []
    start = end = 0
    for i in range(len(s)):
        end = max(end, last[ord(s[i]) - ord('a')])    # this part must extend at least to here
        if i == end:                              # closed → cut
            res.append(end - start + 1)
            start = i + 1
    return res
# The invariant: a partition can end at i only if every character inside it has its last
# occurrence ≤ i. Tracking a running max of last-occurrences is exactly that condition.
# Same machinery: 56/435-style interval merging, 452 minimum arrows, and 697 below.
```

```python
# LC 697 Degree of an Array — shortest subarray containing a most-frequent value.
from collections import defaultdict

def find_shortest_sub_array(nums: list[int]) -> int:
    first: dict[int, int] = {}
    cnt: dict[int, int] = defaultdict(int)
    degree = best = 0
    for i, x in enumerate(nums):
        if x not in first:
            first[x] = i                          # FIRST index, recorded once
        cnt[x] += 1
        c = cnt[x]
        length = i - first[x] + 1
        if c > degree:                            # new max degree → its span wins
            degree = c
            best = length
        elif c == degree:                         # tie → shorter span
            best = min(best, length)
    return best
# One pass, three maps' worth of information (first index, count, running best) — note how
# "first occurrence" plus "current index" gives the span without a second pass.
```

Also here: 3121 Count Special Characters II (a letter counts iff its *first uppercase* index is
after its *last lowercase* index — two position maps), 3488 / 3741 / 2615 (value → index list,
toolkit 02 §4), 1indexOf-style closest-occurrence queries.

---

## 6. DSU keyed by strings and by row/column — grouping that is transitive

When "same group" is **transitive and discovered incrementally**, a canonical key isn't enough;
you need Union-Find. Reuse the DSU from `../graph-master-framework/04-union-find-toolkit.md`.

```python
# LC 721 Accounts Merge — emails are nodes; an account makes them one component.
from collections import defaultdict

def accounts_merge(accounts: list[list[str]]) -> list[list[str]]:
    ids: dict[str, int] = {}                      # email -> node id (interning!)
    owner: dict[str, str] = {}                    # email -> account name

    def get_id(e: str) -> int:
        if e not in ids:
            ids[e] = len(ids)
        return ids[e]

    # First pass: intern every email and union each account's emails to its FIRST email.
    edges: list[tuple[int, int]] = []
    for acc in accounts:
        anchor = get_id(acc[1])
        owner[acc[1]] = acc[0]
        for i in range(2, len(acc)):
            owner[acc[i]] = acc[0]
            edges.append((anchor, get_id(acc[i])))

    dsu = DSU(len(ids))                           # from the graph framework
    for a, b in edges:
        dsu.unite(a, b)

    # Second pass: bucket emails by root, sort each bucket, prepend the name.
    groups: dict[int, list[str]] = defaultdict(list)
    for email, v in ids.items():
        groups[dsu.find(v)].append(email)
    res = []
    for emails in groups.values():
        emails.sort()                             # required output order
        res.append([owner[emails[0]]] + emails)   # any email's owner works — same account
    return res
# INTERNING (string → int id) is the reusable step: DSU wants integers, so map names to ids
# once and work numerically. This is the same move as "map node labels to indices" in graph
# problems (see ../graph-master-framework/04-union-find-toolkit.md).
# Why DSU and not a canonical key: two accounts sharing ANY email merge, and merges chain
# (A∩B ≠ ∅, B∩C ≠ ∅ ⇒ A,B,C one group). Transitivity is the DSU signal.
```

```python
# LC 947 Most Stones Removed with Same Row or Column — the namespace trick.
def remove_stones(stones: list[list[int]]) -> int:
    dsu = DSU(20002)                              # rows 0..10000, columns 10001..20001
    used: set[int] = set()
    for s in stones:
        r, c = s[0], s[1] + 10001                 # SHIFT columns into a separate range so
        dsu.unite(r, c)                           # "row 3" and "column 3" aren't confused
        used.add(r)
        used.add(c)
    roots = {dsu.find(x) for x in used}
    return len(stones) - len(roots)
    # Each connected component of size k can be reduced to 1 stone (remove k−1), so the
    # answer is stones − components. Proving "any component reduces to one" is the interview:
    # a spanning tree of the component has a leaf order you can remove inward.
# The "two kinds of things in one DSU → offset the second kind" trick reappears in
# 2421-style problems and in bipartite-by-DSU (graph framework 04 §6).
```

Also: 305 Number of Islands II (grid DSU, graph framework 04 §2a), 2421 Number of Good Paths
(sort by value, union upward, count pairs per component), 1296 / 846 (ordered greedy instead —
toolkit 07 §3), 2196 Create Binary Tree From Descriptions (§7 below).

---

## 7. Structural identity — subtrees and reconstruction

```python
# LC 572 Subtree of Another Tree — serialize and search, O(n + m).
def serialize(t: "TreeNode | None") -> str:
    if not t:
        return "#"                                # NULL MARKER: mandatory for uniqueness
    # Delimiters matter: "^12" vs "^1^2" must differ.
    return "^" + str(t.val) + serialize(t.left) + serialize(t.right)

def is_subtree(root: "TreeNode | None", sub_root: "TreeNode | None") -> bool:
    a, b = serialize(root), serialize(sub_root)
    return b in a                                 # substring search
# Why '^' before the value: without a separator, a tree with value 12 matches one with
# values 1,2 in the right arrangement. Without '#' for nulls, different shapes serialize
# identically. Those two markers ARE the canonicalization.
# The O(n·m) recursive isSameTree-at-every-node version is also accepted; mention that the
# serialize version is O(n+m) with a proper string matcher (Python's `in` is fast in practice).
# LC 652 Find Duplicate Subtrees is the same serialization plus a count map.
```

```python
# LC 2196 Create Binary Tree From Descriptions — value → node map + a "has parent" set.
def create_binary_tree(descriptions: list[list[int]]) -> "TreeNode | None":
    node: dict[int, TreeNode] = {}
    has_parent: set[int] = set()

    def get(v: int) -> TreeNode:
        if v not in node:
            node[v] = TreeNode(v)                 # create on first mention
        return node[v]

    for parent, child, is_left in descriptions:
        p, c = get(parent), get(child)
        if is_left:
            p.left = c
        else:
            p.right = c
        has_parent.add(child)
    for v, n in node.items():
        if v not in has_parent:
            return n                              # the unique root
    return None
# The reusable shape: "get-or-create by key" + "the root is the node nobody claims".
# 1110 Delete Nodes And Return Forest is the mirror: a set of to-delete values, and a node
# becomes a new root exactly when its parent was deleted.

# LC 105 Construct Binary Tree from Preorder and Inorder — the hash map IS the optimization.
def build_tree(preorder: list[int], inorder: list[int]) -> "TreeNode | None":
    pos = {v: i for i, v in enumerate(inorder)}   # value -> index in inorder: O(1) splits
    p = 0                                         # moving cursor into preorder

    # Build the subtree whose inorder range is [lo, hi].
    # (deep trees: sys.setrecursionlimit may be needed)
    def build(lo: int, hi: int) -> "TreeNode | None":
        nonlocal p
        if lo > hi:
            return None
        val = preorder[p]                         # preorder gives the ROOT next, always
        p += 1
        root = TreeNode(val)
        mid = pos[val]                            # split inorder at the root
        root.left = build(lo, mid - 1)            # LEFT FIRST — preorder demands it
        root.right = build(mid + 1, hi)
        return root

    return build(0, len(inorder) - 1)
# Without the map you scan inorder for the root each time: O(n²). With it, O(n).
# 106 (inorder + postorder) is the mirror image: walk postorder BACKWARDS and build
# RIGHT before LEFT. Say that transformation instead of re-deriving.
# Requires distinct values — the map assumes it. Ask about duplicates.
```

---

## 8. "Map to a smaller universe" — ranking and compression

```python
# LC 1331 Rank Transform of an Array — coordinate compression in four lines.
def array_rank_transform(arr: list[int]) -> list[int]:
    s = sorted(set(arr))                          # set + sorted = distinct sorted
    rank = {v: i + 1 for i, v in enumerate(s)}
    return [rank[x] for x in arr]
# `sorted(set(...))` is THE coordinate-compression idiom. Memorize it: it's the
# precondition for BIT/segment-tree solutions on large or sparse values (307-style problems,
# 315, 3737), and for "rank" outputs.
# Alternative without a dict: rank = bisect_left(s, x) + 1.
```

Other "shrink the universe" moves on your list: 953 Verifying an Alien Dictionary
(`char → rank` array, then pairwise word compare), 1207 Unique Number of Occurrences (counts →
set of counts), 2225 Find Players With Zero or One Losses (loss counts, then two sorted lists),
1512/2364 (index algebra → smaller key space).

---

## Edge-case quick list for this toolkit

- **Delimiters** in composite string keys (`'#'`, `'^'`, `','`) — always.
- **Null markers** in tree serialization — always.
- **gcd reduction + sign normalization** for any ratio or slope key.
- Bijections need **two** maps and a size check first.
- DSU wants integers: **intern** strings to ids; offset the second namespace (rows vs columns).
- Grouping output order is often specified (721 sorts emails) — reread the statement.
- 105/106 assume distinct values; ask.
- `sorted(set(...))` for compression; `bisect_left` to look up a rank.
