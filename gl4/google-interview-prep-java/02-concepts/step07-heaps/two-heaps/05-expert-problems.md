# Two Heaps - Expert Problems

## Problem 1: Find Median from Data Stream with Follow-ups

### Follow-up: What if numbers are in range [0, 100]?
Use counting sort / bucket approach instead of heaps:
```java
class MedianFinder {
    private int[] count = new int[101];
    private int total = 0;

    public void addNum(int num) { count[num]++; total++; }

    public double findMedian() {
        int target1 = (total + 1) / 2, target2 = (total + 2) / 2;
        int sum = 0, m1 = -1, m2 = -1;
        for (int i = 0; i <= 100; i++) {
            sum += count[i];
            if (m1 < 0 && sum >= target1) m1 = i;
            if (m2 < 0 && sum >= target2) m2 = i;
        }
        return (m1 + m2) / 2.0;
    }
}
```

### Follow-up: What if 99% of numbers are in [0, 100]?
Use bucket for [0, 100], two overflow lists (below/above) sorted or in heaps.

---

## Problem 2: Maximum Frequency Stack (LC 895)

**Problem**: Push, pop most frequent (LIFO on ties).

**Pattern**: Group elements by frequency level. Max-heap (or stack of stacks) for O(1) pop.

```java
class FreqStack {
    private Map<Integer, Integer> freq = new HashMap<>();
    private Map<Integer, Deque<Integer>> group = new HashMap<>();
    private int maxFreq = 0;

    public void push(int val) {
        int f = freq.merge(val, 1, Integer::sum);
        maxFreq = Math.max(maxFreq, f);
        group.computeIfAbsent(f, k -> new ArrayDeque<>()).push(val);
    }

    public int pop() {
        Deque<Integer> stack = group.get(maxFreq);
        int val = stack.pop();
        if (stack.isEmpty()) maxFreq--;
        freq.merge(val, -1, Integer::sum);
        return val;
    }
}
```

---

## Problem 3: Minimum Deviation in Array (LC 1675)

**Problem**: Minimize max - min after operations (double odd, halve even).

**Pattern**: Maximize all odds first (double once), then use max-heap to reduce max.

```java
class Solution {
    public int minimumDeviation(int[] nums) {
        PriorityQueue<Integer> pq = new PriorityQueue<>(Collections.reverseOrder());
        int minVal = Integer.MAX_VALUE;
        for (int n : nums) {
            int val = (n % 2 != 0) ? n * 2 : n;
            pq.offer(val);
            minVal = Math.min(minVal, val);
        }

        int result = pq.peek() - minVal;
        while (pq.peek() % 2 == 0) {
            int top = pq.poll();
            top /= 2;
            minVal = Math.min(minVal, top);
            pq.offer(top);
            result = Math.min(result, pq.peek() - minVal);
        }
        return result;
    }
}
```

---

## Problem 4: Process Tasks Using Servers (LC 1882)

**Problem**: Assign tasks to servers. Free servers sorted by (weight, index), busy servers by available time.

```java
class Solution {
    public int[] assignTasks(int[] servers, int[] tasks) {
        // free: {weight, index}
        PriorityQueue<int[]> free = new PriorityQueue<>((a, b) ->
            a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
        // busy: {available_time, index}
        PriorityQueue<long[]> busy = new PriorityQueue<>((a, b) ->
            a[0] != b[0] ? Long.compare(a[0], b[0]) : Long.compare(a[1], b[1]));

        for (int i = 0; i < servers.length; i++)
            free.offer(new int[]{servers[i], i});

        int[] result = new int[tasks.length];
        for (int t = 0; t < tasks.length; t++) {
            while (!busy.isEmpty() && busy.peek()[0] <= t) {
                int idx = (int) busy.poll()[1];
                free.offer(new int[]{servers[idx], idx});
            }

            if (!free.isEmpty()) {
                int[] top = free.poll();
                int idx = top[1];
                result[t] = idx;
                busy.offer(new long[]{(long) t + tasks[t], idx});
            } else {
                long[] top = busy.poll();
                long time = top[0];
                int idx = (int) top[1];
                result[t] = idx;
                busy.offer(new long[]{time + tasks[t], idx});
            }
        }
        return result;
    }
}
```

---

## Problem 5: Minimum Cost to Connect Sticks (LC 1167)

**Problem**: Cost to connect two sticks = sum of lengths. Minimize total cost.

**Pattern**: Always connect two smallest → min-heap (Huffman coding).

```java
class Solution {
    public int connectSticks(int[] sticks) {
        PriorityQueue<Integer> pq = new PriorityQueue<>();
        for (int s : sticks) pq.offer(s);
        int cost = 0;
        while (pq.size() > 1) {
            int a = pq.poll();
            int b = pq.poll();
            cost += a + b;
            pq.offer(a + b);
        }
        return cost;
    }
}
```
