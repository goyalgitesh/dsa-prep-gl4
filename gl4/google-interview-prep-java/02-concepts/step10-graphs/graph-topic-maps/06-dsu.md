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

```java
class DisjointSet {
    private int[] rank, parent, size;

    public DisjointSet(int n) {
        rank = new int[n + 1];
        parent = new int[n + 1];
        size = new int[n + 1];
        Arrays.fill(size, 1);
        for (int i = 0; i <= n; ++i) parent[i] = i;   // every node starts as its own root
    }

    public int findUPar(int node) {
        if (node == parent[node]) return node;
        // Path compression: point this node straight at the root.
        // The root stays reachable, so the answer never changes; only the depth shrinks.
        return parent[node] = findUPar(parent[node]);
    }

    public void unionByRank(int u, int v) {
        int ulp_u = findUPar(u);
        int ulp_v = findUPar(v);
        if (ulp_u == ulp_v) return;                   // already same set, nothing to do
        if (rank[ulp_u] < rank[ulp_v]) {
            parent[ulp_u] = ulp_v;                    // smaller rank hangs under bigger rank
        } else if (rank[ulp_v] < rank[ulp_u]) {
            parent[ulp_v] = ulp_u;
        } else {
            parent[ulp_v] = ulp_u;                    // equal ranks: pick one, its rank grows
            rank[ulp_u]++;
        }
    }

    public void unionBySize(int u, int v) {
        int ulp_u = findUPar(u);
        int ulp_v = findUPar(v);
        if (ulp_u == ulp_v) return;
        if (size[ulp_u] < size[ulp_v]) {
            parent[ulp_u] = ulp_v;                    // smaller tree hangs under bigger tree
            size[ulp_v] += size[ulp_u];
        } else {
            parent[ulp_v] = ulp_u;
            size[ulp_u] += size[ulp_v];
        }
    }
}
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

```java
class DisjointSet {
    private int[] rank, parent, size;
    private int componentCount;                       // number of distinct sets right now

    public DisjointSet(int n) {
        rank = new int[n + 1];
        parent = new int[n + 1];
        size = new int[n + 1];
        Arrays.fill(size, 1);
        for (int i = 0; i <= n; ++i) parent[i] = i;
        // n+1 slots but componentCount = n. That covers BOTH conventions:
        // nodes 1..n leaves slot 0 unused, nodes 0..n-1 leaves slot n unused.
        // The unused slot is never unioned, so it is never counted.
        componentCount = n;
    }

    public int findUPar(int node) {
        if (node == parent[node]) return node;
        return parent[node] = findUPar(parent[node]);
    }

    // Returns true when a real merge happened. That boolean is the whole trick behind
    // "count useful edges", "which edge closed a cycle", and "when did it all connect".
    public boolean unionBySize(int u, int v) {
        int ulp_u = findUPar(u);
        int ulp_v = findUPar(v);
        if (ulp_u == ulp_v) return false;
        if (size[ulp_u] < size[ulp_v]) {
            parent[ulp_u] = ulp_v;
            size[ulp_v] += size[ulp_u];
        } else {
            parent[ulp_v] = ulp_u;
            size[ulp_u] += size[ulp_v];
        }
        componentCount--;
        return true;
    }

    public boolean sameSet(int u, int v) { return findUPar(u) == findUPar(v); }

    public int componentSize(int node) { return size[findUPar(node)]; }   // size is valid at the ROOT only

    public int components() { return componentCount; }

    // Only for the time-bucket trick (LC 2092). Tears one node out of its group.
    // It is NOT a real split: the old root keeps an inflated size and componentCount
    // stops being trustworthy. Use it only when neither is queried afterwards.
    public void reset(int node) {
        parent[node] = node;
        size[node] = 1;
        rank[node] = 0;
    }
}
```

`size[x]` is only meaningful when `x` is a root. Reading `size[node]` for a non-root gives a
stale number. Always go through `findUPar` first. This is the single most common DSU bug.

### The min-representative variant

Sometimes the group's identity must be its smallest member, because the answer prints that
member. Then the union rule changes: the smaller **value** becomes the root, and tree balance
is given up.

```java
class MinRepDisjointSet {
    private int[] parent;

    public MinRepDisjointSet(int n) {
        parent = new int[n];
        for (int i = 0; i < n; ++i) parent[i] = i;
    }

    public int findUPar(int node) {
        if (node == parent[node]) return node;
        return parent[node] = findUPar(parent[node]);
    }

    // The SMALLER index/value wins the root slot, so findUPar always returns the
    // smallest member of the group. Needed when the answer prints the representative.
    public void unionBySmallest(int u, int v) {
        int rootU = findUPar(u);
        int rootV = findUPar(v);
        if (rootU == rootV) return;
        if (rootU < rootV) parent[rootV] = rootU;
        else parent[rootU] = rootV;
    }
}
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

