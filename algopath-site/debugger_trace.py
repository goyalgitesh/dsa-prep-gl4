#!/usr/bin/env python3
"""Generate real Python execution traces for trusted, bundled teaching programs.
Never executes visitor input or repository solution files.
"""
import sys, json, io, contextlib, heapq
from pathlib import Path
from collections import deque

EXAMPLES = {}
def example(key, title, category, source, output):
    EXAMPLES[key] = dict(id=key, title=title, category=category, code=source.strip()+"\n", expected=output)

example("arrays","Array traversal and mutation","Arrays",'''
a = [2, 4, 6]
total = 0
for i in range(len(a)):
    total += a[i]
    a[i] *= 2
print(total, a)
''', "12 [4, 8, 12]\n")
example("prefix-sum","Prefix sum","Arrays",'''
a = [2, 4, -1, 3]
prefix = [0]
for x in a:
    prefix.append(prefix[-1] + x)
left, right = 1, 3
answer = prefix[right + 1] - prefix[left]
print(answer)
''',"6\n")
example("two-pointers","Sorted two sum","Arrays",'''
a = [1, 3, 4, 6, 9]
target = 10
l, r = 0, len(a) - 1
while l < r:
    total = a[l] + a[r]
    if total == target:
        break
    if total < target:
        l += 1
    else:
        r -= 1
print(l, r)
''',"0 4\n")
example("sliding-window","Fixed sliding window","Arrays",'''
a = [2, 1, 5, 1, 3]
k = 3
total, best = 0, 0
for r in range(len(a)):
    total += a[r]
    if r >= k:
        total -= a[r-k]
    if r >= k-1:
        best = max(best, total)
print(best)
''',"9\n")
example("variable-window","Longest unique substring","Strings",'''
s = "abcaeb"
seen = set()
left = best = 0
for right, ch in enumerate(s):
    while ch in seen:
        seen.remove(s[left])
        left += 1
    seen.add(ch)
    best = max(best, right-left+1)
print(best)
''',"4\n")
example("minimum-window-substring","Minimum window substring","Strings",'''
s = "ADOBECODEBANC"
need = {"A": 1, "B": 1, "C": 1}
counts = {}
missing = 3
left = 0
best = ""
for right, ch in enumerate(s):
    counts[ch] = counts.get(ch, 0) + 1
    if ch in need and counts[ch] <= need[ch]:
        missing -= 1
    while missing == 0:
        window = s[left:right+1]
        if not best or len(window) < len(best):
            best = window
        old = s[left]
        counts[old] -= 1
        if old in need and counts[old] < need[old]:
            missing += 1
        left += 1
print(best)
''',"BANC\n")
example("count-subarrays-target-sum","Count subarrays with target sum","Hash maps",'''
a = [1, -1, 2, 1]
target = 2
freq = {0: 1}
prefix = answer = 0
for x in a:
    prefix += x
    answer += freq.get(prefix-target, 0)
    freq[prefix] = freq.get(prefix, 0) + 1
print(answer)
''',"3\n")
example("hash-design","Hash map two sum","Hash maps",'''
def two_sum(a, target):
    seen = {}
    for i, x in enumerate(a):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return []
answer = two_sum([4, 2, 7, 11], 9)
print(answer)
''',"[1, 2]\n")
example("matrix","Matrix transpose","Matrix",'''
a = [[1, 2, 3], [4, 5, 6]]
out = [[0, 0] for _ in range(3)]
for r in range(2):
    for c in range(3):
        out[c][r] = a[r][c]
print(out)
''',"[[1, 4], [2, 5], [3, 6]]\n")
example("linked-lists","Reverse a singly linked list","Linked lists",'''
class Node:
    def __init__(self, value, next=None):
        self.value = value
        self.next = next

def reverse(head):
    prev = None
    cur = head
    while cur is not None:
        nxt = cur.next
        cur.next = prev
        prev = cur
        cur = nxt
    return prev

head = Node(1, Node(2, Node(3)))
head = reverse(head)
print(head.value, head.next.value)
''',"3 2\n")
example("floyd-cycle","Detect a linked-list cycle","Linked lists",'''
class Node:
    def __init__(self, value):
        self.value = value
        self.next = None

a, b, c = Node(1), Node(2), Node(3)
a.next = b
b.next = c
c.next = b
slow = fast = a
while fast is not None and fast.next is not None:
    slow = slow.next
    fast = fast.next.next
    if slow is fast:
        break
print(slow.value, slow is fast)
''',"3 True\n")
example("references","Aliasing and object mutation","Memory",'''
a = [1, 2]
b = a
b[0] = 99
c = a.copy()
c.append(3)
print(a, b, c)
''',"[99, 2] [99, 2] [99, 2, 3]\n")
example("stack","Valid parentheses · stack","Stacks",'''
s = "([])"
stack = []
pairs = {")": "(", "]": "["}
valid = True
for ch in s:
    if ch in "([":
        stack.append(ch)
    elif not stack or stack.pop() != pairs[ch]:
        valid = False
        break
print(valid and not stack)
''',"True\n")
example("monotonic-stack","Next greater element","Stacks",'''
a = [2, 1, 4, 3]
stack = []
answer = [-1] * len(a)
for i, x in enumerate(a):
    while stack and a[stack[-1]] < x:
        j = stack.pop()
        answer[j] = x
    stack.append(i)
print(answer)
''',"[4, 4, -1, -1]\n")
example("binary-search","Binary search · lower bound","Arrays",'''
a = [1, 3, 5, 7, 7, 9]
target = 7
lo, hi = 0, len(a)
while lo < hi:
    mid = (lo + hi) // 2
    if a[mid] < target:
        lo = mid + 1
    else:
        hi = mid
print(lo)
''',"3\n")
example("intervals","Merge intervals","Arrays",'''
intervals = [[1, 3], [2, 6], [8, 10]]
out = []
for start, end in sorted(intervals):
    if out and start <= out[-1][1]:
        out[-1][1] = max(out[-1][1], end)
    else:
        out.append([start, end])
print(out)
''',"[[1, 6], [8, 10]]\n")
example("heaps","Top K with a min heap","Heaps",'''
import heapq
a = [4, 9, 7, 2, 10]
heap = []
k = 3
for x in a:
    if len(heap) < k:
        heapq.heappush(heap, x)
    elif x > heap[0]:
        heapq.heapreplace(heap, x)
print(sorted(heap))
''',"[7, 9, 10]\n")
example("heap-sift","Binary heap · explicit sift up","Heaps",'''
heap = [4, 7, 9]
heap.append(2)
i = len(heap) - 1
while i > 0:
    parent = (i - 1) // 2
    if heap[parent] <= heap[i]:
        break
    heap[parent], heap[i] = heap[i], heap[parent]
    i = parent
print(heap)
''',"[2, 4, 9, 7]\n")
example("backtracking","Subsets · recursive call stack","Recursion",'''
def dfs(i, path):
    if i == len(a):
        out.append(path.copy())
        return
    path.append(a[i])
    dfs(i+1, path)
    path.pop()
    dfs(i+1, path)

a = [1, 2]
out = []
dfs(0, [])
print(out)
''',"[[1, 2], [1], [2], []]\n")
example("trees","Binary tree inorder traversal","Trees",'''
class Node:
    def __init__(self, value, left=None, right=None):
        self.value = value
        self.left = left
        self.right = right

def inorder(node):
    if node is None:
        return
    inorder(node.left)
    out.append(node.value)
    inorder(node.right)

root = Node(2, Node(1), Node(3))
out = []
inorder(root)
print(out)
''',"[1, 2, 3]\n")
example("tries","Trie insertion and lookup","Trees",'''
root = {}
for word in ["cat", "car"]:
    node = root
    for ch in word:
        node = node.setdefault(ch, {})
    node["$"] = True
node = root
for ch in "car":
    node = node[ch]
print(node["$"])
''',"True\n")
example("segment-tree","Segment tree · range query","Trees",'''
a = [2, 4, 1, 3]
n = len(a)
tree = [0] * (2*n)
tree[n:] = a
for i in range(n-1, 0, -1):
    tree[i] = tree[2*i] + tree[2*i+1]
l, r = 1+n, 3+n
answer = 0
while l < r:
    if l % 2:
        answer += tree[l]
        l += 1
    if r % 2:
        r -= 1
        answer += tree[r]
    l //= 2
    r //= 2
print(answer)
''',"5\n")
example("bfs","Graph BFS · queue and distances","Graphs",'''
from collections import deque
graph = {0:[1,2], 1:[0,3], 2:[0,3], 3:[1,2]}
queue = deque([0])
dist = {0: 0}
while queue:
    u = queue.popleft()
    for v in graph[u]:
        if v not in dist:
            dist[v] = dist[u] + 1
            queue.append(v)
print(dist)
''',"{0: 0, 1: 1, 2: 1, 3: 2}\n")
example("dfs","Graph DFS · recursion and visited set","Graphs",'''
def dfs(u):
    visited.add(u)
    order.append(u)
    for v in graph[u]:
        if v not in visited:
            dfs(v)

graph = {0:[1,2], 1:[0,3], 2:[0,3], 3:[1,2]}
visited = set()
order = []
dfs(0)
print(order)
''',"[0, 1, 3, 2]\n")
example("shortest-path","Dijkstra · priority queue","Graphs",'''
import heapq
graph = {0:[(1,4),(2,1)], 1:[(3,1)],
         2:[(1,2),(3,5)], 3:[]}
dist = [0, 999, 999, 999]
heap = [(0, 0)]
while heap:
    d, u = heapq.heappop(heap)
    if d != dist[u]:
        continue
    for v, w in graph[u]:
        if d + w < dist[v]:
            dist[v] = d + w
            heapq.heappush(heap, (dist[v], v))
print(dist)
''',"[0, 3, 1, 4]\n")
example("union-find","Disjoint set union · path compression","Graphs",'''
parent = [0, 1, 2, 3]
def find(x):
    if parent[x] != x:
        parent[x] = find(parent[x])
    return parent[x]

for a, b in [(0,1),(2,3),(1,2)]:
    ra, rb = find(a), find(b)
    if ra != rb:
        parent[rb] = ra
print(find(3))
''',"0\n")
example("linear-dp","House robber · linear DP","Dynamic programming",'''
a = [2, 7, 9, 3, 1]
dp = [0] * (len(a)+1)
for i, x in enumerate(a, 1):
    take = x + (dp[i-2] if i >= 2 else 0)
    skip = dp[i-1]
    dp[i] = max(take, skip)
print(dp[-1])
''',"12\n")
example("grid-dp","Unique paths · matrix DP","Dynamic programming",'''
dp = [[0]*3 for _ in range(3)]
for r in range(3):
    for c in range(3):
        if r == c == 0:
            dp[r][c] = 1
        else:
            top = dp[r-1][c] if r else 0
            left = dp[r][c-1] if c else 0
            dp[r][c] = top + left
print(dp[-1][-1])
''',"6\n")
example("knapsack","0/1 knapsack · reverse capacity scan","Dynamic programming",'''
items = [(2,3), (3,4), (4,5)]
capacity = 5
dp = [0] * (capacity+1)
for weight, value in items:
    for c in range(capacity, weight-1, -1):
        dp[c] = max(dp[c], dp[c-weight]+value)
print(dp[-1])
''',"7\n")
example("bit-manipulation","XOR cancellation","Math and bits",'''
a = [6, 3, 6, 5, 3]
answer = 0
for x in a:
    answer ^= x
print(answer)
''',"5\n")
example("math-bits","Euclidean GCD","Math and bits",'''
a, b = 48, 18
while b:
    a, b = b, a % b
print(a)
''',"6\n")
example("z-algorithm","Z algorithm · string prefix matches","Strings",'''
s = "aabxaab"
z = [0] * len(s)
l = r = 0
for i in range(1, len(s)):
    if i <= r:
        z[i] = min(r-i+1, z[i-l])
    while i+z[i] < len(s) and s[z[i]] == s[i+z[i]]:
        z[i] += 1
    if i+z[i]-1 > r:
        l, r = i, i+z[i]-1
print(z)
''',"[0, 1, 0, 0, 3, 1, 0]\n")
example("greedy","Earliest-finish interval scheduling","Intervals",'''
intervals = [(1,3), (2,5), (4,6), (6,8)]
chosen = []
end = -1
for start, finish in sorted(intervals, key=lambda x:x[1]):
    if start >= end:
        chosen.append((start, finish))
        end = finish
print(chosen)
''',"[(1, 3), (4, 6), (6, 8)]\n")

