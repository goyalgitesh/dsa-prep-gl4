# Day 12 (Sun Aug 23) — Topo Sort + Union-Find + Weighted Graphs — 9 problems (weekend)

Concepts: `concepts/graphs/`, `concepts/graph-master-framework/`
**Weekly checkpoint day.** After the problems, spend 30 min clearing the AGAIN pile from D6 to D11.

**Warm-up (10 min):** re-derive LC 1631 from memory. Both attacks: binary search plus BFS, and
Dijkstra combining with `max`.

**Today's plan.** Three templates cover nine problems. Kahn's topological sort, one union-find
class, and Dijkstra. One problem today looks like Dijkstra and provably is not.

---

## Template 1 — Kahn's topological sort

An edge from `before` to `after` means "`before` must come first".

```java
List<List<Integer>> nextNodes = new ArrayList<>();
for (int i = 0; i < nodeCount; ++i) nextNodes.add(new ArrayList<>());
int[] inDegree = new int[nodeCount];

for (int[] edge : edges) {                  // edge = {before, after}
    nextNodes.get(edge[0]).add(edge[1]);
    ++inDegree[edge[1]];                    // count what blocks the DEPENDENT node
}

Queue<Integer> ready = new ArrayDeque<>();
for (int node = 0; node < nodeCount; ++node) {
    if (inDegree[node] == 0) ready.offer(node);      // nothing blocks it
}

List<Integer> order = new ArrayList<>();
while (!ready.isEmpty()) {
    int node = ready.poll();
    order.add(node);
    for (int next : nextNodes.get(node)) {
        if (--inDegree[next] == 0) ready.offer(next);   // enqueue exactly when it hits 0
    }
}
// order.size() == nodeCount means the graph is a DAG.
// Anything missing was held back by a cycle.
```

The same loop answers three different questions.

| You want | Read this | Problem |
|---|---|---|
| Is there a cycle? | `order.size() == nodeCount` | LC 207 |
| One valid order | `order` itself, or `{}` when it is short | LC 210 |
| Is the order unique? | `ready.size() == 1` at every single pop | LC 444 |

Edge direction is the most common bug. Say the direction out loud before typing the loop. For
LC 207 the input pair is `{course, prerequisite}`. So the edge runs from the prerequisite to
the course, and it is the course whose in-degree you raise.

## Template 2 — union-find with union by size and path compression

One class, used by LC 721 and by four problems in the sweep at the bottom. Each operation
costs close to constant time.

```java
class DisjointSet {
    int[] parent;
    int[] setSize;
    int componentCount;

    DisjointSet(int nodeCount) {
        parent = new int[nodeCount];
        setSize = new int[nodeCount];
        componentCount = nodeCount;
        for (int i = 0; i < nodeCount; ++i) {         // every node starts on its own
            parent[i] = i;
            setSize[i] = 1;
        }
    }

    // Iterative, so a chain of 100000 nodes cannot overflow the stack.
    int find(int node) {
        while (parent[node] != node) {
            parent[node] = parent[parent[node]];      // path compression, one line
            node = parent[node];
        }
        return node;
    }

    // Returns false when the two nodes were already in the same set.
    boolean unite(int first, int second) {
        int firstRoot = find(first);
        int secondRoot = find(second);
        if (firstRoot == secondRoot) return false;

        if (setSize[firstRoot] < setSize[secondRoot]) {   // swap so firstRoot is the larger
            int tmp = firstRoot;
            firstRoot = secondRoot;
            secondRoot = tmp;
        }
        parent[secondRoot] = firstRoot;               // small tree under the large one
        setSize[firstRoot] += setSize[secondRoot];
        --componentCount;
        return true;
    }

    boolean connected(int first, int second) { return find(first) == find(second); }
}
```

Choose union-find over DFS in three cases. Edges arrive one at a time. Connectivity queries
are mixed in with the additions. Or you are running Kruskal. For a static graph where you
only want components, DFS is fewer lines.

The `false` return from `unite` is doing real work. It is the cycle detector for Kruskal and
the merge counter everywhere else.

Non-integer nodes get mapped to ids first, with a map from the name to a fresh integer. Never
make the class generic over strings in an interview.

---

## Q1. Can every training module be completed · LC 207 — Course Schedule

**The problem (as an interviewer would say it)**
New hires must finish a set of training modules. Some modules list another module as a
prerequisite. A module can only be taken after all of its prerequisites are done. Given the
module count and the list of prerequisite pairs, say whether a new hire can finish all of
them.

**Input / Output**
- Input: `numCourses` (int), `prerequisites`, a list of `{course, prerequisite}` pairs
- Output: `true` if all courses can be finished, `false` otherwise
- Constraints: 1 <= numCourses <= 2000, up to 5000 pairs, pairs are distinct

**Example**
```
Input:  numCourses = 4, prerequisites = [[1,0],[2,0],[3,1],[3,2]]
Output: true
Why:    take 0, then 1 and 2 in either order, then 3.
```

**How to recognise it (under 2 minutes)**
- "Prerequisites" and "can you finish everything" -> is this directed graph acyclic.
- No order is requested, only a yes or no -> count how many nodes you managed to pop.
- The pair is `{course, prerequisite}`, so the edge points from the second entry to the first.
- Disconnected groups are fine, because all zero-in-degree nodes are seeded.

**The idea in plain words**
Build the graph so each edge runs from a prerequisite to the course that needs it. The
in-degree of a course is the number of prerequisites still outstanding. Start with every
course whose in-degree is zero, because nothing blocks those. Each time you take a course,
lower the in-degree of the courses that depend on it. Any course whose in-degree drops to zero
becomes takeable.

If you can take every course this way, there was no cycle. If some courses are never takeable,
they sit in a cycle where each one waits for another.

**Approach step by step**
1. Build `nextNodes` and `inDegree` with the edge from prerequisite to course.
2. Push every course with in-degree zero.
3. Pop a course, add one to `taken`, and lower the in-degree of each dependent.
4. Push a dependent the moment its in-degree reaches zero.
5. Return whether `taken` equals `numCourses`.

**Complexity**
- Time: O(V + E) because each node is popped once and each edge is walked once.
- Space: O(V + E) for the adjacency list, the in-degree array and the queue.

**Edge cases to say out loud**
- No prerequisites at all -> `true`.
- A self-loop `{i, i}` -> that in-degree never reaches zero, so `false`.
- Duplicate pairs raise the in-degree twice but also appear twice, so the counts still balance.
- Several disconnected groups -> handled, since every zero-in-degree node is seeded.
- `numCourses = 1` with no pairs -> `true`.
- A DFS with three colours also works. Grey meeting grey is a cycle.

**Java solution**
```java
class Solution {
    public boolean canFinish(int numCourses, int[][] prerequisites) {
        List<List<Integer>> nextCourses = new ArrayList<>();
        for (int i = 0; i < numCourses; ++i) nextCourses.add(new ArrayList<>());
        int[] inDegree = new int[numCourses];

        for (int[] pair : prerequisites) {          // pair = {course, prerequisite}
            int course = pair[0];
            int prerequisite = pair[1];
            nextCourses.get(prerequisite).add(course);
            ++inDegree[course];
        }

        Queue<Integer> ready = new ArrayDeque<>();
        for (int course = 0; course < numCourses; ++course) {
            if (inDegree[course] == 0) ready.offer(course);
        }

        int taken = 0;
        while (!ready.isEmpty()) {
            int course = ready.poll();
            ++taken;
            for (int next : nextCourses.get(course)) {
                if (--inDegree[next] == 0) ready.offer(next);
            }
        }
        return taken == numCourses;                 // leftovers are stuck in a cycle
    }
}
```