```java
class Solution {
    public boolean equationsPossible(String[] equations) {
        DisjointSet dsu = new DisjointSet(26);     // letters 'a'..'z' map to 0..25

        // Pass 1: every equality merges. Order among equalities does not matter.
        for (String equation : equations)
            if (equation.charAt(1) == '=')
                dsu.unionBySize(equation.charAt(0) - 'a', equation.charAt(3) - 'a');

        // Pass 2: an inequality is violated only if both letters already share a root.
        for (String equation : equations)
            if (equation.charAt(1) == '!' && dsu.sameSet(equation.charAt(0) - 'a', equation.charAt(3) - 'a'))
                return false;

        return true;
    }
}
```

Why two passes and not one: an `a!=b` seen early can be broken by a merge that happens later.
Equality is transitive, inequality is not, so all the transitive closure must be built first.
`"a!=a"` is caught for free because a letter always shares a root with itself.

Time O(n α + 26). Space O(26).

#### LC 1101 — The Earliest Moment When Everyone Become Friends · stop at one component

Cue: timestamped events, "earliest time when all are connected". Sort by time, union, watch the
component count fall to one.

```java
class Solution {
    public int earliestAcq(int[][] logs, int n) {
        // logs[i] = {timestamp, personA, personB}. Sort by timestamp (column 0).
        Arrays.sort(logs, (a, b) -> Integer.compare(a[0], b[0]));

        DisjointSet dsu = new DisjointSet(n);      // people 0..n-1, componentCount starts at n
        for (int[] log : logs) {
            dsu.unionBySize(log[1], log[2]);
            // The FIRST moment the count hits 1 is the answer, so return immediately.
            if (dsu.components() == 1) return log[0];
        }
        return -1;                                 // never fully connected
    }
}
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

```java
class Solution {
    public int makeConnected(int n, int[][] connections) {
        // n nodes need at least n-1 cables to span. No amount of moving fixes a shortage.
        if (connections.length < n - 1) return -1;

        DisjointSet dsu = new DisjointSet(n);
        for (int[] connection : connections)
            dsu.unionBySize(connection[0], connection[1]);

        return dsu.components() - 1;               // one move merges two components
    }
}
```

The follow-up "how many cables are redundant?" is `E - (V - components)`, counted directly as
the number of unions that returned `false`.

Time O(E α). Space O(n).

#### LC 1579 — Remove Max Number of Edges to Keep Graph Fully Traversable · two DSUs

Cue: two independent people must each be able to reach everything, and some edges serve both.
Two DSUs, one per person. Shared edges are processed first because a type-3 edge does the work
of two single-type edges at the same price.

```java
class Solution {
    public int maxNumEdgesToRemove(int n, int[][] edges) {
        DisjointSet alice = new DisjointSet(n), bob = new DisjointSet(n);   // nodes 1..n, slot 0 unused
        int usedEdges = 0;

        // Type 3 FIRST. A shared edge that merges is never worse than two separate edges,
        // and taking it early can only reduce how many single-type edges are needed later.
        for (int[] edge : edges) {
            if (edge[0] != 3) continue;
            boolean mergedForAlice = alice.unionBySize(edge[1], edge[2]);
            boolean mergedForBob   = bob.unionBySize(edge[1], edge[2]);
            // During this phase both DSUs hold identical state, so the two flags always agree.
            if (mergedForAlice || mergedForBob) ++usedEdges;
        }

        // Then the private edges, each into its owner's DSU only.
        for (int[] edge : edges) {
            if (edge[0] == 1 && alice.unionBySize(edge[1], edge[2])) ++usedEdges;
            if (edge[0] == 2 && bob.unionBySize(edge[1], edge[2]))   ++usedEdges;
        }

        // components() counts nodes 1..n because slot 0 is never unioned.
        if (alice.components() != 1 || bob.components() != 1) return -1;

        return edges.length - usedEdges;
    }
}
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

```java
class Solution {
    public List<List<String>> accountsMerge(List<List<String>> accounts) {
        Map<String, Integer> idOfEmail = new HashMap<>();       // email -> dense node id
        Map<String, String> nameOfEmail = new HashMap<>();      // email -> owner name (same for a whole group)
        int nextId = 0;

        for (List<String> account : accounts)
            for (int j = 1; j < account.size(); ++j) {
                if (!idOfEmail.containsKey(account.get(j))) idOfEmail.put(account.get(j), nextId++);
                nameOfEmail.put(account.get(j), account.get(0));
            }

        DisjointSet dsu = new DisjointSet(nextId);
        for (List<String> account : accounts)
            for (int j = 2; j < account.size(); ++j)
                // Anchor on account[1]. Every email in this row joins the first email's group.
                dsu.unionBySize(idOfEmail.get(account.get(1)), idOfEmail.get(account.get(j)));

        List<List<String>> emailsOfRoot = new ArrayList<>();
        for (int i = 0; i < nextId; ++i) emailsOfRoot.add(new ArrayList<>());
        for (Map.Entry<String, Integer> entry : idOfEmail.entrySet())
            emailsOfRoot.get(dsu.findUPar(entry.getValue())).add(entry.getKey());

        List<List<String>> answer = new ArrayList<>();
        for (int root = 0; root < nextId; ++root) {
            if (emailsOfRoot.get(root).isEmpty()) continue;
            Collections.sort(emailsOfRoot.get(root));                     // output must be sorted
            List<String> group = new ArrayList<>();
            group.add(nameOfEmail.get(emailsOfRoot.get(root).get(0)));    // name first, then emails
            group.addAll(emailsOfRoot.get(root));
            answer.add(group);
        }
        return answer;
    }
}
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

```java
class Solution {
    public int removeStones(int[][] stones) {
        final int columnOffset = 10001;            // coordinates are 0..10000, so this cannot collide
        DisjointSet dsu = new DisjointSet(2 * columnOffset);

        Set<Integer> usedNodes = new HashSet<>();  // only rows/columns that actually hold a stone
        for (int[] stone : stones) {
            int rowNode = stone[0];
            int columnNode = stone[1] + columnOffset;
            dsu.unionBySize(rowNode, columnNode);  // this stone glues its row to its column
            usedNodes.add(rowNode);
            usedNodes.add(columnNode);
        }

        Set<Integer> distinctRoots = new HashSet<>();
        for (int node : usedNodes) distinctRoots.add(dsu.findUPar(node));

        // Every group collapses to exactly one surviving stone.
        return stones.length - distinctRoots.size();
    }
}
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

