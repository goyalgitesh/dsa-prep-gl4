# Toolkit 09 — Streaming & Time-Based Design

> Covers: lazy purging (rate limiters, recent calls), fixed-window circular buffers (hit
> counter, moving average), two-heaps median, versioned/append-only logs with binary search
> (time-based KV, snapshots), lazy-deletion heaps versus multiset (stock price), and
> multi-index designs (Twitter).

**The three laws of streaming design:**

1. **Time only moves forward** ⇒ anything older than the window is dead. Delete it lazily, on
   the next call, and the amortized cost is O(1).
2. **Never mutate history** ⇒ versioned reads are an append-only log plus a binary search.
3. **A heap can't delete from the middle** ⇒ either lazy-delete (validate on pop) or use a
   `multiset`.

---

## 1. Lazy purge — rate limiters and recent-call counters

```cpp
// LC 933 Number of Recent Calls — how many pings in (t−3000, t].
class RecentCounter {
    // INVARIANT: q holds exactly the pings inside the current window, oldest at the front.
    // Pings arrive in increasing t (given), so anything that falls out of the window can
    // never come back — purging from the front is safe and permanent.
    queue<int> q;
public:
    int ping(int t) {
        q.push(t);
        while (q.front() < t - 3000) q.pop();        // purge stale, front-first
        return q.size();
    }
};
// Amortized O(1): each ping is pushed once and popped at most once over the object's life.
// The monotonic-t guarantee is doing real work — say that you rely on it. If timestamps could
// arrive out of order you'd need an ordered multiset (or a BIT over time) instead.
```

