# 03 — TOPOLOGICAL SORT (Google L4 final revision)

Family: directed acyclic graphs where an edge means "must come before".
Assigned: 207, 210, 269, 444, 1136, 2050, 2115, 1857, 2392, 1203, 1462, 2192, 1557, 310, 631.

One sentence that unlocks the family: **a topological order is the only order in which you can
compute a value for a node after every one of its prerequisites is already final.** That is why
so many DP problems live here.

---

## 1. Mini decision map

Read the statement. Take the first line that matches.

```
prerequisites / "must come before" / "depends on"
│
├─ "can it be finished?" (yes/no) ...................... Kahn, check processed == V   (207)
├─ "give me A valid order" ............................. Kahn, output the pop order   (210)
├─ "lexicographically smallest order" .................. Kahn with a min-heap  O(V+E log V)
│                                                        DFS CANNOT do this. Say so.
├─ "is the order UNIQUE?" .............................. queue size ≤ 1 at every step (444)
├─ "how many rounds / semesters / levels?" ............. Kahn layer by layer          (1136)
├─ "earliest finish time" / "longest chain" ............ topo + DP relax              (2050)
│      finish[v] = max(finish[predecessors]) + time[v]
├─ "aggregate something along all paths" ............... topo + DP carrying a vector  (1857)
├─ "who are my ancestors / what can I reach?" .......... topo + bitset or set union   (1462, 2192)
├─ "which nodes must I start from to reach all?" ....... nodes with indegree 0        (1557)
├─ "count the number of valid orders" .................. subset permutation DP, exponential
├─ order INSIDE groups and BETWEEN groups .............. two-level topo               (1203)
├─ rows AND columns ordered independently .............. two separate topo sorts      (2392)
├─ letters ordered by comparing sorted words ........... edges from ADJACENT pairs    (269)
├─ ingredients / supplies unlock recipes ............... supplies satisfy indegree    (2115)
├─ undirected TREE, "trim toward the middle" ........... leaf peeling on degree 1     (310)
└─ spreadsheet recompute / formula graph ............... topo of the dependency graph (631)
```

Two hard rules to state out loud. **A topological order exists if and only if the graph is a DAG**,
and Kahn tells you for free: fewer than V nodes processed means a cycle. **If the graph is cyclic
and you still need an order, condense the strongly connected components first** — the condensation
is always a DAG, so topo that.

---

## 2. The two core algorithms and their invariants

### 2a. Kahn's algorithm (BFS on indegrees)

**Invariant:** a node enters the queue only when *all* of its prerequisites are already placed
in the output. So the moment a node is popped, every edge into it has been consumed and any
value depending on its predecessors is final. That is what makes Kahn compose with DP.

```cpp
// Kahn's topological sort.
// Returns a valid order, or an empty vector if the graph has a cycle.
vector<int> kahnOrder(int numberOfNodes, const vector<vector<int>>& adjacency) {
    vector<int> indegree(numberOfNodes, 0);
    for (int node = 0; node < numberOfNodes; ++node)
        for (int next : adjacency[node])
            ++indegree[next];

    queue<int> ready;                       // nodes with zero remaining prerequisites
    for (int node = 0; node < numberOfNodes; ++node)
        if (indegree[node] == 0) ready.push(node);

    vector<int> order;
    while (!ready.empty()) {
        int node = ready.front();
        ready.pop();
        order.push_back(node);

        for (int next : adjacency[node]) {
            // One prerequisite of `next` is now placed. Only at zero is `next`
            // genuinely free, so only then may it enter the queue.
            if (--indegree[next] == 0) ready.push(next);
        }
    }

    // A node inside a cycle never reaches indegree 0, so it is never placed.
    if ((int)order.size() != numberOfNodes) return {};
    return order;
}
```

Three extras fall out of this shape for free:

- **Cycle detection**: `order.size() < numberOfNodes`.
- **Levels**: drain the whole queue in one sweep; that sweep is one level (1136).
- **Lexicographically smallest**: swap `queue` for `priority_queue<int, vector<int>, greater<int>>`.
  Correct because the free set at each step is exactly the set of legal next picks, so taking the
  smallest is always safe.

### 2b. DFS post-order, then reverse

**Invariant:** a node is pushed only after every node reachable from it has been pushed.
Reversing the push order therefore places every node before all of its descendants.

```cpp
// visitState: 0 = unvisited, 1 = on the current recursion path, 2 = fully done.
bool dfsTopo(int node,
             const vector<vector<int>>& adjacency,
             vector<int>& visitState,
             vector<int>& reverseOrder) {
    visitState[node] = 1;                   // on the current path

    for (int next : adjacency[node]) {
        if (visitState[next] == 1) return false;          // back edge = cycle
        if (visitState[next] == 0 &&
            !dfsTopo(next, adjacency, visitState, reverseOrder)) return false;
    }

    visitState[node] = 2;                   // done, all descendants pushed already
    reverseOrder.push_back(node);           // post-order push
    return true;
}

vector<int> topoByDfs(int numberOfNodes, const vector<vector<int>>& adjacency) {
    vector<int> visitState(numberOfNodes, 0);
    vector<int> reverseOrder;

    for (int node = 0; node < numberOfNodes; ++node)
        if (visitState[node] == 0 &&
            !dfsTopo(node, adjacency, visitState, reverseOrder)) return {};   // cycle

    reverse(reverseOrder.begin(), reverseOrder.end());
    return reverseOrder;
}
```

The `visitState == 1` check is the part people get wrong. A **directed** graph needs the current
path, because a node seen on a different finished branch is not a cycle. An **undirected** graph
instead ignores the parent edge. Mixing those two up is the classic silly mistake.

### 2c. Which one to prefer

| Need | Prefer | Why |
|---|---|---|
| cycle answer with a clean count | Kahn | `order.size() != V`, one line, no recursion |
| levels / rounds / semesters | Kahn | levels fall out of the sweep |
| lexicographically smallest | Kahn + min-heap | DFS commits to a branch and cannot back out |
| V near 1e5 with a long chain | Kahn | DFS recursion can overflow the stack |
| descendant / subtree aggregates | DFS | children finish before the parent, for free |
| the actual cycle printed | DFS | the recursion stack *is* the cycle |
| implicit graph, edges costly to list | DFS | expands only what it reaches |

Default to Kahn: it detects cycles, gives levels, and never blows the stack. Reach for DFS when you
also need information collected on the way back up.

