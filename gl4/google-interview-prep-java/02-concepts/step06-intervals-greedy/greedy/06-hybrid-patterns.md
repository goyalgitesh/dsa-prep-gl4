# Hybrid Patterns: Greedy Combined with Other Techniques

## Overview

Pure greedy is rare at the L4 level. Most problems combine greedy with heaps, sorting strategies, DP boundaries, or sweep line techniques. This section covers these hybrid patterns.

---

## Pattern 1: Greedy + Heap

### When to Use
When you need to repeatedly select the "best" option from a changing set of candidates.

### Template

```java
// Generic pattern: process items in some order, use heap to select best available
int greedyWithHeap(List<Item> items, Constraint constraint) {
    items.sort(byProcessingOrder);
    
    PriorityQueue<ValueType> available = new PriorityQueue<>();  // or max-heap with Collections.reverseOrder()
    int result = 0;
    int ptr = 0;
    
    for (each step in process) {
        // Add newly available items
        while (ptr < items.size() && items.get(ptr).meetsCondition(step)) {
            available.add(items.get(ptr).value);
            ptr++;
        }
        
        // Remove expired items
        while (!available.isEmpty() && available.peek().isExpired(step)) {
            available.poll();
        }
        
        // Greedy selection
        if (!available.isEmpty()) {
            result += available.peek();
            available.poll();
        }
    }
    return result;
}
```

### Example: Minimum Cost to Hire K Workers (LC 857)

**Problem:** Each worker has quality[i] and wage[i] (minimum wage). Hire exactly k workers. Every worker in the group must be paid in proportion to their quality. Minimize total cost.

**Insight:** If we pay based on worker X's wage/quality ratio, all workers with lower ratio are satisfied. Sort by ratio, maintain top-k qualities with a max-heap (to remove most expensive).

```java
class Solution {
    public double mincostToHireWorkers(int[] quality, int[] wage, int k) {
        int n = quality.length;
        double[][] workers = new double[n][];   // {ratio, quality}
        for (int i = 0; i < n; i++) {
            workers[i] = new double[]{(double) wage[i] / quality[i], quality[i]};
        }
        
        Arrays.sort(workers, (a, b) -> Double.compare(a[0], b[0]));  // sort by ratio
        
        PriorityQueue<Integer> pq = new PriorityQueue<>(Collections.reverseOrder());  // max-heap of qualities
        int qualitySum = 0;
        double minCost = Double.MAX_VALUE;
        
        for (double[] w : workers) {
            double ratio = w[0];
            int q = (int) w[1];
            pq.add(q);
            qualitySum += q;
            
            if (pq.size() > k) {
                qualitySum -= pq.poll();
            }
            
            if (pq.size() == k) {
                minCost = Math.min(minCost, ratio * qualitySum);
            }
        }
        
        return minCost;
    }
}
```

**Why hybrid:** Sorting by ratio is greedy (determines the "controlling" worker). The heap optimizes which k workers to include (minimum total quality at each ratio).

### Example: Reduce Array Size to The Half (LC 1338)

```java
class Solution {
    public int minSetSize(int[] arr) {
        Map<Integer, Integer> freq = new HashMap<>();
        for (int x : arr) freq.merge(x, 1, Integer::sum);
        
        PriorityQueue<Integer> pq = new PriorityQueue<>(Collections.reverseOrder());
        for (int f : freq.values()) pq.add(f);
        
        int removed = 0, count = 0;
        int half = arr.length / 2;
        
        while (removed < half) {
            removed += pq.poll();
            count++;
        }
        return count;
    }
}
```

---

## Pattern 2: Greedy + Sorting (Custom Comparators)

### When to Use
When the greedy choice depends on a non-trivial ordering of items.

### Key Insight: Adjacent Swap Argument

To determine optimal sort order for items A and B, compare placing A before B vs B before A. If A-before-B is always at least as good, sort A first.

### Example: Largest Number (LC 179)

```java
class Solution {
    public String largestNumber(int[] nums) {
        List<String> strs = new ArrayList<>();
        for (int n : nums) strs.add(String.valueOf(n));
        
        // Custom comparator: which concatenation is larger?
        strs.sort((a, b) -> (b + a).compareTo(a + b));
        
        if (strs.get(0).equals("0")) return "0";
        
        StringBuilder result = new StringBuilder();
        for (String s : strs) result.append(s);
        return result.toString();
    }
}
```

**Proof:** The comparator defines a total order. If a+b > b+a and b+c > c+b, then a+c > c+a (transitivity holds for this comparison).

### Example: Minimum Number of Swaps to Make String Balanced (LC 1963)

```java
class Solution {
    public int minSwaps(String s) {
        int unmatched = 0;  // count of unmatched '['
        
        for (char c : s.toCharArray()) {
            if (c == '[') {
                unmatched++;
            } else {
                if (unmatched > 0) unmatched--;
            }
        }
        
        // Each swap fixes 2 unmatched brackets
        return (unmatched + 1) / 2;
    }
}
```