```java
class Solution {
    public int largestComponentSize(int[] nums) {
        int maxValue = 0;
        for (int v : nums) maxValue = Math.max(maxValue, v);
        DisjointSet dsu = new DisjointSet(maxValue);   // nodes are VALUES and their prime factors

        for (int value : nums) {
            int remaining = value;
            for (int factor = 2; (long) factor * factor <= remaining; ++factor) {
                if (remaining % factor != 0) continue;
                dsu.unionBySize(value, factor);    // the number joins this prime's group
                while (remaining % factor == 0) remaining /= factor;
            }
            if (remaining > 1) dsu.unionBySize(value, remaining);   // the leftover prime
        }

        // Count only the input numbers, not the prime-factor helper nodes.
        Map<Integer, Integer> countOfRoot = new HashMap<>();
        int best = 0;
        for (int value : nums)
            best = Math.max(best, countOfRoot.merge(dsu.findUPar(value), 1, Integer::sum));
        return best;
    }
}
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

```java
class Solution {
    public boolean areSentencesSimilarTwo(String[] sentence1, String[] sentence2,
                                          List<List<String>> similarPairs) {
        if (sentence1.length != sentence2.length) return false;   // length mismatch is an instant no

        Map<String, Integer> idOfWord = new HashMap<>();
        for (List<String> pair : similarPairs) {
            idOfWord.putIfAbsent(pair.get(0), idOfWord.size());
            idOfWord.putIfAbsent(pair.get(1), idOfWord.size());
        }

        DisjointSet dsu = new DisjointSet(idOfWord.size());
        for (List<String> pair : similarPairs)
            dsu.unionBySize(idOfWord.get(pair.get(0)), idOfWord.get(pair.get(1)));

        for (int i = 0; i < sentence1.length; ++i) {
            String first = sentence1[i];
            String second = sentence2[i];
            if (first.equals(second)) continue;          // identical words are always similar
            // A word absent from every pair can only match itself.
            if (!idOfWord.containsKey(first) || !idOfWord.containsKey(second)) return false;
            if (!dsu.sameSet(idOfWord.get(first), idOfWord.get(second))) return false;
        }
        return true;
    }
}
```

Contrast with LC 734 (Sentence Similarity I): there similarity is **not** transitive, so DSU is
wrong and a hash set of pairs is right. The interviewer flipping one word in the statement flips
the whole tool. Say the transitivity check out loud before choosing.

Time O(P α + n). Space O(P).

#### LC 839 — Similar String Groups · pairwise check, then union

Cue: strings are similar if they differ in at most two positions (one swap). No shared-property
node exists here, so you do pay the O(n²) comparison — but each comparison is O(L) and n is
small (n ≤ 300).

```java
class Solution {
    public int numSimilarGroups(String[] strs) {
        final int n = strs.length;
        DisjointSet dsu = new DisjointSet(n);

        for (int i = 0; i < n; ++i)
            for (int j = i + 1; j < n; ++j)
                if (isSimilar(strs[i], strs[j])) dsu.unionBySize(i, j);

        // Nodes are 0..n-1 and slot n is never unioned, so components() is exactly the answer.
        return dsu.components();
    }

    private boolean isSimilar(String a, String b) {
        int mismatches = 0;
        for (int i = 0; i < a.length(); ++i) {
            if (a.charAt(i) == b.charAt(i)) continue;
            if (++mismatches > 2) return false;  // more than one swap can explain it
        }
        return true;                             // 0 mismatches (equal) or exactly 2 (one swap)
    }
}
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

