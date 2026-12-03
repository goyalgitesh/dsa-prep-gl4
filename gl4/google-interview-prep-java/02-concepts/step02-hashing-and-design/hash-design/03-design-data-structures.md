# Design Data Structures

## Problem 1: LRU Cache (LC 146)

**Problem:** Design a data structure that supports get and put in O(1) time with LRU eviction.

**Key Insight:** Hash map for O(1) lookup + doubly linked list for O(1) order maintenance.

```java
class LRUCache {
    private static class Node {
        int key, value;
        Node prev, next;
        Node(int key, int value) { this.key = key; this.value = value; }
    }
    
    private final int capacity;
    private final Node head = new Node(0, 0), tail = new Node(0, 0);  // sentinels; front (after head) = most recent
    private final Map<Integer, Node> cache = new HashMap<>();
    
    public LRUCache(int capacity) {
        this.capacity = capacity;
        head.next = tail;
        tail.prev = head;
    }
    
    private void unlink(Node n) { n.prev.next = n.next; n.next.prev = n.prev; }
    private void pushFront(Node n) {
        n.next = head.next; n.prev = head;
        head.next.prev = n; head.next = n;
    }
    
    public int get(int key) {
        if (!cache.containsKey(key)) return -1;
        // Move to front (most recently used)
        Node n = cache.get(key);
        unlink(n);
        pushFront(n);
        return n.value;
    }
    
    public void put(int key, int value) {
        if (cache.containsKey(key)) {
            Node n = cache.get(key);
            n.value = value;
            unlink(n);
            pushFront(n);
            return;
        }
        
        if (cache.size() == capacity) {
            // Evict LRU (back of list)
            Node lru = tail.prev;
            cache.remove(lru.key);
            unlink(lru);
        }
        
        Node n = new Node(key, value);
        pushFront(n);
        cache.put(key, n);
    }
}
// Time: O(1) for both get and put
// Space: O(capacity)
```

---

## Problem 2: LFU Cache (LC 460)

**Problem:** Design a cache with Least Frequently Used eviction. Ties broken by LRU.

**Key Insight:** Maintain frequency buckets, each bucket is a doubly linked list (ordered by recency). Track minimum frequency.

```java
class LFUCache {
    private final int capacity;
    private int minFreq;
    // key -> {value, frequency}
    private final Map<Integer, int[]> keyValFreq = new HashMap<>();
    // frequency -> keys (LinkedHashSet: O(1) remove, first = LRU within this frequency)
    private final Map<Integer, LinkedHashSet<Integer>> freqList = new HashMap<>();
    
    public LFUCache(int capacity) {
        this.capacity = capacity;
        this.minFreq = 0;
    }
    
    public int get(int key) {
        if (!keyValFreq.containsKey(key)) return -1;
        touch(key);
        return keyValFreq.get(key)[0];
    }
    
    public void put(int key, int value) {
        if (capacity <= 0) return;
        
        if (keyValFreq.containsKey(key)) {
            keyValFreq.get(key)[0] = value;
            touch(key);
            return;
        }
        
        if (keyValFreq.size() == capacity) {
            // Evict LFU (and LRU among ties)
            LinkedHashSet<Integer> bucket = freqList.get(minFreq);
            int evict = bucket.iterator().next();
            bucket.remove(evict);
            if (bucket.isEmpty()) freqList.remove(minFreq);
            keyValFreq.remove(evict);
        }
        
        // Insert new key with frequency 1
        keyValFreq.put(key, new int[]{value, 1});
        freqList.computeIfAbsent(1, x -> new LinkedHashSet<>()).add(key);
        minFreq = 1;
    }
    
    private void touch(int key) {
        int[] vf = keyValFreq.get(key);
        int freq = vf[1];
        vf[1]++;
        
        // Remove from current frequency list
        freqList.get(freq).remove(key);
        if (freqList.get(freq).isEmpty()) {
            freqList.remove(freq);
            if (minFreq == freq) minFreq++;
        }
        
        // Add to new frequency list
        freqList.computeIfAbsent(freq + 1, x -> new LinkedHashSet<>()).add(key);
    }
}
// Time: O(1) for both get and put
// Space: O(capacity)
```

---

## Problem 3: Insert Delete GetRandom O(1) (LC 380)

**Problem:** Design a data structure supporting insert, remove, and getRandom, each in O(1).

**Key Insight:** Array for O(1) random access + hash map for O(1) lookup. On remove, swap with last element.

```java
class RandomizedSet {
    private final List<Integer> nums = new ArrayList<>();
    private final Map<Integer, Integer> valToIdx = new HashMap<>();  // value -> index in nums
    private final Random rand = new Random();
    
    public RandomizedSet() {}
    
    public boolean insert(int val) {
        if (valToIdx.containsKey(val)) return false;
        valToIdx.put(val, nums.size());
        nums.add(val);
        return true;
    }
    
    public boolean remove(int val) {
        if (!valToIdx.containsKey(val)) return false;
        int idx = valToIdx.get(val);
        int last = nums.get(nums.size() - 1);
        
        // Swap with last element
        nums.set(idx, last);
        valToIdx.put(last, idx);
        
        nums.remove(nums.size() - 1);  // List.remove(int index): removes the last slot
        valToIdx.remove(val);
        return true;
    }
    
    public int getRandom() {
        return nums.get(rand.nextInt(nums.size()));
    }
}
// Time: O(1) for all operations
// Space: O(n)
```

