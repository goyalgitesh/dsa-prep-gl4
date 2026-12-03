# Java 17 Library Functions and Their Complexities

This is a reference for the JDK methods used in the `02-concepts/` solutions. n = size of the collection,
k = size of the argument or range, L = string length. "Amortized" means averaged over a sequence of operations.
"Expected" means averaged over hash randomness or the input.

## Contents
1. [Arrays (`int[]`, `Object[]`) and `java.util.Arrays`](#1-arrays-and-javautilarrays)
2. [`ArrayList`](#2-arraylist)
3. [`LinkedList`](#3-linkedlist)
4. [`ArrayDeque` (stack / queue / deque)](#4-arraydeque-stack--queue--deque)
5. [`PriorityQueue` (binary heap)](#5-priorityqueue-binary-heap)
6. [`HashMap` / `HashSet` / `LinkedHashMap`](#6-hashmap--hashset--linkedhashmap)
7. [`TreeMap` / `TreeSet`](#7-treemap--treeset)
8. [`Collections` utility class](#8-collections-utility-class)
9. [Immutable factories and conversions](#9-immutable-factories-and-conversions)
10. [`String`](#10-string)
11. [`StringBuilder`](#11-stringbuilder)
12. [`Character`](#12-character)
13. [`Integer` / `Long` (parsing, bits, limits)](#13-integer--long)
14. [`Math`](#14-math)
15. [`BitSet`](#15-bitset)
16. [`BigInteger`](#16-biginteger)
17. [`Random` / `ThreadLocalRandom`](#17-random)
18. [Streams (used sparingly)](#18-streams)
19. [`Comparator`](#19-comparator)
20. [I/O](#20-io)
21. [Hash worst cases and amortization notes](#21-hash-worst-cases-and-amortization-notes)
22. [Complexity cheat table: C++ vs Java vs Python](#22-complexity-cheat-table-c-vs-java-vs-python)

---

## 1. Arrays and `java.util.Arrays`

| Function | What it does | Time | Notes |
|---|---|---|---|
| `new int[n]`, `new int[n][m]` | allocate, zero-filled | O(n), O(n*m) | objects start as `null`, `boolean` as `false` |
| `a.length` | length (a field) | O(1) | `s.length()` for String, `list.size()` for collections |
| `a[i]` | read/write | O(1) | bounds-checked: `ArrayIndexOutOfBoundsException` |
| `Arrays.sort(int[])` | ascending sort of primitives | O(n log n) | dual-pivot quicksort; heapsort fallback (JDK 14+) means O(n log n) worst case; not stable (doesn't matter for primitives) |
| `Arrays.sort(a, from, to)` | sort the range `[from, to)` | O(k log k) | |
| `Arrays.sort(T[], cmp)` | sort objects | O(n log n) | TimSort, **stable**, O(n) extra memory, about O(n) on nearly sorted input. No comparator overload for `int[]` |
| `Arrays.binarySearch(a, x)` | search a sorted array | O(log n) | returns **any** matching index, or `-(insertionPoint) - 1` |
| `Arrays.binarySearch(a, from, to, x)` | same, on a range | O(log k) | |
| `Arrays.fill(a, v)` / `fill(a, from, to, v)` | set every element | O(n) | 1D only: loop over the rows of a 2D array |
| `Arrays.copyOf(a, newLen)` | copy, truncate or zero-pad | O(newLen) | |
| `Arrays.copyOfRange(a, from, to)` | copy `[from, to)` | O(k) | |
| `a.clone()` | shallow copy | O(n) | 2D: copies only the row references |
| `System.arraycopy(src, sp, dst, dp, len)` | bulk copy, handles overlap | O(len) | |
| `Arrays.equals(a, b)` / `deepEquals` | compare contents | O(n) | `a.equals(b)` is identity |
| `Arrays.hashCode(a)` / `deepHashCode` | hash by contents | O(n) | handy if you write a wrapper key class |
| `Arrays.toString(a)` / `deepToString` | printable form | O(n) | |
| `Arrays.asList(T...)` | fixed-size list view of an object array | O(1) | `set` OK, `add`/`remove` throw. `asList(int[])` gives `List<int[]>` |
| `Arrays.stream(a)` | `IntStream` / `LongStream` / `Stream<T>` | O(1) to create | see section 18 |
| `Arrays.parallelPrefix(a, op)` | in-place inclusive prefix scan | O(n) | `Arrays.parallelPrefix(a, Integer::sum)` |
| `Arrays.setAll(a, i -> f(i))` | fill by index | O(n) | |

## 2. `ArrayList`

| Function | What it does | Time | Notes |
|---|---|---|---|
| `add(x)` | append | **amortized O(1)** | grows by about 1.5x. A single add can cost O(n) |
| `add(i, x)` | insert at index | O(n - i) | shifts the tail |
| `get(i)` / `set(i, x)` | random access | O(1) | |
| `remove(int i)` | remove by **index** | O(n - i) | `remove(size() - 1)` is O(1) |
| `remove(Object o)` | remove first equal **value** | O(n) | `list.remove(Integer.valueOf(v))` |
| `size()` / `isEmpty()` | | O(1) | |
| `contains(o)` / `indexOf(o)` / `lastIndexOf(o)` | linear search | O(n) | |
| `clear()` | | O(n) | nulls out the slots |
| `addAll(coll)` | append all | O(k) amortized | |
| `subList(a, b)` | **view** of `[a, b)` | O(1) | changing the parent's structure invalidates it. `subList(a, b).clear()` removes a range in O(n) |
| `sort(cmp)` / `sort(null)` | TimSort | O(n log n) | stable |
| `removeIf(pred)` | bulk remove | O(n) | safe while iterating |
| `toArray(new T[0])` | to an array | O(n) | for `int[]`, use `stream().mapToInt(Integer::intValue).toArray()` |
| `iterator()` / for-each | | O(1) per step | a structural change during iteration throws `ConcurrentModificationException` |
| `new ArrayList<>(coll)` | copy | O(k) | |
| `ensureCapacity(n)` / `new ArrayList<>(n)` | pre-size | O(n) | avoids regrowth |

## 3. `LinkedList`

Doubly linked. Implements both `List` and `Deque`. You rarely want it, because `ArrayDeque` is faster for
deque operations and `ArrayList` for indexing.

| Function | Time | Notes |
|---|---|---|
| `addFirst/addLast/pollFirst/pollLast/peekFirst/peekLast` | O(1) | allows `null` (unlike `ArrayDeque`) |
| `get(i)` / `set(i)` / `add(i, x)` / `remove(i)` | **O(n)** | walks from the nearer end |
| `listIterator().add/remove` | O(1) at the cursor | the only way to get O(1) middle inserts |
| `contains` / `remove(Object)` | O(n) | |

## 4. `ArrayDeque` (stack / queue / deque)

Circular resizable array. Use it as both your stack and your queue.

| Function | What it does | Time | Notes |
|---|---|---|---|
| `push(x)` / `addFirst(x)` / `offerFirst(x)` | insert at the front | amortized O(1) | `null` throws NPE |
| `offer(x)` / `add(x)` / `addLast(x)` / `offerLast(x)` | insert at the back | amortized O(1) | |
| `pop()` / `removeFirst()` | remove the front | O(1) | throws `NoSuchElementException` if empty |
| `poll()` / `pollFirst()` / `pollLast()` | remove the front/back | O(1) | `null` if empty |
| `peek()` / `peekFirst()` / `peekLast()` | look at the front/back | O(1) | `null` if empty |
| `getFirst()` / `getLast()` / `element()` | look | O(1) | throws if empty |
| `size()` / `isEmpty()` | | O(1) | |
| `contains(o)` / `remove(o)` | | O(n) | |
| `iterator()` / `descendingIterator()` | front to back / back to front | O(1) per step | as a stack, iteration goes top to bottom |
| no `get(i)` | | | use an `ArrayList`, or a `int[]` with head/tail indices, if you need indexing |

Stack via `push/pop/peek` works at the **first** end. Queue via `offer/poll/peek` adds at the last end and removes from the first.
Don't mix `push` and `offer` on one deque unless you mean to.

## 5. `PriorityQueue` (binary heap)

| Function | What it does | Time | Notes |
|---|---|---|---|
| `new PriorityQueue<>()` | min-heap, natural order | O(1) | |
| `new PriorityQueue<>(cmp)` / `(Collections.reverseOrder())` | custom order / max-heap | O(1) | |
| `new PriorityQueue<>(collection)` | heapify | **O(n)** | `addAll` instead is O(n log n) |
| `offer(x)` / `add(x)` | insert | O(log n) | `null` throws |
| `poll()` | remove the min | O(log n) | `null` if empty. `remove()` throws |
| `peek()` | min | O(1) | `null` if empty. `element()` throws |
| `remove(Object o)` | remove an arbitrary element | **O(n)** | linear search plus O(log n) sift. Prefer lazy deletion |
| `contains(o)` | | O(n) | |
| `size()` / `isEmpty()` / `clear()` | | O(1) / O(1) / O(n) | |
| iteration / `toString()` | | O(n) | **not sorted** (internal array order) |

No decrease-key: push a new entry and skip stale ones on `poll` (Dijkstra pattern), or use a `TreeSet`/`TreeMap` with
removable entries.

## 6. `HashMap` / `HashSet` / `LinkedHashMap`

`HashSet` is a `HashMap` with dummy values, so the costs are the same.

| Function | What it does | Time | Notes |
|---|---|---|---|
| `put(k, v)` | insert/overwrite, returns the old value or `null` | expected O(1) | amortized: resizing doubles the table when it's 75% full (O(n) once) |
| `get(k)` | value or `null` | expected O(1) | unboxing `null` throws NPE |
| `getOrDefault(k, d)` | value or default | expected O(1) | doesn't insert |
| `containsKey(k)` / `containsValue(v)` | | expected O(1) / **O(n)** | |
| `remove(k)` | | expected O(1) | |
| `merge(k, v, f)` | `put(k, v)` if absent, else `put(k, f(old, v))`. Removes the entry if `f` returns `null` | expected O(1) | `merge(k, 1, Integer::sum)` counts |
| `putIfAbsent(k, v)` | | expected O(1) | |
| `computeIfAbsent(k, fn)` | get, or create and insert | expected O(1) + fn | multimap: `computeIfAbsent(k, x -> new ArrayList<>()).add(v)`. Don't modify the same map inside `fn` |
| `compute(k, (key, old) -> ...)` / `computeIfPresent` | | expected O(1) | returning `null` removes the entry |
| `keySet()` / `values()` / `entrySet()` | **views** | O(1) to get, O(capacity + n) to iterate | iteration order unspecified |
| `entrySet().removeIf(...)` | bulk remove | O(n) | |
| `size()` / `isEmpty()` | | O(1) | |
| `clear()` | | O(capacity) | |
| `new HashMap<>(cap)` | pre-size | O(cap) | sets the table size, not the count limit |
| `HashSet.add(x)` | returns `false` if already present | expected O(1) | the idiom `if (!seen.add(x)) ...` |
| `LinkedHashMap` | same costs, keeps insertion order | expected O(1) | `new LinkedHashMap<>(16, 0.75f, true)` = access order. Override `removeEldestEntry` for an LRU |

## 7. `TreeMap` / `TreeSet`

Red-black tree. Keys must be `Comparable` or you must give a `Comparator`. `null` keys aren't allowed.

| Function (TreeMap / TreeSet) | What it does | Time | Notes |
|---|---|---|---|
| `put` / `get` / `containsKey` / `remove` (map), `add` / `contains` / `remove` (set) | | O(log n) | |
| `firstKey()` / `lastKey()`, `first()` / `last()` | min / max | O(log n) | **throws** `NoSuchElementException` if empty |
| `firstEntry()` / `lastEntry()` | min / max entry | O(log n) | `null` if empty |
| `pollFirstEntry()` / `pollLastEntry()`, `pollFirst()` / `pollLast()` | remove and return min / max | O(log n) | `null` if empty |
| `ceilingKey(x)` / `ceiling(x)` | smallest `>= x` | O(log n) | `null` if none (this is `lower_bound`) |
| `higherKey(x)` / `higher(x)` | smallest `> x` | O(log n) | `null` if none (this is `upper_bound`) |
| `floorKey(x)` / `floor(x)` | largest `<= x` | O(log n) | `null` if none |
| `lowerKey(x)` / `lower(x)` | largest `< x` | O(log n) | `null` if none |
| `ceilingEntry` / `floorEntry` / `higherEntry` / `lowerEntry` | entry versions | O(log n) | |
| `headMap(x)` / `headSet(x)` | view of keys `< x` (`headMap(x, true)`: `<= x`) | O(1) to create | **`size()` on a view is O(k)** |
| `tailMap(x)` / `tailSet(x)` | view of keys `>= x` (`tailMap(x, false)`: `> x`) | O(1) | same |
| `subMap(a, b)` / `subSet(a, b)` | view of `[a, b)` | O(1) | iterating the view: O(log n + k) |
| `descendingMap()` / `descendingSet()` / `descendingKeySet()` | reversed view | O(1) | |
| iteration (`keySet`, `entrySet`, for-each) | sorted order | O(n) total | |
| `size()` | | O(1) for the whole tree | |
| no `get(i)` / rank | | | k-th element or "count < x" needs a Fenwick tree, a segment tree, or a sorted array + binary search |

Multiset idiom: `TreeMap<Integer, Integer> cnt`. Add with `cnt.merge(x, 1, Integer::sum)`. Remove one with
`if (cnt.merge(x, -1, Integer::sum) == 0) cnt.remove(x);`.

## 8. `Collections` utility class

| Function | What it does | Time | Notes |
|---|---|---|---|
| `Collections.sort(list)` / `sort(list, cmp)` | stable sort | O(n log n) | same as `list.sort` |
| `Collections.reverse(list)` | in-place reverse | O(n) | |
| `Collections.swap(list, i, j)` | | O(1) for ArrayList | |
| `Collections.rotate(list, d)` | rotate **right** by `d` (negative = left) | O(n) | |
| `Collections.shuffle(list, rnd)` | Fisher-Yates | O(n) | |
| `Collections.max(coll)` / `min(coll)` / with a comparator | | O(n) | throws on an empty collection |
| `Collections.frequency(coll, o)` | count equal elements | O(n) | |
| `Collections.binarySearch(list, key)` | sorted-list search | O(log n) for `ArrayList` | same return convention as `Arrays.binarySearch` |
| `Collections.reverseOrder()` / `reverseOrder(cmp)` | reversed comparator | O(1) | |
| `Collections.nCopies(n, v)` | immutable list of n copies | O(1) | `new ArrayList<>(Collections.nCopies(n, 0))` gives a mutable list of zeros |
| `Collections.emptyList()` / `emptyIterator()` / `singletonList(x)` | immutable helpers | O(1) | |
| `Collections.unmodifiableList(list)` | read-only **view** | O(1) | the underlying list can still change |
| `Collections.addAll(coll, a, b, c)` | add several | O(k) | |

## 9. Immutable factories and conversions

| Expression | Result | Time | Notes |
|---|---|---|---|
| `List.of(a, b, ...)` / `Set.of(...)` / `Map.of(k1, v1, ...)` | immutable | O(k) | `null` rejected. `Set.of`/`Map.of` reject duplicates. `Map.of` takes at most 10 pairs (use `Map.ofEntries` beyond that) |
| `List.copyOf(coll)` | immutable copy | O(n) | |
| `new ArrayList<>(List.of(...))` | mutable list | O(k) | the usual way to get a mutable literal |
| `Arrays.stream(intArr).boxed().collect(Collectors.toList())` | `int[]` to `List<Integer>` | O(n) | `.toList()` (Java 16+) returns an unmodifiable list |
| `list.stream().mapToInt(Integer::intValue).toArray()` | `List<Integer>` to `int[]` | O(n) | |
| `list.toArray(new Integer[0])` | `List<Integer>` to `Integer[]` | O(n) | |
| `s.toCharArray()` / `new String(chars)` / `String.valueOf(chars)` | `String` and `char[]` | O(L) | |
| `String.valueOf(x)` / `Integer.toString(x)` / `"" + x` | number to string | O(digits) | |

## 10. `String`

Immutable. `charAt` is O(1). Any method that returns a new string costs O(length of the result).

| Function | What it does | Time | Notes |
|---|---|---|---|
| `length()` | | O(1) | |
| `charAt(i)` | | O(1) | throws `StringIndexOutOfBoundsException` |
| `substring(b)` / `substring(b, e)` | copy of `[b, e)` | **O(e - b)** | copies since Java 7u6 |
| `equals(t)` / `equalsIgnoreCase(t)` | content equality | O(L) | `==` is identity |
| `compareTo(t)` | lexicographic by UTF-16 code unit | O(min L) | returns a difference of chars or of lengths |
| `hashCode()` | | O(L) first time, then cached | |
| `indexOf(ch or str[, from])` / `lastIndexOf` | find | O(L) for a char, **O(L * m) worst case** for a substring | not KMP |
| `contains(t)` / `startsWith(p)` / `endsWith(p)` | | O(L*m) / O(m) / O(m) | |
| `toCharArray()` | | O(L) | |
| `chars()` | `IntStream` of the chars | O(L) to consume | |
| `split(regex)` / `split(regex, -1)` | tokenize | O(L) plus regex cost | regex! Trailing empties dropped unless the limit is -1 |
| `String.join(sep, items)` | | O(total) | |
| `trim()` / `strip()` | remove leading/trailing whitespace | O(L) | `strip` is Unicode-aware (11+) |
| `isEmpty()` / `isBlank()` | | O(1) / O(L) | `isBlank` is 11+ |
| `toLowerCase()` / `toUpperCase()` | | O(L) | |
| `replace(old, new)` | literal replace-all | O(L) | |
| `replaceAll(regex, repl)` | regex replace-all | O(L) plus regex cost | |
| `repeat(n)` | | O(L * n) | 11+ |
| `String.valueOf(x)` | to string | O(digits) | |
| `String.format(...)` | | slow-ish | |
| `regionMatches(off, other, ooff, len)` | compare a region without a substring | O(len) | |
| `intern()` | | O(L) | never needed in interviews |
| `+` / `+=` | new string | O(L1 + L2) | O(n^2) in loops: use `StringBuilder` |

## 11. `StringBuilder`

| Function | What it does | Time | Notes |
|---|---|---|---|
| `append(x)` | append char/int/string/... | amortized O(len(x)) | |
| `insert(i, x)` | | O(L) | `insert(0, c)` in a loop is O(n^2): append, then `reverse()` |
| `charAt(i)` / `setCharAt(i, c)` | | O(1) | |
| `deleteCharAt(i)` | | O(L - i) | the last char is O(1) |
| `delete(a, b)` | remove `[a, b)` | O(L - a) | |
| `setLength(n)` | truncate (or pad with `'\0'`) | O(1) to truncate | backtracking: `sb.setLength(prevLen)` |
| `length()` | | O(1) | |
| `reverse()` | in place | O(L) | returns `this` |
| `toString()` | snapshot | O(L) | don't call it inside a loop |
| `indexOf(str)` | | O(L*m) | |
| `compareTo(other)` | lexicographic | O(L) | Java 11+. `equals` is identity |
| `replace(a, b, str)` | | O(L) | |

## 12. `Character`

All O(1).

| Function | Notes |
|---|---|
| `Character.isDigit(c)` / `isLetter(c)` / `isLetterOrDigit(c)` / `isAlphabetic(cp)` | Unicode-aware (`isDigit` also accepts non-ASCII digits) |
| `Character.isUpperCase(c)` / `isLowerCase(c)` / `isWhitespace(c)` | |
| `Character.toUpperCase(c)` / `toLowerCase(c)` | return `char` |
| `Character.getNumericValue(c)` | `'7'` gives 7, `'a'` gives 10 (!). Prefer `c - '0'` for digits |
| `Character.forDigit(d, radix)` / `Character.digit(c, radix)` | digit and char in any base |
| `(char) (c + 1)`, `c - 'a'`, `(int) c` | arithmetic. The result is `int` until you cast |

## 13. `Integer` / `Long`

`Long` has the same methods with `long`, and the bit methods count 64 bits.

| Function | What it does | Time | Notes |
|---|---|---|---|
| `Integer.MAX_VALUE` / `MIN_VALUE` | 2^31 - 1 / -2^31 | | `Long.MAX_VALUE` = 2^63 - 1 |
| `Integer.parseInt(s)` / `parseInt(s, radix)` | parse | O(L) | `NumberFormatException` on bad input or overflow |
| `Integer.valueOf(x)` | box (cached for -128..127) | O(1) | |
| `Integer.toString(x)` / `toString(x, radix)` / `toBinaryString(x)` / `toHexString(x)` | format | O(digits) | `toBinaryString(-1)` gives 32 ones (two's complement) |
| `Integer.compare(a, b)` | sign of a - b without overflow | O(1) | use it in comparators |
| `Integer.sum(a, b)` / `max` / `min` | method refs for `merge`/`reduce` | O(1) | `Integer::sum` |
| `Integer.bitCount(x)` | popcount | O(1) | |
| `Integer.numberOfTrailingZeros(x)` | ctz | O(1) | 32 for x = 0 |
| `Integer.numberOfLeadingZeros(x)` | clz | O(1) | 32 for x = 0. floor(log2 x) = `31 - nlz(x)` |
| `Integer.highestOneBit(x)` / `lowestOneBit(x)` | isolate a bit | O(1) | `lowestOneBit(x) == (x & -x)` |
| `Integer.reverse(x)` / `reverseBytes(x)` / `rotateLeft(x, k)` / `rotateRight` | | O(1) | |
| `Integer.signum(x)` | -1 / 0 / 1 | O(1) | |
| `Integer.toUnsignedLong(x)` / `compareUnsigned` / `divideUnsigned` / `remainderUnsigned` | unsigned helpers | O(1) | |
| `x.intValue()` / `x.equals(y)` | unbox / value compare | O(1) | `==` on two `Integer`s compares references |

## 14. `Math`

| Function | What it does | Time | Notes |
|---|---|---|---|
| `Math.max(a, b)` / `min(a, b)` | | O(1) | exactly two arguments. Overloads for int/long/double |
| `Math.abs(x)` | | O(1) | `abs(Integer.MIN_VALUE)` is negative. `Math.absExact` (15+) throws instead |
| `Math.floorDiv(a, b)` / `floorMod(a, b)` | floor division / non-negative mod (for b > 0) | O(1) | Python-style `//` and `%` |
| `Math.addExact` / `subtractExact` / `multiplyExact` / `negateExact` / `toIntExact` | overflow-checked arithmetic | O(1) | throw `ArithmeticException` |
| `Math.pow(a, b)` | double power | O(1) | inexact for big ints. Write an integer fast power |
| `Math.sqrt(x)` / `cbrt(x)` | double | O(1) | for an integer sqrt, correct with `while (r*r > n) r--` |
| `Math.ceil` / `floor` / `round` / `rint` | | O(1) | `round` returns `long` for a double. Round half up: `round(-2.5) == -2` |
| `Math.log(x)` / `log10(x)` | natural / base-10 log | O(1) | log2: `Math.log(x) / Math.log(2)` (imprecise; prefer bit tricks) |
| `Math.hypot(x, y)` | sqrt(x^2 + y^2) without overflow | O(1) | |
| `Math.random()` | `[0, 1)` double | O(1) | can't be seeded |
| no `Math.gcd` | | | write `gcd`, or use `BigInteger.gcd` |

## 15. `BitSet`

| Function | What it does | Time | Notes |
|---|---|---|---|
| `new BitSet(n)` | n bits, all false | O(n / 64) | grows automatically |
| `set(i)` / `clear(i)` / `flip(i)` / `get(i)` | | O(1) | `set(a, b)` sets the range `[a, b)` |
| `cardinality()` | popcount | O(n / 64) | |
| `nextSetBit(i)` / `nextClearBit(i)` / `previousSetBit(i)` | scan | O(n / 64) worst case | iterate: `for (int i = bs.nextSetBit(0); i >= 0; i = bs.nextSetBit(i + 1))` |
| `and(o)` / `or(o)` / `xor(o)` / `andNot(o)` | in-place bitwise | O(n / 64) | word-parallel: "bitset speedup" |
| `length()` / `size()` | highest set bit + 1 / allocated bits | O(1)-ish | |

For masks of 64 bits or fewer, a plain `long` is faster and simpler.

## 16. `BigInteger`

Rarely needed in interviews. Mention it for "numbers beyond 64 bits".

| Function | Time | Notes |
|---|---|---|
| `BigInteger.valueOf(long)` / `new BigInteger(String)` | O(digits) | |
| `add` / `subtract` | O(digits) | immutable: `a = a.add(b)` |
| `multiply` | between O(d log d) and O(d^2) | Karatsuba/Toom-Cook for large d |
| `mod` / `divide` / `pow(int)` / `modPow(e, m)` / `modInverse(m)` / `gcd` | polynomial in digits | |
| `compareTo` / `equals` / `signum` / `bitLength` / `bitCount` | O(digits) | |

## 17. Random

| Function | What it does | Notes |
|---|---|---|
| `new Random()` / `new Random(seed)` | generator | seed it for reproducible tests |
| `rnd.nextInt(n)` | uniform in `[0, n)` | O(1), unbiased (unlike `abs(nextInt()) % n`) |
| `rnd.nextInt(a, b)` | uniform in `[a, b)` | Java 17+ (`RandomGenerator`) |
| `rnd.nextLong()` / `nextDouble()` / `nextBoolean()` | | `nextDouble` in `[0, 1)` |
| `ThreadLocalRandom.current().nextInt(a, b)` | `[a, b)` | can't be seeded |
| `Collections.shuffle(list, rnd)` | O(n) Fisher-Yates | no shuffle for arrays. Write a Fisher-Yates loop |

## 18. Streams

Convenient, but slower than loops (boxing, lambda overhead). Use them for one-liners, not hot loops.

| Expression | Result | Time | Notes |
|---|---|---|---|
| `Arrays.stream(a).sum()` | `int` sum | O(n) | **overflows**: use `.asLongStream().sum()` |
| `Arrays.stream(a).max().getAsInt()` / `min()` | | O(n) | `getAsInt` throws on an empty array |
| `IntStream.range(0, n)` / `rangeClosed(1, n)` | index stream | O(n) | |
| `stream.filter(p).count()` | count | O(n) | returns `long` |
| `stream.boxed().collect(Collectors.toList())` | to a list | O(n) | |
| `stream.collect(Collectors.groupingBy(f))` | `Map<K, List<T>>` | O(n) | `groupingBy(f, Collectors.counting())` gives counts |
| `stream.sorted()` / `sorted(cmp)` | | O(n log n) | |
| `stream.distinct()` | | O(n) expected | |
| `stream.mapToObj(...)` / `map` / `mapToInt` | transform | O(n) | |
| `String.valueOf(...)` + `Collectors.joining(",")` | join | O(total) | |

## 19. `Comparator`

| Expression | Meaning |
|---|---|
| `(a, b) -> Integer.compare(a[0], b[0])` | by the first field, overflow-safe |
| `Comparator.comparingInt(a -> a[0])` | same |
| `.thenComparingInt(a -> a[1])` | tie-break |
| `.reversed()` | reverse the whole chain (lambdas may need explicit parameter types) |
| `Comparator.comparing(f, Comparator.reverseOrder())` | reverse only this key |
| `Comparator.naturalOrder()` / `reverseOrder()` / `Collections.reverseOrder()` | |
| `Map.Entry.comparingByValue()` / `comparingByKey()` | for sorting `entrySet` lists |
| `Comparator.nullsFirst(cmp)` | puts `null`s first |

## 20. I/O

| API | Use | Notes |
|---|---|---|
| `System.out.println(x)` / `print` / `printf("%d%n", x)` | output | each `println` flushes. Collect large output in a `StringBuilder` |
| `new BufferedReader(new InputStreamReader(System.in))` + `readLine()` | fast line input | returns `null` at EOF |
| `new StringTokenizer(line)` / `line.split("\\s+")` | tokenize | `StringTokenizer` is faster |
| `new Scanner(System.in)` + `nextInt()` | simple input | slow (regex) |
| `new PrintWriter(new BufferedWriter(new OutputStreamWriter(System.out)))` | fast output | remember to `flush()` |
| `java File.java` | single-file run (JDK 11+) | `java -ea File.java` enables `assert` |

## 21. Hash worst cases and amortization notes

- **HashMap/HashSet**: O(1) expected per operation with a decent `hashCode`. Since Java 8, a bucket with more
  than 8 entries (once the table has at least 64 buckets) turns into a red-black tree, so adversarial collisions
  cost **O(log n)** per operation if the keys are `Comparable` (`Integer`, `String`, `Long`), and O(n) otherwise.
  Bad custom `hashCode` methods (like `return 1;` or `a + b` for pairs) quietly degrade to these bounds. Records
  and `Objects.hash` are fine.
- **Resizing**: the table doubles when `size > 0.75 * capacity`. One `put` can be O(n), but n puts are O(n) total
  (amortized O(1)). The same goes for `ArrayList.add` (1.5x growth), `ArrayDeque` (2x), `StringBuilder.append` (about 2x),
  and `PriorityQueue` growth.
- **Iterating a HashMap** costs O(capacity + n). After many deletions the table doesn't shrink, so iterating a map that is
  now small but used to be big is slow. Use a new map if that matters.
- **String keys**: hashing is O(L) the first time (then cached per String object). Building a substring key costs O(L) for
  the copy anyway, so substring-keyed maps cost O(L) per operation, not O(1).
- **Boxing**: `HashMap<Integer, Integer>` stores objects. Each entry is about 40-50 bytes, so 10^6 entries is about 50 MB+.
  When the keys are small, dense ints, an `int[]` beats a map by about 10x in speed and memory.
- **TreeMap** operations are O(log n) worst case (red-black tree). There are no amortized surprises, but every node is an object.
- **Sorting**: object sorts (TimSort) are O(n log n) worst case and stable. Primitive sorts are O(n log n) worst case on JDK 14+.
  Sorting `String`s costs O(n log n * L).

## 22. Complexity cheat table: C++ vs Java vs Python

| Operation | C++17 | Java 17 | Python 3.10+ |
|---|---|---|---|
| dynamic array append | `push_back`: amortized O(1) | `ArrayList.add`: amortized O(1) | `append`: amortized O(1) |
| dynamic array insert/erase front | `insert/erase(begin())`: O(n) | `add(0,x)`/`remove(0)`: O(n) | `insert(0,x)`/`pop(0)`: O(n) |
| index access | O(1) | O(1) (`ArrayList`), O(n) (`LinkedList`) | O(1) |
| deque push/pop both ends | `deque`: O(1) | `ArrayDeque`: amortized O(1) | `collections.deque`: O(1) |
| deque index access | O(1) | not supported | O(1) at the ends, O(n) in the middle |
| heap push / pop | `priority_queue`: O(log n) | `PriorityQueue`: O(log n) | `heapq`: O(log n) |
| heap top | O(1) | O(1) | O(1) (`h[0]`) |
| heapify n items | O(n) (`make_heap` / range constructor) | O(n) (`new PriorityQueue<>(coll)`) | O(n) (`heapify`) |
| heap delete arbitrary element | not supported | `remove(o)`: O(n) | O(n) (find + `heapify`) |
| hash map get/put/remove | `unordered_map`: O(1) expected, O(n) worst | `HashMap`: O(1) expected, O(log n) worst (Comparable keys) | `dict`: O(1) expected, O(n) worst |
| ordered map insert/find/erase | `map`/`set`: O(log n) | `TreeMap`/`TreeSet`: O(log n) | none in stdlib (`SortedList`: O(log n)-ish; list + `bisect.insort`: O(n)) |
| ordered successor / predecessor | `lower_bound`/`upper_bound`: O(log n) | `ceiling`/`higher`/`floor`/`lower`: O(log n) | `bisect`: O(log n) on a sorted list |
| min / max of an ordered set | O(1) (`begin`, `rbegin`) | O(log n) (`first`, `last`) | O(1) on a sorted list (`a[0]`, `a[-1]`) |
| rank (count < x) | not in std (pb_ds: O(log n)) | `headSet(x).size()`: **O(k)** | `bisect_left`: O(log n) on a sorted list |
| sort | `sort`: O(n log n), unstable | `Arrays.sort`: O(n log n); objects stable | `sort`: O(n log n), stable |
| binary search on a sorted array | `lower_bound`: O(log n) | `Arrays.binarySearch`: O(log n) | `bisect_left`: O(log n) |
| linear search | `find`: O(n) | `indexOf`/`contains`: O(n) | `in`/`index`: O(n) |
| reverse | `reverse`: O(n) | `Collections.reverse`: O(n) (arrays: manual) | `reverse()` / `[::-1]`: O(n) |
| string append char | `s += c`: amortized O(1) | `sb.append(c)`: amortized O(1); `s += c`: O(L) | `list.append` + `join`; `s += c`: O(L) worst |
| substring of length k | `substr`: O(k); `string_view`: O(1) | `substring`: O(k) | slice: O(k) |
| string equality | O(L) | `equals`: O(L) | `==`: O(L) |
| string hash | O(L) each time | O(L) first time, then cached | O(L) first time, then cached |
| string find | `find`: O(L*m) worst | `indexOf`: O(L*m) worst | `in`/`find`: usually fast, O(L*m) worst |
| popcount | `__builtin_popcount`: O(1) | `Integer.bitCount`: O(1) | `bit_count()`: O(1) for machine-size ints |
| big integer multiply | not built in | `BigInteger`: superlinear | built in (Karatsuba for big ints) |
| gcd | `std::gcd`: O(log min) | hand-written: O(log min) | `math.gcd`: O(log min) |
| next permutation | `next_permutation`: O(n) | hand-written: O(n) | none (`itertools.permutations` generates all) |
| prefix sums | loop / `partial_sum`: O(n) | loop / `parallelPrefix`: O(n) | `accumulate`: O(n) |
| recursion depth (default) | about 10^5+ frames (8 MB) | about 10^4 frames (512 KB-1 MB) | 1000 frames |
