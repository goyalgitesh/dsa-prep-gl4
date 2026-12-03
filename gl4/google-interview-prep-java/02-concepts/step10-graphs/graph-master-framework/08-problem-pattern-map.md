# Problem → Pattern Map (Complete Coverage of Your List)

> Every problem from your list, grouped by pattern, with the key insight and the trap
> that actually costs people the problem. Toolkit column = which file has the template.
>
> **Drill**: cover the Pattern column, read only the title, classify from memory, uncover.

---

## A. Tree traversals & level-order (Toolkit 05 §1–2)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 94 Inorder / 144 Preorder / 145 Postorder | recursive + iterative traversal | know iterative inorder cold |
| 589/590 N-ary Pre/Postorder | same, loop over children | reverse-children stack order |
| 102 Level Order | BFS, freeze `sz = q.size()` | pushing nulls |
| 107 Level Order II | levels + reverse at end | don't insert at front (O(n²)) |
| 103 Zigzag | levels; reverse odd levels after building | fighting the queue with a deque |
| 429 N-ary Level Order | push all children | none |
| 199 Right Side View | keep `i == sz-1` per level | DFS alt: right-first, first node per depth |
| 513 Bottom Left | first node of last level | left-first push order matters |
| 515 Largest per Row / 637 Averages / 1161 Max Level Sum / 2583 Kth Largest Level Sum | aggregate per level | 2583: fewer than k levels → -1; ll sums |
| 116 Next Pointers (perfect) / 117 (any) | link within frozen level; O(1) space: walk level above via next | 117: track next level's head/tail carefully |
| 662 Max Width | index children 2i, 2i+1 | normalize index per level or overflow |
| 993 Cousins | same depth AND different parent | both conditions |
| 2641 Cousins II | level sum − parent's children sum | compute per PARENT, not per node |
| 958 Completeness | BFS pushing nulls; nothing after first null | stop condition |
| 2415 Reverse Odd Levels | swap values at odd depths (perfect tree) | swap VALUES, not nodes |
| 2471 Sort Level Min Swaps | per level: min swaps = size − #cycles of the permutation | build value→sorted-pos mapping |
| 623 Add One Row | BFS to depth−1, splice | depth == 1 → new root above |
| 314 Vertical Order | BFS with column index, map col→list | MUST be BFS for row order; min/max col range |
| 987 Vertical Order Traversal | like 314 + sort ties by (row, value) | tie-break rule is the whole problem |
| 655 Print Binary Tree | height h → width 2^h−1, place at midpoints | recursion on (row, l, r) |
| 386 Lexicographical Numbers | implicit 10-ary tree DFS: ×10 then +1 | iterative counter version has fiddly rollover |
| 339 / 364 Nested List Weight Sum I/II | DFS with depth / II: sum × (maxDepth−depth+1) via per-level sums | II: accumulate levelSum running trick |
| 341 Flatten Nested Iterator | stack of (list, index) or pre-flatten | hasNext must ADVANCE past empties |
| 388 Longest File Path | stack keyed by depth (tabs), track length | count only paths ending in a FILE (has '.') |

## B. Tree top-down paths (Toolkit 05 §3)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 112 Path Sum | subtract downward, check at leaf | leaf = no children; negatives → no pruning |
| 113 Path Sum II | shared path list + add/remove | removeLast symmetry |
| 437 Path Sum III | prefix-sum map on recursion path | decrement map on unwind; cnt[0]=1; ll |
| 129 Sum Root-to-Leaf | carry cur×10+val | return at leaf, not null (double count) |
| 1022 Binary Numbers | cur×2+val | same leaf rule |
| 257 Binary Tree Paths | build string down | "->" formatting |
| 988 Smallest String From Leaf | build REVERSED (leaf→root), compare at leaf | comparing prefixes early is WRONG (shorter ≠ smaller here) |
| 1448 Good Nodes | carry maxSoFar down | count node ≥ max, update max after |
| 298 Longest Consecutive Sequence | carry run length; reset if not +1 | it's increasing-by-1 only |
| 404 Sum of Left Leaves | pass isLeft flag | left LEAF, not left child |
| 967 Same Consecutive Differences | DFS digits, |d|=k branches | k=0 duplicate branch; no leading zero |
| 2096 Step-by-Step Directions | LCA, then "U"×(p→LCA) + path(LCA→q) | build paths via parent map or two DFS |
| 3715 Perfect Square Ancestors | DFS path multiset (TreeMap counts) + count square products | factor-parity (squarefree signature) matching |
| 3593 Equalize Leaf Paths | postorder: children must reach equal depth; count increments | increment = keep MAX child depth, bump others |