**State-wise dry run**
Input: `numCourses = 4`, `prerequisites = [[1,0],[2,0],[3,1],[3,2]]`

Edges are `0 -> 1`, `0 -> 2`, `1 -> 3`, `2 -> 3`.

| Step | Popped | inDegree [0,1,2,3] | Queue after pop | taken | What happened |
|---|---|---|---|---|---|
| 1 | – | [0,1,1,2] | 0 | 0 | Only course 0 has no prerequisite |
| 2 | 0 | [0,0,0,2] | 1, 2 | 1 | Both dependents of 0 became ready |
| 3 | 1 | [0,0,0,1] | 2 | 2 | Course 3 still waits for course 2 |
| 4 | 2 | [0,0,0,0] | 3 | 3 | Course 3 is now ready |
| 5 | 3 | [0,0,0,0] | empty | 4 | No dependents left |

Answer: **true**. `taken` reached 4, which equals `numCourses`.

The cycle case, `numCourses = 2` with `prerequisites = [[1,0],[0,1]]`:

| Step | Popped | inDegree [0,1] | Queue | taken | What happened |
|---|---|---|---|---|---|
| 1 | – | [1,1] | empty | 0 | Every course is blocked, so nothing seeds |
| 2 | – | [1,1] | empty | 0 | The loop never runs, 0 is not 2 |

Answer: **false**. An empty starting queue is exactly what a cycle looks like.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 210 — Course Schedule II**: record the popped nodes and return that order.
- **LC 2115 — Find All Possible Recipes from Given Supplies**: the same loop, with
  ingredients as nodes and supplies as the zero-in-degree seeds.
- **LC 1462 — Course Schedule IV**: build the reachability closure along the topological
  order, or run Floyd-Warshall over booleans.

---

## Q2. Printing a build order for the modules · LC 210 — Course Schedule II

**The problem (as an interviewer would say it)**
Same training modules and same prerequisite pairs. This time do not just say whether it is
possible. Return one order in which the modules can actually be taken. Return an empty list
when no such order exists.

**Input / Output**
- Input: `numCourses` (int), `prerequisites`, a list of `{course, prerequisite}` pairs
- Output: any valid order as a list of course ids, or an empty list
- Constraints: 1 <= numCourses <= 2000, up to numCourses * (numCourses - 1) pairs

**Example**
```
Input:  numCourses = 5, prerequisites = [[1,0],[2,0],[3,1],[3,2],[4,3]]
Output: [0,1,2,3,4]
Why:    0 unlocks 1 and 2, both of those unlock 3, and 3 unlocks 4.
```

**How to recognise it (under 2 minutes)**
- "Return an order" -> the second dial on the same Kahn loop.
- Identical build and identical loop as LC 207. One extra line records the node.
- A short result means a cycle, so return an empty list rather than a partial order.
- Many orders can be valid and the judge accepts any of them.

**The idea in plain words**
Run the same loop. Append each popped course to a list. The list is a valid order, because a
course is only popped once every prerequisite has already been popped. At the end, compare the
list length to the course count. A shorter list means some courses never became ready, which
means a cycle, so the correct answer is an empty list.

**Approach step by step**
1. Build `nextCourses` and `inDegree` exactly as in LC 207.
2. Push every course with in-degree zero.
3. Pop a course and append it to `order`.
4. Lower the in-degree of each dependent and push those that reach zero.
5. Return `order` when its size matches `numCourses`, otherwise return `{}`.

**Complexity**
- Time: O(V + E) for the same reason as LC 207.
- Space: O(V + E), plus the output list.

**Edge cases to say out loud**
- A cycle -> return an empty list, never a partial order.
- No prerequisites -> any permutation works, so `0` to `n-1` is fine.
- Several valid orders exist, so do not try to match the sample output exactly.
- Pre-size the output array to `numCourses`.
- A single course with no pairs -> `[0]`.

**Java solution**
```java
class Solution {
    public int[] findOrder(int numCourses, int[][] prerequisites) {
        List<List<Integer>> nextCourses = new ArrayList<>();
        for (int i = 0; i < numCourses; ++i) nextCourses.add(new ArrayList<>());
        int[] inDegree = new int[numCourses];

        for (int[] pair : prerequisites) {          // pair = {course, prerequisite}
            int course = pair[0];
            int prerequisite = pair[1];
            nextCourses.get(prerequisite).add(course);
            ++inDegree[course];
        }

        Queue<Integer> ready = new ArrayDeque<>();
        for (int course = 0; course < numCourses; ++course) {
            if (inDegree[course] == 0) ready.offer(course);
        }

        int[] order = new int[numCourses];
        int filled = 0;
        while (!ready.isEmpty()) {
            int course = ready.poll();
            order[filled++] = course;               // the only change from LC 207
            for (int next : nextCourses.get(course)) {
                if (--inDegree[next] == 0) ready.offer(next);
            }
        }

        if (filled != numCourses) return new int[0];    // a cycle held courses back
        return order;
    }
}
```

**State-wise dry run**
Input: `numCourses = 5`, `prerequisites = [[1,0],[2,0],[3,1],[3,2],[4,3]]`

Edges are `0 -> 1`, `0 -> 2`, `1 -> 3`, `2 -> 3`, `3 -> 4`.

| Step | Popped | inDegree [0,1,2,3,4] | Queue after pop | order | What happened |
|---|---|---|---|---|---|
| 1 | – | [0,1,1,2,1] | 0 | [] | Course 0 is the only unblocked one |
| 2 | 0 | [0,0,0,2,1] | 1, 2 | [0] | Both of its dependents became ready |
| 3 | 1 | [0,0,0,1,1] | 2 | [0,1] | Course 3 still needs course 2 |
| 4 | 2 | [0,0,0,0,1] | 3 | [0,1,2] | Course 3 is now ready |
| 5 | 3 | [0,0,0,0,0] | 4 | [0,1,2,3] | Course 4 is now ready |
| 6 | 4 | [0,0,0,0,0] | empty | [0,1,2,3,4] | Queue drained, size is 5 |

Answer: **[0,1,2,3,4]**. The list has all five courses, so it is returned unchanged.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 269 — Alien Dictionary**: you build the edges yourself, then run this exact loop.
- **LC 2192 — All Ancestors of a Node in a Directed Acyclic Graph**: walk the topological
  order and union each node's ancestor set into its dependents.
- **LC 1857 — Largest Color Value in a Directed Graph**: run a DP along the topological order.

---

### 45-min SIM — do this one as a full timed interview

Clarify, then give examples, then state the approach and the complexity out loud before you
type. Code it, dry run the example, then sweep the edge cases. The graph build and the sort
are boilerplate you already own. Budget 8 min on clarifying and listing traps. Then 20 min on
code, and 10 min on the dry run and the edges.

## Q3. Recovering a letter order from a sorted word list · LC 269 — Alien Dictionary

**The problem (as an interviewer would say it)**
You found a dictionary from an unknown language. The words are sorted, but by an alphabet you
do not know. The letters are the usual lowercase letters, just in a different order. Work out
one letter order consistent with the sorting. Return an empty string when no order explains
the list.

**Input / Output**
- Input: `words`, a list of lowercase strings, sorted by the unknown alphabet
- Output: one valid letter order as a string, or `""`
- Constraints: 1 <= words <= 100, each word up to 100 characters, letters `a` to `z`