---

## 3. Variants from the assigned problems

### LC 207 + LC 210 — Course Schedule I and II

210 is the general case: return the order, or `{}` on a cycle. 207 is the same loop with the
order thrown away, so `placed == numCourses` is the whole answer.

```cpp
vector<int> findOrder(int numCourses, vector<vector<int>>& prerequisites) {
    vector<vector<int>> adjacency(numCourses);
    vector<int> indegree(numCourses, 0);

    // prerequisites[i] = {course, needsFirst}, so the edge is needsFirst -> course.
    for (auto& pair : prerequisites) {
        adjacency[pair[1]].push_back(pair[0]);
        ++indegree[pair[0]];
    }

    queue<int> ready;
    for (int course = 0; course < numCourses; ++course)
        if (indegree[course] == 0) ready.push(course);

    vector<int> order;
    while (!ready.empty()) {
        int course = ready.front();
        ready.pop();
        order.push_back(course);
        for (int next : adjacency[course])
            if (--indegree[next] == 0) ready.push(next);
    }

    if ((int)order.size() != numCourses) return {};   // cycle, no valid order exists
    return order;
}
```

Traps and follow-ups:

- The pair is `{course, prerequisite}`, so the edge runs from `pair[1]` to `pair[0]`. Reversing it
  still passes symmetric tests, which is why you say the direction aloud before coding.
- On a cycle, 210 must return an **empty** vector, not the partial order it managed to build.
- The follow-up is always "lexicographically smallest": min-heap instead of queue, O(V + E log V).

### LC 269 — Alien Dictionary (build the edges yourself)

The sort is easy. Constructing the graph is the whole problem. Four rules:

1. Compare only **adjacent** word pairs. The relation is transitive, so non-adjacent pairs add
   nothing.
2. From one pair take only the **first differing character**. `("wrt","wrf")` gives `t -> f` and
   nothing else; later positions are unconstrained by that pair.
3. **The prefix trap.** If the words match through the shorter one and the shorter comes second,
   as in `("abc","ab")`, no alphabet can produce that ordering. Return `""`.
4. Every character appearing anywhere is a node, even with no edges.

Full solution and dry run in section 5.

### LC 444 — Sequence Reconstruction (is the order unique?)

Two conditions, both required. **Queue size must be ≤ 1 before every pop**, because two free
nodes mean two valid orders. And the single resulting order must equal the target.

```cpp
bool sequenceReconstruction(vector<int>& target, vector<vector<int>>& sequences) {
    const int n = target.size();
    vector<vector<int>> adjacency(n + 1);
    vector<int> indegree(n + 1, 0);
    vector<char> present(n + 1, 0);

    for (auto& sequence : sequences) {
        for (int index = 0; index < (int)sequence.size(); ++index) {
            int value = sequence[index];
            if (value < 1 || value > n) return false;     // value outside 1..n
            present[value] = 1;
            if (index > 0) {
                adjacency[sequence[index - 1]].push_back(value);
                ++indegree[value];
            }
        }
    }

    for (int value = 1; value <= n; ++value)
        if (!present[value]) return false;                // a needed value never appeared

    queue<int> ready;
    for (int value = 1; value <= n; ++value)
        if (indegree[value] == 0) ready.push(value);

    int position = 0;
    while (!ready.empty()) {
        // More than one free node means more than one valid order exists.
        if (ready.size() > 1) return false;

        int value = ready.front();
        ready.pop();

        if (position >= n || target[position] != value) return false;
        ++position;

        for (int next : adjacency[value])
            if (--indegree[next] == 0) ready.push(next);
    }

    return position == n;                    // all placed, so no cycle
}
```

Trap: a repeated pair inflates `indegree`, so a node can stay above zero inside a genuine DAG.
Dedupe edges when the input may repeat them.

### LC 1136 — Parallel Courses (count the layers)

Minimum semesters = number of Kahn layers. Everything free in one sweep is taken together.

```cpp
int minimumSemesters(int n, vector<vector<int>>& relations) {
    vector<vector<int>> adjacency(n + 1);
    vector<int> indegree(n + 1, 0);
    for (auto& relation : relations) {
        adjacency[relation[0]].push_back(relation[1]);
        ++indegree[relation[1]];
    }

    queue<int> ready;
    for (int course = 1; course <= n; ++course)
        if (indegree[course] == 0) ready.push(course);

    int semesters = 0;
    int studied = 0;

    while (!ready.empty()) {
        ++semesters;
        // Snapshot the size. Anything unlocked inside this loop belongs to the NEXT semester.
        int levelSize = ready.size();
        while (levelSize-- > 0) {
            int course = ready.front();
            ready.pop();
            ++studied;
            for (int next : adjacency[course])
                if (--indegree[next] == 0) ready.push(next);
        }
    }

    return studied == n ? semesters : -1;
}
```

Trap: reading `ready.size()` inside the inner loop instead of snapshotting it collapses every
layer into one and returns 1.

### LC 2050 — Parallel Courses III (earliest finish DP)

Durations, unlimited parallelism. `finish[node] = max over predecessors of finish[predecessor],
plus time[node]`. **Max, not sum**, because prerequisites run at the same time so you wait for
the slowest. Kahn's invariant makes one pass enough. Full solution and dry run in section 5.

### LC 2115 — Recipes from Supplies

Ingredients are edges `ingredient -> recipe`. A supply is an ingredient already satisfied, so it
starts free.

```cpp
vector<string> findAllRecipes(vector<string>& recipes,
                              vector<vector<string>>& ingredients,
                              vector<string>& supplies) {
    unordered_map<string, vector<string>> unlocks;      // ingredient -> recipes needing it
    unordered_map<string, int> missingCount;            // recipe -> ingredients still missing

    for (int index = 0; index < (int)recipes.size(); ++index) {
        missingCount[recipes[index]] = ingredients[index].size();
        for (const string& ingredient : ingredients[index])
            unlocks[ingredient].push_back(recipes[index]);
    }

    queue<string> available;
    for (const string& supply : supplies) available.push(supply);

    vector<string> madeRecipes;
    while (!available.empty()) {
        string item = available.front();
        available.pop();

        for (const string& recipe : unlocks[item]) {
            // All ingredients accounted for means it can be cooked, and a cooked
            // recipe becomes an ingredient for others.
            if (--missingCount[recipe] == 0) {
                madeRecipes.push_back(recipe);
                available.push(recipe);
            }
        }
    }

    return madeRecipes;
}
```

