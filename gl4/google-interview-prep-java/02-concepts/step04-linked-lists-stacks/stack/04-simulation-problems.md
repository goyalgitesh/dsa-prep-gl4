# 04 - Simulation Problems

## Problem 1: Simplify Path (LC 71) - Medium

Given an absolute Unix-style path, simplify it to canonical form.

```java
String simplifyPath(String path) {
    Deque<String> st = new ArrayDeque<>();

    for (String token : path.split("/")) {
        if (token.isEmpty() || token.equals(".")) continue;
        if (token.equals("..")) {
            if (!st.isEmpty()) st.pop();
        } else {
            st.push(token);
        }
    }

    // Build result from bottom of stack
    StringBuilder result = new StringBuilder();
    List<String> parts = new ArrayList<>();
    while (!st.isEmpty()) { parts.add(st.pop()); }
    Collections.reverse(parts);
    for (String p : parts) result.append("/").append(p);
    return result.length() == 0 ? "/" : result.toString();
}
```

**Key insight**: Split by `/`. Skip empty and `.`. Pop on `..`. Everything else is a directory name to push. The stack naturally handles backtracking.

**Time**: O(n), **Space**: O(n)

---

## Problem 2: Exclusive Time of Functions (LC 636) - Medium

Given function call logs with start/end timestamps, compute exclusive execution time of each function.

```java
int[] exclusiveTime(int n, List<String> logs) {
    int[] result = new int[n];
    Deque<int[]> st = new ArrayDeque<>();  // {functionId, startTime}

    for (String log : logs) {
        // Parse: "id:start/end:timestamp"
        int firstColon = log.indexOf(':');
        int lastColon = log.lastIndexOf(':');
        int id = Integer.parseInt(log.substring(0, firstColon));
        String type = log.substring(firstColon + 1, lastColon);
        int time = Integer.parseInt(log.substring(lastColon + 1));

        if (type.equals("start")) {
            st.push(new int[]{id, time});
        } else {
            // end
            int[] top = st.pop();
            int fid = top[0], start = top[1];
            int elapsed = time - start + 1;
            result[fid] += elapsed;
            // Subtract this time from parent (it was running but not exclusively)
            if (!st.isEmpty()) {
                result[st.peek()[0]] -= elapsed;
            }
        }
    }
    return result;
}
```

**Key insight**: Simulates the call stack. When a function ends, its total time is subtracted from its parent's exclusive time because the parent was suspended during that period.

**Time**: O(n_logs), **Space**: O(depth)

---

## Problem 3: Design a Stack With Increment Operation (LC 1381) - Medium

Design a stack that supports push, pop, and incrementing the bottom k elements by val.

```java
class CustomStack {
    private List<Integer> stack = new ArrayList<>();
    private List<Integer> inc = new ArrayList<>();  // Lazy increment: inc[i] = pending increment for elements 0..i
    private int maxSize;

    public CustomStack(int maxSize) {
        this.maxSize = maxSize;
    }

    public void push(int x) {
        if (stack.size() == maxSize) return;
        stack.add(x);
        inc.add(0);
    }

    public int pop() {
        if (stack.isEmpty()) return -1;
        int idx = stack.size() - 1;
        int val = stack.get(idx) + inc.get(idx);
        // Propagate increment to element below
        if (idx > 0) inc.set(idx - 1, inc.get(idx - 1) + inc.get(idx));
        stack.remove(idx);
        inc.remove(idx);
        return val;
    }

    public void increment(int k, int val) {
        if (stack.isEmpty()) return;
        int idx = Math.min(k, stack.size()) - 1;
        inc.set(idx, inc.get(idx) + val);
    }
}
```

**Key insight**: Lazy propagation. Instead of updating k elements in O(k), store the increment at position min(k,size)-1. When popping, propagate the increment down. All operations become O(1).

**Time**: O(1) all operations, **Space**: O(n)

---

## Problem 4: Asteroid Collision (LC 735) - Medium

Asteroids move in a row. Positive = right, negative = left. Same speed. Find surviving asteroids.