**Example**
```
Input:  words = ["wrt","wrf","er","ett","rftt"]
Output: "wertf"
Why:    each neighbouring pair of words gives one letter comparison, and those chain
        into the single order w, e, r, t, f.
```

**How to recognise it (under 2 minutes)**
- "Recover an order from pairwise evidence" -> build a DAG, then topologically sort it.
- Only **neighbouring** words carry information, and each pair gives at most one edge.
- The node set is the letters, so at most 26 nodes.
- Two traps decide this problem, and neither of them is the sort.

**The idea in plain words**
Compare each word with the next one. Walk both until the letters differ. That first difference
is the only fact the pair proves. The letter in the earlier word comes before the letter in the
later one. Add that as an edge and stop reading the pair. Everything after the first difference
is unconstrained.

*The prefix trap.* Two words may agree on every position they share. Then one word is a prefix
of the other. `"ab"` before `"abc"` is fine and gives no edge. `"abc"` before `"ab"` is
impossible, because a prefix always sorts first. That input has no valid order, so return `""`.

*The presence set.* The answer must contain every letter that appears anywhere in the input.
Some letters take part in zero comparisons. They are isolated nodes with in-degree zero and
must still be emitted. So compare the result length against the number of letters present, not
against 26.

Use a 26 by 26 adjacency matrix. It removes duplicate edges for free, so the in-degree can
never be counted twice.

**Approach step by step**
1. Set `inDegree` to -1 for all 26 letters, meaning absent.
2. Walk every character of every word and set present letters to 0.
3. For each neighbouring pair, find the first differing position and add that one edge.
4. If there is no differing position and the earlier word is longer, return `""`.
5. Push every present letter with in-degree zero, then run Kahn's loop.
6. Return the built string if its length matches the present count, otherwise `""`.

**Complexity**
- Time: O(total characters + 26 * 26) which is linear in the input.
- Space: O(26 * 26), so constant.

**Edge cases to say out loud**
- `"abc"` before `"ab"` -> `""`, the prefix trap.
- `"ab"` before `"abc"` -> valid, and it adds no edge.
- A single word `["z"]` -> `"z"`. A repeated word `["ab","ab"]` -> valid with no edge.
- A cycle such as `["a","b","a"]` -> `""`.
- `["z","x"]` -> `"zx"`, and letters with no constraint still appear.
- Several answers can be valid, so do not sort the output.

**Java solution**
```java
class Solution {
    public String alienOrder(String[] words) {
        final int LETTERS = 26;
        final int ABSENT = -1;

        // A matrix removes duplicate edges, so inDegree can never be over-counted.
        boolean[][] hasEdge = new boolean[LETTERS][LETTERS];
        int[] inDegree = new int[LETTERS];
        Arrays.fill(inDegree, ABSENT);

        // 1) Presence set. Every letter in the input must appear in the answer.
        for (String word : words) {
            for (char letter : word.toCharArray()) {
                if (inDegree[letter - 'a'] == ABSENT) inDegree[letter - 'a'] = 0;
            }
        }

        // 2) One edge per neighbouring pair of words.
        for (int index = 1; index < words.length; ++index) {
            final String earlier = words[index - 1];
            final String later = words[index];
            int shared = Math.min(earlier.length(), later.length());

            int position = 0;
            while (position < shared && earlier.charAt(position) == later.charAt(position)) ++position;

            if (position < shared) {                     // the first difference is the edge
                int before = earlier.charAt(position) - 'a';
                int after = later.charAt(position) - 'a';
                if (!hasEdge[before][after]) {
                    hasEdge[before][after] = true;
                    ++inDegree[after];
                }
            } else if (earlier.length() > later.length()) {
                return "";                               // prefix trap: "abc" before "ab"
            }
            // else: later extends earlier, which is valid and adds no edge
        }

        // 3) Kahn's loop over the present letters only.
        Queue<Integer> ready = new ArrayDeque<>();
        int presentCount = 0;
        for (int letter = 0; letter < LETTERS; ++letter) {
            if (inDegree[letter] == ABSENT) continue;
            ++presentCount;
            if (inDegree[letter] == 0) ready.offer(letter);   // isolated letters land here
        }

        StringBuilder order = new StringBuilder();
        while (!ready.isEmpty()) {
            int letter = ready.poll();
            order.append((char) ('a' + letter));
            for (int next = 0; next < LETTERS; ++next) {
                if (!hasEdge[letter][next]) continue;
                if (--inDegree[next] == 0) ready.offer(next);
            }
        }
        return order.length() == presentCount ? order.toString() : "";   // short means a cycle
    }
}
```

**State-wise dry run**
Input: `words = ["wrt","wrf","er","ett","rftt"]`

Present letters are `w, r, t, f, e`, so `presentCount = 5`.

| Pair compared | First difference | Edge added |
|---|---|---|
| `"wrt"` and `"wrf"` | position 2, `t` against `f` | `t -> f` |
| `"wrf"` and `"er"` | position 0, `w` against `e` | `w -> e` |
| `"er"` and `"ett"` | position 1, `r` against `t` | `r -> t` |
| `"ett"` and `"rftt"` | position 0, `e` against `r` | `e -> r` |

Starting in-degrees: `w = 0, e = 1, r = 1, t = 1, f = 1`.

| Step | Popped | inDegree (e, f, r, t, w) | Queue after pop | order | What happened |
|---|---|---|---|---|---|
| 1 | – | (1, 1, 1, 1, 0) | w | "" | Only `w` has nothing before it |
| 2 | w | (0, 1, 1, 1, 0) | e | "w" | Edge `w -> e` freed `e` |
| 3 | e | (0, 1, 0, 1, 0) | r | "we" | Edge `e -> r` freed `r` |
| 4 | r | (0, 1, 0, 0, 0) | t | "wer" | Edge `r -> t` freed `t` |
| 5 | t | (0, 0, 0, 0, 0) | f | "wert" | Edge `t -> f` freed `f` |
| 6 | f | (0, 0, 0, 0, 0) | empty | "wertf" | Length 5 matches presentCount |

Answer: **"wertf"**. Every present letter was emitted exactly once, so there was no cycle.

The prefix trap, `words = ["abc","ab"]`:

| Step | Pair compared | position | shared | Check | What happened |
|---|---|---|---|---|---|
| 1 | `"abc"` and `"ab"` | 2 | 2 | no difference found | Both letters matched |
| 2 | same pair | 2 | 2 | earlier is longer, 3 > 2 | Return `""` at once |

Answer: **""**. No alphabet can put a word before its own prefix.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 444 — Sequence Reconstruction**: the same build, plus a check that the order is unique.
- **LC 953 — Verify an Alien Dictionary**: the reverse task, where the order is given and you
  validate the word list.

---

## Q4. Was the delivery route the only possible one · LC 444 — Sequence Reconstruction

**The problem (as an interviewer would say it)**
A courier visited `n` stops, and you are handed the full visit order as `nums`. Several
partial logs survive, each one a list of stops in the order they were seen. Decide whether
`nums` is the only visit order consistent with every log.

**Input / Output**
- Input: `nums`, a permutation of 1 to n, and `sequences`, a list of integer lists
- Output: `true` when `nums` is the one and only valid order
- Constraints: 1 <= n <= 10000, total sequence length up to 100000, values are 1 to n

**Example**
```
Input:  nums = [1,2,3], sequences = [[1,2],[1,3]]
Output: false
Why:    both [1,2,3] and [1,3,2] satisfy the logs, so the order is not unique.
```

