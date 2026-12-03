# Google L4 Interview Problems — Real Questions (2025-2026)

## Pattern Distribution Analysis

After analyzing 70+ real Google L4 interview questions, here are the **key insights**:

### Top Patterns by Frequency (What Google Actually Asks)

| Rank | Pattern | Frequency | Problems |
|------|---------|-----------|----------|
| 1 | **Intervals / Sweep Line** | 22% | Meeting rooms, car rental, cyclic tasks, servers |
| 2 | **Graph (BFS/DFS/Dijkstra)** | 18% | Shortest path, reachability, minimax path, MST |
| 3 | **Simulation / Design** | 15% | Turnstile, LRU, undo/redo, stream processing |
| 4 | **Sliding Window / Two Pointers** | 12% | K distinct, shortest subarray, parity queries |
| 5 | **Prefix Sum / Hash Map** | 10% | Subarray sum=k, pivot after removal |
| 6 | **Trees (DFS/BFS)** | 8% | Sum of distances, cheapest ancestor, right view |
| 7 | **Binary Search (on answer)** | 6% | Minimax grid path, threshold enabling path |
| 8 | **DP** | 5% | House robber, envelope nesting, knapsack |
| 9 | **Backtracking / Game Theory** | 4% | Word in graph, stack merging game, subsets |

### Critical Insight: Google Loves These Meta-Patterns

1. **"Interval scheduling with resources"** — Meeting rooms III, car rental, server allocation (asked 10+ times)
2. **"Multi-source BFS on grid"** — Taxi distance, safest path, rotten oranges (asked 6+ times)
3. **"Dijkstra with custom cost"** — Minimax path, minimum effort, swim in rising water (asked 5+ times)
4. **"Design with O(1) operations"** — LRU, undo/redo, hit counter, stream detection (asked 8+ times)
5. **"Prefix sum + hash map"** — Subarray sum=k, online stream counting (asked 5+ times)

---

## File Structure

| File | Content |
|------|---------|
| [01-intervals-scheduling.md](01-intervals-scheduling.md) | Meeting rooms, car rental, cyclic tasks, sweep line |
| [02-graph-pathfinding.md](02-graph-pathfinding.md) | BFS reachability, Dijkstra, minimax, Union-Find |
| [03-simulation-design.md](03-simulation-design.md) | Turnstile, undo/redo, stream matching, Game of Life |
| [04-sliding-window-prefix.md](04-sliding-window-prefix.md) | K distinct, parity queries, pivot after removal |
| [05-trees-and-graphs.md](05-trees-and-graphs.md) | Sum of distances, cheapest ancestor, right side view |
| [06-binary-search-dp.md](06-binary-search-dp.md) | Minimax path, envelope nesting, knapsack |
| [07-misc-patterns.md](07-misc-patterns.md) | Iterator, cake cutting, necklace split, compressed vector |
| [QUICK-REVIEW.md](QUICK-REVIEW.md) | One-page pattern cheat sheet for the night before |

---

## Study Priority (for 2 weeks)

### Must-Do First (60% of interviews)
1. Meeting Rooms III / Assign rooms with delays (intervals + heap)
2. Minimize maximum height along grid path (Dijkstra variant)
3. Find shortest relationship path (BFS)
4. Compute turnstile crossing times (simulation with queues)
5. Subarray sum = k (prefix sum + hashmap)

### High-Value Second Pass
6. LRU Cache / Undo-Redo design
7. Sliding window — shortest subarray with K distinct
8. Sum of distances in tree (rerooting)
9. Game of Life in-place (bit encoding)
10. Russian Doll Envelopes (sort + LIS)