example("palindrome-center","P028 · Longest palindrome","Pattern Atlas",'''
def longest_palindrome(s):
    best_start = 0  # Start index of the best palindrome so far.
    best_len = 0  # Zero also handles the empty string.
    for center in range(len(s)):  # Visit each character.
        for l, r in ((center, center), (center, center + 1)):  # Odd and even centers.
            while l >= 0 and r < len(s) and s[l] == s[r]:  # Bounds before indexing; match both ends.
                length = r - l + 1  # Inclusive range length.
                if length > best_len:  # Replace only with a longer match.
                    best_start = l  # Save the left endpoint.
                    best_len = length  # Save the length.
                l -= 1  # Expand one character to the left.
                r += 1  # Expand one character to the right.
    return s[best_start:best_start + best_len]  # Slice only once.

print(longest_palindrome("abba"))
''',"abba\n")

example("atlas-prefix-sum","P001 · Static range sums","Pattern Atlas",'''
def build_prefix(a):
    prefix = [0]  # Sum of zero elements.
    for x in a:
        prefix.append(prefix[-1] + x)  # Add the next value.
    return prefix

def range_sum(prefix, l, r):
    return prefix[r + 1] - prefix[l]  # Remove the prefix before l.

a = [2, 4, -1]
prefix = build_prefix(a)
print(range_sum(prefix, 1, 2))
''',"3\n")

