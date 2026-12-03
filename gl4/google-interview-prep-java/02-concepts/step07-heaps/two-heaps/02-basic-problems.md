# Two Heaps - Basic Problems

## Problem 1: Find Median from Data Stream (LC 295)

**Problem**: Design a data structure that supports addNum and findMedian.

```java
class MedianFinder {
    private final PriorityQueue<Integer> lo = new PriorityQueue<>(Collections.reverseOrder());
    private final PriorityQueue<Integer> hi = new PriorityQueue<>();

    public void addNum(int num) {
        lo.add(num);
        hi.add(lo.poll());
        if (hi.size() > lo.size()) { lo.add(hi.poll()); }
    }
    
    public double findMedian() {
        return lo.size() > hi.size() ? lo.peek() : (lo.peek() + hi.peek()) / 2.0;
    }
}
```

---

## Problem 2: Sliding Window Median (LC 480)

**Problem**: Return median of each window of size k.

**Pattern**: Two heaps + lazy deletion (use balance counter instead of actual removal).

```java
class Solution {
    // Minimal multiset on top of TreeMap<value, count>; Java has no built-in multiset
    static class MultiSet {
        final TreeMap<Integer, Integer> m = new TreeMap<>();
        int size = 0;
        void insert(int x) { m.merge(x, 1, Integer::sum); size++; }
        boolean contains(int x) { return m.containsKey(x); }
        void eraseOne(int x) { if (m.merge(x, -1, Integer::sum) == 0) m.remove(x); size--; }
        int first() { return m.firstKey(); }   // *begin()
        int last() { return m.lastKey(); }     // *rbegin()
    }

    public double[] medianSlidingWindow(int[] nums, int k) {
        MultiSet lo = new MultiSet(), hi = new MultiSet();
        double[] result = new double[nums.length - k + 1];
        
        for (int i = 0; i < nums.length; i++) {
            // Add element
            lo.insert(nums[i]);
            hi.insert(lo.last());
            lo.eraseOne(lo.last());
            if (hi.size > lo.size) {
                lo.insert(hi.first());
                hi.eraseOne(hi.first());
            }
            
            if (i >= k - 1) {
                if (k % 2 == 1) result[i - k + 1] = lo.last();
                else result[i - k + 1] = ((double) lo.last() + hi.first()) / 2;
                
                // Remove outgoing element
                int out = nums[i - k + 1];
                if (lo.contains(out)) lo.eraseOne(out);
                else hi.eraseOne(out);
                
                // Rebalance
                while (lo.size > hi.size + 1) {
                    hi.insert(lo.last()); lo.eraseOne(lo.last());
                }
                while (hi.size > lo.size) {
                    lo.insert(hi.first()); hi.eraseOne(hi.first());
                }
            }
        }
        return result;
    }
}
```

---

## Problem 3: IPO (LC 502)

**Problem**: Maximize capital after k projects. Each project has profit and minimum capital requirement.

**Pattern**: Sort by capital, use min-heap to release available projects, max-heap to pick most profitable.

```java
class Solution {
    public int findMaximizedCapital(int k, int w, int[] profits, int[] capital) {
        int n = profits.length;
        int[][] projects = new int[n][];
        for (int i = 0; i < n; i++) projects[i] = new int[]{capital[i], profits[i]};
        Arrays.sort(projects, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
        
        PriorityQueue<Integer> available = new PriorityQueue<>(Collections.reverseOrder()); // max-heap of profits
        int i = 0;
        while (k-- > 0) {
            while (i < n && projects[i][0] <= w) {
                available.add(projects[i][1]);
                i++;
            }
            if (available.isEmpty()) break;
            w += available.poll();
        }
        return w;
    }
}
```

---

## Problem 4: Kth Largest Element in a Stream (LC 703)

**Problem**: Design class that finds kth largest after each add.

**Pattern**: Min-heap of size k. Top is always kth largest.

```java
class KthLargest {
    private final PriorityQueue<Integer> pq = new PriorityQueue<>();
    private final int k;

    public KthLargest(int k, int[] nums) {
        this.k = k;
        for (int n : nums) add(n);
    }

    public int add(int val) {
        pq.add(val);
        if (pq.size() > k) pq.poll();
        return pq.peek();
    }
}
```

---

## Problem 5: Last Stone Weight (LC 1046)

**Problem**: Smash two heaviest stones. If equal, both destroyed. Otherwise, difference remains. Return last stone.

**Pattern**: Max-heap, repeatedly extract two largest.

```java
class Solution {
    public int lastStoneWeight(int[] stones) {
        PriorityQueue<Integer> pq = new PriorityQueue<>(Collections.reverseOrder());
        for (int s : stones) pq.add(s);
        while (pq.size() > 1) {
            int a = pq.poll();
            int b = pq.poll();
            if (a != b) pq.add(a - b);
        }
        return pq.isEmpty() ? 0 : pq.peek();
    }
}
```

---

## Problem 6: Find Right Interval (LC 436)

**Problem**: For each interval, find the closest interval whose start >= this interval's end.

**Pattern**: Sort by start, use binary search (or heap) for efficient lookup.

```java
class Solution {
    public int[] findRightInterval(int[][] intervals) {
        int n = intervals.length;
        int[][] starts = new int[n][];
        for (int i = 0; i < n; i++) starts[i] = new int[]{intervals[i][0], i};
        Arrays.sort(starts, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
        
        int[] result = new int[n];
        Arrays.fill(result, -1);
        for (int i = 0; i < n; i++) {
            int target = intervals[i][1];
            // lowerBound: first entry in starts with start >= target (hand-written binary search)
            int lo = 0, hi = n;
            while (lo < hi) {
                int mid = lo + (hi - lo) / 2;
                if (starts[mid][0] >= target) hi = mid; else lo = mid + 1;
            }
            if (lo != n) result[i] = starts[lo][1];
        }
        return result;
    }
}
```
