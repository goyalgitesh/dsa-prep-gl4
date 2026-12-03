# Day 13 (Mon Aug 24) — BFS over redefined states — 5 problems

**Skill of the day: choose the right state.**

Every problem today asks for a shortest something. Four of them are solved by plain
level-order BFS. The queue, the visited set and the level counter never change. The only real
decision is what one node is. Pick the wrong node and BFS is either far too slow or answers
the wrong question.

| LC | The state that works | Why the obvious state fails |
|---|---|---|
| 127 | a word, with neighbours found through wildcard buckets | comparing every pair of words costs O(n squared times length) |
| 815 | the bus route you are riding | riding a bus is free, so counting stops measures the wrong thing |
| 1345 | an index, with each value group used exactly once | one value repeated 100000 times creates a huge clique |
| 847 | the pair (node, visitedMask) | a node alone cannot record what you have already covered |
| 399 | a variable, with a ratio carried along the path | there is no distance here, only a product |

If BFS looks exponential, do not reach for Dijkstra. Change what a node is.

Concepts folder: `concepts/graphs/`, `concepts/graph-master-framework/`.

---

## Q1. Relabelling a product code one letter at a time · LC 127 — Word Ladder

**The problem (as an interviewer would say it)**
A warehouse gives every product a short letter code. All codes have the same length. A
worker can change one letter at a time. After every single change the code must still be a
code in the catalogue. You are given a start code, a target code, and the catalogue. Find the
number of codes in the shortest chain from start to target, counting both ends. Return 0 if
no chain exists.

**Input / Output**
- Input: `beginWord` (string), `endWord` (string), `wordList` (array of strings)
- Output: number of words in the shortest chain, counting both ends, or 0
- Constraints: word length 1..10, up to 5000 words, lowercase letters only, all words the
  same length

**Example**
```
Input:  beginWord = "hit", endWord = "cog",
        wordList = ["hot","dot","dog","lot","log","cog"]
Output: 5
Why:    hit -> hot -> dot -> dog -> cog is five words long.
```

**How to recognise it (under 2 minutes)**
- "one letter at a time" -> every move costs the same, so BFS is enough.
- "shortest chain" -> unweighted shortest path on a graph you never build fully.
- The answer counts words, not moves, so the level counter starts at 1.
- Up to 5000 words -> comparing all pairs is 25 million comparisons times the length. Too slow.
- `endWord` must be in the catalogue, or no chain can exist at all.

**The idea in plain words**
Two codes are neighbours when they differ in exactly one position. Instead of comparing
pairs, describe each code by what it looks like with one letter hidden. Hide position 1 of
`hot` and you get `h*t`. Any two codes that produce the same hidden pattern are neighbours.
Group every catalogue code under each of its patterns. Then BFS: to expand a code, generate
its patterns and pull the whole group out of each one.

*Key insight:* a group is useful exactly once. When a pattern is used at level `d`, every
member is queued at level `d + 1`. Reading it again later can only produce a longer chain, so
clear the group after use. That keeps the total work linear in the group contents.

**Approach step by step**
1. Put the catalogue into a hash set. If `endWord` is missing, return 0.
2. For every catalogue word and every position, add the word to `wordsByPattern[pattern]`.
3. Start BFS from `beginWord` with `wordsInPath = 1` and mark it visited.
4. Pop a word. If it equals `endWord`, return `wordsInPath`.
5. For each of its patterns, push every unvisited group member, then clear the group.
6. After a whole level, add 1 to `wordsInPath`. Return 0 if the queue drains.

**Complexity**
- Time: O(n × L²) because each of the n words builds L patterns, each L characters long.
- Space: O(n × L²) because every pattern key is stored with its members.

**Edge cases to say out loud**
- `endWord` not in the catalogue -> return 0. This is the most common wrong submission.
- `beginWord` need not be in the catalogue. Mark it visited, do not require it.
- Empty catalogue -> return 0.
- Duplicate catalogue words -> the hash set removes them.
- Length-1 words -> every pattern is `"*"`, so there is one group. Still correct.
- Target unreachable although present -> return 0 once the queue drains.

