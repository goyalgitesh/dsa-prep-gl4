# 06 — DISJOINT SET UNION (Union-Find) and its query patterns

Family: connectivity without paths. DSU answers "are these two in the same group?" and
"how many groups?" It never answers "how far apart are they?"

Assigned problems: 721, 947, 990, 1101, 1319, 1579, 2092, 2421, 959, 305, 803, 1202, 2948,
1061, 952, 924, 1697, 3532, 3534, 3108, 3607, 765, 1632, 737, 839, 128.

---

## 1. Mini decision map — statement cue to DSU flavor

Read the statement. Find the first matching line.

```
What does the statement do to the graph?
│
├─ edges ARRIVE one at a time, question after each ....... plain DSU, track component count
│    ├─ "when do all become connected?" .................. stop when components == 1        (1101)
│    ├─ "how many extra edges do I have?" ................ extra = E − (V − components)     (1319)
│    └─ "which edge closed a cycle?" ..................... first union that returns false   (684)
│
├─ things are GROUPED by a shared property (not by edges) . union the ITEM with the PROPERTY
│    ├─ shared email between accounts ................... anchor every email to email[0]   (721)
│    ├─ shared prime factor between numbers .............. union number with each prime     (952)
│    ├─ shared row or column in a grid ................... union cell with row-node/col-node (947, 1632)
│    └─ equal words are interchangeable .................. union word with word             (737)
│
├─ QUERIES carry a THRESHOLD and can be answered in any order . offline: sort queries + edges,
│      sweep a pointer, union everything under the limit, then answer                       (1697, 3532, 3534, 2421)
│
├─ things get DELETED / destroyed over time ............... reverse time: start from the final
│      state, add back in reverse, DSU only ever unions                                      (803, 305 is the forward twin)
│
├─ answer needs the SMALLEST VALUE in each group .......... min-representative DSU:
│      union keeps the smaller VALUE as the root                                             (1061, 1202-style, 2948, 3607)
│
├─ relations carry a NUMBER (ratio, offset, parity) ....... weighted DSU: store weight-to-parent
│      and compose it during path compression                                                (399 alt, §4)
│
├─ TWO independent traversers on one edge set ............. two DSUs, shared edges first      (1579)
│
└─ walks may REPEAT edges / the whole component matters ... aggregate a monoid per component
       (AND of weights, max of values, size)                                                 (3108, 2421, 924)
```

Two rules that decide DSU vs DFS in one sentence each:

- If the question needs a **distance, a path, or an order**, it is BFS/DFS/Dijkstra, not DSU.
- If edges only ever get **added**, DSU is the cheaper tool. If they get **removed**, either
  reverse time or say that online dynamic connectivity is out of scope.

---

## 2. The core DSU class and its invariants

One class, used unchanged for every problem in this file.

```python
class DisjointSet:
    def __init__(self, n: int):
        self.rank = [0] * (n + 1)
        self.parent = list(range(n + 1))   # every node starts as its own root
        self.size = [1] * (n + 1)

    def find_u_par(self, node: int) -> int:
        # Path compression: point this node straight at the root.
        # The root stays reachable, so the answer never changes; only the depth shrinks.
        # Iterative on purpose: a recursive find can hit Python's recursion limit.
        root = node
        while root != self.parent[root]:
            root = self.parent[root]
        while self.parent[node] != root:
            self.parent[node], node = root, self.parent[node]
        return root

    def union_by_rank(self, u: int, v: int) -> None:
        ulp_u = self.find_u_par(u)
        ulp_v = self.find_u_par(v)
        if ulp_u == ulp_v:
            return                          # already same set, nothing to do
        if self.rank[ulp_u] < self.rank[ulp_v]:
            self.parent[ulp_u] = ulp_v      # smaller rank hangs under bigger rank
        elif self.rank[ulp_v] < self.rank[ulp_u]:
            self.parent[ulp_v] = ulp_u
        else:
            self.parent[ulp_v] = ulp_u      # equal ranks: pick one, its rank grows
            self.rank[ulp_u] += 1

    def union_by_size(self, u: int, v: int) -> None:
        ulp_u = self.find_u_par(u)
        ulp_v = self.find_u_par(v)
        if ulp_u == ulp_v:
            return
        if self.size[ulp_u] < self.size[ulp_v]:
            self.parent[ulp_u] = ulp_v      # smaller tree hangs under bigger tree
            self.size[ulp_v] += self.size[ulp_u]
        else:
            self.parent[ulp_v] = ulp_u
            self.size[ulp_u] += self.size[ulp_v]
```

**Invariants worth saying out loud in an interview**

1. `parent[root] == root` for every root, and following `parent` from any node reaches its root
   in finite steps. Path compression rewrites `parent` only to another node on the same
   root-path, so the reachable root is unchanged.
2. Union by size (or rank) makes the smaller tree hang under the bigger one. A node's depth
   grows only when its whole tree is the smaller side, and that at least doubles the tree size.
   So depth is O(log n) even without compression.
3. Both together give amortized inverse-Ackermann, α(n), per operation. α(n) < 5 for any n that
   fits in memory, so treat DSU operations as effectively constant and write O(E α) in the
   complexity line.
4. Rank is an upper bound on height, not the exact height. After path compression it stops
   being tight. That is fine — it is only used to pick a side.
5. DSU is **not** reversible. There is no split. Every technique in this file that looks like a
   deletion is really an addition read backwards.

### Component count and component size

Two lines of extra bookkeeping cover most follow-ups.

```python
class DisjointSet:
    def __init__(self, n: int):
        self.rank = [0] * (n + 1)
        self.parent = list(range(n + 1))
        self.size = [1] * (n + 1)
        # n+1 slots but component_count = n. That covers BOTH conventions:
        # nodes 1..n leaves slot 0 unused, nodes 0..n-1 leaves slot n unused.
        # The unused slot is never unioned, so it is never counted.
        self.component_count = n            # number of distinct sets right now

    def find_u_par(self, node: int) -> int:
        root = node
        while root != self.parent[root]:
            root = self.parent[root]
        while self.parent[node] != root:    # path compression (iterative)
            self.parent[node], node = root, self.parent[node]
        return root

    # Returns True when a real merge happened. That boolean is the whole trick behind
    # "count useful edges", "which edge closed a cycle", and "when did it all connect".
    def union_by_size(self, u: int, v: int) -> bool:
        ulp_u = self.find_u_par(u)
        ulp_v = self.find_u_par(v)
        if ulp_u == ulp_v:
            return False
        if self.size[ulp_u] < self.size[ulp_v]:
            self.parent[ulp_u] = ulp_v
            self.size[ulp_v] += self.size[ulp_u]
        else:
            self.parent[ulp_v] = ulp_u
            self.size[ulp_u] += self.size[ulp_v]
        self.component_count -= 1
        return True

    def same_set(self, u: int, v: int) -> bool:
        return self.find_u_par(u) == self.find_u_par(v)

    def component_size(self, node: int) -> int:
        return self.size[self.find_u_par(node)]   # size is valid at the ROOT only

    def components(self) -> int:
        return self.component_count

    # Only for the time-bucket trick (LC 2092). Tears one node out of its group.
    # It is NOT a real split: the old root keeps an inflated size and component_count
    # stops being trustworthy. Use it only when neither is queried afterwards.
    def reset(self, node: int) -> None:
        self.parent[node] = node
        self.size[node] = 1
        self.rank[node] = 0
```

`size[x]` is only meaningful when `x` is a root. Reading `size[node]` for a non-root gives a
stale number. Always go through `findUPar` first. This is the single most common DSU bug.

### The min-representative variant

Sometimes the group's identity must be its smallest member, because the answer prints that
member. Then the union rule changes: the smaller **value** becomes the root, and tree balance
is given up.

```python
class MinRepDisjointSet:
    def __init__(self, n: int):
        self.parent = list(range(n))

    def find_u_par(self, node: int) -> int:
        root = node
        while root != self.parent[root]:
            root = self.parent[root]
        while self.parent[node] != root:    # path compression (iterative)
            self.parent[node], node = root, self.parent[node]
        return root

    # The SMALLER index/value wins the root slot, so find_u_par always returns the
    # smallest member of the group. Needed when the answer prints the representative.
    def union_by_smallest(self, u: int, v: int) -> None:
        root_u = self.find_u_par(u)
        root_v = self.find_u_par(v)
        if root_u == root_v:
            return
        if root_u < root_v:
            self.parent[root_v] = root_u
        else:
            self.parent[root_u] = root_v
```

Height is no longer bounded by size, but path compression alone still gives O(log n) amortized,
which is fine for every constraint in this file. Use this for LC 1061. For LC 2948 and LC 3607
you want the smallest **value** or smallest **id** inside a group, which is either this variant
or a plain DSU plus a per-root sorted container — both are shown below.

Every solution below assumes the `DisjointSet` class from this section is in scope, with
`unionBySize` returning `bool` and `components()` available.

---

## 3. The variants, one per assigned problem

### 3.1 Union events on an explicit edge list

#### LC 990 — Satisfiability of Equality Equations · the "positives first" order

Cue: constraints of the form `a==b` and `a!=b` over 26 letters. Two passes. The `==` edges
build the groups. The `!=` edges are then only a check.

```python
class Solution:
    def equationsPossible(self, equations: list[str]) -> bool:
        dsu = DisjointSet(26)                       # letters 'a'..'z' map to 0..25

        # Pass 1: every equality merges. Order among equalities does not matter.
        for equation in equations:
            if equation[1] == '=':
                dsu.union_by_size(ord(equation[0]) - ord('a'), ord(equation[3]) - ord('a'))

        # Pass 2: an inequality is violated only if both letters already share a root.
        for equation in equations:
            if equation[1] == '!' and dsu.same_set(ord(equation[0]) - ord('a'),
                                                   ord(equation[3]) - ord('a')):
                return False

        return True
```

Why two passes and not one: an `a!=b` seen early can be broken by a merge that happens later.
Equality is transitive, inequality is not, so all the transitive closure must be built first.
`"a!=a"` is caught for free because a letter always shares a root with itself.

Time O(n α + 26). Space O(26).

#### LC 1101 — The Earliest Moment When Everyone Become Friends · stop at one component

Cue: timestamped events, "earliest time when all are connected". Sort by time, union, watch the
component count fall to one.