```java
class Solution {
    public List<Integer> findAllPeople(int n, int[][] meetings, int firstPerson) {
        Arrays.sort(meetings, (a, b) -> Integer.compare(a[2], b[2]));

        DisjointSet dsu = new DisjointSet(n);
        dsu.unionBySize(0, firstPerson);           // person 0 tells firstPerson at time 0

        final int totalMeetings = meetings.length;
        int index = 0;
        while (index < totalMeetings) {
            final int currentTime = meetings[index][2];
            List<Integer> peopleInBucket = new ArrayList<>();

            // All meetings at the same timestamp happen simultaneously, so union them all first.
            while (index < totalMeetings && meetings[index][2] == currentTime) {
                dsu.unionBySize(meetings[index][0], meetings[index][1]);
                peopleInBucket.add(meetings[index][0]);
                peopleInBucket.add(meetings[index][1]);
                ++index;
            }

            // Anyone in this bucket who is still not with person 0 learned nothing.
            // Tear them out so a future meeting does not treat them as a secret-holder.
            for (int person : peopleInBucket)
                if (!dsu.sameSet(person, 0)) dsu.reset(person);
        }

        List<Integer> answer = new ArrayList<>();
        for (int person = 0; person < n; ++person)
            if (dsu.sameSet(person, 0)) answer.add(person);
        return answer;
    }
}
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

```java
class Solution {
    public boolean[] distanceLimitedPathsExist(int n, int[][] edgeList, int[][] queries) {
        Arrays.sort(edgeList, (a, b) -> Integer.compare(a[2], b[2]));

        final int queryCount = queries.length;
        Integer[] queryOrder = new Integer[queryCount];
        for (int i = 0; i < queryCount; ++i) queryOrder[i] = i;
        // Sort query INDICES, not the queries themselves, so answers can go back in place.
        Arrays.sort(queryOrder, (a, b) -> Integer.compare(queries[a][2], queries[b][2]));

        DisjointSet dsu = new DisjointSet(n);
        boolean[] answer = new boolean[queryCount];
        int edgeIndex = 0;

        for (int queryIndex : queryOrder) {
            final int limit = queries[queryIndex][2];
            // The limit is STRICT, so only edges with weight < limit may be used.
            while (edgeIndex < edgeList.length && edgeList[edgeIndex][2] < limit) {
                dsu.unionBySize(edgeList[edgeIndex][0], edgeList[edgeIndex][1]);
                ++edgeIndex;
            }
            answer[queryIndex] = dsu.sameSet(queries[queryIndex][0], queries[queryIndex][1]);
        }
        return answer;
    }
}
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

```java
class Solution {
    public boolean[] pathExistenceQueries(int n, int[] nums, int maxDiff, int[][] queries) {
        DisjointSet dsu = new DisjointSet(n);
        for (int i = 0; i + 1 < n; ++i)
            // A single adjacent gap that fits keeps the interval alive.
            if (nums[i + 1] - nums[i] <= maxDiff) dsu.unionBySize(i, i + 1);

        boolean[] answer = new boolean[queries.length];
        for (int q = 0; q < queries.length; ++q)
            answer[q] = dsu.sameSet(queries[q][0], queries[q][1]);
        return answer;
    }
}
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

```java
class Solution {
    public int[] pathExistenceQueries(int n, int[] nums, int maxDiff, int[][] queries) {
        Integer[] order = new Integer[n];
        for (int i = 0; i < n; ++i) order[i] = i;
        Arrays.sort(order, (a, b) -> Integer.compare(nums[a], nums[b]));

        int[] positionOf = new int[n], sortedValues = new int[n];
        for (int position = 0; position < n; ++position) {
            positionOf[order[position]] = position;
            sortedValues[position] = nums[order[position]];
        }

        // Component id per sorted position. A gap wider than maxDiff is a wall (same idea as 3532).
        int[] componentOf = new int[n];
        for (int position = 1; position < n; ++position)
            componentOf[position] = componentOf[position - 1] +
                (sortedValues[position] - sortedValues[position - 1] > maxDiff ? 1 : 0);

        // reach[position] = furthest sorted position reachable with ONE edge.
        int[] reach = new int[n];
        int furthest = 0;
        for (int position = 0; position < n; ++position) {
            if (furthest < position) furthest = position;
            while (furthest + 1 < n && sortedValues[furthest + 1] - sortedValues[position] <= maxDiff)
                ++furthest;
            reach[position] = furthest;
        }

        final int levels = 17;                      // 2^17 > 100000
        int[][] jump = new int[levels][n];
        jump[0] = reach;
        for (int level = 1; level < levels; ++level)
            for (int position = 0; position < n; ++position)
                jump[level][position] = jump[level - 1][jump[level - 1][position]];

        int[] answer = new int[queries.length];
        int a = 0;
        for (int[] query : queries) {
            int from = positionOf[query[0]];
            int to = positionOf[query[1]];
            if (from > to) { int t = from; from = to; to = t; }
            if (componentOf[from] != componentOf[to]) { answer[a++] = -1; continue; }
            if (from == to) { answer[a++] = 0; continue; }

            // Take the biggest jumps that still land SHORT of the target, then one final edge.
            int steps = 0, current = from;
            for (int level = levels - 1; level >= 0; --level)
                if (jump[level][current] < to) {
                    current = jump[level][current];
                    steps += 1 << level;
                }
            answer[a++] = steps + 1;
        }
        return answer;
    }
}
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

