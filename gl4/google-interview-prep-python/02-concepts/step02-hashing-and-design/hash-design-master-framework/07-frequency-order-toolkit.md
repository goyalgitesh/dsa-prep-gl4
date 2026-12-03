# Toolkit 07 — Frequency + Order: Top-K, Bucketing, Greedy Scheduling

> Covers: bucket sort by count (the O(n) top-K), heaps with custom comparators and the
> tie-breaking trap, sort-by-frequency, ordered-map greedy consumption (k-consecutive
> groups), the max-frequency scheduling formula, and heap-based rearrangement
> (reorganize string, k-distance apart).

**Trigger phrases:** "top k frequent", "sort by frequency", "k most", "least frequent",
"cooldown", "n units apart", "no two adjacent the same", "groups of k consecutive",
"straight hands", "idle time".

**The fork that decides everything:**

```
Do you need the FULL ordering by frequency, or just the top K?
├─ top K only, and counts are bounded by n → BUCKET by count: O(n). Best answer.
├─ top K with a tie-break rule (lexicographic, etc.) → heap of size K, or partial_sort.
├─ full ordering → bucket (O(n)) or sort the (count, value) pairs (O(u log u)).
└─ you must CONSUME items in count order while counts CHANGE → heap, re-pushed each step.
```

---

## 1. Bucket by count — the O(n) top-K everyone should show

```python
# LC 347 Top K Frequent Elements — O(n) time, no heap.
from collections import Counter

def top_k_frequent(nums: list[int], k: int) -> list[int]:
    cnt = Counter(nums)
    n = len(nums)
    # A count can never exceed n, so bucket[c] = all values with frequency exactly c.
    bucket: list[list[int]] = [[] for _ in range(n + 1)]
    for v, c in cnt.items():
        bucket[c].append(v)

    res: list[int] = []
    for c in range(n, 0, -1):                     # walk buckets DESCENDING
        if len(res) >= k:
            break
        for v in bucket[c]:
            res.append(v)
            if len(res) == k:
                break
    return res
# The bound "count ≤ n" is what makes counting-sort applicable — say that sentence; it's the
# justification for beating the heap's O(n log k).
# Heap alternative (min-heap of size k, evict the smallest count; heapq.nlargest(k, cnt, key=cnt.get)):
# O(n log k), and it's what you'd use for a STREAM where n isn't known. Mention the tradeoff.
```

```python
# LC 451 Sort Characters By Frequency — same bucket, rebuilding the string.
from collections import Counter

def frequency_sort(s: str) -> str:
    cnt = Counter(s)
    bucket: list[list[str]] = [[] for _ in range(len(s) + 1)]
    for c, f in cnt.items():
        bucket[f].append(c)
    res = []
    for f in range(len(s), 0, -1):
        for c in bucket[f]:
            res.append(c * f)                     # append the char f times
    return ''.join(res)
# String repetition `c * f` is the clean way to emit runs. O(n) total.
```

```python
# LC 692 Top K Frequent Words — the TIE-BREAK trap.
import heapq
from collections import Counter

class _Entry:
    # heapq is a MIN-heap that uses __lt__. The heap's "top" must be the worst element
    # (lowest count, or lexicographically LARGEST on a tie) so we pop it.
    def __init__(self, word: str, count: int):
        self.word, self.count = word, count
    def __lt__(self, other: "_Entry") -> bool:     # "self is WORSE than other"
        if self.count != other.count:
            return self.count < other.count        # "<" ⇒ smaller count on top
        return self.word > other.word              # ">" ⇒ larger word on top

def top_k_frequent_words(words: list[str], k: int) -> list[str]:
    cnt = Counter(words)
    # We want: higher count first; equal count → lexicographically SMALLER first.
    pq: list[_Entry] = []
    for w, c in cnt.items():
        heapq.heappush(pq, _Entry(w, c))
        if len(pq) > k:
            heapq.heappop(pq)                      # evict the worst
    res = [''] * len(pq)
    for i in range(len(pq) - 1, -1, -1):
        res[i] = heapq.heappop(pq).word
    return res                                     # popped worst-first ⇒ fill BACKWARDS
# Two things people get wrong and both are fatal here:
#  1. A heap's ordering means "a comes BEFORE b" ⇒ top is the FIRST in that order (heapq is
#     a min-heap; C++ priority_queue is the opposite). When mixing two keys with opposite
#     directions, write the comparator as "is a WORSE than b" and read it out loud on an
#     example before trusting it. Shortcut: push tuples (count, NegatedWordRank) or use sorted().
#  2. Popping gives worst → best, so the result must be filled back-to-front (or reversed).
# Simpler alternative to state: sorted(cnt, key=lambda w: (-cnt[w], w))[:k] — O(u log u),
# obviously correct. Do that if the heap comparator is fighting you.
```

