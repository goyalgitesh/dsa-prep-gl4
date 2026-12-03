# Two Heaps - Advanced Problems

## Problem 1: Merge K Sorted Lists (LC 23)

**Problem**: Merge k sorted linked lists into one sorted list.

**Pattern**: Min-heap of k list heads.

```java
class Solution {
    public ListNode mergeKLists(ListNode[] lists) {
        PriorityQueue<ListNode> pq = new PriorityQueue<>((a, b) -> Integer.compare(a.val, b.val));

        for (ListNode node : lists)
            if (node != null) pq.offer(node);

        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;
        while (!pq.isEmpty()) {
            tail.next = pq.poll();
            tail = tail.next;
            if (tail.next != null) pq.offer(tail.next);
        }
        return dummy.next;
    }
}
```

---

## Problem 2: Course Schedule III (LC 630)

**Problem**: Take maximum courses, each with duration and deadline.

**Pattern**: Sort by deadline. Greedily take each course; if total time exceeds deadline, drop the longest course (max-heap).

```java
class Solution {
    public int scheduleCourse(int[][] courses) {
        Arrays.sort(courses, (a, b) -> Integer.compare(a[1], b[1]));

        PriorityQueue<Integer> pq = new PriorityQueue<>(Collections.reverseOrder()); // max-heap of durations taken
        int time = 0;
        for (int[] c : courses) {
            time += c[0];
            pq.offer(c[0]);
            if (time > c[1]) {
                time -= pq.poll();
            }
        }
        return pq.size();
    }
}
```

---

## Problem 3: Minimum Number of Refueling Stops (LC 871)

**Problem**: Start with fuel, stations along the way. Minimum stops to reach target.

**Pattern**: Greedy — pass stations, add their fuel to a max-heap. When fuel runs out, use the biggest available.

```java
class Solution {
    public int minRefuelStops(int target, int startFuel, int[][] stations) {
        PriorityQueue<Integer> pq = new PriorityQueue<>(Collections.reverseOrder()); // max-heap of available fuel
        int fuel = startFuel, stops = 0, i = 0;
        int pos = 0;

        while (pos + fuel < target) {
            while (i < stations.length && stations[i][0] <= pos + fuel) {
                pq.offer(stations[i][1]);
                i++;
            }
            if (pq.isEmpty()) return -1;
            fuel += pq.poll();
            stops++;
        }
        return stops;
    }
}
```

---

## Problem 4: Trapping Rain Water II (LC 407)

**Problem**: 3D elevation map (matrix), compute trapped water.

**Pattern**: BFS from boundaries using min-heap (process lowest boundary first).

```java
class Solution {
    public int trapRainWater(int[][] heightMap) {
        int m = heightMap.length, n = heightMap[0].length;
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0])); // {height, row, col}
        boolean[][] visited = new boolean[m][n];

        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                if (i == 0 || i == m - 1 || j == 0 || j == n - 1) {
                    pq.offer(new int[]{heightMap[i][j], i, j});
                    visited[i][j] = true;
                }

        int water = 0;
        int[] dirs = {0, 1, 0, -1, 0};
        while (!pq.isEmpty()) {
            int[] cur = pq.poll();
            int h = cur[0], r = cur[1], c = cur[2];
            for (int d = 0; d < 4; d++) {
                int nr = r + dirs[d], nc = c + dirs[d + 1];
                if (nr < 0 || nr >= m || nc < 0 || nc >= n || visited[nr][nc]) continue;
                visited[nr][nc] = true;
                water += Math.max(0, h - heightMap[nr][nc]);
                pq.offer(new int[]{Math.max(h, heightMap[nr][nc]), nr, nc});
            }
        }
        return water;
    }
}
```

---

## Problem 5: Swim in Rising Water (LC 778)

**Problem**: Grid fills with water over time. Find minimum time to reach bottom-right.

**Pattern**: Modified Dijkstra with min-heap (time = max elevation along path).

```java
class Solution {
    public int swimInWater(int[][] grid) {
        int n = grid.length;
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0])); // {time, row, col}
        boolean[][] visited = new boolean[n][n];

        pq.offer(new int[]{grid[0][0], 0, 0});
        visited[0][0] = true;
        int[] dirs = {0, 1, 0, -1, 0};

        while (!pq.isEmpty()) {
            int[] cur = pq.poll();
            int t = cur[0], r = cur[1], c = cur[2];
            if (r == n - 1 && c == n - 1) return t;

            for (int d = 0; d < 4; d++) {
                int nr = r + dirs[d], nc = c + dirs[d + 1];
                if (nr < 0 || nr >= n || nc < 0 || nc >= n || visited[nr][nc]) continue;
                visited[nr][nc] = true;
                pq.offer(new int[]{Math.max(t, grid[nr][nc]), nr, nc});
            }
        }
        return -1;
    }
}
```

---

## Problem 6: The Skyline Problem (LC 218)

**Problem**: Given buildings [left, right, height], output the skyline.

**Pattern**: Event-based sweep + max-heap (or `TreeMap` multiset) for active heights.

```java
class Solution {
    public List<List<Integer>> getSkyline(int[][] buildings) {
        List<int[]> events = new ArrayList<>();
        for (int[] b : buildings) {
            events.add(new int[]{b[0], -b[2]}); // start: negative height
            events.add(new int[]{b[1], b[2]});  // end: positive height
        }
        events.sort((a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));

        TreeMap<Integer, Integer> active = new TreeMap<>(); // multiset: height -> count
        active.put(0, 1);
        List<List<Integer>> result = new ArrayList<>();
        int prevMax = 0;

        for (int[] e : events) {
            int x = e[0], h = e[1];
            if (h < 0) active.merge(-h, 1, Integer::sum); // building starts
            else if (active.merge(h, -1, Integer::sum) == 0) active.remove(h); // building ends

            int curMax = active.lastKey();
            if (curMax != prevMax) {
                result.add(List.of(x, curMax));
                prevMax = curMax;
            }
        }
        return result;
    }
}
```
