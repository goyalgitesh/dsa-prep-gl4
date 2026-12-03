# GRAPHS 09 — Euler Paths, Bridges & Articulation Points, SCC

Assigned problems: **LC 332, 753, 2097, 1192, 1461**.

Three families live here. They look unrelated but share one engine: a DFS that records
information on the way **back up**. Euler uses post-order to glue sub-cycles. Tarjan uses
post-order to pull `low` values up from children. Kosaraju uses post-order finish times to
order the second pass. Learn the post-order habit once and all three fall out.

---

## 1. Mini decision map

Read the statement. Find the first line that matches.

```
What does the question want?
│
├─ "use every EDGE / ticket / domino / pair exactly once" ......... EULER PATH  (Hierholzer)  O(E)
│   ├─ start and end may differ ....................... Euler PATH   (0 or 2 odd-degree)
│   ├─ must return to the start ...................... Euler CIRCUIT (all degrees balanced)
│   └─ "lexicographically smallest such route" ....... Hierholzer + sorted/min-heap adjacency
│
├─ "visit every NODE exactly once" ................................ HAMILTONIAN → NP-hard → file 10
│
├─ "which single edge, if it fails, splits the network?" .......... BRIDGES (Tarjan)  O(V+E)
├─ "which single server, if it dies, splits the network?" ......... ARTICULATION POINTS  O(V+E)
├─ "groups that survive any single edge failure" .................. 2-EDGE-CONNECTED COMPONENTS
│
├─ "which nodes can all reach each other?" ........................ SCC (Kosaraju / Tarjan)  O(V+E)
│   └─ then "order the groups" ...................... condensation DAG + topo sort → file 03
│
└─ "shortest string that contains every code of length k" ......... de BRUIJN = Euler CIRCUIT
     nodes = (k-1)-length strings, edges = k-length codes
```

The four phrases that decide everything:

| Phrase in the question | Family | Why |
|---|---|---|
| "every edge / every ticket / every pair once" | Euler | edges are the objects being consumed |
| "every node once" | Hamiltonian | nodes are the objects — no polynomial algorithm |
| "single point of failure", "critical", "removing it disconnects" | bridge / articulation | asks whether a back edge exists that bypasses the tree edge |
| "mutually reachable", "cycle group", "can get back to" | SCC | two-way reachability is an equivalence relation |
| "string containing all substrings of length k" | de Bruijn + Euler circuit | each code is an edge, minimal superstring = walk every edge once |

---

## 2. Core algorithms and their invariants

### 2.1 Does an Euler trail even exist?

An **Euler circuit** walks every edge exactly once and returns to the start.
An **Euler path** walks every edge exactly once and may end elsewhere.

**Undirected graph**

| Want | Degree condition | Connectivity condition |
|---|---|---|
| Euler circuit | every vertex has **even** degree | all vertices with degree > 0 are in one component |
| Euler path | exactly **0 or 2** vertices of odd degree | same |

If there are 2 odd-degree vertices, the path is forced to start at one and end at the other.
There is no third option, because every time the walk passes through a vertex it consumes two
of its edges. Only the endpoints can be left with an unpaired edge.

**Directed graph**

Let `balance[node] = outDegree[node] - inDegree[node]`.

| Want | Balance condition | Connectivity condition |
|---|---|---|
| Euler circuit | `balance[node] == 0` for every node | all nodes with any edge lie in one SCC |
| Euler path | exactly one node with `balance == +1` (the start), exactly one with `balance == -1` (the end), all others `0` | one component when edge directions are ignored |

*Key insight:* the balance test also **finds the start for you**. In LC 2097 you do not guess
the first pair — you compute `out - in` for every value and start at the `+1`. If no node has
`+1`, every node is balanced, the trail is a circuit, and any node with an outgoing edge works.

**Isolated vertices never matter.** A vertex with degree 0 is not part of any trail, so exclude
it from the connectivity check. Forgetting this is the most common wrong "no Euler path" answer.

### 2.2 Hierholzer, and the post-order push

Naive idea: from the current node, walk to any unused edge and keep going. This fails. You can
walk into a dead end while unused edges are still sitting behind you. LC 332 with
`[[JFK,KUL],[JFK,NRT],[NRT,JFK]]` does exactly that if you greedily take `KUL` first.

Hierholzer fixes it without any backtracking:

```
push start onto stack
while stack not empty:
    node = stack.top()
    if node still has an unused edge:
        consume that edge, push the other endpoint
    else:
        append node to route        <-- POST-ORDER: only after its edges are all spent
        pop stack
reverse route
```

*Key insight — why appending on the way out is correct.* A node is appended only when it has
**no unused edge left**. That means nothing can come after it in the final trail, so it belongs
at the current end of the answer. Building the answer backwards is exactly what lets a dead end
be recorded first and still land in the right place. When the walk later returns to an earlier
node and takes a second branch, that whole sub-cycle is appended **before** the earlier node,
so it gets spliced in at the correct position automatically. That splicing is the step you would
have to code by hand in the textbook "find a cycle, then find another cycle through an unused
edge, then merge" description. The stack does it for free.

Cost: `O(E)` for a circuit, `O(E log E)` if you also need the lexicographically smallest trail
(a `PriorityQueue` or a `TreeMap` multiset per node). Each edge is pushed once and popped once.

Two shapes of the same loop:

- Push the **node** in post-order (LC 332, LC 2097). The route is the node sequence.
- Push the **edge label** in post-order (LC 753 de Bruijn). The route is the character sequence.

### 2.3 Tarjan bridges — `discovery[]` and `low[]`

Run one DFS. It splits every edge into a **tree edge** (first time you reach the neighbour) or a
**back edge** (the neighbour is already discovered).

```
discovery[node] = the timestamp when DFS first reached node
low[node]       = the smallest discovery time reachable from node's DFS subtree
                  using tree edges downward plus AT MOST ONE back edge
```

*Invariant to say out loud:* `low[node]` answers "what is the earliest-discovered vertex that
this subtree can climb back to without using its own incoming tree edge?"