```python
class Solution:
    def earliestAcq(self, logs: list[list[int]], n: int) -> int:
        # logs[i] = [timestamp, personA, personB]. Sorting by the whole row sorts by timestamp.
        logs.sort()

        dsu = DisjointSet(n)                        # people 0..n-1, component_count starts at n
        for log in logs:
            dsu.union_by_size(log[1], log[2])
            # The FIRST moment the count hits 1 is the answer, so return immediately.
            if dsu.components() == 1:
                return log[0]
        return -1                                   # never fully connected
```

Trap: two logs can share a timestamp. Returning inside the loop is still correct, because both
unions at that timestamp happen at the same moment and the answer is that timestamp either way.

Time O(m log m) for the sort, dominating the O(m α) unions. Space O(n).

#### LC 1319 — Number of Operations to Make Network Connected · edge arithmetic

Cue: you may move an existing cable, not add one. So the count of cables is fixed and the only
question is whether there are enough of them.

*Key insight:* joining `c` components needs exactly `c - 1` moves, and a graph with `E` edges,
`V` nodes and `c` components has `E - (V - c)` redundant edges. If `E >= V - 1` then
`E - (V - c) >= c - 1` always holds, so the only failure case is too few cables overall.

```python
class Solution:
    def makeConnected(self, n: int, connections: list[list[int]]) -> int:
        # n nodes need at least n-1 cables to span. No amount of moving fixes a shortage.
        if len(connections) < n - 1:
            return -1

        dsu = DisjointSet(n)
        for connection in connections:
            dsu.union_by_size(connection[0], connection[1])

        return dsu.components() - 1                 # one move merges two components
```

The follow-up "how many cables are redundant?" is `E - (V - components)`, counted directly as
the number of unions that returned `false`.

Time O(E α). Space O(n).

#### LC 1579 — Remove Max Number of Edges to Keep Graph Fully Traversable · two DSUs

Cue: two independent people must each be able to reach everything, and some edges serve both.
Two DSUs, one per person. Shared edges are processed first because a type-3 edge does the work
of two single-type edges at the same price.

```python
class Solution:
    def maxNumEdgesToRemove(self, n: int, edges: list[list[int]]) -> int:
        alice, bob = DisjointSet(n), DisjointSet(n)   # nodes 1..n, slot 0 unused
        used_edges = 0

        # Type 3 FIRST. A shared edge that merges is never worse than two separate edges,
        # and taking it early can only reduce how many single-type edges are needed later.
        for edge in edges:
            if edge[0] != 3:
                continue
            merged_for_alice = alice.union_by_size(edge[1], edge[2])
            merged_for_bob = bob.union_by_size(edge[1], edge[2])
            # During this phase both DSUs hold identical state, so the two flags always agree.
            if merged_for_alice or merged_for_bob:
                used_edges += 1

        # Then the private edges, each into its owner's DSU only.
        for edge in edges:
            if edge[0] == 1 and alice.union_by_size(edge[1], edge[2]):
                used_edges += 1
            if edge[0] == 2 and bob.union_by_size(edge[1], edge[2]):
                used_edges += 1

        # components() counts nodes 1..n because slot 0 is never unioned.
        if alice.components() != 1 or bob.components() != 1:
            return -1

        return len(edges) - used_edges
```

Trap: doing type 1 and 2 before type 3. Then a shared edge arrives to find both sides already
joined, gets discarded, and you have paid for two edges where one would have done. The greedy
order is the whole solution.

Time O(E α). Space O(n).

### 3.2 Grouping by a shared property

The move: when items are related through something they *share*, make the shared thing a node
too. Then one union per (item, property) pair replaces an all-pairs comparison.

#### LC 721 — Accounts Merge · anchor every email to the account's first email

Cue: two accounts merge when they share any email. Comparing every pair of accounts is O(n²·k).
Instead, union each email of an account with that account's **first** email. One anchor makes
the whole account one group, and a repeated email across accounts links the anchors.

```python
class Solution:
    def accountsMerge(self, accounts: list[list[str]]) -> list[list[str]]:
        id_of_email: dict[str, int] = {}       # email -> dense node id
        name_of_email: dict[str, str] = {}     # email -> owner name (same for a whole group)
        next_id = 0

        for account in accounts:
            for j in range(1, len(account)):
                if account[j] not in id_of_email:
                    id_of_email[account[j]] = next_id
                    next_id += 1
                name_of_email[account[j]] = account[0]

        dsu = DisjointSet(next_id)
        for account in accounts:
            for j in range(2, len(account)):
                # Anchor on account[1]. Every email in this row joins the first email's group.
                dsu.union_by_size(id_of_email[account[1]], id_of_email[account[j]])

        emails_of_root: list[list[str]] = [[] for _ in range(next_id)]
        for email, node_id in id_of_email.items():
            emails_of_root[dsu.find_u_par(node_id)].append(email)

        answer: list[list[str]] = []
        for root in range(next_id):
            if not emails_of_root[root]:
                continue
            emails_of_root[root].sort()                       # output must be sorted
            group = [name_of_email[emails_of_root[root][0]]]  # name first, then emails
            group.extend(emails_of_root[root])
            answer.append(group)
        return answer
```

Traps:
- Two different people can share a name. Never union on the name, only on emails.
- The name must come from the group, not from `accounts[root][0]` — `root` is an email id here,
  not an account index.
- The emails inside a group must be sorted. The groups themselves may be in any order.

Time O(total emails · log(total emails)) for the sorting, plus O(total emails · α) for unions.
Space O(total emails).

Alternative shape: DSU over **account indices**, with a map email -> first account that claimed
it. Same complexity, and slightly less bookkeeping if the name is needed. Either is fine to
present; say which one you are doing before you write it.

#### LC 947 — Most Stones Removed with Same Row or Column · the node-doubling trick

Cue: stones interact when they share a row or a column. Do not build stone-to-stone edges —
that is O(n²). Make each **row** a node and each **column** a node, and union the two nodes a
stone sits on.

*Key insight:* inside one connected group of rows and columns you can always remove every stone
but one. So the answer is `stones - components`, and no simulation is needed.

```python
class Solution:
    def removeStones(self, stones: list[list[int]]) -> int:
        column_offset = 10001                       # coordinates are 0..10000, so this cannot collide
        dsu = DisjointSet(2 * column_offset)

        used_nodes: set[int] = set()                # only rows/columns that actually hold a stone
        for stone in stones:
            row_node = stone[0]
            column_node = stone[1] + column_offset
            dsu.union_by_size(row_node, column_node)  # this stone glues its row to its column
            used_nodes.add(row_node)
            used_nodes.add(column_node)

        distinct_roots = {dsu.find_u_par(node) for node in used_nodes}

        # Every group collapses to exactly one surviving stone.
        return len(stones) - len(distinct_roots)
```

Traps:
- Using `dsu.components()` here is wrong. It counts all 20002 slots, including rows and columns
  that hold no stone. Count roots over the *used* nodes only.
- The offset must exceed the maximum coordinate. `+10001` for a 0..10000 range; a bare `+10000`
  collides at row 10000 and column 0.

Why "all but one" is always achievable: pick any spanning tree of the group and remove stones
leaf-first. Each removal still has a same-row or same-column partner at the time it happens.

Time O(n α). Space O(max coordinate).

#### LC 952 — Largest Component Size by Common Factor · union a number with its prime factors

Cue: two numbers are related when `gcd > 1`. All-pairs gcd is O(n² log V). Instead union each
number with every **prime factor** it has. Two numbers sharing a prime end up in the same group
transitively.

```python
class Solution:
    def largestComponentSize(self, nums: list[int]) -> int:
        max_value = max(nums)
        dsu = DisjointSet(max_value)                # nodes are VALUES and their prime factors

        for value in nums:
            remaining = value
            factor = 2
            while factor * factor <= remaining:     # Python ints cannot overflow, no cast needed
                if remaining % factor == 0:
                    dsu.union_by_size(value, factor)    # the number joins this prime's group
                    while remaining % factor == 0:
                        remaining //= factor
                factor += 1
            if remaining > 1:
                dsu.union_by_size(value, remaining)     # the leftover prime

        # Count only the input numbers, not the prime-factor helper nodes.
        count_of_root: dict[int, int] = {}
        best = 0
        for value in nums:
            root = dsu.find_u_par(value)
            count_of_root[root] = count_of_root.get(root, 0) + 1
            best = max(best, count_of_root[root])
        return best
```

Traps:
- `nums` can contain `1`. It has no prime factor, so it stays alone — a group of size 1. Correct,
  because `gcd(1, x) == 1` for every x.
- Do not count helper nodes in the size. A prime node inflates the group size if you read
  `size[root]` directly. Recount over `nums`.
- Trial division must stop at `sqrt(remaining)`, not `sqrt(value)`, or the loop is slower than it
  needs to be. Either bound is correct; the tighter one is faster.

Time O(n · sqrt(maxValue) · α). Space O(maxValue).

#### LC 737 — Sentence Similarity II · similarity is transitive here

Cue: word pairs are declared similar, and similarity is transitive. That is exactly a DSU over
words. The only wrinkle is that words are strings, so map them to ids first.

```python
class Solution:
    def areSentencesSimilarTwo(self, sentence1: list[str], sentence2: list[str],
                               similarPairs: list[list[str]]) -> bool:
        if len(sentence1) != len(sentence2):
            return False   # length mismatch is an instant no

        id_of_word: dict[str, int] = {}

        def id_for(word: str) -> int:
            if word not in id_of_word:
                id_of_word[word] = len(id_of_word)
            return id_of_word[word]

        for a, b in similarPairs:
            id_for(a)
            id_for(b)

        dsu = DisjointSet(len(id_of_word))
        for a, b in similarPairs:
            dsu.union_by_size(id_of_word[a], id_of_word[b])

        for first, second in zip(sentence1, sentence2):
            if first == second:
                continue          # identical words are always similar
            # A word absent from every pair can only match itself.
            if first not in id_of_word or second not in id_of_word:
                return False
            if not dsu.same_set(id_of_word[first], id_of_word[second]):
                return False
        return True
```

Contrast with LC 734 (Sentence Similarity I): there similarity is **not** transitive, so DSU is
wrong and a hash set of pairs is right. The interviewer flipping one word in the statement flips
the whole tool. Say the transitivity check out loud before choosing.

Time O(P α + n). Space O(P).

#### LC 839 — Similar String Groups · pairwise check, then union

Cue: strings are similar if they differ in at most two positions (one swap). No shared-property
node exists here, so you do pay the O(n²) comparison — but each comparison is O(L) and n is
small (n ≤ 300).