---

## 2. Heap + hash map: "kth largest" and streaming order

```python
# LC 703 Kth Largest Element in a Stream — min-heap capped at k.
import heapq

class KthLargest:
    def __init__(self, k: int, nums: list[int]):
        self.pq: list[int] = []                   # MIN-heap (heapq default): top is the kth largest
        self.k = k
        for x in nums:
            self.add(x)

    def add(self, val: int) -> int:
        heapq.heappush(self.pq, val)
        if len(self.pq) > self.k:
            heapq.heappop(self.pq)                # drop everything below the top k
        return self.pq[0]                         # the smallest of the k largest
# INVARIANT to say: "the heap always holds exactly the k largest values seen, so its minimum
# IS the kth largest." O(log k) per add, O(k) space.
# 215 Kth Largest in an Array is the same idea, or quickselect for O(n) average.
```

For median-from-stream (295) and its two-heap balance rule, see toolkit 09 §3 — it belongs with
the streaming designs.

---

## 3. Ordered-map greedy — consuming counts from the smallest key

When items must form **runs of consecutive values**, the greedy is forced: the smallest
remaining value must start a run, because nothing smaller can ever absorb it. That requires
**ordered** iteration → `sorted(d)` / `sortedcontainers.SortedDict`.

```python
# LC 1296 Divide Array in Sets of K Consecutive Numbers (== 846 Hand of Straights).
from collections import Counter

def is_possible_divide(nums: list[int], k: int) -> bool:
    if len(nums) % k:
        return False                              # cheap impossibility check first
    cnt = Counter(nums)
    # Python has no ordered map in the stdlib: iterate the sorted distinct keys instead
    # (or use sortedcontainers.SortedDict — pip install sortedcontainers).
    for start in sorted(cnt):                     # smallest remaining MUST start a run
        need = cnt[start]                         # and all its copies start runs too
        if need == 0:
            continue                              # already consumed by an earlier run
        for v in range(start, start + k):
            if cnt.get(v, 0) < need:
                return False                      # can't complete the run
            cnt[v] -= need
    return True
# Two optimizations in one: consuming ALL `need` copies at once (not one run at a time) keeps
# it O(u·k) instead of O(n·k). The exchange argument for correctness: the minimum element has
# no smaller partner, so its run is uniquely determined — no choice means no backtracking.
# Guard: n % k != 0 → false. Skip zero counts (the analog of erase-at-zero) so each start is a live value.
```

Same greedy shape: 659 "split array into consecutive subsequences", which needs a second map
answering "can I extend an existing run?" — two maps, `cnt` (values remaining) and `endingAt`
(runs currently ending at each value). Prefer extending an existing run over starting a new one.

---

## 4. Scheduling by max frequency — the formula and the heap

```python
# LC 621 Task Scheduler — minimum total time with a cooldown of n between equal tasks.
from collections import Counter

def least_interval(tasks: list[str], n: int) -> int:
    cnt = Counter(tasks)
    max_freq = max(cnt.values())
    num_max = sum(1 for c in cnt.values() if c == max_freq)   # how many tasks tie at the max

    # Build the schedule around the most frequent task:
    #   A _ _ _ A _ _ _ A        (maxFreq-1) gaps of size (n+1), then the final block
    # Every tied task rides in the final block, hence + num_max.
    framed = (max_freq - 1) * (n + 1) + num_max
    # If there are enough other tasks, they fill all idle slots and nothing is wasted —
    # the answer is then simply the number of tasks.
    return max(framed, len(tasks))
# The max() is the entire subtlety: the formula counts IDLE time, which only exists when
# tasks are scarce. With many distinct tasks the frame overflows and the answer is just n.
# Draw the A _ _ _ A diagram on the whiteboard — that's the expected derivation.
# The heap simulation (below) is the answer for "output an actual schedule" or when tasks
# have distinct cooldowns.
```

