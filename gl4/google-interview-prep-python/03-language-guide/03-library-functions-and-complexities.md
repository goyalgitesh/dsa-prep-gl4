# Python Library Functions and Complexities (CPython 3.10+)

These are reference tables. n is the container size, k is the size of the argument or slice, and m
is the length of the other operand. Unless noted otherwise, complexities are CPython's
**average/amortized** costs. "Worst" marks a different worst case. Sources: the CPython TimeComplexity
notes, the stdlib docs, and the `sortedcontainers` docs (v2.4).

Contents:
[list](#list) · [tuple](#tuple) · [deque](#collectionsdeque) · [stack/queue choices](#stack--queue-choices) · [heapq](#heapq) ·
[dict](#dict) · [defaultdict / OrderedDict / Counter](#defaultdict-ordereddict-counter) · [set](#set--frozenset) ·
[sortedcontainers](#sortedcontainers-ordered-sets-and-maps) · [stdlib ordered fallbacks](#stdlib-ordered-set-fallbacks) ·
[bisect](#bisect) · [str](#str) · [built-in functions](#built-in-functions) · [itertools](#itertools) ·
[functools / operator](#functools--operator) · [math](#math) · [int / bits](#int-methods-and-bit-operations) ·
[random](#random) · [sys / misc](#sys-io-misc) · [cheat table C++/Java/Python](#complexity-cheat-table-c-vs-java-vs-python)

---

## list

A dynamic array of object references. Over-allocation makes appends amortized O(1).

| Function | What it does | Time | Notes |
|---|---|---|---|
| `a[i]`, `a[i] = x` | index get/set | O(1) | negative i counts from the end; out of range → IndexError |
| `len(a)` | length | O(1) | stored, not computed |
| `a.append(x)` | push back | O(1) amortized | worst O(n) on resize |
| `a.pop()` | pop back | O(1) | IndexError if empty |
| `a.pop(i)` | remove at i | O(n − i) | `pop(0)` is O(n): use deque |
| `a.insert(i, x)` | insert before i | O(n − i) | |
| `del a[i]` | delete at i | O(n − i) | |
| `del a[i:j]` | delete a slice | O(n) | |
| `a.extend(b)` / `a += b` | append all of b | O(k) amortized | `a = a + b` builds a new list: O(n + k) |
| `a.remove(x)` | delete the first x | O(n) | ValueError if absent |
| `a.index(x[, lo, hi])` | first index of x | O(n) | ValueError if absent |
| `a.count(x)` | count occurrences | O(n) | |
| `x in a` | membership | O(n) | use a set for repeated lookups |
| `a[i:j]` | slice copy | O(j − i) | clamps out-of-range bounds |
| `a[i:j] = b` | slice assignment | O(n + k) | can change the length |
| `a[::-1]` | reversed copy | O(n) | |
| `a.reverse()` | reverse in place | O(n) | returns None |
| `a.sort(key=, reverse=)` | in-place TimSort | O(n log n) worst; O(n) if already sorted/reversed | **stable**; returns None; O(n) extra memory |
| `a.copy()` / `a[:]` / `list(a)` | shallow copy | O(n) | |
| `a.clear()` | empty the list | O(n) | |
| `a * k` | repeat | O(nk) | shares references to inner objects |
| `min(a)`, `max(a)`, `sum(a)` | aggregates | O(n) | |
| `a == b`, `a < b` | lexicographic compare | O(min(n, m)) | |
| `[0] * n` | allocate n zeros | O(n) | |
| `[[0]*m for _ in range(n)]` | 2D grid | O(nm) | NOT `[[0]*m]*n` |

## tuple

| Function | What it does | Time | Notes |
|---|---|---|---|
| `t[i]`, `len(t)` | index, length | O(1) | immutable |
| `hash(t)` | hash | O(n) | hashable only if every element is (computed each time, not cached) |
| `t1 < t2`, `==` | lexicographic | O(n) | basis of heap/sort tie-breaking |
| `x in t`, `t.index(x)`, `t.count(x)` | search | O(n) | |
| `a, b = t` | unpack | O(n) | `first, *rest = t` builds a list |

## collections.deque

A doubly linked list of fixed-size blocks.

| Function | What it does | Time | Notes |
|---|---|---|---|
| `append(x)`, `appendleft(x)` | push right/left | O(1) | with `maxlen`, the element at the opposite end is dropped |
| `pop()`, `popleft()` | pop right/left | O(1) | IndexError if empty |
| `dq[0]`, `dq[-1]` | peek at the ends | O(1) | |
| `dq[i]` | index | O(min(i, n − i)) | O(n) in the middle, unlike C++ deque |
| `extend(it)`, `extendleft(it)` | push many | O(k) | `extendleft` reverses the order |
| `rotate(k)` | rotate right by k (left if k < 0) | O(k) | |
| `remove(x)`, `x in dq`, `count(x)`, `index(x)` | search | O(n) | |
| `insert(i, x)`, `del dq[i]` | middle insert/delete | O(n) | |
| `len(dq)` | length | O(1) | |
| `deque(maxlen=k)` | bounded window | | handy for "last k items" |
| `reverse()` | reverse in place | O(n) | |

## Stack / queue choices

| Need | Use | Avoid |
|---|---|---|
| Stack | `list`: `append`, `pop`, `[-1]` | |
| FIFO queue | `deque`: `append`, `popleft` | `list.pop(0)` (O(n)), `queue.Queue` (locking overhead; meant for threads) |
| Monotonic stack/deque | `list` / `deque` storing **indices** | |
| Priority queue | `heapq` on a list | `queue.PriorityQueue` (thread-safe and slower) |

## heapq

Functions operating on a plain list arranged as a binary **min**-heap (`h[0]` is the smallest).

| Function | What it does | Time | Notes |
|---|---|---|---|
| `heapify(a)` | turn a list into a heap in place | O(n) | |
| `heappush(h, x)` | push | O(log n) | |
| `heappop(h)` | pop the smallest | O(log n) | IndexError if empty |
| `h[0]` | peek at the smallest | O(1) | |
| `heappushpop(h, x)` | push x, then pop the smallest | O(log n) | returns x immediately if x ≤ h[0]; faster than push + pop |
| `heapreplace(h, x)` | pop the smallest, then push x | O(log n) | heap must be non-empty; can return a value larger than x |
| `nlargest(k, it, key=)` | k largest, sorted descending | O(n log k) | uses `sorted` when k ≥ n; uses `max` when k == 1 |
| `nsmallest(k, it, key=)` | k smallest, sorted ascending | O(n log k) | |
| `merge(*its, key=, reverse=)` | lazily merge sorted iterables | O(N log k) over N total items | returns a generator |
| `heappush_max` / `heappop_max` / `heapify_max` | max-heap | O(log n) / O(n) | **Python 3.14+ only**; in 3.10–3.13 negate values instead |
| remove arbitrary / decrease-key | not provided | | lazy deletion; or `h.remove(x); heapify(h)` in O(n) |

## dict

A hash table with open addressing that preserves insertion order (3.7+).

| Function | What it does | Time (avg) | Worst | Notes |
|---|---|---|---|---|
| `d[k]` | get | O(1) | O(n) | KeyError if missing |
| `d[k] = v` | set | O(1) amortized | O(n) | resize is O(n), amortized |
| `del d[k]` | delete | O(1) | O(n) | KeyError if missing |
| `k in d` | membership | O(1) | O(n) | |
| `d.get(k, default=None)` | get without inserting | O(1) | O(n) | |
| `d.setdefault(k, v)` | insert if missing, return the value | O(1) | O(n) | `v` is evaluated even when not needed |
| `d.pop(k[, default])` | remove and return | O(1) | O(n) | |
| `d.popitem()` | remove the **last** inserted | O(1) | | LIFO order |
| `d.update(other)` / `d \| other` | merge | O(k) | | `\|` (3.9+) builds a new dict |
| `d.keys()`, `.values()`, `.items()` | views | O(1) to create; O(n) to iterate | | views reflect later changes |
| `list(d)` | snapshot of the keys | O(n) | | iterate over this while mutating |
| `len(d)` | size | O(1) | | |
| `d.copy()`, `dict(d)` | shallow copy | O(n) | | |
| `dict.fromkeys(it, v)` | dict with the same value for every key | O(n) | | `list(dict.fromkeys(a))` = ordered dedupe |
| `{k: v for ...}` | comprehension | O(n) | | |

**Hash worst cases:** with many colliding keys, operations degrade to O(n) per op. `str` and `bytes`
hashes are randomized per process (PYTHONHASHSEED), which defends against crafted collisions. `int`
hashes are **not** randomized (`hash(i) == i` for small ints), so adversarial integer keys can be
crafted to collide. This rarely matters in interviews, but it is the Python counterpart of the
C++ `unordered_map` anti-hash tests. Note also that hashing a tuple key costs O(len) each time.

## defaultdict, OrderedDict, Counter

| Function | What it does | Time | Notes |
|---|---|---|---|
| `defaultdict(factory)` | dict that creates missing keys | | `factory` is `list`, `int`, `set`, or `lambda: ...` |
| `dd[k]` (missing) | inserts `factory()` and returns it | O(1) | **inserts even on a read**; use `k in dd` or `dd.get(k)` to test |
| `OrderedDict.move_to_end(k, last=True)` | move a key to the end (or front) | O(1) | the LRU building block |
| `OrderedDict.popitem(last=True)` | pop the last (`last=False` pops the first) | O(1) | `popitem(last=False)` = evict the LRU entry |
| `Counter(iterable)` | count elements | O(n) | |
| `c[k]` (missing) | returns 0 | O(1) | does **not** insert |
| `c[k] += 1` | increment | O(1) | |
| `c.most_common(k)` | k most frequent | O(n log k) (with k); O(n log n) without k | ties keep first-insertion order |
| `c.update(it)` / `c.subtract(it)` | add/subtract counts | O(k) | `subtract` keeps zero/negative counts |
| `c1 + c2`, `c1 - c2` | add/subtract | O(n + m) | drop results ≤ 0 |
| `c1 & c2`, `c1 \| c2` | min/max of counts | O(n + m) | |
| `c.total()` | sum of counts | O(n) | 3.10+ |
| `c.elements()` | iterate with repetition | O(total) | |
| `c1 == c2` | equality | O(n) | 3.10+: a missing key equals a zero count |
| `+c` | drop zero/negative counts | O(n) | |

## set / frozenset

| Function | What it does | Time (avg) | Worst | Notes |
|---|---|---|---|---|
| `s.add(x)` | insert | O(1) | O(n) | |
| `s.remove(x)` / `s.discard(x)` | delete | O(1) | O(n) | `remove` raises KeyError; `discard` doesn't |
| `x in s` | membership | O(1) | O(n) | |
| `s.pop()` | remove an arbitrary element | O(1) amortized | | not the min! |
| `s \| t`, `s.union(t)` | union | O(n + m) | | |
| `s & t` | intersection | O(min(n, m)) | O(n·m) | iterates over the smaller set |
| `s - t` | difference | O(n) | | |
| `s ^ t` | symmetric difference | O(n + m) | | |
| `s <= t`, `s.issubset(t)` | subset test | O(n) | | |
| `s \|= t`, `s &= t`, `s -= t` | in-place versions | O(m), O(n), O(m) | | |
| `set(it)` | build | O(n) | | |
| `frozenset(it)` | hashable, immutable set | O(n) | | usable as a dict key |
| `sorted(s)` | sorted list | O(n log n) | | sets are unordered |

## sortedcontainers (ordered sets and maps)

Third-party (`pip install sortedcontainers`) and available on LeetCode. Ask before using it in an
interview. Each structure is a list of sorted sublists (load factor about 1000) with a positional
index. The library's docs give the complexities below as approximately O(log n). In practice they
beat tree-based structures for n up to about 10⁷.

### SortedList: ordered multiset with indexing

| Function | What it does | Time | Notes |
|---|---|---|---|
| `SortedList(iterable)` | build | O(n log n) | |
| `sl.add(x)` | insert, keeping order (duplicates allowed) | O(log n) | |
| `sl.update(it)` | insert many | O(k log n) | re-sorts everything when k is large |
| `sl.remove(x)` | remove **one** copy | O(log n) | ValueError if absent |
| `sl.discard(x)` | remove one copy if present | O(log n) | |
| `sl.pop(i=-1)` | remove and return by index | O(log n) | `pop(0)` pops the min, `pop()` the max |
| `del sl[i]`, `del sl[i:j]` | delete by index/slice | O(log n) / O(k log n) | |
| `sl[i]` | k-th smallest (0-indexed); negative indexes allowed | O(log n) | `sl[0]` and `sl[-1]` are fast in practice |
| `sl[i:j]` | slice → list | O(k + log n) | |
| `x in sl` | membership | O(log n) | |
| `sl.bisect_left(x)` / `bisect_right(x)` | rank: count of elements < x / ≤ x | O(log n) | the lower_bound / upper_bound equivalents |
| `sl.count(x)` | number of copies | O(log n) | |
| `sl.index(x)` | first index of x | O(log n) | ValueError if absent |
| `sl.irange(lo, hi, inclusive=(True, True), reverse=False)` | iterate over values in [lo, hi] | O(log n + k) | lazy |
| `sl.islice(i, j, reverse=False)` | iterate by position | O(log n + k) | lazy |
| `len(sl)` | size | O(1) | |
| `sl[i] = v`, `append`, `insert` | **not supported** | | raise NotImplementedError; use remove + add instead |
| `SortedList(key=f)` / `SortedKeyList` | order by `f(value)` | same | `bisect_key_left(k)` searches by key |

Floor/ceiling recipes (O(log n)):

| Query | Recipe |
|---|---|
| ceiling(x): smallest ≥ x | `i = sl.bisect_left(x); sl[i] if i < len(sl) else None` |
| higher(x): smallest > x | `i = sl.bisect_right(x); sl[i] if i < len(sl) else None` |
| floor(x): largest ≤ x | `i = sl.bisect_right(x); sl[i-1] if i else None` |
| lower(x): largest < x | `i = sl.bisect_left(x); sl[i-1] if i else None` |
| count in [lo, hi] | `sl.bisect_right(hi) - sl.bisect_left(lo)` |

### SortedDict: ordered map (TreeMap)

| Function | What it does | Time | Notes |
|---|---|---|---|
| `sd[k]` | lookup | **O(1)** | backed by a real dict |
| `k in sd`, `sd.get(k)` | lookup | O(1) | |
| `sd[k] = v` | insert/update | O(log n) for a new key; O(1) to update an existing key | |
| `del sd[k]`, `sd.pop(k)` | delete | O(log n) | |
| `sd.peekitem(i=-1)` | (key, value) at position i | O(log n) | `peekitem(0)` = firstEntry, `peekitem()` = lastEntry |
| `sd.popitem(i=-1)` | remove and return at position i | O(log n) | default is the **last** (max key) |
| `sd.bisect_left(k)` / `bisect_right(k)` | rank of a key | O(log n) | combine with `peekitem` for floor/ceiling entries |
| `sd.keys()[i]`, `sd.values()[i]`, `sd.items()[i]` | positional access | O(log n) | views support indexing |
| `sd.irange(lo, hi, inclusive=...)` | iterate over keys in a range | O(log n + k) | |
| `sd.index(k)` | position of a key | O(log n) | |
| `SortedDict(key_func, ...)` | custom key order | | |

### SortedSet: ordered set

| Function | What it does | Time | Notes |
|---|---|---|---|
| `x in ss` | membership | **O(1)** | backed by a set |
| `ss.add(x)` | insert (duplicates ignored) | O(log n) | |
| `ss.discard(x)` / `ss.remove(x)` | delete | O(log n) | |
| `ss[i]`, `ss.bisect_left(x)`, `ss.irange(...)`, `ss.pop(i)` | same as SortedList | O(log n) | |
| `ss \| t`, `ss & t`, `ss - t` | set algebra | O(n log n) | returns a SortedSet |

## Stdlib ordered-set fallbacks

| Technique | Operations | Time | When it's enough |
|---|---|---|---|
| sorted `list` + `bisect.insort` / `bisect_left` + `del a[i]` | insert / delete / rank / k-th | O(n) / O(n) / O(log n) / O(1) | n ≤ ~10⁵; the O(n) part is a memmove, which is very fast |
| `heapq` + lazy-deletion `Counter` | push / remove / top | O(log n) amortized / O(1) / amortized O(log n) | only min (or max) needed |
| two heaps (+ lazy deletion) | running median, sliding median | O(log n) | |
| monotonic `deque` | sliding-window min/max | O(1) amortized | the window only moves forward |
| Fenwick tree over compressed values | add / count ≤ x / k-th smallest | O(log n) | the value set is known offline |
| segment tree | range queries, predecessor/successor | O(log n) | bounded integer domain |
| `dict` + sorted key list | ordered map with rare inserts | O(n) insert, O(log n) search | mostly reads |

## bisect

The list must already be sorted (by `key` if given). `lo`/`hi` restrict the search to `a[lo:hi]`.

| Function | What it does | Time | Notes |
|---|---|---|---|
| `bisect_left(a, x, lo=0, hi=len(a), *, key=None)` | first i with `a[i] >= x` | O(log n) | = C++ `lower_bound`; `x` is compared with `key(a[i])` |
| `bisect_right(a, x, ...)` / `bisect(a, x)` | first i with `a[i] > x` | O(log n) | = `upper_bound` |
| `insort_left(a, x, ...)` / `insort_right` / `insort` | insert, keeping the list sorted | O(n) | O(log n) search + O(n) shift; with `key`, x is a full element |
| `key=` parameter | search by a derived key | | **3.10+** |

## str

Immutable. n = len(s), m = len(pattern or other string).

| Function | What it does | Time | Notes |
|---|---|---|---|
| `s[i]`, `len(s)` | char, length | O(1) | |
| `s[i:j]` | substring copy | O(j − i) | |
| `s + t` | concatenate | O(n + m) | `s += c` in a loop can be O(n²) |
| `''.join(parts)` | concatenate many | O(total) | elements must be `str` |
| `s * k` | repeat | O(nk) | |
| `s == t`, `s < t` | compare | O(min(n, m)) | lexicographic by code point ('Z' < 'a') |
| `hash(s)` | hash | O(n) the first time, then cached | |
| `t in s`, `s.find(t)`, `s.index(t)`, `s.rfind(t)` | substring search | typically O(n + m); worst O(n·m) for short needles | 3.10+ uses the Two-Way algorithm for long needles; `find` → -1, `index` → ValueError |
| `s.count(t)` | non-overlapping occurrences | O(n + m) typical | |
| `s.startswith(p)` / `endswith(p)` | prefix/suffix test | O(m) | accept a tuple of options |
| `s.split(sep=None, maxsplit=-1)` | split | O(n) | no argument: whitespace runs, empties dropped; `sep`: keeps empties |
| `s.splitlines()` | split on line breaks | O(n) | |
| `s.strip()/lstrip()/rstrip(chars)` | trim | O(n) | the argument is a set of chars, not a prefix |
| `s.replace(a, b[, count])` | replace | O(n) typical | |
| `s.lower()/upper()/swapcase()` | change case | O(n) | |
| `s.isdigit()/isalpha()/isalnum()/isspace()/islower()/isupper()` | classify | O(n) | `''.isdigit()` is False |
| `s[::-1]`, `reversed(s)` | reverse | O(n) | `reversed` returns an iterator |
| `ord(c)`, `chr(i)` | char ↔ code point | O(1) | |
| `str(x)`, `int(s, base=10)` | convert | O(digits) (`int(s)` is O(d²) for huge d) | 3.11+ limits int↔str conversion to 4300 digits by default |
| `f"{x:08b}"`, `format(x, 'b')`, `bin/oct/hex(x)` | format | O(digits) | `bin(-5) == '-0b101'` |
| `s.zfill(w)`, `s.rjust(w, c)`, `s.ljust(w, c)`, `s.center(w)` | padding | O(w) | |
| `s.partition(sep)` | split once into 3 parts | O(n) | |
| `str.maketrans`, `s.translate(t)` | map characters | O(n) | |
| `s.encode()` / `bytes` / `bytearray` | byte forms | O(n) | `bytearray` is a mutable byte buffer |
| `string.ascii_lowercase`, `ascii_uppercase`, `digits`, `ascii_letters` | constants | O(1) | `import string` |

## Built-in functions

| Function | What it does | Time | Notes |
|---|---|---|---|
| `len(x)` | size | O(1) | for all built-in containers |
| `sorted(it, key=, reverse=)` | new sorted list | O(n log n) | stable |
| `reversed(seq)` | reverse iterator | O(1) to create | works on sequences, not generators |
| `min/max(it, key=, default=)` | extremes | O(n) | `max([])` raises ValueError without `default` |
| `min/max(a, b, c)` | extremes of the arguments | O(k) | |
| `sum(it, start=0)` | sum | O(n) | `math.fsum` for exact float sums |
| `any(it)`, `all(it)` | short-circuiting tests | O(n) | `all([]) == True` |
| `enumerate(it, start=0)` | (index, value) pairs | O(1) per step | |
| `zip(*its, strict=False)` | parallel iteration | O(1) per step | stops at the shortest; `strict=True` (3.10+) raises on unequal lengths |
| `map(f, it)`, `filter(f, it)` | lazy transform/filter | O(1) per step | single-use iterators |
| `range(a, b, step)` | lazy integer range | O(1) to create; `x in range` is O(1) | |
| `abs`, `divmod(a, b)`, `pow(b, e[, m])` | arithmetic | `pow` with m: O(log e) multiplications | `pow(b, -1, m)` = modular inverse (3.8+) |
| `round(x[, nd])` | round | O(1) | **half to even**: `round(0.5) == 0` |
| `int(x)`, `float(x)`, `str(x)`, `bool(x)` | convert | | `int(2.9) == 2` (truncates) |
| `isinstance(x, T)` | type check | O(1) | |
| `id(x)`, `hash(x)` | identity, hash | O(1) / depends | |
| `iter(x)`, `next(it, default)` | iteration | O(1) | `next` raises StopIteration unless given a default |
| `print(*a, sep=' ', end='\n')` | output | O(output) | slow in loops; collect lines and join them |
| `input()` | read a line | O(line) | `sys.stdin.readline` is faster |

## itertools

All of these return lazy iterators. "Time" is the cost per produced element unless stated.

| Function | What it does | Time | Notes |
|---|---|---|---|
| `accumulate(it, func=add, *, initial=None)` | running totals | O(1) each | `initial=0` gives prefix sums of length n+1; `func=max` gives a running max |
| `pairwise(it)` | (a0,a1), (a1,a2), ... | O(1) each | **3.10+** |
| `permutations(it, r=None)` | r-length orderings | n!/(n−r)! results, O(r) each | by position (duplicates repeat); lexicographic if the input is sorted |
| `combinations(it, r)` | r-subsets in order | C(n, r) results | |
| `combinations_with_replacement(it, r)` | multisets | C(n+r−1, r) results | |
| `product(*its, repeat=1)` | Cartesian product | ∏ sizes | `product([0,1], repeat=n)` gives all bitmasks |
| `groupby(it, key=None)` | groups of consecutive equal keys | O(1) each | sort first to group globally; run-length encoding |
| `chain(*its)`, `chain.from_iterable(x)` | concatenate | O(1) each | flatten one level |
| `islice(it, start, stop, step)` | lazy slice | O(stop) | |
| `count(start=0, step=1)` | infinite counter | O(1) | unique heap tie-breakers |
| `cycle(it)`, `repeat(x, n)` | repetition | O(1) | |
| `zip_longest(*its, fillvalue=None)` | zip padded to the longest | O(1) each | |
| `starmap(f, it)` | `f(*args)` for each element | O(1) each | |
| `takewhile/dropwhile(pred, it)` | prefix by predicate | O(1) each | |
| `compress(data, selectors)` | filter by a mask | O(1) each | |
| `tee(it, n)` | n independent iterators | | memory grows with the lag between them |
| `batched(it, n)` | chunks of n | | **3.12+ only** |

## functools / operator

| Function | What it does | Time | Notes |
|---|---|---|---|
| `@cache` (3.9+) / `@lru_cache(maxsize=None)` | memoize | O(1) per hit (plus argument hashing) | arguments must be hashable; `f.cache_clear()`, `f.cache_info()` |
| `@lru_cache(maxsize=k)` | bounded LRU memo | O(1) | |
| `cmp_to_key(cmp)` | comparator → key | | `cmp` returns negative/0/positive |
| `reduce(f, it[, init])` | fold | O(n) | `reduce(xor, a)`, `reduce(gcd, a)` |
| `partial(f, *args)` | bind arguments | O(1) | |
| `operator.itemgetter(i, ...)` / `attrgetter` | fast key functions | O(1) | `key=itemgetter(1, 0)` |
| `operator.add/mul/xor/or_/and_` | operators as functions | O(1) | for `reduce` / `accumulate` |

## math

| Function | What it does | Time | Notes |
|---|---|---|---|
| `math.gcd(*ints)` | gcd | O(log min) per pair | multi-argument since 3.9; result ≥ 0 |
| `math.lcm(*ints)` | lcm | same | **3.9+** |
| `math.isqrt(n)` | ⌊√n⌋, exact | O(log n) iterations | prefer it over `int(math.sqrt(n))`, which is wrong for large n |
| `math.sqrt`, `math.log(x[, b])`, `log2`, `log10`, `exp` | float math | O(1) | float precision |
| `math.floor`, `math.ceil`, `math.trunc` | rounding → int | O(1) | `ceil(a / b)` goes through a float; for ints use `-(-a // b)` |
| `math.comb(n, k)`, `math.perm(n, k)` | nCk, nPk exactly | O(k) bigint multiplications | 3.8+ |
| `math.factorial(n)` | n! | O(n) multiplications (bigint) | |
| `math.prod(it)` | product | O(n) | 3.8+ |
| `math.inf`, `math.nan`, `math.pi`, `math.e` | constants | | `inf` is a float |
| `math.isclose(a, b, rel_tol=1e-9, abs_tol=0)` | float comparison | O(1) | set `abs_tol` when comparing near 0 |
| `math.fmod(a, b)` | C-style remainder (truncating) | O(1) | returns a float |
| `math.hypot(*coords)`, `math.dist(p, q)` | Euclidean length/distance | O(d) | |
| `math.fsum(it)` | exact float sum | O(n) | |
| `math.copysign`, `math.atan2`, trig | | O(1) | |
| `fractions.Fraction(a, b)` | exact rationals | bigint | slopes, probabilities |
| `decimal.Decimal` | decimal floats | | rarely needed |

## int methods and bit operations

Arbitrary precision. Small-int operations are O(1). For huge d-digit ints, `+` is O(d) and `*` is
O(d^1.58) (Karatsuba).

| Function | What it does | Time | Notes |
|---|---|---|---|
| `x & y`, `x \| y`, `x ^ y`, `~x` | bitwise ops | O(1) small / O(d) | `~x == -x - 1` |
| `x << k`, `x >> k` | shifts | O(1) small | `>>` is arithmetic (floors); there is no `>>>` |
| `x.bit_count()` | popcount | O(d) | **3.10+**; counts bits of `abs(x)` |
| `x.bit_length()` | bits needed for `abs(x)` | O(1) | `0 .bit_length() == 0` |
| `x & -x` | lowest set bit | O(1) | `(x & -x).bit_length() - 1` = ctz |
| `x & (x - 1)` | clear the lowest set bit | O(1) | |
| `x.to_bytes`, `int.from_bytes` | byte conversion | O(d) | |
| `x & 0xFFFFFFFF` | unsigned 32-bit view | O(1) | to get the signed value back: `v - (1 << 32) if v >= 1 << 31 else v` |
| `x // y`, `x % y` | floor division, floor modulo | O(1) small | the remainder has the sign of the divisor |
| `x / y` | true division | O(1) | always a float |
| `x ** y` | power | O(log y) multiplications | `2 ** 0.5` is a float |
| `int` as a bitset | `bits \|= bits << w` | O(n / 64) per op | subset-sum trick |

## random

| Function | What it does | Time | Notes |
|---|---|---|---|
| `random.seed(s)` | reproducibility | O(1) | |
| `random.random()` | float in [0, 1) | O(1) | |
| `random.randint(a, b)` | int in **[a, b]** (inclusive) | O(1) | |
| `random.randrange(a, b[, step])` | int in [a, b) | O(1) | `randrange(n)` gives [0, n) |
| `random.uniform(a, b)` | float in [a, b] | O(1) | |
| `random.choice(seq)` | one element | O(1) | IndexError on an empty sequence |
| `random.choices(seq, weights=, k=)` | k elements with replacement | O(n + k log n) | weighted |
| `random.sample(pop, k)` | k distinct elements | O(k) (roughly) | in 3.11+, the population must be a sequence (not a set) |
| `random.shuffle(lst)` | Fisher–Yates in place | O(n) | |
| `random.getrandbits(k)` | random k-bit int | O(k) | |

## sys, I/O, misc

| Function | What it does | Time | Notes |
|---|---|---|---|
| `sys.setrecursionlimit(n)` | raise the recursion depth limit | O(1) | default 1000; pair with `threading.stack_size` |
| `threading.stack_size(bytes)` | stack size for new threads | O(1) | run deep recursion in `Thread(target=main)` |
| `sys.stdin.readline()` | read a line (keeps the `\n`) | O(line) | `input = sys.stdin.readline` for speed |
| `sys.stdin.read().split()` | read all tokens | O(input) | the fastest bulk read |
| `sys.stdout.write(s)` | write without a newline | O(len) | join the lines first |
| `sys.maxsize` | 2⁶³ − 1 | | max container index, not the max int |
| `copy.copy`, `copy.deepcopy` | shallow/deep copy | O(n) / O(total) | `deepcopy` is slow; prefer `[r[:] for r in g]` |
| `dataclasses.dataclass(order=, frozen=)` | auto-generated `__init__`, `__eq__`, ordering, hash | | |
| `graphlib.TopologicalSorter` | topological order | O(V + E) | 3.9+; interviewers expect Kahn's, written by hand |
| `array.array('i', ...)` | compact typed array | like a list | less memory; rarely needed |
| `time.perf_counter()` | timing | O(1) | |
| `typing` (`List`, `Optional`, ...) | annotations | | in 3.10+ write `list[int]` and `int \| None` |

---

## Complexity cheat table: C++ vs Java vs Python

"amort." means amortized, and "avg" means average for hash containers. A dash means the operation
has no direct library equivalent.

| Operation | C++17 | Java 17 | Python 3.10+ |
|---|---|---|---|
| Dynamic array push back | `vector::push_back` O(1) amort. | `ArrayList.add` O(1) amort. | `list.append` O(1) amort. |
| Dynamic array pop back | `pop_back` O(1) | `remove(size()-1)` O(1) | `pop()` O(1) |
| Insert/erase at front of array | `insert/erase(begin())` O(n) | `add(0,x)/remove(0)` O(n) | `insert(0,x)/pop(0)` O(n) |
| Random access | `v[i]` O(1) | `get(i)` O(1) | `a[i]` O(1) |
| Deque push/pop both ends | `deque` O(1) | `ArrayDeque` O(1) amort. | `deque` O(1) |
| Deque random access | `dq[i]` **O(1)** | — | `dq[i]` **O(n)** in the middle |
| Linked-list splice / mid erase via iterator | `list` O(1) | `LinkedList` via `ListIterator` O(1) | — (write a node class) |
| Heap push / pop | `priority_queue` O(log n) | `PriorityQueue` O(log n) | `heappush/heappop` O(log n) |
| Heap peek | `top()` O(1) | `peek()` O(1) | `h[0]` O(1) |
| Build heap | range constructor O(n) | `new PriorityQueue<>(coll)` O(n) | `heapify` O(n) |
| Heap remove arbitrary | — | `remove(o)` O(n) | — (lazy) |
| Heap default order | **max** | min | min |
| Hash get/put/delete | `unordered_map` O(1) avg, O(n) worst | `HashMap` O(1) avg, O(log n) worst (tree bins for Comparable keys) | `dict` O(1) avg, O(n) worst |
| Hash membership | `count/find` O(1) avg | `containsKey` O(1) avg | `in` O(1) avg |
| Ordered insert/erase | `set/map` O(log n) | `TreeSet/TreeMap` O(log n) | `SortedList.add/remove` ~O(log n); stdlib `insort` O(n) |
| Ordered lookup | `find` O(log n) | `contains/get` O(log n) | `SortedDict[k]` **O(1)**, `x in SortedList` O(log n) |
| Ceiling / floor | `lower_bound` / `prev(upper_bound)` O(log n) | `ceiling/floor` O(log n) | `bisect_left/right` + index O(log n) |
| Min / max of an ordered set | `begin()/rbegin()` O(1) | `first()/last()` O(log n) | `sl[0]/sl[-1]` O(log n) (fast in practice) |
| k-th smallest in an ordered set | — (PBDS only) | — | `sl[k]` O(log n) |
| Rank (count < x) | — (PBDS only) | `headSet(x).size()` **O(n)** | `sl.bisect_left(x)` O(log n) |
| Multiset erase one copy | `erase(find(x))` O(log n) | `TreeMap` count decrement O(log n) | `sl.remove(x)` O(log n) |
| Sort | `sort` O(n log n), unstable | primitives: dual-pivot QS O(n log n) avg / O(n²) worst; objects: TimSort stable | TimSort O(n log n), stable |
| Stable sort | `stable_sort` O(n log n) | `Arrays.sort(Object[])` | `sort` |
| Partial sort / selection | `nth_element` O(n) avg, `partial_sort` O(n log k) | — | `heapq.nsmallest` O(n log k) |
| Binary search on an array | `lower_bound` O(log n) | `Arrays.binarySearch` O(log n) (any match) | `bisect_left` O(log n) |
| Reverse | `reverse` O(n) | `Collections.reverse` O(n) | `a.reverse()` / `a[::-1]` O(n) |
| Rotate | `rotate` O(n), left | `Collections.rotate` O(n), right | slicing O(n), `deque.rotate(k)` O(k), right |
| Unique (dedupe) | `sort` + `unique` + `erase` O(n log n) | `stream().distinct()` O(n) | `set()` O(n) / `dict.fromkeys` O(n) |
| Fill | `fill` O(n) | `Arrays.fill` O(n) | `[v] * n` O(n) |
| Prefix sum | `partial_sum` O(n) | manual / `parallelPrefix` O(n) | `accumulate` O(n) |
| Sum | `accumulate(…, 0LL)` O(n) | `stream().sum()` O(n) | `sum` O(n) |
| Next permutation | `next_permutation` O(n) | manual O(n) | manual O(n) (`itertools.permutations` to generate them all) |
| String append a char | `s += c` O(1) amort. | `StringBuilder.append` O(1) amort. | `list.append` + `join`; `s += c` O(n) worst |
| Substring | `substr(pos, len)` O(len) | `substring(b, e)` O(e−b) | `s[b:e]` O(e−b) |
| String find | `find` O(n·m) worst | `indexOf` O(n·m) worst | `find` O(n+m) typical, O(n·m) worst for short needles |
| String compare | `==`/`<` O(n) | `equals`/`compareTo` O(n) | `==`/`<` O(n) |
| Popcount | `__builtin_popcount` O(1) | `Integer.bitCount` O(1) | `int.bit_count()` O(1) small |
| gcd | `std::gcd` O(log) | manual O(log) | `math.gcd` O(log) |
| Modular power | manual O(log e) | `BigInteger.modPow` / manual | `pow(b, e, m)` O(log e) |
| Integer overflow | UB (signed) | wraps silently | none (bigint) |
| Division of negatives | truncates toward 0 | truncates toward 0 | `//` floors |
| Recursion default depth | ~8 MB stack | ~512 KB–1 MB stack | 1000 frames |