Traps: a recipe can be an ingredient of another recipe, so push cooked recipes back into the queue.
A recipe needing something that is neither a supply nor a recipe never fires, which is correct and
not a bug. Cyclic recipes correctly never fire either.

### LC 1857 — Largest Color Value in a Directed Graph

`count[node][colour]` = the most times that colour appears on any path **ending** at `node`,
including `node`. On the edge `node -> next`, take the element-wise max of all 26 counts. Add a
node's own colour when it is popped. A cycle makes every count unbounded, so return -1. At
n = 1e5 the grid is 26 × 1e5 ints, about 10 MB, so use `int`. Full solution and dry run in
section 5.

### LC 2392 — Build a Matrix With Conditions

Two independent problems stapled together. Topo the rows, topo the columns, then place value `v`
at `(rowPosition[v], colPosition[v])`.

```cpp
class Solution {
    // Uses kahnOrder from section 2a. position[value] = index of `value` in the order.
    // Node 0 is unused, has no edges, and is simply skipped when numbering.
    vector<int> positionsFrom(int k, const vector<vector<int>>& conditions) {
        vector<vector<int>> adjacency(k + 1);
        for (auto& condition : conditions)
            adjacency[condition[0]].push_back(condition[1]);

        vector<int> order = kahnOrder(k + 1, adjacency);
        if (order.empty()) return {};                 // cycle in this dimension

        vector<int> position(k + 1, -1);
        int nextIndex = 0;
        for (int value : order)
            if (value != 0) position[value] = nextIndex++;
        return position;
    }

public:
    vector<vector<int>> buildMatrix(int k,
                                    vector<vector<int>>& rowConditions,
                                    vector<vector<int>>& colConditions) {
        vector<int> rowPosition = positionsFrom(k, rowConditions);
        vector<int> colPosition = positionsFrom(k, colConditions);
        if (rowPosition.empty() || colPosition.empty()) return {};

        vector<vector<int>> matrix(k, vector<int>(k, 0));
        for (int value = 1; value <= k; ++value)
            matrix[rowPosition[value]][colPosition[value]] = value;
        return matrix;
    }
};
```

The insight to say: the two dimensions never interact, because each value gets its own row and
its own column. Any row order combined with any column order works. A cycle in either dimension
means `{}`.

### LC 1203 — Sort Items by Groups Respecting Dependencies

Two-level topo. Order the groups, order the items inside each group, then concatenate.

1. Every item with `group == -1` gets its own fresh group id. Otherwise all ungrouped items are
   wrongly forced to sit together.
2. For a dependency `before -> item`: same group means an **item** edge, different groups means a
   **group** edge.
3. Topo the group graph, topo the item graph.
4. Bucket the global item order by group, then emit groups in group order.

```cpp
class Solution {
public:
    // Uses kahnOrder from section 2a, which derives indegrees from the adjacency list.
    vector<int> sortItems(int n, int m, vector<int>& group, vector<vector<int>>& beforeItems) {
        // Give every ungrouped item a private group so it is not tied to the others.
        int groupCount = m;
        for (int item = 0; item < n; ++item)
            if (group[item] == -1) group[item] = groupCount++;

        vector<vector<int>> groupAdjacency(groupCount), itemAdjacency(n);

        for (int item = 0; item < n; ++item) {
            for (int before : beforeItems[item]) {
                if (group[before] == group[item]) itemAdjacency[before].push_back(item);
                else groupAdjacency[group[before]].push_back(group[item]);
            }
        }

        vector<int> groupOrder = kahnOrder(groupCount, groupAdjacency);
        if (groupOrder.empty()) return {};
        vector<int> itemOrder = kahnOrder(n, itemAdjacency);
        if (itemOrder.empty()) return {};

        // A global topo order restricted to a subset is still valid for that subset,
        // so bucketing preserves the item-level order inside each group.
        vector<vector<int>> itemsOfGroup(groupCount);
        for (int item : itemOrder) itemsOfGroup[group[item]].push_back(item);

        vector<int> answer;
        for (int groupId : groupOrder)
            for (int item : itemsOfGroup[groupId])
                answer.push_back(item);
        return answer;
    }
};
```

Traps: skipping step 1 invents constraints that do not exist, and a cycle can hide in either
level, so check both.

### LC 1462 — Course Schedule IV (reachability queries)

"Is `u` an ancestor of `v`?", asked many times. Propagate a bitset in topo order.

```cpp
vector<bool> checkIfPrerequisite(int numCourses,
                                 vector<vector<int>>& prerequisites,
                                 vector<vector<int>>& queries) {
    vector<vector<int>> adjacency(numCourses);
    vector<int> indegree(numCourses, 0);
    for (auto& pair : prerequisites) {
        adjacency[pair[0]].push_back(pair[1]);
        ++indegree[pair[1]];
    }

    // reachedBy[node] = the set of nodes that are prerequisites of `node`.
    vector<bitset<100>> reachedBy(numCourses);

    queue<int> ready;
    for (int course = 0; course < numCourses; ++course)
        if (indegree[course] == 0) ready.push(course);

    while (!ready.empty()) {
        int course = ready.front();
        ready.pop();
        for (int next : adjacency[course]) {
            // Everything reaching `course`, plus `course` itself, reaches `next`.
            // reachedBy[course] is complete here, by Kahn's invariant.
            reachedBy[next] |= reachedBy[course];
            reachedBy[next][course] = 1;
            if (--indegree[next] == 0) ready.push(next);
        }
    }

    vector<bool> answer;
    for (auto& query : queries)
        answer.push_back(reachedBy[query[1]][query[0]]);
    return answer;
}
```

O(V·E / 64 + Q). With n ≤ 100 the Floyd transitive closure is five lines and equally fine:

```cpp
// reachable[from][to] = can `from` reach `to`. `mid` MUST be outermost.
for (int mid = 0; mid < numCourses; ++mid)
    for (int from = 0; from < numCourses; ++from)
        for (int to = 0; to < numCourses; ++to)
            if (reachable[from][mid] && reachable[mid][to]) reachable[from][to] = true;
```

`mid` not being the outermost loop is the classic Floyd bug.

### LC 2192 — All Ancestors of a Node in a DAG