## C. Tree bottom-up / postorder DP (Toolkit 05 §4–5)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 104 Max Depth | 1 + max(children) | — |
| 111 Min Depth | one-child asymmetry | min(0, R) cheat — handle null sides |
| 110 Balanced | return height, −1 = fail | avoid O(n²) recompute |
| 100 Same / 101 Symmetric | dual recursion | null-pattern order |
| 951 Flip Equivalent | match (LL,RR) or (LR,RL) | both branches |
| 226 Invert / 617 Merge / 965 Univalued / 872 Leaf-Similar / 2331 Boolean Eval | direct postorder folds | — |
| 543 Diameter | ARM pattern (edges) | return one arm, answer uses two |
| 124 Max Path Sum | ARM with clamp Math.max(0, arm) | init Integer.MIN_VALUE (all negative) |
| 1339 Max Product Split | postorder sums; maximize s×(T−s) | long; iterate all subtree sums |
| 2872 K-Divisible Components | cut when subtree sum % k == 0 | counting cuts = components |
| 2322 Min Score After Removals | XOR subtree sums + ancestor cases for 2 removed edges | 3-region case analysis via in/out times |
| 337 House Robber III | pair {robbed, skipped} | — |
| 968 Cameras | 3 states, greedy from leaves | root uncovered → +1 |
| 366 Find Leaves | bucket by height | height, not depth |
| 2265 Avg of Subtree / 250 Univalue Subtrees | return (sum,count)/(isUni) | int division floor |
| 572 Subtree of Another | same-tree check at each node (or serialize) | values repeat |
| 652 Duplicate Subtrees | canonical id per subtree (postorder ids) | ids not strings (O(n²) strings TLE); report once at count==2 |
| 1373 Max Sum BST | return (isBST, min, max, sum) | empty children sentinels; answer ≥ 0 |
| 3319 Kth Largest Perfect Subtree | return perfect-height or −1, collect sizes | perfect = both children perfect + equal height |
| 1325 Delete Leaves With Value | postorder delete, parent may become leaf | must recurse BEFORE checking |
| 814 Pruning | postorder: return null if no 1s below | — |
| 1110 Delete Nodes Return Forest | postorder; deleted node's children → roots | root survives → add; use set for O(1) lookup |
| 865 Smallest Subtree Deepest / 1123 LCA of Deepest | return (depth, node); equal depths → current node | single pass |
| 2458 Height After Removal Queries | depth+height precompute; top-2 heights per level | answer independent of query order |
| 3327 DFS Strings Palindromes | postorder string via euler + hashing/Manacher | build ONE string, check substrings |
| 1948 Delete Duplicate Folders | subtree canonical id on path-trie (sorted children) | serial must include names; rebuild skipping dups |
| 2049* not in list — skip | | |
| 3562 Max Profit Trading (tree) | tree DP with budget: dp[node][budget][boughtByParent] | discount halves only via parent purchase |
| 2791 Palindrome Paths in Tree | root-to-node char parity masks; pairs differ in ≤1 bit | count masks equal + 26 one-bit flips |
| 2467 Most Profitable Path | Bob's arrival times on his fixed path to 0, then Alice DFS | tie time → half price; Bob only walks toward 0 |
| 1376 Inform Employees | DFS down: max over children of informTime path | it's max, not sum |
| 2477 Min Fuel Cost | postorder size; per edge cars = ceil(size/seats) | ll; ceil via (size+seats-1)/seats |
| 3486 Longest Special Path II | root-path window with last-two-occurrence constraints | sliding window ON the DFS path |
| 3585 Weighted Median Node | binary lifting + prefix dist; median = first node ≥ half | LCA split of the path |