**Java solution**
```java
class Solution {
    // "hot" with position 1 hidden becomes "h*t".
    private static String makePattern(String word, int position) {
        char[] pattern = word.toCharArray();
        pattern[position] = '*';
        return new String(pattern);
    }

    public int ladderLength(String beginWord, String endWord, List<String> wordList) {
        Set<String> catalogue = new HashSet<>(wordList);
        if (!catalogue.contains(endWord)) return 0;   // no chain can exist

        final int wordLength = beginWord.length();

        // pattern -> every catalogue word that matches it
        Map<String, List<String>> wordsByPattern = new HashMap<>();
        for (String word : catalogue)
            for (int position = 0; position < wordLength; ++position)
                wordsByPattern.computeIfAbsent(makePattern(word, position), k -> new ArrayList<>()).add(word);

        Set<String> visited = new HashSet<>();
        visited.add(beginWord);
        Queue<String> frontier = new ArrayDeque<>();
        frontier.offer(beginWord);

        int wordsInPath = 1;                          // the answer counts words
        while (!frontier.isEmpty()) {
            for (int remaining = frontier.size(); remaining > 0; --remaining) {
                final String current = frontier.poll();
                if (current.equals(endWord)) return wordsInPath;

                for (int position = 0; position < wordLength; ++position) {
                    List<String> group = wordsByPattern.get(makePattern(current, position));
                    if (group == null) continue;

                    for (String neighbour : group)
                        if (visited.add(neighbour))   // true on first sight
                            frontier.offer(neighbour);

                    group.clear();                    // a group is useful once
                }
            }
            ++wordsInPath;                            // one more word in the chain
        }
        return 0;                                     // target unreachable
    }
}
```

**State-wise dry run**
Input: `beginWord = "hit"`, `endWord = "cog"`, catalogue `["hot","dot","dog","lot","log","cog"]`

Groups built once, up front (order inside a group does not matter):
`*ot = {hot,dot,lot}`, `h*t = {hot}`, `ho* = {hot}`, `d*t = {dot}`, `do* = {dot,dog}`,
`*og = {dog,log,cog}`, `d*g = {dog}`, `l*t = {lot}`, `lo* = {lot,log}`, `l*g = {log}`,
`c*g = {cog}`, `co* = {cog}`.

| Step | wordsInPath | Word popped (the state) | Patterns looked up | New words pushed | Queue after | What happened |
|---|---|---|---|---|---|---|
| 1 | 1 | hit | `*it` none, `h*t` = {hot}, `hi*` none | hot | [hot] | one neighbour found, group `h*t` cleared |
| 2 | 2 | hot | `*ot` = {hot,dot,lot}, `h*t` empty, `ho*` = {hot} | dot, lot | [dot, lot] | hot was already visited, two new words queued |
| 3 | 3 | dot | `*ot` empty, `d*t` = {dot}, `do*` = {dot,dog} | dog | [lot, dog] | cleared groups keep this cheap |
| 4 | 3 | lot | `*ot` empty, `l*t` = {lot}, `lo*` = {lot,log} | log | [dog, log] | second word of the same level |
| 5 | 4 | dog | `*og` = {dog,log,cog}, `d*g` = {dog}, `do*` empty | cog | [log, cog] | target queued, group `*og` cleared |
| 6 | 4 | log | `*og` empty, `l*g` = {log}, `lo*` empty | none | [cog] | the cleared group saved a repeat scan |
| 7 | 5 | cog | not needed | none | [] | popped word equals the target |

Answer: **5**. Step 7 pops `cog` while the level counter reads 5, and that counter is the
number of words in the chain `hit, hot, dot, dog, cog`.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 433 — Minimum Genetic Mutation**: same BFS with the four letters A, C, G, T and a
  fixed length of 8. Groups are optional because each word has only 32 neighbours.
- **LC 126 — Word Ladder II**: same BFS, but store `parents[word]` per level. Then walk the
  parent links backwards from `endWord` to list every shortest chain.

---

### 45-min SIM — do this one as a full timed interview

Timer at 45:00. Clarify the question, give two examples, then state the approach and the
complexity before typing. Code it, dry run the given example row by row, then sweep the edge
cases. Talk the whole way. This problem is today's showcase: the interviewer is watching for
whether you notice that a stop is the wrong node.

## Q2. Fewest buses to reach the depot · LC 815 — Bus Routes

**The problem (as an interviewer would say it)**
A city has a set of bus routes. Each route is a fixed loop of stops, repeated forever. Riding
one bus between any two of its own stops costs nothing extra. Boarding a bus costs one ticket.
You are standing at a start stop and want to reach a target stop. Find the fewest buses you
have to board. Return -1 if the target cannot be reached.

**Input / Output**
- Input: `routes` (array of stop arrays), `source` (int), `target` (int)
- Output: fewest buses boarded, or -1
- Constraints: up to 500 routes, up to 100000 stops in total, stop ids up to 1000000

**Example**
```
Input:  routes = [[1,2,7],[3,6,7]], source = 1, target = 6
Output: 2
Why:    board route 0 at stop 1, ride to stop 7, board route 1, ride to stop 6.
```

