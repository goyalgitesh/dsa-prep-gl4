# Toolkit 09 — Streaming & Time-Based Design

> Covers: lazy purging (rate limiters, recent calls), fixed-window circular buffers (hit
> counter, moving average), two-heaps median, versioned/append-only logs with binary search
> (time-based KV, snapshots), lazy-deletion heaps versus a `TreeMap` of counts (stock price), and
> multi-index designs (Twitter).

**The three laws of streaming design:**

1. **Time only moves forward** ⇒ anything older than the window is dead. Delete it lazily, on
   the next call, and the amortized cost is O(1).
2. **Never mutate history** ⇒ versioned reads are an append-only log plus a binary search.
3. **A heap can't delete from the middle** ⇒ either lazy-delete (validate on pop) or use a
   `TreeMap` counts (multiset).

---

## 1. Lazy purge — rate limiters and recent-call counters

```java
// LC 933 Number of Recent Calls — how many pings in (t−3000, t].
class RecentCounter {
    // INVARIANT: q holds exactly the pings inside the current window, oldest at the front.
    // Pings arrive in increasing t (given), so anything that falls out of the window can
    // never come back — purging from the front is safe and permanent.
    private final Queue<Integer> q = new ArrayDeque<>();

    public int ping(int t) {
        q.offer(t);
        while (q.peek() < t - 3000) q.poll();        // purge stale, front-first
        return q.size();
    }
}
// Amortized O(1): each ping is pushed once and popped at most once over the object's life.
// The monotonic-t guarantee is doing real work — say that you rely on it. If timestamps could
// arrive out of order you'd need an ordered multiset (TreeMap of counts) (or a BIT over time) instead.
```

```java
// LC 359 Logger Rate Limiter — print a message at most once per 10 seconds.
class Logger {
    // INVARIANT: next.get(msg) == the earliest timestamp at which msg may print again.
    private final Map<String, Integer> next = new HashMap<>();

    public boolean shouldPrintMessage(int timestamp, String message) {
        Integer allowed = next.get(message);
        if (allowed != null && timestamp < allowed) return false;
        next.put(message, timestamp + 10);
        return true;
    }
}
// Storing "next allowed time" rather than "last printed time" removes the arithmetic from the
// comparison — one fewer place to get an off-by-one. Note `<` not `<=`: exactly 10 seconds
// later IS allowed.
// THE FOLLOW-UP THEY ALWAYS ASK: "this map grows forever — what if there are millions of
// distinct messages?" Answer: keep a queue of (msg, expiry) alongside it and purge expired
// entries on each call (bounded memory), or shard by time bucket and drop old buckets. Having
// that answer ready is the difference between hire and no-hire on this problem.
```

---

## 2. Fixed-window circular buffers

```java
// LC 362 Design Hit Counter — hits in the past 300 seconds.
class HitCounter {
    // Only 300 distinct seconds can ever matter, so allocate exactly 300 slots.
    // INVARIANT: times[i] is the second currently occupying slot i; hits[i] its count.
    // A slot whose stored second is stale is treated as empty and overwritten.
    private final int[] times = new int[300], hits = new int[300];

    public HitCounter() {}
    public void hit(int timestamp) {
        int i = timestamp % 300;
        if (times[i] != timestamp) { times[i] = timestamp; hits[i] = 1; }  // slot recycled
        else hits[i]++;
    }
    public int getHits(int timestamp) {
        int total = 0;
        for (int i = 0; i < 300; i++)
            if (timestamp - times[i] < 300) total += hits[i];   // still inside the window
        return total;
    }
}
// O(1) hit, O(300) getHits, O(300) space — independent of the number of hits. This is the
// "bucket by time modulo window" idea, and it's the right answer whenever the window is a
// fixed constant.
// The queue-of-timestamps alternative is O(1) amortized but O(hits) space; say both and note
// the tradeoff. FOLLOW-UPS to have ready: (a) huge hit rate → this design already handles it,
// since concurrent hits in the same second just increment; (b) window of a day at second
// granularity → 86400 slots is still fine; (c) distributed → per-node counters, merged.
```

```java
// LC 346 Moving Average from Data Stream.
class MovingAverage {
    // INVARIANT: sum == the sum of the values currently in the window.
    private final int[] buf;
    private int head = 0, count = 0;
    private final int size;
    private double sum = 0;

    public MovingAverage(int size) { buf = new int[size]; this.size = size; }
    public double next(int val) {
        if (count == size) { sum -= buf[head]; head = (head + 1) % size; count--; }
        buf[(head + count) % size] = val;
        sum += val;
        count++;
        return sum / count;
    }
}
// Keeping a RUNNING SUM instead of re-summing the buffer is the entire optimization: O(1)
// per call. Floating-point drift over millions of calls is a legitimate remark — with integers
// you can keep `long sum` and divide only at the end, which is exact.
```

---

## 3. Two heaps — median from a stream

