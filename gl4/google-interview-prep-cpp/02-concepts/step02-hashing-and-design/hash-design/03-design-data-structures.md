# Design Data Structures

## Problem 1: LRU Cache (LC 146)

**Problem:** Design a data structure that supports get and put in O(1) time with LRU eviction.

**Key Insight:** Hash map for O(1) lookup + doubly linked list for O(1) order maintenance.

```cpp
class LRUCache {
    int capacity;
    list<pair<int, int>> dll;  // {key, value}, front = most recent
    unordered_map<int, list<pair<int, int>>::iterator> cache;
    
public:
    LRUCache(int capacity) : capacity(capacity) {}
    
    int get(int key) {
        if (!cache.count(key)) return -1;
        // Move to front (most recently used)
        dll.splice(dll.begin(), dll, cache[key]);
        return cache[key]->second;
    }
    
    void put(int key, int value) {
        if (cache.count(key)) {
            cache[key]->second = value;
            dll.splice(dll.begin(), dll, cache[key]);
            return;
        }
        
        if ((int)cache.size() == capacity) {
            // Evict LRU (back of list)
            int evictKey = dll.back().first;
            cache.erase(evictKey);
            dll.pop_back();
        }
        
        dll.push_front({key, value});
        cache[key] = dll.begin();
    }
};
// Time: O(1) for both get and put
// Space: O(capacity)
```

---

## Problem 2: LFU Cache (LC 460)

**Problem:** Design a cache with Least Frequently Used eviction. Ties broken by LRU.

**Key Insight:** Maintain frequency buckets, each bucket is a doubly linked list (ordered by recency). Track minimum frequency.

```cpp
class LFUCache {
    int capacity, minFreq;
    // key -> {value, frequency}
    unordered_map<int, pair<int, int>> keyValFreq;
    // key -> iterator in its frequency list
    unordered_map<int, list<int>::iterator> keyIter;
    // frequency -> list of keys (back = LRU within this frequency)
    unordered_map<int, list<int>> freqList;
    
public:
    LFUCache(int capacity) : capacity(capacity), minFreq(0) {}
    
    int get(int key) {
        if (!keyValFreq.count(key)) return -1;
        touch(key);
        return keyValFreq[key].first;
    }
    
    void put(int key, int value) {
        if (capacity <= 0) return;
        
        if (keyValFreq.count(key)) {
            keyValFreq[key].first = value;
            touch(key);
            return;
        }
        
        if ((int)keyValFreq.size() == capacity) {
            // Evict LFU (and LRU among ties)
            int evict = freqList[minFreq].back();
            freqList[minFreq].pop_back();
            if (freqList[minFreq].empty()) freqList.erase(minFreq);
            keyValFreq.erase(evict);
            keyIter.erase(evict);
        }
        
        // Insert new key with frequency 1
        keyValFreq[key] = {value, 1};
        freqList[1].push_front(key);
        keyIter[key] = freqList[1].begin();
        minFreq = 1;
    }
    
private:
    void touch(int key) {
        int freq = keyValFreq[key].second;
        keyValFreq[key].second++;
        
        // Remove from current frequency list
        freqList[freq].erase(keyIter[key]);
        if (freqList[freq].empty()) {
            freqList.erase(freq);
            if (minFreq == freq) minFreq++;
        }
        
        // Add to new frequency list
        freqList[freq + 1].push_front(key);
        keyIter[key] = freqList[freq + 1].begin();
    }
};
// Time: O(1) for both get and put
// Space: O(capacity)
```

---

## Problem 3: Insert Delete GetRandom O(1) (LC 380)

**Problem:** Design a data structure supporting insert, remove, and getRandom, each in O(1).

**Key Insight:** Array for O(1) random access + hash map for O(1) lookup. On remove, swap with last element.

```cpp
class RandomizedSet {
    vector<int> nums;
    unordered_map<int, int> valToIdx;  // value -> index in nums
    
public:
    RandomizedSet() {}
    
    bool insert(int val) {
        if (valToIdx.count(val)) return false;
        valToIdx[val] = nums.size();
        nums.push_back(val);
        return true;
    }
    
    bool remove(int val) {
        if (!valToIdx.count(val)) return false;
        int idx = valToIdx[val];
        int last = nums.back();
        
        // Swap with last element
        nums[idx] = last;
        valToIdx[last] = idx;
        
        nums.pop_back();
        valToIdx.erase(val);
        return true;
    }
    
    int getRandom() {
        return nums[rand() % nums.size()];
    }
};
// Time: O(1) for all operations
// Space: O(n)
```