example("atlas-prefix-frequency","P002 · Count target subarrays","Pattern Atlas",'''
def count_subarrays(a, target):
    freq = {0: 1}  # Empty prefix enables ranges starting at index 0.
    prefix = 0  # Running sum.
    answer = 0  # Count of nonempty matching ranges.
    for x in a:
        prefix += x  # Include the current element.
        need = prefix - target  # Required earlier prefix.
        answer += freq.get(need, 0)  # Count every compatible start.
        freq[prefix] = freq.get(prefix, 0) + 1  # Insert only after querying.
    return answer

print(count_subarrays([1, -1, 2], 2))
''',"2\n")

example("atlas-003","P003 · Fixed window","Pattern Atlas",'''
def solve(a,k):
    total=0
    for i in range(k):
        total+=a[i]  # First complete window.
    best=total
    for r in range(k,len(a)):
        total+=a[r]  # Incoming value.
        total-=a[r-k]  # Outgoing value.
        best=max(best,total)
    return best
print(solve([2,1,5,1,3],3))
''',"9\n")

example("atlas-004","P004 · Variable window","Pattern Atlas",'''
def solve(s):
    seen=set()
    left=best=0
    for right,ch in enumerate(s):
        while ch in seen:
            seen.remove(s[left])  # Restore uniqueness.
            left+=1
        seen.add(ch)
        best=max(best,right-left+1)
    return best
print(solve("abcaeb"))
''',"4\n")