**How to recognise it (under 2 minutes)**
- "fewest buses" -> the cost is one per bus boarded, not one per stop passed.
- Movement inside a route is free -> a route is a single unit of cost.
- So the node is a route, and every edge between routes costs 1. BFS fits.
- If you make a stop the node, every pair of stops on a route needs an edge. That is a clique
  per route and it explodes.
- `source == target` means you board nothing, so the answer is 0.

**The idea in plain words**
Think of each bus route as one place, not a list of places. Two routes are connected when they
share at least one stop, because you can step off one and onto the other there. Boarding the
first bus already costs one ticket. So start BFS from every route that serves the source, with
the counter at 1. Each BFS level is one more transfer.

*Key insight:* the state is which bus you are on.

**Approach step by step**
1. If `source == target`, return 0.
2. Build `routesByStop`, mapping each stop to the routes serving it.
3. If either the source or the target is served by no route, return -1.
4. Seed the queue with every route serving the source and set `busesTaken = 1`.
5. Pop a route and walk its stops. If a stop is the target, return `busesTaken`.
6. For each stop seen for the first time, queue every route serving it that is still unused.
7. After a whole level, add 1 to `busesTaken`. Return -1 if the queue drains.

**Complexity**
- Time: O(total stops) because each route's stop list and each stop's route list is read once.
- Space: O(total stops) for the stop-to-routes map plus the two visited markers.

**Edge cases to say out loud**
- `source == target` -> 0, checked before anything else.
- Source served by no route -> -1.
- Target present but unreachable -> -1 after the queue drains.
- One route holding both source and target -> 1.
- Repeated stops inside a route, or two routes with identical stop lists -> visited markers
  absorb both.
- 500 routes with 100000 stops between them -> only the route-as-node version survives.

**Java solution**
```java
class Solution {
    public int numBusesToDestination(int[][] routes, int source, int target) {
        if (source == target) return 0;                  // board nothing

        final int routeCount = routes.length;

        Map<Integer, List<Integer>> routesByStop = new HashMap<>();
        for (int routeId = 0; routeId < routeCount; ++routeId)
            for (int stop : routes[routeId])
                routesByStop.computeIfAbsent(stop, k -> new ArrayList<>()).add(routeId);

        if (!routesByStop.containsKey(source) || !routesByStop.containsKey(target)) return -1;

        boolean[] routeUsed = new boolean[routeCount];   // never ride the same bus twice
        Set<Integer> visitedStops = new HashSet<>();     // never expand a transfer point twice
        Queue<Integer> routeQueue = new ArrayDeque<>();  // the queue holds ROUTE ids

        for (int routeId : routesByStop.get(source)) {
            routeUsed[routeId] = true;
            routeQueue.offer(routeId);
        }
        visitedStops.add(source);

        int busesTaken = 1;                       // the first bus is already boarded
        while (!routeQueue.isEmpty()) {
            for (int remaining = routeQueue.size(); remaining > 0; --remaining) {
                final int routeId = routeQueue.poll();

                for (int stop : routes[routeId]) {
                    if (stop == target) return busesTaken;      // arrived on this bus
                    if (!visitedStops.add(stop)) continue;

                    for (int nextRoute : routesByStop.get(stop))
                        if (!routeUsed[nextRoute]) {
                            routeUsed[nextRoute] = true;
                            routeQueue.offer(nextRoute);
                        }
                }
            }
            ++busesTaken;                         // pay for one more transfer
        }
        return -1;
    }
}
```

**State-wise dry run**
Input: `routes = [[1,2,7],[3,6,7]]`, `source = 1`, `target = 6`

`routesByStop = {1: [0], 2: [0], 7: [0,1], 3: [1], 6: [1]}`.
Seed: routes serving stop 1 is just route 0. `routeUsed = [1,0]`, `visitedStops = {1}`,
`busesTaken = 1`.

| Step | busesTaken | Route popped (the state) | Stops on that route | Stops seen first time | Routes queued | What happened |
|---|---|---|---|---|---|---|
| 1 | 1 | route 0 | 1, 2, 7 | 2, 7 | route 1, offered by stop 7 | stop 1 was already visited, no stop equals 6 |
| 2 | 2 | route 1 | 3, 6, 7 | 3 | none | stop 6 is the target, so return the counter |

Answer: **2**. The counter read 2 while riding route 1, so two buses were boarded. Route 0 ran from
stop 1 to stop 7. Route 1 ran from stop 7 to stop 6.

Say this contrast aloud: a BFS over stops counts stop hops, which is a different quantity.
It also needs one edge for every pair of stops on a route, so the graph grows far larger than
the input.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1697 — Checking Existence of Edge Length Limited Paths**: also a graph where you group
  things first and query second, using union-find over sorted edges instead of BFS.