**How to recognise it (under 2 minutes)**
- "Is the order unique" -> the third dial on the same Kahn loop.
- Uniqueness means there was never a choice, so the ready queue must hold exactly one node.
- Each log gives edges only between **consecutive** entries, since the rest is implied.
- Values run 1 to n, so index arrays directly and skip the hash map.

**The idea in plain words**
Build the graph from consecutive pairs inside each log. A log of length three gives two edges,
not three, because the distant pair follows from the two near ones.

Now run Kahn's loop with one extra rule. **The queue must always hold exactly one node.** Two
ready nodes mean two different stops could come next. That is a genuine choice, so at least
two valid orders exist. So return `false` the moment the queue size exceeds one.

The single popped node must also equal `nums` at the current position. Otherwise a unique order
exists but it is not the one you were handed.

**Approach step by step**
1. Size `nextStops` and `inDegree` to `n + 1` and index by the value.
2. For each log, add an edge between every consecutive pair and reject out-of-range values.
3. Push every value from 1 to n whose in-degree is zero.
4. Loop: return `false` if the queue holds more than one node.
5. Pop, compare with `nums[position]`, and advance the position.
6. Lower the in-degrees of the dependents and push those reaching zero.
7. Return whether the position reached `n`.

**Complexity**
- Time: O(n + total sequence length) because each edge is walked once.
- Space: O(n + total sequence length) for the adjacency lists.

**Edge cases to say out loud**
- An empty queue at the start means every value is blocked, so a cycle exists -> `false`.
- Values outside 1 to n would index out of bounds, so guard them.
- Duplicate edges raise the in-degree and appear the same number of times, so they balance.
- A log of length 1 adds no edge but does confirm the value exists.
- `n == 1` with `sequences = [[1]]` -> `true`, since a lone node has no choice point.

**Java solution**
```java
class Solution {
    public boolean sequenceReconstruction(int[] nums, List<List<Integer>> sequences) {
        final int n = nums.length;
        List<List<Integer>> nextStops = new ArrayList<>();       // values are 1..n, so index directly
        for (int i = 0; i <= n; ++i) nextStops.add(new ArrayList<>());
        int[] inDegree = new int[n + 1];

        for (List<Integer> log : sequences) {
            for (int index = 1; index < log.size(); ++index) {
                int before = log.get(index - 1);
                int after = log.get(index);
                if (before < 1 || before > n) return false;   // out-of-range guard
                if (after < 1 || after > n) return false;
                nextStops.get(before).add(after);             // CONSECUTIVE pairs only
                ++inDegree[after];
            }
        }

        Queue<Integer> ready = new ArrayDeque<>();
        for (int value = 1; value <= n; ++value) {
            if (inDegree[value] == 0) ready.offer(value);
        }

        int position = 0;
        while (!ready.isEmpty()) {
            if (ready.size() > 1) return false;      // a choice means more than one order
            int value = ready.poll();
            if (position >= n) return false;
            if (value != nums[position]) return false;        // must match the given order
            ++position;
            for (int next : nextStops.get(value)) {
                if (--inDegree[next] == 0) ready.offer(next);
            }
        }
        return position == n;                        // all placed, so unique and acyclic
    }
}
```

**State-wise dry run**
Input: `nums = [1,2,3]`, `sequences = [[1,2],[1,3]]`

Edges are `1 -> 2` and `1 -> 3`.

| Step | Queue at loop top | Queue size | Popped | Matches nums? | inDegree (1,2,3) | What happened |
|---|---|---|---|---|---|---|
| 1 | 1 | 1 | 1 | yes, `nums[0] = 1` | (0,0,0) | Both dependents freed at once |
| 2 | 2, 3 | 2 | – | – | (0,0,0) | Two ready stops, so a real choice exists |

Answer: **false**. The queue held two nodes at step 2, so `[1,3,2]` is also valid.

Now the unique case, `sequences = [[1,2],[1,3],[2,3]]`:

| Step | Queue at loop top | Queue size | Popped | Matches nums? | inDegree (1,2,3) | What happened |
|---|---|---|---|---|---|---|
| 1 | 1 | 1 | 1 | yes, `nums[0] = 1` | (0,0,1) | Stop 3 still waits for stop 2 |
| 2 | 2 | 1 | 2 | yes, `nums[1] = 2` | (0,0,0) | Stop 3 becomes ready |
| 3 | 3 | 1 | 3 | yes, `nums[2] = 3` | (0,0,0) | Position reached 3 |

Answer: **true**. The queue never held more than one node, so the order was forced at
every step.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 269 — Alien Dictionary**: the sibling problem, where you build the edges from words.
- **LC 310 — Minimum Height Trees**: the same peeling loop on an undirected tree, described
  in the briefs below.

---

## Q5. Merging duplicate customer profiles · LC 721 — Accounts Merge

**The problem (as an interviewer would say it)**
Your support system holds account records. Each record has a display name followed by one or
more email addresses. Two records belong to the same person when they share at least one
email. Two records with the same name and no shared email are different people. Merge the
records and return each person once, with their emails sorted.

**Input / Output**
- Input: `accounts`, a list where entry 0 is the name and the rest are emails
- Output: a list of merged rows, each with the name first and the sorted emails after
- Constraints: 1 <= accounts <= 1000, up to 10 emails each, emails are valid strings

**Example**
```
Input:  [["John","john@a","john@b"],
         ["John","john@c"],
         ["John","john@a"],
         ["Mary","mary@m"]]
Output: [["John","john@a","john@b"],["John","john@c"],["Mary","mary@m"]]
Why:    records 0 and 2 share john@a, so they merge. The other John shares nothing.
```

**How to recognise it (under 2 minutes)**
- "Merge groups that share any element" -> connected components under an equivalence relation.
- Merges chain, so A with B and B with C puts all three together -> union-find.
- Comparing every pair of accounts is quadratic, so do not build that graph.
- The name is never evidence of identity. Only a shared email is.

**The idea in plain words**
Make the node an account index, not an email. Then the union-find works on plain integers and
needs no name-to-id table at all.

Walk every email of every account. If the email is new, record which account claimed it. If
the email was already claimed, unite this account with the claiming one. That single map does
two jobs: it maps an email to an integer, and it triggers the merge.

Then group the emails by the root of their claiming account. Store each group in a
`TreeSet<String>`, which sorts and deduplicates for free. The name can come from any member
of a group, since all merged members share the name.

**Approach step by step**
1. Create a `DisjointSet` sized to the number of accounts.
2. For each account and each of its emails, either claim the email or unite with the claimer.
3. For each claimed email, insert it into `mergedEmails[find(claimer)]`.
4. For each group, emit the name of the root account followed by the sorted emails.

**Complexity**
- Time: O(total emails * log(total emails)) dominated by the sorted sets.
- Space: O(total emails) for the owner map and the groups.

**Edge cases to say out loud**
- The same name with no shared email stays split. This is the trap the problem is built on.
- The same email listed twice in one account is absorbed by the map and the set.
- An account with a name and no emails produces nothing. Clarify what is expected.
- Row order is unspecified, but the emails inside a row must be sorted.
- Chained merges are handled, since union-find is transitive.