Update rules:

```
low[node] = min(low[node], low[child])        for every tree edge  node -> child
low[node] = min(low[node], discovery[other])  for every back edge  node -> other
```

Use `low[child]` for tree edges (the child's whole subtree may have a back edge) but
`discovery[other]` for back edges (a back edge is one hop, you do not inherit the other node's
subtree).

**Bridge test**

```
edge (node, child) is a BRIDGE   <=>   low[child] > discovery[node]
```

Read it in words: the child's subtree cannot reach `node` or anything discovered before `node`
by any other route. So this tree edge is the only link. Strict `>` matters. If
`low[child] == discovery[node]`, the child can climb back to `node` itself through a back edge,
so there is a cycle and the edge is not critical.

**The parallel-edge trap.** Do not skip the parent by comparing node ids. With two edges between
`0` and `1`, `neighbour == parent` skips both, so the second edge is never seen as a back edge
and the pair is wrongly reported as a bridge. Store an **edge id** with every adjacency entry
and skip only the exact edge you arrived on.

### 2.4 Articulation points — the same DFS, two differences

```
node (non-root) is an ARTICULATION POINT  <=>  some child has low[child] >= discovery[node]
root of the DFS tree is an ARTICULATION POINT  <=>  it has 2 or more DFS children
```

Two differences from bridges, both worth stating in the interview:

1. `>=` instead of `>`. For a bridge you needed the child to be unable to reach even `node`. For
   a cut vertex it is enough that the child cannot reach **past** `node`. Climbing back to `node`
   is useless once `node` is deleted.
2. The root is special. It has no parent, so the rule above never fires for it. A root splits the
   graph only if the DFS had to restart from it more than once, i.e. it has two or more children
   in the DFS tree.

Parallel edges are harmless for articulation points, so the simpler `neighbour == parent` skip is
acceptable here. Two parallel edges still leave `low[child] >= discovery[node]` true, and deleting
`node` still disconnects `child`.

### 2.5 SCC — Kosaraju first, Tarjan as a footnote

A strongly connected component is a maximal set of nodes where every node reaches every other.
Mutual reachability is an equivalence relation, so the components partition the graph.

**Kosaraju, two passes:**

1. DFS the original graph, pushing each node onto a list when it **finishes** (post-order).
2. Reverse every edge. Pop nodes from that list in reverse finish order. Each DFS on the reversed
   graph that starts from an unvisited node collects exactly one SCC.

*Why it works, in one sentence:* the node that finishes last lies in a **source** component of the
condensation DAG, and reversing the edges turns that source into a sink, so a DFS from it cannot
leak into any other component.

Prefer Kosaraju when explaining. Two plain DFS passes, nothing to get wrong under pressure.
Tarjan's SCC does it in one pass with a stack plus `low`-link, which is the same machinery as
§2.3 — mention that you know it and that it saves the reversed-graph build, then use Kosaraju.

**The payoff is the condensation DAG.** Collapse each SCC to one node. The result is always
acyclic, so topological sort and DAG DP become available. That is the bridge to file 03.

```java
// Kosaraju. Returns componentId[node] with ids in 0..componentCount-1.
// Both passes are iterative so a 10^5-node chain cannot overflow the call stack.
class StronglyConnectedComponents {
    public int[] kosaraju(int n, int[][] directedEdges) {
        List<List<Integer>> forwardGraph = new ArrayList<>(), reversedGraph = new ArrayList<>();
        for (int i = 0; i < n; ++i) { forwardGraph.add(new ArrayList<>()); reversedGraph.add(new ArrayList<>()); }
        for (int[] edge : directedEdges) {
            forwardGraph.get(edge[0]).add(edge[1]);
            reversedGraph.get(edge[1]).add(edge[0]);
        }

        // Pass 1: order nodes by FINISH time on the original graph.
        boolean[] visited = new boolean[n];
        List<Integer> finishOrder = new ArrayList<>(n);
        for (int node = 0; node < n; ++node) {
            if (!visited[node]) recordFinishTimes(node, forwardGraph, visited, finishOrder);
        }

        // Pass 2: DFS the REVERSED graph, taking nodes in reverse finish order.
        // The first node taken sits in a sink of the reversed condensation,
        // so its DFS cannot escape its own component.
        int[] componentId = new int[n];
        Arrays.fill(componentId, -1);
        int nextComponent = 0;
        for (int index = n - 1; index >= 0; --index) {
            int node = finishOrder.get(index);
            if (componentId[node] == -1) {
                floodComponent(node, reversedGraph, componentId, nextComponent);
                ++nextComponent;
            }
        }
        return componentId;
    }

    private void recordFinishTimes(int start, List<List<Integer>> graph,
                                   boolean[] visited, List<Integer> finishOrder) {
        ArrayDeque<int[]> stack = new ArrayDeque<>();      // {node, index of next neighbour to try}
        visited[start] = true;
        stack.push(new int[]{start, 0});
        while (!stack.isEmpty()) {
            int[] top = stack.peek();
            int node = top[0];
            if (top[1] < graph.get(node).size()) {
                int neighbour = graph.get(node).get(top[1]);
                ++top[1];
                if (!visited[neighbour]) {
                    visited[neighbour] = true;
                    stack.push(new int[]{neighbour, 0});
                }
            } else {
                finishOrder.add(node);  // post-order push == finish time
                stack.pop();
            }
        }
    }

    private void floodComponent(int start, List<List<Integer>> graph,
                                int[] componentId, int id) {
        ArrayDeque<Integer> stack = new ArrayDeque<>();
        stack.push(start);
        componentId[start] = id;
        while (!stack.isEmpty()) {
            int node = stack.pop();
            for (int neighbour : graph.get(node)) {
                if (componentId[neighbour] == -1) {
                    componentId[neighbour] = id;
                    stack.push(neighbour);
                }
            }
        }
    }
}
```

---

## 3. The assigned variants

### 3.1 LC 2097 — Valid Arrangement of Pairs (directed Euler path, unknown start)

Cue: "reorder the pairs so that the second number of each equals the first number of the next."
That is a chain that uses every pair once. Each pair is an **edge** `first -> second`, each
distinct value is a **node**. Values go up to `10^9`, so index by the value itself in a hash map
instead of allocating an array.

The only real work beyond plain Hierholzer is finding the start.

```java
class Solution {
    public int[][] validArrangement(int[][] pairs) {
        Map<Integer, List<Integer>> outgoing = new HashMap<>();   // value -> values it points at
        Map<Integer, Integer> degreeBalance = new HashMap<>();    // outDegree minus inDegree

        for (int[] pair : pairs) {
            outgoing.computeIfAbsent(pair[0], k -> new ArrayList<>()).add(pair[1]);
            degreeBalance.merge(pair[0], 1, Integer::sum);
            degreeBalance.merge(pair[1], -1, Integer::sum);
        }

        // An Euler PATH must begin at the node with one more outgoing edge than
        // incoming. If no such node exists the trail is a circuit, and any node
        // that still has an outgoing edge is a legal start.
        int startNode = pairs[0][0];
        for (Map.Entry<Integer, Integer> entry : degreeBalance.entrySet()) {
            if (entry.getValue() == 1) {
                startNode = entry.getKey();
                break;
            }
        }

        List<Integer> route = new ArrayList<>();    // node sequence, built REVERSED
        ArrayDeque<Integer> stack = new ArrayDeque<>();
        stack.push(startNode);
        while (!stack.isEmpty()) {
            int node = stack.peek();
            List<Integer> neighbours = outgoing.getOrDefault(node, new ArrayList<>());
            if (neighbours.isEmpty()) {
                route.add(node);                    // post-order: edges here are spent
                stack.pop();
            } else {
                int next = neighbours.remove(neighbours.size() - 1);   // consume this pair exactly once
                stack.push(next);
            }
        }
        Collections.reverse(route);

        int[][] answer = new int[route.size() - 1][];
        for (int index = 0; index + 1 < route.size(); ++index) {
            answer[index] = new int[]{route.get(index), route.get(index + 1)};
        }
        return answer;
    }
}
```

- Time: `O(E)` because every pair is pushed once and popped once.
- Space: `O(E)` for the adjacency lists, the stack and the route.

Traps to name:
- No sorting is needed. The problem accepts **any** valid arrangement, unlike LC 332.
- `remove(list.size() - 1)` on an `ArrayList` is the cheap way to consume an edge. Do not remove from the front.
- The answer has `route.size() - 1` pairs, not `route.size()`. Off-by-one is the usual bug.
- A single pair `[[a,b]]` gives `route = [a,b]` and one output pair. Do not special-case it.

### 3.2 LC 753 — Cracking the Safe (de Bruijn sequence as an Euler circuit)

Cue: "find the shortest string that contains every password of length `n` over `k` digits."

The modelling step is the whole problem:

- A **node** is an `(n-1)`-digit string — the tail of what you have typed so far.
- An **edge** is an `n`-digit code. From node `s`, appending digit `d` uses code `s + d` and
  lands on node `(s + d)` with its first character dropped.
- Every node has exactly `k` outgoing and `k` incoming edges, so **balance is 0 everywhere** and
  an Euler **circuit** exists.

Walking every edge exactly once types every code exactly once while reusing `n-1` characters of
overlap at each step. Length is `k^n + (n - 1)`, which is optimal: you need `k^n` distinct
windows, and each new character after the first `n-1` creates exactly one window.

```java
class Solution {
    private String startNode;
    private StringBuilder reversedDigits = new StringBuilder();
    private Set<String> usedCodes = new HashSet<>();
    private int digitCount = 0;

    public String crackSafe(int n, int k) {
        startNode = "0".repeat(n - 1);   // any node works; all-zeros is convenient
        digitCount = k;
        usedCodes.clear();
        reversedDigits.setLength(0);

        walk(startNode);

        // Post-order digits came out back to front. Flip them, then prepend the
        // starting node because those n-1 characters were never emitted as edges.
        reversedDigits.reverse();
        return startNode + reversedDigits;
    }

    private void walk(String node) {
        for (int digit = 0; digit < digitCount; ++digit) {
            String code = node + (char) ('0' + digit);
            if (usedCodes.contains(code)) continue;    // this password is already typed
            usedCodes.add(code);
            walk(code.substring(1));                   // drop the oldest character
            reversedDigits.append((char) ('0' + digit));   // POST-ORDER push
        }
    }
}
```

- Time: `O(n * k^n)` because each of the `k^n` edges builds and hashes one `n`-character string.
- Space: `O(n * k^n)` for the used-code set, plus recursion depth up to `k^n`.

Why the post-order push is not optional: if you appended the digit **before** recursing you would
be writing down a greedy walk, which can strand unused codes at a dead end. Appending after the
recursion returns means the digit is written only once everything reachable through it is done, so
the sub-circuits splice together in a valid order.

`n = 1` needs no special case. The node is the empty string, the `k` edges are the single digits,
and the loop emits all of them.

Constraints are small (`k^n <= 4096`), so recursion is safe here. The iterative form, which is
what you would reach for if the bound were larger:

```java
static String crackSafeIterative(int n, int k) {
    String startNode = "0".repeat(n - 1);
    Set<String> usedCodes = new HashSet<>();
    StringBuilder reversedDigits = new StringBuilder();

    // Each frame is (node, next digit to try).
    class Frame {
        String node; int nextDigit;
        Frame(String node, int nextDigit) { this.node = node; this.nextDigit = nextDigit; }
    }
    ArrayList<Frame> stack = new ArrayList<>();
    stack.add(new Frame(startNode, 0));

    while (!stack.isEmpty()) {
        Frame top = stack.get(stack.size() - 1);
        if (top.nextDigit == k) {
            // Every edge out of this node is spent. Pop it, and record the digit
            // of the edge that led INTO it. That is the post-order push.
            stack.remove(stack.size() - 1);
            if (!stack.isEmpty()) {
                reversedDigits.append((char) ('0' + stack.get(stack.size() - 1).nextDigit - 1));
            }
            continue;
        }
        int digit = top.nextDigit;
        ++top.nextDigit;
        String code = top.node + (char) ('0' + digit);
        if (usedCodes.contains(code)) continue;
        usedCodes.add(code);
        stack.add(new Frame(code.substring(1), 0));
    }

    reversedDigits.reverse();
    return startNode + reversedDigits;
}
```

### 3.3 LC 1461 — Check If a String Contains All Binary Codes of Size k

Cue: "does this string contain every binary code of length `k` as a substring?" You are not
building a de Bruijn sequence, you are **checking** one.

```java
class Solution {
    public boolean hasAllCodes(String s, int k) {
        final int totalCodes = 1 << k;              // 2^k distinct codes of length k

        // A string of length L holds L - k + 1 windows. If that is below 2^k the
        // answer is no, and the de Bruijn sequence proves the bound is tight:
        // a length 2^k + k - 1 string CAN hold all of them.
        if (s.length() < totalCodes + k - 1) return false;

        Set<Integer> seenCodes = new HashSet<>(totalCodes * 2);

        final int keepLowKBits = totalCodes - 1;    // mask of k ones
        int window = 0;
        for (int index = 0; index < s.length(); ++index) {
            // Shift the new bit in and let the (k+1)-th bit fall off the mask.
            window = ((window << 1) | (s.charAt(index) - '0')) & keepLowKBits;
            if (index >= k - 1) seenCodes.add(window);
            if (seenCodes.size() == totalCodes) return true;
        }
        return seenCodes.size() == totalCodes;
    }
}
```

- Time: `O(n)` because the window is updated in constant time per character.
- Space: `O(2^k)` for the set of seen codes.

The de Bruijn connection is the follow-up answer, and it is worth saying unprompted:

- Sliding `k`-windows over `s` walks a path in the de Bruijn graph of order `k`.
- Every window is an edge; "contains all codes" means "this walk covers every edge".
- The shortest walk covering every edge is an Euler circuit, of length `2^k`, which linearised
  needs `2^k + k - 1` characters. So the length test above is not a heuristic, it is exactly the
  optimum, and a de Bruijn sequence attains it.
- Immediate consequence: for `k = 20` you need at least `1048595` characters, and the constraint
  caps `s` at `5 * 10^5`. Most large-`k` inputs are rejected by the length check alone.

Traps:
- Do not build substrings with `substring` in the loop. That is `O(n*k)` and allocates.
- `1 << k` with `k = 20` is fine in `int`; `1 << 31` would not be. Say the bound.
- Early-exit once the set is full or the loop keeps hashing for nothing.

### 3.4 LC 332 and LC 1192

These two are the worked examples in §5.

- **LC 332 — Reconstruct Itinerary**: directed Euler path with a fixed start (`JFK`) and a
  **lexicographically smallest** requirement. Delta from plain Hierholzer: keep each airport's
  destinations in a `PriorityQueue` or a `TreeMap` multiset so you always consume the smallest unused ticket.
- **LC 1192 — Critical Connections in a Network**: vanilla Tarjan bridges, no twist. The whole
  problem is `low[child] > discovery[node]`.

---

## 4. Follow-up ladder

Interviewers climb this. Know the next rung before they ask.

| Rung | Question | Answer |
|---|---|---|
| 1 | Does an Euler path exist at all? | degree/balance test + connectivity on edge-bearing vertices, `O(V+E)` |
| 2 | Construct one. | Hierholzer with the post-order push, `O(E)` |
| 3 | The lexicographically smallest one. | same walk, `PriorityQueue` or `TreeMap`-multiset adjacency, `O(E log E)` (LC 332) |
| 4 | The start is not given. | node with `out - in == +1`; if none, any node with an outgoing edge (LC 2097) |
| 5 | Shortest string containing all length-`k` codes. | de Bruijn graph, Euler circuit, length `k^n + n - 1` (LC 753) |
| 6 | Verify such a string instead of building it. | rolling `k`-bit window into a hash set (LC 1461) |
| 7 | How many Euler circuits are there? | **BEST theorem** (de Bruijn–Ehrenfest–Smith–Tutte): arborescence count times `prod (outDeg - 1)!`. Name it, do not derive it. |
| 8 | Same thing but visit every NODE once. | Hamiltonian path — NP-hard in general. For `n <= ~20` do DP over `(node, visitedMask)`, `O(n^2 * 2^n)` → file 10 |
| 9 | Which edges are critical? | Tarjan bridges, `low[child] > discovery[node]` (LC 1192) |
| 10 | Which nodes are critical? | articulation points, `low[child] >= discovery[node]`, root needs 2+ DFS children |
| 11 | Group nodes that survive any single edge failure. | 2-edge-connected components: delete all bridges, each remaining component is a 2ECC |
| 12 | Same for a directed graph — who can reach whom both ways? | SCC via Kosaraju (2 passes) or Tarjan (1 pass) |
| 13 | Now order those groups. | build the condensation DAG, topologically sort it → file 03 |
| 14 | Minimum edges to add so the whole directed graph is one SCC. | condense, then `max(sources, sinks)`; answer is `0` if already one SCC |

Rung 10, since it is the one people fumble:

```java
// Articulation points of an undirected graph, 0-indexed.
class ArticulationPoints {
    private List<List<Integer>> adjacency;
    private int[] discovery, low;
    private boolean[] isArticulation;
    private int timer = 0;
    private int rootChildren = 0;

    public List<Integer> find(int n, int[][] edges) {
        adjacency = new ArrayList<>();
        for (int i = 0; i < n; ++i) adjacency.add(new ArrayList<>());
        for (int[] edge : edges) {
            adjacency.get(edge[0]).add(edge[1]);
            adjacency.get(edge[1]).add(edge[0]);
        }
        discovery = new int[n];
        low = new int[n];
        Arrays.fill(discovery, -1);
        Arrays.fill(low, -1);
        isArticulation = new boolean[n];
        timer = 0;

        for (int node = 0; node < n; ++node) {
            if (discovery[node] == -1) {
                rootChildren = 0;
                dfs(node, -1);
                // A root has no parent, so the low-link rule never fires for it.
                // It only splits the graph if the DFS branched from it twice.
                if (rootChildren > 1) isArticulation[node] = true;
            }
        }

        List<Integer> answer = new ArrayList<>();
        for (int node = 0; node < n; ++node) {
            if (isArticulation[node]) answer.add(node);
        }
        return answer;
    }

    private void dfs(int node, int parent) {
        discovery[node] = low[node] = timer++;
        for (int neighbour : adjacency.get(node)) {
            if (neighbour == parent) continue;       // safe here: parallel edges
                                                    // do not change cut vertices
            if (discovery[neighbour] == -1) {
                if (parent == -1) ++rootChildren;
                dfs(neighbour, node);
                low[node] = Math.min(low[node], low[neighbour]);
                // >= not > : reaching node itself is useless once node is removed.
                if (low[neighbour] >= discovery[node] && parent != -1) {
                    isArticulation[node] = true;
                }
            } else {
                low[node] = Math.min(low[node], discovery[neighbour]);
            }
        }
    }
}
```

---

## 5. Worked examples

## Q1. Rebuild a courier's route from a pile of tickets · LC 332 — Reconstruct Itinerary

**The problem (as an interviewer would say it)**
A courier handed you a shoebox of one-way flight tickets. Each ticket says which airport it
departs from and which it arrives at. You know the courier started at `JFK` and used every single
ticket exactly once. Reconstruct the route they flew. If more than one route is possible, return
the one that comes first alphabetically when the airport codes are read as one long list.

**Input / Output**
- Input: `tickets`, a list of `[from, to]` pairs of three-letter airport codes
- Output: the list of airports visited, in order, of length `tickets.size() + 1`
- Constraints: `1 <= tickets.size() <= 300`, codes are exactly 3 uppercase letters, a valid
  itinerary from `JFK` always exists

**Example**
```
Input:  tickets = [["JFK","KUL"],["JFK","NRT"],["NRT","JFK"]]
Output: ["JFK","NRT","JFK","KUL"]
Why:    KUL is a dead end, so it has to be flown last. Taking it first strands two tickets.
```

**How to recognise it (under 2 minutes)**
- "uses every ticket exactly once" -> edges are consumed, so Euler, not Hamiltonian.
- Tickets are directional -> directed Euler path.
- "starts at JFK" -> the start is given, no balance search needed.
- "smallest alphabetical order" -> sort the choices, do not sort the answer.
- Repeated identical tickets are allowed -> a multiset, not a set.

**The idea in plain words**
Treat every airport as a node and every ticket as an edge. Keep each airport's destinations in a
min-heap so the smallest unused destination is always on top. Walk forward taking the smallest
available ticket each time, pushing airports onto a stack. When you reach an airport with no
tickets left, that airport must be the last thing in whatever remains of the route, so write it
down and step back.

*Key insight:* writing airports down only when they run out of tickets builds the answer
backwards, and that is exactly what rescues you from a dead end. `KUL` is written first and ends
up last after the reverse. A plain greedy DFS writes `KUL` second and is then stuck with two
unused tickets and no way to recover.

**Approach step by step**
1. For every ticket, push its destination into a min-heap keyed by the departure airport.
2. Put `JFK` on a stack. Start an empty route list.
3. Look at the airport on top of the stack. If its heap still has a destination, pop the smallest
   one, remove that ticket, and push the destination onto the stack.
4. If its heap is empty, append the airport to the route and pop the stack.
5. Repeat until the stack is empty, then reverse the route.

**Complexity**
- Time: `O(E log E)` because each of the `E` tickets is pushed into and popped from a heap once.
- Space: `O(E)` for the heaps, the stack and the route.

**Edge cases to say out loud**
- One ticket only -> the answer is two airports.
- Two identical tickets `[A,B]` twice -> the multiset must keep both, a `Set` would drop one.
- An airport that only appears as a destination -> its heap is missing from the map, so use
  `find` and treat a missing entry as empty rather than `operator[]`, which would insert.
- The route ends at `JFK` itself when every airport is balanced. That is legal.
- Choosing alphabetically at each step is safe **because** Hierholzer never needs to backtrack.
  There is no case where the smallest first choice makes the rest impossible.

**Java solution**
```java
class Solution {
    public List<String> findItinerary(List<List<String>> tickets) {
        // Destinations per airport, smallest on top. A heap (not a set) so that
        // duplicate tickets between the same two airports are both kept.
        Map<String, PriorityQueue<String>> outgoing = new HashMap<>();
        for (List<String> ticket : tickets) {
            outgoing.computeIfAbsent(ticket.get(0), k -> new PriorityQueue<>()).add(ticket.get(1));
        }

        List<String> route = new ArrayList<>();      // airports in REVERSE final order
        ArrayDeque<String> stack = new ArrayDeque<>();   // airports with tickets still unused
        stack.push("JFK");

        while (!stack.isEmpty()) {
            final String node = stack.peek();        // Strings are immutable, so no reallocation worry
            PriorityQueue<String> entry = outgoing.get(node);

            if (entry == null || entry.isEmpty()) {
                // No unused ticket leaves here, so nothing can follow it.
                // Record it now; the reverse at the end puts it in place.
                route.add(node);
                stack.pop();
            } else {
                String next = entry.poll();          // consume the ticket exactly once
                stack.push(next);
            }
        }

        Collections.reverse(route);
        return route;
    }
}
```

**Why the naive greedy fails (worth 30 seconds out loud)**
```
Greedy DFS, always take the smallest, never look back:
  JFK -> KUL   (KUL < NRT)
  KUL has no outgoing tickets. Stop.
  Route so far: JFK, KUL. Tickets used: 1 of 3.  WRONG.
```
Backtracking would fix it but costs exponential time in the worst case. Hierholzer gets the same
answer in one pass because it never has to undo a choice — it only defers writing it down.

**State-wise dry run**
Input: `tickets = [["JFK","KUL"],["JFK","NRT"],["NRT","JFK"]]`

Heaps at the start: `JFK -> {KUL, NRT}`, `NRT -> {JFK}`.

| Step | stack (bottom→top) | top's heap | route (reversed) | Action |
|---|---|---|---|---|
| 1 | JFK | {KUL, NRT} | — | Heap non-empty, take smallest `KUL`, push it |
| 2 | JFK, KUL | {} | — | `KUL` has no tickets, append it and pop |
| 3 | JFK | {NRT} | KUL | Heap non-empty, take `NRT`, push it |
| 4 | JFK, NRT | {JFK} | KUL | Heap non-empty, take `JFK`, push it |
| 5 | JFK, NRT, JFK | {} | KUL | `JFK` is now out of tickets, append and pop |
| 6 | JFK, NRT | {} | KUL, JFK | `NRT` is out of tickets, append and pop |
| 7 | JFK | {} | KUL, JFK, NRT | `JFK` is out of tickets, append and pop |
| 8 | (empty) | — | KUL, JFK, NRT, JFK | Stack empty, reverse the route |

Answer: **`["JFK","NRT","JFK","KUL"]`**. Step 2 wrote the dead end down first, and the reverse in
step 8 moved it to the end where it belongs.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 2097 — Valid Arrangement of Pairs**: same walk, but the start is unknown, so compute
  `out - in` and begin at the `+1` node. No lexicographic requirement, so plain lists instead
  of heaps.
- **LC 753 — Cracking the Safe**: same walk on an implicit graph where the node is the last
  `n-1` characters typed, and you push the edge's digit in post-order instead of the node.
- **LC 2192 / LC 210**: also "order things", but by prerequisites, not by consuming edges. That is
  topological sort, not Euler — file 03.

---

## Q2. Which single cable outage splits the datacenter · LC 1192 — Critical Connections in a Network

**The problem (as an interviewer would say it)**
You run a datacenter with `n` servers wired together by two-way cables. Right now every server
can reach every other one through some chain of cables. Your manager wants a list of the fragile
cables: a cable is fragile if cutting that one cable alone leaves at least one server unable to
reach some other server. Return all fragile cables.

**Input / Output**
- Input: `n` (server count, ids `0..n-1`) and `connections`, a list of `[a, b]` cables
- Output: the list of cables whose removal disconnects the network, in any order
- Constraints: `2 <= n <= 10^5`, `n - 1 <= connections.size() <= 10^5`, no duplicate cables

**Example**
```
Input:  n = 4, connections = [[0,1],[1,2],[2,0],[1,3]]
Output: [[1,3]]
Why:    0-1-2 form a triangle, so any one of those three cables has a detour.
        Server 3 hangs off 1 by a single cable, so that cable is fragile.
```

**How to recognise it (under 2 minutes)**
- "cutting one cable disconnects it" -> bridge, by definition.
- Cables are two-way -> undirected graph, so Tarjan with `discovery`/`low`.
- `n` up to `10^5` -> one DFS, `O(V+E)`. Removing each edge and re-running BFS is `O(E^2)` and
  will time out.
- Every cable in a cycle is safe. The question is really "which edges are in no cycle?"

**Brute force and the repeated work**
Remove one cable, run BFS from server `0`, and check that all `n` servers were reached. Repeat for
every cable. That is `O(E * (V + E))`, about `10^10` operations here. Every one of those `E`
traversals re-derives the same cycle structure. Tarjan computes that structure once: `low[node]`
already answers "does this subtree have another way out?" for every subtree simultaneously.

**The idea in plain words**
Do one DFS and stamp each server with the time it was first reached, `discovery[node]`. Also
track `low[node]`, the earliest stamp the subtree under `node` can climb back to using at most
one non-tree cable. When the DFS returns from a child, compare. If the child's subtree cannot
climb back to `node` or anything older than `node`, then the cable `node`–`child` was the only
connection and it is fragile.

*Key insight:* `low[child] > discovery[node]` is the whole algorithm. `>` and not `>=`, because
climbing back to `node` itself already proves a cycle through that cable exists.

**Approach step by step**
1. Build the adjacency list, storing the **index of the cable** alongside each neighbour.
2. Set every `discovery` to `-1` and start a DFS from server `0`.
3. On entry set `discovery[node] = low[node] = timer++`.
4. For each neighbour: skip the cable you arrived on, matched **by cable index**. If unvisited,
   recurse, then `low[node] = min(low[node], low[child])` and test the bridge condition. If
   already visited, `low[node] = min(low[node], discovery[neighbour])`.
5. Return the collected cables.

**Complexity**
- Time: `O(V + E)` because each server is entered once and each cable inspected twice.
- Space: `O(V + E)` for the adjacency list plus recursion depth up to `V`.

**Edge cases to say out loud**
- A tree input (`E == V - 1`) -> every cable is fragile, output all of them.
- A single cycle -> no cable is fragile, output empty.
- Two parallel cables between the same pair -> neither is fragile. Skipping the parent **by node
  id** breaks here and reports a false bridge. Skipping **by cable index** is correct. LC 1192
  guarantees no duplicates, but say this anyway; it is the standard follow-up.
- A self-loop `[a, a]` -> never a bridge, and it must not be mistaken for the incoming cable.
- Disconnected input -> loop the outer DFS over every server. The problem promises connectivity,
  but the loop costs nothing.
- Depth up to `10^5` -> mention the iterative rewrite or an explicit stack if the interviewer
  cares about stack limits.

**Java solution**
```java
class Solution {
    private List<List<int[]>> adjacency;   // node -> {neighbour, cableId}
    private int[] discovery;               // first time DFS reached the node
    private int[] low;                     // earliest time its subtree can climb back to
    private List<List<Integer>> bridges;
    private int timer = 0;

    public List<List<Integer>> criticalConnections(int n, List<List<Integer>> connections) {
        adjacency = new ArrayList<>();
        for (int i = 0; i < n; ++i) adjacency.add(new ArrayList<>());
        for (int cableId = 0; cableId < connections.size(); ++cableId) {
            int first = connections.get(cableId).get(0);
            int second = connections.get(cableId).get(1);
            // Store the cable id, not just the neighbour, so parallel cables
            // can be told apart when skipping the one we arrived on.
            adjacency.get(first).add(new int[]{second, cableId});
            adjacency.get(second).add(new int[]{first, cableId});
        }

        discovery = new int[n];
        low = new int[n];
        Arrays.fill(discovery, -1);
        Arrays.fill(low, -1);
        timer = 0;
        bridges = new ArrayList<>();

        for (int node = 0; node < n; ++node) {
            if (discovery[node] == -1) dfs(node, -1);
        }
        return bridges;
    }

    private void dfs(int node, int incomingCableId) {
        discovery[node] = low[node] = timer++;

        for (int[] edge : adjacency.get(node)) {
            int neighbour = edge[0];
            int cableId = edge[1];
            if (cableId == incomingCableId) continue;   // the exact cable we came in on

            if (discovery[neighbour] == -1) {
                dfs(neighbour, cableId);
                // Tree edge: the child's whole subtree may have a way back up,
                // so inherit its low value.
                low[node] = Math.min(low[node], low[neighbour]);
                if (low[neighbour] > discovery[node]) {
                    bridges.add(List.of(node, neighbour));
                }
            } else {
                // Back edge: one hop only, so take the discovery time and do NOT
                // inherit the neighbour's low value.
                low[node] = Math.min(low[node], discovery[neighbour]);
            }
        }
    }
}
```

**State-wise dry run**
Input: `n = 4`, `connections = [[0,1],[1,2],[2,0],[1,3]]`
Cable ids: `0:(0,1)`, `1:(1,2)`, `2:(2,0)`, `3:(1,3)`

| Step | node | incoming cable | cable being tried | disc[] | low[] | Action |
|---|---|---|---|---|---|---|
| 1 | 0 | — | — | `[0,-,-,-]` | `[0,-,-,-]` | Enter 0, stamp time 0 |
| 2 | 0 | — | 0 → node 1 | `[0,-,-,-]` | `[0,-,-,-]` | 1 unvisited, recurse |
| 3 | 1 | 0 | — | `[0,1,-,-]` | `[0,1,-,-]` | Enter 1, stamp time 1 |
| 4 | 1 | 0 | 0 → node 0 | — | — | Same cable we came in on, skip |
| 5 | 1 | 0 | 1 → node 2 | `[0,1,-,-]` | `[0,1,-,-]` | 2 unvisited, recurse |
| 6 | 2 | 1 | — | `[0,1,2,-]` | `[0,1,2,-]` | Enter 2, stamp time 2 |
| 7 | 2 | 1 | 1 → node 1 | — | — | Same cable, skip |
| 8 | 2 | 1 | 2 → node 0 | `[0,1,2,-]` | `[0,1,0,-]` | 0 already visited, back edge: `low[2]=min(2,disc[0]=0)=0` |
| 9 | 1 | 0 | (return from 2) | `[0,1,2,-]` | `[0,0,0,-]` | `low[1]=min(1,low[2]=0)=0`. Bridge? `low[2]=0 > disc[1]=1`? No |
| 10 | 1 | 0 | 3 → node 3 | `[0,1,2,-]` | `[0,0,0,-]` | 3 unvisited, recurse |
| 11 | 3 | 3 | — | `[0,1,2,3]` | `[0,0,0,3]` | Enter 3, stamp time 3 |
| 12 | 3 | 3 | 3 → node 1 | — | — | Same cable, skip. No other cables, return |
| 13 | 1 | 0 | (return from 3) | `[0,1,2,3]` | `[0,0,0,3]` | `low[1]=min(0,3)=0`. Bridge? `low[3]=3 > disc[1]=1`? **Yes → record [1,3]** |
| 14 | 0 | — | (return from 1) | `[0,1,2,3]` | `[0,0,0,3]` | `low[0]=min(0,low[1]=0)=0`. Bridge? `low[1]=0 > disc[0]=0`? No |
| 15 | 0 | — | 2 → node 2 | `[0,1,2,3]` | `[0,0,0,3]` | 2 already visited, back edge: `low[0]=min(0,disc[2]=2)=0` |
| 16 | — | — | — | `[0,1,2,3]` | `[0,0,0,3]` | DFS complete |

Answer: **`[[1,3]]`**. Step 13 is the only row where the child could not climb back past its
parent. Node 3's `low` stayed at its own stamp `3`, which is the signature of a leaf hanging on a
single cable.

**The parallel-cable trap, concretely**
```
n = 2, connections = [[0,1],[0,1]]        two cables between the same pair

Skipping by NODE id:
  dfs(1, parent=0): both neighbours are 0 == parent, both skipped.
  low[1] = disc[1] = 1.  low[1]=1 > disc[0]=0  ->  reports (0,1) as a bridge. WRONG.

Skipping by CABLE id:
  dfs(1, incoming=0): cable 0 skipped, cable 1 seen as a back edge.
  low[1] = min(1, disc[0]=0) = 0.  low[1]=0 > disc[0]=0 is false  ->  no bridge. Correct.
```

**Same pattern, small change (submit these on LeetCode too)**
- **Articulation points**: same DFS, `>=` instead of `>`, plus the root's 2-children rule. Code in
  §4 rung 10.
- **2-edge-connected components**: run this, delete every reported bridge, then flood-fill. Each
  remaining component is a group that survives any single cable cut.
- **LC 1568 — Minimum Number of Days to Disconnect Island**: the answer is `0`, `1`, or `2`, and
  the `1` case is exactly "an articulation cell exists". You can answer it with a cut-vertex scan
  instead of trying every single cell.
- **SCC (Kosaraju)**: the directed cousin. `low`-links reappear in Tarjan's one-pass SCC.

---

## 6. Assigned problems — cue, variant, trap, follow-up

| LC | Cue phrase in the statement | Variant | Trap | Follow-up they will ask |
|---|---|---|---|---|
| 332 | "uses all the tickets once", "smallest lexical order" | directed Euler path, start fixed at `JFK`, lexicographic | greedy DFS strands tickets at a dead end; a `set` loses duplicate tickets | "prove the greedy choice at each step is safe" → because Hierholzer never backtracks |
| 2097 | "arrange the pairs so `end == next start`" | directed Euler path, start unknown | forgetting to find the `out - in == +1` start; off-by-one converting `route` to pairs | "what if no such arrangement exists?" → the balance test rejects it |
| 753 | "shortest string containing every password of length n" | de Bruijn, Euler **circuit** on `(n-1)`-length nodes | appending the digit before recursing (greedy) instead of after; forgetting to prepend the start node | "prove `k^n + n - 1` is optimal" → `k^n` windows, one new window per new character |
| 1192 | "cable whose removal disconnects the network" | vanilla Tarjan bridges | `>=` instead of `>`; skipping the parent by node id, which breaks on parallel edges | "now find critical **servers**" → articulation points, `>=`, root rule |
| 1461 | "contains all binary codes of size k as substrings" | rolling `k`-bit window into a hash set | rebuilding substrings each step (`O(nk)`); missing the length short-circuit | "what is the shortest such string?" → de Bruijn sequence, `2^k + k - 1` |

Cross-family cues that route **out** of this file:

| Cue | Not this file |
|---|---|
| "visit every node once", `n <= 20` | bitmask DP → file 10 |
| "order the tasks", "prerequisites" | topological sort → file 03 |
| "shortest path", any weights | shortest-path picker → master map §3 |
| "split into two groups" | bipartite → file 08 |
| "answer for every node as root" | rerooting DP → file 11 |

---

## 7. Tradeoffs to state out loud

**Euler versus Hamiltonian — the sentence that earns the most credit here.**
Both say "cover everything once". Euler covers **edges** and is `O(E)`. Hamiltonian covers
**nodes** and is NP-complete. The reason is local: at a vertex, an Euler trail's constraint is a
degree parity/balance count, which is a purely local, checkable property, and Hierholzer turns
that local certificate into a global walk with no search. A Hamiltonian path has no such local
certificate — whether you may enter a node depends on the entire set already visited, so the state
is a subset, and the best general algorithm is `O(n^2 * 2^n)` DP over `(node, visitedMask)`. When
a statement says "every node once", the first thing to check is `n`. If `n <= 20` it is bitmask
DP; if `n` is large, look for structure the interviewer hid (a DAG, a grid, a tree).

**Tarjan bridges versus remove-each-edge.**

| Approach | Time | When |
|---|---|---|
| remove one edge, re-run BFS, repeat | `O(E * (V + E))` ≈ `10^10` at `E = 10^5` | never, but say it first as the baseline |
| Tarjan one DFS with `discovery`/`low` | `O(V + E)` | always |

The saving is that `low[]` is a single certificate answering "does this subtree have another way
out?" for **every** subtree at once, instead of re-deriving the same cycle structure `E` times.

**Kosaraju versus Tarjan for SCC.**

| | Passes | Extra memory | Why pick it |
|---|---|---|---|
| Kosaraju | 2 DFS | the reversed graph, `O(V+E)` | easiest to explain and to get right under pressure; the "last finisher is in a source component" argument is one sentence |
| Tarjan SCC | 1 DFS | a stack plus `low`-links, no reversed graph | ~2× faster in practice, no graph copy; reuses the exact `low` machinery from bridges |

Say: "I'll write Kosaraju because I can justify its correctness in one line, and note that Tarjan
does it in a single pass with the same low-link idea I just used for bridges." That answers the
"do you know both?" question without risking a bug in the harder one.

**Recursion depth.** Every algorithm in this file is DFS, and `V` reaches `10^5` in LC 1192 and
LC 2097. Recursion usually survives on LeetCode but not always in a real service. Have the
explicit-stack rewrite ready — §2.5 shows the shape (`ArrayDeque<int[]>` of `{node, nextNeighbourIndex}`),
and the same pattern converts Tarjan and Hierholzer.

**Choosing the adjacency container for Hierholzer.**

| Need | Container | Cost per edge |
|---|---|---|
| any valid trail | `ArrayList<Integer>` + `remove(last)` | `O(1)` |
| lexicographically smallest trail | `PriorityQueue` (min-heap) | `O(log E)` |
| smallest trail, and you also want to peek | `TreeMap` multiset + `firstKey()`/`remove` | `O(log E)`, larger constant |
| implicit graph (de Bruijn) | no adjacency at all; a `used` set of edge labels | `O(n)` to hash the label |

Never use `set` where duplicate edges are possible. LC 332 allows the same ticket twice.

---

## Quick recall card

```
EULER
  exists?   undirected: 0 or 2 odd degrees, connected on edges
            directed:   all balance 0 (circuit), or one +1 and one -1 (path)
  build:    Hierholzer -- append node AFTER its edges are spent, then reverse
  smallest: min-heap adjacency; safe because Hierholzer never backtracks
  de Bruijn: nodes = (k-1)-strings, edges = k-strings, length k^n + n - 1

BRIDGES / ARTICULATION
  low[v] = earliest discovery reachable from v's subtree with <= 1 back edge
  bridge:       low[child] >  disc[node]     (skip incoming edge by EDGE ID)
  articulation: low[child] >= disc[node]     (root: needs 2+ DFS children)
  2ECC: delete all bridges, flood fill what remains

SCC
  Kosaraju: DFS for finish order -> reverse graph -> DFS in reverse finish order
  why:      last finisher sits in a SOURCE component; reversing makes it a SINK
  then:     condensation DAG is acyclic -> topo sort, DAG DP
  add-edges-to-make-one-SCC: max(#sources, #sinks), or 0 if already one SCC
```
