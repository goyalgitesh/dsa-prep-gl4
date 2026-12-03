# 04 - Simulation Problems

## Problem 1: Simplify Path (LC 71) - Medium

Given an absolute Unix-style path, simplify it to canonical form.

```cpp
string simplifyPath(string path) {
    stack<string> st;
    stringstream ss(path);
    string token;
    
    while (getline(ss, token, '/')) {
        if (token == "" || token == ".") continue;
        if (token == "..") {
            if (!st.empty()) st.pop();
        } else {
            st.push(token);
        }
    }
    
    // Build result from bottom of stack
    string result;
    vector<string> parts;
    while (!st.empty()) { parts.push_back(st.top()); st.pop(); }
    reverse(parts.begin(), parts.end());
    for (const string& p : parts) result += "/" + p;
    return result.empty() ? "/" : result;
}
```

**Key insight**: Split by `/`. Skip empty and `.`. Pop on `..`. Everything else is a directory name to push. The stack naturally handles backtracking.

**Time**: O(n), **Space**: O(n)

---

## Problem 2: Exclusive Time of Functions (LC 636) - Medium

Given function call logs with start/end timestamps, compute exclusive execution time of each function.

```cpp
vector<int> exclusiveTime(int n, vector<string>& logs) {
    vector<int> result(n, 0);
    stack<pair<int, int>> st;  // {functionId, startTime}
    
    for (const string& log : logs) {
        // Parse: "id:start/end:timestamp"
        int first_colon = log.find(':');
        int last_colon = log.rfind(':');
        int id = stoi(log.substr(0, first_colon));
        string type = log.substr(first_colon + 1, last_colon - first_colon - 1);
        int time = stoi(log.substr(last_colon + 1));
        
        if (type == "start") {
            st.push({id, time});
        } else {
            // end
            auto [fid, start] = st.top(); st.pop();
            int elapsed = time - start + 1;
            result[fid] += elapsed;
            // Subtract this time from parent (it was running but not exclusively)
            if (!st.empty()) {
                result[st.top().first] -= elapsed;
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

```cpp
class CustomStack {
    vector<int> stack;
    vector<int> inc;  // Lazy increment: inc[i] = pending increment for elements 0..i
    int maxSize;
    
public:
    CustomStack(int maxSize) : maxSize(maxSize) {}
    
    void push(int x) {
        if (stack.size() == maxSize) return;
        stack.push_back(x);
        inc.push_back(0);
    }
    
    int pop() {
        if (stack.empty()) return -1;
        int idx = stack.size() - 1;
        int val = stack[idx] + inc[idx];
        // Propagate increment to element below
        if (idx > 0) inc[idx - 1] += inc[idx];
        stack.pop_back();
        inc.pop_back();
        return val;
    }
    
    void increment(int k, int val) {
        if (stack.empty()) return;
        int idx = min(k, (int)stack.size()) - 1;
        inc[idx] += val;
    }
};
```

**Key insight**: Lazy propagation. Instead of updating k elements in O(k), store the increment at position min(k,size)-1. When popping, propagate the increment down. All operations become O(1).

**Time**: O(1) all operations, **Space**: O(n)

---

## Problem 4: Asteroid Collision (LC 735) - Medium

Asteroids move in a row. Positive = right, negative = left. Same speed. Find surviving asteroids.

```cpp
vector<int> asteroidCollision(vector<int>& asteroids) {
    vector<int> st;  // Use vector as stack for easy result extraction
    
    for (int a : asteroids) {
        bool destroyed = false;
        // Collision only when: stack top is moving right (+) and current moves left (-)
        while (!st.empty() && st.back() > 0 && a < 0) {
            if (st.back() < -a) {
                st.pop_back();  // Top asteroid destroyed
                continue;       // Current might collide with next
            } else if (st.back() == -a) {
                st.pop_back();  // Both destroyed
                destroyed = true;
                break;
            } else {
                destroyed = true;  // Current destroyed
                break;
            }
        }
        if (!destroyed) st.push_back(a);
    }
    return st;
}
```

**Key insight**: Only right-moving (top of stack) collides with left-moving (current). Process collisions in a while loop since one asteroid can destroy multiple others. Four cases: no collision, top destroyed, both destroyed, current destroyed.

**Time**: O(n), **Space**: O(n)

---

## Problem 5: Robot Collisions (LC 2751) - Hard

Robots on a line with positions, healths, and directions. When two collide, the one with lower health is destroyed and the other loses 1 health. Return surviving robots' healths in original order.

```cpp
vector<int> survivedRobotsHealths(vector<int>& positions, vector<int>& healths, string directions) {
    int n = positions.size();
    vector<int> indices(n);
    iota(indices.begin(), indices.end(), 0);
    
    // Sort by position
    sort(indices.begin(), indices.end(), [&](int a, int b) {
        return positions[a] < positions[b];
    });
    
    vector<int> st;  // Stack of robot indices (sorted by position)
    
    for (int idx : indices) {
        if (directions[idx] == 'R') {
            st.push_back(idx);
        } else {
            // Moving left, collides with right-moving robots in stack
            while (!st.empty() && directions[st.back()] == 'R') {
                if (healths[st.back()] < healths[idx]) {
                    st.pop_back();
                    healths[idx]--;
                } else if (healths[st.back()] == healths[idx]) {
                    st.pop_back();
                    healths[idx] = 0;
                    break;
                } else {
                    healths[st.back()]--;
                    healths[idx] = 0;
                    break;
                }
            }
            if (healths[idx] > 0) st.push_back(idx);
        }
    }
    
    // Return healths of survivors in original order
    vector<int> result;
    for (int i = 0; i < n; i++) {
        if (healths[i] > 0) result.push_back(healths[i]);
    }
    return result;
}
```

**Key insight**: Same as asteroid collision but with health tracking. Sort by position, then process collisions using a stack. Survivors are output in original index order.

**Time**: O(n log n) for sort, **Space**: O(n)

---

## Problem 6: Min Stack (LC 155) - Medium

Design a stack that supports push, pop, top, and retrieving the minimum element in O(1).

```cpp
class MinStack {
    stack<int> st;
    stack<int> minSt;  // Tracks minimum at each level
    
public:
    void push(int val) {
        st.push(val);
        if (minSt.empty() || val <= minSt.top())
            minSt.push(val);
    }
    
    void pop() {
        if (st.top() == minSt.top())
            minSt.pop();
        st.pop();
    }
    
    int top() { return st.top(); }
    
    int getMin() { return minSt.top(); }
};
```

**Space-optimized version** (single stack, store difference from min):

```cpp
class MinStack {
    stack<long> st;  // Stores difference: val - currentMin
    long minVal;
    
public:
    void push(int val) {
        if (st.empty()) {
            st.push(0);
            minVal = val;
        } else {
            st.push((long)val - minVal);
            if (val < minVal) minVal = val;
        }
    }
    
    void pop() {
        long top = st.top(); st.pop();
        if (top < 0) {
            // This element was the min; restore previous min
            minVal = minVal - top;
        }
    }
    
    int top() {
        long top = st.top();
        return (top < 0) ? minVal : minVal + top;
    }
    
    int getMin() { return minVal; }
};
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
