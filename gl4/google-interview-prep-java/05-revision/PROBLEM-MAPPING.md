# Google L4 Problem Mapping — Patterns & Concepts

## How to Use This File
1. Find the problem you're working on
2. Look at its **Pattern** and **Guide** columns
3. Study that pattern guide BEFORE attempting the problem
4. After solving, verify your approach matches the pattern

---

## Arrays & Hashing

| Problem | Pattern | Guide |
|---------|---------|-------|
| Valid Sudoku | Hash set per row/col/box | `hash-design/` |
| First Missing Positive | Cyclic sort / index as hash | `hash-design/` |
| Find Players With Zero or One Losses | Hash map counting | `hash-design/` |
| Rearrange Array Elements by Sign | Two-pointer partition | `two-pointers/` |
| Sort an Array | Merge sort / quick sort | `math-bits/` |
| Subdomain Visit Count | Hash map aggregation | `hash-design/` |
| Find All Duplicates in an Array | Index as hash (mark negative) | `hash-design/` |
| Insert Delete GetRandom O(1) | Hash map + array swap trick | `hash-design/` |
| Top K Frequent Elements | Hash map + heap/bucket sort | `two-heaps/` |
| Group Shifted Strings | Hash map with key normalization | `hash-design/` |
| Product of Array Except Self | Prefix/suffix product | `prefix-sum/` |
| Rotate Array | Reverse trick | `two-pointers/` |
| Largest Number | Custom sort comparator | `strings/` |
| Longest Consecutive Sequence | Hash set + chain expansion | `hash-design/` |
| Set Matrix Zeroes | In-place marking (first row/col) | `matrix/` |

## Two Pointers