```python
class Solution:
    def numSimilarGroups(self, strs: list[str]) -> int:
        n = len(strs)
        dsu = DisjointSet(n)

        def is_similar(a: str, b: str) -> bool:
            mismatches = 0
            for x, y in zip(a, b):
                if x == y:
                    continue
                mismatches += 1
                if mismatches > 2:
                    return False   # more than one swap can explain it
            return True            # 0 mismatches (equal) or exactly 2 (one swap)

        for i in range(n):
            for j in range(i + 1, n):
                if is_similar(strs[i], strs[j]):
                    dsu.union_by_size(i, j)

        # Nodes are 0..n-1 and slot n is never unioned, so components() is exactly the answer.
        return dsu.components()
```

Traps:
- A mismatch count of exactly 1 is impossible for anagrams of each other, but the input
  guarantees anagrams, so `<= 2` is the right test. Do not special-case 1.
- The alternative "generate all swaps of each string and look them up" is O(n · L²) lookups,
  better when `L` is small and `n` is large. Mention the crossover: pairwise wins when
  `n · L < L²`, i.e. when the strings are long relative to the list.

Time O(n² L + n² α). Space O(n).

#### LC 2092 — Find All People With Secret · time buckets plus the reset workaround

Cue: meetings happen at timestamps, and the secret only flows to people who are in a connected
chat with a secret-holder **at that timestamp**. Later meetings must not inherit a connection
that was never a secret-sharing one.

*Key insight:* DSU cannot un-union. So process meetings in time buckets, union everyone inside a
bucket, then **reset** every person in that bucket who did not end up connected to person 0.
Resetting is the stand-in for the split DSU does not support.

```python
class Solution:
    def findAllPeople(self, n: int, meetings: list[list[int]], firstPerson: int) -> list[int]:
        meetings.sort(key=lambda m: m[2])

        dsu = DisjointSet(n)
        dsu.union_by_size(0, firstPerson)           # person 0 tells firstPerson at time 0

        total_meetings = len(meetings)
        index = 0
        while index < total_meetings:
            current_time = meetings[index][2]
            people_in_bucket: list[int] = []

            # All meetings at the same timestamp happen simultaneously, so union them all first.
            while index < total_meetings and meetings[index][2] == current_time:
                dsu.union_by_size(meetings[index][0], meetings[index][1])
                people_in_bucket.append(meetings[index][0])
                people_in_bucket.append(meetings[index][1])
                index += 1

            # Anyone in this bucket who is still not with person 0 learned nothing.
            # Tear them out so a future meeting does not treat them as a secret-holder.
            for person in people_in_bucket:
                if not dsu.same_set(person, 0):
                    dsu.reset(person)

        return [person for person in range(n) if dsu.same_set(person, 0)]
```

Why the reset is necessary: suppose 1 and 2 meet at time 5 with no secret, then 0 and 1 meet at
time 10. Without the reset, 2 is still glued to 1 and would wrongly receive the secret at time
10. The correct answer gives it to 1 only.

Why it is safe to reset the whole bucket: if nobody in a chat had the secret, the chat carries no
information forward at all, so flattening those people to singletons loses nothing.

Traps:
- Bucket by timestamp, not per meeting. A single-meeting loop misses simultaneous chains like
  `(0,1,t)` and `(1,2,t)` — both people learn it at the same moment.
- `dsu.components()` and `componentSize` are meaningless after any `reset`. Do not query them.
- Sort by `meetings[i][2]` only. Sorting whole rows sorts by person id first and is wrong here.

Time O(m log m). Space O(n + m).

### 3.3 Offline threshold queries — sort both sides and sweep

The pattern: every query has a limit. Sort the edges by weight and the queries by limit, then
walk one pointer through the edges, unioning everything below the current limit before answering.
Each edge is unioned once for the whole run instead of once per query.

The cost of the pattern is that answers come out of order. Keep the original query index.

#### LC 1697 — Checking Existence of Edge Length Limited Paths · the canonical sweep

```python
class Solution:
    def distanceLimitedPathsExist(self, n: int, edgeList: list[list[int]],
                                  queries: list[list[int]]) -> list[bool]:
        edgeList.sort(key=lambda e: e[2])

        query_count = len(queries)
        # Sort query INDICES, not the queries themselves, so answers can go back in place.
        query_order = sorted(range(query_count), key=lambda i: queries[i][2])

        dsu = DisjointSet(n)
        answer = [False] * query_count
        edge_index = 0

        for query_index in query_order:
            limit = queries[query_index][2]
            # The limit is STRICT, so only edges with weight < limit may be used.
            while edge_index < len(edgeList) and edgeList[edge_index][2] < limit:
                dsu.union_by_size(edgeList[edge_index][0], edgeList[edge_index][1])
                edge_index += 1
            answer[query_index] = dsu.same_set(queries[query_index][0], queries[query_index][1])
        return answer
```

Traps:
- `<` versus `<=`. This problem says strictly less than. LC 2503 and LC 1631 use `<=`. Read the
  word "strictly" out loud when you find it.
- Sorting `queries` in place destroys the output order. Sort an index array.
- The edge pointer never resets. That is what makes the whole run O(E α) instead of O(Q · E α).

Time O(E log E + Q log Q + (E + Q) α). Space O(n + Q).

Follow-up if queries must be answered **online** (each one before the next arrives): DSU offline
no longer applies. Then build a maximum spanning tree and answer with binary lifting on the
minimum edge along the tree path, or use a Kruskal reconstruction tree.

#### LC 3532 — Path Existence Queries in a Graph I · sorted values make intervals

Cue: `nums` is already sorted and an edge exists whenever two values differ by at most `maxDiff`.

*Key insight:* with sorted values, if `i` and `j` are connected at all, they are connected through
the chain of positions between them. So only the **adjacent** gaps matter. A gap bigger than
`maxDiff` is a wall, and the components are contiguous intervals.

```python
class Solution:
    def pathExistenceQueries(self, n: int, nums: list[int], maxDiff: int,
                             queries: list[list[int]]) -> list[bool]:
        dsu = DisjointSet(n)
        for i in range(n - 1):
            # A single adjacent gap that fits keeps the interval alive.
            if nums[i + 1] - nums[i] <= maxDiff:
                dsu.union_by_size(i, i + 1)

        return [dsu.same_set(u, v) for u, v in queries]
```

Why non-adjacent pairs never need their own edge: if `nums[j] - nums[i] <= maxDiff` for `i < j`,
then every gap inside `[i, j]` is at most that, so the chain of adjacent edges already exists.

Say the DSU-free version too, because an interviewer will ask: a prefix `componentId` array where
`componentId[i] = componentId[i-1] + (gap > maxDiff)` answers each query with one comparison, in
O(n + Q) with no DSU at all. DSU here is a familiar wrapper around an interval scan.

Time O(n α + Q α). Space O(n).

#### LC 3534 — Path Existence Queries in a Graph II · existence is DSU, the COUNT is not

Cue: same graph, but the question is the **minimum number of edges** on a path. DSU answers only
the `-1` case. Counting needs a different tool.

*Key insight:* sort positions by value. From a position `p`, one edge reaches every position up to
`reach[p]`, the furthest position whose value is still within `maxDiff`. `reach` is non-decreasing,
so the fewest-edges walk is the greedy "always jump as far as possible" — and greedy jumps are
counted fast with binary lifting.

```python
class Solution:
    def pathExistenceQueries(self, n: int, nums: list[int], maxDiff: int,
                             queries: list[list[int]]) -> list[int]:
        order = sorted(range(n), key=lambda i: nums[i])

        position_of = [0] * n
        sorted_values = [0] * n
        for position in range(n):
            position_of[order[position]] = position
            sorted_values[position] = nums[order[position]]

        # Component id per sorted position. A gap wider than maxDiff is a wall (same idea as 3532).
        component_of = [0] * n
        for position in range(1, n):
            component_of[position] = component_of[position - 1] + (
                1 if sorted_values[position] - sorted_values[position - 1] > maxDiff else 0)

        # reach[position] = furthest sorted position reachable with ONE edge.
        reach = [0] * n
        furthest = 0
        for position in range(n):
            if furthest < position:
                furthest = position
            while furthest + 1 < n and sorted_values[furthest + 1] - sorted_values[position] <= maxDiff:
                furthest += 1
            reach[position] = furthest

        levels = 17                                 # 2^17 > 100000
        jump = [[0] * n for _ in range(levels)]
        jump[0] = reach[:]
        for level in range(1, levels):
            for position in range(n):
                jump[level][position] = jump[level - 1][jump[level - 1][position]]

        answer: list[int] = []
        for u, v in queries:
            frm = position_of[u]
            to = position_of[v]
            if frm > to:
                frm, to = to, frm
            if component_of[frm] != component_of[to]:
                answer.append(-1)
                continue
            if frm == to:
                answer.append(0)
                continue

            # Take the biggest jumps that still land SHORT of the target, then one final edge.
            steps, current = 0, frm
            for level in range(levels - 1, -1, -1):
                if jump[level][current] < to:
                    current = jump[level][current]
                    steps += 1 << level
            answer.append(steps + 1)
        return answer
```

Traps:
- `nums` is **not** sorted in this version. Sort an index array and keep `positionOf` to translate
  a query's node id into a sorted position.
- Jump while `jump[level][current] < to`, never `<= to`. Landing on or past `to` must be the final
  single edge, counted once outside the loop.
- `from == to` is 0 edges, not 1.

Time O(n log n + Q log n). Space O(n log n).

#### LC 2421 — Number of Good Paths · activate values in ascending order

Cue: a path is good when both endpoints have the same value and no node inside exceeds it. That
"nothing inside is bigger" is the signal to add nodes in increasing value order — then anything
already merged is automatically no bigger.

*Key insight:* sort edges by `max(value of its two endpoints)`. When an edge is processed, both
components contain only nodes at or below that maximum. If the two components have the *same*
maximum value, every pair (one node at the max on each side) is a new good path, so add
`countOfMax[left] * countOfMax[right]`.

