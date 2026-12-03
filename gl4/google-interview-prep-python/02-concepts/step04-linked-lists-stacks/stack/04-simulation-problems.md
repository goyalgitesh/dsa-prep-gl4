# 04 - Simulation Problems

## Problem 1: Simplify Path (LC 71) - Medium

Given an absolute Unix-style path, simplify it to canonical form.

```python
def simplifyPath(path: str) -> str:
    st = []

    for token in path.split('/'):
        if token == "" or token == ".":
            continue
        if token == "..":
            if st:
                st.pop()
        else:
            st.append(token)

    # Build result from bottom of stack (a list is already ordered bottom to top)
    result = "".join("/" + p for p in st)
    return "/" if not result else result
```

**Key insight**: Split by `/`. Skip empty and `.`. Pop on `..`. Everything else is a directory name to push. The stack naturally handles backtracking.

**Time**: O(n), **Space**: O(n)

---

## Problem 2: Exclusive Time of Functions (LC 636) - Medium

Given function call logs with start/end timestamps, compute exclusive execution time of each function.

```python
def exclusiveTime(n: int, logs: List[str]) -> List[int]:
    result = [0] * n
    st = []  # (functionId, startTime)

    for log in logs:
        # Parse: "id:start/end:timestamp"
        first_colon = log.find(':')
        last_colon = log.rfind(':')
        id_ = int(log[:first_colon])
        type_ = log[first_colon + 1:last_colon]
        time = int(log[last_colon + 1:])

        if type_ == "start":
            st.append((id_, time))
        else:
            # end
            fid, start = st.pop()
            elapsed = time - start + 1
            result[fid] += elapsed
            # Subtract this time from parent (it was running but not exclusively)
            if st:
                result[st[-1][0]] -= elapsed
    return result
```

**Key insight**: Simulates the call stack. When a function ends, its total time is subtracted from its parent's exclusive time because the parent was suspended during that period.

**Time**: O(n_logs), **Space**: O(depth)

---

## Problem 3: Design a Stack With Increment Operation (LC 1381) - Medium

Design a stack that supports push, pop, and incrementing the bottom k elements by val.

```python
class CustomStack:
    def __init__(self, maxSize: int):
        self.stack = []
        self.inc = []  # Lazy increment: inc[i] = pending increment for elements 0..i
        self.maxSize = maxSize

    def push(self, x: int) -> None:
        if len(self.stack) == self.maxSize:
            return
        self.stack.append(x)
        self.inc.append(0)

    def pop(self) -> int:
        if not self.stack:
            return -1
        idx = len(self.stack) - 1
        val = self.stack[idx] + self.inc[idx]
        # Propagate increment to element below
        if idx > 0:
            self.inc[idx - 1] += self.inc[idx]
        self.stack.pop()
        self.inc.pop()
        return val

    def increment(self, k: int, val: int) -> None:
        if not self.stack:
            return
        idx = min(k, len(self.stack)) - 1
        self.inc[idx] += val
```

**Key insight**: Lazy propagation. Instead of updating k elements in O(k), store the increment at position min(k,size)-1. When popping, propagate the increment down. All operations become O(1).

**Time**: O(1) all operations, **Space**: O(n)

---

## Problem 4: Asteroid Collision (LC 735) - Medium

Asteroids move in a row. Positive = right, negative = left. Same speed. Find surviving asteroids.

```python
def asteroidCollision(asteroids: List[int]) -> List[int]:
    st = []  # Use list as stack for easy result extraction

    for a in asteroids:
        destroyed = False
        # Collision only when: stack top is moving right (+) and current moves left (-)
        while st and st[-1] > 0 and a < 0:
            if st[-1] < -a:
                st.pop()  # Top asteroid destroyed
                continue  # Current might collide with next
            elif st[-1] == -a:
                st.pop()  # Both destroyed
                destroyed = True
                break
            else:
                destroyed = True  # Current destroyed
                break
        if not destroyed:
            st.append(a)
    return st
```

**Key insight**: Only right-moving (top of stack) collides with left-moving (current). Process collisions in a while loop since one asteroid can destroy multiple others. Four cases: no collision, top destroyed, both destroyed, current destroyed.

**Time**: O(n), **Space**: O(n)

---

## Problem 5: Robot Collisions (LC 2751) - Hard

Robots on a line with positions, healths, and directions. When two collide, the one with lower health is destroyed and the other loses 1 health. Return surviving robots' healths in original order.

```python
def survivedRobotsHealths(positions: List[int], healths: List[int], directions: str) -> List[int]:
    n = len(positions)
    # Sort by position
    indices = sorted(range(n), key=lambda a: positions[a])

    st = []  # Stack of robot indices (sorted by position)

    for idx in indices:
        if directions[idx] == 'R':
            st.append(idx)
        else:
            # Moving left, collides with right-moving robots in stack
            while st and directions[st[-1]] == 'R':
                if healths[st[-1]] < healths[idx]:
                    st.pop()
                    healths[idx] -= 1
                elif healths[st[-1]] == healths[idx]:
                    st.pop()
                    healths[idx] = 0
                    break
                else:
                    healths[st[-1]] -= 1
                    healths[idx] = 0
                    break
            if healths[idx] > 0:
                st.append(idx)

    # Return healths of survivors in original order
    result = []
    for i in range(n):
        if healths[i] > 0:
            result.append(healths[i])
    return result
```

**Key insight**: Same as asteroid collision but with health tracking. Sort by position, then process collisions using a stack. Survivors are output in original index order.

**Time**: O(n log n) for sort, **Space**: O(n)

---

## Problem 6: Min Stack (LC 155) - Medium

Design a stack that supports push, pop, top, and retrieving the minimum element in O(1).

```python
class MinStack:
    def __init__(self):
        self.st = []
        self.minSt = []  # Tracks minimum at each level

    def push(self, val: int) -> None:
        self.st.append(val)
        if not self.minSt or val <= self.minSt[-1]:
            self.minSt.append(val)

    def pop(self) -> None:
        if self.st[-1] == self.minSt[-1]:
            self.minSt.pop()
        self.st.pop()

    def top(self) -> int:
        return self.st[-1]

    def getMin(self) -> int:
        return self.minSt[-1]
```

**Space-optimized version** (single stack, store difference from min):

```python
class MinStack:
    def __init__(self):
        self.st = []  # Stores difference: val - currentMin (Python ints never overflow)
        self.minVal = 0

    def push(self, val: int) -> None:
        if not self.st:
            self.st.append(0)
            self.minVal = val
        else:
            self.st.append(val - self.minVal)
            if val < self.minVal:
                self.minVal = val

    def pop(self) -> None:
        top = self.st.pop()
        if top < 0:
            # This element was the min; restore previous min
            self.minVal = self.minVal - top

    def top(self) -> int:
        top = self.st[-1]
        return self.minVal if top < 0 else self.minVal + top

    def getMin(self) -> int:
        return self.minVal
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
