# Design Data Structures

## Problem 1: LRU Cache (LC 146)

**Problem:** Design a data structure that supports get and put in O(1) time with LRU eviction.

**Key Insight:** Hash map for O(1) lookup + doubly linked list for O(1) order maintenance.

```python
from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity: int):
        self.capacity = capacity
        # OrderedDict = hash map + doubly linked list; last = most recent
        self.cache = OrderedDict()  # key -> value

    def get(self, key: int) -> int:
        if key not in self.cache:
            return -1
        # Move to end (most recently used)
        self.cache.move_to_end(key)
        return self.cache[key]

    def put(self, key: int, value: int) -> None:
        if key in self.cache:
            self.cache[key] = value
            self.cache.move_to_end(key)
            return

        if len(self.cache) == self.capacity:
            # Evict LRU (front of the OrderedDict)
            self.cache.popitem(last=False)

        self.cache[key] = value
# Time: O(1) for both get and put
# Space: O(capacity)
```

---

## Problem 2: LFU Cache (LC 460)

**Problem:** Design a cache with Least Frequently Used eviction. Ties broken by LRU.

**Key Insight:** Maintain frequency buckets, each bucket is a doubly linked list (ordered by recency). Track minimum frequency.

```python
from collections import defaultdict, OrderedDict

class LFUCache:
    def __init__(self, capacity: int):
        self.capacity = capacity
        self.minFreq = 0
        # key -> [value, frequency]
        self.keyValFreq = {}
        # frequency -> ordered keys (first = LRU within this frequency)
        self.freqList = defaultdict(OrderedDict)

    def get(self, key: int) -> int:
        if key not in self.keyValFreq:
            return -1
        self._touch(key)
        return self.keyValFreq[key][0]

    def put(self, key: int, value: int) -> None:
        if self.capacity <= 0:
            return

        if key in self.keyValFreq:
            self.keyValFreq[key][0] = value
            self._touch(key)
            return

        if len(self.keyValFreq) == self.capacity:
            # Evict LFU (and LRU among ties)
            evict, _ = self.freqList[self.minFreq].popitem(last=False)
            if not self.freqList[self.minFreq]:
                del self.freqList[self.minFreq]
            del self.keyValFreq[evict]

        # Insert new key with frequency 1
        self.keyValFreq[key] = [value, 1]
        self.freqList[1][key] = None
        self.minFreq = 1

    def _touch(self, key: int) -> None:
        freq = self.keyValFreq[key][1]
        self.keyValFreq[key][1] += 1

        # Remove from current frequency list
        del self.freqList[freq][key]
        if not self.freqList[freq]:
            del self.freqList[freq]
            if self.minFreq == freq:
                self.minFreq += 1

        # Add to new frequency list (end = most recent)
        self.freqList[freq + 1][key] = None
# Time: O(1) for both get and put
# Space: O(capacity)
```

---

## Problem 3: Insert Delete GetRandom O(1) (LC 380)

**Problem:** Design a data structure supporting insert, remove, and getRandom, each in O(1).

**Key Insight:** Array for O(1) random access + hash map for O(1) lookup. On remove, swap with last element.

```python
import random

class RandomizedSet:
    def __init__(self):
        self.nums = []
        self.valToIdx = {}  # value -> index in nums

    def insert(self, val: int) -> bool:
        if val in self.valToIdx:
            return False
        self.valToIdx[val] = len(self.nums)
        self.nums.append(val)
        return True

    def remove(self, val: int) -> bool:
        if val not in self.valToIdx:
            return False
        idx = self.valToIdx[val]
        last = self.nums[-1]

        # Swap with last element
        self.nums[idx] = last
        self.valToIdx[last] = idx

        self.nums.pop()
        del self.valToIdx[val]
        return True

    def getRandom(self) -> int:
        return random.choice(self.nums)
# Time: O(1) for all operations
# Space: O(n)
```

---

## Problem 4: Time Based Key-Value Store (LC 981)

**Problem:** Store key-value pairs with timestamps. get(key, timestamp) returns value with largest timestamp <= given timestamp.