- **LC 2612 — Minimum Reverse Operations**: BFS over positions where the reachable set inside
  one window is free to move through, so you must not expand it one element at a time.
- The general shape: free movement inside a group, one unit of cost to switch group. When the
  two costs are 0 and 1 rather than group-based, use 0-1 BFS with a deque.

---

## Q3. Hopping between bins with matching labels · LC 1345 — Jump Game IV

**The problem (as an interviewer would say it)**
A conveyor has bins in a row, each printed with a number. From a bin you may step to the next
bin, or the previous bin. You may also jump straight to any other bin printed with the same
number as the one you are standing on. Find the fewest moves from the first bin to the last.

**Input / Output**
- Input: `arr` (array of ints)
- Output: fewest moves from index 0 to index n - 1
- Constraints: 1 <= n <= 50000, values from -100000000 to 100000000

**Example**
```
Input:  arr = [100,-23,-23,404,100,23,23,23,3,404]
Output: 3
Why:    index 0 -> 4 (same value 100), 4 -> 3 (step back), 3 -> 9 (same value 404).
```

**How to recognise it (under 2 minutes)**
- Every move costs 1 -> BFS, not Dijkstra.
- "fewest moves" over indices -> the state is an index.
- Same-value jumps connect every pair inside a value group. A group of size 50000 has more
  than a billion pairs.
- So the group must be expanded once in total, not once per pop.
- Backward steps matter, because a hub of equal values may sit behind you.

**The idea in plain words**
Run level-order BFS from index 0. From an index you have at most two neighbour steps, plus
one jump into its value group. Expand the whole group in one go, then delete the group from
the map. Every member is now at the same distance, which is the best distance any of them can
get. A later visit to the same value could only offer an equal or longer distance.

*Key insight:* deleting the group after one use is what makes this linear. Each group is
scanned once across the entire run, so all same-value work adds up to the total number of
indices.

**Approach step by step**
1. If `n <= 1`, return 0.
2. Build `indicesByValue`, mapping a value to every index holding it.
3. Start BFS from index 0 with `jumps = 0` and mark index 0 visited.
4. Pop an index. If it is `n - 1`, return `jumps`.
5. Push every unvisited index in its value group, then erase that group from the map.
6. Push `index + 1` and `index - 1` if they are in range and unvisited.
7. After a whole level, add 1 to `jumps`.

**Complexity**
- Time: O(n) because all group work sums to n and each index adds at most two step edges.
- Space: O(n) for the map, the visited flags and the queue.

**Edge cases to say out loud**
- `n == 1` -> 0, you already stand on the last bin.
- All values equal -> 1 jump, and the group erase is what stops the quadratic blow-up.
- All values distinct -> you must walk, so the answer is `n - 1`.
- `arr = [7,7]` -> 1.
- `arr = [7,6,9,6,9,6,9,7]` -> 1, by jumping straight from index 0 to index 7.
- Backward steps are required by some optimal paths, so never drop `index - 1`.

**Java solution**
```java
class Solution {
    public int minJumps(int[] arr) {
        final int n = arr.length;
        if (n <= 1) return 0;

        Map<Integer, List<Integer>> indicesByValue = new HashMap<>();
        for (int index = 0; index < n; ++index)
            indicesByValue.computeIfAbsent(arr[index], k -> new ArrayList<>()).add(index);

        boolean[] visited = new boolean[n];
        Queue<Integer> frontier = new ArrayDeque<>();
        visited[0] = true;
        frontier.offer(0);

        // One place that decides whether an index is worth queueing.
        IntConsumer pushIfUnvisited = index -> {
            if (index < 0 || index >= n) return;
            if (visited[index]) return;
            visited[index] = true;
            frontier.offer(index);
        };

        int jumps = 0;
        while (!frontier.isEmpty()) {
            for (int remaining = frontier.size(); remaining > 0; --remaining) {
                final int index = frontier.poll();
                if (index == n - 1) return jumps;

                // Same-value jumps: expand this group once, ever.
                List<Integer> group = indicesByValue.remove(arr[index]);   // remove keeps total work O(n)
                if (group != null) {
                    for (int sameValueIndex : group)
                        pushIfUnvisited.accept(sameValueIndex);
                }

                pushIfUnvisited.accept(index + 1);
                pushIfUnvisited.accept(index - 1);
            }
            ++jumps;
        }
        return -1;      // unreachable in practice: stepping forward always arrives
    }
}
```

**State-wise dry run**
Input: `arr = [100,-23,-23,404,100,23,23,23,3,404]`, `n = 10`

`indicesByValue = {100: [0,4], -23: [1,2], 404: [3,9], 23: [5,6,7], 3: [8]}`.