example("atlas-011","P011 · Kadane","Pattern Atlas",'''
def solve(a):
    ending=best=a[0]  # Nonempty; handles all-negative arrays.
    for i in range(1,len(a)):
        ending=max(a[i],ending+a[i])  # Restart or extend.
        best=max(best,ending)
    return best
print(solve([-2,3,-1,4]))
''',"6\n")

example("atlas-014","P014 · Complement lookup","Pattern Atlas",'''
def solve(a,target):
    seen={}
    for i,x in enumerate(a):
        need=target-x
        if need in seen:  # Query before insert.
            return seen[need],i
        seen[x]=i
    return -1,-1
print(*solve([4,2,7,11],9))
''',"1 2\n")

example("atlas-032","P032 · Monotonic stack","Pattern Atlas",'''
def solve(a):
    stack=[]
    ans=[-1]*len(a)
    for i,x in enumerate(a):
        while stack and a[stack[-1]]<x:
            j=stack.pop()  # Resolve a waiting index.
            ans[j]=x
        stack.append(i)
    return ans
print(*solve([2,1,4,3]))
''',"4 4 -1 -1\n")

example("atlas-035","P035 · Lower bound","Pattern Atlas",'''
def solve(a,target):
    lo,hi=0,len(a)
    while lo<hi:
        mid=lo+(hi-lo)//2
        if a[mid]<target:
            lo=mid+1  # Mid cannot be the answer.
        else:
            hi=mid  # Keep mid as a candidate.
    return lo
print(solve([1,3,3,5],3))
''',"1\n")

example("atlas-063","P063 · Multi-source BFS","Pattern Atlas",'''
from collections import deque
def solve(g,sources):
    dist=[-1]*len(g)
    queue=deque()
    for s in sources:
        if dist[s]==-1:
            dist[s]=0
            queue.append(s)
    while queue:
        u=queue.popleft()
        for v in g[u]:
            if dist[v]==-1:
                dist[v]=dist[u]+1
                queue.append(v)  # Mark before enqueue.
    return dist
print(*solve([[1],[0,2],[1,3],[2,4],[3]],[0,4]))
''',"0 1 2 1 0\n")