---

## Problem 4: Time Based Key-Value Store (LC 981)

**Problem:** Store key-value pairs with timestamps. get(key, timestamp) returns value with largest timestamp <= given timestamp.

**Key Insight:** Hash map of key -> sorted vector of {timestamp, value}. Binary search for get.

```cpp
class TimeMap {
    unordered_map<string, vector<pair<int, string>>> store;
    
public:
    TimeMap() {}
    
    void set(string key, string value, int timestamp) {
        store[key].push_back({timestamp, value});
    }
    
    string get(string key, int timestamp) {
        if (!store.count(key)) return "";
        
        auto& vec = store[key];
        // Binary search for largest timestamp <= given
        int lo = 0, hi = vec.size() - 1;
        string result = "";
        
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (vec[mid].first <= timestamp) {
                result = vec[mid].second;
                lo = mid + 1;
            } else {
                hi = mid - 1;
            }
        }
        return result;
    }
};
// Time: set O(1), get O(log n) where n = entries for that key
// Space: O(total entries)
```

**Note:** Since timestamps are strictly increasing per the problem, we do not need to sort -- just append.

---

## Problem 5: Design Hit Counter (LC 362)

**Problem:** Count hits in the past 5 minutes (300 seconds). Calls are in chronological order.

**Key Insight:** Use a circular buffer of size 300, or a queue.

```cpp
class HitCounter {
    // Circular buffer approach - O(1) per operation, O(300) space
    vector<int> times;
    vector<int> hits;
    
public:
    HitCounter() : times(300, 0), hits(300, 0) {}
    
    void hit(int timestamp) {
        int idx = timestamp % 300;
        if (times[idx] != timestamp) {
            times[idx] = timestamp;
            hits[idx] = 1;
        } else {
            hits[idx]++;
        }
    }
    
    int getHits(int timestamp) {
        int total = 0;
        for (int i = 0; i < 300; i++) {
            if (timestamp - times[i] < 300) {
                total += hits[i];
            }
        }
        return total;
    }
};
// Time: hit O(1), getHits O(300) = O(1)
// Space: O(300) = O(1)
```

**Alternative: Queue approach (better when hits are sparse):**

```cpp
class HitCounter {
    queue<int> q;
    
public:
    void hit(int timestamp) {
        q.push(timestamp);
    }
    
    int getHits(int timestamp) {
        while (!q.empty() && q.front() <= timestamp - 300) {
            q.pop();
        }
        return q.size();
    }
};
// Time: hit O(1), getHits amortized O(1)
// Space: O(hits in last 300 seconds)
```

---

## Problem 6: Design Leaderboard (LC 1244)

**Problem:** Support addScore(playerId, score), top(K), reset(playerId).

**Key Insight:** Hash map for player scores + multiset (or sort for top K).

```cpp
class Leaderboard {
    unordered_map<int, int> scores;  // playerId -> total score
    
public:
    Leaderboard() {}
    
    void addScore(int playerId, int score) {
        scores[playerId] += score;
    }
    
    int top(int K) {
        // Use partial sort or nth_element for efficiency
        vector<int> vals;
        vals.reserve(scores.size());
        for (auto& [id, score] : scores) {
            vals.push_back(score);
        }
        
        // Partial sort to get top K
        partial_sort(vals.begin(), vals.begin() + K, vals.end(), greater<int>());
        
        int sum = 0;
        for (int i = 0; i < K; i++) sum += vals[i];
        return sum;
    }
    
    void reset(int playerId) {
        scores.erase(playerId);
    }
};
// Time: addScore O(1), top O(n log K), reset O(1)
// Space: O(n)
```

**Optimized with multiset for frequent top() calls:**