Same machinery, but the carried value is a sorted ancestor set.

```cpp
vector<vector<int>> getAncestors(int n, vector<vector<int>>& edges) {
    vector<vector<int>> adjacency(n);
    vector<int> indegree(n, 0);
    for (auto& edge : edges) {
        adjacency[edge[0]].push_back(edge[1]);
        ++indegree[edge[1]];
    }

    vector<set<int>> ancestors(n);           // a set keeps them sorted and deduped

    queue<int> ready;
    for (int node = 0; node < n; ++node)
        if (indegree[node] == 0) ready.push(node);

    while (!ready.empty()) {
        int node = ready.front();
        ready.pop();
        for (int next : adjacency[node]) {
            // node's ancestors are also next's ancestors, and node itself is one.
            ancestors[next].insert(ancestors[node].begin(), ancestors[node].end());
            ancestors[next].insert(node);
            if (--indegree[next] == 0) ready.push(next);
        }
    }

    vector<vector<int>> answer(n);
    for (int node = 0; node < n; ++node)
        answer[node].assign(ancestors[node].begin(), ancestors[node].end());
    return answer;
}
```

Alternative worth naming: reverse every edge and run one DFS per node. That is O(V·(V+E)) but
with tiny constants and no set merging. With n ≤ 1000 both pass.

### LC 1557 — Minimum Number of Vertices to Reach All Nodes

The answer is exactly the nodes with **indegree 0**. No traversal at all.

Why exactly those, in both directions. **Necessary:** a node with no incoming edge cannot be
reached by anything else, so it must be in the starting set. **Sufficient:** walk backwards from
any node; each step moves to a predecessor, and a DAG has no cycles, so the walk cannot repeat and
must terminate — and it can only terminate at a node with indegree 0.

```cpp
vector<int> findSmallestSetOfVertices(int n, vector<vector<int>>& edges) {
    vector<char> hasIncoming(n, 0);
    for (auto& edge : edges) hasIncoming[edge[1]] = 1;

    vector<int> answer;
    for (int node = 0; node < n; ++node)
        if (!hasIncoming[node]) answer.push_back(node);
    return answer;
}
```

The acyclic premise is doing real work. A pure cycle has no indegree-0 node at all, yet still
needs one start inside it. Cyclic follow-up: condense SCCs, take the components with indegree 0,
pick any node from each.

### LC 310 — Minimum Height Trees (leaf peeling)

Undirected tree, so "topo" here means peeling nodes of **degree 1**, not indegree 0. Strip all
current leaves repeatedly. The last 1 or 2 survivors are the centers, and rooting at a center
minimizes height. At most 2 because the centers are the middle of the diameter: an odd node
count has one middle, an even count has two.

```cpp
vector<int> findMinHeightTrees(int n, vector<vector<int>>& edges) {
    if (n == 1) return {0};                  // degree 0, so it never enters the leaf queue

    vector<vector<int>> adjacency(n);
    vector<int> degree(n, 0);
    for (auto& edge : edges) {
        adjacency[edge[0]].push_back(edge[1]);
        adjacency[edge[1]].push_back(edge[0]);
        ++degree[edge[0]];
        ++degree[edge[1]];
    }

    queue<int> leaves;
    for (int node = 0; node < n; ++node)
        if (degree[node] == 1) leaves.push(node);

    int remaining = n;
    while (remaining > 2) {                  // stop when only the centers are left
        int layerSize = leaves.size();
        remaining -= layerSize;
        while (layerSize-- > 0) {
            int leaf = leaves.front();
            leaves.pop();
            for (int neighbor : adjacency[leaf])
                if (--degree[neighbor] == 1) leaves.push(neighbor);
        }
    }

    vector<int> centers;
    while (!leaves.empty()) {
        centers.push_back(leaves.front());
        leaves.pop();
    }
    return centers;
}
```

Traps: special-case `n == 1`; loop on `remaining > 2`, not `leaves.size() > 2`, because the queue
can hold more than two nodes mid-peel; and degree 1 rather than indegree 0.

### LC 631 — Design Excel Sum Formula (sketch)

A spreadsheet is a dependency graph. Cell `C` holding `=A1+B2` has edges `A1 -> C` and `B2 -> C`.
Setting a value must recompute everything downstream **in topological order**.

```cpp
class Excel {
    vector<vector<int>> value;                              // current number per cell
    unordered_map<int, unordered_map<int, int>> formula;    // cell -> source cell -> multiplicity
    unordered_map<int, vector<int>> dependents;             // cell -> cells reading it

    int cellId(int row, char column) const { return row * 26 + (column - 'A'); }

    // Recompute `startCell` and everything downstream in topological order, so no
    // cell is recomputed before its own sources are final.
    void propagate(int startCell) { /* collect the affected subgraph, then Kahn it */ }

public:
    Excel(int height, char width) { value.assign(height + 1, vector<int>(width - 'A' + 1, 0)); }

    void set(int row, char column, int newValue) {
        formula.erase(cellId(row, column));  // a literal has no sources any more
        value[row][column - 'A'] = newValue;
        propagate(cellId(row, column));
    }

    int get(int row, char column) { return value[row][column - 'A']; }
    int sum(int row, char column, vector<string> numbers) { return 0; }   // parse, link, propagate
};
```

Points to make out loud:

- Recomputing in an arbitrary order can read a stale value, so the order must be topological.
- `set` must delete the cell's old formula and its incoming edges, or a later upstream change
  resurrects the formula.
- A circular reference is a cycle. Detect it with the same `processed != count` check and reject.
- Multiplicity matters: `=A1+A1` counts A1 twice, so store a count per source, not a set.
- Constraints are tiny (26 columns, 200 rows), so a full naive recompute is a fine baseline.
  Offer that first, then the topo version as the scalable one.

---

## 4. Follow-up ladder

The interviewer starts at rung 1 and climbs. Know the next rung before it is asked.

**Rung 1 — any valid order.** Kahn or DFS, O(V+E).

**Rung 2 — how many valid orders?** Counting linear extensions is #P-complete, so no polynomial
algorithm exists. Say that, then offer the subset DP: `ways[mask]` = number of ways to place
exactly the nodes in `mask` as a prefix, extended by any node whose predecessor mask is already
inside `mask`. That is O(2^V · V), so only viable for V up to about 20.

**Rung 3 — lexicographically smallest.** Kahn with a min-heap, O(V + E log V).

