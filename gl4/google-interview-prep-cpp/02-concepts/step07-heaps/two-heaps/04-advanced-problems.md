# Two Heaps - Advanced Problems

## Problem 1: Merge K Sorted Lists (LC 23)

**Problem**: Merge k sorted linked lists into one sorted list.

**Pattern**: Min-heap of k list heads.

```cpp
class Solution {
public:
    ListNode* mergeKLists(vector<ListNode*>& lists) {
        auto cmp = [](ListNode* a, ListNode* b) { return a->val > b->val; };
        priority_queue<ListNode*, vector<ListNode*>, decltype(cmp)> pq(cmp);
        
        for (auto* node : lists)
            if (node) pq.push(node);
        
        ListNode dummy(0);
        ListNode* tail = &dummy;
        while (!pq.empty()) {
            tail->next = pq.top(); pq.pop();
            tail = tail->next;
            if (tail->next) pq.push(tail->next);
        }
        return dummy.next;
    }
};
```

---

## Problem 2: Course Schedule III (LC 630)

**Problem**: Take maximum courses, each with duration and deadline.

**Pattern**: Sort by deadline. Greedily take each course; if total time exceeds deadline, drop the longest course (max-heap).

```cpp
class Solution {
public:
    int scheduleCourse(vector<vector<int>>& courses) {
        sort(courses.begin(), courses.end(), [](auto& a, auto& b) {
            return a[1] < b[1];
        });
        
        priority_queue<int> pq; // max-heap of durations taken
        int time = 0;
        for (auto& c : courses) {
            time += c[0];
            pq.push(c[0]);
            if (time > c[1]) {
                time -= pq.top(); pq.pop();
            }
        }
        return pq.size();
    }
};
```

---

## Problem 3: Minimum Number of Refueling Stops (LC 871)

**Problem**: Start with fuel, stations along the way. Minimum stops to reach target.

**Pattern**: Greedy — pass stations, add their fuel to a max-heap. When fuel runs out, use the biggest available.

```cpp
class Solution {
public:
    int minRefuelStops(int target, int startFuel, vector<vector<int>>& stations) {
        priority_queue<int> pq; // max-heap of available fuel
        int fuel = startFuel, stops = 0, i = 0;
        int pos = 0;
        
        while (pos + fuel < target) {
            while (i < stations.size() && stations[i][0] <= pos + fuel) {
                pq.push(stations[i][1]);
                i++;
            }
            if (pq.empty()) return -1;
            fuel += pq.top(); pq.pop();
            stops++;
        }
        return stops;
    }
};
```

---

## Problem 4: Trapping Rain Water II (LC 407)

**Problem**: 3D elevation map (matrix), compute trapped water.

**Pattern**: BFS from boundaries using min-heap (process lowest boundary first).

```cpp
class Solution {
public:
    int trapRainWater(vector<vector<int>>& heightMap) {
        int m = heightMap.size(), n = heightMap[0].size();
        priority_queue<tuple<int,int,int>, vector<tuple<int,int,int>>, greater<>> pq;
        vector<vector<bool>> visited(m, vector<bool>(n, false));
        
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                if (i == 0 || i == m-1 || j == 0 || j == n-1) {
                    pq.push({heightMap[i][j], i, j});
                    visited[i][j] = true;
                }
        
        int water = 0;
        int dirs[] = {0,1,0,-1,0};
        while (!pq.empty()) {
            auto [h, r, c] = pq.top(); pq.pop();
            for (int d = 0; d < 4; d++) {
                int nr = r + dirs[d], nc = c + dirs[d+1];
                if (nr < 0 || nr >= m || nc < 0 || nc >= n || visited[nr][nc]) continue;
                visited[nr][nc] = true;
                water += max(0, h - heightMap[nr][nc]);
                pq.push({max(h, heightMap[nr][nc]), nr, nc});
            }
        }
        return water;
    }
};
```

---

## Problem 5: Swim in Rising Water (LC 778)

**Problem**: Grid fills with water over time. Find minimum time to reach bottom-right.

**Pattern**: Modified Dijkstra with min-heap (time = max elevation along path).

```cpp
class Solution {
public:
    int swimInWater(vector<vector<int>>& grid) {
        int n = grid.size();
        priority_queue<tuple<int,int,int>, vector<tuple<int,int,int>>, greater<>> pq;
        vector<vector<bool>> visited(n, vector<bool>(n, false));
        
        pq.push({grid[0][0], 0, 0});
        visited[0][0] = true;
        int dirs[] = {0,1,0,-1,0};
        
        while (!pq.empty()) {
            auto [t, r, c] = pq.top(); pq.pop();
            if (r == n-1 && c == n-1) return t;
            
            for (int d = 0; d < 4; d++) {
                int nr = r + dirs[d], nc = c + dirs[d+1];
                if (nr < 0 || nr >= n || nc < 0 || nc >= n || visited[nr][nc]) continue;
                visited[nr][nc] = true;
                pq.push({max(t, grid[nr][nc]), nr, nc});
            }
        }
        return -1;
    }
};
```

---

## Problem 6: The Skyline Problem (LC 218)

**Problem**: Given buildings [left, right, height], output the skyline.

**Pattern**: Event-based sweep + max-heap (or multiset) for active heights.

```cpp
class Solution {
public:
    vector<vector<int>> getSkyline(vector<vector<int>>& buildings) {
        vector<pair<int,int>> events;
        for (auto& b : buildings) {
            events.push_back({b[0], -b[2]}); // start: negative height
            events.push_back({b[1], b[2]});  // end: positive height
        }
        sort(events.begin(), events.end());
        
        multiset<int, greater<int>> active;
        active.insert(0);
        vector<vector<int>> result;
        int prevMax = 0;
        
        for (auto& [x, h] : events) {
            if (h < 0) active.insert(-h); // building starts
            else active.erase(active.find(h)); // building ends
            
            int curMax = *active.begin();
            if (curMax != prevMax) {
                result.push_back({x, curMax});
                prevMax = curMax;
            }
        }
        return result;
    }
};
```