**Java solution**
```java
// Uses the DisjointSet class from Template 2 above.
class Solution {
    public List<List<String>> accountsMerge(List<List<String>> accounts) {
        final int accountCount = accounts.size();
        DisjointSet groups = new DisjointSet(accountCount);   // the node is an ACCOUNT index

        // email -> the first account index that claimed it, which is also the id map
        Map<String, Integer> claimedBy = new HashMap<>();
        for (int account = 0; account < accountCount; ++account) {
            for (int field = 1; field < accounts.get(account).size(); ++field) {
                final String email = accounts.get(account).get(field);   // field 0 is the name
                Integer found = claimedBy.get(email);
                if (found == null) claimedBy.put(email, account);
                else groups.unite(account, found);                       // shared email, same person
            }
        }

        // Group every email under the root of its claiming account. A TreeSet sorts and dedupes.
        Map<Integer, TreeSet<String>> mergedEmails = new HashMap<>();
        for (Map.Entry<String, Integer> entry : claimedBy.entrySet()) {
            mergedEmails.computeIfAbsent(groups.find(entry.getValue()), k -> new TreeSet<>())
                        .add(entry.getKey());
        }

        List<List<String>> answer = new ArrayList<>(mergedEmails.size());
        for (Map.Entry<Integer, TreeSet<String>> entry : mergedEmails.entrySet()) {
            List<String> row = new ArrayList<>(entry.getValue().size() + 1);
            row.add(accounts.get(entry.getKey()).get(0));      // any member has the same name
            row.addAll(entry.getValue());
            answer.add(row);
        }
        return answer;
    }
}
```

**State-wise dry run**
Input:
```
account 0:  John   john@a  john@b
account 1:  John   john@c
account 2:  John   john@a
account 3:  Mary   mary@m
```

| Step | Account | Email | claimedBy after | unite call | parent [0,1,2,3] | componentCount |
|---|---|---|---|---|---|---|
| 1 | 0 | john@a | john@a -> 0 | none | [0,1,2,3] | 4 |
| 2 | 0 | john@b | john@b -> 0 | none | [0,1,2,3] | 4 |
| 3 | 1 | john@c | john@c -> 1 | none | [0,1,2,3] | 4 |
| 4 | 2 | john@a | unchanged | unite(2, 0) | [2,1,2,3] | 3 |
| 5 | 3 | mary@m | mary@m -> 3 | none | [2,1,2,3] | 3 |

| Email | Claiming account | Root after find | Group it joins |
|---|---|---|---|
| john@a | 0 | 2 | group 2 |
| john@b | 0 | 2 | group 2 |
| john@c | 1 | 1 | group 1 |
| mary@m | 3 | 3 | group 3 |

Answer: **[["John","john@a","john@b"], ["John","john@c"], ["Mary","mary@m"]]**. Step 4 is the
only merge, and the two remaining Johns stay separate because they share no email.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 547 — Number of Provinces**: unite from an adjacency matrix, answer is the component
  count.
- **LC 1101 — The Earliest Moment When Everyone Become Friends**: unite in timestamp order and
  return the time the component count hits 1.
- **LC 947 — Most Stones Removed with Same Row or Column**: unite each stone's row with its
  column, using an offset so ids cannot collide.
- **LC 2492 — Minimum Score of a Path Between Two Cities**: unite everything, then take the
  smallest edge inside the component holding city 1.

---

## Q6. Cheapest cabling plan for a sensor network · LC 1584 — Min Cost to Connect All Points

**The problem (as an interviewer would say it)**
You are laying cable between sensors placed on a grid. The cost of a cable between two sensors
is the Manhattan distance between them. Every sensor must end up connected to every other one,
directly or through others. Report the smallest total cable cost.

**Input / Output**
- Input: `points`, a list of `[x, y]` coordinates
- Output: the smallest total cost that connects all points
- Constraints: 1 <= points <= 1000, coordinates from -1000000 to 1000000, points are distinct

**Example**
```
Input:  points = [[0,0],[2,2],[3,10],[5,2],[7,0]]
Output: 20
Why:    the cables of cost 3, 4, 4 and 9 connect all five sensors.
```

**How to recognise it (under 2 minutes)**
- "Connect everything at the smallest total cost" -> minimum spanning tree.
- Every pair can be cabled, so the graph is complete with about 500000 edges at n = 1000.
- Kruskal is sort plus union-find, and the failed unite is the cycle rejection.
- A spanning tree on n nodes has exactly n - 1 edges, which gives an early exit.

**The idea in plain words**
Build every possible cable as a triple of weight, first index, second index. Sort by weight.
Then walk the sorted list and accept a cable only when it joins two sensors that are not yet
connected. `unite` returns `false` exactly when they already are, so that boolean does the
rejecting for you. Stop after accepting n - 1 cables.

Store the triple as an `array<int,3>` with the weight first. The default comparison is
lexicographic, so sorting needs no custom comparator.

Prim is the better fit on a dense graph, since a plain O(n^2) scan beats sorting all the
edges. Kruskal is what to write here because the union-find class is already on the board.

**Approach step by step**
1. Return 0 when there are fewer than 2 points.
2. Build all `n * (n - 1) / 2` cables with the Manhattan weight first.
3. Sort the cables.
4. Walk them, uniting each pair. Skip a cable when `unite` returns false.
5. Add accepted weights to the total and stop at n - 1 accepted cables.

**Complexity**
- Time: O(n^2 log n) because of the sort over n^2 edges.
- Space: O(n^2) for the edge list.

**Edge cases to say out loud**
- A single point -> 0, since nothing needs connecting.
- Duplicate points would give weight-0 cables, which are absorbed correctly.
- Coordinates can be negative, so take the absolute difference.
- Use a wider accumulator than `int` for the total, as a safe habit.
- Pre-size the edge list, because half a million adds without it is measurable.

**Java solution**
```java
// Uses the DisjointSet class from Template 2 above.
class Solution {
    public int minCostConnectPoints(int[][] points) {
        final int pointCount = points.length;
        if (pointCount < 2) return 0;                 // nothing to connect

        IntBinaryOperator manhattanDistance = (first, second) ->
            Math.abs(points[first][0] - points[second][0])
          + Math.abs(points[first][1] - points[second][1]);

        List<int[]> cables = new ArrayList<>(pointCount * (pointCount - 1) / 2);   // {weight, first, second}
        for (int first = 0; first < pointCount; ++first) {
            for (int second = first + 1; second < pointCount; ++second) {
                cables.add(new int[]{manhattanDistance.applyAsInt(first, second), first, second});
            }
        }
        cables.sort((a, b) -> Integer.compare(a[0], b[0]));   // sort by cost (weight is field 0)

        DisjointSet groups = new DisjointSet(pointCount);
        long totalCost = 0;
        int accepted = 0;
        for (int[] cable : cables) {
            int weight = cable[0], first = cable[1], second = cable[2];
            if (!groups.unite(first, second)) continue;      // false means it would loop
            totalCost += weight;
            if (++accepted == pointCount - 1) break;         // a tree has n - 1 edges
        }
        return (int) totalCost;
    }
}
```

**State-wise dry run**
Input: `points = [[0,0],[2,2],[3,10],[5,2],[7,0]]`

Sorted cables: `3 (1-3)`, `4 (0-1)`, `4 (3-4)`, `7 (0-3)`, `7 (0-4)`, `7 (1-4)`, `9 (1-2)`,
`10 (2-3)`, `13 (0-2)`, `14 (2-4)`.

| Step | Cable | Already connected? | Action | totalCost | accepted | Groups |
|---|---|---|---|---|---|---|
| 1 | 3, joins 1 and 3 | no | accept | 3 | 1 | {1,3}, {0}, {2}, {4} |
| 2 | 4, joins 0 and 1 | no | accept | 7 | 2 | {0,1,3}, {2}, {4} |
| 3 | 4, joins 3 and 4 | no | accept | 11 | 3 | {0,1,3,4}, {2} |
| 4 | 7, joins 0 and 3 | yes | reject | 11 | 3 | unchanged |
| 5 | 7, joins 0 and 4 | yes | reject | 11 | 3 | unchanged |
| 6 | 7, joins 1 and 4 | yes | reject | 11 | 3 | unchanged |
| 7 | 9, joins 1 and 2 | no | accept | 20 | 4 | {0,1,2,3,4} |