```cpp
// LC 359 Logger Rate Limiter — print a message at most once per 10 seconds.
class Logger {
    // INVARIANT: next[msg] == the earliest timestamp at which msg may print again.
    unordered_map<string,int> next;
public:
    bool shouldPrintMessage(int timestamp, string message) {
        auto it = next.find(message);
        if (it != next.end() && timestamp < it->second) return false;
        next[message] = timestamp + 10;
        return true;
    }
};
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

```cpp
// LC 362 Design Hit Counter — hits in the past 300 seconds.
class HitCounter {
    // Only 300 distinct seconds can ever matter, so allocate exactly 300 slots.
    // INVARIANT: times[i] is the second currently occupying slot i; hits[i] its count.
    // A slot whose stored second is stale is treated as empty and overwritten.
    vector<int> times, hits;
public:
    HitCounter() : times(300, 0), hits(300, 0) {}
    void hit(int timestamp) {
        int i = timestamp % 300;
        if (times[i] != timestamp) { times[i] = timestamp; hits[i] = 1; }  // slot recycled
        else hits[i]++;
    }
    int getHits(int timestamp) {
        int total = 0;
        for (int i = 0; i < 300; i++)
            if (timestamp - times[i] < 300) total += hits[i];   // still inside the window
        return total;
    }
};
// O(1) hit, O(300) getHits, O(300) space — independent of the number of hits. This is the
// "bucket by time modulo window" idea, and it's the right answer whenever the window is a
// fixed constant.
// The queue-of-timestamps alternative is O(1) amortized but O(hits) space; say both and note
// the tradeoff. FOLLOW-UPS to have ready: (a) huge hit rate → this design already handles it,
// since concurrent hits in the same second just increment; (b) window of a day at second
// granularity → 86400 slots is still fine; (c) distributed → per-node counters, merged.
```

```cpp
// LC 346 Moving Average from Data Stream.
class MovingAverage {
    // INVARIANT: sum == the sum of the values currently in the window.
    vector<int> buf;
    int head = 0, count = 0, size;
    double sum = 0;
public:
    MovingAverage(int size) : buf(size), size(size) {}
    double next(int val) {
        if (count == size) { sum -= buf[head]; head = (head + 1) % size; count--; }
        buf[(head + count) % size] = val;
        sum += val;
        count++;
        return sum / count;
    }
};
// Keeping a RUNNING SUM instead of re-summing the buffer is the entire optimization: O(1)
// per call. Floating-point drift over millions of calls is a legitimate remark — with integers
// you can keep `long long sum` and divide only at the end, which is exact.
```

---

## 3. Two heaps — median from a stream

```cpp
// LC 295 Find Median from Data Stream.
class MedianFinder {
    // INVARIANT: lo is a MAX-heap of the smaller half, hi a MIN-heap of the larger half;
    //            every element of lo <= every element of hi;
    //            lo.size() == hi.size() or lo.size() == hi.size() + 1.
    priority_queue<int> lo;                                  // max-heap
    priority_queue<int, vector<int>, greater<int>> hi;        // min-heap
public:
    void addNum(int num) {
        lo.push(num);            // 1. always push into lo...
        hi.push(lo.top());       // 2. ...move its largest to hi (guarantees the ordering)
        lo.pop();
        if (hi.size() > lo.size()) { lo.push(hi.top()); hi.pop(); }   // 3. rebalance
    }
    double findMedian() {
        return lo.size() > hi.size() ? lo.top()
                                     : (lo.top() + hi.top()) / 2.0;
    }
};
// The push-then-shuffle sequence is what makes it foolproof: instead of branching on "which
// heap does num belong to?", unconditionally route it through lo → hi, then fix the sizes.
// Fewer branches, no wrong-side bugs.
// Guards: `(lo.top() + hi.top())` can overflow int for large values → cast to double or use
// long long. findMedian on an empty stream is undefined — ask.
// FOLLOW-UPS: (a) sliding-window median (480) → the heaps need arbitrary deletion, so use
// two multisets or lazy deletion; (b) values in a small range (0..100) → a counting array
// gives O(100) median with O(1) updates; (c) percentiles → BIT over the value range.
```

---

## 4. Versioned reads — append-only log + binary search

```cpp
// LC 981 Time Based Key-Value Store.
class TimeMap {
    // INVARIANT: log[key] is a vector of (timestamp, value) with STRICTLY INCREASING
    //            timestamps — guaranteed by the problem's "set is called with strictly
    //            increasing timestamps", so appending keeps it sorted for free.
    unordered_map<string, vector<pair<int,string>>> log;
public:
    void set(string key, string value, int timestamp) {
        log[key].emplace_back(timestamp, value);            // O(1) append, no sorting
    }
    string get(string key, int timestamp) {
        auto it = log.find(key);
        if (it == log.end()) return "";
        auto& v = it->second;
        // Want the LAST entry with time <= timestamp.
        // upper_bound on the sentinel {timestamp, "\xff"} finds the first entry STRICTLY
        // after timestamp; step back one.
        int lo = 0, hi = v.size();                          // hand-rolled to avoid sentinel
        while (lo < hi) {                                   // find first index with time > ts
            int mid = lo + (hi - lo) / 2;
            if (v[mid].first <= timestamp) lo = mid + 1; else hi = mid;
        }
        return lo == 0 ? "" : v[lo - 1].second;             // lo == 0 ⇒ nothing early enough
    }
};
// Two design points: (1) never mutate history, just append — that's what makes reads at any
// timestamp possible; (2) the binary search is "last ≤ x", which is `upper_bound` minus one,
// and `lo == 0` is the not-found case. Write the loop rather than fighting a comparator on
// pairs of (int, string).
// If timestamps were NOT increasing you'd need an ordered map<int,string> per key
// (O(log n) insert) — say that you checked the guarantee.