### Example: Optimal Partition of String (LC 2405)

```java
class Solution {
    public int partitionString(String s) {
        int partitions = 1;
        int seen = 0;  // bitmask of characters in current partition
        
        for (char c : s.toCharArray()) {
            int bit = 1 << (c - 'a');
            if ((seen & bit) != 0) {
                partitions++;
                seen = 0;
            }
            seen |= bit;
        }
        return partitions;
    }
}
```

---

## Pattern 3: Greedy + DP Boundary

### When to Use
When part of the problem is greedy but you need DP for some subproblem, OR when you need to recognize the boundary between "greedy works here" vs "need DP here."

### Key Distinction

| Scenario | Use Greedy | Use DP |
|----------|-----------|--------|
| Choices don't interact | Yes | Overkill |
| Optimal substructure + greedy choice | Yes | Possible but slower |
| Overlapping subproblems, no greedy choice | No | Yes |
| Need all solutions / count | No | Yes |

### Example: Best Time to Buy and Sell Stock II (LC 122) - Greedy

```java
class Solution {
    public int maxProfit(int[] prices) {
        int profit = 0;
        for (int i = 1; i < prices.length; i++) {
            if (prices[i] > prices[i-1]) {
                profit += prices[i] - prices[i-1];  // greedy: take every profit
            }
        }
        return profit;
    }
}
```

### Example: Best Time to Buy and Sell Stock with Cooldown (LC 309) - Must use DP

```java
class Solution {
    public int maxProfit(int[] prices) {
        int n = prices.length;
        if (n < 2) return 0;
        
        // States: hold, sold (cooldown next), rest
        int hold = -prices[0], sold = 0, rest = 0;
        
        for (int i = 1; i < n; i++) {
            int prevHold = hold, prevSold = sold, prevRest = rest;
            hold = Math.max(prevHold, prevRest - prices[i]);
            sold = prevHold + prices[i];
            rest = Math.max(prevRest, prevSold);
        }
        
        return Math.max(sold, rest);
    }
}
```

**Why greedy fails with cooldown:** The greedy "take every positive difference" doesn't account for the constraint that selling triggers a cooldown. A profitable trade today might prevent a more profitable trade tomorrow.

### Example: Jump Game (Greedy) vs Jump Game III (BFS/DFS)

Jump Game (LC 55) is greedy because movement is always forward and we just need reachability. Jump Game III (LC 1306) requires BFS/DFS because movement can go both directions.

---

## Pattern 4: Sweep Line Technique

### When to Use
- Events happen at specific points (start/end of intervals)
- Need to track "active" count or state at each point
- Computing maximum overlap, minimum resources, etc.

### Template

```java
// Generic sweep line
int sweepLine(List<Event> events) {
    List<int[]> timeline = new ArrayList<>();  // {time, type}
    
    for (Event e : events) {
        timeline.add(new int[]{e.start, +1});  // or +value
        timeline.add(new int[]{e.end, -1});    // or -value
    }
    
    timeline.sort((a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
    // Tie-breaking matters! End before start? Start before end? Depends on problem.
    
    int current = 0, result = 0;
    for (int[] t : timeline) {
        current += t[1];
        result = Math.max(result, current);  // or other aggregation
    }
    return result;
}
```

### Example: My Calendar II (LC 731) - Double booking check

```java
class MyCalendarTwo {
    private final TreeMap<Integer, Integer> timeline = new TreeMap<>();

    public boolean book(int start, int end) {
        timeline.merge(start, 1, Integer::sum);
        timeline.merge(end, -1, Integer::sum);
        
        int active = 0;
        for (int delta : timeline.values()) {
            active += delta;
            if (active >= 3) {
                // Triple booking: undo
                timeline.merge(start, -1, Integer::sum);
                timeline.merge(end, 1, Integer::sum);
                return false;
            }
        }
        return true;
    }
}
```

### Example: The Skyline Problem (LC 218)

```java
class Solution {
    public List<List<Integer>> getSkyline(int[][] buildings) {
        List<int[]> events = new ArrayList<>();
        for (int[] b : buildings) {
            events.add(new int[]{b[0], -b[2]});  // start: negative height
            events.add(new int[]{b[1], b[2]});   // end: positive height
        }
        
        events.sort((a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
        
        TreeMap<Integer, Integer> heights = new TreeMap<>();  // multiset: height -> count
        heights.put(0, 1);                                    // active heights
        List<List<Integer>> result = new ArrayList<>();
        int prevMax = 0;
        
        for (int[] e : events) {
            int x = e[0], h = e[1];
            if (h < 0) {
                heights.merge(-h, 1, Integer::sum);  // building starts
            } else {
                // building ends: remove ONE occurrence
                if (heights.merge(h, -1, Integer::sum) == 0) heights.remove(h);
            }
            
            int currMax = heights.lastKey();
            if (currMax != prevMax) {
                result.add(Arrays.asList(x, currMax));
                prevMax = currMax;
            }
        }
        
        return result;
    }
}
```