```python
# LC 767 Reorganize String — no two adjacent equal. Feasibility + construction.
def reorganize_string(s: str) -> str:
    cnt = [0] * 26
    for c in s:
        cnt[ord(c) - ord('a')] += 1
    n = len(s)
    max_freq = max(cnt)
    # FEASIBILITY: the most frequent char needs a gap after each occurrence except the last.
    if max_freq > (n + 1) // 2:
        return ""

    # CONSTRUCTION without a heap: place the most frequent char at even indices first, then
    # fill the rest. Even slots number (n+1)/2, exactly the feasibility bound.
    max_char = cnt.index(max_freq)
    res = [' '] * n
    idx = 0

    def place(c: int, times: int) -> None:
        nonlocal idx
        while times > 0:
            times -= 1
            if idx >= n:
                idx = 1                           # switch from even slots to odd slots
            res[idx] = chr(ord('a') + c)
            idx += 2

    place(max_char, cnt[max_char])
    cnt[max_char] = 0
    for c in range(26):
        if cnt[c]:
            place(c, cnt[c])
            cnt[c] = 0
    return ''.join(res)
# The even-slot argument is cleaner and faster than the heap, and it explains WHY the bound
# is (n+1)/2. The heap version (always take the two most frequent remaining chars) is the
# one to write if the interviewer wants the general "k distance apart" version:

# LC 358 Rearrange String k Distance Apart — heap + cooldown QUEUE.
import heapq
from collections import Counter, deque

def rearrange_string(s: str, k: int) -> str:
    if k <= 1:
        return s
    cnt = Counter(s)
    pq = [(-f, c) for c, f in cnt.items()]        # max-heap by remaining count (negate for heapq)
    heapq.heapify(pq)
    cooling: deque[tuple[int, int, str]] = deque()    # (readyAtIndex, remaining, char)
    res: list[str] = []
    while len(res) < len(s):
        if pq:
            nf, c = heapq.heappop(pq)
            f = -nf
            res.append(c)
            if f - 1 > 0:
                cooling.append((len(res) + k - 1, f - 1, c))
        elif cooling:
            return ""                             # must idle, but idling is illegal
        # Release anything whose cooldown has expired.
        while cooling and cooling[0][0] <= len(res):
            t, f, c = cooling.popleft()
            heapq.heappush(pq, (-f, c))
    return ''.join(res)
# The heap+queue pair is THE template for every cooldown problem: heap = "available now,
# ordered by urgency", queue = "unavailable until time t", FIFO because cooldowns are equal.
# Greedy justification: always emitting the most-remaining task minimizes future forced idles
# (an exchange argument). Guard: k ≤ 1 needs no rearrangement.
```

**Feasibility formulas worth memorizing** (they answer "is it even possible?" instantly):

| Question | Condition |
|---|---|
| Rearrange so no two adjacent are equal | `maxFreq ≤ (n+1)/2` |
| Schedule with cooldown n, allowing idle | always possible; length = `max(n, (maxFreq−1)(n+1)+numMax)` |
| Rearrange k apart with **no** idle | `(maxFreq−1)·k + numMax ≤ n` |
| Form a palindrome | at most one odd count |
| Split into k-consecutive runs | `n % k == 0` + the greedy succeeds |

---

## 5. Counting problems that only *look* like they need order

```python
# LC 1207 Unique Number of Occurrences — counts of counts.
from collections import Counter

def unique_occurrences(arr: list[int]) -> bool:
    cnt = Counter(arr)
    freqs: set[int] = set()
    for v, c in cnt.items():
        if c in freqs:                            # already seen this count
            return False
        freqs.add(c)
    return True

# LC 2225 Find Players With Zero or One Losses — the output ORDER is the trap.
def find_winners(matches: list[list[int]]) -> list[list[int]]:
    losses: dict[int, int] = {}                   # dict is unordered for sorting: sort keys at the end
    for w, l in matches:
        losses.setdefault(w, 0)                   # winners must appear with 0 losses
        losses[l] = losses.get(l, 0) + 1
    res: list[list[int]] = [[], []]
    for p in sorted(losses):                      # output must be ascending
        if losses[p] == 0:
            res[0].append(p)
        elif losses[p] == 1:
            res[1].append(p)
    return res
# Sorting the keys at the end gives ordered output (the stdlib has no ordered map; a
# sortedcontainers.SortedDict would also do) — that's the legitimate reason for the sort here.
# The subtle bug: a player who only ever wins must still be inserted (with 0), otherwise
# they're missing from the answer.
```

