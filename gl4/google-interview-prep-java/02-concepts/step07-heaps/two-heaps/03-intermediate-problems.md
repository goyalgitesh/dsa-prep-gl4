# Two Heaps - Intermediate Problems

## Problem 1: Task Scheduler (LC 621)

**Problem**: Execute tasks with cooldown n between same tasks. Find minimum intervals.

**Pattern**: Max-heap for most frequent tasks + cooldown queue.

```java
class Solution {
    public int leastInterval(char[] tasks, int n) {
        int[] freq = new int[26];
        for (char t : tasks) freq[t - 'A']++;

        PriorityQueue<Integer> pq = new PriorityQueue<>(Collections.reverseOrder());
        for (int f : freq) if (f > 0) pq.offer(f);

        int time = 0;
        Queue<int[]> cooldown = new ArrayDeque<>(); // {remaining_count, available_time}

        while (!pq.isEmpty() || !cooldown.isEmpty()) {
            time++;
            if (!pq.isEmpty()) {
                int count = pq.poll() - 1;
                if (count > 0) cooldown.offer(new int[]{count, time + n});
            }
            if (!cooldown.isEmpty() && cooldown.peek()[1] == time) {
                pq.offer(cooldown.poll()[0]);
            }
        }
        return time;
    }
}
```

---

## Problem 2: Reorganize String (LC 767)

**Problem**: Rearrange string so no two adjacent chars are the same.

**Pattern**: Max-heap by frequency. Always place most frequent, then swap with previous.

```java
class Solution {
    public String reorganizeString(String s) {
        int[] freq = new int[26];
        for (char c : s.toCharArray()) freq[c - 'a']++;

        // max-heap on {count, char}: higher count first, then larger char (matches C++ pair ordering)
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) ->
            a[0] != b[0] ? Integer.compare(b[0], a[0]) : Integer.compare(b[1], a[1]));
        for (int i = 0; i < 26; i++)
            if (freq[i] > 0) pq.offer(new int[]{freq[i], 'a' + i});

        StringBuilder result = new StringBuilder();
        while (!pq.isEmpty()) {
            int[] first = pq.poll();
            int cnt1 = first[0];
            char ch1 = (char) first[1];
            if (result.length() == 0 || result.charAt(result.length() - 1) != ch1) {
                result.append(ch1);
                if (cnt1 > 1) pq.offer(new int[]{cnt1 - 1, ch1});
            } else {
                if (pq.isEmpty()) return "";
                int[] second = pq.poll();
                int cnt2 = second[0];
                char ch2 = (char) second[1];
                result.append(ch2);
                if (cnt2 > 1) pq.offer(new int[]{cnt2 - 1, ch2});
                pq.offer(new int[]{cnt1, ch1});
            }
        }
        return result.toString();
    }
}
```

---

## Problem 3: Minimum Cost to Hire K Workers (LC 857)

**Problem**: Each worker has quality and minimum wage expectation. Pay proportional to quality. Hire exactly k workers minimizing total cost.

**Pattern**: Sort by wage/quality ratio. For each worker as the "rate setter", use max-heap to pick k cheapest qualities.

```java
class Solution {
    public double mincostToHireWorkers(int[] quality, int[] wage, int k) {
        int n = quality.length;
        Integer[] order = new Integer[n];
        for (int i = 0; i < n; i++) order[i] = i;
        Arrays.sort(order, (a, b) -> Double.compare((double) wage[a] / quality[a], (double) wage[b] / quality[b]));

        PriorityQueue<Integer> pq = new PriorityQueue<>(Collections.reverseOrder()); // max-heap of qualities
        int qualitySum = 0;
        double result = Double.MAX_VALUE;

        for (int idx : order) {
            double rate = (double) wage[idx] / quality[idx];
            pq.offer(quality[idx]);
            qualitySum += quality[idx];

            if (pq.size() > k) {
                qualitySum -= pq.poll();
            }
            if (pq.size() == k) {
                result = Math.min(result, rate * qualitySum);
            }
        }
        return result;
    }
}
```