Answer: **20**. `accepted` reached 4, which is n - 1, so the loop stopped there.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1489 — Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree**: rerun
  Kruskal once per edge, excluding it and then forcing it.
- **LC 1135 — Connecting Cities With Minimum Cost**: Kruskal unchanged, plus a check that
  every city ended up connected.
- **LC 3600 — Maximize Spanning Tree Stability**: maximise the smallest edge, so sort
  descending or binary search the threshold.

---

## Q7. Time for a broadcast to reach every server · LC 743 — Network Delay Time

**The problem (as an interviewer would say it)**
You have a network of servers and a list of one-way links. Each link takes a known time to
carry a message. A message starts at one server and travels along every link it can. Report
how long until every server has received it, or -1 if some server never does.

**Input / Output**
- Input: `times`, a list of `{from, to, weight}` links, `n` servers, source `k`
- Output: the time for the last server to receive the message, or -1
- Constraints: 1 <= n <= 100, up to 6000 links, weights 0 to 100, nodes are 1 to n

**Example**
```
Input:  times = [[2,1,1],[2,3,1],[3,4,1]], n = 4, k = 2
Output: 2
Why:    servers 1 and 3 hear at time 1, and server 4 hears at time 2 through server 3.
```

**How to recognise it (under 2 minutes)**
- Weighted links, non-negative weights, one source, all destinations -> Dijkstra.
- "Until every server has it" -> the answer is the largest finished distance.
- Nodes are numbered from 1, so size the arrays `n + 1`.
- The links are one-way, so do not add the reverse edge.

**The idea in plain words**
Keep the best known arrival time for every server, starting at infinity except the source.
Always expand the unfinished server with the smallest known time, using a min-heap. When you
pop a server, its time is final, because every other route to it would already be longer.

A heap has no decrease-key, so an improved server gets pushed a second time. The old entry is
still in the heap. Skip it on pop by comparing the popped time with the stored one. After the
loop, the answer is the largest stored time, and -1 if any is still infinity.

**Approach step by step**
1. Build an adjacency list of `(neighbour, weight)` sized `n + 1`.
2. Set all distances to infinity, then set the source distance to 0 and push it.
3. Pop the smallest entry. Skip it when it is stale.
4. Relax each outgoing link and push the neighbour when it improves.
5. Return the largest distance over 1 to n, or -1 if any is infinity.

**Complexity**
- Time: O(E log V) because every improvement pushes one heap entry.
- Space: O(V + E) for the graph and the heap.

**Edge cases to say out loud**
- Any unreachable server -> -1. Check all of 1 to n, including the source.
- `n == 1` -> 0, since the source already has the message.
- Several links between the same pair -> the relaxation keeps the cheaper one.
- Self-loops are harmless, because they never improve anything.
- Weights of 0 are allowed. Dijkstra needs non-negative, not strictly positive.

**Java solution**
```java
class Solution {
    public int networkDelayTime(int[][] times, int n, int k) {
        List<List<int[]>> links = new ArrayList<>();        // nodes are 1..n
        for (int i = 0; i <= n; ++i) links.add(new ArrayList<>());
        for (int[] link : times) {
            int from = link[0];
            int to = link[1];
            int weight = link[2];
            links.get(from).add(new int[]{to, weight});     // one-way
        }

        final int UNREACHABLE = Integer.MAX_VALUE;
        int[] arrival = new int[n + 1];
        Arrays.fill(arrival, UNREACHABLE);
        // min-heap of (arrivalTime, server)
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
        arrival[k] = 0;
        heap.offer(new int[]{0, k});

        while (!heap.isEmpty()) {
            int[] top = heap.poll();
            int time = top[0], server = top[1];
            if (time > arrival[server]) continue;           // stale entry, already improved

            for (int[] link : links.get(server)) {
                int neighbour = link[0], weight = link[1];
                if (time + weight < arrival[neighbour]) {
                    arrival[neighbour] = time + weight;
                    heap.offer(new int[]{arrival[neighbour], neighbour});
                }
            }
        }

        int slowest = 0;
        for (int server = 1; server <= n; ++server) {
            if (arrival[server] == UNREACHABLE) return -1;   // someone never hears it
            slowest = Math.max(slowest, arrival[server]);
        }
        return slowest;
    }
}
```

**State-wise dry run**
Input: `times = [[2,1,1],[2,3,1],[3,4,1]]`, `n = 4`, `k = 2`

| Step | Popped (time, server) | Servers relaxed | arrival [1,2,3,4] | Heap after this pop |
|---|---|---|---|---|
| 1 | – | – | [inf, 0, inf, inf] | (0,2) |
| 2 | 0, server 2 | 1 to 1, 3 to 1 | [1, 0, 1, inf] | (1,1), (1,3) |
| 3 | 1, server 1 | none, no outgoing links | [1, 0, 1, inf] | (1,3) |
| 4 | 1, server 3 | 4 to 2 | [1, 0, 1, 2] | (2,4) |
| 5 | 2, server 4 | none | [1, 0, 1, 2] | empty |

Answer: **2**. No arrival is infinity, and the largest one is server 4 at time 2.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1514 — Path with Maximum Probability**: a max-heap and multiplication instead of a
  min-heap and addition.
- **LC 2045 — Second Minimum Time to Reach Destination**: unit edges, so BFS levels, tracked
  twice per node.
- **LC 1631 — Path With Minimum Effort**: combine with `max` instead of `+`.
- **LC 1976 — Number of Ways to Arrive at Destination**: Dijkstra plus a counting DP over the
  shortest-path graph.

---

## Q8. Cheapest ticket within a layover limit · LC 787 — Cheapest Flights Within K Stops

**The problem (as an interviewer would say it)**
You have a list of one-way flights with prices. A traveller wants to go from one city to
another and will tolerate at most `k` intermediate stops. Report the cheapest total price
within that limit, or -1 when no such itinerary exists.

**Input / Output**
- Input: `n` cities, `flights` as `{from, to, price}`, `src`, `dst`, `k`
- Output: the cheapest price using at most `k` stops, or -1
- Constraints: 1 <= n <= 100, up to 10000 flights, prices 0 to 10000, 0 <= k < n

**Example**
```
Input:  n = 4, flights = [[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]],
        src = 0, dst = 3, k = 1
Output: 700
Why:    0 to 1 to 3 costs 700 and uses one stop. The 400 route needs two stops.
```

**How to recognise it (under 2 minutes)**
- A budget that counts **edges** rather than cost -> plain Dijkstra on the node alone is wrong.
- "At most k stops" means at most `k + 1` flights.
- Bellman-Ford rounds enumerate edge counts by construction, which matches the constraint.
- Small sizes, so `O(k * E)` is comfortable.

**Why plain Dijkstra fails**
Dijkstra finalises a city the first time it pops it and never revisits it. That is only sound
when a cheaper route is always a better route. Under a stop limit it is not. A pricier route
that uses fewer flights can be strictly better, because it leaves budget to keep going.