| Problem | Shape |
|---|---|
| 387 First Unique Character | count pass, then **scan the string in order** for the first count-1 |
| 2351 First Letter to Appear Twice | seen-mask, return on the first repeat |
| 3121 Special Characters II | first-uppercase index vs last-lowercase index |
| 1512 / 2364 | pair counting → toolkit 02 §2 |
| 594 Longest Harmonious Subsequence | `max(cnt[v] + cnt[v+1])` over values present |
| 2150 Lonely Numbers | `cnt[v]==1 && !cnt[v-1] && !cnt[v+1]` |
| 2784 Check if Array is Good | sorted equals `[1..n-1, n-1]`, or count check |
| 1189 / 1160 / 383 | per-word feasibility from a count array |
| 3016 Min Pushes to Type | counts sorted desc, `Σ cnt[i] · (i/8 + 1)` |

```python
# LC 387 First Unique Character — the "count then re-scan in order" idiom.
from collections import Counter

def first_uniq_char(s: str) -> int:
    cnt = Counter(s)
    for i, ch in enumerate(s):
        if cnt[ch] == 1:
            return i                              # scan the STRING, not the map — order matters
    return -1
# Iterating the map instead of the string is the classic wrong answer in C++ (unordered_map has
# no order). Python dicts keep insertion order, so it would work by accident here, but scanning
# the string is still the clearer, order-independent idiom.
```

---

## 6. Two special orderings on your list

```python
# LC 1048 Longest String Chain — sort by LENGTH, then DP over a hash map of words.
def longest_str_chain(words: list[str]) -> int:
    words.sort(key=len)
    best: dict[str, int] = {}                     # word -> longest chain ending at it
    ans = 0
    for w in words:
        cur = 1
        for i in range(len(w)):                   # try deleting each character
            pred = w[:i] + w[i + 1:]
            if pred in best:
                cur = max(cur, best[pred] + 1)
        best[w] = max(best.get(w, 0), cur)        # max() guards duplicate words
        ans = max(ans, cur)
    return ans
# Sorting by length makes every predecessor already processed — that's what licenses the DP.
# Generating the L predecessors (delete one char) is cheaper than checking all pairs: O(n·L²)
# versus O(n²·L). Recognizing "predecessors are enumerable" is the key move, and it's the
# same instinct as 139 Word Break (toolkit 12 §5).

# LC 1046-style / 2034 preview: when counts CHANGE and you need the extreme repeatedly,
# use a sorted multiset (sortedcontainers.SortedList) or a lazy heap — see toolkit 09 §5.
```

---

## Edge-case quick list for this toolkit

- Bucket size must be `n + 1` (a count can equal n); walk buckets descending for top-K.
- Python `heapq` is a min-heap and orders by `__lt__`/tuples (unlike C++ `priority_queue`, where **top is last**); write the comparator as "is a worse
  than b" and trace one example.
- Popping a size-k heap yields worst→best: fill the result backwards or reverse it.
- Ties in top-K word problems need an explicit rule; if the comparator is confusing, sort
  instead and say why.
- Ordered greedy (846/1296) needs sorted keys (`sorted(cnt)` / `SortedDict`) and skipping zero counts; consume all copies at once.
- 621: `max(framed, n)`; count how many tasks tie at the max frequency.
- 767: check `maxFreq ≤ (n+1)/2` before constructing; place the max-frequency char first.
- 358: heap + FIFO cooldown queue; empty heap with a non-empty queue ⇒ impossible.
- 387-style problems: re-scan the **input order**, never the map's order.
- Players/items with zero events must still be inserted (2225).
