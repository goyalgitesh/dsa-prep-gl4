# 03 - Language Guide (Java 17)

This folder covers the Java you need to write the solutions in `02-concepts/` quickly and
without bugs. It also shows how C++ and Python do the same things, so you can read solutions
written in either of them.

Everything here targets **Java 17**. Features from later releases (`List.reversed()`,
`getFirst()`/`getLast()` on `List`, pattern matching in `switch`) are marked as such or left out.

## Reading order

| # | File | What it gives you | When |
|---|---|---|---|
| 1 | [`01-language-guide.md`](01-language-guide.md) | All the Java features the solutions use, in order: basics, arrays and collections, strings, sorting, heaps, `TreeMap`/`TreeSet`, recursion, graphs, bits, overflow, design classes, I/O, interview-day pitfalls. Each section ends with a C++ / Python comparison. | Read first, end to end (about 3-4 hours). |
| 2 | [`02-cross-language-comparison.md`](02-cross-language-comparison.md) | The same operation written in C++, Java and Python side by side, each with a "semantic differences / traps" line. | Read second. Come back to it when you switch languages or read another language's solution. |
| 3 | [`03-library-functions-and-complexities.md`](03-library-functions-and-complexities.md) | Tables of Java library functions by class (`ArrayList`, `ArrayDeque`, `PriorityQueue`, `HashMap`, `TreeMap`, `String`, `StringBuilder`, `Arrays`, `Collections`, `Math`, `Integer`/`Long`, `BitSet`, streams), with time complexities, plus a cheat table comparing complexities across languages. | Keep open while solving. Skim it the night before. |

## How to use it

- Type the snippets yourself. Every self-contained Java snippet was compiled with
  `javac --release 17` and run.
- Run single-file programs with `java Main.java` (JDK 11+). Add `-ea` to turn on `assert`.
- In the last week, re-read section 15 of `01-language-guide.md` (pitfalls checklist) and the
  cheat table at the end of `03-library-functions-and-complexities.md`.