## D. BST patterns (Toolkit 05 §6)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 98 Validate | inorder prev strictly increasing | equals invalid; Long.MIN_VALUE/MAX_VALUE bounds |
| 99 Recover | inorder; first & second violation, swap values | adjacent swap = ONE violation; second updates twice |
| 230 Kth Smallest | iterative inorder, stop at k | — |
| 501 Mode | inorder run counting | O(1) space possible |
| 530 / 783 Min Diff | inorder prev gap | same problem twice |
| 285 Inorder Successor | walk down, remember last left-turn | no parent pointers needed |
| 653 Two Sum BST | inorder → two pointers (or set) | — |
| 938 Range Sum | prune: recurse sides only when range allows | — |
| 538 / 1038 Greater Sum Tree | REVERSE inorder + running sum | R → node → L order |
| 669 Trim BST | if out of range, answer is entirely one subtree | return recursion, don't just cut |
| 1382 Balance BST | inorder → array → build middle-out | — |
| 2476 Closest Queries | inorder → sorted array + binary search (lower bound) | tree may be a CHAIN — no O(h) guarantee |
| 897 Increasing Order | inorder rebuild right spine | detach left pointers |
| 1932 Merge BSTs | leaf-value stitching + full validation | roots count, duplicate leaves; validate at end |
| 235 LCA of BST | walk from root until p, q split | strictly typed comparisons |
| 449 Serialize BST | preorder + (lo,hi) range rebuild | no null markers needed |

## E. Tree-as-graph / LCA / rerooting (Toolkit 05 §7–10)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 236 LCA | classic split recursion | nodes guaranteed present |
| 1644*/1650* not in list | | |
| 863 Distance K | parent map + BFS | visited includes parent hops |
| 2385 Infect Tree | parent map + BFS depth | answer = last layer |
| 1367 Linked List in Tree | DFS each node as start + match | restart at every node |
| 2096 Directions | see section B | — |
| 1483 Kth Ancestor | binary lifting | build O(n log n) once |
| 310 Min Height Trees | leaf peeling to ≤2 centers | n==1, n==2 |
| 834 Sum of Distances | rerooting: two DFS | ans[v]=ans[u]−cnt[v]+(n−cnt[v]) |
| 3372 Target Nodes I | per-query BFS within distance (small n) | dist ≤ k1 from u + ≤ k2 counts from v |
| 3373 Target Nodes II | parity classes (bipartite levels) + rerooting counts | answer uses global parity counts |
| 2603 Collect Coins | peel coinless leaves, then peel exactly 2 more layers | answer = 2 × remaining edges |
| 3203 Merge Two Trees Diameter | d1, d2, ceil(d1/2)+ceil(d2/2)+1 | ceiling halves (radii) |
| 2246* not in list | | |
| 1743 Restore Array From Pairs | adjacency (≤2 neighbors); start at degree-1, walk | hash map for negatives |
| 2359 Closest Node to Two Nodes | functional graph: dist arrays from both, minimize max | walk with dist arrays, not BFS |
| 2277 Closest Node to Path | LCA(u,v), LCA(u,q), LCA(v,q) — deepest of the three | query = deepest pairwise LCA |
| 156 Upside Down | recursive re-hang: left child becomes new root | pointer order; right becomes left child |
| 114 Flatten to Linked List | reverse-postorder (R,L,root) with prev, or Morris-style | O(1) space variant: rightmost-of-left splice |
| 430 Flatten Multilevel DLL | DFS with stack, splice child, save next | prev/child pointers both fixed |
| 1028 Recover From Preorder | stack of current path keyed by dash-depth | attach left first |
| 297 Serialize | preorder + null markers | delimiter between numbers |
| 428 N-ary Serialize | value + child COUNT | count replaces null markers |
| 2049/2538* not in list | | |

