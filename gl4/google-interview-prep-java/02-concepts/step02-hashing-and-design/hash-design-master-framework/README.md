# Hashing & Design Master Framework — Solve Any Hash/Design Problem in Java

A single system for the entire hashing + design problem list: classify any problem in under a
minute, drop in a battle-tested Java template, and clear the edge cases before they bite.

Built for **Google L4** interviews — every template carries the interview line to say, the
complexity argument, and the follow-up the interviewer will ask next.

## The Files

| File | What it gives you | When to read |
|---|---|---|
| [00-mind-framework.md](00-mind-framework.md) | "The One Sentence", the 4-step algorithm, the six roles of a hash map, both master decision trees (solve + design), keyword→pattern tables, worked classifications | FIRST — and before every practice session |
| [01-hashing-fundamentals.md](01-hashing-fundamentals.md) | Container choice, frequency idioms, composite/packed keys, custom hashers, bitmask-as-set, ordered-container idioms, Java gotchas | Core — the vocabulary everything else uses |
| [02-complement-pair-toolkit.md](02-complement-pair-toolkit.md) | Two Sum family, ask-before-insert, `ans += cnt[key]++`, algebraic reframing, k-diff, triples, XOR pairs | "find/count pairs" |
| [03-prefix-state-toolkit.md](03-prefix-state-toolkit.md) | The prefix identity, seeding the empty prefix, modulo normalization, ±1 balance remapping, parity masks, difference arrays, 2D prefix | "subarray sums to / divisible by / balanced" |
| [04-window-counting-toolkit.md](04-window-counting-toolkit.md) | Skeleton A (shrink-while-invalid) and B (fixed), the `matched` counter, atMost subtraction, counting identities, stride windows | "contiguous + constraint" |
| [05-index-as-hash-toolkit.md](05-index-as-hash-toolkit.md) | Cyclic placement, sign marking, XOR/sum identities, Boyer-Moore, Floyd cycle detection, recurring-decimal cycles | "O(1) extra space", "values in 1..n" |
| [06-canonical-key-toolkit.md](06-canonical-key-toolkit.md) | The key checklist (complete/sound/cheap/hashable), signatures, gcd-normalized slopes, serialization keys, interning + DSU, coordinate compression | "group these together" |
| [07-frequency-order-toolkit.md](07-frequency-order-toolkit.md) | Bucket-by-count top-K, heap comparator direction, ordered-map greedy, the scheduling formulas, rearrangement construction | "top k", "cooldown", "no two adjacent" |
| [08-design-core-toolkit.md](08-design-core-toolkit.md) | LRU/LFU, O(1) random, min stack, stack↔queue, circular buffers, hash tables from scratch, monotonic-stack designs | Design, part 1 |
| [09-design-streaming-toolkit.md](09-design-streaming-toolkit.md) | Lazy purge, modulo time buckets, two-heap median, append-only versioned logs, TreeMap-of-counts vs lazy heap, multi-index designs | Design, part 2 — anything with timestamps |
| [10-design-structures-toolkit.md](10-design-structures-toolkit.md) | Trie + per-node aggregates, interval containers, binary XOR trie, Fenwick tree, binary lifting, serialization, iterators | Design, part 3 — when a map isn't enough |
| [11-rolling-hash-toolkit.md](11-rolling-hash-toolkit.md) | Polynomial hashing, prefix hashes, binary-search-on-length, bit-code windows, collision defense, when to use KMP instead | "duplicate/common substring" |
| [12-hash-as-index-toolkit.md](12-hash-as-index-toolkit.md) | The hybrids: hash + BFS, + DSU, + DP, + backtracking, + tree traversal, + monotonic stack | When the map is the *index*, not the algorithm |
| [13-edge-case-bible.md](13-edge-case-bible.md) | Universal Ten + per-pattern checklists + the design ops×structures grid + pre-submit ritual | Before EVERY submission |
| [14-problem-pattern-map.md](14-problem-pattern-map.md) | Every problem on your list → pattern + key insight + trap, plus a numeric index | After each solve, to verify classification |

## How to Use (the protocol)