```java
class Solution {
    public int numberOfGoodPaths(int[] vals, int[][] edges) {
        final int n = vals.length;

        // Order edges by the larger of their two endpoint values.
        Arrays.sort(edges, (a, b) -> Integer.compare(
            Math.max(vals[a[0]], vals[a[1]]), Math.max(vals[b[0]], vals[b[1]])));

        DisjointSet dsu = new DisjointSet(n);
        int[] maxValue = vals.clone();              // maxValue[root] = biggest value in that component
        int[] countOfMax = new int[n];              // how many nodes hold that biggest value
        Arrays.fill(countOfMax, 1);
        long goodPaths = n;                         // every single node is a good path by itself

        for (int[] edge : edges) {
            int rootU = dsu.findUPar(edge[0]);
            int rootV = dsu.findUPar(edge[1]);
            if (rootU == rootV) continue;           // a tree has no repeats, but stay safe

            int newMax, newCount;
            if (maxValue[rootU] == maxValue[rootV]) {
                // Every max-node on the left pairs with every max-node on the right.
                goodPaths += (long) countOfMax[rootU] * countOfMax[rootV];
                newMax = maxValue[rootU];
                newCount = countOfMax[rootU] + countOfMax[rootV];
            } else if (maxValue[rootU] > maxValue[rootV]) {
                newMax = maxValue[rootU];
                newCount = countOfMax[rootU];       // the smaller side's nodes can never be endpoints
            } else {
                newMax = maxValue[rootV];
                newCount = countOfMax[rootV];
            }

            dsu.unionBySize(edge[0], edge[1]);
            int newRoot = dsu.findUPar(edge[0]);    // union by size may pick either side as root
            maxValue[newRoot] = newMax;
            countOfMax[newRoot] = newCount;
        }
        return (int) goodPaths;
    }
}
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

```java
class Solution {
    public int[][] matrixRankTransform(int[][] matrix) {
        final int rows = matrix.length, cols = matrix[0].length;

        TreeMap<Integer, List<int[]>> cellsOfValue = new TreeMap<>();   // TreeMap keeps values in ascending order
        for (int row = 0; row < rows; ++row)
            for (int col = 0; col < cols; ++col)
                cellsOfValue.computeIfAbsent(matrix[row][col], k -> new ArrayList<>()).add(new int[]{row, col});

        int[] rowMaxRank = new int[rows], colMaxRank = new int[cols];
        int[][] answer = new int[rows][cols];

        for (List<int[]> cells : cellsOfValue.values()) {
            // Fresh DSU per value. Rows are 0..rows-1, columns are shifted to rows..rows+cols-1.
            DisjointSet dsu = new DisjointSet(rows + cols);
            for (int[] cell : cells)
                dsu.unionBySize(cell[0], rows + cell[1]);

            // Every cell in one group must share a rank, so take the max requirement of the group.
            Map<Integer, Integer> rankOfGroup = new HashMap<>();
            for (int[] cell : cells) {
                int group = dsu.findUPar(cell[0]);
                int required = Math.max(rowMaxRank[cell[0]], colMaxRank[cell[1]]) + 1;
                rankOfGroup.merge(group, required, Math::max);
            }

            for (int[] cell : cells) {
                int rank = rankOfGroup.get(dsu.findUPar(cell[0]));
                answer[cell[0]][cell[1]] = rank;
                rowMaxRank[cell[0]] = Math.max(rowMaxRank[cell[0]], rank);
                colMaxRank[cell[1]] = Math.max(colMaxRank[cell[1]], rank);
            }
        }
        return answer;
    }
}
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

```java
class Solution {
    public String smallestStringWithSwaps(String s, List<List<Integer>> pairs) {
        final int n = s.length();
        DisjointSet dsu = new DisjointSet(n);
        for (List<Integer> pair : pairs) dsu.unionBySize(pair.get(0), pair.get(1));

        // Walking i upward means each bucket comes out already in ascending index order.
        Map<Integer, List<Integer>> indicesOfRoot = new HashMap<>();
        for (int i = 0; i < n; ++i)
            indicesOfRoot.computeIfAbsent(dsu.findUPar(i), k -> new ArrayList<>()).add(i);

        char[] answer = s.toCharArray();
        for (List<Integer> indices : indicesOfRoot.values()) {
            char[] characters = new char[indices.size()];
            for (int k = 0; k < indices.size(); ++k) characters[k] = s.charAt(indices.get(k));
            Arrays.sort(characters);
            // Smallest character to the smallest index gives the lexicographically smallest string.
            for (int k = 0; k < indices.size(); ++k) answer[indices.get(k)] = characters[k];
        }
        return new String(answer);
    }
}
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

```java
class Solution {
    public int[] lexicographicallySmallestArray(int[] nums, int limit) {
        final int n = nums.length;
        Integer[] order = new Integer[n];
        for (int i = 0; i < n; ++i) order[i] = i;
        Arrays.sort(order, (a, b) -> Integer.compare(nums[a], nums[b]));

        DisjointSet dsu = new DisjointSet(n);
        for (int position = 0; position + 1 < n; ++position)
            // Only adjacent sorted values need an edge; transitivity covers the rest.
            if (nums[order[position + 1]] - nums[order[position]] <= limit)
                dsu.unionBySize(order[position], order[position + 1]);

        TreeMap<Integer, List<Integer>> indicesOfRoot = new TreeMap<>();   // buckets of original indices, ascending
        for (int i = 0; i < n; ++i)
            indicesOfRoot.computeIfAbsent(dsu.findUPar(i), k -> new ArrayList<>()).add(i);

        int[] answer = new int[n];
        for (List<Integer> indices : indicesOfRoot.values()) {
            int[] values = new int[indices.size()];
            for (int k = 0; k < indices.size(); ++k) values[k] = nums[indices.get(k)];
            Arrays.sort(values);
            for (int k = 0; k < indices.size(); ++k) answer[indices.get(k)] = values[k];
        }
        return answer;
    }
}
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

