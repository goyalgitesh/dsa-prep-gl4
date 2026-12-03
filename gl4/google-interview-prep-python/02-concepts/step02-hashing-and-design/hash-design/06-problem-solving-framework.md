# Problem-Solving Framework for Design Problems in Interviews

## The 5-Phase Approach

### Phase 1: Requirements Clarification (2-3 minutes)

**What to ask:**
- What operations are needed? (get exact method signatures)
- What are the time complexity requirements? (O(1) for everything? or some O(log n) acceptable?)
- What are the constraints? (data size, value ranges, call frequency)
- What edge cases should we handle? (empty state, duplicates, overflow)
- Is thread safety required?
- Is persistence needed?

**Template questions:**
```
"What operations does this need to support?"
"Are there specific time complexity targets for each operation?"
"What's the expected scale - how many items and how frequent are calls?"
"Should I handle concurrent access or can I assume single-threaded?"
```

**Do NOT skip this phase.** Interviewers want to see you clarify before coding.

### Phase 2: Data Structure Selection (3-5 minutes)

**Decision framework:**

```
Need O(1) lookup by key?           -> Hash Map
Need O(1) insert/delete + lookup?  -> Hash Map + Doubly Linked List
Need ordering?                     -> Ordered Map (std::map) or List
Need O(1) random access?           -> Array/Vector
Need O(1) min/max?                 -> Heap, or design-specific trick
Need O(1) random element?          -> Array + Hash Map (swap-with-last)
Need range queries?                -> Ordered Map, Segment Tree
Need frequency tracking?           -> Hash Map of frequency buckets
```

**Communicate your thinking:**
```
"The key insight is that we need O(1) lookup AND O(1) ordering, so a single 
data structure won't suffice. We need a hash map for the lookup combined with 
a doubly linked list for maintaining order."
```

### Phase 3: API Design (2-3 minutes)

Write the class skeleton with all method signatures before implementing:

```python
class MyDesign:
    def __init__(self, *args):  # constructor params
        # Data members
        # ...
        pass

    def operation1(self, *args):
        ...

    def operation2(self, *args):
        ...

    # ...
```

**State complexity targets clearly:**
```
"put() will be O(1) amortized, get() will be O(1), 
and our space is O(capacity)."
```

### Phase 4: Implementation (10-15 minutes)

**Order of implementation:**
1. Data members and constructor
2. Helper functions (if any)
3. Main operations, starting with the simplest
4. Edge cases handled inline

**Tips:**
- Write clean, readable code. Use meaningful variable names.
- Handle edge cases as you go (don't say "I'll handle that later")
- If stuck on a detail, state your approach and move on: "The exact logic here would check X, let me come back to the boundary case"

### Phase 5: Optimization & Discussion (3-5 minutes)

**Topics to proactively discuss:**
- Time/space complexity of each operation
- Tradeoffs you made and alternatives
- How it would scale
- Thread safety approach
- What you would change for a production system

---

## Time/Space Tradeoff Decision Framework

### The Core Question: Where to Spend Your Budget?

| Scenario | Recommendation |
|----------|---------------|
| Reads >> Writes | Pre-compute on write, O(1) on read |
| Writes >> Reads | Store raw data, compute on read |
| Both frequent | Cache results, invalidate on write |
| Memory is cheap | Duplicate data for faster access |
| Memory is tight | Compute on the fly, accept slower ops |

### Common Tradeoff Patterns

**Pattern 1: Hash Map as Index**
- Extra space: O(n) for the hash map
- Benefit: O(1) lookup instead of O(n) scan
- Example: LRU Cache storing references to linked list nodes (or using OrderedDict)

**Pattern 2: Redundant Data Structures**
- Extra space: maintain multiple views of same data
- Benefit: each operation uses the optimal structure
- Example: Leaderboard with hash map (by player) AND SortedList (by score)

**Pattern 3: Lazy Deletion**
- Extra space: keep deleted items marked rather than removed
- Benefit: avoid expensive restructuring
- Example: Hit counter with stale entries that get filtered on read

**Pattern 4: Pre-computation**
- Extra space: store derived values
- Benefit: O(1) query for commonly needed information
- Example: LFU Cache maintaining minFreq to avoid scanning

---

## Common Pitfalls

### 1. Jumping to Code Too Quickly
- Always clarify requirements first
- Sketch the approach verbally before coding
- The interviewer wants to see your thinking process

### 2. Choosing the Wrong Data Structure
- Don't default to "use a hash map" without thinking about what operations you need
- Consider whether you need ordering, range queries, or just point lookups

### 3. Ignoring Edge Cases
- Empty container operations
- Duplicate keys/values
- Integer overflow
- Operations after capacity is reached

### 4. Not Stating Complexity
- Always state time and space complexity
- Distinguish amortized from worst-case
- If interviewer asks "can you do better?", think about what's limiting you

### 5. Over-Engineering
- Start with the simplest correct solution
- Only optimize if asked or if you have time
- "Premature optimization" is real in interviews too

---

## Communication Templates

### Starting the Problem
```
"Let me first clarify the requirements. We need [operations] with [complexity targets].
The key challenge here is [X], because [reason]."
```

### Explaining Your Approach
```
"I'll use [data structure] for [reason]. The key insight is that [insight].
This gives us O(X) for [operation] because [explanation]."
```

### When Stuck
```
"Let me think about what's making this hard. We need [property] but [constraint].
One approach would be [idea] - let me think about whether that satisfies all requirements."
```

### After Implementing
```
"Let me walk through the complexity: [operation] is O(X) because [reason].
Space is O(Y) because [reason]. One tradeoff I made was [decision] because [rationale]."
```

---

## Design Problem Archetypes

### Archetype 1: Cache (LRU, LFU, TTL)
- **Core:** Hash map + eviction policy data structure
- **Key decisions:** What to evict? How to maintain eviction order?
- **Variants:** LRU (recency), LFU (frequency), TTL (expiration time)

### Archetype 2: Collection with Constraints (RandomizedSet, Stack with Max)
- **Core:** Multiple data structures maintaining different invariants
- **Key decisions:** How to keep structures in sync on mutation?
- **Variants:** O(1) random, O(1) min/max, O(1) median

### Archetype 3: Time-Series / Streaming (Hit Counter, Moving Average)
- **Core:** Sliding window or circular buffer
- **Key decisions:** Fixed window vs. sliding? Store individual events or aggregates?
- **Variants:** Count, average, percentile over time window

### Archetype 4: Interval Manager (Calendar, Range Module)
- **Core:** Ordered map of non-overlapping intervals
- **Key decisions:** Merge on insert? Split on delete? Allow overlaps?
- **Variants:** Single booking, double booking, full overlap counting

### Archetype 5: Social/Feed System (Twitter, News Feed)
- **Core:** Multiple entity types with relationships
- **Key decisions:** Push vs. pull for feed generation? Eager vs. lazy computation?
- **Variants:** Follow graph, feed ranking, real-time updates

---

## Quick Reference: Complexity Targets by Problem Type

| Problem Type | Expected Complexities |
|-------------|----------------------|
| LRU/LFU Cache | O(1) get, O(1) put |
| RandomizedSet | O(1) insert, O(1) remove, O(1) getRandom |
| Hit Counter | O(1) hit, O(1) getHits (or O(window size)) |
| Calendar | O(log n) book |
| Range Module | O(log n) query, O(n) worst add/remove |
| Leaderboard | O(1) addScore, O(K) or O(K log n) top |
| Text Editor | O(k) for cursor moves, O(|text|) for add |
