# 03 - Language Guide (C++17, with Java and Python comparisons)

This folder covers the language itself: the C++ features, library calls and traps that the
solutions in `02-concepts/` depend on. It does not teach DSA patterns. It teaches how to write
those patterns in correct C++ quickly, and what changes if an interviewer asks how you would
do it in Java or Python.

All C++ is **C++17** (what most interview pads and LeetCode default to). Features that are
C++20-only (`std::popcount`, `contains`, `starts_with`, ranges) are flagged as such; a C++17
replacement is always given.
Java comparisons target **Java 17**, Python comparisons target **Python 3.10+**.

## Files, in reading order

| # | File | What it is | When to read |
|---|------|------------|--------------|
| 1 | [01-language-guide.md](01-language-guide.md) | Step-by-step tour of every C++ feature used in the solutions: basics, containers, strings, sorting & comparators, heaps, ordered maps/sets, recursion & memoization, graph representation, bits, overflow, design classes (LRU, iterators), I/O & testing, interview-day idioms. Each section ends with a "Compared to Java / Python" note. | First, before step01 of the concepts, or alongside it. |
| 2 | [02-cross-language-comparison.md](02-cross-language-comparison.md) | Operation-by-operation side-by-side code in C++ / Java / Python, each with a "semantic differences / traps" line (lower_bound vs bisect vs `Arrays.binarySearch`, heap defaults, modulo of negatives, `Integer ==` caching, ...). | When you switch languages, or the night before to refresh traps. |
| 3 | [03-library-functions-and-complexities.md](03-library-functions-and-complexities.md) | Reference tables: `function / what it does / time complexity / notes` for each STL container and algorithm, plus a final cross-language complexity cheat table. | As a lookup while solving, and when stating complexity out loud. |

## How to use it

1. Read `01` once end to end (about 2 hours). Type out the snippets; don't just read them.
2. Keep `03` open while you do `04-practice`. When you state a complexity, check it there.
3. Skim the "traps" lines in `02` and the pitfalls list at the end of `01` before every mock
   and on interview day.

## Compiling the snippets

Every self-contained C++ snippet here was compiled with Apple clang:

```
clang++ -std=c++17 -O2 -Wall -Wextra -fsanitize=address,undefined file.cpp && ./a.out
```

`<bits/stdc++.h>` is a GCC/libstdc++ header and **does not exist on macOS clang/libc++**, so
the snippets use explicit headers. Most online judges and interview pads use GCC, so there
`#include <bits/stdc++.h>` works. Know both.