**Key Insight:** Hash map of key -> sorted list of (timestamp, value). Binary search for get.

```python
from collections import defaultdict

class TimeMap:
    def __init__(self):
        self.store = defaultdict(list)  # key -> list of (timestamp, value)

    def set(self, key: str, value: str, timestamp: int) -> None:
        self.store[key].append((timestamp, value))

    def get(self, key: str, timestamp: int) -> str:
        if key not in self.store:
            return ""

        vec = self.store[key]
        # Binary search for largest timestamp <= given
        lo, hi = 0, len(vec) - 1
        result = ""

        while lo <= hi:
            mid = lo + (hi - lo) // 2
            if vec[mid][0] <= timestamp:
                result = vec[mid][1]
                lo = mid + 1
            else:
                hi = mid - 1
        return result
# Time: set O(1), get O(log n) where n = entries for that key
# Space: O(total entries)
```

**Note:** Since timestamps are strictly increasing per the problem, we do not need to sort -- just append.

---

## Problem 5: Design Hit Counter (LC 362)

**Problem:** Count hits in the past 5 minutes (300 seconds). Calls are in chronological order.

**Key Insight:** Use a circular buffer of size 300, or a queue.

```python
class HitCounter:
    # Circular buffer approach - O(1) per operation, O(300) space
    def __init__(self):
        self.times = [0] * 300
        self.hits = [0] * 300

    def hit(self, timestamp: int) -> None:
        idx = timestamp % 300
        if self.times[idx] != timestamp:
            self.times[idx] = timestamp
            self.hits[idx] = 1
        else:
            self.hits[idx] += 1

    def getHits(self, timestamp: int) -> int:
        total = 0
        for i in range(300):
            if timestamp - self.times[i] < 300:
                total += self.hits[i]
        return total
# Time: hit O(1), getHits O(300) = O(1)
# Space: O(300) = O(1)
```

**Alternative: Queue approach (better when hits are sparse):**

```python
from collections import deque

class HitCounter:
    def __init__(self):
        self.q = deque()

    def hit(self, timestamp: int) -> None:
        self.q.append(timestamp)

    def getHits(self, timestamp: int) -> int:
        while self.q and self.q[0] <= timestamp - 300:
            self.q.popleft()
        return len(self.q)
# Time: hit O(1), getHits amortized O(1)
# Space: O(hits in last 300 seconds)
```

---

## Problem 6: Design Leaderboard (LC 1244)

**Problem:** Support addScore(playerId, score), top(K), reset(playerId).

**Key Insight:** Hash map for player scores + SortedList (or sort for top K).

```python
import heapq

class Leaderboard:
    def __init__(self):
        self.scores = {}  # playerId -> total score

    def addScore(self, playerId: int, score: int) -> None:
        self.scores[playerId] = self.scores.get(playerId, 0) + score

    def top(self, K: int) -> int:
        # heapq.nlargest is a partial sort: O(n log K)
        return sum(heapq.nlargest(K, self.scores.values()))

    def reset(self, playerId: int) -> None:
        self.scores.pop(playerId, None)
# Time: addScore O(1), top O(n log K), reset O(1)
# Space: O(n)
```

**Optimized with SortedList for frequent top() calls:**

```python
from itertools import islice
from sortedcontainers import SortedList  # pip install sortedcontainers; or use bisect.insort on a list

class Leaderboard:
    def __init__(self):
        self.scores = {}
        self.sortedScores = SortedList()  # multiset; iterate reversed() for descending order

    def addScore(self, playerId: int, score: int) -> None:
        if playerId in self.scores:
            self.sortedScores.remove(self.scores[playerId])
        self.scores[playerId] = self.scores.get(playerId, 0) + score
        self.sortedScores.add(self.scores[playerId])

    def top(self, K: int) -> int:
        return sum(islice(reversed(self.sortedScores), K))

    def reset(self, playerId: int) -> None:
        self.sortedScores.remove(self.scores[playerId])
        del self.scores[playerId]
# Time: addScore O(log n), top O(K), reset O(log n)
# Space: O(n)
```