```cpp
class Leaderboard {
    unordered_map<int, int> scores;
    multiset<int, greater<int>> sortedScores;
    
public:
    void addScore(int playerId, int score) {
        if (scores.count(playerId)) {
            sortedScores.erase(sortedScores.find(scores[playerId]));
        }
        scores[playerId] += score;
        sortedScores.insert(scores[playerId]);
    }
    
    int top(int K) {
        int sum = 0;
        auto it = sortedScores.begin();
        for (int i = 0; i < K && it != sortedScores.end(); i++, it++) {
            sum += *it;
        }
        return sum;
    }
    
    void reset(int playerId) {
        sortedScores.erase(sortedScores.find(scores[playerId]));
        scores.erase(playerId);
    }
};
// Time: addScore O(log n), top O(K), reset O(log n)
// Space: O(n)
```

---

## Problem 7: Design Circular Queue (LC 622)

**Problem:** Design a circular queue with fixed size supporting enQueue, deQueue, Front, Rear, isEmpty, isFull.

**Key Insight:** Use array with front and rear pointers, modular arithmetic.

```cpp
class MyCircularQueue {
    vector<int> data;
    int front, rear, size, capacity;
    
public:
    MyCircularQueue(int k) : data(k), front(0), rear(-1), size(0), capacity(k) {}
    
    bool enQueue(int value) {
        if (isFull()) return false;
        rear = (rear + 1) % capacity;
        data[rear] = value;
        size++;
        return true;
    }
    
    bool deQueue() {
        if (isEmpty()) return false;
        front = (front + 1) % capacity;
        size--;
        return true;
    }
    
    int Front() {
        return isEmpty() ? -1 : data[front];
    }
    
    int Rear() {
        return isEmpty() ? -1 : data[rear];
    }
    
    bool isEmpty() {
        return size == 0;
    }
    
    bool isFull() {
        return size == capacity;
    }
};
// Time: O(1) for all operations
// Space: O(k)
```

---

## Problem 8: Design Twitter (LC 355)

**Problem:** Design a simplified Twitter with postTweet, getNewsFeed (10 most recent from self and followees), follow, unfollow.

**Key Insight:** Hash map of user -> list of tweets (with global timestamp). getNewsFeed uses a merge of K sorted lists (min-heap).

```cpp
class Twitter {
    int timestamp;
    // userId -> list of {time, tweetId}
    unordered_map<int, vector<pair<int, int>>> tweets;
    // userId -> set of followeeIds
    unordered_map<int, unordered_set<int>> following;
    
public:
    Twitter() : timestamp(0) {}
    
    void postTweet(int userId, int tweetId) {
        tweets[userId].push_back({timestamp++, tweetId});
    }
    
    vector<int> getNewsFeed(int userId) {
        // Merge K sorted lists using max-heap
        // Each entry: {timestamp, tweetId, userId, index in that user's tweet list}
        using Entry = tuple<int, int, int, int>;
        priority_queue<Entry> pq;
        
        // Add latest tweet from self and each followee
        auto addLatest = [&](int uid) {
            if (!tweets[uid].empty()) {
                int idx = tweets[uid].size() - 1;
                auto [time, tid] = tweets[uid][idx];
                pq.push({time, tid, uid, idx});
            }
        };
        
        addLatest(userId);
        if (following.count(userId)) {
            for (int followee : following[userId]) {
                addLatest(followee);
            }
        }
        
        vector<int> feed;
        while (!pq.empty() && feed.size() < 10) {
            auto [time, tid, uid, idx] = pq.top();
            pq.pop();
            feed.push_back(tid);
            
            if (idx > 0) {
                auto [prevTime, prevTid] = tweets[uid][idx - 1];
                pq.push({prevTime, prevTid, uid, idx - 1});
            }
        }
        return feed;
    }
    
    void follow(int followerId, int followeeId) {
        if (followerId != followeeId) {
            following[followerId].insert(followeeId);
        }
    }
    
    void unfollow(int followerId, int followeeId) {
        following[followerId].erase(followeeId);
    }
};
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
| TimeMap | HashMap + sorted vector | Binary search on timestamps |
| Hit Counter | Circular buffer | Modular indexing |
| Leaderboard | HashMap + multiset | Partial sort or ordered container |
| Circular Queue | Array + front/rear pointers | Modular arithmetic |
| Twitter | HashMap + priority queue | K-way merge of sorted lists |