```python
class Solution:
    def numberOfGoodPaths(self, vals: list[int], edges: list[list[int]]) -> int:
        n = len(vals)

        # Order edges by the larger of their two endpoint values.
        edges.sort(key=lambda e: max(vals[e[0]], vals[e[1]]))

        dsu = DisjointSet(n)
        max_value = vals[:]                         # max_value[root] = biggest value in that component
        count_of_max = [1] * n                      # how many nodes hold that biggest value
        good_paths = n                              # every single node is a good path by itself

        for edge in edges:
            root_u = dsu.find_u_par(edge[0])
            root_v = dsu.find_u_par(edge[1])
            if root_u == root_v:
                continue                            # a tree has no repeats, but stay safe

            if max_value[root_u] == max_value[root_v]:
                # Every max-node on the left pairs with every max-node on the right.
                good_paths += count_of_max[root_u] * count_of_max[root_v]   # Python ints do not overflow
                new_max = max_value[root_u]
                new_count = count_of_max[root_u] + count_of_max[root_v]
            elif max_value[root_u] > max_value[root_v]:
                new_max = max_value[root_u]
                new_count = count_of_max[root_u]    # the smaller side's nodes can never be endpoints
            else:
                new_max = max_value[root_v]
                new_count = count_of_max[root_v]

            dsu.union_by_size(edge[0], edge[1])
            new_root = dsu.find_u_par(edge[0])      # union by size may pick either side as root
            max_value[new_root] = new_max
            count_of_max[new_root] = new_count
        return good_paths
```

Traps:
- Read the new root **after** the union. Writing metadata to `rootU` assumes union by size chose
  it, which it often did not. This is the number-one bug in this problem.
- Sort by `max` of the endpoints, not by either endpoint alone.
- Start the count at `n`, because a single node is a valid path of length 1.
- The product needs 64 bits when the tree is one big block of equal values.

Time O(n log n). Space O(n).

#### LC 1632 — Rank Transform of a Matrix · a fresh DSU per value

Cue: equal values in the same row or column must get the **same** rank, and rank must exceed
everything smaller in that row and column. Two ideas stack: process distinct values in ascending
order, and for each value union its cells through shared rows and columns.

```python
from collections import defaultdict


class Solution:
    def matrixRankTransform(self, matrix: list[list[int]]) -> list[list[int]]:
        rows, cols = len(matrix), len(matrix[0])

        cells_of_value: dict[int, list[tuple[int, int]]] = defaultdict(list)
        for row in range(rows):
            for col in range(cols):
                cells_of_value[matrix[row][col]].append((row, col))

        row_max_rank = [0] * rows
        col_max_rank = [0] * cols
        answer = [[0] * cols for _ in range(rows)]

        for value in sorted(cells_of_value):         # sorted keys = values in ascending order
            cells = cells_of_value[value]

            # Fresh DSU per value. Rows are 0..rows-1, columns are shifted to rows..rows+cols-1.
            dsu = DisjointSet(rows + cols)
            for r, c in cells:
                dsu.union_by_size(r, rows + c)

            # Every cell in one group must share a rank, so take the max requirement of the group.
            rank_of_group: dict[int, int] = defaultdict(int)
            for r, c in cells:
                group = dsu.find_u_par(r)
                required = max(row_max_rank[r], col_max_rank[c]) + 1
                rank_of_group[group] = max(rank_of_group[group], required)

            for r, c in cells:
                rank = rank_of_group[dsu.find_u_par(r)]
                answer[r][c] = rank
                row_max_rank[r] = max(row_max_rank[r], rank)
                col_max_rank[c] = max(col_max_rank[c], rank)
        return answer
```

Traps:
- The DSU must be rebuilt per value. Equal values in different value-groups are unrelated, and
  reusing one DSU glues them wrongly.
- Do not update `rowMaxRank` inside the first loop over cells. All ranks in a group are decided
  first, then written. Interleaving gives different ranks to cells that must match.
- Two cells with the same value in the same row are linked through the row node even when they are
  far apart. That is exactly why rows and columns are nodes.
- The same value can appear in two disconnected groups and get two different ranks. That is legal.

Time O(rows · cols · log(rows · cols)) for the value map, plus O(rows · cols · α) for unions.
Space O(rows · cols).

### 3.4 Smallest-representative grouping

Three problems share one shape: swaps are free inside a component, so the best arrangement is
"sort the values of the component and drop them into the component's indices in ascending order".
One problem needs the smaller *value* to be the root instead.

#### LC 1202 — Smallest String With Swaps · free swaps inside a component

Cue: pairs of indices may be swapped, any number of times, in any order.

*Key insight:* repeated swaps along a connected set of index pairs generate **every** permutation
of those indices. So the component's characters can be rearranged freely. Sort them and write them
back into the component's indices in increasing index order.

```python
from collections import defaultdict


class Solution:
    def smallestStringWithSwaps(self, s: str, pairs: list[list[int]]) -> str:
        n = len(s)
        dsu = DisjointSet(n)
        for a, b in pairs:
            dsu.union_by_size(a, b)

        # Walking i upward means each bucket comes out already in ascending index order.
        indices_of_root: dict[int, list[int]] = defaultdict(list)
        for i in range(n):
            indices_of_root[dsu.find_u_par(i)].append(i)

        answer = list(s)                              # strings are immutable in Python
        for indices in indices_of_root.values():
            characters = sorted(s[index] for index in indices)
            # Smallest character to the smallest index gives the lexicographically smallest string.
            for k, index in enumerate(indices):
                answer[index] = characters[k]
        return "".join(answer)
```

Why the greedy is optimal: the earliest index dominates the comparison, so it must hold the
smallest character available to it. Repeat the argument for the next index. Nothing later can pay
for a worse choice earlier.

Time O(n log n + P α). Space O(n).

#### LC 2948 — Lexicographically Smallest Array by Swapping Elements · the same shape, grouped by value

Cue: two elements may be swapped when their **values** differ by at most `limit`. The pairs are
implicit, so the grouping has to be discovered.

*Key insight:* sort by value. Two values are in the same swap group exactly when the chain of
adjacent sorted gaps between them all fit inside `limit` — the interval argument from LC 3532.
Then it is LC 1202: sort the group's values, write them into the group's indices in ascending
index order.

```python
from collections import defaultdict


class Solution:
    def lexicographicallySmallestArray(self, nums: list[int], limit: int) -> list[int]:
        n = len(nums)
        order = sorted(range(n), key=lambda i: nums[i])

        dsu = DisjointSet(n)
        for position in range(n - 1):
            # Only adjacent sorted values need an edge; transitivity covers the rest.
            if nums[order[position + 1]] - nums[order[position]] <= limit:
                dsu.union_by_size(order[position], order[position + 1])

        indices_of_root: dict[int, list[int]] = defaultdict(list)   # buckets of original indices, ascending
        for i in range(n):
            indices_of_root[dsu.find_u_par(i)].append(i)

        answer = [0] * n
        for indices in indices_of_root.values():
            values = sorted(nums[index] for index in indices)
            for k, index in enumerate(indices):
                answer[index] = values[k]
        return answer
```

Traps:
- Do not union every pair within `limit`. That is O(n²) and times out. Adjacent-in-sorted-order is
  enough and it is the whole insight.
- The group's **indices** must be sorted ascending, and the group's **values** sorted ascending,
  then matched up. Mixing sorted-by-value order into the index list scrambles the output.
- `limit` compares values, never indices.

Time O(n log n). Space O(n).

#### LC 1061 — Lexicographically Smallest Equivalent String · union keeps the smaller letter

Cue: letters are declared equivalent, transitively, and the output must print the smallest letter
of each group. That is the min-representative DSU: make the smaller letter the root so `findUPar`
returns the answer directly.

```python
class Solution:
    def smallestEquivalentString(self, s1: str, s2: str, baseStr: str) -> str:
        dsu = MinRepDisjointSet(26)
        for a, b in zip(s1, s2):
            dsu.union_by_smallest(ord(a) - ord('a'), ord(b) - ord('a'))

        # The root IS the smallest letter of the group, so no extra scan is needed.
        return "".join(chr(ord('a') + dsu.find_u_par(ord(ch) - ord('a'))) for ch in baseStr)
```

Why give up union by size here: the alphabet is 26 letters, so tree height is irrelevant, and
keeping the smaller letter at the root turns the answer lookup into a single `findUPar`. With union
by size you would instead have to track `minLetter[root]` alongside — also correct, one more array.
Say both, pick the smaller code.

Time O(n + m). Space O(26).

#### LC 3607 — Power Grid Maintenance · smallest online id, answered online

Cue: components are fixed, but stations go **offline** over time and each query wants the smallest
**online** id in the component. The graph never changes, so DSU is built once. The changing part is
per-component membership, which needs an ordered container.

```python
from collections import defaultdict
from sortedcontainers import SortedList   # pip install sortedcontainers; or use bisect.insort on a list


class Solution:
    def processQueries(self, c: int, connections: list[list[int]],
                       queries: list[list[int]]) -> list[int]:
        dsu = DisjointSet(c)                          # stations 1..c
        for a, b in connections:
            dsu.union_by_size(a, b)

        # One ordered set of ONLINE ids per component root. online[0] is the smallest, O(1).
        online_of_root: dict[int, SortedList] = defaultdict(SortedList)
        for station in range(1, c + 1):
            online_of_root[dsu.find_u_par(station)].add(station)

        is_online = [True] * (c + 1)
        answer: list[int] = []
        for type_, station in queries:
            if type_ == 2:
                if is_online[station]:
                    is_online[station] = False
                    online_of_root[dsu.find_u_par(station)].discard(station)
            else:
                # A station that is up serves itself, and nothing can beat that.
                if is_online[station]:
                    answer.append(station)
                    continue
                online = online_of_root[dsu.find_u_par(station)]
                answer.append(-1 if not online else online[0])
        return answer
```

Traps:
- Going offline does **not** split the grid. The component is defined by cables, not by power state.
  Never try to un-union here.
- A repeated type-2 on the same station must be idempotent, or the set erase corrupts the count.
- A min-heap with lazy deletion also works and is faster in practice: pop stale offline ids on read.
  A `set` is chosen here because the erase is explicit and easier to argue.

Time O((c + Q) log c). Space O(c).

### 3.5 Grids: subdivide the cell, or add cells over time

#### LC 959 — Regions Cut By Slashes · four triangles per cell

Cue: a slash cuts *through* a cell, so the cell is not one node. Split every cell into four
triangles and let the character decide which triangles are joined.

*Key insight:* number the triangles 0 top, 1 right, 2 bottom, 3 left. `'/'` joins {top,left} and
{right,bottom}. `'\'` joins {top,right} and {bottom,left}. A blank joins all four. Then glue
neighbouring cells: my right triangle to the next cell's left triangle, my bottom to the cell below's
top. The region count is the component count.

