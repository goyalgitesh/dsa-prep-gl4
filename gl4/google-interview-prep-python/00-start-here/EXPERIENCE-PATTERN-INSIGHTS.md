# Google Interview — Pattern Insights from Real Experiences

> Distilled from ~110 real Google phone-screen / onsite write-ups (L3–L5,
> 2024–2025). Companion to the per-pattern folders here and to the practice
> set in `practice/google-l4-prep/`. Read this the week before.

## Frequency ranking (what actually repeats)

| Rank | Pattern | Approx share | Where to drill |
|---|---|---|---|
| 1 | String / expression parsing (templates `%X%`, evaluate, simplify, remove/balance parens) | ~14% | `strings/`, `stack/`, day7 |
| 2 | Intervals / sweep line (meeting rooms, cars, free time, on-call coverage) | ~12% | `intervals/`, day2/day3, day15/08 |
| 3 | Graph BFS/DFS/Dijkstra/Union-Find | ~12% | `graphs/`, day3/day5, day15/07 |
| 4 | Array & subarray DP (non-decreasing, AP subarrays, partition, jumps) | ~10% | `dynamic-programming/`, day9, day15/02,10,12 |
| 5 | Design / streaming data structures (LRU, waitlist, iterator, shuffler, MK-average) | ~10% | `hash-design/`, day6/day12, day15/05,06 |
| 6 | Sliding window / two pointers | ~8% | `sliding-window/`, `two-pointers/` |
| 7 | Prefix / suffix sums | ~7% | `prefix-sum/`, day1, day15/09 |
| 8 | Trees (merge, islands-in-tree, leaf-order, inorder check, random node) | ~7% | `trees/`, day8 |
| 9 | Binary search on answer / sorted (prefix-count, sparse-bit-query, vertical split) | ~6% | `binary-search/`, day10 |
| 10 | Backtracking / enumeration | ~5% | `backtracking/`, day7/day14 |
| 11 | Monotonic stack (max rectangle in grid, largest k-digit) | ~4% | `monotonic-stack/`, day15/04,12 |
| 12 | Topological sort (recipes, features, guess-password) | ~4% | `graphs/05-topological-sort`, day13, day15/11 |
| 13 | Math / counting (lock tolerance, LCM-divisible, two-squares, min-unformable) | ~4% | `math-bits/`, day14, day15/13 |
| 14 | Segment tree / Fenwick (LIS-II, count-smaller) | ~3% | `segment-tree/`, day15/02 |
| 15 | Ordered set over a stream (triplet within D, median) | ~3% | `ordered-set-balanced-bst/`, day15/01 |
| 16 | String automaton (Z / KMP / Aho-Corasick: screenshot overlap, bad-string) | ~3% | `string-matching/`, day15/03 |
| 17 | Bit manipulation (in-place image flip, bitmask score) | ~2% | `math-bits/`, day15/14 |

## Five meta-lessons (these decide pass/fail more than raw problem count)

1. **Follow-ups ARE the interview.** Nearly every round = easy/medium base →
   hard follow-up (stream it, O(1) space, add a constraint, return all instead of
   one). Practice EXTENDING solutions, not just first-solves.
2. **Parsing is everywhere.** Nested-stack parsing of `%X%` templates, expression
   evaluation, remove/simplify parentheses, balanced-with-uniqueness. Make it cold.
3. **"On a stream / online / after each arrival"** ⇒ incremental data structure,
   never recompute. Ordered set, heaps, LRU, reservoir, prefix-state.
4. **Name your graph representation cost.** One rejection was purely "you didn't
   see that O(N) traversal forces an O(N²) adjacency build." Always state how the
   graph is stored and what building it costs.
5. **Code quality can sink a strong solver.** Several "all-hire-but-rejected"
   stories cite messy code. Modular helpers, clear names, your own edge-case tests,
   correct complexity stated out loud.

## Follow-up drill checklist (do this for every practice problem)
- Can I do it as a STREAM (data arrives one at a time)?
- Can I drop space to O(1) / O(k)?
- What if I must return ALL answers, not one? Or COUNT them?
- What if inputs are sorted / unsorted — does that change the optimal tool?
- What's the EXACT time and space, and where's the bottleneck term?

## New tools added to this concepts library for the final push
- `segment-tree/` — range-max DP (LIS-II), Fenwick for count-smaller.
- `ordered-set-balanced-bst/` — neighbour/median queries over a live set.
- `string-matching/` — Z-algorithm, KMP prefix function, Aho-Corasick note.
- `reservoir-sampling/` — uniform random over an unknown-size stream.