Here is the counterexample. Take `dst = 3` and `k = 1`, so at most two flights:
```
0 -> 1 costs 1        0 -> 2 costs 10
1 -> 2 costs 1        2 -> 3 costs 1
```
Dijkstra keyed on the city records `dist[2] = 2` through `0, 1, 2`, which already used two
flights. It discards the direct `0 -> 2` at price 10, which used only one. Extending the
stored route to city 3 needs a third flight and is over budget, so Dijkstra reports no route.
The real answer is `0, 2, 3` at price 11, using exactly two flights. The winning prefix was
thrown away.

The fix is a change of state, not a change of algorithm. The state is `(city, flightsUsed)`
rather than `city`. Bellman-Ford gets that for free, because round `i` means "cheapest using
at most `i` flights". So run exactly `k + 1` rounds and read the answer off.

**The idea in plain words**
Keep one price array. Each round, relax every flight once, reading from a snapshot of the
previous round. The snapshot is what limits you to one new flight per round. Without it, a
flight relaxed earlier in the round could be extended later in the same round. That would
spend two flights on one round of budget.

Copy the previous prices into the snapshot rather than starting from infinity. That makes each
round mean "at most this many flights". That is what you want, since using fewer flights is
always allowed.

**Approach step by step**
1. Set all prices to infinity, then set the source price to 0.
2. Repeat `k + 1` times: copy the prices into `nextPrices`.
3. For each flight, skip it when the origin price is still infinity.
4. Otherwise lower `nextPrices[to]` to `prices[from] + price` when that is cheaper.
5. Replace `prices` with `nextPrices` at the end of the round.
6. Return `prices[dst]`, or -1 when it is still infinity.

**Complexity**
- Time: O(k * E) because each round walks every flight once.
- Space: O(V) for the two price arrays.

**Edge cases to say out loud**
- `src == dst` -> 0, since zero flights are used.
- `k == 0` -> only direct flights count.
- No itinerary within the limit -> -1.
- Skip an origin whose price is infinity, otherwise the addition overflows. This is the crash.
- No negative prices here, so no negative-cycle check is needed.
- Several flights between the same pair are fine, since the minimum wins.

**Java solution**
```java
class Solution {
    public int findCheapestPrice(int n, int[][] flights, int src, int dst, int k) {
        final int UNREACHABLE = Integer.MAX_VALUE;
        int[] prices = new int[n];
        Arrays.fill(prices, UNREACHABLE);
        prices[src] = 0;

        // k stops means k + 1 flights, which means exactly k + 1 relaxation rounds.
        for (int round = 0; round <= k; ++round) {
            int[] nextPrices = prices.clone();       // snapshot: one new flight per round
            for (int[] flight : flights) {
                int from = flight[0];
                int to = flight[1];
                int price = flight[2];
                if (prices[from] == UNREACHABLE) continue;   // guard against overflow
                nextPrices[to] = Math.min(nextPrices[to], prices[from] + price);
            }
            prices = nextPrices;                     // now "cheapest using <= round+1 flights"
        }
        return prices[dst] == UNREACHABLE ? -1 : prices[dst];
    }
}
```

**State-wise dry run**
Input: `n = 4`, `flights = [[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]]`, `src = 0`,
`dst = 3`, `k = 1`

| Round | Flight relaxed | Origin price | prices [0,1,2,3] after the round | What happened |
|---|---|---|---|---|
| start | – | – | [0, inf, inf, inf] | Only the source is priced |
| 0 | 0 to 1 for 100 | 0 | – | Sets nextPrices[1] to 100 |
| 0 | 1 to 2, 1 to 3, 2 to 0, 2 to 3 | inf | – | All skipped, origins unpriced |
| 0 | round ends | – | [0, 100, inf, inf] | One flight is affordable so far |
| 1 | 0 to 1 for 100 | 0 | – | 100 does not beat 100 |
| 1 | 1 to 2 for 100 | 100 | – | Sets nextPrices[2] to 200 |
| 1 | 1 to 3 for 600 | 100 | – | Sets nextPrices[3] to 700 |
| 1 | 2 to 0, 2 to 3 | inf | – | Skipped, the snapshot still has city 2 unpriced |
| 1 | round ends | – | [0, 100, 200, 700] | Two flights used at most |

Answer: **700**. The loop ran `k + 1 = 2` rounds, so the cheaper 400 route through three
flights was correctly excluded.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1102 — Path With Maximum Minimum Value**: a constrained path where the objective, not
  the hop count, is the twist.
- **LC 1631 — Path With Minimum Effort**: the same family, where the relaxation rule changes
  instead of the state.
- Any "shortest path with at most K of something": put the budget in the state, or enumerate
  it in rounds.

---

## Q9. Most reliable route through a lossy network · LC 1514 — Path with Maximum Probability

**The problem (as an interviewer would say it)**
A network of nodes is joined by two-way links. Each link has a probability of delivering a
packet successfully. A route succeeds only when every link on it succeeds, so its reliability
is the product of its link probabilities. Report the highest reliability from one node to
another, or 0 when no route exists.

**Input / Output**
- Input: `n` nodes, `edges` as `{a, b}` pairs, `succProb` in parallel, `start_node`, `end_node`
- Output: the highest achievable product as a double, or 0.0
- Constraints: 2 <= n <= 10000, up to 20000 edges, probabilities in [0, 1]

**Example**
```
Input:  n = 3, edges = [[0,1],[1,2],[0,2]], succProb = [0.5,0.5,0.2],
        start_node = 0, end_node = 2
Output: 0.25
Why:    0 to 1 to 2 gives 0.5 * 0.5 = 0.25, which beats the direct link at 0.2.
```

**How to recognise it (under 2 minutes)**
- Route value is a **product**, and every factor is at most 1.
- Adding a link can only lower the product, which is the monotonicity Dijkstra needs.
- "Highest" -> a max-heap instead of a min-heap.
- The links are two-way, so push both directions.

**The idea in plain words**
This is Dijkstra with three small changes from LC 743. The heap is a max-heap. The combining
step multiplies instead of adding. The starting value for unreached nodes is 0.0, because 0 is
the worst possible reliability when you are maximising.

Popping a node still finalises it. Any other route to that node passes through a node already
popped with a lower or equal product. Multiplying by a factor of at most 1 cannot improve it. So return as soon as the end node is popped.

An alternative is to take the negative logarithm of each probability. That turns the product
into a sum of non-negative weights and gives literal textbook Dijkstra. It is equivalent but
adds floating-point error, so the direct product form is cleaner.

**Approach step by step**
1. Build a two-way adjacency list of `(neighbour, probability)`.
2. Set every best value to 0.0, then set the start to 1.0 and push it.
3. Pop the largest entry. Return it when the node is the end node.
4. Skip the pop when it is stale, meaning worse than the stored value.
5. For each neighbour, multiply and push when the product beats the stored value.
6. Return 0.0 when the heap empties.

**Complexity**
- Time: O(E log V) because each improvement pushes one heap entry.
- Space: O(V + E) for the graph and the heap.

**Edge cases to say out loud**
- No route -> 0.0, not -1.
- `start_node == end_node` -> 1.0, which the early return covers.
- Links with probability 0 are allowed and never beat the initial 0.0.
- Never compare probabilities for equality. Strict `>` is correct and stops requeueing.
- `succProb` runs parallel to `edges`, so index them together.

