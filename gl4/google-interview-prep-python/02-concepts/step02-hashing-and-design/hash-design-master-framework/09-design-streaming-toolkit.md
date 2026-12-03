# Toolkit 09 — Streaming & Time-Based Design

> Covers: lazy purging (rate limiters, recent calls), fixed-window circular buffers (hit
> counter, moving average), two-heaps median, versioned/append-only logs with binary search
> (time-based KV, snapshots), lazy-deletion heaps versus `SortedList` (stock price), and
> multi-index designs (Twitter).

**The three laws of streaming design:**

1. **Time only moves forward** ⇒ anything older than the window is dead. Delete it lazily, on
   the next call, and the amortized cost is O(1).
2. **Never mutate history** ⇒ versioned reads are an append-only log plus a binary search.
3. **A heap can't delete from the middle** ⇒ either lazy-delete (validate on pop) or use a
   `SortedList`.

---

## 1. Lazy purge — rate limiters and recent-call counters

```python
# LC 933 Number of Recent Calls — how many pings in (t−3000, t].
from collections import deque

class RecentCounter:
    # INVARIANT: q holds exactly the pings inside the current window, oldest at the front.
    # Pings arrive in increasing t (given), so anything that falls out of the window can
    # never come back — purging from the front is safe and permanent.
    def __init__(self):
        self.q: deque[int] = deque()

    def ping(self, t: int) -> int:
        self.q.append(t)
        while self.q[0] < t - 3000:               # purge stale, front-first
            self.q.popleft()
        return len(self.q)
# Amortized O(1): each ping is pushed once and popped at most once over the object's life.
# The monotonic-t guarantee is doing real work — say that you rely on it. If timestamps could
# arrive out of order you'd need an ordered multiset (or a BIT over time) instead.
```

```python
# LC 359 Logger Rate Limiter — print a message at most once per 10 seconds.
class Logger:
    # INVARIANT: next_[msg] == the earliest timestamp at which msg may print again.
    def __init__(self):
        self.next_: dict[str, int] = {}

    def shouldPrintMessage(self, timestamp: int, message: str) -> bool:
        if message in self.next_ and timestamp < self.next_[message]:
            return False
        self.next_[message] = timestamp + 10
        return True
# Storing "next allowed time" rather than "last printed time" removes the arithmetic from the
# comparison — one fewer place to get an off-by-one. Note `<` not `<=`: exactly 10 seconds
# later IS allowed.
# THE FOLLOW-UP THEY ALWAYS ASK: "this map grows forever — what if there are millions of
# distinct messages?" Answer: keep a queue of (msg, expiry) alongside it and purge expired
# entries on each call (bounded memory), or shard by time bucket and drop old buckets. Having
# that answer ready is the difference between hire and no-hire on this problem.
```

---

## 2. Fixed-window circular buffers

```python
# LC 362 Design Hit Counter — hits in the past 300 seconds.
class HitCounter:
    # Only 300 distinct seconds can ever matter, so allocate exactly 300 slots.
    # INVARIANT: times[i] is the second currently occupying slot i; hits[i] its count.
    # A slot whose stored second is stale is treated as empty and overwritten.
    def __init__(self):
        self.times = [0] * 300
        self.hits = [0] * 300

    def hit(self, timestamp: int) -> None:
        i = timestamp % 300
        if self.times[i] != timestamp:            # slot recycled
            self.times[i] = timestamp
            self.hits[i] = 1
        else:
            self.hits[i] += 1

    def getHits(self, timestamp: int) -> int:
        total = 0
        for i in range(300):
            if timestamp - self.times[i] < 300:   # still inside the window
                total += self.hits[i]
        return total
# O(1) hit, O(300) getHits, O(300) space — independent of the number of hits. This is the
# "bucket by time modulo window" idea, and it's the right answer whenever the window is a
# fixed constant.
# The queue-of-timestamps alternative is O(1) amortized but O(hits) space; say both and note
# the tradeoff. FOLLOW-UPS to have ready: (a) huge hit rate → this design already handles it,
# since concurrent hits in the same second just increment; (b) window of a day at second
# granularity → 86400 slots is still fine; (c) distributed → per-node counters, merged.
```

