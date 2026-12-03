# DP Master Framework — Solve Any Dynamic Programming Problem in Java

The companion to `../graph-master-framework/`: classify any DP problem fast, design the
state with a repeatable method, drop in a compile-verified Java template, and dodge the
silent DP bugs.

## The Files

| File | What it gives you | When to read |
|---|---|---|
| [00-mind-framework.md](00-mind-framework.md) | 3-signal DP test, 5-question state design method, decision tree by input shape, keyword tables | FIRST — and before every session |
| [01-linear-toolkit.md](01-linear-toolkit.md) | Recurrences, robber, Kadane, jumps, run-states, stock machines, deque optimization | Core 1D patterns |
| [02-grid-toolkit.md](02-grid-toolkit.md) | Path counting, min/max paths, dungeon reverse, mod states, two walkers, maximal square | Grid shapes |
| [03-knapsack-toolkit.md](03-knapsack-toolkit.md) | 0/1 backwards rule, unbounded, THE coin loop-order rule, subset reframes, MITM, bitset | Items + capacity |
| [04-sequences-strings-toolkit.md](04-sequences-strings-toolkit.md) | LIS (patience/BIT), LCS/edit, alignment counting, regex, palindromes, word break | Sequence/string DP |
| [05-interval-partition-toolkit.md](05-interval-partition-toolkit.md) | Interval DP (last-operation trick), merge stones, partition DP, scheduling + binary search | Segments & ranges |
| [06-counting-digit-probability-toolkit.md](06-counting-digit-probability-toolkit.md) | Counting state machines, matrix power, window sums, digit DP template, probability, profile DP | Counting anything |
| [07-advanced-toolkit.md](07-advanced-toolkit.md) | Bitmask patterns A–D, game difference trick, optimization catalog, memo-on-integers, contribution | Hard tier |
| [08-edge-case-bible.md](08-edge-case-bible.md) | Universal Eight, iteration-direction rules, mod/rolling/sentinel bugs, pre-submit ritual | Before EVERY submission |
| [09-problem-pattern-map.md](09-problem-pattern-map.md) | Every problem on your list → pattern + insight + trap (plus graph-framework cross-refs) | After each solve |

## How to Use (the protocol)

```
1. CLASSIFY — Part 1 (is it DP?), Part 3 (which shape?) of 00-mind-framework, OUT LOUD.
2. DESIGN   — answer the 5 state-design questions; write the state comment first:
              // dp[i][c] = min cost for first i items at capacity c; ans dp[n][W]
3. TEMPLATE — copy from the toolkit; keep the structure, rename the parts.
4. GUARD    — 08-edge-case-bible: iteration DIRECTION, base cases, sentinels, mod.
5. VERIFY   — after solving, check 09-problem-pattern-map. Misclassified? Reread that section.
```

## Study Order (2-week track)

| Days | Focus | Files |
|---|---|---|
| 1–2 | Mind framework + linear | 00, 01 |
| 3 | Grid | 02 |
| 4–5 | Knapsack (drill the two loop rules) | 03 |
| 6–7 | Sequences & strings | 04 |
| 8 | Interval & partition | 05 |
| 9–10 | Counting, digit, profile | 06 |
| 11–12 | Bitmask, games, optimizations | 07 |
| 13–14 | Mixed drills from 09 + daily reread of 08 | 08, 09 |

## The Six Ideas That Solve Almost Everything

1. **State = minimal memory that makes the future independent of the past.** If two
   histories reaching the "same" state differ in the future, add a dimension.
2. **Iteration direction encodes reuse**: backwards = each item once, forwards = unlimited.
3. **Loop nesting encodes order**: coins-outer counts combinations, amount-outer counts
   permutations.
4. **Interval problems: pick the LAST operation** — its surroundings are fixed walls.
5. **Games: dp = my score minus yours** — the subtraction deletes the turn dimension.
6. **Too slow? Name the transition bottleneck** (window max → deque; range sum → prefix;
   row max minus same column → top-2; huge n + linear rule → matrix power).