```python
class Solution:
    def regionsBySlashes(self, grid: list[str]) -> int:
        n = len(grid)
        dsu = DisjointSet(4 * n * n)

        # part: 0 top, 1 right, 2 bottom, 3 left
        def triangle(row: int, col: int, part: int) -> int:
            return (row * n + col) * 4 + part

        for row in range(n):
            for col in range(n):
                cell = grid[row][col]
                if cell == '/':
                    dsu.union_by_size(triangle(row, col, 0), triangle(row, col, 3))
                    dsu.union_by_size(triangle(row, col, 1), triangle(row, col, 2))
                elif cell == '\\':
                    dsu.union_by_size(triangle(row, col, 0), triangle(row, col, 1))
                    dsu.union_by_size(triangle(row, col, 2), triangle(row, col, 3))
                else:                                    # blank cell is one open region
                    dsu.union_by_size(triangle(row, col, 0), triangle(row, col, 1))
                    dsu.union_by_size(triangle(row, col, 1), triangle(row, col, 2))
                    dsu.union_by_size(triangle(row, col, 2), triangle(row, col, 3))
                # Only right and down are needed. Left and up were handled by the earlier cell.
                if col + 1 < n:
                    dsu.union_by_size(triangle(row, col, 1), triangle(row, col + 1, 3))
                if row + 1 < n:
                    dsu.union_by_size(triangle(row, col, 2), triangle(row + 1, col, 0))

        return dsu.components()
```

Traps:
- In Python the backslash character is written `'\\'`. Forgetting the escape is a syntax error at
  best and a silent wrong branch at worst.
- Unioning all four neighbours instead of right and down still works but doubles the unions. Say
  which you are doing.
- The alternative is to scale the grid 3× and flood fill. Same answer, more memory, and easier to
  botch the diagonal drawing. Mention it as the fallback if the triangle indexing does not come out.

Time O(n² α). Space O(n²).

#### LC 305 — Number of Islands II · maintain the count as land appears

Cue: land is added one cell at a time and the island count is wanted after each addition. Adding is
DSU's native direction, so this is the straightforward version of the reverse-time trick.

*Key insight:* a new land cell starts as its own island, so add one. Then for each of its up-to-four
land neighbours, a **successful** union means two islands became one, so subtract one. The boolean
return from `unionBySize` is the whole bookkeeping.

```python
class Solution:
    def numIslands2(self, m: int, n: int, positions: list[list[int]]) -> list[int]:
        dsu = DisjointSet(m * n)
        is_land = [False] * (m * n)
        islands = 0
        row_step = (-1, 1, 0, 0)
        col_step = (0, 0, -1, 1)

        answer: list[int] = []
        for row, col in positions:
            cell = row * n + col

            # The same cell can be added twice. The second time changes nothing.
            if is_land[cell]:
                answer.append(islands)
                continue
            is_land[cell] = True
            islands += 1                                 # new cell is its own island for now

            for direction in range(4):
                next_row = row + row_step[direction]
                next_col = col + col_step[direction]
                if next_row < 0 or next_row >= m or next_col < 0 or next_col >= n:
                    continue
                neighbour = next_row * n + next_col
                if not is_land[neighbour]:
                    continue
                # A real merge means two islands collapsed into one.
                if dsu.union_by_size(cell, neighbour):
                    islands -= 1
            answer.append(islands)
        return answer
```

Traps:
- Duplicate positions. Without the `isLand` guard the count drifts upward permanently.
- Only union with neighbours that are already land. Unioning with water pre-merges cells that are
  not connected yet.
- `dsu.components()` is useless here, because water cells are also slots in the DSU. Track `islands`
  explicitly.

Time O(k α) for k positions. Space O(m n).

### 3.6 Reverse time — the only way DSU handles deletion

DSU has no split. When the statement removes things, run the timeline backwards so every removal
becomes an addition.

#### LC 803 — Bricks Falling When Hit · virtual roof node, processed backwards

Cue: bricks are erased one at a time and each erase can make a whole cluster fall. Forward
simulation would need a flood fill per hit, which is O(hits · m · n).

*Key insight:* two ideas stack.
1. Add a **virtual roof node**. A brick is stable exactly when it is in the roof's component. That
   turns "is it attached to the top row" into one `findUPar`.
2. Erase every hit up front, union what survives, then **add the hits back in reverse order**. The
   bricks that become newly stable when a brick is added back are exactly the bricks that fell when
   it was removed, minus the added brick itself.

```python
class Solution:
    def hitBricks(self, grid: list[list[int]], hits: list[list[int]]) -> list[int]:
        m, n = len(grid), len(grid[0])
        roof = m * n                                  # every top-row brick hangs from this node

        def id_(row: int, col: int) -> int:
            return row * n + col

        # Step 1: remove ALL hits first, and record which hits actually took a brick away.
        remaining = [row[:] for row in grid]
        was_brick = [False] * len(hits)
        for index, (row, col) in enumerate(hits):
            if remaining[row][col] == 1:
                remaining[row][col] = 0
                was_brick[index] = True

        # Step 2: union what is left standing. This is the state AFTER all hits.
        dsu = DisjointSet(m * n + 1)                  # slots 0..m*n, the roof included
        for row in range(m):
            for col in range(n):
                if not remaining[row][col]:
                    continue
                if row == 0:
                    dsu.union_by_size(id_(row, col), roof)
                if row + 1 < m and remaining[row + 1][col]:
                    dsu.union_by_size(id_(row, col), id_(row + 1, col))
                if col + 1 < n and remaining[row][col + 1]:
                    dsu.union_by_size(id_(row, col), id_(row, col + 1))

        row_step = (-1, 1, 0, 0)
        col_step = (0, 0, -1, 1)

        # Step 3: walk the hits backwards, putting bricks back.
        answer = [0] * len(hits)
        for index in range(len(hits) - 1, -1, -1):
            if not was_brick[index]:
                continue                              # hit on empty space: nothing fell, answer stays 0
            row, col = hits[index]

            stable_before = dsu.component_size(roof)
            remaining[row][col] = 1
            if row == 0:
                dsu.union_by_size(id_(row, col), roof)
            for direction in range(4):
                next_row = row + row_step[direction]
                next_col = col + col_step[direction]
                if next_row < 0 or next_row >= m or next_col < 0 or next_col >= n:
                    continue
                if remaining[next_row][next_col]:
                    dsu.union_by_size(id_(row, col), id_(next_row, next_col))
            stable_after = dsu.component_size(roof)

            # Everything newly attached to the roof, except the restored brick itself, had fallen.
            answer[index] = max(0, stable_after - stable_before - 1)
        return answer
```

Traps:
- The `-1`. The restored brick itself joins the roof component but it did not "fall" — it was erased.
  Forgetting this is off-by-one on every non-zero answer.
- `max(0, ...)`. When the restored brick lands in mid-air, nothing becomes stable and the difference
  is 0 or negative-looking. Clamp it.
- A hit on a cell that is already empty must answer 0 and must not be added back as a brick. The
  `wasBrick` array handles the empty case and duplicate hits at once.
- `componentSize(roof)` includes the roof node, which is a constant, so the difference is unaffected.
  Do not try to "correct" for it twice.
- Removing hits one at a time before building the DSU does not work. The whole point is that the
  initial DSU represents the *final* state.

Time O(m n α + hits · α). Space O(m n).

### 3.7 Component-wide aggregates and count arithmetic

#### LC 3108 — Minimum Cost Walk in Weighted Graph · AND over the whole component

Cue: it is a **walk**, not a path. Edges and nodes may repeat, and the cost is the bitwise AND of
every edge used.

*Key insight:* AND only ever clears bits, and revisiting an edge is free in AND terms because
`x & x == x`. Since a walk can wander over the entire component and come back, the best achievable
cost is the AND of **all** edges in that component. No path finding at all.

```python
class Solution:
    def minimumCost(self, n: int, edges: list[list[int]], query: list[list[int]]) -> list[int]:
        dsu = DisjointSet(n)
        for a, b, _ in edges:
            dsu.union_by_size(a, b)

        # -1 is all bits set, the identity for AND (Python's negative ints behave as infinite two's complement).
        and_of_component = [-1] * n
        for a, _, w in edges:
            and_of_component[dsu.find_u_par(a)] &= w

        answer: list[int] = []
        for u, v in query:
            if u == v:
                answer.append(0)          # empty walk costs 0
                continue
            if not dsu.same_set(u, v):
                answer.append(-1)
                continue
            answer.append(and_of_component[dsu.find_u_par(u)])
        return answer
```

Traps:
- Aggregate **after** all unions, so `findUPar` already returns final roots. Folding the AND during
  the union pass writes into roots that later stop being roots.
- `u == v` answers 0, not the component AND. An empty walk uses no edges.
- Say out loud why a shortest-path algorithm is wrong here: Dijkstra needs the cost to grow along a
  path, and AND does the opposite. Adding an edge can only help.

Time O((n + E + Q) α). Space O(n).

#### LC 924 — Minimize Malware Spread · the component with exactly one infected node

Cue: remove one node from `initial` to minimise the final infected count. Infection saturates the
whole component, so the only way removing a node helps is if it is the **sole** infected node in its
component.

```python
from collections import defaultdict


class Solution:
    def minMalwareSpread(self, graph: list[list[int]], initial: list[int]) -> int:
        n = len(graph)
        dsu = DisjointSet(n)
        for row in range(n):
            for col in range(row + 1, n):
                if graph[row][col]:
                    dsu.union_by_size(row, col)

        infected_count_of_root: dict[int, int] = defaultdict(int)
        for node in initial:
            infected_count_of_root[dsu.find_u_par(node)] += 1

        sorted_initial = sorted(initial)   # ascending so ties keep the smallest id

        best, best_size = -1, -1
        for node in sorted_initial:
            # Two infected nodes in one component means removing one saves nothing.
            if infected_count_of_root[dsu.find_u_par(node)] != 1:
                continue
            size = dsu.component_size(node)
            if size > best_size:
                best_size = size
                best = node

        # No component has a sole infected node: nothing can be saved, so return the smallest index.
        return sorted_initial[0] if best == -1 else best
```

Traps:
- Strict `>` on a list walked in ascending order gives the smallest index on ties. `>=` breaks that.
- The all-tied case (every infected component has two or more infected nodes) must still return an
  answer — the smallest id in `initial`.
- Compare with LC 928 (Minimize Malware Spread II), where the removed node is *fully* removed from
  the graph. That changes the components themselves and needs a different count. Do not reuse this
  solution there.

Time O(n² α) dominated by reading the adjacency matrix. Space O(n).

#### LC 765 — Couples Holding Hands · swaps equal pairs minus components

