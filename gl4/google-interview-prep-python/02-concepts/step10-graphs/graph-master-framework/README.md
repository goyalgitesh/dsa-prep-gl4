# Graph Master Framework — Solve Any Graph/Tree Problem in Python

A single system for the entire graph/tree problem list: classify any problem in under a
minute, drop in a battle-tested Python template, and clear the edge cases before they bite.

## The Files

| File | What it gives you | When to read |
|---|---|---|
| [00-mind-framework.md](00-mind-framework.md) | The 4-step mental algorithm, master decision tree, keyword→pattern tables | FIRST — and before every practice session |
| [01-traversal-toolkit.md](01-traversal-toolkit.md) | BFS, grid BFS, multi-source, implicit-state, bidirectional, 0-1 BFS, flood fill, backtracking | Core — covers ~60% of the list |
| [02-shortest-path-toolkit.md](02-shortest-path-toolkit.md) | Dijkstra + all mutations, Bellman-Ford/K-stops, Floyd-Warshall, binary-search-on-answer, path counting | Weighted problems |
| [03-topo-dag-toolkit.md](03-topo-dag-toolkit.md) | Kahn's, 3-color DFS, layered topo, DAG DP, alien dictionary, leaf peeling | Dependency problems |
| [04-union-find-toolkit.md](04-union-find-toolkit.md) | Canonical DSU + offline, reverse-time, weighted, parity, multi-DSU variants | Merge/connectivity problems |
| [05-tree-toolkit.md](05-tree-toolkit.md) | Traversals, level BFS, arm pattern, tree DP, BST inorder, LCA/lifting, serialization, rerooting | ~40% of the list is trees |
| [06-advanced-toolkit.md](06-advanced-toolkit.md) | Bipartite, MST, bridges, SCC/2-SAT, Euler, bitmask BFS/DP, matching, flow, game theory | The Hard tier |
| [07-edge-case-bible.md](07-edge-case-bible.md) | Universal Ten + per-algorithm checklists + silent Python bugs + pre-submit ritual | Before EVERY submission |
| [08-problem-pattern-map.md](08-problem-pattern-map.md) | Every problem on your list → pattern + key insight + trap | After each solve, to verify classification |

## How to Use (the protocol)

```
For every practice problem:
1. CLASSIFY  — run the 4 steps from 00-mind-framework.md OUT LOUD.
              Write the classification as a comment: // nodes=?, edges=?, ask=? → algorithm
2. TEMPLATE  — copy the matching toolkit template; adapt, don't re-derive.
3. GUARD     — before running, walk the algorithm's checklist in 07-edge-case-bible.md.
4. VERIFY    — after solving, check 08-problem-pattern-map.md. Misclassified?
              That gap is your weakness — reread that toolkit section.
```

## Study Order (2-week track)

| Days | Focus | Files |
|---|---|---|
| 1–2 | Mind framework + traversal | 00, 01 |
| 3–4 | Trees (biggest slice) | 05 |
| 5–6 | Weighted paths | 02 |
| 7 | Topo/DAG | 03 |
| 8 | Union-Find | 04 |
| 9–10 | Advanced tier | 06 |
| 11–14 | Mixed drills from 08's tables + daily reread of 07 | 07, 08 |

## The Five Ideas That Solve Almost Everything

1. **Say the graph out loud** — "nodes are X, edges when Y". Hidden graphs (words, routes,
   states) become obvious.
2. **State augmentation** — when position alone isn't enough, the node is
   (position, keys/budget/mask). Then it's plain BFS/Dijkstra again.
3. **Mark visited at push** — the one BFS rule that prevents both wrong answers and TLE.
4. **The arm pattern** — tree "best path anywhere" = postorder returning one arm,
   answer combining two.
5. **Monotone answer → binary search + cheap check** — thresholds, "last day", bottleneck
   paths all fall to this.