```python
# LC 346 Moving Average from Data Stream.
class MovingAverage:
    # INVARIANT: total == the sum of the values currently in the window.
    def __init__(self, size: int):
        self.buf = [0] * size
        self.head = 0
        self.count = 0
        self.size = size
        self.total = 0                            # int sum: exact (Python ints never overflow)

    def next(self, val: int) -> float:
        if self.count == self.size:
            self.total -= self.buf[self.head]
            self.head = (self.head + 1) % self.size
            self.count -= 1
        self.buf[(self.head + self.count) % self.size] = val
        self.total += val
        self.count += 1
        return self.total / self.count
# Keeping a RUNNING SUM instead of re-summing the buffer is the entire optimization: O(1)
# per call. Floating-point drift over millions of calls is a legitimate remark — with integers
# you can keep an int sum (as here) and divide only at the end, which is exact.
```

---

## 3. Two heaps — median from a stream

```python
# LC 295 Find Median from Data Stream.
import heapq

class MedianFinder:
    # INVARIANT: lo is a MAX-heap of the smaller half (stored negated in heapq), hi a MIN-heap
    #            of the larger half; every element of lo <= every element of hi;
    #            len(lo) == len(hi) or len(lo) == len(hi) + 1.
    def __init__(self):
        self.lo: list[int] = []                   # max-heap via negation
        self.hi: list[int] = []                   # min-heap

    def addNum(self, num: int) -> None:
        heapq.heappush(self.lo, -num)             # 1. always push into lo...
        heapq.heappush(self.hi, -heapq.heappop(self.lo))   # 2. ...move its largest to hi (guarantees the ordering)
        if len(self.hi) > len(self.lo):           # 3. rebalance
            heapq.heappush(self.lo, -heapq.heappop(self.hi))

    def findMedian(self) -> float:
        if len(self.lo) > len(self.hi):
            return float(-self.lo[0])
        return (-self.lo[0] + self.hi[0]) / 2.0
# The push-then-shuffle sequence is what makes it foolproof: instead of branching on "which
# heap does num belong to?", unconditionally route it through lo → hi, then fix the sizes.
# Fewer branches, no wrong-side bugs.
# Guards: `(lo_top + hi_top)` can overflow a 32-bit int in C++/Java; Python ints don't overflow.
# findMedian on an empty stream is undefined — ask.
# FOLLOW-UPS: (a) sliding-window median (480) → the heaps need arbitrary deletion, so use
# two sorted multisets (sortedcontainers.SortedList) or lazy deletion; (b) values in a small
# range (0..100) → a counting array gives O(100) median with O(1) updates; (c) percentiles →
# BIT over the value range.
```

---

## 4. Versioned reads — append-only log + binary search