```java
class Solution {
    public String smallestEquivalentString(String s1, String s2, String baseStr) {
        MinRepDisjointSet dsu = new MinRepDisjointSet(26);
        for (int i = 0; i < s1.length(); ++i)
            dsu.unionBySmallest(s1.charAt(i) - 'a', s2.charAt(i) - 'a');

        StringBuilder answer = new StringBuilder();
        for (char character : baseStr.toCharArray())
            // The root IS the smallest letter of the group, so no extra scan is needed.
            answer.append((char) ('a' + dsu.findUPar(character - 'a')));
        return answer.toString();
    }
}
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

```java
class Solution {
    public int[] processQueries(int c, int[][] connections, int[][] queries) {
        DisjointSet dsu = new DisjointSet(c);        // stations 1..c
        for (int[] connection : connections)
            dsu.unionBySize(connection[0], connection[1]);

        // One ordered set of ONLINE ids per component root. first() is the smallest, O(log n).
        Map<Integer, TreeSet<Integer>> onlineOfRoot = new HashMap<>();
        for (int station = 1; station <= c; ++station)
            onlineOfRoot.computeIfAbsent(dsu.findUPar(station), k -> new TreeSet<>()).add(station);

        boolean[] isOnline = new boolean[c + 1];
        Arrays.fill(isOnline, true);
        List<Integer> answer = new ArrayList<>();
        for (int[] query : queries) {
            final int type = query[0], station = query[1];
            if (type == 2) {
                if (isOnline[station]) {
                    isOnline[station] = false;
                    onlineOfRoot.get(dsu.findUPar(station)).remove(station);
                }
            } else {
                // A station that is up serves itself, and nothing can beat that.
                if (isOnline[station]) { answer.add(station); continue; }
                TreeSet<Integer> online = onlineOfRoot.get(dsu.findUPar(station));
                answer.add(online.isEmpty() ? -1 : online.first());
            }
        }
        return answer.stream().mapToInt(Integer::intValue).toArray();
    }
}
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

```java
class Solution {
    public int regionsBySlashes(String[] grid) {
        final int n = grid.length;
        DisjointSet dsu = new DisjointSet(4 * n * n);

        for (int row = 0; row < n; ++row)
            for (int col = 0; col < n; ++col) {
                final char cell = grid[row].charAt(col);
                if (cell == '/') {
                    dsu.unionBySize(triangle(n, row, col, 0), triangle(n, row, col, 3));
                    dsu.unionBySize(triangle(n, row, col, 1), triangle(n, row, col, 2));
                } else if (cell == '\\') {
                    dsu.unionBySize(triangle(n, row, col, 0), triangle(n, row, col, 1));
                    dsu.unionBySize(triangle(n, row, col, 2), triangle(n, row, col, 3));
                } else {                                   // blank cell is one open region
                    dsu.unionBySize(triangle(n, row, col, 0), triangle(n, row, col, 1));
                    dsu.unionBySize(triangle(n, row, col, 1), triangle(n, row, col, 2));
                    dsu.unionBySize(triangle(n, row, col, 2), triangle(n, row, col, 3));
                }
                // Only right and down are needed. Left and up were handled by the earlier cell.
                if (col + 1 < n) dsu.unionBySize(triangle(n, row, col, 1), triangle(n, row, col + 1, 3));
                if (row + 1 < n) dsu.unionBySize(triangle(n, row, col, 2), triangle(n, row + 1, col, 0));
            }

        return dsu.components();
    }

    // part: 0 top, 1 right, 2 bottom, 3 left
    private int triangle(int n, int row, int col, int part) { return (row * n + col) * 4 + part; }
}
```

Traps:
- In Java the backslash character is written `'\\'`. Forgetting the escape is a compile error at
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