Cue: seats come in sofas of two, and a swap exchanges two people. Model **couples** as nodes: if a
sofa holds people from couple `a` and couple `b`, those couples are entangled.

*Key insight:* a cycle of `k` entangled couples takes exactly `k - 1` swaps to untangle. Summing over
all components gives `pairs - components`.

```python
class Solution:
    def minSwapsCouples(self, row: list[int]) -> int:
        pairs = len(row) // 2
        dsu = DisjointSet(pairs)                     # one node per COUPLE, ids 0..pairs-1

        for sofa in range(pairs):
            # Person p belongs to couple p // 2. Two couples on one sofa must swap with each other.
            dsu.union_by_size(row[2 * sofa] // 2, row[2 * sofa + 1] // 2)

        # A component of k couples costs k-1 swaps. Total = pairs - components.
        return pairs - dsu.components()
```

Traps:
- Nodes are couples, not people. `row[i] / 2` is the couple id; `row[i] ^ 1` is the partner.
- A sofa already holding a couple unions a node with itself, which is a no-op, so the component count
  is untouched. That is exactly right — no swap needed.
- The greedy "walk left to right and swap the partner into place" gives the same number and is easier
  to prove. Have both ready; the interviewer often asks why the DSU formula is correct.

Time O(n α). Space O(n).

#### LC 128 — Longest Consecutive Sequence · the hash set wins, DSU is the contrast

Cue: consecutive runs of integers, unsorted input, O(n) expected.

Primary solution — hash set, start only at run heads:

```python
class Solution:
    def longestConsecutive(self, nums: list[int]) -> int:
        values = set(nums)
        best = 0
        for value in values:
            # Only a value with no left neighbour starts a run. This keeps the total work O(n).
            if value - 1 in values:
                continue
            length = 1
            while value + length in values:
                length += 1
            best = max(best, length)
        return best
```

DSU alternative — union each value with `value + 1`, then take the biggest component:

```python
class Solution:
    def longestConsecutive(self, nums: list[int]) -> int:
        n = len(nums)
        if n == 0:
            return 0

        index_of_value: dict[int, int] = {}          # duplicates collapse to one index
        for i in range(n):
            index_of_value[nums[i]] = i

        dsu = DisjointSet(n)
        for value, index in index_of_value.items():
            if value + 1 in index_of_value:
                dsu.union_by_size(index, index_of_value[value + 1])

        best = 0
        for index in index_of_value.values():
            best = max(best, dsu.component_size(index))
        return best
```

The comparison to say out loud:

| | Hash set | DSU |
|---|---|---|
| Time | O(n) expected | O(n α) plus hashing |
| Space | O(n) | O(n) for the DSU plus O(n) for the map |
| Code | 8 lines | 15 lines |
| Handles duplicates | free, the set dedupes | needs the value→index map to dedupe |
| Extra power | none | can answer "which run is x in" and "merge two runs" later |

Pick the hash set unless the interviewer adds streaming updates or repeated run-membership queries.
Then the DSU version becomes the better base. Saying that tradeoff is the point of having both.

Time O(n) / O(n α). Space O(n).

---

## 4. The follow-up ladder

An interviewer who gives you a DSU problem will climb this ladder. Each rung is a real question,
and each has a short answer you should be able to give before writing code.

### Rung 1 — "Are these two connected?"

`findUPar(u) == findUPar(v)`. O(α). This is the base case and it is all DSU natively does.

### Rung 2 — "How many groups? How big is this group?"

Track `componentCount`, decrement on every successful union. Track `size[root]`, add on merge. Both
are two lines, shown in §2. Read `size` only through `findUPar`.

Bonus follow-ups that fall out of the same counters:
- "How many redundant edges?" — count unions that returned `false`, or use `E - (V - components)`.
- "Is it a tree?" — `components == 1` **and** no union ever failed.
- "Is it a forest?" — no union ever failed, regardless of the count.

### Rung 3 — "At what moment did X and Y become connected?"

Three answers, in increasing sophistication:

1. **Binary search over time, rebuilding.** For one query, binary search the prefix of events and
   rebuild the DSU each time: O(E α log E). Fine for a single query, too slow for many.
2. **Offline, queries attached to nodes (small-to-large).** Keep a list of pending queries at each
   node. When two components merge, walk the **smaller** side's list and answer any query whose
   partner is now in the same component. Each query moves O(log n) times, so
   O((E + Q) log n · α) total. This is the DSU-native answer.
3. **Kruskal reconstruction tree.** Sort edges, and for each union create a new internal node whose
   value is the edge weight and whose children are the two roots. Then "the moment u and v connect"
   is the value at their LCA, answered in O(log n) **online** after O(E log E) preprocessing. This
   also answers the minimax/maximin path questions in the same structure.

Say option 2 if the interviewer accepts offline. Name option 3 if they insist on online.

### Rung 4 — "Now DELETE an edge."

The honest answer, in this order:

1. **DSU cannot delete.** There is no split operation. Path compression has already destroyed the
   tree shape that a split would need.
2. **If all deletions are known in advance, reverse the timeline.** Start from the final state, add
   edges back in reverse order, and reverse the answers. That is LC 803 and LC 1970. Cost stays
   O(E α).
3. **If deletions must be handled online**, this is dynamic connectivity, and the tools are
   link-cut trees or Euler tour trees at O(log² n) amortized. Say the name, say it is out of scope
   for a 45-minute interview, and offer the offline version instead.
4. **Middle ground**: offline dynamic connectivity via a segment tree over the time axis plus a
   **rollback** DSU. Each edge lives on an interval of time; put it in O(log T) segment tree nodes,
   DFS the tree, union on entry, roll back on exit. O(E log T log n).

Volunteering rung 4 point 2 before being asked is what makes a DSU answer look senior.

### Rung 5 — "The relation carries a NUMBER."

`a` is twice `b`, or `a` is 3 metres east of `b`, or `a` and `b` have opposite parity. Plain DSU
loses the number. **Weighted DSU** stores each node's relation to its parent and composes those
weights during path compression.

```python
class WeightedDisjointSet:
    def __init__(self, n: int):
        self.parent = list(range(n))
        # invariant: value[node] == ratio_to_parent[node] * value[parent[node]]
        self.ratio_to_parent = [1.0] * n

    def find_u_par(self, node: int) -> int:
        # Recursive: deep chains may need sys.setrecursionlimit(...).
        if self.parent[node] == node:
            return node
        root = self.find_u_par(self.parent[node])
        # parent[node] now points straight at the root, so its ratio is already node's
        # grandparent-to-root factor. Multiply to fold the two hops into one.
        self.ratio_to_parent[node] *= self.ratio_to_parent[self.parent[node]]
        self.parent[node] = root
        return root

    # Declare value[u] / value[v] == ratio.
    def unite(self, u: int, v: int, ratio: float) -> None:
        root_u, root_v = self.find_u_par(u), self.find_u_par(v)
        if root_u == root_v:
            return                  # already related; could verify consistency here
        # value[u] = ratio_to_parent[u] * value[root_u] and likewise for v, so
        # value[root_u] / value[root_v] = ratio * ratio_to_parent[v] / ratio_to_parent[u].
        self.parent[root_u] = root_v
        self.ratio_to_parent[root_u] = ratio * self.ratio_to_parent[v] / self.ratio_to_parent[u]

    # value[u] / value[v], or -1 when the two are unrelated.
    def query(self, u: int, v: int) -> float:
        if self.find_u_par(u) != self.find_u_par(v):
            return -1.0
        return self.ratio_to_parent[u] / self.ratio_to_parent[v]   # both are now direct children of the root
```

This is the DSU alternative to LC 399 (Evaluate Division), which most people solve with DFS over a
graph. The DSU version answers each query in O(α) after O(E α) setup, so it wins when queries
greatly outnumber equations.

Two things to say about it:
- Both `findUPar` calls in `query` must run **before** reading `ratioToParent`, because compression
  is what makes both nodes direct children of the root. Reading first gives a stale factor.
- For an **additive** relation (offsets, positions) replace `*=` with `+=` and the division with a
  subtraction. For **parity** (bipartite checking) use XOR with values in {0,1}; then a union that
  finds both nodes in the same set with the wrong parity is exactly an odd cycle.

### Rung 6 — "Undo the last union."

**DSU with rollback**: drop path compression, keep union by size only, and push every modified slot
onto a stack. Undo pops the stack and restores `parent` and `size`. Operations become O(log n)
instead of O(α) because compression is gone, and that is the price of being able to undo.

Mention it by name, say why compression must go (it touches an unbounded number of slots per find,
so it cannot be logged cheaply), and note that its main use is the segment-tree-over-time technique
in rung 4. Do not write it unless asked.

---

## 5. Three worked examples

Full code for all three is in §3. Here the focus is the reasoning path and the state table.

### 5.1 Bricks Falling When Hit · LC 803 (hard — the reverse-time one)

**The problem (as an interviewer would say it)**
You have a brick wall stored as a grid. A brick is stable if it touches the top row, or if it
touches another stable brick. A wrecking ball hits a list of cells one after another. Each hit
erases the brick at that cell, and any brick that is no longer stable immediately falls off the
wall and is gone for good. For each hit, report how many bricks fell because of it.

**Input / Output**
- Input: `grid` (m × n of 0/1), `hits` (list of cells, in order)
- Output: array of the same length as `hits`, the count of bricks that fell per hit
- Constraints: m, n ≤ 200, hits ≤ 4·10⁴, all hit cells distinct

**Example**
```
Input:  grid = [[1,0,0,0],
                [1,1,1,0]]
        hits = [[1,0]]
Output: [2]
Why:    erasing (1,0) leaves (1,1) and (1,2) with nothing holding them up, so both fall.
```

**Brute force and the repeated work**
For each hit: erase the cell, then flood fill from the whole top row to find everything still
stable, then delete the rest and count it. That is O(hits · m · n) = 4·10⁴ · 4·10⁴ = 1.6·10⁹ cell
visits. The repeated work is obvious: almost the entire wall is re-scanned on every single hit, and
the wall barely changes between hits.

The tempting fix is DSU — but a hit is a **deletion**, and DSU has no split. So the brute force is
not just slow, it is pointing at the wrong data structure orientation.

**The idea in plain words**
Turn the timeline around. Erase every hit at the start, so you begin from the wall's final state.
Then walk the hits backwards, putting each brick back. Putting a brick back is a union, which DSU
does natively.

Add one extra node, a virtual roof. Every top-row brick is unioned with the roof. Now "is this brick
stable" is exactly "is it in the roof's component", and "how many bricks are stable" is exactly the
roof component's size.