**Rung 4 — the k-th lexicographic order.** Count and descend. At each position try candidates in
increasing order, count the completions if you commit, and subtract from `k` until the right one
is found. It needs rung 2's counter, so it inherits the exponential cost. Say so.

**Rung 5 — order with priorities or costs.** Same Kahn loop, different heap comparator: smallest
label, highest priority, shortest job first, most dependents. The result is optimal for that
comparator only. Minimizing total weighted completion time under precedence is NP-hard.

**Rung 6 — detect the cycle AND print it.** Kahn proves a cycle exists but not where. DFS with
`onPath` plus a `parent` array gives the nodes: on hitting a node already on the path, walk
parents backwards until you return to it.

```cpp
// Returns one cycle as a list of nodes, or {} if the graph is acyclic.
// visited = seen ever, onPath = on the current recursion path.
vector<int> findAnyCycle(int numberOfNodes, const vector<vector<int>>& adjacency) {
    vector<int> visited(numberOfNodes, 0), onPath(numberOfNodes, 0);
    vector<int> parent(numberOfNodes, -1), cycle;

    function<bool(int)> dfs = [&](int node) {
        visited[node] = 1;
        onPath[node] = 1;

        for (int next : adjacency[node]) {
            if (onPath[next]) {
                // `next` is an ancestor on the current path. Walk parents back to it.
                cycle.push_back(next);
                for (int at = node; at != next; at = parent[at]) cycle.push_back(at);
                reverse(cycle.begin(), cycle.end());
                return true;
            }
            if (!visited[next]) {
                parent[next] = node;
                if (dfs(next)) return true;
            }
        }

        onPath[node] = 0;                    // leaving the path, no cycle through here
        return false;
    };

    for (int node = 0; node < numberOfNodes; ++node)
        if (!visited[node] && dfs(node)) return cycle;
    return {};
}
```

**Rung 7 — longest path in the DAG.** Relax `longest[next] = max(longest[next], longest[node] + 1)`
in topo order, O(V+E). This is the one setting where a longest path is easy; on a general graph
the longest simple path is NP-hard. The weighted version is LC 2050.

**Rung 8 — how many longest paths?** Carry two arrays and split on `>` versus `==`.

```cpp
if (longest[node] + 1 > longest[next]) {
    longest[next] = longest[node] + 1;
    countOfLongest[next] = countOfLongest[node];      // new best, inherit the count
} else if (longest[node] + 1 == longest[next]) {
    countOfLongest[next] += countOfLongest[node];     // tie, add the ways
}
```

Same split as counting shortest paths in Dijkstra (LC 1976). Take counts mod 1e9+7 if asked.

**Rung 9 — the graph has cycles but I still need an order.** Condense SCCs with Tarjan or
Kosaraju. Each component becomes one super-node and the condensation is always a DAG, so topo
that. Inside a component there is no valid order, which is the honest answer. Tarjan hands you the
reverse topological order of the condensation for free, so it saves a separate pass. Kahn also
streams and parallelizes: every node in one layer is independent, which is exactly what 1136
counts.

---

## 5. Worked examples

### Worked example 1 · LC 269 — Alien Dictionary

**The problem (as an interviewer would say it)**
You captured a page from a dictionary written in an alien language. The words use the letters a
to z, but the alphabet is ordered differently. The words on the page are sorted by that unknown
alphabet. Work out an ordering of the letters consistent with the page. If the page contradicts
itself, say so.

**Input / Output**
`words`, lowercase strings sorted by the alien alphabet, up to 100 words of up to 100 characters.
Return one valid alphabet as a string, or `""` if the input is inconsistent.

```
Input:  words = ["wrt","wrf","er","ett","rftt"]
Output: "wertf"        the adjacent pairs force t<f, w<e, r<t, e<r
```

**Brute force and the repeated work**
Trying all 26! permutations is astronomical. Comparing every pair of words, not just adjacent
ones, gives n² comparisons where `words[0] < words[2]` is already implied by
`words[0] < words[1] < words[2]`. That redundancy is the tell.

**The idea in plain words**
Sorted order gives one fact per adjacent pair: at the first position where they differ, the
character in the earlier word comes before the character in the later word. That is a directed
edge. Collect the edges and topologically sort the letters.

*Key insight:* only **adjacent** pairs, and inside a pair only the **first differing character**,
carry information. Once two words differ the ordering is settled, so later positions are
unconstrained by that pair.

*The prefix trap:* a prefix always sorts first in any alphabet. So if the words agree through the
shorter one and the shorter comes second, as in `"abc"` before `"ab"`, the input is impossible.
Return `""`.

**Approach step by step**
1. Mark every character appearing anywhere as a node. Isolated letters count.
2. For each adjacent pair, scan together until they differ. Add one edge and stop that pair.
3. If no difference was found and the first word is longer, return `""`.
4. Kahn the letter graph.
5. If fewer letters came out than went in, a cycle exists, return `""`. Otherwise join the order.

**Complexity**
- Time: O(total characters) because each pair is scanned once and the graph has at most 26 nodes.
- Space: O(1) in effect, since the alphabet is bounded at 26 nodes and 676 possible edges.

**Edge cases to say out loud**
- One word, `["z"]` -> `"z"`. No pairs, so no edges, just the node.
- Duplicate adjacent words, `["ab","ab"]` -> valid, no edge, any order of a and b.
- Prefix violation, `["abc","ab"]` -> `""`. A cycle, `["a","b","a"]` -> `""`.
- Letters with no edges must still appear in the output.
- Several answers can be valid unless the follow-up asks for the smallest.