| Step | jumps | Index popped (the state) | Value | Group action | Pushed | Queue after | What happened |
|---|---|---|---|---|---|---|---|
| 1 | 0 | 0 | 100 | expand [0,4], then erase | 4, 1 | [4, 1] | jumped to the other 100 and stepped forward |
| 2 | 1 | 4 | 100 | group already erased | 5, 3 | [1, 5, 3] | the erase paid off, only two step edges left |
| 3 | 1 | 1 | -23 | expand [1,2], then erase | 2 | [5, 3, 2] | neighbours 0 and 2 already visited |
| 4 | 2 | 5 | 23 | expand [5,6,7], then erase | 6, 7 | [3, 2, 6, 7] | three-member group consumed in one go |
| 5 | 2 | 3 | 404 | expand [3,9], then erase | 9 | [2, 6, 7, 9] | last index is now queued |
| 6 | 2 | 2 | -23 | group already erased | none | [6, 7, 9] | both neighbours visited |
| 7 | 3 | 6 | 23 | group already erased | none | [7, 9] | nothing new |
| 8 | 3 | 7 | 23 | group already erased | 8 | [9, 8] | stepped forward to index 8 |
| 9 | 3 | 9 | 404 | not needed | none | [8] | popped index is the last one |

Answer: **3**. Step 9 pops index 9 while `jumps` reads 3, matching the path
`0 -> 4 -> 3 -> 9`.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 2059 — Minimum Operations to Convert Number**: BFS over reachable values with a
  visited array of size 1001. Same rule of visiting a value once.
- **LC 1306 — Jump Game III**: plain BFS with two neighbours and no groups at all.
- **LC 863 — All Nodes Distance K in Binary Tree**: BFS after adding parent links, so the
  tree behaves like an undirected graph.

---

## Q4. Visiting every server room in the fewest moves · LC 847 — Shortest Path Visiting All Nodes

**The problem (as an interviewer would say it)**
A small building has server rooms joined by corridors. A technician must inspect every room.
They may start in any room, may pass through a room again, and may reuse a corridor. Each
corridor walk counts as one move. Find the fewest moves needed to have visited every room at
least once.

**Input / Output**
- Input: `graph`, where `graph[node]` lists the nodes joined to `node`
- Output: fewest corridor walks that cover every node
- Constraints: 1 <= n <= 12, the graph is connected and undirected

**Example**
```
Input:  graph = [[1,2,3],[0],[0],[0]]
Output: 4
Why:    start at room 1, walk 1 -> 0 -> 2 -> 0 -> 3, which is four moves.
```

**How to recognise it (under 2 minutes)**
- `n <= 12` -> a subset of nodes fits in 12 bits, so use a bitmask.
- Revisiting is allowed -> a node alone cannot be the state.
- Standing on node 3 having seen {0,3} differs from having seen {0,1,2,3}.
- All corridors cost 1 -> BFS, no priority queue needed.
- Any room may be the start -> seed all of them at once.

**The idea in plain words**
The state is a pair: where you stand, and which rooms you have already seen. Write the seen
set as a bitmask, where bit `i` is 1 when room `i` has been visited. Walking a corridor moves
you and turns one more bit on. Push all `n` starting states into the queue at level 0, since
the path may begin anywhere. Stop the moment a popped state has every bit set.

*Key insight:* revisiting a room is harmless. Coming back with a larger mask is a different
state, and coming back with the same mask is blocked by the visited table.

**Approach step by step**
1. If `n == 1`, return 0.
2. Set `allVisitedMask = (1 << n) - 1`.
3. Make `seen` a table of size n by 2 to the power n, marking a state when it is queued.
4. Push `(node, bit for node)` for every node, mark each seen, set `edgesWalked = 0`.
5. Pop a state. If its mask equals `allVisitedMask`, return `edgesWalked`.
6. For every neighbour, form `nextMask = mask or bit for neighbour` and queue new states.
7. After a whole level, add 1 to `edgesWalked`.

**Complexity**
- Time: O(n² × 2ⁿ) because there are n × 2ⁿ states and each has up to n neighbours.
- Space: O(n × 2ⁿ) for the visited table and the queue. For n = 12 that is 49152 states.

**Edge cases to say out loud**
- `n == 1` -> 0, the empty walk already covers everything.
- The graph is connected by the constraints. Keep the trailing -1 anyway.
- Self loops or repeated edges -> the visited table absorbs them.
- A star graph `[[1,2,3],[0],[0],[0]]` -> 4, because you leave and return twice.
- Mark a state when you push it, never when you pop it, or duplicates pile up in the queue.
- The answer counts corridor walks, unlike LC 127 where it counts words.

