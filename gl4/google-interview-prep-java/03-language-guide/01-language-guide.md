# Java Language Guide for Coding Interviews (Java 17)

This guide covers every Java feature the solutions in `02-concepts/` use, roughly in the order you
need them. Each section has a short explanation, idiomatic Java, the gotchas, and a
**Compared to C++ / Python** note.

Conventions:
- Snippets assume `import java.util.*;` (and `java.util.function.*`, `java.util.stream.*` where used).
- `// -> x` shows the printed or resulting value.
- Java 17 only. Things added later (Java 21 `List.getFirst()`, `List.reversed()`, `switch` pattern
  matching) are not used.

## Contents
1. [Program skeleton and basic types](#1-program-skeleton-and-basic-types)
2. [Arrays (1D, 2D, copying, filling)](#2-arrays)
3. [Lists, stacks, queues, deques](#3-lists-stacks-queues-deques)
4. [HashMap / HashSet and keys](#4-hashmap--hashset-and-keys)
5. [Strings, chars, StringBuilder](#5-strings-chars-stringbuilder)
6. [Sorting and comparators](#6-sorting-and-comparators)
7. [Heaps (PriorityQueue)](#7-heaps-priorityqueue)
8. [Ordered maps and sets (TreeMap / TreeSet)](#8-ordered-maps-and-sets-treemap--treeset)
9. [Recursion, backtracking, memoization](#9-recursion-backtracking-memoization)
10. [Graph representation and traversal](#10-graph-representation-and-traversal)
11. [Bit manipulation](#11-bit-manipulation)
12. [Numeric limits, overflow, modulo, math](#12-numeric-limits-overflow-modulo-math)
13. [Classes for design problems (LRU, iterators, records)](#13-classes-for-design-problems)
14. [I/O and testing your code](#14-io-and-testing-your-code)
15. [Interview-day idioms and pitfalls checklist](#15-interview-day-idioms-and-pitfalls-checklist)

---

## 1. Program skeleton and basic types

Interview solutions usually live in a `class Solution` with instance methods. To run locally, add a
`main`. Java 11+ can run a single source file directly: `java Main.java`.

```java
import java.util.*;

public class Main {
    static int twoSumCount(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        int count = 0;
        for (int x : nums) {
            count += seen.getOrDefault(target - x, 0);
            seen.merge(x, 1, Integer::sum);
        }
        return count;
    }

    public static void main(String[] args) {
        System.out.println(twoSumCount(new int[]{1, 2, 3, 2}, 4)); // -> 2  (1+3, 2+2)
    }
}
```

### Primitive types and wrappers

| Primitive | Size | Range / notes | Wrapper (used in collections) |
|---|---|---|---|
| `int` | 32-bit signed | about ±2.1e9 (`Integer.MAX_VALUE = 2147483647`) | `Integer` |
| `long` | 64-bit signed | about ±9.2e18 | `Long` |
| `char` | 16-bit **unsigned** | UTF-16 code unit, 0..65535; does arithmetic as `int` | `Character` |
| `boolean` | - | `true`/`false`; **not** convertible to/from int | `Boolean` |
| `double` | 64-bit IEEE | ~15-16 significant digits | `Double` |
| `byte`/`short`/`float` | 8/16/32-bit | rarely used in interviews | |

```java
var list = new ArrayList<Integer>();   // var: local type inference (Java 10+)
final int n = 5;                        // final = cannot reassign
long big = 3_000_000_000L;              // underscores allowed, L suffix for long literals
int x = (int) big;                      // explicit narrowing cast: wraps silently
double avg = (double) 7 / 2;            // 3.5 ; 7 / 2 alone is 3 (int division)
String kind = switch (n % 3) {          // switch expression (Java 14+)
    case 0 -> "zero";
    case 1 -> "one";
    default -> "two";
};
System.out.println(x + " " + avg + " " + kind);  // -> -1294967296 3.5 two
```

Gotchas:
- Collections hold objects only: `List<int>` does not compile, use `List<Integer>`. Boxing and
  unboxing are automatic, but each boxed value is an object, so they are slower and use more memory.
- Unboxing `null` throws `NullPointerException`: `int v = map.get(k);` when `k` is missing.
- `Integer` values must be compared with `.equals()`, not `==` (see section 15).
- Integer overflow wraps around silently (defined behavior, no exception).
- Use `boolean` for conditions: `if (count)` does not compile, write `if (count != 0)`.

**Compared to C++ / Python**

| | C++ | Java | Python |
|---|---|---|---|
| Integer sizes | `int` usually 32, `long long` 64 | `int` 32, `long` 64 (fixed by spec) | `int` unbounded |
| Overflow | signed overflow is **undefined behavior** | wraps (two's complement), defined | never overflows |
| Containers of primitives | `vector<int>` (no boxing) | `List<Integer>` (boxed), use `int[]` for speed | everything is an object |
| Type inference | `auto` | `var` (locals only) | dynamic typing |
| Truthiness | ints/pointers convert to bool | only `boolean` | `0`, `""`, `[]`, `None` are falsy |

---

## 2. Arrays

Arrays have fixed length, are zero-initialized (`0`, `false`, `'\u0000'`, `null` for objects), and know
their length (`a.length`, a field, not a method).

```java
int[] a = new int[5];                 // [0,0,0,0,0]
int[] b = {3, 1, 2};
int[][] grid = new int[3][4];         // 3 rows x 4 cols, all zero
int[][] jagged = new int[3][];        // rows are null until assigned
jagged[0] = new int[]{1, 2};

Arrays.fill(a, -1);                   // [-1,-1,-1,-1,-1]
long[][] dp = new long[3][4];
for (long[] row : dp) Arrays.fill(row, Long.MAX_VALUE);   // fill a 2D array row by row

int[] copy = b.clone();                       // shallow copy, O(n)
int[] bigger = Arrays.copyOf(b, 5);           // [3,1,2,0,0]
int[] part = Arrays.copyOfRange(b, 1, 3);     // [1,2]  (from inclusive, to exclusive)
System.arraycopy(b, 0, a, 0, 3);              // a = [3,1,2,-1,-1]

System.out.println(Arrays.toString(a));        // -> [3, 1, 2, -1, -1]
System.out.println(Arrays.deepToString(grid)); // -> [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]
System.out.println(Arrays.equals(b, copy));    // -> true  (b.equals(copy) would be false: identity)
System.out.println(jagged[0].length + " " + grid[0].length);  // -> 2 4
```

Gotchas:
- `Arrays.fill(dp, new int[m])` puts **the same row object** in every slot. Allocate each row.
- `clone()` on a 2D array copies only the outer array; the rows are shared. Deep copy:
  `int[][] c = new int[n][]; for (int i = 0; i < n; i++) c[i] = g[i].clone();`
- `a.equals(b)` and `a == b` on arrays compare identity. Use `Arrays.equals` / `Arrays.deepEquals`.
- `System.out.println(a)` prints something like `[I@1b6d3586`. Use `Arrays.toString`.
- `Arrays.asList(intArray)` gives a `List<int[]>` with one element, not a list of ints.
- Array index out of range throws `ArrayIndexOutOfBoundsException` (C++ would silently read garbage).

**Compared to C++ / Python**

| Task | C++ | Java | Python |
|---|---|---|---|
| n zeros | `vector<int> a(n);` | `int[] a = new int[n];` | `a = [0] * n` |
| n x m grid | `vector<vector<int>> g(n, vector<int>(m));` | `new int[n][m]` | `[[0] * m for _ in range(n)]` (**not** `[[0]*m]*n`, which aliases rows) |
| fill | `fill(a.begin(), a.end(), -1)` | `Arrays.fill(a, -1)` | `a = [-1] * n` |
| copy | `auto b = a;` (deep copy of the vector) | `a.clone()` (shallow) | `a[:]` / `a.copy()` (shallow) |
| bounds | `a[i]` unchecked, `a.at(i)` checked | always checked | checked; negative indices wrap from the end |

---

## 3. Lists, stacks, queues, deques

### ArrayList (dynamic array)

```java
List<Integer> list = new ArrayList<>();
list.add(5); list.add(7); list.add(9);   // amortized O(1) append
list.add(0, 1);                           // insert at index: O(n)
int first = list.get(0);                  // O(1)
list.set(1, 6);                           // O(1)
list.remove(Integer.valueOf(7));          // removes the VALUE 7: O(n)
list.remove(list.size() - 1);             // removes by INDEX (last): O(1)
System.out.println(list + " " + first);   // -> [1, 6] 1
System.out.println(list.contains(6) + " " + list.indexOf(6));  // -> true 1  (both O(n))

List<Integer> fixed = List.of(1, 2, 3);           // immutable; add/set throw
List<Integer> mutable = new ArrayList<>(fixed);   // mutable copy
List<List<Integer>> result = new ArrayList<>();
result.add(new ArrayList<>(mutable));             // copy before storing (backtracking!)
System.out.println(result);                       // -> [[1, 2, 3]]
```

Gotchas:
- `list.remove(int)` removes by **index**, `list.remove(Object)` removes by **value**. With a
  `List<Integer>`, `list.remove(3)` removes index 3. Write `list.remove(Integer.valueOf(3))` for the value.
- `List.of(...)` and `Arrays.asList(...)` are not freely mutable: `List.of` is fully immutable;
  `Arrays.asList` is fixed-size (you can `set` but not `add`/`remove`) and backed by the array.
- `List.of` rejects `null` elements.
- Removing during a for-each loop throws `ConcurrentModificationException`. Use `list.removeIf(...)`
  or an explicit `Iterator` with `it.remove()`.
- `LinkedList.get(i)` is O(n). Use `ArrayList` for indexing and `ArrayDeque` for queue/stack work.

### Stack, queue, deque: use `ArrayDeque`

```java
Deque<Integer> stack = new ArrayDeque<>();
stack.push(1); stack.push(2); stack.push(3);   // push = addFirst
System.out.println(stack.peek() + " " + stack.pop() + " " + stack);  // -> 3 3 [2, 1]

Queue<Integer> queue = new ArrayDeque<>();
queue.offer(1); queue.offer(2);                // offer = addLast
System.out.println(queue.poll() + " " + queue.peek());  // -> 1 2

Deque<Integer> dq = new ArrayDeque<>();
dq.offerLast(1); dq.offerLast(2); dq.offerFirst(0);     // [0, 1, 2]
System.out.println(dq.peekFirst() + " " + dq.peekLast() + " " + dq.pollLast());  // -> 0 2 2
System.out.println(new ArrayDeque<Integer>().poll());   // -> null  (empty: null, no exception)
```

| Operation | Throws on empty / full | Returns special value |
|---|---|---|
| insert | `add`, `addFirst`, `addLast`, `push` | `offer`, `offerFirst`, `offerLast` |
| remove | `remove`, `removeFirst`, `removeLast`, `pop` | `poll`, `pollFirst`, `pollLast` (return `null`) |
| examine | `element`, `getFirst`, `getLast` | `peek`, `peekFirst`, `peekLast` (return `null`) |

Gotchas:
- Don't use `java.util.Stack`. It extends `Vector` (synchronized, slower), and iterating or printing it
  goes bottom to top. `ArrayDeque` used as a stack iterates top to bottom.
- `ArrayDeque` does **not** allow `null` elements (`NullPointerException`). `LinkedList` does.
- `peek()` returns `null` on an empty deque. If you then unbox it to `int`, you get an NPE.
  Check `isEmpty()` first.
- A monotonic deque for a sliding window stores **indices**, so you can drop indices that have
  left the window: `while (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();`

**Compared to C++ / Python**

| | C++ | Java | Python |
|---|---|---|---|
| dynamic array | `vector<int>`: `push_back`, `pop_back`, `back()` | `ArrayList`: `add`, `remove(size()-1)`, `get(size()-1)` | `list`: `append`, `pop()`, `a[-1]` |
| stack | `stack<int>`: `push`, `top`, `pop()` **returns void** | `ArrayDeque`: `push`, `peek`, `pop()` returns the value | `list`: `append`, `a[-1]`, `pop()` |
| queue | `queue<int>`: `push`, `front`, `pop` | `ArrayDeque`: `offer`, `peek`, `poll` | `collections.deque`: `append`, `d[0]`, `popleft()` |
| empty access | UB (`top()` on empty stack) | `peek` -> `null`, `pop`/`remove` throw | `IndexError` |
| front removal trap | `vector::erase(begin())` O(n) | `ArrayList.remove(0)` O(n) | `list.pop(0)` O(n) |

---

## 4. HashMap / HashSet and keys

```java
Map<String, Integer> freq = new HashMap<>();
for (String w : "a b a c a".split(" ")) freq.merge(w, 1, Integer::sum);   // counting
System.out.println(freq.get("a") + " " + freq.getOrDefault("z", 0));    // -> 3 0
System.out.println(freq.get("z"));                                        // -> null

Map<Integer, List<Integer>> groups = new HashMap<>();
groups.computeIfAbsent(1, k -> new ArrayList<>()).add(10);   // multimap append
groups.computeIfAbsent(1, k -> new ArrayList<>()).add(11);
System.out.println(groups);                                   // -> {1=[10, 11]}

freq.putIfAbsent("b", 100);            // no-op: "b" exists
freq.put("c", freq.get("c") - 1);      // c -> 0
if (freq.get("c") == 0) freq.remove("c");   // fine here: compares against an int literal, so it unboxes

for (Map.Entry<String, Integer> e : freq.entrySet())   // iterate key and value
    System.out.print(e.getKey() + "=" + e.getValue() + " ");
System.out.println();

Set<Integer> seen = new HashSet<>();
System.out.println(seen.add(5) + " " + seen.add(5) + " " + seen.contains(5));  // -> true false true
```

Decrement-and-remove in one line (`merge` removes the entry when the function returns `null`):

```java
Map<Character, Integer> window = new HashMap<>(Map.of('a', 1, 'b', 2));
window.merge('a', -1, (oldV, d) -> oldV + d == 0 ? null : oldV + d);
window.merge('b', -1, (oldV, d) -> oldV + d == 0 ? null : oldV + d);
System.out.println(window);    // -> {b=1}
```

### Keys: what works and what doesn't

A key needs correct `equals` and `hashCode`. `String`, wrappers, `List<Integer>`, and records all
work. **Arrays don't**: they use identity hashing.

```java
Map<int[], Integer> bad = new HashMap<>();
bad.put(new int[]{1, 2}, 1);
System.out.println(bad.containsKey(new int[]{1, 2}));   // -> false  (identity!)

record Cell(int r, int c) {}                             // equals/hashCode generated
Set<Cell> cells = new HashSet<>();
cells.add(new Cell(1, 2));
System.out.println(cells.contains(new Cell(1, 2)));     // -> true

Set<List<Integer>> pairs = new HashSet<>();
pairs.add(List.of(1, 2));
System.out.println(pairs.contains(Arrays.asList(1, 2)));  // -> true (List equality is by content)

long key = ((long) 7 << 32) | (3 & 0xffffffffL);          // pack two ints into one long (fastest)
int hi = (int) (key >> 32), lo = (int) key;
System.out.println(hi + " " + lo);                        // -> 7 3

int rows = 1000, cols = 1000, r = 5, c = 9;
int id = r * cols + c;                                    // grid cell -> int id
System.out.println(id / cols + " " + id % cols);          // -> 5 9

char[] chs = "eat".toCharArray(); Arrays.sort(chs);
String anagramKey = new String(chs);                      // canonical key for grouping anagrams
System.out.println(anagramKey);                           // -> aet
```

Gotchas:
- `HashMap` iteration order is **unspecified**. Use `LinkedHashMap` for insertion order or
  `TreeMap` for sorted order.
- Never mutate an object while it is a key in a map or set (its hash changes and you can't find it).
- Complexity: expected O(1). Since Java 8 a bucket with many collisions turns into a red-black tree, so
  the worst case is O(log n) per operation when keys are `Comparable`, otherwise O(n).
- For small fixed alphabets, `int[26]` counts (`cnt[c - 'a']++`) are faster and simpler than a map.
  Compare two count arrays with `Arrays.equals`.
- `map.get(k) == map.get(j)` on `Integer` values compares references (wrong above 127). Use `.equals`.

**Compared to C++ / Python**

| | C++ | Java | Python |
|---|---|---|---|
| read missing key | `m[k]` **inserts** a default 0 | `get` -> `null`; `getOrDefault(k, 0)` | `d[k]` raises `KeyError`; `d.get(k, 0)` |
| count | `m[k]++` | `m.merge(k, 1, Integer::sum)` | `d[k] = d.get(k, 0) + 1`, `Counter`, `defaultdict(int)` |
| multimap append | `m[k].push_back(v)` | `computeIfAbsent(k, x -> new ArrayList<>()).add(v)` | `defaultdict(list)[k].append(v)` |
| pair/tuple key | `map<pair<int,int>,int>` works; `unordered_map<pair<int,int>,int>` needs a custom hash | `record`, `List.of(a, b)`, or packed `long` | `(a, b)` tuple works; `list` is unhashable |
| membership | `m.count(k)` / `m.find(k) != m.end()` (`contains` is C++20) | `containsKey(k)` | `k in d` |

---

## 5. Strings, chars, StringBuilder

`String` is **immutable**. Every "modification" makes a new string. Build strings with `StringBuilder`.

```java
String s = "hello world";
System.out.println(s.length() + " " + s.charAt(4));        // -> 11 o
System.out.println(s.substring(6) + "|" + s.substring(0, 5));  // -> world|hello  [begin, end)
System.out.println(s.indexOf('o') + " " + s.lastIndexOf("o") + " " + s.indexOf("xyz"));  // -> 4 7 -1
System.out.println(s.contains("lo w") + " " + s.startsWith("he") + " " + s.endsWith("ld"));
System.out.println("b".compareTo("abc") + " " + "abc".equals("ab" + "c"));  // -> 1 true
System.out.println(String.join("-", List.of("a", "b", "c")) + " " + "ab".repeat(3));  // -> a-b-c ababab
System.out.println("  x y  ".trim() + "|" + "Hi".toUpperCase() + "|" + "a,b".replace(",", ";"));

char[] cs = s.toCharArray();          // O(n) copy; mutate freely
cs[0] = 'H';
String back = new String(cs);         // or String.valueOf(cs)
System.out.println(back);             // -> Hello world

StringBuilder sb = new StringBuilder();
for (int i = 0; i < 3; i++) sb.append(i).append(',');   // amortized O(1) per char appended
sb.setLength(sb.length() - 1);        // drop the last char: O(1)  (deleteCharAt(len-1) also O(1))
sb.insert(0, '[').append(']');        // insert at front: O(n)
System.out.println(sb + " " + sb.reverse());   // -> [0,1,2] ]2,1,0[   (reverse mutates sb)
sb.setCharAt(0, '#');
System.out.println(sb.toString());    // -> #2,1,0[
```

### char and int conversion

```java
char c = 'c';
int idx = c - 'a';                    // 2      (char arithmetic promotes to int)
char next = (char) ('a' + 3);         // 'd'    (cast back required)
int digit = '7' - '0';                // 7
char d = (char) ('0' + 5);            // '5'
c++;                                  // OK: compound ops cast implicitly ('d')
// c = c + 1;                         // compile error: int -> char needs a cast
System.out.println(idx + " " + next + " " + digit + " " + d + " " + c + " " + (int) 'A');  // -> 2 d 7 5 d 65
System.out.println(Character.isDigit('5') + " " + Character.isLetter('x') + " "
        + Character.isLetterOrDigit('_') + " " + Character.toUpperCase('q'));  // -> true true false Q
System.out.println(Integer.parseInt("-42") + Integer.parseInt("101", 2) + " " + Integer.toString(5, 2));  // -> -37 101
System.out.println(String.valueOf(123).length() + " " + ('a' + 'b') + " " + "" + 'a' + 'b');  // -> 3 195 ab
```

### Splitting and parsing

```java
System.out.println(Arrays.toString("a,b,,c,,".split(",")));      // -> [a, b, , c]   trailing empties dropped
System.out.println(Arrays.toString("a,b,,c,,".split(",", -1)));  // -> [a, b, , c, , ]  keep them
System.out.println(Arrays.toString("  two   spaces ".trim().split("\\s+")));  // -> [two, spaces]
System.out.println(Arrays.toString("1.2.3".split("\\.")));       // -> [1, 2, 3]  ('.' is a regex!)
System.out.println(Arrays.toString("a|b".split("\\|")));         // -> [a, b]
```

Gotchas:
- `==` on strings compares references. Always use `s.equals(t)`. (Literals are interned, so
  `"ab" == "ab"` is often `true`, which hides the bug until strings come from input or concatenation.)
- `s += x` in a loop is O(n) per step, so O(n^2) total. Use `StringBuilder`.
- `substring` copies (O(k)) since Java 7u6. Comparing substrings in a loop costs O(k) each time.
  Pass indices around instead.
- `split` takes a **regex**: escape `. | * + ? ( ) [ ] { } \ ^ $`.
- `replace` is literal. `replaceAll` and `replaceFirst` take a regex.
- `charAt` on a `StringBuilder` is O(1). `sb.toString()` is O(n), so don't call it in a loop.
- `sb.equals(other)` compares identity. Compare with `sb.toString().equals(...)` or `sb.compareTo(other)` (Java 11+).
- `'a' + 'b'` is the int 195. `"" + 'a' + 'b'` is `"ab"`.
- `s.chars()` gives an `IntStream`: `s.chars().filter(Character::isDigit).count()`.

**Compared to C++ / Python**

| | C++ | Java | Python |
|---|---|---|---|
| mutability | `std::string` mutable | `String` immutable, `StringBuilder` mutable | `str` immutable |
| append char | `s += c` / `s.push_back(c)` amortized O(1) | `sb.append(c)` | build a `list` then `''.join(parts)` |
| substring | `s.substr(pos, LEN)` (**length**, not end), O(k) | `s.substring(begin, END)` O(k) | `s[a:b]` O(k) |
| equality | `==` compares contents | `.equals` (`==` is identity) | `==` contents |
| char to int | `c - 'a'` | `c - 'a'` | `ord(c) - ord('a')` |
| int to char | `char('a' + i)` | `(char) ('a' + i)` | `chr(ord('a') + i)` |
| parse int | `stoi(s)` | `Integer.parseInt(s)` | `int(s)` |
| split | no builtin (use `stringstream` / `getline`) | `split(regex)` | `s.split()` (whitespace) / `s.split(',')` (literal) |

---

## 6. Sorting and comparators

```java
int[] a = {5, 2, 9, 1};
Arrays.sort(a);                                  // primitives: dual-pivot quicksort, ascending
Arrays.sort(a, 1, 3);                            // sort the range [1, 3) only
System.out.println(Arrays.toString(a));          // -> [1, 2, 5, 9]

Integer[] boxed = {5, 2, 9, 1};
Arrays.sort(boxed, Collections.reverseOrder());  // descending needs boxed objects
System.out.println(Arrays.toString(boxed));      // -> [9, 5, 2, 1]

int[] desc = Arrays.stream(a).boxed().sorted(Collections.reverseOrder())
                   .mapToInt(Integer::intValue).toArray();   // int[] descending (or sort then reverse)
System.out.println(Arrays.toString(desc));       // -> [9, 5, 2, 1]

int[][] intervals = {{3, 4}, {1, 5}, {1, 2}};
Arrays.sort(intervals, (p, q) -> p[0] != q[0] ? Integer.compare(p[0], q[0])
                                              : Integer.compare(p[1], q[1]));
System.out.println(Arrays.deepToString(intervals));   // -> [[1, 2], [1, 5], [3, 4]]
Arrays.sort(intervals, Comparator.comparingInt(p -> p[1]));   // by end only
System.out.println(Arrays.deepToString(intervals));   // -> [[1, 2], [3, 4], [1, 5]]

List<String> words = new ArrayList<>(List.of("bb", "a", "ccc", "dd"));
words.sort(Comparator.comparingInt(String::length).thenComparing(Comparator.reverseOrder()));
System.out.println(words);                       // -> [a, dd, bb, ccc]
Collections.sort(words);                         // natural order, same as words.sort(null)
System.out.println(words);                       // -> [a, bb, ccc, dd]
words.sort(Comparator.comparing((String w) -> w.length()).reversed());  // explicit type needed before .reversed()
System.out.println(words);                       // -> [ccc, bb, dd, a]  (stable: bb before dd kept)
```

### Comparator rules

- A comparator returns negative if `a` comes first, 0 if they are equal, positive if `b` comes first.
- **Use `Integer.compare(a, b)`, not `a - b`.** `a - b` overflows for large values of opposite sign:
  `Integer.MIN_VALUE - 1` is positive, so the order flips.
- It must be consistent: transitive, and `sgn(cmp(a,b)) == -sgn(cmp(b,a))`. If not, TimSort may throw
  `IllegalArgumentException: Comparison method violates its general contract!`
- `Comparator.comparing(x -> ...).reversed()` often fails to compile because the lambda's parameter type
  gets inferred as `Object`. Write `(String w) -> ...`, or use `comparingInt(String::length).reversed()`.
- In `TreeSet`/`TreeMap`, a comparator that returns 0 means "same element", so the second one is
  **dropped**. Break ties (for example by index) when equal keys must coexist.

### Stability

- `Arrays.sort(int[])` (any primitive array): dual-pivot quicksort. Not stable, but equal primitives
  can't be told apart, so it doesn't matter. Since JDK 14 it falls back to heapsort on bad inputs, so
  the worst case is O(n log n).
- `Arrays.sort(Object[])`, `Collections.sort`, `List.sort`: TimSort, **stable**, O(n log n) worst case,
  close to O(n) on nearly sorted input. Uses O(n) extra memory.

**Compared to C++ / Python**

| | C++ | Java | Python |
|---|---|---|---|
| sort ascending | `sort(v.begin(), v.end())` (introsort, unstable) | `Arrays.sort(a)` / `list.sort(null)` | `a.sort()` / `sorted(a)` (TimSort, stable) |
| stable sort | `stable_sort` | objects: always stable | always stable |
| descending | `sort(v.rbegin(), v.rend())` or `greater<int>()` | `Collections.reverseOrder()` (boxed only) | `reverse=True` (still stable) |
| comparator | `bool less(a, b)`, must be a strict weak ordering (`<`, **never** `<=`; violating it is UB) | `int compare(a, b)` returning sign | `key=` function; `functools.cmp_to_key(cmp)` for pairwise |
| multi-key | `tie(a.x, a.y) < tie(b.x, b.y)` | `comparingInt(...).thenComparingInt(...)` | `key=lambda p: (p[0], -p[1])` |

---

## 7. Heaps (PriorityQueue)

`PriorityQueue` is a binary **min**-heap by default.

```java
PriorityQueue<Integer> minHeap = new PriorityQueue<>();
PriorityQueue<Integer> maxHeap = new PriorityQueue<>(Collections.reverseOrder());
for (int x : new int[]{5, 1, 8, 3}) { minHeap.offer(x); maxHeap.offer(x); }   // O(log n) each
System.out.println(minHeap.peek() + " " + maxHeap.peek());   // -> 1 8   peek is O(1)
System.out.println(minHeap.poll() + " " + minHeap.poll());   // -> 1 3   poll is O(log n)

// heap of arrays: {dist, node}; compare with Integer.compare to avoid overflow
PriorityQueue<int[]> pq = new PriorityQueue<>((p, q) -> Integer.compare(p[0], q[0]));
pq.offer(new int[]{7, 2}); pq.offer(new int[]{3, 5});
System.out.println(pq.poll()[1]);                              // -> 5

// top-k largest: keep a min-heap of size k, O(n log k)
int k = 2;
PriorityQueue<Integer> topK = new PriorityQueue<>();
for (int x : new int[]{4, 1, 7, 3, 9}) {
    topK.offer(x);
    if (topK.size() > k) topK.poll();
}
System.out.println(topK.peek());                               // -> 7  (k-th largest)

PriorityQueue<Integer> heapified = new PriorityQueue<>(List.of(4, 1, 3));  // builds the heap in O(n) from a collection
System.out.println(heapified.peek());                          // -> 1
```

### Lazy deletion (no decrease-key)

`PriorityQueue` has no decrease-key, and `remove(Object)` is O(n). The standard workaround: push a
new entry and skip stale ones when you pop them.

```java
// Dijkstra core: skip entries whose distance is outdated
int n = 4;
List<List<int[]>> adj = new ArrayList<>();
for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
int[][] edges = {{0, 1, 4}, {0, 2, 1}, {2, 1, 2}, {1, 3, 1}};
for (int[] e : edges) adj.get(e[0]).add(new int[]{e[1], e[2]});

long[] dist = new long[n];
Arrays.fill(dist, Long.MAX_VALUE);
dist[0] = 0;
PriorityQueue<long[]> heap = new PriorityQueue<>((p, q) -> Long.compare(p[0], q[0]));
heap.offer(new long[]{0, 0});
while (!heap.isEmpty()) {
    long[] top = heap.poll();
    long d = top[0]; int u = (int) top[1];
    if (d > dist[u]) continue;                 // stale entry: lazy deletion
    for (int[] e : adj.get(u)) {
        if (d + e[1] < dist[e[0]]) {
            dist[e[0]] = d + e[1];
            heap.offer(new long[]{dist[e[0]], e[0]});
        }
    }
}
System.out.println(Arrays.toString(dist));     // -> [0, 3, 1, 4]
```

Gotchas:
- Iterating over a `PriorityQueue` (or printing it) does **not** give sorted order. Only repeated
  `poll()` does.
- `(a, b) -> b - a` as a max-heap comparator overflows for extreme values. Use
  `Collections.reverseOrder()` or `(a, b) -> Integer.compare(b, a)`.
- Don't mutate an element's priority field while it's in the heap. Remove it and re-insert it, or use lazy deletion.
- `new PriorityQueue<>(k, comparator)`: the first argument is the initial capacity, not a bound.
- When you need deletion by value plus min/max, a `TreeMap<value, count>` is often simpler (section 8).
- Two heaps (running median): max-heap `lo` and min-heap `hi`, with `lo.size() == hi.size()` or one larger.

**Compared to C++ / Python**

| | C++ | Java | Python |
|---|---|---|---|
| default | `priority_queue<int>` is a **max**-heap | `PriorityQueue` is a **min**-heap | `heapq` on a list is a **min**-heap |
| other order | `priority_queue<int, vector<int>, greater<int>>` | `new PriorityQueue<>(Collections.reverseOrder())` | push `-x` |
| custom order | comparator `cmp(a,b)` true = a has **lower** priority (inverted!) | comparator: negative = a comes out first | push tuples `(key, tiebreak, item)` |
| top / pop | `top()`, `pop()` (void) | `peek()`, `poll()` (returns it) | `h[0]`, `heappop(h)` |
| heapify | constructor from range, O(n) | `new PriorityQueue<>(collection)`, O(n) | `heapify(list)`, O(n) |
| ties | fine | fine | tuples compare the next field; unorderable items raise `TypeError`, so add a counter |

---

## 8. Ordered maps and sets (TreeMap / TreeSet)

Red-black trees: sorted keys, O(log n) insert/delete/search, plus neighbor queries.
This is Java's answer to C++ `std::set`/`std::map`, and something Python lacks in its standard library.

```java
TreeSet<Integer> ts = new TreeSet<>(List.of(10, 20, 30, 40));
System.out.println(ts.ceiling(25) + " " + ts.floor(25));   // -> 30 20   (>= x, <= x)
System.out.println(ts.higher(30) + " " + ts.lower(30));    // -> 40 20   (> x, < x)
System.out.println(ts.ceiling(41));                         // -> null    (none)
System.out.println(ts.first() + " " + ts.last());           // -> 10 40   (throw if empty)
System.out.println(ts.pollFirst() + " " + ts);              // -> 10 [20, 30, 40]
System.out.println(ts.headSet(30) + " " + ts.tailSet(30) + " " + ts.subSet(20, 40));
// -> [20] [30, 40] [20, 30]    head: < x, tail: >= x, sub: [from, to)
System.out.println(ts.descendingSet());                     // -> [40, 30, 20]

TreeMap<Integer, String> tm = new TreeMap<>();
tm.put(5, "five"); tm.put(1, "one"); tm.put(9, "nine");
Map.Entry<Integer, String> fe = tm.floorEntry(6);           // largest key <= 6
System.out.println(fe.getKey() + "=" + fe.getValue());     // -> 5=five
System.out.println(tm.firstKey() + " " + tm.lastEntry().getValue() + " " + tm.ceilingKey(6));  // -> 1 nine 9
System.out.println(tm.headMap(5) + " " + tm.headMap(5, true));  // -> {1=one} {1=one, 5=five}
System.out.println(tm.firstEntry() + " " + new TreeMap<Integer, Integer>().firstEntry());  // -> 1=one null
```

### Multiset with TreeMap counts

Java has no multiset. Store `value -> count`:

```java
TreeMap<Integer, Integer> ms = new TreeMap<>();
for (int x : new int[]{3, 1, 3, 2}) ms.merge(x, 1, Integer::sum);
// remove ONE copy of 3
if (ms.merge(3, -1, Integer::sum) == 0) ms.remove(3);
System.out.println(ms + " min=" + ms.firstKey() + " max=" + ms.lastKey());   // -> {1=1, 2=1, 3=1} min=1 max=3
```

The `== 0` here is safe because it compares an `Integer` with an `int` literal, so it unboxes.

Gotchas:
- `first()`/`last()`/`firstKey()` throw `NoSuchElementException` when empty. `firstEntry()`,
  `pollFirst()`, `ceiling()` and the like return `null`. Check for `null` before unboxing.
- `headSet`, `tailSet`, `subMap` and friends return **views** in O(1), but `.size()` on a view is
  **O(k)** (it walks the elements). A TreeSet can't answer "how many elements are < x" in O(log n).
  Use a Fenwick tree (BIT) or coordinate compression for rank queries.
- No index access: there's no `ts.get(i)`.
- With a custom comparator, elements that compare equal count as duplicates (see section 6).
- Iteration is in sorted order: `for (int x : ts)`, `for (var e : tm.entrySet())`.

**Compared to C++ / Python**

| Query | C++ `set<int> s` | Java `TreeSet<Integer> ts` | Python (stdlib has none) |
|---|---|---|---|
| first >= x | `*s.lower_bound(x)` (check `!= end()`) | `ts.ceiling(x)` (null if none) | `SortedList`: `sl[sl.bisect_left(x)]` |
| first > x | `*s.upper_bound(x)` | `ts.higher(x)` | `sl[sl.bisect_right(x)]` |
| last <= x | `*prev(s.upper_bound(x))` (check `!= begin()`) | `ts.floor(x)` | `sl[sl.bisect_right(x) - 1]` |
| last < x | `*prev(s.lower_bound(x))` | `ts.lower(x)` | `sl[sl.bisect_left(x) - 1]` |
| min / max | `*s.begin()`, `*s.rbegin()` | `first()`, `last()` | `sl[0]`, `sl[-1]` |
| multiset | `multiset<int>`; `erase(x)` removes **all** copies, `erase(s.find(x))` removes one | `TreeMap<Integer,Integer>` counts | `SortedList` allows duplicates |
| rank | not in std (pb_ds `order_of_key` is GCC-only) | not available (view `size()` is O(k)) | `sl.bisect_left(x)` O(log n) |

`SortedList` comes from the third-party `sortedcontainers` package. LeetCode has it, but in a
Google interview, mention that you'd use it, or use `bisect.insort` (O(n) insert) on a plain list.

---

## 9. Recursion, backtracking, memoization

```java
import java.util.*;

public class Backtrack {
    static List<List<Integer>> res = new ArrayList<>();

    static void subsets(int[] nums, int start, List<Integer> path) {
        res.add(new ArrayList<>(path));              // COPY the path; it keeps changing
        for (int i = start; i < nums.length; i++) {
            path.add(nums[i]);                       // choose
            subsets(nums, i + 1, path);              // explore
            path.remove(path.size() - 1);            // un-choose (by INDEX)
        }
    }

    static long[] memo;
    static long fib(int n) {                         // top-down DP with a sentinel array
        if (n < 2) return n;
        if (memo[n] != -1) return memo[n];
        return memo[n] = fib(n - 1) + fib(n - 2);
    }

    static Map<Long, Integer> cache = new HashMap<>();
    static int gridPaths(int r, int c) {             // multi-arg state -> packed long key
        if (r == 0 || c == 0) return 1;
        long key = ((long) r << 32) | c;
        Integer hit = cache.get(key);
        if (hit != null) return hit;
        int v = gridPaths(r - 1, c) + gridPaths(r, c - 1);
        cache.put(key, v);
        return v;
    }

    public static void main(String[] args) {
        subsets(new int[]{1, 2, 3}, 0, new ArrayList<>());
        System.out.println(res.size() + " " + res);  // -> 8 [[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]]
        memo = new long[91];
        Arrays.fill(memo, -1);
        System.out.println(fib(90));                 // -> 2880067194370816120
        System.out.println(gridPaths(10, 10));       // -> 184756
    }
}
```

Gotchas:
- **Stack depth**: the default thread stack is usually 512 KB to 1 MB. That's enough for roughly
  10^4 frames, but recursion 10^5 deep (DFS on a path graph, a linked list) can throw
  `StackOverflowError`. Fixes: rewrite it iteratively with an explicit `ArrayDeque`, or run the
  work in a thread with a big stack:
  `Thread t = new Thread(null, () -> solve(), "big", 1 << 27); t.start(); t.join();`
- Lambdas capture only **effectively final** locals. To mutate a counter from a lambda or inner class,
  use a field, an `int[] box = {0}`, or an `AtomicInteger`.
- A lambda can't easily call itself. Write recursive helpers as methods. Pass shared state as
  parameters or keep it in fields (and reset the fields between test cases!).
- `static` fields keep their values across LeetCode test cases. Use instance fields, or re-initialize.
- Memoize with `HashMap<Integer, Integer>`: `cache.get` returns `Integer`. Compare it with `null`
  first, and don't unbox it straight into `int`.
- When the state space is dense (`n <= 1000`, `k <= 1000`), a `long[][]` memo filled with -1 is
  much faster than a `HashMap`.

**Compared to C++ / Python**

| | C++ | Java | Python |
|---|---|---|---|
| depth limit | ~8 MB main stack on Linux/macOS, ~10^5-10^6 frames | ~512 KB-1 MB, ~10^4 frames | **1000** by default (`sys.setrecursionlimit`), and the C stack can still crash |
| memo | `vector<long long> memo(n, -1)` / `unordered_map` | `long[]` + `Arrays.fill` / `HashMap` | `@functools.cache` / `@lru_cache(None)` |
| recursive lambda | `function<int(int)> f = [&](int x){...}` | not practical, use a method | nested `def` works (use `nonlocal` to rebind) |
| path copy | `res.push_back(path)` copies | `new ArrayList<>(path)` | `res.append(path[:])` |

---

## 10. Graph representation and traversal

```java
int n = 5;
int[][] edges = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}};

List<List<Integer>> adj = new ArrayList<>();
for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
for (int[] e : edges) { adj.get(e[0]).add(e[1]); adj.get(e[1]).add(e[0]); }  // undirected

// BFS shortest path (unweighted)
int[] dist = new int[n];
Arrays.fill(dist, -1);
Deque<Integer> q = new ArrayDeque<>();
q.offer(0); dist[0] = 0;                        // mark when ENQUEUED, not when dequeued
while (!q.isEmpty()) {
    int u = q.poll();
    for (int v : adj.get(u)) if (dist[v] == -1) { dist[v] = dist[u] + 1; q.offer(v); }
}
System.out.println(Arrays.toString(dist));      // -> [0, 1, 1, 2, 3]

// Grid BFS with direction arrays
int[][] grid = {{0, 0, 1}, {1, 0, 1}, {0, 0, 0}};
int R = grid.length, C = grid[0].length;
int[][] DIRS = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
int[][] d = new int[R][C];
for (int[] row : d) Arrays.fill(row, -1);
Deque<int[]> gq = new ArrayDeque<>();
gq.offer(new int[]{0, 0}); d[0][0] = 0;
while (!gq.isEmpty()) {
    int[] cur = gq.poll();
    for (int[] dir : DIRS) {
        int nr = cur[0] + dir[0], nc = cur[1] + dir[1];
        if (nr < 0 || nr >= R || nc < 0 || nc >= C || grid[nr][nc] == 1 || d[nr][nc] != -1) continue;
        d[nr][nc] = d[cur[0]][cur[1]] + 1;
        gq.offer(new int[]{nr, nc});
    }
}
System.out.println(d[2][2]);                    // -> 4

// Topological sort (Kahn) on a directed graph
int[][] dag = {{0, 1}, {0, 2}, {1, 3}, {2, 3}};
List<Integer>[] g = new ArrayList[4];           // generic array: unchecked warning, works
for (int i = 0; i < 4; i++) g[i] = new ArrayList<>();
int[] indeg = new int[4];
for (int[] e : dag) { g[e[0]].add(e[1]); indeg[e[1]]++; }
Deque<Integer> kq = new ArrayDeque<>();
for (int i = 0; i < 4; i++) if (indeg[i] == 0) kq.offer(i);
List<Integer> order = new ArrayList<>();
while (!kq.isEmpty()) {
    int u = kq.poll(); order.add(u);
    for (int v : g[u]) if (--indeg[v] == 0) kq.offer(v);
}
System.out.println(order + (order.size() == 4 ? " (DAG)" : " (cycle)"));   // -> [0, 1, 2, 3] (DAG)
```

### Union-Find (DSU)

```java
static class DSU {
    int[] parent, size;
    int components;
    DSU(int n) {
        parent = new int[n]; size = new int[n]; components = n;
        for (int i = 0; i < n; i++) { parent[i] = i; size[i] = 1; }
    }
    int find(int x) {                       // iterative path halving: no recursion depth issue
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    }
    boolean union(int a, int b) {
        int ra = find(a), rb = find(b);
        if (ra == rb) return false;
        if (size[ra] < size[rb]) { int t = ra; ra = rb; rb = t; }
        parent[rb] = ra; size[ra] += size[rb]; components--;
        return true;
    }
}
```

Gotchas:
- `new ArrayList<Integer>[n]` doesn't compile (no generic array creation). `new ArrayList[n]` with
  a raw type works, with an unchecked warning. `List<List<Integer>>` avoids the warning.
- `int[]` as a BFS state is fine in a queue, but not as a `HashSet` key (identity hashing). Use a
  `boolean[][] visited`, or encode the state as `r * C + c`.
- Recursive DFS on 10^5 nodes can overflow the stack (section 9). Use an explicit stack.
- For a weighted graph, store `int[]{to, weight}` in the adjacency list. Use `long` for distances
  when the sum could pass about 2.1e9.

**Compared to C++ / Python**

| | C++ | Java | Python |
|---|---|---|---|
| adjacency list | `vector<vector<int>> adj(n);` | `List<List<Integer>>` + loop to fill | `adj = [[] for _ in range(n)]` / `defaultdict(list)` |
| weighted edge | `vector<vector<pair<int,int>>>` | `List<List<int[]>>` | list of tuples |
| queue | `queue<int>` | `ArrayDeque<Integer>` | `deque` |
| visited set of pairs | `set<pair<int,int>>` | `boolean[][]` / encoded int | `set()` of tuples |

---

## 11. Bit manipulation

```java
int x = 0b10110;                                    // 22
System.out.println(Integer.bitCount(x));            // -> 3       popcount
System.out.println(Integer.numberOfTrailingZeros(x) + " " + Integer.numberOfLeadingZeros(x));  // -> 1 27
System.out.println(Integer.highestOneBit(x) + " " + Integer.lowestOneBit(x) + " " + (x & -x));   // -> 16 2 2
System.out.println(Integer.toBinaryString(x) + " " + (31 - Integer.numberOfLeadingZeros(x)));   // -> 10110 4 (floor log2)
System.out.println(((x >> 2) & 1) + " " + (x | (1 << 0)) + " " + (x & ~(1 << 1)) + " " + (x ^ (1 << 4)));  // -> 1 23 20 6
System.out.println((x & (x - 1)) + " " + Long.bitCount(-1L) + " " + Integer.numberOfTrailingZeros(0));  // -> 20 64 32

// shifts
System.out.println((-8 >> 1) + " " + (-8 >>> 1));   // -> -4 2147483644    >> keeps sign, >>> fills with 0
System.out.println((1 << 31) + " " + (1 << 32) + " " + (1L << 32));  // -> -2147483648 1 4294967296
// the shift count is taken mod 32 for int (mod 64 for long): 1 << 32 == 1 !

// iterate all subsets of n items, and all submasks of a mask
int n = 3, full = (1 << n) - 1;
int subsetCount = 0;
for (int mask = 0; mask <= full; mask++) subsetCount++;
int mask = 0b101, sub = mask, subCount = 0;
while (sub > 0) { subCount++; sub = (sub - 1) & mask; }   // non-empty submasks: 101, 100, 001
System.out.println(subsetCount + " " + subCount);         // -> 8 3

BitSet bs = new BitSet();
bs.set(3); bs.set(10);
System.out.println(bs.cardinality() + " " + bs.nextSetBit(4) + " " + bs.get(3));  // -> 2 10 true
```

Gotchas:
- Use `>>>` (unsigned shift) when you treat an int as 32 raw bits, for example when counting bits by
  shifting in a loop. With `>>`, a negative number never reaches 0 and the loop runs forever.
- `1 << k` is an int. For k >= 31 you need `1L << k`. `1 << 32 == 1` and `1 << 31` is negative.
- `&`, `|` and `^` have **lower precedence than `==`**: `x & 1 == 0` doesn't compile in Java
  (`int & boolean`). Write `(x & 1) == 0`.
- Mix `long` and `int` masks with care: `long m = 1 << 40;` is wrong (the shift happens in int).
- Java has no unsigned int type. Helpers: `Integer.toUnsignedLong(x)`, `Integer.compareUnsigned`,
  `Integer.divideUnsigned`, and `x & 0xffffffffL`.

**Compared to C++ / Python**

| | C++ | Java | Python |
|---|---|---|---|
| popcount | `__builtin_popcount(x)` / `__builtin_popcountll` (GCC/Clang; `std::popcount` is C++20) | `Integer.bitCount`, `Long.bitCount` | `x.bit_count()` (3.10+), `bin(x).count('1')` |
| trailing zeros | `__builtin_ctz(x)`, **undefined for 0** | `Integer.numberOfTrailingZeros(0) == 32` | `(x & -x).bit_length() - 1` |
| bit length | `32 - __builtin_clz(x)` (UB for 0) | `32 - Integer.numberOfLeadingZeros(x)` | `x.bit_length()` |
| logical right shift | cast to `unsigned` and use `>>` | `>>>` | no fixed width; mask with `& 0xFFFFFFFF` first |
| negative numbers | two's complement in fixed width | two's complement in fixed width | conceptually infinite ones: `-1 >> 5 == -1`, `~x == -x - 1`; use `x & mask` to get 32-bit |
| big shifts | shift >= width is **UB** | shift count is masked (mod 32/64) | arbitrary: `1 << 100` works |
| bitset | `bitset<N>` (compile-time size) | `BitSet` (grows) / `long[]` | int as bitset |

---

## 12. Numeric limits, overflow, modulo, math

```java
System.out.println(Integer.MAX_VALUE + 1);                  // -> -2147483648   (wraps silently)
System.out.println(Integer.MAX_VALUE + 1L);                 // -> 2147483648    (promoted to long)
int a = 100_000, b = 100_000;
long wrong = a * b;                                         // multiplied as int, overflowed, then widened
long right = (long) a * b;                                  // cast BEFORE multiplying
System.out.println(wrong + " " + right);                    // -> 1410065408 10000000000

int lo = 2_000_000_000, hi = 2_100_000_000;
int midSafe = lo + (hi - lo) / 2;                            // (lo + hi) / 2 would overflow
int midShift = (lo + hi) >>> 1;                              // also correct for non-negative lo, hi
System.out.println(midSafe + " " + midShift);                // -> 2050000000 2050000000

System.out.println(-7 / 2 + " " + -7 % 2 + " " + 7 % -2);    // -> -3 -1 1   truncates toward zero
System.out.println(Math.floorDiv(-7, 2) + " " + Math.floorMod(-7, 2) + " " + Math.floorMod(-7, 3));  // -> -4 1 2
int MOD = 1_000_000_007;
long prod = (long) 999_999_999 * 999_999_999 % MOD;         // keep values < MOD, multiply in long
int sub = (int) (((3L - 5) % MOD + MOD) % MOD);              // safe modular subtraction
System.out.println(prod + " " + sub);                        // -> 64 1000000005

System.out.println(Math.abs(Integer.MIN_VALUE));             // -> -2147483648 (!) no positive counterpart
System.out.println(Math.max(3, 7) + " " + Math.min(-1L, 2L) + " " + Math.pow(2, 10));  // -> 7 -1 1024.0 (pow returns double)
System.out.println((long) Math.sqrt(1L << 62) + " " + (int) Math.ceil(7 / 2.0) + " " + (7 + 2 - 1) / 2);  // -> 2147483648 4 4

try { Math.addExact(Integer.MAX_VALUE, 1); }                 // addExact/multiplyExact/toIntExact throw on overflow
catch (ArithmeticException e) { System.out.println("overflow caught"); }

final int INF = Integer.MAX_VALUE / 2;                       // INF + INF still fits in int
final long LINF = Long.MAX_VALUE / 4;
System.out.println(INF + INF > 0);                           // -> true
System.out.println(0.1 + 0.2 == 0.3);                        // -> false  compare doubles with an epsilon
System.out.println(Double.compare(0.0, -0.0) + " " + (1.0 / 0) + " " + Double.isNaN(0.0 / 0));  // -> 1 Infinity true
```

### gcd / lcm / fast power (write them yourself; Java has no `Math.gcd`)

```java
static long gcd(long a, long b) { return b == 0 ? Math.abs(a) : gcd(b, a % b); }
static long lcm(long a, long b) { return a / gcd(a, b) * b; }          // divide first to limit overflow
static long modPow(long base, long exp, long mod) {
    long result = 1; base %= mod;
    while (exp > 0) {
        if ((exp & 1) == 1) result = result * base % mod;
        base = base * base % mod;
        exp >>= 1;
    }
    return result;
}
```

`java.math.BigInteger` has `gcd`, `modPow`, `modInverse`, and arbitrary precision. It's fine to use when
numbers really exceed 64 bits, but it's slow. `BigInteger.valueOf(12).gcd(BigInteger.valueOf(18))` is `6`.

Gotchas:
- `Integer.MAX_VALUE` as "infinity" plus anything overflows to a negative. Use `MAX_VALUE / 2`, or check
  `dist[u] != INF` before adding.
- `int` literals: `10_000_000_000` doesn't compile, you need `10_000_000_000L`.
- `Math.round(2.5) == 3` and `Math.round(-2.5) == -2` (it rounds half up). Casting `(int) 2.9` gives `2`, and `(int) -2.9` gives `-2`.
- `Math.sqrt` on big longs loses precision. Adjust afterwards:
  `long r = (long) Math.sqrt(n); while (r * r > n) r--; while ((r + 1) * (r + 1) <= n) r++;`
- `IntStream.sum()` returns an `int` and can overflow. Use `Arrays.stream(a).asLongStream().sum()`.

**Compared to C++ / Python**

| | C++ | Java | Python |
|---|---|---|---|
| `-7 / 2`, `-7 % 2` | `-3`, `-1` (truncate) | `-3`, `-1` (truncate) | `-7 // 2 == -4`, `-7 % 2 == 1` (floor) |
| floor-mod | `((a % m) + m) % m` | `Math.floorMod(a, m)` | `a % m` (already non-negative for m > 0) |
| max values | `INT_MAX`, `LLONG_MAX`, `numeric_limits<T>::max()` | `Integer.MAX_VALUE`, `Long.MAX_VALUE` | no limit; use `float('inf')` / `math.inf` |
| overflow | signed: UB; `int * int` overflows before widening | wraps; same `int * int` trap | none |
| gcd / lcm | `std::gcd`, `std::lcm` (`<numeric>`, C++17) | write it, or `BigInteger.gcd` | `math.gcd`, `math.lcm` (3.9+) |
| power mod | write it | write it / `BigInteger.modPow` | `pow(b, e, m)` built in |
| `abs(INT_MIN)` | UB | returns `INT_MIN` | fine |

---

## 13. Classes for design problems

### Nested classes and records

```java
static class Node {                      // static nested: doesn't hold a reference to the outer instance
    int key, val;
    Node prev, next;
    Node(int k, int v) { key = k; val = v; }
}

record Point(int x, int y) {             // Java 16+: immutable; equals/hashCode/toString generated
    int dist2() { return x * x + y * y; }
}
```

- Use `static class` for helper types inside `Solution` (Node, Edge, DSU). A non-static inner class
  carries a hidden pointer to the outer object, and you can't create it from a static method.
- A `record` makes a perfect hash key or tuple-like value. Its fields are final, and accessors are
  `p.x()`, not `p.x`.
- If you write your own key class, override **both** `equals(Object)` and `hashCode()`
  (`Objects.hash(a, b)`). Overriding only one breaks `HashMap`.

### LRU cache, two ways

```java
// 1) LinkedHashMap with access order: fine to mention; interviewers usually want version 2
static class LRUQuick<K, V> extends LinkedHashMap<K, V> {
    private final int cap;
    LRUQuick(int cap) { super(16, 0.75f, true); this.cap = cap; }   // true = access order
    @Override protected boolean removeEldestEntry(Map.Entry<K, V> eldest) { return size() > cap; }
}

// 2) HashMap + doubly linked list with sentinels: O(1) get and put
static class LRUCache {
    private static class Node { int key, val; Node prev, next; Node(int k, int v) { key = k; val = v; } }
    private final Map<Integer, Node> map = new HashMap<>();
    private final Node head = new Node(0, 0), tail = new Node(0, 0);   // sentinels: no null checks
    private final int cap;
    LRUCache(int cap) { this.cap = cap; head.next = tail; tail.prev = head; }

    private void unlink(Node n) { n.prev.next = n.next; n.next.prev = n.prev; }
    private void addFront(Node n) { n.next = head.next; n.prev = head; head.next.prev = n; head.next = n; }

    int get(int key) {
        Node n = map.get(key);
        if (n == null) return -1;
        unlink(n); addFront(n);
        return n.val;
    }
    void put(int key, int val) {
        Node n = map.get(key);
        if (n != null) { n.val = val; unlink(n); addFront(n); return; }
        if (map.size() == cap) { Node lru = tail.prev; unlink(lru); map.remove(lru.key); }
        n = new Node(key, val); map.put(key, n); addFront(n);
    }
}
```

### Iterators (flatten, peeking, zigzag)

```java
static class PeekingIterator implements Iterator<Integer> {
    private final Iterator<Integer> it;
    private Integer nextVal;                       // null means "nothing buffered / exhausted"
    PeekingIterator(Iterator<Integer> it) { this.it = it; nextVal = it.hasNext() ? it.next() : null; }
    Integer peek() { return nextVal; }
    @Override public boolean hasNext() { return nextVal != null; }
    @Override public Integer next() {
        if (nextVal == null) throw new NoSuchElementException();
        Integer v = nextVal;
        nextVal = it.hasNext() ? it.next() : null;
        return v;
    }
}

static class FlattenIterator implements Iterator<Integer> {   // flatten a List<List<Integer>>
    private final Iterator<List<Integer>> outer;
    private Iterator<Integer> inner = Collections.emptyIterator();
    FlattenIterator(List<List<Integer>> lists) { outer = lists.iterator(); }
    @Override public boolean hasNext() {
        while (!inner.hasNext() && outer.hasNext()) inner = outer.next().iterator();  // skip empty lists
        return inner.hasNext();
    }
    @Override public Integer next() {
        if (!hasNext()) throw new NoSuchElementException();
        return inner.next();
    }
}
```

Iterator contract: `hasNext()` must be idempotent (calling it twice changes nothing visible), and
`next()` without a next element throws `NoSuchElementException`. Do the "advance to the next real element"
work in `hasNext()`, as `FlattenIterator` does.

### Other design-problem tools
- `interface Shape { double area(); }` plus implementing classes, for OOP-style questions.
- Generics: `class Cache<K, V> { ... }`. Use `Map<K, V>` as the field type and `HashMap` as the implementation.
- Time-based designs (hit counter, rate limiter): `ArrayDeque<Integer>` of timestamps, or a
  `TreeMap<Integer, Integer>` for "count in [t - 300, t]".
- `Iterator<Integer> it = list.iterator(); while (it.hasNext()) if (bad(it.next())) it.remove();`
  is the safe way to remove while iterating.

**Compared to C++ / Python**

| | C++ | Java | Python |
|---|---|---|---|
| value class | `struct P { int x, y; };` + `operator<`/`==` | `record P(int x, int y)` | `@dataclass(frozen=True)` / `tuple` / `namedtuple` |
| LRU shortcut | `list<pair<int,int>>` + `unordered_map<int, list<...>::iterator>`, using `splice` | `LinkedHashMap(cap, 0.75f, true)` + `removeEldestEntry` | `OrderedDict` + `move_to_end` / `popitem(last=False)` |
| iterator protocol | `begin()`/`end()`, `operator++`/`*` | `hasNext()` / `next()` | `__iter__` / `__next__` raising `StopIteration` |
| memory | manual / RAII (`unique_ptr`) | garbage collected | garbage collected |

---

## 14. I/O and testing your code

In Google interviews you usually write a function in a shared doc and test it by hand. Locally, test
with a `main`:

```java
import java.util.*;

public class Check {
    static int maxSubarray(int[] a) {                   // Kadane
        int best = a[0], cur = a[0];
        for (int i = 1; i < a.length; i++) { cur = Math.max(a[i], cur + a[i]); best = Math.max(best, cur); }
        return best;
    }
    static void check(Object got, Object want) {
        boolean ok = Objects.equals(got, want);
        System.out.println((ok ? "PASS " : "FAIL ") + "got=" + got + " want=" + want);
    }
    public static void main(String[] args) {
        check(maxSubarray(new int[]{-2, 1, -3, 4, -1, 2, 1, -5, 4}), 6);
        check(maxSubarray(new int[]{-3}), -3);                 // edge: all negative, single element
        check(Arrays.toString(new int[]{1, 2}), "[1, 2]");     // compare arrays via toString or Arrays.equals
        assert maxSubarray(new int[]{5}) == 5 : "single";      // only checked with: java -ea Check.java
    }
}
```

Fast input/output (competitive-programming style, rarely needed in interviews):

```java
import java.io.*;
import java.util.*;

public class FastIO {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null && !line.isBlank()) {
            StringTokenizer st = new StringTokenizer(line);
            long sum = 0;
            while (st.hasMoreTokens()) sum += Long.parseLong(st.nextToken());
            out.append(sum).append('\n');
        }
        System.out.print(out);                         // one big print instead of many println calls
    }
}
```

Notes:
- `java File.java` compiles in memory and runs the **first** top-level class. That class must have `main`.
- `Scanner` is simple but slow (regex-based). Use `BufferedReader` for large inputs.
- Printing: `System.out.println(Arrays.toString(arr))`, `Arrays.deepToString(grid)`, and lists/maps
  print readably on their own.
- `System.out.printf("%d %.3f %s%n", 1, 2.0, "x")`, or `String.format(...)`.

**Compared to C++ / Python**

| | C++ | Java | Python |
|---|---|---|---|
| run one file | `clang++ -std=c++17 a.cpp && ./a.out` | `java A.java` | `python3 a.py` |
| fast input | `ios::sync_with_stdio(false); cin.tie(nullptr);` | `BufferedReader` + `StringTokenizer` | `sys.stdin.readline` / `sys.stdin.read().split()` |
| assert | `assert(x)` (disabled by `-DNDEBUG`) | `assert x;` (**disabled by default**, enable with `-ea`) | `assert x` (disabled by `-O`) |
| print container | write a loop | `Arrays.toString`, `list.toString()` | `print(lst)` |

---

## 15. Interview-day idioms and pitfalls checklist

### Idioms to have in muscle memory

```java
int[] nums = {3, 1, 4, 1, 5};
Map<Integer, Integer> cnt = new HashMap<>();
for (int v : nums) cnt.merge(v, 1, Integer::sum);                       // frequency count
int max = Arrays.stream(nums).max().getAsInt();                         // max of an array
long total = Arrays.stream(nums).asLongStream().sum();                  // sum without overflow
int[] prefix = new int[nums.length + 1];                                // prefix[i] = sum of nums[0..i)
for (int i = 0; i < nums.length; i++) prefix[i + 1] = prefix[i] + nums[i];
List<Integer> asList = Arrays.stream(nums).boxed().collect(Collectors.toList());   // int[] -> List<Integer>
int[] back = asList.stream().mapToInt(Integer::intValue).toArray();     // List<Integer> -> int[]
Integer[] boxedArr = asList.toArray(new Integer[0]);
List<Map.Entry<Integer, Integer>> byFreq = new ArrayList<>(cnt.entrySet());
byFreq.sort((e1, e2) -> e2.getValue().equals(e1.getValue())
        ? Integer.compare(e1.getKey(), e2.getKey())
        : Integer.compare(e2.getValue(), e1.getValue()));               // sort by freq desc, then key asc
Collections.reverse(asList);                                            // in-place reverse of a list
int i0 = 0, j0 = 2; int t = nums[i0]; nums[i0] = nums[j0]; nums[j0] = t; // swap in an array (no builtin)
System.out.println(max + " " + total + " " + prefix[5] + " " + byFreq.get(0) + " " + asList
        + " " + back.length + boxedArr.length + " " + Arrays.toString(nums));
// -> 5 14 14 1=2 [5, 1, 4, 1, 3] 55 [4, 1, 3, 1, 5]
```

### Pitfalls checklist

1. **`==` on objects.** `Integer a = 128, b = 128; a == b` is `false`, because only -128..127 are cached.
   The same goes for `String`, `Long`, and values from `map.get`. Use `.equals()`, or unbox to `int` first.
2. **Overflow.** `int * int` before you widen to `long`, `a - b` in comparators, `(lo + hi) / 2`,
   `INF + w`, and `IntStream.sum()`.
3. **`list.remove(i)` vs `list.remove(Integer.valueOf(v))`.**
4. **Unboxing null.** `int v = map.get(k)` for a missing key, `int top = deque.peek()` on an empty deque,
   and `treeSet.ceiling(x)` with no answer.
5. **`ConcurrentModificationException`.** Changing a collection's structure inside a for-each over it.
   Use `iterator.remove()`, `removeIf`, or collect the changes first. Changing values through
   `entry.setValue(v)` is allowed.
6. **Shared mutable rows.** `Arrays.fill(grid, row)`, or adding `path` to the results without copying it.
7. **Negative modulo.** `-1 % k == -1`. Use `Math.floorMod` or `((x % k) + k) % k` for circular indices
   and prefix-sum mods.
8. **`1 << 31` / `1 << 32`.** Use `1L << k` for masks of 31+ bits.
9. **Arrays as map keys.** Identity hashing. Use `record`, `List<Integer>`, `String`, or a packed `long`.
10. **Comparator returning 0 in a `TreeSet`.** It drops "duplicates". Add a tiebreaker.
11. **`Arrays.sort(int[], comparator)` doesn't exist.** Comparators need boxed or object arrays (`Integer[]`, `int[][]`).
12. **Static state across tests.** Reset fields at the start of the public method.
13. **`String.split` regex surprises.** `.`, `|` and trailing empty strings.
14. **Recursion depth.** About 10^4 frames is safe, 10^5 may not be.
15. **`PriorityQueue` iteration isn't sorted**, and `remove(Object)` is O(n).
16. **`char` arithmetic.** `c + 1` is an `int`. Cast it back with `(char)`.
17. **Integer division** where you wanted a double: `1 / 2 == 0`. Write `1.0 / 2`.
18. **`Math.abs(Integer.MIN_VALUE)` is negative.** Watch for it in hash-bucket and `abs` logic.

Before you say "done": check empty input, a single element, all duplicates, negative numbers,
`Integer.MAX_VALUE`/`MIN_VALUE` inputs, and an n large enough to cause overflow.