---

## Problem 4: Time Based Key-Value Store (LC 981)

**Problem:** Store key-value pairs with timestamps. get(key, timestamp) returns value with largest timestamp <= given timestamp.

**Key Insight:** Hash map of key -> sorted list of {timestamp, value}. Binary search for get.

```java
class TimeMap {
    private static class Entry {
        final int timestamp; final String value;
        Entry(int timestamp, String value) { this.timestamp = timestamp; this.value = value; }
    }
    private final Map<String, List<Entry>> store = new HashMap<>();
    
    public TimeMap() {}
    
    public void set(String key, String value, int timestamp) {
        store.computeIfAbsent(key, x -> new ArrayList<>()).add(new Entry(timestamp, value));
    }
    
    public String get(String key, int timestamp) {
        if (!store.containsKey(key)) return "";
        
        List<Entry> vec = store.get(key);
        // Binary search for largest timestamp <= given
        int lo = 0, hi = vec.size() - 1;
        String result = "";
        
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (vec.get(mid).timestamp <= timestamp) {
                result = vec.get(mid).value;
                lo = mid + 1;
            } else {
                hi = mid - 1;
            }
        }
        return result;
    }
}
// Time: set O(1), get O(log n) where n = entries for that key
// Space: O(total entries)
```

**Note:** Since timestamps are strictly increasing per the problem, we do not need to sort -- just append.

---

## Problem 5: Design Hit Counter (LC 362)

**Problem:** Count hits in the past 5 minutes (300 seconds). Calls are in chronological order.

**Key Insight:** Use a circular buffer of size 300, or a queue.

```java
class HitCounter {
    // Circular buffer approach - O(1) per operation, O(300) space
    private final int[] times = new int[300];
    private final int[] hits = new int[300];
    
    public HitCounter() {}
    
    public void hit(int timestamp) {
        int idx = timestamp % 300;
        if (times[idx] != timestamp) {
            times[idx] = timestamp;
            hits[idx] = 1;
        } else {
            hits[idx]++;
        }
    }
    
    public int getHits(int timestamp) {
        int total = 0;
        for (int i = 0; i < 300; i++) {
            if (timestamp - times[i] < 300) {
                total += hits[i];
            }
        }
        return total;
    }
}
// Time: hit O(1), getHits O(300) = O(1)
// Space: O(300) = O(1)
```

**Alternative: Queue approach (better when hits are sparse):**

```java
class HitCounter {
    private final Queue<Integer> q = new ArrayDeque<>();
    
    public void hit(int timestamp) {
        q.offer(timestamp);
    }
    
    public int getHits(int timestamp) {
        while (!q.isEmpty() && q.peek() <= timestamp - 300) {
            q.poll();
        }
        return q.size();
    }
}
// Time: hit O(1), getHits amortized O(1)
// Space: O(hits in last 300 seconds)
```

---

## Problem 6: Design Leaderboard (LC 1244)

**Problem:** Support addScore(playerId, score), top(K), reset(playerId).

**Key Insight:** Hash map for player scores + TreeMap multiset (or sort for top K).

```java
class Leaderboard {
    private final Map<Integer, Integer> scores = new HashMap<>();  // playerId -> total score
    
    public Leaderboard() {}
    
    public void addScore(int playerId, int score) {
        scores.merge(playerId, score, Integer::sum);
    }
    
    public int top(int K) {
        // Keep a min-heap of the K largest scores (Java has no partial_sort)
        PriorityQueue<Integer> minHeap = new PriorityQueue<>();
        for (int score : scores.values()) {
            minHeap.offer(score);
            if (minHeap.size() > K) minHeap.poll();
        }
        
        int sum = 0;
        for (int v : minHeap) sum += v;
        return sum;
    }
    
    public void reset(int playerId) {
        scores.remove(playerId);
    }
}
// Time: addScore O(1), top O(n log K), reset O(1)
// Space: O(n)
```

**Optimized with TreeMap multiset for frequent top() calls:**

```java
class Leaderboard {
    private final Map<Integer, Integer> scores = new HashMap<>();
    // multiset in descending order: score -> count
    private final TreeMap<Integer, Integer> sortedScores = new TreeMap<>(Comparator.reverseOrder());
    
    private void addToSorted(int s) { sortedScores.merge(s, 1, Integer::sum); }
    private void removeOneFromSorted(int s) {
        if (sortedScores.merge(s, -1, Integer::sum) == 0) sortedScores.remove(s);
    }
    
    public void addScore(int playerId, int score) {
        if (scores.containsKey(playerId)) {
            removeOneFromSorted(scores.get(playerId));
        }
        scores.merge(playerId, score, Integer::sum);
        addToSorted(scores.get(playerId));
    }
    
    public int top(int K) {
        int sum = 0, taken = 0;
        for (Map.Entry<Integer, Integer> e : sortedScores.entrySet()) {
            int take = Math.min(e.getValue(), K - taken);
            sum += take * e.getKey();
            taken += take;
            if (taken == K) break;
        }
        return sum;
    }
    
    public void reset(int playerId) {
        removeOneFromSorted(scores.get(playerId));
        scores.remove(playerId);
    }
}
// Time: addScore O(log n), top O(K), reset O(log n)
// Space: O(n)
```