| Problem | Pattern | Guide |
|---------|---------|-------|
| Container With Most Water | Opposite direction | `two-pointers/` |
| 3Sum | Sort + two-pointer | `two-pointers/` |
| 3Sum Closest | Sort + two-pointer | `two-pointers/` |
| 4Sum | Nested + two-pointer | `two-pointers/` |
| Next Permutation | Find rightmost ascending pair | `math-bits/` |
| Sort Colors | Dutch National Flag (3 pointers) | `two-pointers/` |
| Remove Duplicates from Sorted Array II | Read-write pointer | `two-pointers/` |
| Two Sum II | Opposite direction | `two-pointers/` |
| Find the Duplicate Number | Fast-slow (Floyd's) | `two-pointers/` |
| String Compression | Read-write pointer | `two-pointers/` |
| Swap Adjacent in LR String | Two-pointer with constraints | `two-pointers/` |
| Interval List Intersections | Merge-style | `two-pointers/` |
| Move Pieces to Obtain a String | Two-pointer with direction check | `two-pointers/` |
| Trapping Rain Water | Opposite direction (leftMax/rightMax) | `two-pointers/` |

## Sliding Window

| Problem | Pattern | Guide |
|---------|---------|-------|
| Longest Substring Without Repeating | Variable window (no dup) | `sliding-window/` |
| Longest Non-Decreasing Subarray After Replacing One | Variable window | `sliding-window/` |
| Maximum Sum of Distinct Subarrays With Length K | Fixed window + hash set | `sliding-window/` |
| K Radius Subarray Averages | Fixed window | `sliding-window/` |
| Min Flips to Make Binary String Alternating | Circular + fixed window | `sliding-window/` |
| Frequency of Most Frequent Element | Sort + sliding window | `sliding-window/` |
| Minimum Operations to Reduce X to Zero | Inverse variable window | `sliding-window/` |
| Maximum Points from Cards | Inverse fixed window | `sliding-window/` |
| Number of Substrings Containing All Three | Variable + counting | `sliding-window/` |
| Max Consecutive Ones III | Variable (at most k) | `sliding-window/` |
| Longest Turbulent Subarray | Variable (alternating) | `sliding-window/` |
| Binary Subarrays With Sum | atMost(k) - atMost(k-1) | `sliding-window/` |
| Fruit Into Baskets | Variable (at most 2 distinct) | `sliding-window/` |
| Subarray Product Less Than K | Variable + counting | `sliding-window/` |
| Permutation in String | Fixed + frequency match | `sliding-window/` |
| Find All Anagrams in a String | Fixed + frequency match | `sliding-window/` |
| Longest Repeating Character Replacement | Variable (maxFreq trick) | `sliding-window/` |
| Minimum Size Subarray Sum | Variable (shortest valid) | `sliding-window/` |
| Subarrays with K Different Integers | atMost(K) - atMost(K-1) | `sliding-window/` |
| Sliding Window Median | Window + two multisets (TreeMap counts) | `two-heaps/` |
| Sliding Window Maximum | Monotonic deque | `monotonic-stack/` |
| Minimum Window Substring | Variable (shortest, char match) | `sliding-window/` |
| Substring with Concatenation of All Words | Multi-offset fixed | `sliding-window/` |
| Contains Duplicate III | Window + sorted set | `sliding-window/` |
| Maximum Number of Visible Points | Angles + circular window | `sliding-window/` |

## Binary Search

| Problem | Pattern | Guide |
|---------|---------|-------|
| Search in Rotated Sorted Array | Modified BS | `binary-search/` |
| Minimum K to Reduce Array | BS on answer | `binary-search/` |
| Separate Squares I | BS on answer | `binary-search/` |
| Find a Peak Element II | 2D peak finding | `binary-search/` |
| Minimum Number of Days to Make m Bouquets | BS on answer | `binary-search/` |
| Find the Smallest Divisor | BS on answer | `binary-search/` |
| Capacity To Ship Packages | BS on answer | `binary-search/` |
| Koko Eating Bananas | BS on answer | `binary-search/` |
| Peak Index in a Mountain Array | Modified BS | `binary-search/` |
| Find K Closest Elements | BS + two-pointer | `binary-search/` |
| Single Element in a Sorted Array | BS on pairs | `binary-search/` |
| Random Pick with Weight | Prefix sum + BS | `binary-search/` |
| Search a 2D Matrix II | Staircase search | `binary-search/` |
| Find Peak Element | Slope-based BS | `binary-search/` |
| Find Minimum in Rotated Sorted Array | Rotation point | `binary-search/` |
| Search a 2D Matrix | 1D mapping | `binary-search/` |
| Find First and Last Position | Lower/upper bound | `binary-search/` |
| Split Array Largest Sum | BS on answer | `binary-search/` |
| Find in Mountain Array | Peak + two BS | `binary-search/` |
| Minimum Number of Operations to Make Array Continuous | Sort + BS | `binary-search/` |
| Find Minimum in Rotated Sorted Array II | With duplicates | `binary-search/` |
| Median of Two Sorted Arrays | BS on partition | `binary-search/` |
| Kth Smallest Product of Two Sorted Arrays | BS on value | `binary-search/` |

## Monotonic Stack

| Problem | Pattern | Guide |
|---------|---------|-------|
| Sum of Subarray Minimums | Contribution technique | `monotonic-stack/` |
| Online Stock Span | PGE span | `monotonic-stack/` |
| Car Fleet | Time-based merging | `monotonic-stack/` |
| Daily Temperatures | NGE distance | `monotonic-stack/` |
| Asteroid Collision | Stack simulation | `monotonic-stack/` |
| Next Greater Element II | Circular + decreasing stack | `monotonic-stack/` |
| 132 Pattern | Decreasing stack R→L | `monotonic-stack/` |
| Remove K Digits | Greedy increasing stack | `monotonic-stack/` |
| Remove Duplicate Letters | Greedy + constraints | `monotonic-stack/` |
| Maximum Width Ramp | Decreasing stack + reverse scan | `monotonic-stack/` |
| Score of Parentheses | Stack + multiplier | `monotonic-stack/` |
| Number of Visible People in a Queue | Decreasing stack counting | `monotonic-stack/` |
| Shortest Subarray with Sum at Least K | Prefix + monotonic deque | `monotonic-stack/` |
| Largest Rectangle in Histogram | PSE + NSE boundaries | `monotonic-stack/` |
| Maximal Rectangle | Histogram + 2D | `monotonic-stack/` |
| Robot Collisions | Stack simulation | `monotonic-stack/` |

## Stack (General)

| Problem | Pattern | Guide |
|---------|---------|-------|
| Simplify Path | Stack + split | `stack/` |
| Design a Stack With Increment Operation | Lazy increment | `stack/` |
| Minimum Add to Make Parentheses Valid | Counter/stack | `stack/` |
| Decode String | Nested stack | `stack/` |
| Min Stack | Auxiliary min tracking | `stack/` |
| Evaluate Reverse Polish Notation | Operator stack | `stack/` |
| Exclusive Time of Functions | Call stack simulation | `stack/` |
| Basic Calculator | Expression parsing | `stack/` |
| Basic Calculator II | Operator precedence | `stack/` |
| Basic Calculator III | Recursive descent | `stack/` |

## Linked Lists

| Problem | Pattern | Guide |
|---------|---------|-------|
| Add Two Numbers | Digit-by-digit with carry | `linked-lists/` |
| Remove Nth Node From End | Gap pointer | `linked-lists/` |
| Delete Nodes From Linked List Present in Array | Hash set + traverse | `linked-lists/` |
| Delete the Middle Node | Fast-slow | `linked-lists/` |
| Design Linked List | Implementation | `linked-lists/` |
| Add Two Numbers II | Stack / reverse | `linked-lists/` |
| Flatten Multilevel Doubly LL | DFS/stack | `linked-lists/` |
| Linked List Random Node | Reservoir sampling | `linked-lists/` |
| Odd Even Linked List | Split + merge | `linked-lists/` |
| Sort List | Merge sort | `linked-lists/` |
| Reorder List | Find mid + reverse + merge | `linked-lists/` |
| Linked List Cycle II | Floyd's cycle detection | `linked-lists/` |
| Copy List with Random Pointer | Hash map clone / interweave | `linked-lists/` |
| Reverse Linked List II | In-place reversal | `linked-lists/` |
| Partition List | Two-list partition | `linked-lists/` |
| Remove Duplicates from Sorted List II | Skip-ahead | `linked-lists/` |
| Rotate List | Length + reconnect | `linked-lists/` |
| Swap Nodes in Pairs | Pointer manipulation | `linked-lists/` |
| Reverse Nodes in k-Group | k-group reversal | `linked-lists/` |
| Merge k Sorted Lists | K-way heap | `two-heaps/` |

## Trees

| Problem | Pattern | Guide |
|---------|---------|-------|
| Unique Binary Search Trees II | Catalan / recursive generate | `trees/` |
| LCA of a Binary Tree III | Two-pointer on parents | `trees/` |
| Time Needed to Inform All Employees | DFS/BFS on tree | `trees/` |
| Maximum Product of Splitted Binary Tree | Subtree sums | `trees/` |
| Delete Leaves With a Given Value | Postorder pruning | `trees/` |
| Maximum Level Sum | BFS levels | `trees/` |
| LCA of Deepest Leaves | Bottom-up depth | `trees/` |
| Delete Nodes And Return Forest | Postorder + set | `trees/` |
| Construct BST from Preorder | Stack / recursion | `trees/` |
| All Nodes Distance K | Parent map + BFS | `trees/` |
| Maximum Width of Binary Tree | BFS + indexing | `trees/` |
| Path Sum III | Prefix sum on path | `trees/` |
| House Robber III | Tree DP | `trees/` |
| Lowest Common Ancestor | Bottom-up | `trees/` |
| Serialize and Deserialize | Preorder/BFS encoding | `trees/` |
| Binary Tree Maximum Path Sum | Bottom-up + global | `trees/` |
| Sum of Distances in Tree | Rerooting | `trees/` |
| Maximum Sum BST in Binary Tree | Tree DP + BST validation | `trees/` |
| Vertical Order Traversal | BFS + coordinates | `trees/` |
| Maximum Number of K-Divisible Components | Tree DP | `trees/` |

## Graphs

| Problem | Pattern | Guide |
|---------|---------|-------|
| Number of Islands | BFS/DFS flood fill | `graphs/` |
| Clone Graph | DFS + hashmap | `graphs/` |
| Course Schedule / II | Topological sort | `graphs/` |
| Pacific Atlantic Water Flow | Multi-source DFS | `graphs/` |
| Accounts Merge | Union-Find / DFS | `graphs/` |
| Network Delay Time | Dijkstra | `graphs/` |
| Cheapest Flights Within K Stops | Bellman-Ford | `graphs/` |
| Shortest Path in Binary Matrix | BFS | `graphs/` |
| Rotting Oranges | Multi-source BFS | `graphs/` |
| Shortest Bridge | DFS + BFS | `graphs/` |
| Is Graph Bipartite? | BFS coloring | `graphs/` |
| Find Eventual Safe States | Reverse topo / DFS | `graphs/` |
| Making A Large Island | Union-Find | `graphs/` |
| Critical Connections | Tarjan's bridges | `graphs/` |
| Swim in Rising Water | Dijkstra-like | `graphs/` |
| Longest Increasing Path in Matrix | DFS + memo (topo) | `graphs/` |
| Alien Dictionary | Topological sort | `graphs/` |
| Min Cost to Connect All Points | Kruskal's MST | `graphs/` |
| Path With Minimum Effort | Dijkstra | `graphs/` |
| Find All People With Secret | Union-Find with time | `graphs/` |
| Bus Routes | BFS on routes | `graphs/` |
| Find the Safest Path | Multi-source BFS + BS | `graphs/` |
| Number of Ways to Arrive at Destination | Dijkstra + counting | `graphs/` |
| Last Day Where You Can Still Cross | Binary search + BFS/UF | `graphs/` |
| Minimum Cost Valid Path | 0-1 BFS | `graphs/` |

## Dynamic Programming

| Problem | Pattern | Guide |
|---------|---------|-------|
| House Robber / II | Linear DP | `dynamic-programming/02` |
| Maximum Product Subarray | Linear (track min/max) | `dynamic-programming/02` |
| Longest Increasing Subsequence | LIS | `dynamic-programming/02` |
| Coin Change / II | Unbounded knapsack | `dynamic-programming/05` |
| Word Break / II | Linear DP + backtrack | `dynamic-programming/02` |
| Edit Distance | Two-sequence DP | `dynamic-programming/04` |
| Longest Common Subsequence | Two-sequence DP | `dynamic-programming/04` |
| Interleaving String | Two-sequence DP | `dynamic-programming/04` |
| Unique Paths / II | Grid DP | `dynamic-programming/03` |
| Minimum Path Sum | Grid DP | `dynamic-programming/03` |
| Triangle | Grid DP | `dynamic-programming/03` |
| Best Time to Buy and Sell Stock (all variants) | State machine DP | `dynamic-programming/10` |
| Target Sum | 0/1 Knapsack | `dynamic-programming/05` |
| Partition Equal Subset Sum | 0/1 Knapsack | `dynamic-programming/05` |
| Longest Palindromic Subsequence | Interval/two-seq DP | `dynamic-programming/06` |
| Longest Palindromic Substring | Expand from center / DP | `dynamic-programming/06` |
| Burst Balloons | Interval DP | `dynamic-programming/06` |
| Maximum Profit in Job Scheduling | Sort + BS + DP | `dynamic-programming/02` |
| Regular Expression Matching | Two-sequence DP | `dynamic-programming/04` |
| Wildcard Matching | Two-sequence DP | `dynamic-programming/04` |
| Distinct Subsequences | Two-sequence DP | `dynamic-programming/04` |
| Scramble String | 3D interval DP | `dynamic-programming/06` |
| Russian Doll Envelopes | Sort + LIS | `dynamic-programming/12` |
| Minimum Cost to Cut a Stick | Interval DP | `dynamic-programming/06` |
| Race Car | BFS/DP | `dynamic-programming/11` |
| Tallest Billboard | Meet-in-middle / DP | `dynamic-programming/05` |
| Odd Even Jump | Sort + DP | `dynamic-programming/02` |
| Maximum Students Taking Exam | Bitmask DP | `dynamic-programming/08` |
| Number of Ways to Paint N × 3 | State machine DP | `dynamic-programming/10` |
| Maximum Running Time of N Computers | Binary search + greedy | `binary-search/` |
| Predict the Winner | Game DP (minimax) | `dynamic-programming/13` |
| Champagne Tower | Simulation DP | `dynamic-programming/03` |
| Knight Probability in Chessboard | Grid DP | `dynamic-programming/03` |
| Count Square Submatrices | Grid DP | `dynamic-programming/03` |
| Maximal Square | Grid DP | `dynamic-programming/03` |

## Backtracking

| Problem | Pattern | Guide |
|---------|---------|-------|
| Letter Combinations of a Phone Number | Generate combinations | `backtracking/` |
| k-th Lexicographical Happy String | Backtrack with pruning | `backtracking/` |
| Partition to K Equal Sum Subsets | Backtrack + bitmask | `backtracking/` |
| Android Unlock Patterns | Backtrack with constraints | `backtracking/` |
| Combination Sum III | Fixed-size combinations | `backtracking/` |
| Palindrome Partitioning | Partition + palindrome check | `backtracking/` |
| Subsets / II | Power set generation | `backtracking/` |
| Word Search / II | Grid DFS + trie | `backtracking/` |
| Combinations | C(n,k) generation | `backtracking/` |
| Permutations / II | Permutation generation | `backtracking/` |
| Combination Sum / II | Unbounded/bounded combos | `backtracking/` |
| Generate Parentheses | Constrained generation | `backtracking/` |
| Unique Paths III | Grid backtrack (visit all) | `backtracking/` |
| Remove Invalid Parentheses | BFS/backtrack min removal | `backtracking/` |
| Expression Add Operators | Backtrack with math state | `backtracking/` |
| N-Queens | Constraint propagation | `backtracking/` |
| Sudoku Solver | Constraint propagation | `backtracking/` |
| Word Break II | DP + backtrack reconstruction | `backtracking/` |
| Permutation Sequence | Math (factorial numbering) | `math-bits/` |

## Greedy & Intervals

| Problem | Pattern | Guide |
|---------|---------|-------|
| Jump Game / II | Greedy forward reach | `greedy/` |
| Maximum Subarray | Kadane's algorithm | `greedy/` |
| Gas Station | Circular greedy | `greedy/` |
| Increasing Triplet Subsequence | Greedy tracking | `greedy/` |
| Task Scheduler | Greedy frequency | `greedy/` |
| Reorganize String | Greedy frequency + heap | `greedy/` |
| Longest Happy String | Greedy + heap | `greedy/` |
| Minimize Maximum Pair Sum | Sort + pair greedy | `greedy/` |
| Merge Intervals | Sort + sweep | `greedy/` |
| Insert Interval | Interval merge | `greedy/` |
| Non-overlapping Intervals | Interval scheduling | `greedy/` |
| Minimum Arrows to Burst Balloons | Interval greedy | `greedy/` |
| Queue Reconstruction by Height | Sort + insert | `greedy/` |
| Meeting Rooms II | Sweep line / heap | `greedy/` |
| Meeting Scheduler | Two-pointer on intervals | `greedy/` |
| Car Pooling | Difference array / sweep | `greedy/` |
| The Latest Time to Catch a Bus | Greedy simulation | `greedy/` |
| Divide Array in Sets of K Consecutive | Greedy + hash map | `greedy/` |
| Candy | Two-pass greedy | `greedy/` |
| Set Intersection Size At Least Two | Greedy interval | `greedy/` |
| Minimum Time to Complete All Tasks | Greedy + sweep | `greedy/` |

## Math & Bit Manipulation

| Problem | Pattern | Guide |
|---------|---------|-------|
| Reverse Integer | Digit extraction | `math-bits/` |
| Pow(x, n) | Fast exponentiation | `math-bits/` |
| Divide Two Integers | Bit shifting division | `math-bits/` |
| Fraction to Recurring Decimal | Long division simulation | `math-bits/` |
| Count Primes | Sieve of Eratosthenes | `math-bits/` |
| Factorial Trailing Zeroes | Count factors of 5 | `math-bits/` |
| Sum of Two Integers | Bit manipulation (carry) | `math-bits/` |
| Single Number II | Bit counting | `math-bits/` |
| Majority Element II | Boyer-Moore voting | `math-bits/` |
| Rectangle Area | Geometry overlap | `math-bits/` |
| Bulb Switcher | Math (perfect squares) | `math-bits/` |
| Nth Digit | Math sequence | `math-bits/` |
| Sum of Square Numbers | Two-pointer + sqrt | `math-bits/` |
| Smallest Integer Divisible by K | Modular arithmetic | `math-bits/` |
| Four Divisors | Factorization | `math-bits/` |
| Steps to Reduce Binary Number | Simulation | `math-bits/` |
| The kth Factor of n | Factorization | `math-bits/` |
| Concatenation of Consecutive Binary | Bit shifting | `math-bits/` |
| Count Good Numbers | Modular exponentiation | `math-bits/` |
| Strictly Palindromic Number | Math proof (always false) | `math-bits/` |
| Alice and Bob Playing Flower Game | Math parity | `math-bits/` |
| Number of Digit One | Digit DP / math | `math-bits/` |

## Strings

| Problem | Pattern | Guide |
|---------|---------|-------|
| String to Integer (atoi) | State machine parsing | `strings/` |
| Integer to Roman | Greedy mapping | `strings/` |
| Count and Say | Iterative generation | `strings/` |
| Multiply Strings | Grade-school multiplication | `strings/` |
| Reverse Words in a String | Reverse + trim | `strings/` |
| Encode and Decode Strings | Length-prefix encoding | `strings/` |
| Longest Absolute File Path | Stack + parsing | `strings/` |
| Longest Substring with At Least K | Enumerate distinct + window | `strings/` |
| Sort Characters By Frequency | Bucket sort | `strings/` |
| Find and Replace Pattern | Isomorphism check | `strings/` |
| Find And Replace in String | Sort + offset tracking | `strings/` |
| Invalid Transactions | Hash map + brute force | `strings/` |
| Determine if Two Strings Are Close | Frequency matching | `strings/` |
| Check If String Contains All Binary Codes | Hash set / sliding window | `strings/` |
| Sum of Beauty of All Substrings | Enumerate + freq tracking | `strings/` |
| Group Anagrams | Sort key / char count key | `strings/` |
| Zigzag Conversion | Row simulation | `strings/` |
| Longest Duplicate Substring | Binary search + Rabin-Karp | `strings/` |
| Shortest Palindrome | KMP / string hashing | `strings/` |
| Text Justification | Greedy line packing | `strings/` |
| Integer to English Words | Recursive grouping | `strings/` |
| Word Ladder / II | BFS + backtrack | `graphs/` |
| Special Binary String | Recursion + sorting | `strings/` |

## Heap / Priority Queue

| Problem | Pattern | Guide |
|---------|---------|-------|
| Kth Largest Element in Array | Quickselect / heap | `two-heaps/` |
| Process Tasks Using Servers | Two heaps scheduling | `two-heaps/` |
| Number of Orders in the Backlog | Heap simulation | `two-heaps/` |
| Maximum Number of Events | Sort + min-heap greedy | `two-heaps/` |
| Top K Frequent Words | Heap | `two-heaps/` |
| Find K Pairs with Smallest Sums | K-way heap | `two-heaps/` |
| Meeting Rooms II | Min-heap for end times | `two-heaps/` |
| Meeting Rooms III | Two heaps (free/busy) | `two-heaps/` |
| Minimum Number of Refueling Stops | Greedy + max-heap | `two-heaps/` |
| Find Median from Data Stream | Two heaps | `two-heaps/` |
| The Skyline Problem | Event sweep + multiset (TreeMap counts) | `two-heaps/` |
| Employee Free Time | Sweep line + merge | `two-heaps/` |

## Design

| Problem | Pattern | Guide |
|---------|---------|-------|
| LRU Cache | Hash map + doubly linked list | `hash-design/` |
| LFU Cache | Hash maps + frequency lists | `hash-design/` |
| Design Auction System | Priority queue + hash map | `hash-design/` |
| Simple Bank System | Array + validation | `hash-design/` |
| Design A Leaderboard | Hash map + sorted structure | `hash-design/` |
| Time Based Key-Value Store | Hash map + binary search | `hash-design/` |
| RLE Iterator | Iterator with state | `hash-design/` |
| My Calendar I / II | Interval tracking | `hash-design/` |
| Design Circular Queue | Array + pointers | `hash-design/` |
| Design Hit Counter | Queue / circular buffer | `hash-design/` |
| Design Twitter | Hash map + heap merge | `hash-design/` |
| Design a Text Editor | Stack / linked list | `hash-design/` |
| Range Module | Ordered map / segment tree | `hash-design/` |
| Design Search Autocomplete System | Trie + ranking | `tries/` |

## Matrix

| Problem | Pattern | Guide |
|---------|---------|-------|
| Rotate Image | Layer-by-layer / transpose+reverse | `matrix/` |
| Spiral Matrix / II | Direction simulation | `matrix/` |
| Diagonal Traverse | Diagonal iteration | `matrix/` |
| Set Matrix Zeroes | In-place marking | `matrix/` |
| Max Increase to Keep City Skyline | Row/col max constraint | `matrix/` |
| Detect Squares | Hash map geometry | `matrix/` |
| Largest Magic Square | Prefix sums 2D | `matrix/` |
| Largest Submatrix With Rearrangements | Sort columns + greedy | `matrix/` |
| Maximum Side Length of a Square ≤ Threshold | 2D prefix + BS | `matrix/` |
| Minimum Area Rectangle | Hash set geometry | `matrix/` |
| Count Unguarded Cells in the Grid | Simulation | `matrix/` |
| Walking Robot Simulation | Set + simulation | `matrix/` |
| Rectangle Area II | Sweep line + intervals | `matrix/` |
| Trapping Rain Water II | BFS + min-heap | `two-heaps/` |

## Prefix Sum

| Problem | Pattern | Guide |
|---------|---------|-------|
| Range Sum Query 2D - Immutable | 2D prefix sum | `prefix-sum/` |
| Subarray Sum Equals K | Prefix + hashmap | `prefix-sum/` |
| Subarray Sums Divisible by K | Prefix mod + hashmap | `prefix-sum/` |
| Contiguous Array | Transform + prefix | `prefix-sum/` |
| Make Sum Divisible by P | Prefix mod + hashmap | `prefix-sum/` |
| Minimum Penalty for a Shop | Prefix/suffix counting | `prefix-sum/` |
| Maximum Good Subarray Sum | Prefix + hash map | `prefix-sum/` |
| Maximum Subarray Sum With Length Divisible by K | Prefix + modular | `prefix-sum/` |
| Count Submatrices ≤ K | 2D prefix | `prefix-sum/` |
| Taking Maximum Energy From Mystic Dungeon | Prefix/suffix with step | `prefix-sum/` |

## Trie

| Problem | Pattern | Guide |
|---------|---------|-------|
| Implement Trie | Basic trie | `tries/` |
| Maximum XOR of Two Numbers | XOR trie | `tries/` |
| Design Search Autocomplete System | Trie + ranking | `tries/` |
| K-th Smallest in Lexicographical Order | Virtual trie counting | `tries/` |

## Hard / Special Categories

| Problem | Pattern | Guide |
|---------|---------|-------|
| Count of Smaller Numbers After Self | Merge sort / BIT | `binary-search/` |
| Reverse Pairs | Merge sort | `binary-search/` |
| Max Points on a Line | Math (slope counting) | `math-bits/` |
| Guess the Word | Interactive + minimax | `backtracking/` |
| Optimal Account Balancing | Bitmask DP / backtracking | `dynamic-programming/08` |
| Longest Valid Parentheses | Stack / DP | `stack/` |
| Number of Islands II | Online Union-Find | `graphs/` |
| Minimum Moves to Move a Box | BFS + BFS (nested) | `graphs/` |
| Lexicographically Smallest Generated String | Greedy + constraint propagation | `strings/` |