```java
// LC 295 Find Median from Data Stream.
class MedianFinder {
    // INVARIANT: lo is a MAX-heap of the smaller half, hi a MIN-heap of the larger half;
    //            every element of lo <= every element of hi;
    //            lo.size() == hi.size() or lo.size() == hi.size() + 1.
    private final PriorityQueue<Integer> lo = new PriorityQueue<>(Collections.reverseOrder());  // max-heap
    private final PriorityQueue<Integer> hi = new PriorityQueue<>();                            // min-heap

    public void addNum(int num) {
        lo.offer(num);           // 1. always push into lo...
        hi.offer(lo.poll());     // 2. ...move its largest to hi (guarantees the ordering)
        if (hi.size() > lo.size()) { lo.offer(hi.poll()); }   // 3. rebalance
    }
    public double findMedian() {
        return lo.size() > hi.size() ? lo.peek()
                                     : ((double) lo.peek() + hi.peek()) / 2.0;
    }
}
// The push-then-shuffle sequence is what makes it foolproof: instead of branching on "which
// heap does num belong to?", unconditionally route it through lo → hi, then fix the sizes.
// Fewer branches, no wrong-side bugs.
// Guards: `(lo.peek() + hi.peek())` can overflow int for large values → cast to double (as above) or use
// long. findMedian on an empty stream is undefined — ask.
// FOLLOW-UPS: (a) sliding-window median (480) → the heaps need arbitrary deletion, so use
// two multisets (TreeMap counts) or lazy deletion; (b) values in a small range (0..100) → a counting array
// gives O(100) median with O(1) updates; (c) percentiles → BIT over the value range.
```

---

## 4. Versioned reads — append-only log + binary search

```java
// LC 981 Time Based Key-Value Store.
class TimeMap {
    // INVARIANT: log.get(key) is a list of (timestamp, value) with STRICTLY INCREASING
    //            timestamps — guaranteed by the problem's "set is called with strictly
    //            increasing timestamps", so appending keeps it sorted for free.
    private record Entry(int time, String value) {}
    private final Map<String, List<Entry>> log = new HashMap<>();

    public void set(String key, String value, int timestamp) {
        log.computeIfAbsent(key, k -> new ArrayList<>()).add(new Entry(timestamp, value));   // O(1) append, no sorting
    }
    public String get(String key, int timestamp) {
        List<Entry> v = log.get(key);
        if (v == null) return "";
        // Want the LAST entry with time <= timestamp.
        // Find the first entry STRICTLY after timestamp (upperBound); step back one.
        int lo = 0, hi = v.size();                          // hand-rolled binary search
        while (lo < hi) {                                   // find first index with time > ts
            int mid = lo + (hi - lo) / 2;
            if (v.get(mid).time() <= timestamp) lo = mid + 1; else hi = mid;
        }
        return lo == 0 ? "" : v.get(lo - 1).value();        // lo == 0 ⇒ nothing early enough
    }
}
// Two design points: (1) never mutate history, just append — that's what makes reads at any
// timestamp possible; (2) the binary search is "last ≤ x", which is `upperBound` minus one,
// and `lo == 0` is the not-found case. Write the loop rather than fighting a comparator on
// (int, String) entries or Arrays.binarySearch's "-(insertion point) - 1" return value.
// If timestamps were NOT increasing you'd need a TreeMap<Integer,String> per key
// (O(log n) insert, floorEntry for the query) — say that you checked the guarantee.

// LC 1146 Snapshot Array — same pattern, per INDEX instead of per key.
class SnapshotArray {
    // history[i] = list of {snapId, value} for index i, snapIds increasing.
    // Only CHANGED indices get an entry, so memory is O(number of set calls), not O(n·snaps).
    private final List<int[]>[] history;
    private int snapId = 0;

    @SuppressWarnings("unchecked")
    public SnapshotArray(int length) {
        history = new List[length];
        for (int i = 0; i < length; i++) {
            history[i] = new ArrayList<>();
            history[i].add(new int[]{-1, 0});                // baseline: value 0 before any snap
        }
    }
    public void set(int index, int val) {
        List<int[]> h = history[index];
        int[] back = h.get(h.size() - 1);
        if (back[0] == snapId) back[1] = val;                // same snapshot → overwrite
        else h.add(new int[]{snapId, val});                  // new snapshot → append
    }
    public int snap() { return snapId++; }                   // O(1): just a counter!
    public int get(int index, int snap_id) {
        List<int[]> h = history[index];
        int lo = 0, hi = h.size();
        while (lo < hi) { int mid = (lo + hi) / 2; if (h.get(mid)[0] <= snap_id) lo = mid + 1; else hi = mid; }
        return h.get(lo - 1)[1];                             // baseline guarantees lo >= 1
    }
}
// `snap()` being a pure counter is the insight — copying the array per snapshot is the naive
// O(n) design and it's what the problem is testing you against. The {-1, 0} baseline entry
// removes the not-found branch from get(). Overwriting within the same snapId keeps each
// index's log strictly increasing in snapId.
```

---

## 5. Lazy deletion vs a TreeMap of counts — when values are updated