*Key insight:* when a brick is added back, the roof component grows by the restored brick plus every
brick that was hanging off it. Those hanging bricks are precisely the ones that fell when it was
removed. So the answer for that hit is `stableAfter - stableBefore - 1`.

**Approach step by step**
1. Copy the grid. Zero out every hit cell, remembering which hits actually removed a brick.
2. Build the DSU over `m·n + 1` slots. Union neighbouring surviving bricks; union top-row bricks
   with the roof node.
3. Walk the hits from last to first. Skip any hit that removed nothing.
4. Record `stableBefore = componentSize(roof)`, restore the brick, union it with the roof if it is in
   row 0, and union it with each surviving neighbour.
5. Record `stableAfter`, and store `max(0, stableAfter - stableBefore - 1)`.

**Complexity**
- Time: O(m·n·α + hits·α) because each cell is unioned a constant number of times.
- Space: O(m·n) for the DSU and the working grid copy.

**Edge cases to say out loud**
- Hit on a cell that is already 0 → answer 0, and do not add a brick back.
- Duplicate hits on the same cell (if the constraint were relaxed) → only the first removes a brick;
  the rest answer 0. The `wasBrick` flag covers both cases with one array.
- Restored brick lands with nothing above it → nothing becomes stable → clamp with `max(0, ...)`.
- Brick in row 0 → it is stable the moment it exists, so union with the roof before the neighbours.
- Whole wall is one column → every hit below the top brings everything below it down.
- `hits` covering the entire grid → the initial DSU has no bricks at all, which is valid.

**Notes-style skeleton** (full code in §3.6)
```python
# remaining = copy of grid;  for each hit: if remaining == 1: remaining = 0; was_brick = True
# dsu = DisjointSet(m*n + 1);      roof = m*n
# for each surviving brick: union with right/down survivor, and with roof if row == 0
for index in range(len(hits) - 1, -1, -1):
    if not was_brick[index]:
        continue
    before = dsu.component_size(roof)
    # remaining[cell] = 1;  union with roof if row 0;  union with each surviving neighbour
    answer[index] = max(0, dsu.component_size(roof) - before - 1)
```

**State-wise dry run**
Input: `grid = [[1,0,0,0],[1,1,1,0]]`, `hits = [[1,0]]`.
Node ids are `row*4 + col`, so (0,0)=0, (1,0)=4, (1,1)=5, (1,2)=6, and the roof is 8.
Only the touched slots are shown; every other slot stays its own parent with size 1.

| Step | Operation | parent[] (touched) | size[] (roots) | components | Action |
|---|---|---|---|---|---|
| 0 | start, all 9 slots singleton | 0→0, 4→4, 5→5, 6→6, 8→8 | all 1 | 9 | roof is alone, nothing stable |
| 1 | erase hit (1,0) → `remaining[1][0]=0`, `wasBrick[0]=true` | unchanged | unchanged | 9 | start from the FINAL wall |
| 2 | build: union(0, roof 8) — (0,0) is top row | 8→0 | size[0]=2 | 8 | (0,0) is stable |
| 3 | build: union(5, 6) — (1,1) and (1,2) are neighbours | 6→5 | size[5]=2 | 7 | floating pair, not roof-attached |
| 4 | reverse pass, index 0: read `stableBefore` | — | — | 7 | roof component = {0,8}, so before = 2 |
| 5 | restore brick (1,0) = node 4; union(4, 0) (up neighbour) | 4→0 | size[0]=3 | 6 | node 4 becomes stable |
| 6 | union(4, 5) (right neighbour) | 5→0 | size[0]=5 | 5 | the floating pair joins the roof |
| 7 | read `stableAfter` = 5 | — | — | 5 | answer = 5 − 2 − 1 = 2 |

Answer: **[2]**. Step 7 subtracts the restored brick itself from the growth of the roof component,
leaving exactly the two bricks that had fallen.

### 5.2 Number of Good Paths · LC 2421

**The problem (as an interviewer would say it)**
You have a tree of servers. Each server reports a load number. A monitoring path is useful when its
two endpoints report the same load, and no server anywhere along the path reports a higher load. A
single server counts as a useful path on its own. Count the useful paths.

**Input / Output**
- Input: `vals` (value per node), `edges` (n−1 edges forming a tree)
- Output: number of good paths
- Constraints: n ≤ 3·10⁴, values up to 10⁵

**Example**
```
Input:  vals = [1,3,2,1,3], edges = [[0,1],[0,2],[2,3],[2,4]]
Output: 6
Why:    5 single-node paths, plus 1 -> 0 -> 2 -> 4 whose endpoints are both 3 and whose
        interior values 1 and 2 are smaller.
```

**Brute force and the repeated work**
Try every pair of nodes, walk the tree path between them, check the endpoints match and the maximum
inside does not exceed them. That is O(n²) pairs times O(n) per walk, so O(n³) — and O(n²) even with
LCA plus a max-on-path structure. The repeated work is the max computation: the same subpaths are
re-scanned for thousands of different pairs.

**The idea in plain words**
Stop thinking about pairs and think about which nodes are allowed to be *inside* a path. If you only
ever add nodes in increasing order of value, then everything already added is at most the current
value. So the "no bigger node inside" condition becomes free.

Process edges in increasing order of `max(value of the two endpoints)`. When an edge is processed,
both of its components contain only nodes at or below that maximum.

*Key insight:* for each component keep two numbers — its maximum value, and how many nodes hold that
maximum. When two components with the **same** maximum merge, every max-node on the left pairs with
every max-node on the right, so add `countLeft × countRight` good paths. If the maxima differ, the
smaller side contributes no endpoints, and the merged component inherits the bigger side's count.

**Approach step by step**
1. Sort the edges by `max(vals[u], vals[v])`.
2. Initialise `maxValue = vals`, `countOfMax` all 1, and `goodPaths = n`.
3. For each edge, find both roots. Skip if equal.
4. If the maxima are equal, add the product of the two counts and set the merged count to the sum.
   Otherwise carry over the bigger side's max and count.
5. Union, re-read the new root, and write the metadata **there**.

**Complexity**
- Time: O(n log n) for the sort, plus O(n α) for the unions.
- Space: O(n) for the DSU and the two metadata arrays.

**Edge cases to say out loud**
- Single node, no edges → answer 1, which is why the counter starts at `n`.
- All values equal → every pair is good, so the answer is `n(n+1)/2`. This is the case that needs
  64-bit arithmetic on the product.
- All values distinct → answer is exactly `n`, since no two endpoints can match.
- A chain like `3 1 3` → the two 3s merge across a smaller interior node and count once.
- A chain like `3 4 3` → the 4 is processed after both 3s and its component's max becomes 4, so the
  two 3s never merge as equal maxima. Answer stays 3.
- Writing metadata to `rootU` instead of the post-union root is the bug that survives small tests
  and fails big ones.

**Notes-style skeleton** (full code in §3.3)
```python
# edges.sort(key = max(vals[u], vals[v]))
# max_value = vals[:];  count_of_max = [1] * n;  good_paths = n
# for each edge:
#     root_u = find(u); root_v = find(v);  if equal: continue
#     if max_value[root_u] == max_value[root_v]: good_paths += cnt[root_u]*cnt[root_v]; new_cnt = sum
#     else: take the bigger side's max and count
#     union(u, v);  new_root = find(u);  write max_value/count_of_max at new_root
```

**State-wise dry run**
Input: `vals = [1,3,2,1,3]`, `edges = [[0,1],[0,2],[2,3],[2,4]]`.
Sort keys: `[0,2]`→2, `[2,3]`→2, `[0,1]`→3, `[2,4]`→3. Processing order: `[0,2], [2,3], [0,1], [2,4]`.

| Step | Operation (edge, key) | parent[] (touched) | size[] (root) | components | max / count at new root | goodPaths | Action |
|---|---|---|---|---|---|---|---|
| 0 | start | all self | all 1 | 5 | per node: max=own val, count=1 | 5 | five single-node paths |
| 1 | `[0,2]` key 2 | 2→0 | size[0]=2 | 4 | root 0: max=2, count=1 | 5 | maxima 1 vs 2 differ, bigger side (val 2) wins |
| 2 | `[2,3]` key 2 | 3→0 | size[0]=3 | 3 | root 0: max=2, count=1 | 5 | maxima 2 vs 1 differ, node 3 adds no endpoint |
| 3 | `[0,1]` key 3 | 1→0 | size[0]=4 | 2 | root 0: max=3, count=1 | 5 | maxima 2 vs 3 differ, component max rises to 3 |
| 4 | `[2,4]` key 3 | 4→0 | size[0]=5 | 1 | root 0: max=3, count=2 | **6** | maxima 3 == 3, add 1×1, the pair (1,4) is good |

Answer: **6**. Step 4 is the only merge with matching maxima, and it contributes the single
multi-node good path `1 → 0 → 2 → 4`.

### 5.3 Most Stones Removed with Same Row or Column · LC 947

**The problem (as an interviewer would say it)**
Stones sit on a very large board. You may remove a stone only if another stone still remains in the
same row or the same column. Remove as many as you can and report how many you removed.

**Input / Output**
- Input: `stones`, a list of `[row, col]` coordinates
- Output: maximum number of stones that can be removed
- Constraints: stones ≤ 1000, coordinates 0..10⁴

**Example**
```
Input:  stones = [[0,0],[0,1],[1,0],[1,2],[2,1],[2,2]]
Output: 5
Why:    all six stones are linked through shared rows and columns, so five can go and one stays.
```

**Brute force and the repeated work**
Try removal orders. Even greedily, a naive version re-scans all stones to find a legal removal, then
repeats, which is O(n²) per removal and O(n³) overall — and a bad order can strand stones early, so
greedy without proof is not even correct. The repeated work is re-deriving the same row/column
relationships on every removal.

**The idea in plain words**
Do not simulate. Two stones interact if they share a row or a column, and that relation is
transitive through other stones. So the board splits into groups.

Instead of building stone-to-stone edges — O(n²) of them — make each **row** a node and each
**column** a node. A stone is the edge that joins its row node to its column node.

*Key insight:* inside one group you can always remove every stone but one. Take a spanning tree of
the group and remove stones leaf-first; every removal still has a same-row or same-column companion
at the moment it happens. So the answer is `stones − components`, with no simulation at all.