---

## Problem 7: Design Circular Queue (LC 622)

**Problem:** Design a circular queue with fixed size supporting enQueue, deQueue, Front, Rear, isEmpty, isFull.

**Key Insight:** Use array with front and rear pointers, modular arithmetic.

```python
class MyCircularQueue:
    def __init__(self, k: int):
        self.data = [0] * k
        self.front = 0
        self.rear = -1
        self.size = 0
        self.capacity = k

    def enQueue(self, value: int) -> bool:
        if self.isFull():
            return False
        self.rear = (self.rear + 1) % self.capacity
        self.data[self.rear] = value
        self.size += 1
        return True

    def deQueue(self) -> bool:
        if self.isEmpty():
            return False
        self.front = (self.front + 1) % self.capacity
        self.size -= 1
        return True

    def Front(self) -> int:
        return -1 if self.isEmpty() else self.data[self.front]

    def Rear(self) -> int:
        return -1 if self.isEmpty() else self.data[self.rear]

    def isEmpty(self) -> bool:
        return self.size == 0

    def isFull(self) -> bool:
        return self.size == self.capacity
# Time: O(1) for all operations
# Space: O(k)
```

---

## Problem 8: Design Twitter (LC 355)

**Problem:** Design a simplified Twitter with postTweet, getNewsFeed (10 most recent from self and followees), follow, unfollow.

**Key Insight:** Hash map of user -> list of tweets (with global timestamp). getNewsFeed uses a merge of K sorted lists (min-heap).

```python
import heapq
from collections import defaultdict

class Twitter:
    def __init__(self):
        self.timestamp = 0
        # userId -> list of (time, tweetId)
        self.tweets = defaultdict(list)
        # userId -> set of followeeIds
        self.following = defaultdict(set)

    def postTweet(self, userId: int, tweetId: int) -> None:
        self.tweets[userId].append((self.timestamp, tweetId))
        self.timestamp += 1

    def getNewsFeed(self, userId: int) -> list[int]:
        # Merge K sorted lists using max-heap (heapq is a min-heap, so negate time)
        # Each entry: (-timestamp, tweetId, userId, index in that user's tweet list)
        pq = []

        # Add latest tweet from self and each followee
        def addLatest(uid: int) -> None:
            if self.tweets[uid]:
                idx = len(self.tweets[uid]) - 1
                time, tid = self.tweets[uid][idx]
                heapq.heappush(pq, (-time, tid, uid, idx))

        addLatest(userId)
        if userId in self.following:
            for followee in self.following[userId]:
                addLatest(followee)

        feed = []
        while pq and len(feed) < 10:
            negTime, tid, uid, idx = heapq.heappop(pq)
            feed.append(tid)

            if idx > 0:
                prevTime, prevTid = self.tweets[uid][idx - 1]
                heapq.heappush(pq, (-prevTime, prevTid, uid, idx - 1))
        return feed

    def follow(self, followerId: int, followeeId: int) -> None:
        if followerId != followeeId:
            self.following[followerId].add(followeeId)

    def unfollow(self, followerId: int, followeeId: int) -> None:
        self.following[followerId].discard(followeeId)
# Time: postTweet O(1), getNewsFeed O(F log F) where F = followees, follow/unfollow O(1)
# Space: O(users + tweets + follow relationships)
```

---

## Pattern Summary

| Design | Core Data Structures | Key Trick |
|--------|---------------------|-----------|
| LRU Cache | HashMap + DLL | splice for O(1) move-to-front |
| LFU Cache | HashMap + freq buckets (DLLs) | Track minFreq |
| RandomizedSet | Array + HashMap | Swap-with-last for O(1) delete |
| TimeMap | dict + sorted list | Binary search on timestamps |
| Hit Counter | Circular buffer | Modular indexing |
| Leaderboard | dict + SortedList | Partial sort or ordered container |
| Circular Queue | Array + front/rear pointers | Modular arithmetic |
| Twitter | HashMap + priority queue | K-way merge of sorted lists |