example("atlas-070","P070 · Union-find","Pattern Atlas",'''
def solve():
    parent=list(range(4))
    size=[1]*4
    def find(x):
        while x!=parent[x]:
            parent[x]=parent[parent[x]]  # Path halving.
            x=parent[x]
        return x
    for u,v in [(0,1),(2,3),(1,2)]:
        a,b=find(u),find(v)
        if a==b:
            continue
        if size[a]<size[b]:
            a,b=b,a
        parent[b]=a
        size[a]+=size[b]
    return int(find(0)==find(3))
print(solve())
''',"1\n")

example("atlas-histogram","P033 · Largest histogram rectangle","Pattern Atlas",'''
def largest_rectangle(heights):
    stack = []  # Indices with unresolved right boundaries.
    best = 0
    for i in range(len(heights) + 1):
        current = heights[i] if i < len(heights) else 0  # Virtual sentinel.
        while stack and heights[stack[-1]] > current:
            j = stack.pop()  # Current index fixes the right boundary.
            left = stack[-1] if stack else -1
            width = i - left - 1  # Exclude both boundaries.
            area = heights[j] * width
            best = max(best, area)
        if i < len(heights):
            stack.append(i)  # Right boundary still unknown.
    return best

print(largest_rectangle([2, 1, 2]))
''',"3\n")

def generate(example):
    source = example["code"]
    filename = "<algopath:" + example["id"] + ">"
    keep = {}
    ids = {}
    frames = []
    stdout = io.StringIO()
    def snapshot(frame, event, arg):
        if len(frames) >= 800:
            raise RuntimeError("Trace limit exceeded")
        heap = {}
        def value(obj):
            if obj is None or type(obj) in (bool, int, float, str):
                return {"value": obj}
            if isinstance(obj, type) or callable(obj) or type(obj).__name__ == "module":
                return {"value": "<" + getattr(obj, "__name__", type(obj).__name__) + ">"}
            ident = id(obj)
            if ident not in ids:
                ids[ident] = "o" + str(len(ids)+1)
                keep[ident] = obj
            ref = ids[ident]
            if ref in heap:
                return {"ref": ref}
            item = {"id": ref, "type": type(obj).__name__, "items": []}
            heap[ref] = item
            if isinstance(obj, (list, tuple, deque)):
                item["items"] = [[str(i), value(x)] for i,x in enumerate(obj)]
            elif isinstance(obj, dict):
                item["items"] = [[str(k), value(v)] for k,v in obj.items()]
            elif isinstance(obj, set):
                item["items"] = [[str(i), value(x)] for i,x in enumerate(sorted(obj, key=str))]
            elif hasattr(obj, "__dict__"):
                item["items"] = [[str(k), value(v)] for k,v in vars(obj).items()]
            else:
                item["items"] = [["value", {"value": str(obj)}]]
            return {"ref": ref}
        stack = []
        f = frame
        while f:
            if f.f_code.co_filename == filename:
                vals = [[k,value(v)] for k,v in f.f_locals.items() if not k.startswith("__")]
                stack.append({"name": f.f_code.co_name, "line": f.f_lineno, "vars": vals})
            f=f.f_back
        stack.reverse()
        snap = {"line":frame.f_lineno,"event":event,"stack":stack,"heap":list(heap.values()),"stdout":stdout.getvalue()}
        if event == "return":
            snap["return"] = value(arg)
            snap["heap"] = list(heap.values())
        frames.append(snap)
    def tracer(frame,event,arg):
        if frame.f_code.co_filename != filename:
            return None
        if event in ("line","return"):
            snapshot(frame,event,arg)
        return tracer
    with contextlib.redirect_stdout(stdout):
        sys.settrace(tracer)
        try:
            exec(compile(source, filename, "exec"), {"__name__":"__main__"})
        finally:
            sys.settrace(None)
    if stdout.getvalue() != example["expected"]:
        raise AssertionError((example["id"],stdout.getvalue(),example["expected"]))
    return {**{k:v for k,v in example.items() if k!="expected"},"frames":frames,"output":stdout.getvalue()}

def main():
    target=Path(sys.argv[1])
    target.mkdir(parents=True,exist_ok=True)
    results=[generate(e) for e in EXAMPLES.values()]
    (target/"debugger-traces.json").write_text(json.dumps({"examples":results},ensure_ascii=False,separators=(",",":")),encoding="utf-8")
    print("Real Python debugger traces: %d examples, %d execution events; all expected outputs verified."%(len(results),sum(len(e["frames"]) for e in results)))

if __name__=="__main__":
    main()