```java
int[] asteroidCollision(int[] asteroids) {
    List<Integer> st = new ArrayList<>();  // Use list as stack for easy result extraction

    for (int a : asteroids) {
        boolean destroyed = false;
        // Collision only when: stack top is moving right (+) and current moves left (-)
        while (!st.isEmpty() && st.get(st.size() - 1) > 0 && a < 0) {
            int top = st.get(st.size() - 1);
            if (top < -a) {
                st.remove(st.size() - 1);  // Top asteroid destroyed
                continue;                  // Current might collide with next
            } else if (top == -a) {
                st.remove(st.size() - 1);  // Both destroyed
                destroyed = true;
                break;
            } else {
                destroyed = true;  // Current destroyed
                break;
            }
        }
        if (!destroyed) st.add(a);
    }
    return st.stream().mapToInt(Integer::intValue).toArray();
}
```

**Key insight**: Only right-moving (top of stack) collides with left-moving (current). Process collisions in a while loop since one asteroid can destroy multiple others. Four cases: no collision, top destroyed, both destroyed, current destroyed.

**Time**: O(n), **Space**: O(n)

---

## Problem 5: Robot Collisions (LC 2751) - Hard

Robots on a line with positions, healths, and directions. When two collide, the one with lower health is destroyed and the other loses 1 health. Return surviving robots' healths in original order.

```java
List<Integer> survivedRobotsHealths(int[] positions, int[] healths, String directions) {
    int n = positions.length;
    Integer[] indices = new Integer[n];
    for (int i = 0; i < n; i++) indices[i] = i;

    // Sort by position
    Arrays.sort(indices, (a, b) -> Integer.compare(positions[a], positions[b]));

    Deque<Integer> st = new ArrayDeque<>();  // Stack of robot indices (sorted by position)

    for (int idx : indices) {
        if (directions.charAt(idx) == 'R') {
            st.push(idx);
        } else {
            // Moving left, collides with right-moving robots in stack
            while (!st.isEmpty() && directions.charAt(st.peek()) == 'R') {
                if (healths[st.peek()] < healths[idx]) {
                    st.pop();
                    healths[idx]--;
                } else if (healths[st.peek()] == healths[idx]) {
                    st.pop();
                    healths[idx] = 0;
                    break;
                } else {
                    healths[st.peek()]--;
                    healths[idx] = 0;
                    break;
                }
            }
            if (healths[idx] > 0) st.push(idx);
        }
    }

    // Return healths of survivors in original order
    List<Integer> result = new ArrayList<>();
    for (int i = 0; i < n; i++) {
        if (healths[i] > 0) result.add(healths[i]);
    }
    return result;
}
```

**Key insight**: Same as asteroid collision but with health tracking. Sort by position, then process collisions using a stack. Survivors are output in original index order.

**Time**: O(n log n) for sort, **Space**: O(n)

---

## Problem 6: Min Stack (LC 155) - Medium

Design a stack that supports push, pop, top, and retrieving the minimum element in O(1).

```java
class MinStack {
    private Deque<Integer> st = new ArrayDeque<>();
    private Deque<Integer> minSt = new ArrayDeque<>();  // Tracks minimum at each level

    public void push(int val) {
        st.push(val);
        if (minSt.isEmpty() || val <= minSt.peek())
            minSt.push(val);
    }

    public void pop() {
        // equals(), not ==: comparing boxed Integers with == compares references
        if (st.peek().equals(minSt.peek()))
            minSt.pop();
        st.pop();
    }

    public int top() { return st.peek(); }

    public int getMin() { return minSt.peek(); }
}
```

**Space-optimized version** (single stack, store difference from min):

```java
class MinStack {
    private Deque<Long> st = new ArrayDeque<>();  // Stores difference: val - currentMin
    private long minVal;

    public void push(int val) {
        if (st.isEmpty()) {
            st.push(0L);
            minVal = val;
        } else {
            st.push((long) val - minVal);
            if (val < minVal) minVal = val;
        }
    }

    public void pop() {
        long top = st.pop();
        if (top < 0) {
            // This element was the min; restore previous min
            minVal = minVal - top;
        }
    }

    public int top() {
        long top = st.peek();
        return (int) ((top < 0) ? minVal : minVal + top);
    }

    public int getMin() { return (int) minVal; }
}
```

**Key insight**: Two-stack approach: auxiliary stack tracks min at each depth. Space-optimized: store difference from current min. Negative difference means this element set a new min.

**Time**: O(1) all operations, **Space**: O(n)

---

## Simulation Problem Patterns

| Pattern | Problems |
|---|---|
| Path/Directory traversal | Simplify Path |
| Call stack simulation | Exclusive Time |
| Lazy propagation on stack | Design Stack with Increment |
| Collision/cancellation | Asteroid, Robot Collisions |
| Auxiliary stack for metadata | Min Stack |