**Java solution**
```java
class Solution {
    public double maxProbability(int n, int[][] edges, double[] succProb,
                                 int start_node, int end_node) {
        List<List<double[]>> links = new ArrayList<>();
        for (int i = 0; i < n; ++i) links.add(new ArrayList<>());
        for (int index = 0; index < edges.length; ++index) {
            int first = edges[index][0];
            int second = edges[index][1];
            double probability = succProb[index];
            links.get(first).add(new double[]{second, probability});     // two-way, so both directions
            links.get(second).add(new double[]{first, probability});
        }

        double[] best = new double[n];                // 0 is the worst, since we maximise
        // Java's PriorityQueue is a MIN-heap, so reverse the comparator to get a MAX-heap
        PriorityQueue<double[]> heap = new PriorityQueue<>((a, b) -> Double.compare(b[0], a[0]));
        best[start_node] = 1.0;
        heap.offer(new double[]{1.0, start_node});

        while (!heap.isEmpty()) {
            double[] top = heap.poll();
            double reliability = top[0];
            int node = (int) top[1];
            if (node == end_node) return reliability;          // first pop is optimal
            if (reliability < best[node]) continue;            // stale entry

            for (double[] link : links.get(node)) {
                int neighbour = (int) link[0];
                double probability = link[1];
                double candidate = reliability * probability;   // MULTIPLY, keep the larger
                if (candidate > best[neighbour]) {
                    best[neighbour] = candidate;
                    heap.offer(new double[]{candidate, neighbour});
                }
            }
        }
        return 0.0;                                  // the end node was never reached
    }
}
```

**State-wise dry run**
Input: `n = 3`, `edges = [[0,1],[1,2],[0,2]]`, `succProb = [0.5,0.5,0.2]`, `start_node = 0`,
`end_node = 2`

| Step | Popped (reliability, node) | Neighbours improved | best [0,1,2] | Heap after this pop |
|---|---|---|---|---|
| 1 | – | – | [1.0, 0, 0] | (1.0, 0) |
| 2 | 1.0, node 0 | 1 to 0.5, 2 to 0.2 | [1.0, 0.5, 0.2] | (0.5,1), (0.2,2) |
| 3 | 0.5, node 1 | 2 to 0.25, since 0.25 > 0.2 | [1.0, 0.5, 0.25] | (0.25,2), (0.2,2) |
| 4 | 0.25, node 2 | – | [1.0, 0.5, 0.25] | (0.2,2) left unread |

Answer: **0.25**. Node 2 popped first at 0.25, so the stale `(0.2, 2)` entry was never used.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1631 — Path With Minimum Effort**: the same family, where the combining rule is `max`
  rather than a product.
- **LC 2699 — Modify Graph Edge Weights**: Dijkstra run repeatedly while weights are assigned.
- **LC 399 — Evaluate Division**: ratios along a route, solved with weighted union-find or DFS.

---

## Small changes to recognise, not to code (25-minute sweep)

### Off the union-find class

| LC | The change |
|---|---|
| **LC 547 — Number of Provinces** | The input is an adjacency matrix. Unite every pair marked connected, then read `componentCount`. Plain DFS over the matrix is equally fine. |
| **LC 1101 — The Earliest Moment When Everyone Become Friends** | Sort the logs by timestamp and unite in order. Return the timestamp at which `componentCount` becomes 1, checking after each unite. |
| **LC 947 — Most Stones Removed with Same Row or Column** | Unite each stone's row id with its column id, offsetting columns by 10000 so the ids cannot collide. The answer is the stone count minus the number of components holding a stone. |
| **LC 2492 — Minimum Score of a Path Between Two Cities** | Edges may be reused freely, so the answer is just the smallest edge weight in the component holding city 1. There is no shortest path at all. |

### Off the minimum spanning tree

| LC | The change |
|---|---|
| **LC 1489 — Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree** | Compute the baseline weight. Per edge, rerun Kruskal without it, and again forcing it first. Heavier or disconnected means critical, equal when forced means pseudo-critical. Keep the original indices when sorting. |
| **LC 3600 — Maximize Spanning Tree Stability** | The objective is to maximise the smallest edge in a spanning structure. Either binary search the threshold and test connectivity with union-find, or sort descending and run Kruskal until connected. |

### Off Dijkstra

| LC | The change |
|---|---|
| **LC 2045 — Second Minimum Time to Reach Destination** | Edges are unit length, so use BFS and not Dijkstra. Track the two best distinct arrival levels per node. Then simulate the traffic lights over the resulting step count. |

### Briefs (20-minute read, no coding)

- **LC 310 — Minimum Height Trees.** Topological peeling on an undirected tree. Seed the queue
  with every degree-1 leaf, strip a whole layer at a time, and lower the neighbours' degrees.
  Stop when at most 2 nodes remain. Those are the answer, since a tree has at most 2 centres.
  `n == 1` gives `[0]` and `n == 2` gives `[0,1]`.
- **LC 1376 — Time Needed to Inform All Employees.** Build children lists from the manager
  array, skipping the head whose manager is -1. Then DFS from the head accumulating inform
  times, and take the largest root-to-leaf total. A memoised bottom-up pass avoids deep
  recursion at 100000 employees.
- **LC 1466 — Reorder Routes to Make All Paths Lead to the City Zero.** Store each road twice
  in the adjacency list with an orientation flag. Traverse from city 0 over the undirected
  view. Every time you cross a road that points away from city 0, count one reversal.

---

## 60-second recap

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ DAY 12 — TOPO SORT, UNION-FIND, WEIGHTED GRAPHS                              │
├──────────────────────────────────────────────────────────────────────────────┤
│ DECIDE IN 30 SECONDS                                                         │
│   ordering, prerequisites, cycle in a DAG ..... Kahn's BFS  (207, 210, 269,   │
│                                                              444, 310)       │
│   merge groups sharing an element, edges                                     │
│     arriving one at a time, connectivity ..... union-find   (721, 547, 1101,  │
│                                                              947, 2492, 305) │
│   connect everything at least total cost ..... Kruskal MST  (1584, 1489)     │
│   weighted shortest path, non-negative ....... Dijkstra     (743, 1514, 1631) │
│   shortest path with an EDGE-COUNT budget .... Bellman-Ford (787)             │
│                                                                              │
│ KAHN'S — THREE DIALS ON ONE LOOP                                             │
│   cycle?         order.size() == nodeCount                                   │
│   an order?      the array itself                                           │
│   unique order?  the ready queue holds exactly 1 node at every pop           │
│                                                                              │
│ BUGS TO PRE-EMPT                                                             │
│   207 and 210: the pair is {course, prerequisite}, so the edge runs           │
│     from the prerequisite to the course                                      │
│   269: "abc" before "ab" returns "", and letters with zero                    │
│     constraints must still appear in the answer                              │
│   444: guard values outside 1..n or you index out of bounds                  │
│   721: the same name is not the same person, only a shared email merges       │
│   1584: a single point gives 0, and Kruskal stops at n-1 accepted edges       │
│   743 and 1514: keep the stale-entry guard, a heap has no decrease-key        │
│   787: skip an unpriced origin or the addition overflows, and snapshot        │
│     the prices each round or one round spends two flights                    │
│                                                                              │
│ WHY DIJKSTRA FAILS UNDER A STOP LIMIT: a pricier route with fewer flights     │
│   can be strictly better, because it leaves budget. The state must be         │
│   (city, flightsUsed).                                                       │
│ WHY DIJKSTRA STILL WORKS ON PRODUCTS (1514): every factor is at most 1, so    │
│   extending a route never improves it.                                       │
│                                                                              │
│ ► WEEKLY CHECKPOINT: clear the AGAIN pile from D6 to D11. Can you write both  │
│   graph templates from memory with no bugs? Tick D12 in PROGRESS.md.          │
└──────────────────────────────────────────────────────────────────────────────┘
```