```java
class Solution {
    public List<Integer> numIslands2(int m, int n, int[][] positions) {
        DisjointSet dsu = new DisjointSet(m * n);
        boolean[] isLand = new boolean[m * n];
        int islands = 0;
        final int[] rowStep = {-1, 1, 0, 0};
        final int[] colStep = {0, 0, -1, 1};

        List<Integer> answer = new ArrayList<>();
        for (int[] position : positions) {
            final int row = position[0], col = position[1];
            final int cell = row * n + col;

            // The same cell can be added twice. The second time changes nothing.
            if (isLand[cell]) { answer.add(islands); continue; }
            isLand[cell] = true;
            ++islands;                                   // new cell is its own island for now

            for (int direction = 0; direction < 4; ++direction) {
                final int nextRow = row + rowStep[direction];
                final int nextCol = col + colStep[direction];
                if (nextRow < 0 || nextRow >= m || nextCol < 0 || nextCol >= n) continue;
                final int neighbour = nextRow * n + nextCol;
                if (!isLand[neighbour]) continue;
                // A real merge means two islands collapsed into one.
                if (dsu.unionBySize(cell, neighbour)) --islands;
            }
            answer.add(islands);
        }
        return answer;
    }
}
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

```java
class Solution {
    public int[] hitBricks(int[][] grid, int[][] hits) {
        final int m = grid.length, n = grid[0].length;
        final int roof = m * n;                       // every top-row brick hangs from this node
        // id(row, col) = row * n + col

        // Step 1: remove ALL hits first, and record which hits actually took a brick away.
        int[][] remaining = new int[m][];
        for (int r = 0; r < m; ++r) remaining[r] = grid[r].clone();
        boolean[] wasBrick = new boolean[hits.length];
        for (int index = 0; index < hits.length; ++index) {
            final int row = hits[index][0], col = hits[index][1];
            if (remaining[row][col] == 1) {
                remaining[row][col] = 0;
                wasBrick[index] = true;
            }
        }

        // Step 2: union what is left standing. This is the state AFTER all hits.
        DisjointSet dsu = new DisjointSet(m * n + 1);   // slots 0..m*n, the roof included
        for (int row = 0; row < m; ++row)
            for (int col = 0; col < n; ++col) {
                if (remaining[row][col] == 0) continue;
                if (row == 0) dsu.unionBySize(row * n + col, roof);
                if (row + 1 < m && remaining[row + 1][col] == 1)
                    dsu.unionBySize(row * n + col, (row + 1) * n + col);
                if (col + 1 < n && remaining[row][col + 1] == 1)
                    dsu.unionBySize(row * n + col, row * n + col + 1);
            }

        final int[] rowStep = {-1, 1, 0, 0};
        final int[] colStep = {0, 0, -1, 1};

        // Step 3: walk the hits backwards, putting bricks back.
        int[] answer = new int[hits.length];
        for (int index = hits.length - 1; index >= 0; --index) {
            if (!wasBrick[index]) continue;           // hit on empty space: nothing fell, answer stays 0
            final int row = hits[index][0], col = hits[index][1];

            final int stableBefore = dsu.componentSize(roof);
            remaining[row][col] = 1;
            if (row == 0) dsu.unionBySize(row * n + col, roof);
            for (int direction = 0; direction < 4; ++direction) {
                final int nextRow = row + rowStep[direction];
                final int nextCol = col + colStep[direction];
                if (nextRow < 0 || nextRow >= m || nextCol < 0 || nextCol >= n) continue;
                if (remaining[nextRow][nextCol] == 1)
                    dsu.unionBySize(row * n + col, nextRow * n + nextCol);
            }
            final int stableAfter = dsu.componentSize(roof);

            // Everything newly attached to the roof, except the restored brick itself, had fallen.
            answer[index] = Math.max(0, stableAfter - stableBefore - 1);
        }
        return answer;
    }
}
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

```java
class Solution {
    public int[] minimumCost(int n, int[][] edges, int[][] query) {
        DisjointSet dsu = new DisjointSet(n);
        for (int[] edge : edges) dsu.unionBySize(edge[0], edge[1]);

        // -1 is all bits set, the identity for AND.
        int[] andOfComponent = new int[n];
        Arrays.fill(andOfComponent, -1);
        for (int[] edge : edges)
            andOfComponent[dsu.findUPar(edge[0])] &= edge[2];

        int[] answer = new int[query.length];
        int a = 0;
        for (int[] request : query) {
            if (request[0] == request[1]) { answer[a++] = 0; continue; }  // empty walk costs 0
            if (!dsu.sameSet(request[0], request[1])) { answer[a++] = -1; continue; }
            answer[a++] = andOfComponent[dsu.findUPar(request[0])];
        }
        return answer;
    }
}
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

```java
class Solution {
    public int minMalwareSpread(int[][] graph, int[] initial) {
        final int n = graph.length;
        DisjointSet dsu = new DisjointSet(n);
        for (int row = 0; row < n; ++row)
            for (int col = row + 1; col < n; ++col)
                if (graph[row][col] == 1) dsu.unionBySize(row, col);

        Map<Integer, Integer> infectedCountOfRoot = new HashMap<>();
        for (int node : initial) infectedCountOfRoot.merge(dsu.findUPar(node), 1, Integer::sum);

        int[] sortedInitial = initial.clone();
        Arrays.sort(sortedInitial);                 // ascending so ties keep the smallest id

        int best = -1, bestSize = -1;
        for (int node : sortedInitial) {
            // Two infected nodes in one component means removing one saves nothing.
            if (infectedCountOfRoot.get(dsu.findUPar(node)) != 1) continue;
            final int size = dsu.componentSize(node);
            if (size > bestSize) { bestSize = size; best = node; }
        }

        // No component has a sole infected node: nothing can be saved, so return the smallest index.
        return best == -1 ? sortedInitial[0] : best;
    }
}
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