```
For every practice problem:
1. CLASSIFY  — say THE ONE SENTENCE out loud (00-mind-framework.md §0):
              "I store ___ → ___ so that when I reach ___ I can answer ___ in O(1)."
              If you can't fill all four blanks, it isn't a hashing problem — reclassify.
              Write it as a comment above your solution.
2. TEMPLATE  — copy the matching toolkit template; adapt, don't re-derive.
3. GUARD     — before running, walk the Universal Ten + your pattern's list in
              13-edge-case-bible.md. Then the 60-second pre-submit ritual.
4. VERIFY    — after solving, check 14-problem-pattern-map.md. Misclassified, or missed
              the listed trap? That gap is your weakness — reread that toolkit section.

For a DESIGN problem, step 1 is different — run D1–D5 (00-mind-framework.md Part 4):
   D1 enumerate every operation and its required complexity
   D2 pick one index per operation
   D3 combine them and WRITE THE INVARIANT as a comment
   D4 add the ordering mechanism (list / heap / bucket / sorted log)
   D5 write the helpers first, then the operations on top of them
```

## Study Order (2-week track)

| Days | Focus | Files |
|---|---|---|
| 1 | Mind framework + fundamentals | 00, 01 |
| 2 | Complement / pair counting | 02 |
| 3–4 | Prefix state (the deepest well on the list) | 03 |
| 5–6 | Sliding windows | 04 |
| 7 | Index-as-hash + cycle detection | 05 |
| 8 | Canonical keys & grouping | 06 |
| 9 | Frequency, top-K, scheduling | 07 |
| 10–11 | Design: core, streaming, structures | 08, 09, 10 |
| 12 | Rolling hash + hybrids | 11, 12 |
| 13–14 | Mixed drills from 14's tables + daily reread of 13 | 13, 14 |

If you have one week, do days 1–9 and read only §I–§K of file 14 for design; the design cluster
is where the *code volume* is, but the *classification difficulty* is all in files 02–06.

## The Seven Ideas That Solve Almost Everything

1. **Say the One Sentence.** "I store `key` → `value` so that when I reach `x` I can answer `q`
   in O(1)." The four blanks are the whole design. Everything below is a way of filling them.

2. **Ask before you insert.** The current element must not be its own partner. This single
   ordering rule is the difference between correct and wrong in Two Sum, every pair count, and
   every "duplicate within k" problem.

3. **A prefix is a state; a subarray is a difference of two states.** `prefix[j] − prefix[i]`
   turns every subarray question into a lookup — and the empty prefix (`cnt[0] = 1`,
   `firstIdx[0] = −1`) is a real state you must seed.

4. **Remap until the target is zero.** Two classes → `+1 / −1` and look for balance 0. Parities →
   a bitmask. Divisibility → a normalized remainder. Ratios → a gcd-reduced pair. The hash map
   only compares for *equality*, so your job is to make the thing you care about equal.

5. **Canonicalize, don't compare.** If two things are "the same", compute one key both produce.
   The key must be complete (same key ⇒ genuinely same), sound (same thing ⇒ same key), cheap,
   and hashable. When the relation is *transitive* (721's shared emails), a key can't work —
   that's Union-Find.

6. **Design = one index per operation, plus one invariant.** No single structure gives O(1) for
   both lookup and ordering, so you carry two and keep them in sync. Write the invariant as a
   comment *before* the code, and check every operation against it. Deletion is always the hard
   op; when the answer only moves one way, be lazy.

7. **The map is often not the algorithm.** In the hybrids it's the adjacency oracle (127, 815,
   1345), the memo (140), the constraint index (37), or the coordinate translator (305). Name the
   real algorithm first, then say what the map supplies.

## The 60-second sanity check

Before you submit anything from this framework:

```
EMPTY & SINGLE → SEED → QUERY-BEFORE-INSERT → SYMMETRIC ADD/REMOVE
    → OVERFLOW → NEGATIVE MOD → RESTATE THE INVARIANT
```

Full version, with the reason each one exists, in
[13-edge-case-bible.md](13-edge-case-bible.md).