---

## Problem 4: Smallest Range Covering Elements from K Lists (LC 632)

**Problem**: Find smallest range that includes at least one element from each of k sorted lists.

**Pattern**: K-way merge with min-heap + track current max.

```java
class Solution {
    public int[] smallestRange(List<List<Integer>> nums) {
        PriorityQueue<int[]> pq = new PriorityQueue<>(
            (a, b) -> Integer.compare(nums.get(a[0]).get(a[1]), nums.get(b[0]).get(b[1])));

        int curMax = Integer.MIN_VALUE;
        for (int i = 0; i < nums.size(); i++) {
            pq.offer(new int[]{i, 0});
            curMax = Math.max(curMax, nums.get(i).get(0));
        }

        int[] result = {(int) -1e5, (int) 1e5};
        while (true) {
            int[] top = pq.poll();
            int curMin = nums.get(top[0]).get(top[1]);

            if (curMax - curMin < result[1] - result[0])
                result = new int[]{curMin, curMax};

            if (++top[1] == nums.get(top[0]).size()) break;
            pq.offer(top);
            curMax = Math.max(curMax, nums.get(top[0]).get(top[1]));
        }
        return result;
    }
}
```

---

## Problem 5: Meeting Rooms III (LC 2402)

**Problem**: n rooms, assign meetings to lowest-numbered available room. If none free, wait for earliest end. Return most-used room.

**Pattern**: Min-heap for available rooms + min-heap for busy rooms (end_time, room).

```java
class Solution {
    public int mostBooked(int n, int[][] meetings) {
        Arrays.sort(meetings, (a, b) -> Integer.compare(a[0], b[0]));
        PriorityQueue<Integer> available = new PriorityQueue<>();
        PriorityQueue<long[]> busy = new PriorityQueue<>((a, b) ->
            a[0] != b[0] ? Long.compare(a[0], b[0]) : Long.compare(a[1], b[1])); // {endTime, room}
        int[] count = new int[n];

        for (int i = 0; i < n; i++) available.offer(i);

        for (int[] m : meetings) {
            long start = m[0], dur = m[1] - m[0];

            while (!busy.isEmpty() && busy.peek()[0] <= start) {
                available.offer((int) busy.poll()[1]);
            }

            if (!available.isEmpty()) {
                int room = available.poll();
                busy.offer(new long[]{start + dur, room});
                count[room]++;
            } else {
                long[] top = busy.poll();
                long endTime = top[0];
                int room = (int) top[1];
                busy.offer(new long[]{endTime + dur, room});
                count[room]++;
            }
        }
        int best = 0;
        for (int i = 1; i < n; i++) if (count[i] > count[best]) best = i;
        return best;
    }
}
```

---

## Problem 6: Maximum Performance of a Team (LC 1383)

**Problem**: Pick at most k engineers. Performance = sum(speed) × min(efficiency).

**Pattern**: Sort by efficiency descending. Iterate: each engineer sets the min efficiency. Use min-heap to keep k best speeds.

```java
class Solution {
    public int maxPerformance(int n, int[] speed, int[] efficiency, int k) {
        Integer[] order = new Integer[n];
        for (int i = 0; i < n; i++) order[i] = i;
        Arrays.sort(order, (a, b) -> Integer.compare(efficiency[b], efficiency[a]));

        PriorityQueue<Integer> pq = new PriorityQueue<>();
        long speedSum = 0, result = 0;

        for (int idx : order) {
            pq.offer(speed[idx]);
            speedSum += speed[idx];
            if (pq.size() > k) { speedSum -= pq.poll(); }
            result = Math.max(result, speedSum * efficiency[idx]);
        }
        return (int) (result % 1_000_000_007);
    }
}
```