```java
class Solution {
    public int minSwapsCouples(int[] row) {
        final int pairs = row.length / 2;
        DisjointSet dsu = new DisjointSet(pairs);   // one node per COUPLE, ids 0..pairs-1

        for (int sofa = 0; sofa < pairs; ++sofa)
            // Person p belongs to couple p/2. Two couples on one sofa must swap with each other.
            dsu.unionBySize(row[2 * sofa] / 2, row[2 * sofa + 1] / 2);

        // A component of k couples costs k-1 swaps. Total = pairs - components.
        return pairs - dsu.components();
    }
}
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

```java
class Solution {
    public int longestConsecutive(int[] nums) {
        Set<Integer> values = new HashSet<>();
        for (int v : nums) values.add(v);
        int best = 0;
        for (int value : values) {
            // Only a value with no left neighbour starts a run. This keeps the total work O(n).
            if (values.contains(value - 1)) continue;
            int length = 1;
            while (values.contains(value + length)) ++length;
            best = Math.max(best, length);
        }
        return best;
    }
}
```

DSU alternative — union each value with `value + 1`, then take the biggest component:

```java
class Solution {
    public int longestConsecutive(int[] nums) {
        final int n = nums.length;
        if (n == 0) return 0;

        Map<Integer, Integer> indexOfValue = new HashMap<>();         // duplicates collapse to one index
        for (int i = 0; i < n; ++i) indexOfValue.put(nums[i], i);

        DisjointSet dsu = new DisjointSet(n);
        for (Map.Entry<Integer, Integer> entry : indexOfValue.entrySet()) {
            Integer next = indexOfValue.get(entry.getKey() + 1);
            if (next != null) dsu.unionBySize(entry.getValue(), next);
        }

        int best = 0;
        for (int index : indexOfValue.values())
            best = Math.max(best, dsu.componentSize(index));
        return best;
    }
}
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

```java
class WeightedDisjointSet {
    private int[] parent;
    private double[] ratioToParent;    // invariant: value[node] == ratioToParent[node] * value[parent[node]]

    public WeightedDisjointSet(int n) {
        parent = new int[n];
        ratioToParent = new double[n];
        Arrays.fill(ratioToParent, 1.0);
        for (int i = 0; i < n; ++i) parent[i] = i;
    }

    public int findUPar(int node) {
        if (parent[node] == node) return node;
        final int root = findUPar(parent[node]);
        // parent[node] now points straight at the root, so its ratio is already node's
        // grandparent-to-root factor. Multiply to fold the two hops into one.
        ratioToParent[node] *= ratioToParent[parent[node]];
        parent[node] = root;
        return root;
    }

    // Declare value[u] / value[v] == ratio.
    public void unite(int u, int v, double ratio) {
        final int rootU = findUPar(u), rootV = findUPar(v);
        if (rootU == rootV) return;                  // already related; could verify consistency here
        // value[u] = ratioToParent[u] * value[rootU] and likewise for v, so
        // value[rootU] / value[rootV] = ratio * ratioToParent[v] / ratioToParent[u].
        parent[rootU] = rootV;
        ratioToParent[rootU] = ratio * ratioToParent[v] / ratioToParent[u];
    }

    // value[u] / value[v], or -1 when the two are unrelated.
    public double query(int u, int v) {
        if (findUPar(u) != findUPar(v)) return -1.0;
        return ratioToParent[u] / ratioToParent[v];   // both are now direct children of the root
    }
}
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
```java
remaining = grid;  for each hit: if remaining==1 { remaining=0; wasBrick=true; }
dsu(m*n + 1);      roof = m*n;
for each surviving brick: union with right/down survivor, and with roof if row == 0;
for index = last .. 0:
    if !wasBrick[index] continue;
    before = dsu.componentSize(roof);
    remaining[cell] = 1;  union with roof if row 0;  union with each surviving neighbour;
    answer[index] = max(0, dsu.componentSize(roof) - before - 1);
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
```java
Arrays.sort(edges, by max(vals[u], vals[v]));
maxValue = vals;  countOfMax = all 1;  goodPaths = n;
for each edge:
    rootU = find(u), rootV = find(v);  if equal continue;
    if (maxValue[rootU] == maxValue[rootV]) { goodPaths += cnt[rootU]*cnt[rootV]; newCnt = sum; }
    else { take the bigger side's max and count; }
    union(u, v);  newRoot = find(u);  write maxValue/countOfMax at newRoot;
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
5. Return `stones.size() − distinctRoots.size()`.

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
```java
dsu = new DisjointSet(2 * 10001);
for each stone: union(row, col + 10001);  usedNodes.add(both);
roots = { findUPar(node) : node in usedNodes };
return stones.length - roots.size();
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