## F. Grid flood fill & islands (Toolkit 01 §4–5, 04 §2)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 200 Islands / 695 Max Area / 733 Flood Fill / 1992 Farmland / 2658 Max Fish / 3619 K-Divisible Islands | DFS/BFS sink-and-count | mark before recursing; 3619 ll sums |
| 463 Perimeter | count land edges facing water/border (4 − 2×internal) | no traversal even needed |
| 419 Battleships | count only top-left cells (no up/left neighbor) | O(1) space trick |
| 130 Surrounded / 1254 Closed Islands / 1020 Enclaves | flood from BORDER, complement | border pass covers all 4 sides |
| 417 Pacific Atlantic | flood from each ocean inward (reverse flow: uphill) | intersect two visited sets; flow direction reversed |
| 934 Shortest Bridge | DFS island 1 → multi-source BFS to island 2 | expand from WHOLE first island |
| 694 Distinct Islands | canonical shape: DFS move-string with backtrack marker | backtrack marker required |
| 711 Distinct Islands II | 8 transforms, normalize offsets, keep min | sort+min-normalize each transform |
| 1905 Count Sub Islands | DFS grid2 island; valid iff every cell is land in grid1 | traverse FULL island even after invalid |
| 1034 Coloring Border | DFS component; border cell = touches non-component | recolor border only |
| 529 Minesweeper | reveal BFS/DFS; number cells stop expansion | count adjacent mines first (8-dir) |
| 1568 Min Days to Disconnect | answer ∈ {0,1,2}; try removing each cell | 2 always suffices (corner argument) |
| 2101 Detonate Bombs | directed edges by range; DFS from each bomb | DIRECTED (range asymmetry); n² edges fine |
| 1267 Count Servers | row/col counts; server communicates if row>1 or col>1 | counting, not traversal |
| 302 Smallest Rectangle Black Pixels | binary search first/last black row/col | O(m log n + n log m); BFS also passes |
| 305 Islands II | incremental DSU +1 then −1 per merge | duplicate positions |
| 827 Making Large Island | DSU sizes; water cell: sum DISTINCT neighbor roots + 1 | dedupe roots; all-land case |
| 1559 Cycle in Grid | DFS with parent-cell exclusion | same-letter constraint |
| 2556 Disconnect Path | count cells on ANY (0,0)→(m-1,n-1) monotone path via two DP reach arrays; min-cut ≤ 1 flip | if any diagonal layer (r+c const) has 1 cell → true; endpoints excluded |
| 1036 Escape Large Maze | bounded BFS: blockers enclose ≤ B(B−1)/2 cells | stop BFS after ~20000 cells; check BOTH directions |
| 749 Contain Virus | repeated: measure regions (threat = cells threatened), wall off max, spread rest | full simulation; walls = perimeter count |
| 1778 Hidden Grid (interactive) | DFS map the maze via move/back, then BFS | must physically backtrack |

