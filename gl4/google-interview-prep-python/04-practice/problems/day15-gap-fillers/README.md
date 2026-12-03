# Day 15 — Gap Fillers (from real interview experiences)

These 14 problems were mined from `../leetcodeExperience.txt` (real Google
write-ups). Each one teaches a pattern your existing 98-problem plan was thin or
silent on — chosen for **max new concepts, min problems**. See
`../EXPERIENCE-ANALYSIS.md` for the full frequency analysis and coverage map.

| # | File | New tool / shape | Concept doc |
|---|---|---|---|
| 01 | stream-triplet-within-distance | ordered multiset (`SortedList`) over a stream | `concepts/ordered-set-balanced-bst/` |
| 02 | lis-adjacent-diff-at-most-k | segment tree (range-max DP) | `concepts/segment-tree/` |
| 03 | merge-overlapping-screenshots | Z-algorithm / KMP prefix function | `concepts/string-matching/` |
| 04 | largest-single-color-rectangle | maximal rectangle, monotonic stack 2-D | `concepts/monotonic-stack/` |
| 05 | song-shuffler-no-repeat-k | cooldown streaming design | `concepts/hash-design/` |
| 06 | random-tree-node-and-leaf | reservoir sampling | `concepts/reservoir-sampling/` |
| 07 | knight-min-moves-infinite-blocked | BFS on infinite space + termination | `concepts/graphs/` |
| 08 | oncall-rotation-coverage | sweep line with active-membership set | `concepts/intervals/` |
| 09 | bank-maximize-customers | prefix balance + greedy start | `concepts/prefix-sum/` |
| 10 | sum-of-arithmetic-subarrays | DP on extending runs | `concepts/dynamic-programming/` |
| 11 | guess-the-password | topological sort on char ordering | `concepts/graphs/05-topological-sort` |
| 12 | odd-even-jump | monotonic stack + reachability DP | `concepts/monotonic-stack/` |
| 13 | lock-combinations-within-tolerance | counting + inclusion-exclusion, wrap | `concepts/math-bits/` |
| 14 | flip-image-in-place-bitpacked | bit manipulation, in-place | `concepts/math-bits/` |

## How to use (final 5–6 days)
- **Day A (new tools):** 01, 02, 03, 06 — read the concept doc first, then solve.
- **Day B (known tools, new shape):** 04, 08, 09, 10, 12.
- **Day C (design/topo/counting/bits):** 05, 07, 11, 13, 14.
- **Day D–E:** re-skim the main README's must-do 30, focusing on *follow-ups*.
- **Day F:** timed mock mix — 1 parsing + 1 graph + 1 interval + 1 design, 35 min each.

Same rules as the rest of the plan: design the interface yourself, write your own
edge-case tests, time-box ~25 min (medium) / ~35–40 min (hard). The header NOTE
points at the trap without giving the solution.

Build: `../run.sh day15-gap-fillers/02-lis-adjacent-diff-at-most-k.py`