**C++ solution**
```cpp
class Solution {
public:
    string alienOrder(vector<string>& words) {
        vector<vector<int>> adjacency(26);
        vector<int> indegree(26, 0);
        vector<char> present(26, 0);
        // seenEdge stops a repeated pair from inflating indegree past zero.
        vector<vector<char>> seenEdge(26, vector<char>(26, 0));

        for (const string& word : words)
            for (char character : word) present[character - 'a'] = 1;

        for (int index = 0; index + 1 < (int)words.size(); ++index) {
            const string& first = words[index];
            const string& second = words[index + 1];
            const int shorterLength = min(first.size(), second.size());

            int position = 0;
            while (position < shorterLength && first[position] == second[position]) ++position;

            if (position == shorterLength) {
                // No difference in the common part, so the shorter word must come first.
                if (first.size() > second.size()) return "";
                continue;
            }

            int from = first[position] - 'a';
            int to = second[position] - 'a';
            if (!seenEdge[from][to]) {
                seenEdge[from][to] = 1;
                adjacency[from].push_back(to);
                ++indegree[to];
            }
            // Stop here. Positions after the first difference carry no information.
        }

        queue<int> ready;
        int letterCount = 0;
        for (int letter = 0; letter < 26; ++letter) {
            if (!present[letter]) continue;
            ++letterCount;
            if (indegree[letter] == 0) ready.push(letter);
        }

        string order;
        while (!ready.empty()) {
            int letter = ready.front();
            ready.pop();
            order.push_back('a' + letter);
            for (int next : adjacency[letter])
                if (--indegree[next] == 0) ready.push(next);
        }

        if ((int)order.size() != letterCount) return "";   // cycle among the letters
        return order;
    }
};
```

**State-wise dry run**
Input: `words = ["wrt","wrf","er","ett","rftt"]`

Edge building first.

| Pair | First difference | Edge added |
|---|---|---|
| wrt, wrf | position 2, t vs f | t -> f |
| wrf, er | position 0, w vs e | w -> e |
| er, ett | position 1, r vs t | r -> t |
| ett, rftt | position 0, e vs r | e -> r |

Nodes present: w, r, t, f, e. Starting indegrees: w=0, e=1, r=1, t=1, f=1.

| Step | queue | indegree (w,e,r,t,f) | order | What happened |
|---|---|---|---|---|
| 0 | [w] | 0,1,1,1,1 | "" | only w is free |
| 1 | [e] | 0,0,1,1,1 | "w" | popped w, e dropped to 0, pushed |
| 2 | [r] | 0,0,0,1,1 | "we" | popped e, r dropped to 0, pushed |
| 3 | [t] | 0,0,0,0,1 | "wer" | popped r, t dropped to 0, pushed |
| 4 | [f] | 0,0,0,0,0 | "wert" | popped t, f dropped to 0, pushed |
| 5 | [] | 0,0,0,0,0 | **"wertf"** | popped f, no out-edges, queue empty |

Answer: **"wertf"**. Five letters went in and five came out by step 5, so no cycle exists.

### Worked example 2 · LC 2050 — Parallel Courses III

**The problem (as an interviewer would say it)**
You are scheduling a build. Each module takes a known number of months, and some modules cannot
start until others are finished. You have unlimited machines, so any number of modules can build
at the same time as long as their prerequisites are done. Find the earliest month by which
everything is finished.

**Input / Output**
`n` modules numbered 1..n (up to 5e4), `relations` as `{before, after}` (up to 5e4), `time[i]` =
months for module i+1 (up to 1e4). The graph is guaranteed to be a DAG. Return the minimum months
to finish all modules.

```
Input:  n = 5, relations = [[1,5],[2,5],[3,5],[3,4],[4,5]], time = [1,2,3,4,5]
Output: 12             module 5 waits for 4, which waits for 3, so 3 + 4 + 5
```

**Brute force and the repeated work**
The natural attempt is a recursion where `earliestFinish(node)` takes the max over predecessors
plus this node's time. Without memoization the same node is recomputed once per incoming path,
which is exponential on a diamond-heavy graph. Memoizing fixes that but needs the reversed graph
and a recursion depth up to 5e4, so it risks a stack overflow. Topological order removes both
problems.

**The idea in plain words**
A module's earliest finish is decided entirely by its slowest prerequisite. So
`finish[node] = max over predecessors of finish[predecessor], plus time[node]`. Max, not sum,
because prerequisites run in parallel.

*Key insight:* Kahn's invariant says a node is popped only after every prerequisite has been
processed, so `finish[node]` has already absorbed the maximum over all predecessors and is final
at pop time. One pass, no revisits, no memo table.

**Approach step by step**
1. Build the adjacency list and indegrees.
2. Set `finish[node] = time[node]`. With no prerequisite a module finishes at its own duration.
3. Push all indegree-0 nodes.
4. Pop a node. For each successor relax
   `finish[next] = max(finish[next], finish[node] + time[next])`, then decrement and push at zero.
5. The answer is the maximum entry in `finish`.

**Complexity**
- Time: O(V+E) because each node is popped once and each edge relaxed once.
- Space: O(V+E) for the adjacency list plus the `finish` array.

**Edge cases to say out loud**
- No relations -> answer is `max(time)`, everything runs in parallel.
- One long chain -> answer is the sum of all durations.
- A diamond `1->2->4`, `1->3->4` -> module 4 waits for the slower of 2 and 3, not both.
- Worst case here is 5e8, which fits in `int`, but accumulating in `long long` is the safe habit.
- The problem guarantees a DAG. Say you would still keep `processed != n` in production code.

**C++ solution**
```cpp
class Solution {
public:
    int minimumTime(int n, vector<vector<int>>& relations, vector<int>& time) {
        vector<vector<int>> adjacency(n + 1);
        vector<int> indegree(n + 1, 0);

        for (auto& relation : relations) {
            adjacency[relation[0]].push_back(relation[1]);
            ++indegree[relation[1]];
        }

        // finish[node] = earliest month by which `node` can be complete.
        // With no prerequisite that is exactly its own duration.
        vector<long long> finish(n + 1, 0);
        for (int node = 1; node <= n; ++node) finish[node] = time[node - 1];

        queue<int> ready;
        for (int node = 1; node <= n; ++node)
            if (indegree[node] == 0) ready.push(node);

        long long answer = 0;
        while (!ready.empty()) {
            int node = ready.front();
            ready.pop();
            answer = max(answer, finish[node]);

            for (int next : adjacency[node]) {
                // Prerequisites run in parallel, so `next` waits for the slowest one.
                // finish[node] is already final here, by Kahn's invariant.
                finish[next] = max(finish[next], finish[node] + time[next - 1]);
                if (--indegree[next] == 0) ready.push(next);
            }
        }

        return (int)answer;
    }
};
```

**State-wise dry run**
Input: `n = 5`, `relations = [[1,5],[2,5],[3,5],[3,4],[4,5]]`, `time = [1,2,3,4,5]`

Initial indegree: 1=0, 2=0, 3=0, 4=1, 5=4. Initial finish: 1,2,3,4,5.