```python
# LC 981 Time Based Key-Value Store.
from collections import defaultdict

class TimeMap:
    # INVARIANT: log[key] is a list of (timestamp, value) with STRICTLY INCREASING
    #            timestamps — guaranteed by the problem's "set is called with strictly
    #            increasing timestamps", so appending keeps it sorted for free.
    def __init__(self):
        self.log: dict[str, list[tuple[int, str]]] = defaultdict(list)

    def set(self, key: str, value: str, timestamp: int) -> None:
        self.log[key].append((timestamp, value))  # O(1) append, no sorting

    def get(self, key: str, timestamp: int) -> str:
        if key not in self.log:
            return ""
        v = self.log[key]
        # Want the LAST entry with time <= timestamp.
        # Find the first entry STRICTLY after timestamp; step back one.
        lo, hi = 0, len(v)                        # hand-rolled to avoid sentinel
        while lo < hi:                            # find first index with time > ts
            mid = lo + (hi - lo) // 2
            if v[mid][0] <= timestamp:
                lo = mid + 1
            else:
                hi = mid
        return "" if lo == 0 else v[lo - 1][1]    # lo == 0 ⇒ nothing early enough
# Two design points: (1) never mutate history, just append — that's what makes reads at any
# timestamp possible; (2) the binary search is "last ≤ x", which is `bisect_right` minus one,
# and `lo == 0` is the not-found case. Write the loop rather than fighting a sentinel tuple
# like (timestamp, chr(0x10FFFF)) with bisect.
# If timestamps were NOT increasing you'd need a sorted structure per key
# (bisect.insort is O(n); SortedList is O(log n)) — say that you checked the guarantee.

# LC 1146 Snapshot Array — same pattern, per INDEX instead of per key.
class SnapshotArray:
    # history[i] = list of (snapId, value) for index i, snapIds increasing.
    # Only CHANGED indices get an entry, so memory is O(number of set calls), not O(n·snaps).
    def __init__(self, length: int):
        # baseline: value 0 before any snap
        self.history: list[list[list[int]]] = [[[-1, 0]] for _ in range(length)]
        self.snap_id = 0

    def set(self, index: int, val: int) -> None:
        h = self.history[index]
        if h[-1][0] == self.snap_id:              # same snapshot → overwrite
            h[-1][1] = val
        else:                                     # new snapshot → append
            h.append([self.snap_id, val])

    def snap(self) -> int:                        # O(1): just a counter!
        self.snap_id += 1
        return self.snap_id - 1

    def get(self, index: int, snap_id: int) -> int:
        h = self.history[index]
        lo, hi = 0, len(h)
        while lo < hi:
            mid = (lo + hi) // 2
            if h[mid][0] <= snap_id:
                lo = mid + 1
            else:
                hi = mid
        return h[lo - 1][1]                       # baseline guarantees lo >= 1
# `snap()` being a pure counter is the insight — copying the array per snapshot is the naive
# O(n) design and it's what the problem is testing you against. The (-1, 0) baseline entry
# removes the not-found branch from get(). Overwriting within the same snapId keeps each
# index's log strictly increasing in snapId.
```

---

## 5. Lazy deletion vs `SortedList` — when values are updated

```python
# LC 2034 Stock Price Fluctuation — updates can CORRECT an earlier timestamp's price.
from sortedcontainers import SortedList   # pip install sortedcontainers; or use bisect.insort on a list

class StockPrice:
    # INVARIANT: price[t] is the current price at time t (corrections overwrite);
    #            ms is a sorted multiset containing exactly the CURRENT prices (one per timestamp);
    #            latest == the maximum timestamp seen.
    def __init__(self):
        self.price: dict[int, int] = {}
        self.ms = SortedList()
        self.latest = 0

    def update(self, timestamp: int, p: int) -> None:
        if timestamp in self.price:
            self.ms.remove(self.price[timestamp])  # remove ONE copy (SortedList.remove removes one)
        self.price[timestamp] = p
        self.ms.add(p)
        self.latest = max(self.latest, timestamp)

    def current(self) -> int:
        return self.price[self.latest]

    def maximum(self) -> int:
        return self.ms[-1]

    def minimum(self) -> int:
        return self.ms[0]
# This is THE problem for the sorted-multiset-vs-heap decision. A heap can't remove a corrected
# price, so you'd need lazy deletion: keep (price, timestamp) in the heap and, on top,
# discard entries whose price no longer matches price[timestamp]:
#
#   while pq and price[pq[0][1]] != pq[0][0]: heapq.heappop(pq)      # (max-heap: negate the price)
#
# State both, then pick the sorted multiset for clarity. Removing exactly one copy is mandatory.
# Guard: `latest` must be tracked separately — the max timestamp is not the max price.
```

---

## 6. Multi-index designs — LC 355 Design Twitter

