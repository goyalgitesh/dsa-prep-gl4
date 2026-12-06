# Visual learning audit

Each lab has a separately written invariant shown next to its diagram. This source-level review inspected frame notes and states; it does not certify every browser-rendered frame or learner comprehension. The most misleading cases were corrected: stack intermediate states, linked-list pointers, windows and cooperating graph containers. Further review must examine micro-steps and graph labeling in a real browser.

| Lab | Learning invariant | Existing final step to inspect |
|---|---|---|
| prefix-sum | Subtract prefix totals at the two range boundaries; never scan the interior again. | Sum of indices 1 through 3 = prefix[4] − prefix[1] = 8 − 2 = 6. |
| two-pointers | Sorted order lets each comparison eliminate an endpoint and all pairs involving it. | 1 + 9 = 10 = target. Found! |
| sliding-window | After filling k cells, add one incoming value and subtract one outgoing value. | Add 2, remove 5, compare with best. |
| variable-window | The window is unique after repair; move left until the duplicate disappears. | Window is valid. Best length = 4. |
| matrix | Shrink each of the four boundaries after traversing it; do not visit any cell twice. | Visit (1,1) → 5 |
| hash-design | Look up the complement among earlier indices before inserting the current index. | Found complement 2 at index 1. |
| string-matching | A mismatch reuses a shorter known matching border rather than restarting comparisons. | Record pi[5] = 0. |
| linked-lists | prev heads the reversed prefix; cur heads the untouched suffix. Save next before rewiring. | Reverse node 3 → 2, then advance. |
| monotonic-stack | Pending indices have non-increasing values; a greater arrival resolves smaller stack tops. | Remaining indices have no greater element to the right. |
| stack | Only the most recent unmatched opening bracket can match the current closing bracket. | Stack is empty; every opening bracket was matched. |
| binary-search | The first true boundary remains between low and high; the indices still to examine are [low,high). | low = high = 3. First index ≥ 7 is 3. |
| intervals | The merged output is sorted and disjoint; only its last interval can overlap the next input. | Overlap: extend the last end. |
| greedy | The earliest finishing compatible interval leaves the most room for later choices. | Accept [6,8]; next start must be ≥ 8. |
| heaps | The root is the smallest retained top-K value; reject arrivals that cannot improve it. | Replace root 7 with 8 and sift down. |
| two-heaps | Lower values are ≤ upper values and the halves differ in size by at most one. | Insert 9, rebalance halves, then read heap roots (shown sorted for clarity). |
| backtracking | One decision per recursion level; undo the choice before exploring its sibling. | Emit subset []. |
| trees | Visit left subtree, then node, then right subtree; only a BST guarantees sorted output. | Visit 7. |
| tries | Each edge consumes a character; a terminal mark distinguishes a word from a mere prefix. | Follow r; word car exists. |
| segment-tree | Fully covered nodes contribute their stored aggregate; disjoint nodes contribute nothing. | Combine 4 + 1 = 5. |
| bfs | FIFO order processes nondecreasing hop distances; mark a vertex on enqueue. | Expand F. No unvisited neighbors. |
| dfs | The call stack is the active path; mark visited before descending into a neighbor. | Return from A. |
| shortest-path | For nonnegative weights, the smallest tentative distance is safe to finalize. | Finalize D. No improvements. |
| topological-sort | Only zero-indegree vertices are eligible; removing one reduces its neighbors’ dependencies. | Remove D and reduce its outgoing neighbors’ indegree. |
| union-find | A root identifies a component; compression changes parent links but not membership. | 0 and 3 already share a root. |
| linear-dp | Skip this item or take it together with the best compatible earlier prefix. | dp[5] = max(skip 11, take 12) = 12. |
| grid-dp | Each cell adds the path counts from its top and left neighbors; the start has one path. | dp[2][3] = 10. |
| knapsack | Read the smaller capacity before updating the larger one; descending order avoids reusing an item. | Item weight 4, value 5; dp[4] = max(4, 5). |
| two-sequence-dp | Matching characters extend the diagonal; otherwise choose the maximum of top and left. | Match c: diagonal + 1. |
| bit-manipulation | Equal values cancel under XOR; the accumulator represents all processed values. | 6 XOR 3 = 5. |
| math-bits | Replacing (a,b) by (b,a mod b) preserves common divisors. | b = 0, so gcd = 6. |
| reservoir-sampling | After t arrivals, every seen item has retention probability 1/t. | Example draw 2 from [0,3]; keep C. |
| difference-array | Start an increment at l and cancel it at r+1; prefix accumulation reconstructs values. | Return the first five reconstructed entries. |
| kadane | The best subarray ending here either restarts here or extends the previous ending. | max(-5, 6 + -5) = 1. |
| minimum-window-substring | The window is valid only when every required count is met; shrink while valid. | Remove B; now missing a required character. |
| sliding-window-maximum | Deque indices increase, values decrease; expire front and remove dominated tail. | Push 7; maximum = 7 |
| count-subarrays-target-sum | Query current prefix minus target before recording the current prefix. | Prefix 3; 1 earlier prefixes equal 1. |
| trapping-rain-water | The smaller of the two maximum boundary heights limits water. | Return total water. |
| implement-lru-cache | The map and list represent identical keys; list order tracks recency independently of lookup. | put(4,4) evicts key 1. |
| time-based-key-value-store | The latest eligible version is immediately before the upper bound of the query time. | Read predecessor index 1. |
| compressed-vector-dot-product | Only matching indices contribute; advance the smaller unmatched index. | Index 4 matches. Add 3×7. |
| z-algorithm | Reuse the known Z-box and compare beyond its right boundary only as needed. | Z[6] = 0; box [4,6]. |
| rolling-hash | Remove the leading contribution, shift, append; verify characters after a hash match. | Hash matches; verify actual digits. |
| decompress-nested-repeats | Save outer text and repeat count; on close restore context and append repeated inner text. | Second ]: repeat acc three times. |
| floyd-cycle | Slow moves one link, fast two; after meeting, reset one and move both equally to the entry. | Reset one pointer to 0; move both one edge. Meet at entry 1. |
| largest-rectangle | A shorter incoming bar establishes a right boundary; the remaining stack limits the left. | All positive bars have been evaluated. Largest rectangle area = 3. |
| palindrome-center | Expand only while endpoints match; test both single-character and between-character centers. | Return the longest palindrome: abba. |
| min-threshold-enabling-grid-path | Increasing the threshold only adds allowed cells; feasibility cannot turn false again. | Smallest feasible threshold is 3. |
| binary-search-answer | Larger capacity never requires more days; greedy packing tests each candidate. | First feasible capacity is 9. |
| sweep-line | Starts increment active intervals, ends decrement; process half-open ends before tied starts. | All meetings finish. Two rooms suffice. |
| balanced-cut-overlap-squares-union-area | Merge active x intervals within each strip so overlap contributes only once. | Half area lies in middle strip: 1+(3.5−2)/3=1.5. |
| k-pairs-smallest-sums | Each sorted row contributes its first unseen pair; pop the least row head. | Pop (1,6). Three pairs complete. |
| sliding-window-average-excluding-top-k | Excluded values must be the k largest; keep the sum of the remainder. | Return all averages. |
| permutations | The path uses each item at most once; restore unused items after recursion. | Undo A; explore B-root and C-root branches. |
| word-search | A path follows neighboring cells without reusing a cell in the same word. | Move left to D. Entire word matched. |
| fenwick-tree | Index i covers a suffix of length lowbit(i); prefix jumps cover disjoint blocks. | New prefix(3) is 3+8=11. |
| ordered-set-balanced-bst | Floor is the largest key ≤ query; ceiling is the smallest key ≥ query. | Smallest key ≥6 is 8. |
| distance-sum-from-every-tree-node | Rerooting brings subtree nodes one step closer and other nodes one step farther. | Move 1→2 or 1→3: each subtree size 1. 3+4−2=5. |
| autocomplete-trie-topk | Shared prefixes share paths; rank by current terminal weights, removing stale cached results. | Delete cart; remove stale entries. |
| lowest-common-ancestor | Return target hits upward; the first node combining both hits is their lowest common ancestor. | Node 5 sees both hits and becomes LCA. |
| bellman-ford | Relax edges repeatedly; a further reachable improvement after V−1 passes signals a negative cycle. | No further improvement, no reachable negative cycle. |
| floyd-warshall | Compare the previous path with the path through the newly permitted intermediate. | Improve A→C to 5. |
| kruskal | Process edges by increasing weight; reject those joining already connected vertices. | Add CD. All four connected. |
| prim | Choose the cheapest crossing edge between the visited tree and unvisited vertices. | Choose CD:4. |
| bipartite | Every edge must connect opposite colors; a same-color edge proves failure. | Edge B–C has equal colors. Not bipartite. |
| multi-source-bfs | Seed all sources at distance zero before exploring; first visit is nearest-source distance. | Remaining cells get distance 2. |
| clone-graph | Create one clone per original before recursing, so cycles cannot duplicate nodes. | Connect clone edges. |
| tarjan-scc | Low-link considers active ancestors; a root with low=discovery closes one SCC. | At A, low=disc. Pop C,B,A together. |
| bridges | A child subtree has no route back to an ancestor when low[child]>disc[parent]. | low(D)=3 > disc(C)=2, so C–D is a bridge. |
| coin-change | Choose the least reachable predecessor dp[x−coin]+1; unreachable amounts stay infinite. | Amount 6 uses coin 3 with dp[3]=1. |
| lis | tails stores smallest possible ending per length, not necessarily one actual subsequence. | Place 18 at lower_bound index 3. |
| lis-adjacent-diff-at-most-k | Extend only predecessors with value in [x−k,x−1]. | 15 has no previous value in [12,14]. Best remains 5. |
| odd-even-jump | Follow the precomputed target and switch parity; good states eventually reach the last index. | odd[1]=even[3]=false and odd[0]=even[2]=false. |
| interval-dp | Choosing the last balloon fixes its outside neighbors and separates two subproblems. | Full interval: last 3 gives 33, last 1 gives 9, last 5 gives 35. |
| bitmask-dp | The mask records used jobs; its population count determines the next worker. | From 01 add job1 cost4→7; from 10 add job0 cost2→3. |
| state-machine-dp | Cash and hold transitions read previous-day states; final cash is realized profit. | Price 5: sell; cash 6. |
| modular-exponentiation | result × base^e stays congruent to the original power. | Bit 1: result=3×4 mod 7=5; e=0. |
| sieve | Cross out multiples of each prime; unmarked integers remain candidates. | Unmarked values are prime. |
| bitmask-subsets | Each bit controls one element and each mask represents one unique subset. | Mask 111 selects all. |
| pattern-p005 | atMost(K−1) is a subset of atMost(K); subtract their counts. | Subtract windows with at most one distinct value. The remaining windows are [1,2], [2,1], and [1,2,1]. |
| pattern-p007 | The write prefix is stable, valid output; unread values are at or after read. | Read index 2: copy 2 into index 1; only the first two entries matter. |
| pattern-p009 | Keep the old generation in bit 0 while writing the next generation into bit 1. | Shift every cell right one bit to publish the new generation. |
| pattern-p010 | Add top and left prefix totals and subtract their shared area once. | The whole matrix uses the bottom-right prefix; the padded boundaries contribute zero. |
| pattern-p012 | Equal normalized prefix remainders imply a divisible range sum. | Read 5: remainder 0 matches both prior zero boundaries. |
| pattern-p013 | Equivalent words share a canonical signature and therefore one bucket. | tan sorts to ant, a different signature; produce two groups. |
| pattern-p015 | Keep the minimum prefix before a possible start separately for each endpoint key. | At the last 2, prefix after the end is 3; subtract the stored minimum 0. |
| pattern-p019 | Move reversible old/new records between undo and redo stacks. | Redo restores new value 2 and returns the operation to undo. |
| pattern-p021 | Expire only from the front of a monotone timestamp queue; left boundary is excluded. | Both remaining timestamps are inside the window. Return queue size 2. |
| pattern-p022 | An arrival-ordered index can skip subtrees whose minimum party size is too large. | After deletion, C is the earliest eligible party. |
| pattern-p027 | A star absorbs zero or more characters; literals consume exactly one matching character. | The trailing b matches the trailing b. Every character is consumed. |
| pattern-p037 | A valid median partition satisfies max(left)≤min(right) across both arrays. | There are three values total; the median is the maximum of the two left values. |
| pattern-p041 | The busy heap orders finish times; the free heap orders room IDs. | Meeting [2,4] has duration 2; delay until room 1 is free at 3, then reserve [3,5]. |
| pattern-p043 | Only allowed entries enter the output, in arrival order. | 3 is allowed. The required two choices are reached. |
| pattern-p048 | Partition around a pivot and keep only the region containing the target rank. | The pivot lands at zero-based rank 1, equal to the target rank. Return 3. |
| pattern-p051 | A candidate survives only if its predicted feedback equals the observed feedback. | Guess car; a full score 3 confirms the secret. |
| pattern-p052 | A state wins if any legal successor is losing for the next player. | State 3 can move to 1 or 2. Both are winning for the next player, so state 3 is losing. |
| pattern-p060 | Decompose k into powers of two and follow precomputed ancestor jumps. | Jump one more from depth 3 to depth 2. |
| pattern-p067 | Zero-cost improvements go to the deque front; one-cost improvements go to the back. | Pop B and relax C via a zero-cost edge. C improves to distance 0. |
| pattern-p075 | The visited key is (vertex, acquired-key state), not merely vertex. | Pass D with the key and reach G. |
| pattern-p085 | Remaining sum and tightness determine legal suffix digits. | Choose first digit 2. Tightness allows second digit at most 5; required 3 is valid. |
| pattern-p090 | The overlap is counted once in each set size; subtract it once. | Subtract the overlap once, leaving eight distinct elements. |
| pattern-p091 | Merge compares only the smallest remaining head of each sorted half. | Merge [3] with [1,2]. Choose 1, then 2, then append 3. |
| pattern-p092 | Process writes backward so the first assignment to a position is its final value. | Paint index 2 with 1; no unpainted cells remain. |
| pattern-p093 | An equal adjacent difference extends a run and adds one more ending slice. | Read 7. Two more slices end here: [3,5,7] and [1,3,5,7]. |
| pattern-p094 | Pair the smallest unmatched nonnegative value with its double and consume both counts. | Consume remaining 2 and 4. Counts are all zero; original array is [1,2]. |
| pattern-p095 | Compare taking a job plus its best compatible predecessor against skipping it. | The long job overlaps both others; taking it alone yields 8. Keep 9. |
| pattern-p096 | A mandatory waypoint splits a valid route into two independent shortest subpaths. | Return 3+4=7; direct cost 1 is not a valid candidate. |
| pattern-p097 | The first prefix above the threshold marks the first infeasible customer. | The prefix at index 3 exceeds 3. Stop before this customer. |
| pattern-p100 | Subtract each word’s first character modulo 26 to remove a cyclic shift. | az produces [0,25], a different canonical key. |
| pattern-p101 | Spend deletions on larger earlier digits when a smaller digit arrives. | Read 1: pop one 2, exhausting the budget. Append 1 and 9. |
| pattern-p102 | Removing two ends leaves one contiguous middle; maximize its length at the required sum. | Keep the longest valid middle and remove its complement. |
| pattern-p103 | Only components touching the current frontier can connect to a future row. | End of stream: finalize A. Both components are counted once. |
| pattern-p104 | Cumulative weights partition equally likely tickets into disjoint intervals. | Uniform tickets give selection probabilities proportional to the weights. |
| pattern-p105 | Prune invalid time prefixes; compare only valid times after the current time. | 19:39 is valid and the earliest later time; return it. |
| pattern-p107 | Check parent indices and unique root; traversal must reach all nodes without cycles. | All three nodes are reached once and no cycle is found. |
| pattern-p108 | Each retained character stores a matching state; popping a match restores the previous state. | Read b: full match ab. Pop both a and b; previous c restores state 0. |
| pattern-p109 | History and the eligible pool are disjoint; uniformly sample only eligible items. | Move B to recent history and restore A to eligibility. |
| pattern-p110 | Filter blocked vertices and their edges before traversing. | The queue empties with C unvisited. No valid route exists. |
| earliest-fully-connected-time | Only active friendships connect vertices; deletions can split components. | t=5 FRIEND(1,2). Recompute reachability: all four connected. |
| top-k-subset-sums-descending | Subtract minimum exclusions from the maximum sum; preserve multiplicity. | Pop either exclusion sum 3. Output 3, including multiplicity if later needed. |
| median-of-merged-rle-arrays | A run of count c covers c sorted ranks; skip the entire run at once. | Return (2+2)/2=2 without decompression. |
| find-all-recipes-producible | A recipe becomes ready only when all its requirements have been satisfied. | Produce sandwich. cake stays blocked by eggs. Return in original recipe order. |
| count-smaller-elements-to-right | The rank structure contains processed suffix elements; query strictly smaller ranks before insertion. | Read 5: query ranks1…2=2. Strictly smaller excludes equal ranks. |
| compute-turnstile-crossing-times | Serve FIFO within each direction; previous-second direction determines priority. | No waiting people: jump to t=5 and reset idle priority. Person 3 crosses. |
| largest-single-color-rectangle | Consecutive same-color column heights convert each row into a histogram. | Last row has no A. Repeat for B and C; neither exceeds 4. |
| minimize-max-height-grid-path | Path cost extends by max(previous cost, next height), not by addition. | Destination height 7 itself forces lower bound 7. Route through 1,2,3 reaches it with cost 7. |

| three-way-partition | Maintain four labeled regions and recheck the scan pointer after right-side swaps. | Empty unknown region implies sorted output. |