// LC 1146 Snapshot Array — same pattern, per INDEX instead of per key.
class SnapshotArray {
    // history[i] = vector of (snapId, value) for index i, snapIds increasing.
    // Only CHANGED indices get an entry, so memory is O(number of set calls), not O(n·snaps).
    vector<vector<pair<int,int>>> history;
    int snapId = 0;
public:
    SnapshotArray(int length) : history(length) {
        for (auto& h : history) h.emplace_back(-1, 0);       // baseline: value 0 before any snap
    }
    void set(int index, int val) {
        auto& h = history[index];
        if (h.back().first == snapId) h.back().second = val;  // same snapshot → overwrite
        else h.emplace_back(snapId, val);                     // new snapshot → append
    }
    int snap() { return snapId++; }                           // O(1): just a counter!
    int get(int index, int snap_id) {
        auto& h = history[index];
        int lo = 0, hi = h.size();
        while (lo < hi) { int mid = (lo + hi) / 2; if (h[mid].first <= snap_id) lo = mid + 1; else hi = mid; }
        return h[lo - 1].second;                              // baseline guarantees lo >= 1
    }
};
// `snap()` being a pure counter is the insight — copying the array per snapshot is the naive
// O(n) design and it's what the problem is testing you against. The (-1, 0) baseline entry
// removes the not-found branch from get(). Overwriting within the same snapId keeps each
// index's log strictly increasing in snapId.
```

---

## 5. Lazy deletion vs multiset — when values are updated

```cpp
// LC 2034 Stock Price Fluctuation — updates can CORRECT an earlier timestamp's price.
class StockPrice {
    // INVARIANT: price[t] is the current price at time t (corrections overwrite);
    //            ms is a multiset containing exactly the CURRENT prices (one per timestamp);
    //            latest == the maximum timestamp seen.
    unordered_map<int,int> price;
    multiset<int> ms;
    int latest = 0;
public:
    void update(int timestamp, int p) {
        auto it = price.find(timestamp);
        if (it != price.end()) {
            ms.erase(ms.find(it->second));      // erase ONE copy — ms.erase(value) kills ALL
            it->second = p;
        } else {
            price[timestamp] = p;
        }
        ms.insert(p);
        latest = max(latest, timestamp);
    }
    int current() { return price[latest]; }
    int maximum() { return *ms.rbegin(); }
    int minimum() { return *ms.begin(); }
};
// This is THE problem for the multiset-vs-heap decision. A heap can't remove a corrected
// price, so you'd need lazy deletion: keep (price, timestamp) in the heap and, on top(),
// discard entries whose price no longer matches price[timestamp]:
//
//   while (!pq.empty() && price[pq.top().second] != pq.top().first) pq.pop();
//
// State both, then pick the multiset for clarity. The `ms.find` before erase is mandatory.
// Guard: `latest` must be tracked separately — the max timestamp is not the max price.
```

---

## 6. Multi-index designs — LC 355 Design Twitter

```cpp
// LC 355 Design Twitter — the "several structures, one per query" design.
class Twitter {
    // INVARIANT: tweets[u] is user u's own tweets, oldest→newest (append-only, so the tail
    //            is the most recent); following[u] excludes u itself; `clock` orders all
    //            tweets globally so feeds from different users are comparable.
    int clock = 0;
    unordered_map<int, vector<pair<int,int>>> tweets;      // user -> (time, tweetId)
    unordered_map<int, unordered_set<int>> following;      // user -> followees
public:
    void postTweet(int userId, int tweetId) {
        tweets[userId].emplace_back(clock++, tweetId);
    }
    vector<int> getNewsFeed(int userId) {
        // K-WAY MERGE of the tails: push each relevant user's newest tweet, pop the best,
        // push that user's previous tweet. Only ever touches ~10 tweets per user.
        // Heap entry: (time, tweetId, ownerId, indexIntoTheirVector)
        priority_queue<tuple<int,int,int,int>> pq;
        auto seed = [&](int u) {
            auto it = tweets.find(u);
            if (it == tweets.end() || it->second.empty()) return;
            int i = it->second.size() - 1;
            pq.emplace(it->second[i].first, it->second[i].second, u, i);
        };
        seed(userId);                                       // your own tweets count
        for (int f : following[userId]) if (f != userId) seed(f);

        vector<int> feed;
        while (!pq.empty() && feed.size() < 10) {
            auto [t, id, u, i] = pq.top(); pq.pop();
            feed.push_back(id);
            if (i > 0) pq.emplace(tweets[u][i-1].first, tweets[u][i-1].second, u, i - 1);
        }
        return feed;
    }
    void follow(int a, int b)   { if (a != b) following[a].insert(b); }
    void unfollow(int a, int b) { following[a].erase(b); }
};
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
- `multiset::erase(value)` deletes every copy — always `erase(find(v))`.
- Versioned get: "last ≤ x" is `upper_bound − 1`; handle `lo == 0` (or plant a baseline entry).
- `snap()` is a counter, never a copy.
- Twitter: exclude self-follow, seed only non-empty tweet lists, and cap the feed at 10.
- Always state the unbounded-memory follow-up and its fix.