**Complexity:** O(n log n) time, O(n) space  
**Why sweep line:** We only care about height changes at building edges. Between edges, the skyline is constant.

### Example: Rectangle Area II (LC 850) - Sweep Line + Segment Tree

This is the most advanced sweep line variant. Use coordinate compression + sweep line for area union.

```java
class Solution {
    public int rectangleArea(int[][] rectangles) {
        final int MOD = 1_000_000_007;
        
        // Collect all y-coordinates for compression
        TreeSet<Integer> ySet = new TreeSet<>();
        List<int[]> events = new ArrayList<>();  // x, y1, y2, type(+1/-1)
        
        for (int[] r : rectangles) {
            ySet.add(r[1]);
            ySet.add(r[3]);
            events.add(new int[]{r[0], r[1], r[3], 1});   // left edge
            events.add(new int[]{r[2], r[1], r[3], -1});  // right edge
        }
        
        int[] ys = ySet.stream().mapToInt(Integer::intValue).toArray();  // sorted + unique
        events.sort((a, b) -> {                // lexicographic, like tuple ordering
            for (int d = 0; d < 4; d++) if (a[d] != b[d]) return Integer.compare(a[d], b[d]);
            return 0;
        });
        
        int n = ys.length;
        int[] count = new int[n];  // how many rectangles cover each y-segment
        
        long area = 0;
        int prevX = events.get(0)[0];
        
        for (int[] e : events) {
            int x = e[0], y1 = e[1], y2 = e[2], type = e[3];
            // Add area between prevX and x
            long coveredY = 0;
            for (int i = 0; i + 1 < n; i++) {
                if (count[i] > 0) {
                    coveredY += ys[i+1] - ys[i];
                }
            }
            area = (area + coveredY * (x - prevX)) % MOD;
            prevX = x;
            
            // Update counts
            int i1 = Arrays.binarySearch(ys, y1);  // ys has unique values, so this is the lowerBound index
            int i2 = Arrays.binarySearch(ys, y2);
            for (int i = i1; i < i2; i++) {
                count[i] += type;
            }
        }
        
        return (int) area;
    }
}
```

---

## Pattern 5: Greedy + Binary Search

### When to Use
When the greedy answer has a monotonic property and you need to find the optimal threshold.

### Example: Koko Eating Bananas (LC 875)

```java
class Solution {
    public int minEatingSpeed(int[] piles, int h) {
        int lo = 1, hi = Arrays.stream(piles).max().getAsInt();
        
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            long hours = 0;
            for (int p : piles) {
                hours += (p + mid - 1) / mid;  // ceil division
            }
            if (hours <= h) {
                hi = mid;  // can eat slower
            } else {
                lo = mid + 1;  // need to eat faster
            }
        }
        return lo;
    }
}
```

### Example: Split Array Largest Sum (LC 410)

```java
class Solution {
    public int splitArray(int[] nums, int k) {
        int lo = Arrays.stream(nums).max().getAsInt();
        int hi = Arrays.stream(nums).sum();
        
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            // Greedy check: can we split into <= k subarrays each with sum <= mid?
            int subarrays = 1, currentSum = 0;
            for (int num : nums) {
                if (currentSum + num > mid) {
                    subarrays++;
                    currentSum = num;
                } else {
                    currentSum += num;
                }
            }
            if (subarrays <= k) {
                hi = mid;
            } else {
                lo = mid + 1;
            }
        }
        return lo;
    }
}
```

**Why hybrid:** Binary search determines "what if the answer is X?" and greedy verifies feasibility in O(n).

---

## Decision Matrix: Which Hybrid Pattern?

| Clue in Problem | Pattern |
|----------------|---------|
| "Select best available repeatedly" | Greedy + Heap |
| "Optimal ordering of items" | Greedy + Custom Sort |
| "Can you achieve X?" with monotonic answer | Greedy + Binary Search |
| "Maximum overlap / minimum resources" | Sweep Line |
| "Constraint removes future options" | Might need DP (not pure greedy) |
| "Both forward and backward constraints" | Two-pass Greedy |
| "Process in order, track best so far" | Greedy + Monotonic Stack/Queue |

---

## Interview Tips for Hybrid Problems

1. **Start by identifying the greedy component.** What's the locally optimal choice?
2. **Identify what makes pure greedy insufficient.** Do you need to track multiple candidates? Binary search a threshold? Handle events?
3. **Choose the auxiliary data structure:**
   - Need repeated max/min? -> Heap
   - Need "current max among active"? -> Multiset or Sweep Line
   - Need feasibility check with monotonic property? -> Binary Search
4. **Verify with exchange argument.** Even in hybrid problems, the greedy component should be provably correct.
