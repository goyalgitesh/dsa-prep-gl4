# 03 · Language Guide (Python 3.10+)

This folder covers the Python you need to write the solutions in `02-concepts/` quickly and
correctly in an interview. Every topic also shows how C++17 and Java 17 do the same thing, so you can
read solutions written in those languages and avoid bugs that come from carrying habits between them.

## Read in this order

| # | File | What it is | When |
|---|---|---|---|
| 1 | [`01-language-guide.md`](01-language-guide.md) | Step-by-step tour of every Python feature the solutions use: basics, containers, strings, sorting, heaps, ordered sets (`sortedcontainers` and the standard-library fallbacks), recursion and memoization, graphs, bits, numeric limits, design classes, I/O and testing, interview-day pitfalls. Each section ends with a C++/Java comparison. | Read it once, start to finish (half a day). |
| 2 | [`02-cross-language-comparison.md`](02-cross-language-comparison.md) | The same operation written in C++, Java and Python side by side, each with a "semantic differences / traps" line: lower_bound vs `bisect`, sort stability, comparators, heaps, multisets, map defaults, modulo with negatives, overflow, `Integer ==`, and more. | Read it after file 1. Re-read the traps the night before the interview. |
| 3 | [`03-library-functions-and-complexities.md`](03-library-functions-and-complexities.md) | Reference tables (`function \| what it does \| time \| notes`) for `list`, `deque`, `heapq`, `dict`/`set`, `Counter`, `sortedcontainers`, `bisect`, `str`, `itertools`, `math`, `random`, and others. Ends with a complexity cheat table comparing C++, Java and Python. | Look things up here while you solve problems. Do not try to memorize it. |

## Setup

```bash
python3 --version              # need 3.10+ (examples use bisect key=, int.bit_count, pairwise)
pip install sortedcontainers   # the ordered-set library (SortedList / SortedDict / SortedSet)
```

`sortedcontainers` is pre-installed on LeetCode and most online judges, but it is **not** part of the
standard library. Before you use it in an interview, ask "may I use `sortedcontainers`?". If the
answer is no, use one of the fallbacks in section 7 of file 1.

## The ten facts that cause the most Python interview bugs

1. `[[0]*m]*n` makes n references to **one** row. Write `[[0]*m for _ in range(n)]` instead.
2. `heapq` only provides a **min**-heap. For a max-heap, push `-x`.
3. `//` and `%` **floor** toward negative infinity: `-7 // 2 == -4` and `-7 % 2 == 1` (C++ and Java give -3 and -1).
4. Reading `defaultdict[k]` inserts `k`. `Counter[k]` does not insert, and `dict.get(k, 0)` never inserts.
5. `list.pop(0)` and `list.insert(0, x)` are O(n). Use `collections.deque` for a queue.
6. Building a string with `s += c` in a loop can be O(n²). Append the pieces to a list and call `''.join(parts)` once.
7. The default recursion limit is 1000. Raise it with `sys.setrecursionlimit`, or write the DFS iteratively.
8. Mutable default arguments (`def f(a=[])`) are created once and shared by every call.
9. `bisect_left` and `bisect_right` correspond to C++ `lower_bound` and `upper_bound`. Both return an index from 0 to n and never return "not found".
10. `if not x:` is also true when `x` is `0`, `""` or `[]`. Write `if x is None:` when you mean None.