| Step | pop | queue after | indegree (1..5) | finish (1..5) | What happened |
|---|---|---|---|---|---|
| 0 | - | [1,2,3] | 0,0,0,1,4 | 1,2,3,4,5 | three modules have no prerequisite |
| 1 | 1 | [2,3] | 0,0,0,1,3 | 1,2,3,4,**6** | relaxed 5 to max(5, 1+5) = 6 |
| 2 | 2 | [3] | 0,0,0,1,2 | 1,2,3,4,**7** | relaxed 5 to max(6, 2+5) = 7 |
| 3 | 3 | [4] | 0,0,0,**0**,1 | 1,2,3,**7**,**8** | relaxed 5 to 8, relaxed 4 to 3+4 = 7, pushed 4 |
| 4 | 4 | [5] | 0,0,0,0,**0** | 1,2,3,7,**12** | relaxed 5 to max(8, 7+5) = 12, pushed 5 |
| 5 | 5 | [] | 0,0,0,0,0 | 1,2,3,7,12 | no successors, queue empty |

Answer: **12**. Module 5 was relaxed four times and only the last one, arriving through the slow
chain 3 -> 4, set the final value. That is Kahn's invariant doing its job: node 5 was not popped
until every relaxation had landed. With every duration set to 1 this problem becomes 1136, where
the answer is the number of layers instead of the largest finish time.

### Worked example 3 · LC 1857 — Largest Color Value in a Directed Graph

**The problem (as an interviewer would say it)**
You have a pipeline of processing stages. Each stage is painted one of 26 colours and directed
edges say which stage feeds which. Walk any path and count how many times the most frequent
colour on that path appears. Report the largest such count over every possible path. If the
pipeline can loop forever, report -1.

**Input / Output**
`colors`, a string where `colors[i]` is node i's colour, and `edges` as `{from, to}`. Up to 1e5
nodes and 1e5 edges, lowercase a-z, repeated edges allowed. Return the maximum colour count over
all paths, or -1 if a cycle exists.

```
Input:  colors = "abaca", edges = [[0,1],[0,2],[2,3],[3,4]]
Output: 3              the path 0 -> 2 -> 3 -> 4 spells a,a,c,a
```

**Brute force and the repeated work**
Enumerating every path dies immediately, because a DAG can hold exponentially many. A DFS from
every node carrying a running 26-count is still exponential, since a node reachable by many paths
is re-explored once per path. The repeated work is the tell: the answer at a node depends only on
the best counts arriving there, not on which path delivered them.

**The idea in plain words**
Keep 26 numbers per node. `count[node][colour]` is the largest number of times that colour appears
on any path ending at `node`, counting `node` itself. Moving from `node` to `next`, every count
carried into `node` also arrives at `next`, so take the element-wise maximum. Add one to a node's
own colour when the node is popped.

*Key insight:* the state is not the path, it is the 26 best counts. Two paths ending at the same
node collapse into one state, and that collapse turns exponential into linear. Kahn's invariant
makes the collapse safe, because every predecessor has already merged in before the pop.

Why a cycle forces -1: going round a cycle repeatedly grows the count of every colour on it
without bound, so no finite maximum exists. Kahn sees this as `processed != n`.

**Approach step by step**
1. Build the adjacency list and indegrees, then allocate `count` as n-by-26 zeros.
2. Push all indegree-0 nodes.
3. Pop `node`, add 1 to `count[node][own colour]`. That completes its own contribution.
4. Update the running best with the largest entry in `count[node]`.
5. For each successor take the element-wise max of the 26 counts, decrement, push at zero.
6. If fewer than n nodes were popped return -1, otherwise return the best.

**Complexity**
- Time: O(26·(V+E)) because each node costs a 26-scan and each edge a 26-way merge.
- Space: O(26·V), about 10 MB at n = 1e5 with `int`.

**Edge cases to say out loud**
- Single node or no edges -> 1, since a node's own colour counts.
- Self loop `{0,0}` -> that is a cycle, return -1.
- One chain of the same colour -> answer is the chain length.
- Repeated edges inflate indegree and merge a node twice. Harmless, just wasted work.
- Adding the node's own colour at **pop** time, not push time, matters. At push time the
  indegree-0 nodes pushed before the loop would be skipped.

**C++ solution**
```cpp
class Solution {
public:
    int largestPathValue(string colors, vector<vector<int>>& edges) {
        const int n = colors.size();
        vector<vector<int>> adjacency(n);
        vector<int> indegree(n, 0);

        for (auto& edge : edges) {
            adjacency[edge[0]].push_back(edge[1]);
            ++indegree[edge[1]];
        }

        // count[node][colour] = most times `colour` appears on any path ending at `node`,
        // including `node` itself once the node has been popped.
        vector<array<int, 26>> count(n);
        for (int node = 0; node < n; ++node) count[node].fill(0);

        queue<int> ready;
        for (int node = 0; node < n; ++node)
            if (indegree[node] == 0) ready.push(node);

        int processed = 0;
        int best = 0;

        while (!ready.empty()) {
            int node = ready.front();
            ready.pop();
            ++processed;

            // All predecessors have merged into `node` already, so adding its own
            // colour here completes the node's final counts.
            ++count[node][colors[node] - 'a'];
            best = max(best, *max_element(count[node].begin(), count[node].end()));

            for (int next : adjacency[node]) {
                for (int colour = 0; colour < 26; ++colour)
                    count[next][colour] = max(count[next][colour], count[node][colour]);
                if (--indegree[next] == 0) ready.push(next);
            }
        }

        // A node inside a cycle never reaches indegree 0, so the counts are unbounded.
        if (processed != n) return -1;
        return best;
    }
};
```

**State-wise dry run**
Input: `colors = "abaca"`, `edges = [[0,1],[0,2],[2,3],[3,4]]`

Colours: node0='a', node1='b', node2='a', node3='c', node4='a'.
Initial indegree: 0=0, 1=1, 2=1, 3=1, 4=1. Only the (a,b,c) slots are shown.