```python
# LC 355 Design Twitter — the "several structures, one per query" design.
import heapq
from collections import defaultdict

class Twitter:
    # INVARIANT: tweets[u] is user u's own tweets, oldest→newest (append-only, so the tail
    #            is the most recent); following[u] excludes u itself; `clock` orders all
    #            tweets globally so feeds from different users are comparable.
    def __init__(self):
        self.clock = 0
        self.tweets: dict[int, list[tuple[int, int]]] = defaultdict(list)   # user -> (time, tweetId)
        self.following: dict[int, set[int]] = defaultdict(set)              # user -> followees

    def postTweet(self, userId: int, tweetId: int) -> None:
        self.tweets[userId].append((self.clock, tweetId))
        self.clock += 1

    def getNewsFeed(self, userId: int) -> list[int]:
        # K-WAY MERGE of the tails: push each relevant user's newest tweet, pop the best,
        # push that user's previous tweet. Only ever touches ~10 tweets per user.
        # Heap entry: (-time, tweetId, ownerId, indexIntoTheirList)  — negated time = max-heap
        pq: list[tuple[int, int, int, int]] = []

        def seed(u: int) -> None:
            if u not in self.tweets or not self.tweets[u]:
                return
            i = len(self.tweets[u]) - 1
            t, tid = self.tweets[u][i]
            heapq.heappush(pq, (-t, tid, u, i))

        seed(userId)                              # your own tweets count
        for f in self.following[userId]:
            if f != userId:
                seed(f)

        feed: list[int] = []
        while pq and len(feed) < 10:
            _, tid, u, i = heapq.heappop(pq)
            feed.append(tid)
            if i > 0:
                t, tid2 = self.tweets[u][i - 1]
                heapq.heappush(pq, (-t, tid2, u, i - 1))
        return feed

    def follow(self, a: int, b: int) -> None:
        if a != b:
            self.following[a].add(b)

    def unfollow(self, a: int, b: int) -> None:
        self.following[a].discard(b)
# Complexity: O(F log F + 10 log F) per feed, where F = number of followees — NOT O(total
# tweets). The k-way merge on sorted tails is what buys that.
# The design discussion this problem exists for — have both directions ready:
#   PULL (this code): cheap writes, expensive reads. Good when users follow few accounts.
#   PUSH (fan-out on write): maintain a materialized feed per user; cheap reads, but a
#     celebrity with 10M followers makes one tweet do 10M writes.
#   HYBRID (what Twitter actually does): push for normal users, pull for celebrities.
# Guards: follow(a,a) must not duplicate you in the feed; unfollow of a non-followee is a
# no-op; a user with no tweets must not seed the heap.
```

---

## 7. Design checklist for streaming problems

Before coding any streaming/time design, answer these five out loud:

```
1. Are timestamps GUARANTEED increasing?      → if yes, append-only + front purge.
                                                 if no, you need an ordered structure.
2. Is the window FIXED (300s) or ROLLING by count? → fixed ⇒ modulo buckets; count ⇒ deque.
3. Can historical values be CORRECTED?        → yes ⇒ multiset / lazy-delete heap, not a heap.
4. Must reads see a PAST version?             → append-only log + binary search.
5. What is the memory bound if the stream never ends? → name the purge or the cap. Interviewers
   always ask this, and "the map grows forever" is a real defect.
```

---

## Edge-case quick list for this toolkit

- Purge with `while`, from the front, and only when order is guaranteed monotonic.
- Hit counter: compare `timestamp - times[i] < window`, and recycle a slot when its stored
  second differs.
- Moving average: subtract the evicted value from the running sum; divide by `count`, not
  `size`, while filling.
- Median: push through `lo` then rebalance; cast to `double` before averaging the two tops.
- A sorted multiset must remove exactly ONE copy (`SortedList.remove(v)` / `del lst[bisect_left(lst, v)]`) — never filter out every copy.
- Versioned get: "last ≤ x" is `bisect_right − 1`; handle `lo == 0` (or plant a baseline entry).
- `snap()` is a counter, never a copy.
- Twitter: exclude self-follow, seed only non-empty tweet lists, and cap the feed at 10.
- Always state the unbounded-memory follow-up and its fix.