**Approach step by step**
1. Give row `r` the node id `r`, and column `c` the node id `c + 10001`, so the ranges cannot collide.
2. For every stone, union its row node with its column node.
3. Collect the set of row and column nodes that actually hold a stone.
4. Count the distinct roots over that set only.
5. Return `len(stones) − len(distinctRoots)`.

**Complexity**
- Time: O(n α) for n stones.
- Space: O(max coordinate) for the DSU, or O(n) if coordinates are compressed first.

**Edge cases to say out loud**
- One stone → 0 removals, because it has no companion.
- All stones in one row → all are one group, so `n − 1` removals.
- Every stone isolated (no shared row or column with any other) → 0 removals, since components equal
  stones.
- Counting `dsu.components()` instead of roots over used nodes → wildly wrong, because empty rows and
  columns are also DSU slots.
- Offset of `+10000` instead of `+10001` → row 10000 collides with column 0 and silently merges two
  unrelated groups.

**Notes-style skeleton** (full code in §3.2)
```python
# dsu = DisjointSet(2 * 10001)
# for each stone: union(row, col + 10001);  used_nodes.add(both)
# roots = { find_u_par(node) for node in used_nodes }
# return len(stones) - len(roots)
```

**State-wise dry run**
Input: `stones = [[0,0],[0,1],[1,0],[1,2],[2,1],[2,2]]`.
Write `r0,r1,r2` for row nodes 0,1,2 and `c0,c1,c2` for column nodes 10001,10002,10003.

| Step | Operation | parent[] (touched) | size[] (root) | components (used nodes) | Action |
|---|---|---|---|---|---|
| 0 | start | all self | all 1 | 0 used yet | nothing linked |
| 1 | stone (0,0): union(r0, c0) | c0→r0 | size[r0]=2 | 1 group: {r0,c0} | row 0 glued to column 0 |
| 2 | stone (0,1): union(r0, c1) | c1→r0 | size[r0]=3 | 1 group: {r0,c0,c1} | column 1 joins the same group |
| 3 | stone (1,0): union(r1, c0) | r1→r0 | size[r0]=4 | 1 group | c0's root is r0, so row 1 joins |
| 4 | stone (1,2): union(r1, c2) | c2→r0 | size[r0]=5 | 1 group | column 2 pulled in through row 1 |
| 5 | stone (2,1): union(r2, c1) | r2→r0 | size[r0]=6 | 1 group | row 2 joins through column 1 |
| 6 | stone (2,2): union(r2, c2) | unchanged | size[r0]=6 | 1 group | same root already, union is a no-op |

Used nodes are `{r0,r1,r2,c0,c1,c2}` and every one of them has root `r0`, so `distinctRoots = 1`.

Answer: **5**. Six stones minus one group leaves five removable stones, and step 6 shows the
redundant stone that closes a cycle — exactly the kind of edge that costs nothing.

---

## 6. Assigned problems — cue, variant, trap, follow-up

| LC | Cue in the statement | DSU variant | The trap | Likely follow-up |
|---|---|---|---|---|
| 721 | accounts merge if they share any email | union each email with the account's first email | union on the name; taking the name from the wrong index | what if emails arrive as a stream? (keep the DSU, no re-sort) |
| 947 | remove a stone if its row or column has another | node doubling: row node + column node, `col + 10001` | using `components()`, which counts empty rows/cols | prove "all but one per group" is always achievable |
| 990 | `a==b` and `a!=b` constraints | union all `==` first, then check `!=` | one interleaved pass; forgetting `a!=a` | add `a<b` constraints (now it is topological sort, not DSU) |
| 1101 | timestamped friendships, "earliest all connected" | sort by time, stop at `components == 1` | ties in timestamp; forgetting the −1 case | which friendship was redundant? (unions returning false) |
| 1319 | move cables, not add them | `components − 1` after unioning | not checking `E < n−1` first | how many cables are redundant? `E − (V − components)` |
| 1579 | two people must each traverse everything | two DSUs, type-3 edges FIRST | processing type 1/2 before type 3 | three people; k people (k DSUs, shared edges by descending share count) |
| 2092 | secret spreads only at meeting times | time-bucket unions, then `reset` non-secret people | one meeting at a time instead of a bucket | who told whom? (needs a parent chain, not DSU) |
| 2421 | endpoints equal, nothing bigger inside | sort edges by `max` endpoint, count max-value pairs | writing metadata before re-reading the new root | count paths where the interior is strictly smaller |
| 959 | slashes cut through cells | 4 triangles per cell | `'\\'` escaping; forgetting neighbour glue | count the area of each region (weight the triangles) |
| 305 | land added one cell at a time | incremental island count, `+1` then `−1` per merge | duplicate positions | now land is REMOVED (reverse time) |
| 803 | bricks erased, clusters fall | reverse time + virtual roof node | the `−1` for the restored brick; `max(0, …)` | 8-directional stability; multiple roofs |
| 1202 | swap any indexed pair, any number of times | sort each component's characters into its sorted indices | assuming only the listed pairs can swap | k-length rotations instead of swaps |
| 2948 | swap when values differ by ≤ limit | sort by value, union adjacent sorted positions | unioning all pairs within limit (O(n²)) | limit changes per query (offline sweep) |
| 1061 | print the smallest equivalent letter | min-representative union | keeping union by size and forgetting `minLetter[root]` | 26 letters → arbitrary strings (map to ids) |
| 952 | related when `gcd > 1` | union each number with each prime factor | counting the prime helper nodes in the size | values up to 10⁹ (sieve the smallest prime factor) |
| 924 | remove one infected node | pick the component with exactly ONE infected, max size | `>=` breaks the smallest-index tie-break | LC 928: remove the node entirely (components change) |
| 1697 | "each edge strictly less than limit" | offline sweep, sorted edges + sorted queries | `<` vs `<=`; sorting queries in place | answer online (max spanning tree + binary lifting) |
| 3532 | sorted values, edge if diff ≤ maxDiff | union adjacent sorted positions → intervals | unioning all pairs | unsorted input (sort with an index map) |
| 3534 | same graph, MINIMUM number of edges | DSU only for `-1`; greedy reach + binary lifting | `<= to` in the jump loop; `from == to` is 0 | maximise the number of edges instead (different problem) |
| 3108 | walk with bitwise-AND cost | AND of every edge weight in the component | using Dijkstra; forgetting `u == v` is 0 | OR cost instead (then the walk should be minimal, not maximal) |
| 3607 | smallest ONLINE station id in the grid | DSU once, plus a `set` of online ids per root | trying to un-union on offline | stations also come back online (set handles it) |
| 765 | couples must sit on the same sofa | union couple ids per sofa, `pairs − components` | modelling people instead of couples | prove `k − 1` swaps per cycle |
| 1632 | equal values in a row/column share a rank | fresh DSU per value, rows and columns as nodes | reusing one DSU; updating row/col max mid-group | rank must be strictly increasing across values only |
| 737 | word similarity is transitive | DSU over word ids | using this on LC 734, where it is NOT transitive | is similarity a partition? (yes, that is why DSU fits) |
| 839 | strings differ by at most one swap | O(n²·L) pairwise check + union | testing `== 1` mismatch as similar | large n, small L (enumerate swaps and hash instead) |
| 128 | longest run of consecutive integers | hash set primary; DSU by unioning `value` with `value+1` | duplicates inflating the DSU count | streaming inserts (DSU becomes the better base) |

---

## 7. Tradeoffs and limits

### DSU versus DFS/BFS per query

| | DSU | DFS/BFS per query |
|---|---|---|
| Build cost | O(E α) once | none |
| Cost per "connected?" query | O(α) | O(V + E) |
| Cost for Q queries | O(E α + Q α) | O(Q (V + E)) |
| Gives the path | no | yes |
| Gives the distance | no | yes (BFS) |
| Handles edge insertion | yes, natively | must re-traverse |
| Handles edge deletion | no | yes, trivially |
| Needs all edges up front | no | no |

The rule: **many connectivity queries on a growing edge set → DSU. Few queries, or a path or distance
is wanted → traversal.** With one query and no threshold, DFS is simpler and you should say so rather
than reaching for DSU out of habit.

### The offline requirement

The sweep in §3.3 needs every query up front, because it answers them in sorted order rather than
arrival order. If the interviewer says "queries arrive one at a time and must be answered
immediately", the sweep is dead. Escalations, in order of effort:

1. Maximum spanning tree, then binary lifting for the minimum edge on the tree path. O(log V) per
   query, online.
2. Kruskal reconstruction tree plus LCA. Same cost, and it also answers "at what threshold did these
   connect".
3. Segment tree over the time axis plus a rollback DSU, if edges also disappear. Offline again, but it
   handles insertion *and* deletion.

### DSU knows no distances

`findUPar` returns a root, not a hop count. The tree shape inside a DSU is an artefact of the union
order and of path compression — it has nothing to do with the real graph's structure. So:

- "how many edges between u and v" → BFS, or LC 3534's binary lifting, never DSU
- "shortest weighted path" → Dijkstra
- "the actual path" → BFS/DFS with a parent array

If a question mentions steps, hops, or cost along a route, DSU is at most a preprocessing step for the
reachability half of the answer, as in LC 3534 and LC 3108.

### DSU cannot delete

This is the only real structural limitation, and it has exactly three answers:

1. Deletions known in advance → reverse the timeline (LC 803, LC 1970). Cheapest, and the one to
   volunteer first.
2. Deletions interleaved with queries, all known in advance → segment tree over time with a rollback
   DSU. O(E log T log V).
3. Truly online deletions → link-cut trees or Euler tour trees, O(log² V) amortized. Name it, say it
   is out of scope for the interview, and move on.

Notice that LC 3607 *looks* like a deletion problem and is not: stations go offline but the cables
never change, so the components are static and only the per-component contents move. Spotting that
distinction is worth more than knowing link-cut trees.

### Where DSU is the wrong family entirely

| Statement says | Go to |
|---|---|
| shortest / fewest / cheapest route | BFS, 0-1 BFS, Dijkstra (file 04, 05) |
| order with prerequisites | topological sort (file 03) |
| which single edge disconnects the graph | Tarjan bridges (file 09) |
| split into two hostile groups | bipartite 2-colouring (file 08) — though a parity DSU also works |
| minimum total cable cost | MST (file 07) — Kruskal *is* sort + DSU, so the code is shared |
| visit every node, n ≤ 15 | bitmask state search (file 10) |

Kruskal is the bridge between this file and file 07: the same `unionBySize` returning `false` on a
redundant edge is what makes Kruskal correct. If you can explain DSU, you have already explained
Kruskal.