| Step | pop | count[node] after own colour (a,b,c) | queue after | indegree (0..4) | best | What happened |
|---|---|---|---|---|---|---|
| 0 | - | - | [0] | 0,1,1,1,1 | 0 | node 0 is the only free node |
| 1 | 0 | (1,0,0) | [1,2] | 0,0,0,1,1 | 1 | merged (1,0,0) into 1 and 2, both freed |
| 2 | 1 | (1,1,0) | [2] | 0,0,0,1,1 | 1 | node 1 is a dead end, best stays 1 |
| 3 | 2 | (2,0,0) | [3] | 0,0,0,0,1 | 2 | second 'a', merged into 3, freed 3 |
| 4 | 3 | (2,0,1) | [4] | 0,0,0,0,0 | 2 | 'c' recorded, merged into 4, freed 4 |
| 5 | 4 | (**3**,0,1) | [] | 0,0,0,0,0 | **3** | third 'a', queue empty |

Processed 5 of 5 nodes, so the graph is acyclic.

Answer: **3**. Step 5 is where the path 0 -> 2 -> 3 -> 4 collected its third `a`. Note step 2:
node 1's `b` never merged anywhere because node 1 is a dead end, which is exactly why a per-node
state beats per-path enumeration. Swap the carried value and you get the whole sub-family: a set
of node ids gives 2192, a bitset gives 1462, a single number gives 2050.

---

## 6. Assigned problems: cue, variant, trap, follow-up

| LC | Cue in the statement | Variant | Trap | Follow-up |
|---|---|---|---|---|
| 207 | "can you finish all courses?" | plain cycle check | pair is `{course, prereq}`, so the edge is `prereq -> course` | return the order (210) |
| 210 | "return the order you would take them" | order reconstruction | must return `{}` on a cycle, not the partial order | lexicographically smallest, min-heap |
| 269 | "words sorted in an unknown alphabet" | build the edges yourself | adjacent pairs only, first differing char only, and `"abc"` before `"ab"` is invalid | smallest alphabet; inconsistent page |
| 444 | "is this the only possible sequence?" | uniqueness check | need BOTH queue size ≤ 1 every step AND the order matching the target | how many distinct orders exist |
| 1136 | "minimum number of semesters" | count Kahn layers | snapshot `ready.size()` before draining | at most k per semester (bitmask, 1494) |
| 2050 | "durations, unlimited parallelism" | earliest finish DP | `max` over predecessors, never `sum` | limited machines, which is NP-hard |
| 2115 | "recipes from supplies" | supplies satisfy indegree | a cooked recipe is an ingredient, so push it back | fewest extra supplies for a target |
| 1857 | "largest colour count on any path" | 26-wide count DP | add own colour at pop time; cycle means -1 | k colours; longest path |
| 2392 | "row conditions and column conditions" | two independent topo sorts | dimensions never interact; a cycle in either gives `{}` | values allowed to repeat |
| 1203 | "items in groups with dependencies" | two-level topo | every `group == -1` item needs a private group id | cross-group cycles |
| 1462 | "is u a prerequisite of v?" repeatedly | reachability closure | Floyd needs `mid` OUTERMOST | n up to 1e5, answer offline per component |
| 2192 | "list all ancestors of every node" | ancestor-set propagation | output must be sorted, so use a `set` | count only, so bitset popcount |
| 1557 | "smallest set of nodes reaching all" | indegree-0 nodes | correct only because the graph is a DAG | cyclic input, condense SCCs first |
| 310 | "roots giving minimum height" | leaf peeling, undirected | degree 1 not indegree 0; special-case `n == 1`; loop on `remaining > 2` | the actual height; the diameter |
| 631 | "spreadsheet with sum formulas" | topo of the formula graph | `set` must delete the old formula and its edges | detect circular reference; lazy recompute |

Neighbours that look like topo sort and are not: **630** is a greedy max-heap sweep with no
prerequisites at all; **802** is topo on the REVERSED graph, peeling terminal nodes; **2127** is a
functional graph where Kahn peels the non-cycle nodes and the survivors are the cycles; **329** is
an implicit DAG, so DFS + memo or topo by decreasing value; **2603** is leaf peeling with a coin
condition, greedy from the leaves.

---

## 7. Tradeoffs and limits

### 7a. Topo sort only exists on a DAG

That is the one hard limitation. Three ways to respond when the graph has cycles:

| Situation | Response |
|---|---|
| a cycle means the input is invalid | return the sentinel: `{}`, `""`, `-1`, `false` |
| a cycle means the value is unbounded | return -1 and say why (1857: looping grows every count) |
| you still need an order | condense SCCs, then topo the condensation |

Condensation in one paragraph: label every node with its component id using Tarjan, then build a
graph whose nodes are components, with an edge wherever an original edge crossed between two of
them. That graph is guaranteed acyclic, since a cycle between two components would have merged
them. Topo it. Inside a component no valid order exists, so the honest answer is "I can order the
components, not the nodes inside one".

### 7b. Kahn versus DFS, honestly

| | Kahn (BFS on indegree) | DFS post-order + reverse |
|---|---|---|
| cycle detection | `processed != V`, one comparison | `visitState == 1` on the current path |
| stack safety | iterative, safe at V = 1e5 | recursion depth up to V, can overflow |
| levels / rounds | free, drain one layer at a time | not natural, needs extra bookkeeping |
| lexicographically smallest | min-heap, greedily correct | impossible, DFS commits to a branch |
| the actual cycle | not available, you only learn one exists | the recursion stack is the cycle |
| descendant aggregates | needs a second pass | free, children finish first |
| implicit or huge graphs | needs all indegrees up front | expands only what it reaches |

One nuance: Kahn needs the forward graph **plus** indegrees, DFS needs only the forward graph. If
the input hands you reversed edges, as 802 and 1462 effectively do, pick the direction that saves a
rebuild.

### 7c. When topo + DP beats memoized DFS

They compute the same thing in the same O(V+E). The differences are practical.

- **Stack depth.** Memoized DFS on a 1e5-long chain overflows, Kahn does not. This alone decides
  most large-constraint problems.
- **Direction.** Memoized DFS computes "best from here onwards" and wants the forward graph, topo
  + DP computes "best ending here" and wants predecessors done. Pick what the problem states.
- **Cycle behaviour.** Memoized DFS on a cyclic graph silently returns garbage without a
  `pathVisited` guard. Kahn cannot silently fail; the count check catches it.
- **Wide state.** When the DP value is a vector (26 counts in 1857, a bitset in 1462, a set in
  2192) topo merges in place, while a memoized DFS returning a vector by value copies at every
  level.

Say it as one line: "I will relax the DP in topological order so no node is computed before its
prerequisites, which removes both the memo table and the recursion depth."