## G. Grid & implicit BFS (Toolkit 01 §2–3, §6–8)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 1091 Binary Matrix | plain BFS, 8-dir | start/end blocked; n=1 |
| 1926 Nearest Exit | BFS; exit = border cell ≠ start | exclude entrance |
| 909 Snakes & Ladders | flatten board to 1..n², BFS 1..6 moves | boustrophedon indexing; jump BEFORE push |
| 542 01 Matrix / 286 Walls Gates / 1162 As Far From Land | multi-source BFS from all 0s/gates/land | seed all sources first |
| 994 Rotting Oranges | multi-source + layer counting | leftover fresh → −1; zero fresh → 0 |
| 317 Shortest Distance from Buildings | BFS from EACH building; sum dists; count reached | cell must reach ALL buildings; walk on 0 only |
| 2258 Escape Spreading Fire | fire BFS first; binary search wait (or compare margins) | equal arrival OK only at safehouse |
| 1970 Last Day Cross | binary search day + BFS, or reverse-time DSU | 1-indexed cells |
| 490 The Maze | BFS where a "move" ROLLS until wall | neighbor = stop position, not adjacent cell |
| 499 Maze III | Dijkstra (distance, then lexicographic path) | hole mid-roll stops the ball |
| 1263 Push Box | BFS state (box, player); player reachability sub-BFS | push requires player OPPOSITE side |
| 773 Sliding Puzzle | board string state BFS | precomputed neighbor indices of '0' |
| 2596 Knight Tour Config | simulate: position of k must be knight-move from k−1 | grid[0][0] must be 0 |
| 1197 Knight Moves | BFS with symmetry |x|,|y| | bound the board (~±2 slack) |
| 127 Word Ladder | implicit BFS, 26 mutations | count words not edges; endWord in dict |
| 126 Word Ladder II | BFS levels recording parents, then backtrack paths | prune dict PER LEVEL, not per node |
| 433 Genetic Mutation | tiny word ladder (4 letters) | bank check |
| 752 Open Lock | 8 neighbors (±1 per wheel, mod 10) | start in deadends; "0000"==target |
| 365 Water Jug | states (a,b), 6 moves — or Bezout: z % gcd == 0 | z > x+y false |
| 854 K-Similar | BFS; branch ONLY on first mismatch, swap fixes it | prefer swaps where B[j]==A[i] |
| 1345 Jump Game IV | BFS; value buckets CLEARED after use | bucket clearing or O(n²) |
| 815 Bus Routes | nodes = ROUTES; stop→routes map; clear stop lists | start==target → 0 |
| 3629 Prime Teleportation | BFS + prime-factor buckets (sieve), clear after use | smallest-prime-factor sieve |
| 279 Perfect Squares | BFS on remainder (or DP) | layer = count of squares |
| 322 Coin Change | BFS on amount (or classic DP) | it IS shortest path on values |
| 1298 Max Candies From Boxes | BFS with pending-locked-boxes sets | re-check locked boxes when keys arrive |
| 301 Remove Invalid Parentheses | BFS by removal count, stop at first valid level | dedupe states per level |
| 2045 Second Minimum Time | BFS tracking two best times per node | d2 strictly > d1; light-wait formula |
| 3243 Shortest Distance After Queries | re-BFS (small) or DP over sorted jumps | edges only go forward |
| 3666 Equalize Binary String | BFS on (#ones, position-class) compressed state | state compression is the problem |
| 1242 Web Crawler MT | BFS + thread pool, same-host filter | hostname parsing |
| 2059* not in list | | |

## H. Weighted shortest paths (Toolkit 02)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 743 Network Delay | Dijkstra; answer max dist | unreachable → −1 |
| 787 Cheapest K Stops | Bellman-Ford K+1 rounds with snapshot | snapshot or hop-state Dijkstra |
| 1514 Max Probability | Dijkstra ×, max-heap | undirected edges |
| 1631 Min Effort | Dijkstra-max or binary search+BFS | 1×1 grid → 0 |
| 778 Swim | Dijkstra-max (level = max cell) or binary search | start cell counts |
| 1102 Path Max Min | flip: max-heap, relax with min | — |
| 2812 Safest Path | multi-source BFS (thieves) then maximize-min | binary search alternative |
| 2577 Min Time Visit Cell | Dijkstra + wait-parity bounce | stuck-at-start check |
| 3341 Min Time Reach Room I | Dijkstra, depart = max(t, moveTime[v]) + 1 | — |
| 3342 II | same + alternating step cost 1/2 (parity in state or derived) | cost parity from (r+c) |
| 2290 Min Obstacle Removal / 1368 Min Cost Valid Path / 3286 Safe Walk | 0-1 BFS deque | addFirst for 0-edges; 3286 health = capped dist |
| 407 Trapping Rain Water II | min-heap from BORDER inward; water = max(0, level − h) | it's Dijkstra-max from the boundary; update level as you pop |
| 1928 Min Cost Within Time | Dijkstra on (node, time) states | prune dominated (cost,time) |
| 2203 Min Weighted Subgraph | 3 Dijkstras: src1, src2, dest-on-REVERSED; min sum meeting point | reverse graph for dest; ll |
| 2699 Modify Edge Weights | Dijkstra twice; assign −1 edges to close the gap | set others to huge; monotone adjust — hard |
| 2977 String Conversion II | node = string via trie/map, Dijkstra per needed segment + DP alignment | substring costs; 2976 (I) is 26-node Floyd-Warshall |
| 514 Freedom Trail | Dijkstra/DP on (ring position, key index) | min steps + 1 press each |
| 3650 Min Cost Edge Reversals | add reverse edge with reversal cost, Dijkstra | forward w, backward w? read cost rule |
| 3387 Maximize Amount | best rates day1 then day2 via DFS/Floyd products | convert back multiplication; ld precision |
| 1786 Restricted Paths | Dijkstra from n, then memo DFS counting strictly-decreasing dist | DAG induced by dist |
| 1976 Ways to Arrive | Dijkstra + path counting | reset vs accumulate on relax; long dist, mod ways |
| 1334 Smallest Neighbors ≤ Threshold | Floyd-Warshall, count per node | tie → LARGER index |
| 2976 Convert String I | Floyd-Warshall on 26 letters | multiple edges keep min |
| 2045 (also in G) | BFS two-best | — |
| CSES Flight Discount | Dijkstra state (used coupon?) | apply discount on ONE edge; ll |
| CSES Flight Routes | k-shortest: pop (dist,node), keep first k pops per node | duplicates allowed — no visited! |
| CSES Investigation | Dijkstra + count/min-edges/max-edges arrays | tie updates all three |

## I. Topological sort & DAG (Toolkit 03)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 207 / 210 Course Schedule I/II | Kahn's; order.size()==n | edge direction |
| 269 Alien Dictionary | edges from first diff of adjacent words | prefix-longer-first invalid; dedupe edges |
| 444 Sequence Reconstruction | unique topo = queue never holds 2 | validate values 1..n present |
| 1136 Parallel Courses | layered Kahn's | cycle → −1 |
| 2050 Parallel Courses III | finish[v] = time[v] + max(finish[preds]) | max not sum |
| 1494 Parallel Courses II | bitmask DP over submasks (NOT greedy topo!) | greedy fails; enumerate submasks |
| 2115 Recipes | supplies = free sources; recipes unlock | ingredient may itself be recipe |
| 1857 Largest Color Value | topo + dp[v][26] | cycle → −1 |
| 802 Safe States | reverse graph + Kahn's, or 3-color memo | gray = unsafe |
| 1059 All Paths Lead to Destination | 3-color DFS; leaf must equal destination | dest must have no out-edges |
| 2192 All Ancestors | propagate sets in topo order or BFS per node | sorted output |
| 1462 Course Schedule IV | bitset closure Floyd style | n ≤ 100 |
| 1203 Sort Items by Groups | TWO topo sorts: groups then items within | ungrouped items get fresh group ids |
| 2392 Matrix With Conditions | independent row topo + col topo | place k at (rowPos[k], colPos[k]) |
| 1557 Min Vertices Reach All | indegree-0 nodes | that's the whole problem |
| 1591* not in list | | |
| 3481 Apply Substitutions | expansion DFS with memo (DAG guaranteed) | %X% parsing |
| 631 Design Excel | dependency DAG; recompute via DFS or eager propagate | sum ranges create many edges; C1:C3 parsing |
| CSES Course Schedule | Kahn's, print order | 1-indexed |
| CSES Longest Flight Route | DAG longest path DP from node 1 | unreachable sentinel; reconstruct path |
| CSES Game Routes | DAG path counting mod 1e9+7 | only count paths from 1 |
| 2360 Longest Cycle | functional graph timestamps | NOT topo — see K |

## J. Union-Find (Toolkit 04)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 547 Provinces / 323 Components / 2685 Complete Components | unite, count | 2685: complete iff sz*(sz-1)/2 == edge count |
| 261 Valid Tree | n−1 edges + no cycle | both conditions |
| 684 Redundant Connection | first failed unite | return LAST such in input order (it is) |
| 685 Redundant Connection II | cases: node with 2 parents vs cycle | try removing candidate2 first |
| 1319 Network Connected | extra cables ≥ components−1 | count both |
| 990 Equality Equations | unions then checks | two passes |
| 721 Accounts Merge | union emails, group by root | sort emails; name from index |
| 839 Similar Groups | O(n²) pair-check + unite | anagram ⇒ check ≤2 mismatches |
| 952 Common Factor | unite number ↔ its prime factors | smallest-prime-factor sieve |
| 947 Stones Removed | unite row r with col c+10001 | answer = n − components-with-stones |
| 959 Regions by Slashes | 4 triangles per cell DSU (or 3× upscale flood) | triangle adjacency map |
| 1101 Earliest Friends | sort by time, unite until 1 component | logs unsorted |
| 1202 / 2948 Swaps | unite swappable, sort within component | 2948: sort by value, group by gap ≤ limit |
| 1061 Smallest Equivalent | DSU over 26, smallest letter as root | custom unite direction |
| 1697 Edge-Limited Paths | offline: sort edges + queries | strict < |
| 3532 Path Existence I | sorted values: adjacent gap ≤ maxDiff same component | component id by prefix scan |
| 3534 Path Existence II | sort by value + DSU on adjacent, min/max/count per comp | answer via component aggregates |
| 1970 Last Day Cross | reverse-time DSU + virtual top/bottom | (or binary search) |
| 2092 Find Secret | per-time batch unite + rollback non-connected | reset parent[p]=p only for batch |
| 1579 Remove Max Edges | two DSUs, type-3 first | count useful edges in BOTH |
| 399 Evaluate Division | weighted DSU (ratio to root) or DFS | compression multiplies weights |
| 737 Sentence Similarity II | DSU on words | similarity transitive here (vs 734) |
| 1632 Rank Transform Matrix | per-value: DSU rows↔cols, rank = max(rank in group)+1 | process values ascending; group by root |
| 2421 Good Paths | sort nodes by value; add edges to ≤-value neighbors; count same-max pairs | count C(k,2)+k per component batch |
| 1998* not in list | | |
| 2503 Max Points From Queries | offline: sort queries + cells, grow component from (0,0) | heap-grow or DSU by threshold |
| 3607 Power Grid Maintenance | DSU + per-component sorted set of active stations | erase on offline; min id query |
| 3108 Min Cost Walk | component AND of all edge weights | answer = AND over whole component; walks reuse edges |
| 3613 Minimize Max Component Cost | sort edges, add until components ≤ k | answer = last edge added (or 0) |
| 924 Minimize Malware Spread | components; remove infected that is ALONE in its component with max size | tie → smallest index; alone-in-component condition |
| 1998/2709* not in list | | |
| CSES Building Roads | components − 1 roads | print any representatives |
| CSES Road Construction | DSU with live max-size + count | print after each edge |

## K. Advanced: SCC / bridges / Euler / functional / matching / flow / bitmask / games (Toolkit 06)

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 785 Bipartite / 886 Bipartition | BFS 2-coloring per component | disconnected |
| 2493 Divide Into Groups | per component: bipartite check + max BFS-depth over all roots | sum of per-component maxima; odd cycle → −1 |
| 1192 Critical Connections | Tarjan bridges: low[v] > disc[u] | parent-edge skip |
| 1489 Critical MST Edges | base MST; exclude-edge / force-edge reruns | disconnect check on exclusion |
| 1584 Connect Points | Prim O(n²) on complete graph (or Kruskal) | Manhattan distance |
| 332 Reconstruct Itinerary | Hierholzer + sorted adjacency (PriorityQueue/TreeMap) | remove one copy; post-order reverse |
| 2097 Valid Arrangement of Pairs | directed Euler path; start = out−in==1 | hash-mapped node ids; iterative |
| 753 Cracking the Safe | De Bruijn = Euler circuit over (n−1)-prefixes | k=1 or n=1 edge cases |
| 847 Shortest Path All Nodes | BFS (node, mask), all-start seeding | n==1 → 0 |
| 864 Get All Keys | BFS (r, c, keymask) | locks without keys held block |
| 3283 Max Moves Kill Pawns | knight BFS distances + minimax bitmask DP | alternate max/min by popcount |
| 1494 (also in I) | submask enumeration DP | — |
| 2360 Longest Cycle | functional graph timestamps | per-walk start time compare |
| 2127 Max Meeting Invitations | max(longest cycle, sum over 2-cycles of two longest tails + 2) | tails via topo-peel; BOTH shapes |
| 1820 Max Invitations | Kuhn's augmenting matching | tried[] reset per phase |
| 765 Couples Holding Hands | cycle counting: swaps = pairs − cycles | seat→couple graph |
| 913 Cat and Mouse | retrograde BFS from terminals, degree counting | draws = undecided; cat can't enter 0 |
| 1728 Cat and Mouse II | retrograde with budget, or DP bounded turns (≤ m·n·2) | turn bound argument |
| 277 Find Celebrity | two-pass elimination + verify | verify BOTH directions |
| 997 Town Judge | indegree − outdegree == n−1 | single counter array works |
| 1791 Center of Star | common node of first two edges | O(1) |
| 2242 Max Score Node Sequence | for each EDGE, try top-3 neighbors of both ends | top-3 (not top-1) needed for distinctness |
| 2497 Max Star Sum | node + top-k positive neighbors | sort neighbor values desc; only positives |
| 2065 Max Path Quality | plain DFS backtracking with time budget | revisits allowed; value counted once (visited count) |
| 2419* not in list | | |
| 1761* not in list | | |
| CSES Building Teams | bipartite coloring | print colors or IMPOSSIBLE |
| CSES Round Trip | undirected cycle + path reconstruction | parent walk; length ≥ 3 |
| CSES Round Trip II | directed cycle (3-color + stack) | self-loops count |
| CSES Flight Routes Check | SCC == 1 (or DFS on G and reverse G) | print counterexample pair |
| CSES Planets & Kingdoms | SCC labeling | Kosaraju/Tarjan |
| CSES Giant Pizza | 2-SAT via SCC | implication BOTH ways per clause |
| CSES Coin Collector | SCC condense, DAG DP on component sums | ll |
| CSES Mail Delivery | undirected Euler circuit | degree even + all edges used |
| CSES Teleporters Path | directed Euler path 1→n | exact degree conditions |
| CSES De Bruijn | Euler circuit on 2^(n−1) prefix nodes | output length 2^n + n − 1 |
| CSES Hamiltonian Flights | dp[mask][v] pull form | end-node prune; mod |
| CSES Knight's Tour | backtracking + Warnsdorff (fewest-onward-moves first) | heuristic ordering essential |
| CSES Download Speed | Dinic max flow | ll flow |
| CSES Police Chase | min cut = max flow, cut edges from residual reachability | unit caps |
| CSES School Dance | bipartite matching (Kuhn/flow) | print pairs |
| CSES Distinct Routes | edge-disjoint = unit-cap flow + path decomposition | walk used edges, mark consumed |
| CSES Monsters | multi-source BFS (monsters) vs person BFS; person strictly earlier | boundary escape; path reconstruction |
| CSES Labyrinth | BFS + parent direction letters | path string |
| CSES Counting Rooms | flood fill count | — |
| CSES Message Route | BFS + parent path | node count = edges + 1 |
| CSES Shortest Routes I / II | Dijkstra / Floyd-Warshall | ll; self-min on diag |
| CSES High Score | Bellman-Ford maximize; +∞ if a positive cycle lies on an s→t path | cycle must REACH n |
| CSES Cycle Finding | Bellman-Ford; on nth-round relax, walk parent[] n times to land inside cycle | the walk-back n steps trick |
| CSES Planets Queries I | binary lifting on successor | 2^30 jumps |
| CSES Planets Queries II | cycle decomposition: same-cycle index math, tail depth cases | 4-case distance formula |
| CSES Planets Cycles | tail + cycle length per node via walk coloring | reuse computed suffixes |

## L. Misc / lateral patterns that LOOK like graphs

| Problem | Pattern & key insight | Trap |
|---|---|---|
| 128 Longest Consecutive | hash set; expand only from run-starts (x−1 absent) | not a real graph — O(n) set walk |
| 211 Add & Search Words | trie + DFS on '.' wildcard | 26-branch only at dots |
| 642 Autocomplete | trie with per-node top-3 (or scan) + live prefix | '#' commits sentence |
| 676 Magic Dictionary | trie DFS with exactly-one-mismatch budget | exactly one, not ≤ one |
| 1233 Remove Sub-Folders | sort paths; keep if not prefix+'/' of last kept | "/a/b" vs "/a/bc" — the '/' check |
| 2573 Find String With LCP | greedy letter assignment via DSU/groups + O(n²) LCP verify | must VERIFY, construction alone insufficient |
| 352 Data Stream Intervals | ordered map of intervals, merge neighbors | touching (±1) merges too |
| 488 Zuma | memoized DFS on (board, hand) with collapse function | collapse cascades; prune duplicate hand orders |
| 3562 (also in C) | tree DP × knapsack | budget dimension |
| 2467/2477/... | (tree section) | — |

---

## Coverage sanity notes

- Problems appearing twice above (e.g. 1970, 2045, 1494) genuinely admit two canonical
  solutions — learn both, pick by constraints.
- Anything you meet that is NOT on this map: run the 4-step mental algorithm in
  `00-mind-framework.md`; it will land in one of these buckets.