**Java solution**
```java
class Solution {
    private static int bitFor(int node) { return 1 << node; }

    public int shortestPathLength(int[][] graph) {
        final int n = graph.length;
        if (n == 1) return 0;

        final int allVisitedMask = (1 << n) - 1;

        // seen[node][mask]: the identity is the PAIR, not the node alone.
        boolean[][] seen = new boolean[n][1 << n];
        Queue<int[]> frontier = new ArrayDeque<>();   // (node, visitedMask)

        for (int node = 0; node < n; ++node) {        // any room may be the start
            frontier.offer(new int[]{node, bitFor(node)});
            seen[node][bitFor(node)] = true;
        }

        int edgesWalked = 0;
        while (!frontier.isEmpty()) {
            for (int remaining = frontier.size(); remaining > 0; --remaining) {
                final int[] state = frontier.poll();
                final int node = state[0], visitedMask = state[1];
                if (visitedMask == allVisitedMask) return edgesWalked;

                for (int neighbour : graph[node]) {
                    final int nextMask = visitedMask | bitFor(neighbour);
                    if (seen[neighbour][nextMask]) continue;   // same room, same coverage
                    seen[neighbour][nextMask] = true;
                    frontier.offer(new int[]{neighbour, nextMask});
                }
            }
            ++edgesWalked;                            // one more corridor walked
        }
        return -1;                                    // only if the graph were split
    }
}
```

**State-wise dry run**
Input: `graph = [[1,2,3],[0],[0],[0]]`, a star with room 0 in the middle.

Masks are written with room 3 on the left and room 0 on the right. So `0101` means rooms 0
and 2 have been visited. The full mask is `1111`.

| Step | edgesWalked | States popped this level | New states pushed | What happened |
|---|---|---|---|---|
| 1 | 0 | (0,0001) (1,0010) (2,0100) (3,1000) | (1,0011) (2,0101) (3,1001) (0,0011) (0,0101) (0,1001) | four seeds, none has a full mask |
| 2 | 1 | (1,0011) (2,0101) (3,1001) (0,0011) (0,0101) (0,1001) | (2,0111) (3,1011) (1,0111) (3,1101) (1,1011) (2,1101) | leaves can only bounce back, the centre spreads |
| 3 | 2 | (2,0111) (3,1011) (1,0111) (3,1101) (1,1011) (2,1101) | (0,0111) (0,1011) (0,1101) | three rooms covered, back at the centre |
| 4 | 3 | (0,0111) (0,1011) (0,1101) | (3,1111) (2,1111) (1,1111) | the centre adds the one missing room |
| 5 | 4 | (3,1111) | none | popped mask is full, return the counter |

Answer: **4**. Step 5 pops a state whose mask is `1111` while `edgesWalked` reads 4, matching
the walk `1 -> 0 -> 2 -> 0 -> 3`.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 864 — Shortest Path to Get All Keys**: the same skeleton with state `(row, col,
  keyMask)`. A lock is passable only when you hold its key, and picking up a key sets a bit.
- **LC 943 — Find the Shortest Superstring**: mask plus last-chosen index, solved by DP over
  subsets because the edges now carry weights.
- **LC 526 — Beautiful Arrangement**, **LC 698 — Partition to K Equal Sum Subsets**,
  **LC 1723 — Find Minimum Time to Finish All Jobs**: once the mask is part of the state,
  these all reduce to the same table.

---

## Q5. Answering unit-conversion questions from known rates · LC 399 — Evaluate Division

**The problem (as an interviewer would say it)**
A lab records conversion facts between units, such as one metre equals 100 centimetres. Each
fact gives the ratio of a first unit to a second unit. Later you are asked conversion
questions, again as a pair of units. Answer each question with the ratio, or -1 if it cannot
be worked out from the facts. All ratios are consistent and every value is positive.

**Input / Output**
- Input: `equations` (pairs of variable names), `values` (one ratio per pair), `queries`
  (pairs of variable names)
- Output: one double per query: the ratio, or -1.0
- Constraints: up to 20 equations and 20 queries, values from 0.0 exclusive to 20.0, names are
  short lowercase strings

**Example**
```
Input:  equations = [["a","b"],["b","c"]], values = [2.0,3.0],
        queries = [["a","c"],["b","a"],["a","e"],["a","a"],["x","x"]]
Output: [6.0, 0.5, -1.0, 1.0, -1.0]
Why:    a is 2 b and b is 3 c, so a is 6 c. e and x were never mentioned.
```

**How to recognise it (under 2 minutes)**
- Facts join two names -> build a graph with names as nodes.
- A fact both ways: `a / b = v` and `b / a = 1 / v`. So store two directed edges.
- The answer is a product along a path, not a count of edges.
- Consistency is promised, so any path gives the same product.
- An unknown name means -1, even for a question like `x / x`.