```java
// LC 2034 Stock Price Fluctuation — updates can CORRECT an earlier timestamp's price.
class StockPrice {
    // INVARIANT: price.get(t) is the current price at time t (corrections overwrite);
    //            ms is a multiset (TreeMap price -> count) containing exactly the CURRENT
    //            prices (one per timestamp);
    //            latest == the maximum timestamp seen.
    private final Map<Integer, Integer> price = new HashMap<>();
    private final TreeMap<Integer, Integer> ms = new TreeMap<>();
    private int latest = 0;

    public void update(int timestamp, int p) {
        Integer old = price.get(timestamp);
        if (old != null) {
            // remove ONE copy: decrement the count, drop the key only at zero
            if (ms.merge(old, -1, Integer::sum) == 0) ms.remove(old);
        }
        price.put(timestamp, p);
        ms.merge(p, 1, Integer::sum);
        latest = Math.max(latest, timestamp);
    }
    public int current() { return price.get(latest); }
    public int maximum() { return ms.lastKey(); }
    public int minimum() { return ms.firstKey(); }
}
// This is THE problem for the multiset-vs-heap decision. A heap can't remove a corrected
// price, so you'd need lazy deletion: keep {price, timestamp} in the heap and, on peek(),
// discard entries whose price no longer matches price.get(timestamp):
//
//   while (!pq.isEmpty() && price.get(pq.peek()[1]) != pq.peek()[0]) pq.poll();
//
// State both, then pick the multiset for clarity. Decrementing the count (not map.remove(price))
// is mandatory, since remove(price) would drop every copy.
// Guard: `latest` must be tracked separately — the max timestamp is not the max price.
```

---

## 6. Multi-index designs — LC 355 Design Twitter

```java
// LC 355 Design Twitter — the "several structures, one per query" design.
class Twitter {
    // INVARIANT: tweets.get(u) is user u's own tweets, oldest→newest (append-only, so the tail
    //            is the most recent); following.get(u) excludes u itself; `clock` orders all
    //            tweets globally so feeds from different users are comparable.
    private int clock = 0;
    private final Map<Integer, List<int[]>> tweets = new HashMap<>();      // user -> {time, tweetId}
    private final Map<Integer, Set<Integer>> following = new HashMap<>();  // user -> followees

    public void postTweet(int userId, int tweetId) {
        tweets.computeIfAbsent(userId, k -> new ArrayList<>()).add(new int[]{clock++, tweetId});
    }
    public List<Integer> getNewsFeed(int userId) {
        // K-WAY MERGE of the tails: push each relevant user's newest tweet, pop the best,
        // push that user's previous tweet. Only ever touches ~10 tweets per user.
        // Heap entry: {time, tweetId, ownerId, indexIntoTheirList}, max-heap on time
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(b[0], a[0]));
        seed(pq, userId);                                   // your own tweets count
        for (int f : following.getOrDefault(userId, Set.of())) if (f != userId) seed(pq, f);

        List<Integer> feed = new ArrayList<>();
        while (!pq.isEmpty() && feed.size() < 10) {
            int[] top = pq.poll();
            int id = top[1], u = top[2], i = top[3];
            feed.add(id);
            if (i > 0) {
                int[] prev = tweets.get(u).get(i - 1);
                pq.offer(new int[]{prev[0], prev[1], u, i - 1});
            }
        }
        return feed;
    }
    private void seed(PriorityQueue<int[]> pq, int u) {
        List<int[]> list = tweets.get(u);
        if (list == null || list.isEmpty()) return;
        int i = list.size() - 1;
        pq.offer(new int[]{list.get(i)[0], list.get(i)[1], u, i});
    }
    public void follow(int a, int b)   { if (a != b) following.computeIfAbsent(a, k -> new HashSet<>()).add(b); }
    public void unfollow(int a, int b) { Set<Integer> s = following.get(a); if (s != null) s.remove(b); }
}
// Complexity: O(F log F + 10 log F) per feed, where F = number of followees — NOT O(total
// tweets). The k-way merge on sorted tails is what buys that.
// The design discussion this problem exists for — have both directions ready:
//   PULL (this code): cheap writes, expensive reads. Good when users follow few accounts.
//   PUSH (fan-out on write): maintain a materialized feed per user; cheap reads, but a
//     celebrity with 10M followers makes one tweet do 10M writes.
//   HYBRID (what Twitter actually does): push for normal users, pull for celebrities.
// Guards: follow(a,a) must not duplicate you in the feed; unfollow of a non-followee is a
// no-op; a user with no tweets must not seed the heap.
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
- A `TreeMap` multiset's `remove(v)` deletes every copy — decrement the count and remove the key only at zero.
- Versioned get: "last ≤ x" is the upper-bound index minus 1 (hand-rolled binary search); handle `lo == 0` (or plant a baseline entry).
- `snap()` is a counter, never a copy.
- Twitter: exclude self-follow, seed only non-empty tweet lists, and cap the feed at 10.
- Always state the unbounded-memory follow-up and its fix.
