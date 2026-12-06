/* Explicit filename-to-pattern recommendations shared by C++, Java and Python. */
(function(){
const rows=String.raw`largest-subset-common-digit|013,087|Each number can belong to several digit groups; count membership once per digit per number, then take the largest group.
split-gold-chain-fairly|001,014|Removing one link and cutting creates two contiguous sums; express balance using prefix totals and look for the required removed weight on the appropriate side. Negative weights forbid ordinary sum windows.
split-gold-chain-all-pairs|001,014|Same balance equation as part 1, but report all compatible removal/cut pairs; retain indices and respect output-size lower bound.
max-sum-subarray-equal-endpoints|015,001|Equality of endpoint values restricts compatible starts; store the minimum prefix before each endpoint value, including the current index for singletons. Keep the earliest start on equal prefix sums and apply the stated global tie-break.
max-sum-subarray-equal-endpoints-o1-space|015,001|Same keyed-prefix insight but strict O(1) extra space rules out the general hash table. Discuss input mutation or slower scanning tradeoffs instead of assuming linear time.
pivot-after-removing-one-element|001,014|A pivot requires equal sums on either side; derive the needed removed value for each possible side using prefix and suffix balances.
apply-range-overwrite-queries|092,057|Later assignments override earlier ones, so process queries in reverse and skip already-painted positions; lazy assignment is an alternative. Additive difference arrays are not valid.
longest-increasing-contiguous-subarray|093|The word contiguous forces adjacent comparisons; extend the current increasing run or reset it, rather than LIS.
count-subarrays-target-sum|002|Exact sum over contiguous segments equals difference of prefixes. Count previous prefix-target values before inserting current.
online-target-sum-subarray-counting|002|The stream adds one ending position at a time; maintain running prefix and frequencies across calls.
find-top-k-distinct-elements|044,013|Deduplicate or count by value first; retain only K ranked distinct candidates rather than sorting all if K is small.
next-word-frequency-predictor|013,100|Group next-word counts by preceding context; apply ranking and stated tie-break on that group.
top-bottom-k-words|044,013|Frequency defines score, K limits output; use count map plus bounded heaps or sorting.
build-validation-string-checksums|003,088|Disjoint fixed-size character blocks each need an alphabet-index sum modulo validation length; reset aggregate at each block.
minimum-window-substring|004,013|Shortest contiguous window containing required multiplicities: expand until all are met, record while valid and shrink until invalid.
min-rooms-needed|039|Minimum rooms equals peak simultaneous active intervals; sort +1/-1 events or release finished rooms in a heap.
min-cars-for-rental-requests|039|One car per active rental, so concurrency is the lower bound and a greedy allocation meets it.
assign-rental-requests-to-cars|041,039|Need actual car IDs, not only peak overlap; track busy and free resources ordered by the required tie rule.
min-servers-cyclic-tasks|039|Each task has a real start and end, including beyond midnight; sweep half-open intervals on an unwrapped timeline.
min-boards-cover-roof-holes|073|Represent each hole as edge between its row and column. Choosing whole rows/columns is bipartite vertex cover; König reduces minimum size to maximum matching.
min-deletions-avoid-overlap-first-k|043,013|First K of list1 form a forbidden set. Scan list2 in order, delete forbidden values until K allowed items remain; this is not interval scheduling.
simulate-room-assignments-scheduled-meetings|041,018|Assignments depend on time and room availability; release completed meetings and choose the eligible resource per tie rule.
assign-meetings-to-rooms-with-delays|041,039|When no room is free, delay to earliest finishing room and preserve duration; free IDs and busy end times need different ordering.
servers-for-daily-recurring-jobs|039|Recurring intervals can overlap across day boundaries; normalize periodic events and account for any full-day occupancy.
simulate-inplace-cellular-state|009,087|All cells must read the original generation and use constant extra space; encode old/new bits separately.
shortest-relationship-path-bfs|061|Every relationship edge counts one hop; BFS finds shortest distance and parent pointers reconstruct a path.
word-exists-in-graph|050,062|A path must match the next letter and obey reuse constraints; DFS state includes position in word and path-local visited when required.
recommend-topk-movies-similarity-graph|061,044|Primary ranking is graph distance, found by BFS layers; rank eligible movies within distance using rating and tie rules.
shortest-queue-few-calls|020,043|Queue length is hidden and only polling is allowed. Probe in rounds or stop probing when a known best bound rules a queue out.
count-building-communities-grid|062|A community is a connected region; start one flood fill for each unseen eligible cell.
count-communities-streamed-grid|103,070|Only rows arrive at a time; keep frontier component labels, merge neighbor labels, finalize components that cannot reconnect.
distance-to-nearest-taxi-grid|063|Nearest of many taxi sources with unit moves: initialize all taxis at distance zero and expand once.
clone-graph|076,062|A cycle or shared neighbor must refer to the same clone, so register original→copy before traversing.
reachability-weighted-graph|110,062|Reachability does not inherently require optimizing weight; filter eligible edges if the statement imposes a weight threshold, then traverse.
shortest-distance-source-target|064,061|For nonnegative weighted distances use Dijkstra; if every edge has the same unit cost, BFS suffices.
shortest-path-through-required-node|096,064|A mandatory intermediate node suggests composing distances to and from it; verify direction and any path simplicity requirement.
earliest-fully-connected-time|071,070|Friend AND unfriend events can change components in both directions; a merge-only DSU cannot undo edges.
find-max-envelope-nesting|078|Strict 2D nesting becomes a chain after sorting one dimension; sort equal-width heights descending before strict LIS.
determine-reporting-relationships|054,070|Manager chains imply ancestry; peer relations form equivalence groups sharing a manager. Maintain both relationships, not just connectivity.
implement-lru-cache|016|Fast get/put and least-recent eviction require hash lookup plus a doubly linked recency list.
detect-remove-matched-words-stream|108,031|Incoming characters may finish a match; keep suffix-matching state and restore it when characters are removed.
compute-turnstile-crossing-times|018|Sorted arrivals, previous-direction priority, two FIFO queues, and idle jumps encode the state machine.
decompress-nested-repeats|026,031|Nested bracket scopes store outer text and repeat count; pop at closing bracket and expand.
every-subsequence-is-dictionary-word|049,013|Every distinct noncontiguous subsequence must be checked; enumerate/prune with dictionary membership, considering exponential output.
every-subsequence-rearranged-dictionary-word|049,013|Order becomes irrelevant only for dictionary matching; canonicalize by character-count signature after subsequence generation.
determine-features-can-be-enabled|069,086|Dependencies are recursive and cycles or missing definitions invalidate eligibility; memoize DFS status with runtime filters.
text-wrapping-count-rendered-lines|026,043|Line width and token boundaries define a sequential packing simulation; check exact wrapping rules before greedy fit.
string-formatting-request-tracking|026,018,013|Multiple tasks need separate patterns: token normalization for formatting, event/key state for request tracking.
next-closest-time|105,026|Allowed digits give small candidate space; enumerate valid clock times and choose smallest positive circular difference.
cheapest-common-ancestor|054|Find all common ancestors, then minimize price with deepest tie-break. Ordinary LCA alone cannot answer minimum price.
linked-list-odd-or-even-length|030|Advance two nodes at a time; null versus one remaining node reveals parity.
validate-parent-array-forms-tree|107,062|Require valid parent indices, exactly one root and full acyclic connectivity; one root alone is insufficient.
distance-sum-from-every-tree-node|055|All roots need aggregate distances; subtree counts let one answer transfer across each edge in O(1).
right-side-view-binary-tree|053|Output one node per depth: BFS last in level or right-first DFS first at depth.
determine-whether-two-nodes-related|054|Relationship is about ancestor/descendant paths, not merely being in the same tree; use parent chains or entry/exit times.
maximize-coins-tokens-jumping|077|Fixed legal jumps imply transitions between ordered positions; define best attainable value and unreachable state.
maximize-sum-no-adjacent|077|At each index take current plus best two back, or skip; optimal substructure replaces exponential subsets.
optimize-01-to-bounded-knapsack|079,106|Capacity and limited multiplicity determine knapsack state; bounded copies can be split or optimized, not simply reused forever.
count-smaller-elements-to-right|058,091|Scanning right-to-left gives a dynamic frequency distribution; query ranks strictly smaller before insert, or merge-count inversions.
min-threshold-enabling-grid-path|036,061|Increasing allowed threshold only adds reachable cells; binary search first feasible value using BFS.
minimize-max-height-grid-path|065,036|Objective is maximum terrain height along route, not sum; minimax relaxation or monotone reachability threshold.
cut-cake-equal-areas|042,036|Area below a cut is monotone; integrate or search for half total, honoring geometry and precision.
balanced-cut-nonoverlap-squares|042,036|Nonoverlapping squares contribute linearly within each active vertical strip; find half cumulative area.
balanced-cut-overlap-squares-union-area|042,057|Overlaps must count once; sweep horizontal strips and maintain union length of active x intervals.
balanced-cut-nonoverlap-rectangles|042,036|Area below cut sums independent rectangle contributions; monotone cumulative area locates balance.
smallest-valid-3x3-block-matrix|009|Blocks are aligned and nonoverlapping; inspect each 3x3 once, reject forbidden cells and compare representative minima.
topk-points-by-frequency-distance-tiebreak|044,013|Aggregate duplicate points, then rank by frequency and distance tie-break with a consistent comparator.
top-k-subset-sums-descending|045,044|Start from maximum achievable sum; use an ordered frontier of losses/exclusions rather than enumerate 2^n subsets.
shortest-subarray-k-distinct|004,013|At least K distinct is monotone under expansion; shrink while still meeting K and track shortest valid window.
k-pairs-smallest-sums|045|Each row of sums from sorted arrays is sorted; merge row heads using min heap.
sliding-window-average-excluding-top-k|047,003|Moving window requires deletions and ranked exclusion; maintain top K and sum of the rest with rebalancing.
median-of-merged-rle-arrays|099,006|Sorted run-length entries encode many equal values; merge by value and skip whole run counts to locate middle ranks.
reconstruct-array-from-doubled-shuffle|094,013|Each original x consumes one x and one 2x; process in safe magnitude order and special-case zeros.
kth-largest-element-in-stream|044|Only K largest values need retention; min heap root is kth largest once K values exist.
time-based-key-value-store|017,035|Query asks closest timestamp, not just floor; lower_bound and compare neighboring timestamps, tie earlier, replace duplicate timestamp.
waitlist-apis|022,057|Earliest active party satisfying size threshold plus deletion needs join order and indexed size feasibility.
batched-undo-redo-document-properties|019|Batch edits must reverse to prior document and redo to final state; store old/new values and presence.
compact-batch-change-records|019,013|Repeated edits to one key compress to first old value and final new value; preserve first-touch order.
compressed-vector-dot-product|020,006|Only common nonzero indices contribute; merge sparse sorted entries or probe smaller map.
rolling-hit-counter-api|021|Only events within a rolling time horizon count; expire out-of-window timestamps or use time buckets.
logger-top-k-messages|044,013,035|Filter timestamps to query interval, count messages, rank top K with lexical ties.
iterator-merging-lists-filtering|020,045|A lazy interface should advance only required underlying iterators, merging/filtering according to stated order.
parity-alternation-range-queries|001,012|Mark each adjacent same-parity violation and prefix-count it; range alternates iff it contains no violation.
autocomplete-trie-topk|056,044|Prefix lookup narrows candidates to one trie subtree; top K ranking requires weight and lexical tie handling.
find-all-recipes-producible|069|Supplies and completed recipes unlock dependents; decrease unmet counts and propagate ready recipes.
can-inventory-produce-recipe|069,086|Nested recipe DAG defines dependencies, but quantities consume inventory. Check reachable cycles and aggregate required amounts, not just availability.
find-feature-activation-order|069|Relative prerequisite constraints are a directed order; topological sorting detects impossibility and yields activation order.
signal-propagation-time|064|Nonnegative weighted directed edges require shortest distances; the last reached node determines propagation time.
decayed-power-levels-graph|063|Equal starting power decays one per hop; strongest source is nearest, so multi-source BFS then max(0,16-distance).
min-travel-time-optional-meeting-point|096,064|Compute distances from both starts and to destination; candidate meeting time uses max of simultaneous arrivals plus shared remaining travel.
shortest-paths-with-blocked-nodes|110,064|Blocked nodes define a restricted graph; exclude them before relaxation and pick BFS/Dijkstra by weights.
find-secret-word-match-count|051|Oracle score partitions candidate words; choose informative guesses and keep consistent candidates within query budget.
find-conflicting-pair-blackbox-run|051,036|PASS/FAIL iff both hidden tests present gives monotone subset behavior; divide candidates with controlled queries to isolate pair.
determine-winner-stack-merging-game|052,086|Perfect-play finite game: canonical multiset of stack height/color states, enumerate legal merges, memoize win/lose.
best-matching-binary-pattern-wildcards|027,026|Each rule uses glob-like star; check matching under priority order, with DP or proven wildcard matcher.
numbers-two-sum-of-squares-forms|088,006|Enumerate square pairs with canonical ordering and count distinct representations; avoid counting (a,b) and (b,a) twice.
order-statistics-xor-triplet|058,087,012|Two independent tasks: smaller-right uses ranks; XOR inequality simplifies via overlapping middle value and bit contribution/counting.
fair-split-two-color-necklace|004,090|Parity of each color is necessary; a circular contiguous segment containing half each color suggests monotone count window.
generate-all-subsets-with-duplicates|049|All subsets require enumeration; sort and skip duplicate choices at the same recursion depth.
stream-triplet-within-distance|059|Pairwise distance <= D is equivalent to max-min <= D; ordered neighbors near new insertion reveal candidate triples, then remove chosen values.
lis-adjacent-diff-at-most-k|106,078,057|LIS with bounded value gap requires best predecessor among values [x-k,x-1]; range-max tree answers efficiently.
merge-overlapping-screenshots|024,023|Overlap is suffix of first row-sequence matching prefix of second; use Z or prefix function over row tokens.
largest-single-color-rectangle|098,033|For each color, accumulate vertical heights of consecutive matching cells and solve largest histogram rectangle per row.
song-shuffler-no-repeat-k|109|Random eligibility excludes recent K songs; maintain recent history and eligible pool, and handle infeasibility.
random-tree-node-and-leaf|089,053|Uniform selection over traversed nodes or leaves can use reservoir sampling without storing all eligible objects.
knight-min-moves-infinite-blocked|061,110|Knight jumps have unit cost, so BFS gives shortest distance; infinite board with obstacles needs justified finite bound or termination proof.
oncall-rotation-coverage|039,059|Start/end events change active on-call names; output maximal constant-active segments with sorted membership.
bank-maximize-customers|097,001|Signed transactions make balance nonmonotone; for each start find first violating prefix via prefix sums and a justified range query.
sum-of-arithmetic-subarrays|093|Equal adjacent differences define arithmetic runs; extend and add per-ending contributions, verify requested lengths/sum convention.
guess-the-password|069|Fragments encode precedence edges on distinct characters; topological order reconstructs unique password.
odd-even-jump|086,059|Next destination determined by ordered suffix values with index ties; reverse DP alternates odd/even reachability.
lock-combinations-within-tolerance|090|A whole combination must satisfy all user positions OR all bypass positions (not a per-digit mix). Count the union of the two products, subtracting the product of per-position intersections.
flip-image-in-place-bitpacked|009,087,006|Reverse each row and invert bits in-place; symmetric indices and bit masks preserve unrelated packed bits.`;
const assignments=Object.fromEntries(rows.split('\n').map(l=>{let [stem,ids,reason]=l.split('|');return [stem,{ids:ids.split(',').map(n=>'P'+n),reason}]}));
window.AlgoPathPatternData.assignments=assignments;
})();