**The idea in plain words**
Put an edge from `a` to `b` weighted by the ratio, and the reverse edge weighted by one over
the ratio. To answer `a / c`, walk from `a` to `c` and multiply the weights as you go. The
number you carry is the ratio of your start unit to the unit you are standing on. When you
reach the target, that carried number is the answer.

*Key insight:* the state is a variable plus the ratio accumulated so far. Two visits to the
same variable would only re-derive the same ratio, so a visited set keeps the walk finite.

**Approach step by step**
1. Build `adjacency` with both directions for every fact.
2. For each query, return -1 when either name is unknown.
3. Otherwise walk from the numerator with `ratioSoFar = 1.0` and an empty visited set.
4. If the current variable is the target, return `ratioSoFar`.
5. Otherwise mark it visited and recurse into each unvisited neighbour, multiplying its edge.
6. Return -1 when no neighbour leads to the target.

**Complexity**
- Time: O(queries × (variables + facts)) because each query walks the graph once.
- Space: O(variables + facts) for the graph, plus the recursion depth.

**Edge cases to say out loud**
- Either name unknown -> -1.0. So `x / x` for an unseen `x` is -1.0, not 1.0.
- `a / a` for a known `a` -> 1.0, straight from the first check in the walk.
- The two names in different components -> -1.0.
- The reverse question `b / a` -> the reciprocal, which the reverse edges give for free.
- Chains of three or more facts -> the product along the chain.
- All values are positive, so there is no divide-by-zero and no sign flip.
- Never compare doubles for equality. Compare names, or check the returned ratio against 0.

**Java solution**
```java
class Solution {
    // adjacency[a] holds pairs (b, ratio) meaning a / b == ratio.
    private final Map<String, List<Map.Entry<String, Double>>> adjacency = new HashMap<>();

    // Walk toward the destination, multiplying edge ratios on the way.
    // Returns -1.0 when the destination cannot be reached.
    private double walk(String current, String destination,
                        double ratioSoFar, Set<String> visited) {
        if (current.equals(destination)) return ratioSoFar;

        List<Map.Entry<String, Double>> entry = adjacency.get(current);
        if (entry == null) return -1.0;

        visited.add(current);
        for (Map.Entry<String, Double> edge : entry) {
            final String neighbour = edge.getKey();
            final double edgeRatio = edge.getValue();
            if (visited.contains(neighbour)) continue;
            final double result =
                walk(neighbour, destination, ratioSoFar * edgeRatio, visited);
            if (result > 0.0) return result;      // every value is strictly positive
        }
        return -1.0;
    }

    public double[] calcEquation(List<List<String>> equations,
                                 double[] values,
                                 List<List<String>> queries) {
        for (int i = 0; i < equations.size(); ++i) {
            final String left  = equations.get(i).get(0);
            final String right = equations.get(i).get(1);
            adjacency.computeIfAbsent(left, k -> new ArrayList<>())
                     .add(Map.entry(right, values[i]));
            adjacency.computeIfAbsent(right, k -> new ArrayList<>())
                     .add(Map.entry(left, 1.0 / values[i]));
        }

        double[] answers = new double[queries.size()];
        for (int q = 0; q < queries.size(); ++q) {
            final String numerator   = queries.get(q).get(0);
            final String denominator = queries.get(q).get(1);
            if (!adjacency.containsKey(numerator) || !adjacency.containsKey(denominator)) {
                answers[q] = -1.0;                // an unknown name is never answerable
                continue;
            }
            Set<String> visited = new HashSet<>();
            answers[q] = walk(numerator, denominator, 1.0, visited);
        }
        return answers;
    }
}
```

**Faster alternative: weighted union-find**
Keep one number per variable: `ratioToParent[x]` is the value of `x` divided by the value of
its parent. After `findRoot` compresses the path, that number is relative to the root. Two
variables in the same group then answer in constant time.