---

## Problem 7: Design Circular Queue (LC 622)

**Problem:** Design a circular queue with fixed size supporting enQueue, deQueue, Front, Rear, isEmpty, isFull.

**Key Insight:** Use array with front and rear pointers, modular arithmetic.

```java
class MyCircularQueue {
    private final int[] data;
    private int front, rear, size;
    private final int capacity;
    
    public MyCircularQueue(int k) {
        data = new int[k];
        front = 0;
        rear = -1;
        size = 0;
        capacity = k;
    }
    
    public boolean enQueue(int value) {
        if (isFull()) return false;
        rear = (rear + 1) % capacity;
        data[rear] = value;
        size++;
        return true;
    }
    
    public boolean deQueue() {
        if (isEmpty()) return false;
        front = (front + 1) % capacity;
        size--;
        return true;
    }
    
    public int Front() {
        return isEmpty() ? -1 : data[front];
    }
    
    public int Rear() {
        return isEmpty() ? -1 : data[rear];
    }
    
    public boolean isEmpty() {
        return size == 0;
    }
    
    public boolean isFull() {
        return size == capacity;
    }
}
// Time: O(1) for all operations
// Space: O(k)
```

---

## Problem 8: Design Twitter (LC 355)

**Problem:** Design a simplified Twitter with postTweet, getNewsFeed (10 most recent from self and followees), follow, unfollow.

**Key Insight:** Hash map of user -> list of tweets (with global timestamp). getNewsFeed uses a merge of K sorted lists (min-heap).

```java
class Twitter {
    private int timestamp;
    // userId -> list of {time, tweetId}
    private final Map<Integer, List<int[]>> tweets = new HashMap<>();
    // userId -> set of followeeIds
    private final Map<Integer, Set<Integer>> following = new HashMap<>();
    
    public Twitter() { timestamp = 0; }
    
    public void postTweet(int userId, int tweetId) {
        tweets.computeIfAbsent(userId, x -> new ArrayList<>()).add(new int[]{timestamp++, tweetId});
    }
    
    public List<Integer> getNewsFeed(int userId) {
        // Merge K sorted lists using max-heap
        // Each entry: {timestamp, tweetId, userId, index in that user's tweet list}
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(b[0], a[0]));
        
        // Add latest tweet from self and each followee
        java.util.function.IntConsumer addLatest = uid -> {
            List<int[]> list = tweets.getOrDefault(uid, List.of());
            if (!list.isEmpty()) {
                int idx = list.size() - 1;
                int[] t = list.get(idx);
                pq.offer(new int[]{t[0], t[1], uid, idx});
            }
        };
        
        addLatest.accept(userId);
        if (following.containsKey(userId)) {
            for (int followee : following.get(userId)) {
                addLatest.accept(followee);
            }
        }
        
        List<Integer> feed = new ArrayList<>();
        while (!pq.isEmpty() && feed.size() < 10) {
            int[] top = pq.poll();
            int tid = top[1], uid = top[2], idx = top[3];
            feed.add(tid);
            
            if (idx > 0) {
                int[] prev = tweets.get(uid).get(idx - 1);
                pq.offer(new int[]{prev[0], prev[1], uid, idx - 1});
            }
        }
        return feed;
    }
    
    public void follow(int followerId, int followeeId) {
        if (followerId != followeeId) {
            following.computeIfAbsent(followerId, x -> new HashSet<>()).add(followeeId);
        }
    }
    
    public void unfollow(int followerId, int followeeId) {
        following.computeIfAbsent(followerId, x -> new HashSet<>()).remove(followeeId);
    }
}
// Time: postTweet O(1), getNewsFeed O(F log F) where F = followees, follow/unfollow O(1)
// Space: O(users + tweets + follow relationships)
```

---

## Pattern Summary

| Design | Core Data Structures | Key Trick |
|--------|---------------------|-----------|
| LRU Cache | HashMap + DLL | splice for O(1) move-to-front |
| LFU Cache | HashMap + freq buckets (DLLs) | Track minFreq |
| RandomizedSet | Array + HashMap | Swap-with-last for O(1) delete |
| TimeMap | HashMap + sorted list | Binary search on timestamps |
| Hit Counter | Circular buffer | Modular indexing |
| Leaderboard | HashMap + TreeMap multiset | Min-heap of size K or ordered container |
| Circular Queue | Array + front/rear pointers | Modular arithmetic |
| Twitter | HashMap + priority queue | K-way merge of sorted lists |