```java
class SolutionUnionFind {
    private final Map<String, String> parentOf = new HashMap<>();
    private final Map<String, Double> ratioToParent = new HashMap<>();   // value(x) / value(parent of x)

    private void addVariable(String name) {
        if (parentOf.containsKey(name)) return;
        parentOf.put(name, name);
        ratioToParent.put(name, 1.0);
    }

    private String findRoot(String name) {
        if (parentOf.get(name).equals(name)) return name;
        final String parent = parentOf.get(name);      // copy before recursing
        final String root = findRoot(parent);
        ratioToParent.put(name, ratioToParent.get(name) * ratioToParent.get(parent));   // parent is root-relative now
        parentOf.put(name, root);
        return root;
    }

    private void connect(String numerator, String denominator, double value) {
        addVariable(numerator);
        addVariable(denominator);
        final String rootOfNumerator   = findRoot(numerator);
        final String rootOfDenominator = findRoot(denominator);
        if (rootOfNumerator.equals(rootOfDenominator)) return;   // facts are consistent

        parentOf.put(rootOfNumerator, rootOfDenominator);
        // Wanted: value(rootOfNumerator) / value(rootOfDenominator).
        ratioToParent.put(rootOfNumerator,
            value * ratioToParent.get(denominator) / ratioToParent.get(numerator));
    }

    public double[] calcEquation(List<List<String>> equations,
                                 double[] values,
                                 List<List<String>> queries) {
        for (int i = 0; i < equations.size(); ++i)
            connect(equations.get(i).get(0), equations.get(i).get(1), values[i]);

        double[] answers = new double[queries.size()];
        for (int q = 0; q < queries.size(); ++q) {
            final String numerator   = queries.get(q).get(0);
            final String denominator = queries.get(q).get(1);
            if (!parentOf.containsKey(numerator) || !parentOf.containsKey(denominator)) {
                answers[q] = -1.0;
                continue;
            }
            if (!findRoot(numerator).equals(findRoot(denominator))) {
                answers[q] = -1.0;
                continue;
            }
            answers[q] = ratioToParent.get(numerator) / ratioToParent.get(denominator);
        }
        return answers;
    }
}
```

**State-wise dry run**
Input: `equations = [["a","b"],["b","c"]]`, `values = [2.0, 3.0]`,
`queries = [["a","c"],["b","a"],["a","e"],["a","a"],["x","x"]]`

Graph: `a -> (b, 2)`, `b -> (a, 0.5)`, `b -> (c, 3)`, `c -> (b, 0.3333)`.

| Step | Query | Standing on | Edge taken | Ratio carried | What happened |
|---|---|---|---|---|---|
| 1 | a / c | a | a to b, times 2 | 2.0 | left the start, now holding the ratio of a to b |
| 2 | a / c | b | b to c, times 3 | 6.0 | edge back to a is skipped as visited |
| 3 | a / c | c | none needed | 6.0 | reached the target, so the carried ratio is the answer |
| 4 | b / a | b | b to a, times 0.5 | 0.5 | the reverse edge gives the reciprocal |
| 5 | a / e | none | none | none | e was never mentioned, so answer -1.0 with no walk |
| 6 | a / a | a | none needed | 1.0 | start equals target, so the walk returns immediately |
| 7 | x / x | none | none | none | x is unknown, so -1.0 rather than 1.0 |

Answer: **[6.0, 0.5, -1.0, 1.0, -1.0]**. Steps 3 and 4 read their answers off the carried
ratio. Steps 5 and 7 never start a walk, because a name was unknown.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 990 — Satisfiability of Equality Equations**: plain union-find with no weights, because
  the only relation is equal or not equal.
- **LC 721 — Accounts Merge** and **LC 1101 — The Earliest Moment When Everyone Become
  Friends**: union-find where names are mapped to integer ids first.
- **LC 2374 — Node With Highest Edge Score** and **LC 1719 — Number Of Ways To Reconstruct A
  Tree**: graphs where each component carries extra bookkeeping, like this ratio does.
- **LC 3481 — Apply Substitutions**: composing values along a chain again, but the value is a
  string, so use topological order plus memoisation.

---

## 60-second recap

| LC | The state | The one thing to remember |
|---|---|---|
| 127 | a word | Neighbours come from wildcard groups such as `h*t`. Clear a group after use. The answer counts words, so start the counter at 1. Missing `endWord` means 0. |
| 815 | a bus route | Cost is one per bus boarded. Seed every route serving the source with the counter at 1. Keep two visited markers: routes used and stops expanded. |
| 1345 | an index | Erase a value group after expanding it once. That makes the total same-value work equal to n. Never drop the backward step. |
| 847 | (node, visitedMask) | The visited table is n by 2 to the power n. Seed every node at level 0. Stop when the mask is full. |
| 399 | a variable plus a carried ratio | Store both directions of each fact. Multiply along the walk. An unknown name is -1.0, even for `x / x`. |

The fixed BFS skeleton for all four BFS problems:

```
mark start visited; push start; level = 0
while queue not empty:
    for each item currently in the queue:      # one level
        pop; if it is the goal, return level
        for each neighbour: if unvisited, mark and push
    level = level + 1
```

Mark a state when you push it, never when you pop it. If BFS looks exponential or answers the
wrong question, redefine the node.

**Log in `PROGRESS.md`:** recognition time per problem, bugs the dry run caught, verdict
AGAIN / OK / FAST. Tomorrow's warm-up is re-deriving LC 847 from memory.
