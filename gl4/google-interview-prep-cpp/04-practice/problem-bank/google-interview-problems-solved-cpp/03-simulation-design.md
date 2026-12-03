# Simulation & Design Problems -- Google Interview Classics

Problems that test your ability to model state transitions, manage complex data flows,
and translate real-world processes into clean code.

---

## Problem 1: Simulate In-Place Cellular State Updates (Game of Life)

**Leetcode 289 -- Game of Life**

### Problem Statement

Given an `m x n` grid of cells where each cell is either alive (1) or dead (0),
apply one step of Conway's Game of Life **simultaneously** to all cells, **in place**
with O(1) extra space.

**Rules (applied to every cell at the same time):**
1. Any live cell with fewer than 2 live neighbors dies (underpopulation).
2. Any live cell with 2 or 3 live neighbors lives on.
3. Any live cell with more than 3 live neighbors dies (overpopulation).
4. Any dead cell with exactly 3 live neighbors becomes alive (reproduction).

### Pattern: Bit-Packing State Transitions

### Key Insight

The challenge is "simultaneous" -- if we update cell (0,0) first, then when we
process cell (0,1), it sees the *new* state of (0,0), not the *original*.

**Trick: Encode BOTH old and new state in a single integer using 2 bits.**

```
bit 0 (low bit) = current/old state
bit 1 (high bit) = next/new state

Encoding table:
  Current -> Next   Encoded Value   Meaning
  -------    ----   -------------   -------
  0 -> 0     0 (binary 00)         Was dead, stays dead
  1 -> 0     1 (binary 01)         Was alive, now dies
  0 -> 1     2 (binary 10)         Was dead, now lives
  1 -> 1     3 (binary 11)         Was alive, stays alive

Reading the OLD state: value & 1      (check bit 0)
Reading the NEW state: value >> 1     (check bit 1)
```

Because we only ever read `value & 1` for neighbors, and the low bit is always
the original state, we can safely update cells in any order.

### Code (C++)

```cpp
#include <vector>
using namespace std;

/*
 * Modify board in-place to reflect one step of Game of Life.
 * Uses 2-bit encoding: bit 0 = old state, bit 1 = new state.
 *
 * Time:  O(m * n)  -- visit every cell, count up to 8 neighbors each
 * Space: O(1)      -- no extra grid, just encode in the existing cells
 */
void gameOfLife(vector<vector<int>>& board) {
    int rows = board.size();            // number of rows in the grid
    int cols = board[0].size();         // number of columns in the grid

    // All 8 directions: up, down, left, right, and 4 diagonals
    int dirs[8][2] = {
        {-1,-1},{-1,0},{-1,1},
        { 0,-1},       { 0,1},
        { 1,-1},{ 1,0},{ 1,1}
    };

    // ---- STEP 1: Encode new state into bit 1 of each cell ----
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            // Count live neighbors by checking bit 0 (the ORIGINAL state)
            // of all 8 surrounding cells.
            int live_neighbors = 0;

            for (auto& d : dirs) {
                int nr = r + d[0];      // neighbor row
                int nc = c + d[1];      // neighbor col
                // Check bounds AND check bit 0 of neighbor
                if (nr >= 0 && nr < rows && nc >= 0 && nc < cols
                    && (board[nr][nc] & 1)) {
                    live_neighbors++;
                }
            }

            // Current state is bit 0
            int current = board[r][c] & 1;

            // Apply the rules to decide the NEW state
            if (current == 1) {
                // Rule 2: alive cell with 2 or 3 neighbors survives
                if (live_neighbors == 2 || live_neighbors == 3) {
                    // New state = alive -> set bit 1
                    // Encoded: 1 (old) | 2 (new alive) = 3  (binary 11)
                    board[r][c] = 3;
                }
                // else: rules 1 & 3 -> cell dies
                // Encoded value stays 1 (binary 01): old=alive, new=dead
            } else {
                // Rule 4: dead cell with exactly 3 neighbors becomes alive
                if (live_neighbors == 3) {
                    // Encoded: 0 (old) | 2 (new alive) = 2  (binary 10)
                    board[r][c] = 2;
                }
                // else: stays dead, encoded value stays 0 (binary 00)
            }
        }
    }

    // ---- STEP 2: Extract new state by right-shifting ----
    // After encoding, bit 1 holds the new state for every cell.
    // Right-shift by 1 to move bit 1 into bit 0 position.
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            board[r][c] >>= 1;  // new state now occupies bit 0
        }
    }
}
```

### Full Dry Run

**Input grid:**
```
board = [[0, 1, 0],
         [0, 0, 1],
         [1, 1, 1],
         [0, 0, 0]]

Visualized (. = dead, X = alive):
  . X .
  . . X
  X X X
  . . .
```

**STEP 1: Encode (process every cell, count neighbors, set bit 1)**

```
Processing cell (0,0): current = 0 (dead)
  Neighbors: (0,1)=1, (1,0)=0, (1,1)=0
  live_neighbors = 1
  Dead cell, neighbors != 3 -> stays dead
  board[0][0] = 0  (binary 00, dead->dead)

Processing cell (0,1): current = 1 (alive)
  Neighbors: (0,0)=0, (0,2)=0, (1,0)=0, (1,1)=0, (1,2)=1
  live_neighbors = 1
  Alive cell, neighbors < 2 -> dies (underpopulation)
  board[0][1] = 1  (binary 01, alive->dead)

Processing cell (0,2): current = 0 (dead)
  Neighbors: (0,1)=1(bit0!), (1,1)=0, (1,2)=1
  live_neighbors = 2
  Dead cell, neighbors != 3 -> stays dead
  board[0][2] = 0  (binary 00, dead->dead)

Processing cell (1,0): current = 0 (dead)
  Neighbors: (0,0)=0, (0,1)=1(bit0), (1,1)=0, (2,0)=1, (2,1)=1
  live_neighbors = 3
  Dead cell, neighbors == 3 -> becomes alive!
  board[1][0] = 2  (binary 10, dead->alive)

Processing cell (1,1): current = 0 (dead)
  Neighbors: (0,0)=0, (0,1)=1(bit0), (0,2)=0, (1,0)=0(bit0!), (1,2)=1,
             (2,0)=1, (2,1)=1, (2,2)=1
  Note: board[1][0] is now 2 (binary 10), but bit 0 = 0, so old state = dead
  live_neighbors = 5
  Dead cell, neighbors != 3 -> stays dead
  board[1][1] = 0  (binary 00, dead->dead)

Processing cell (1,2): current = 1 (alive)
  Neighbors: (0,1)=1(bit0), (0,2)=0, (1,1)=0, (2,1)=1, (2,2)=1
  live_neighbors = 3
  Alive cell, neighbors in {2,3} -> survives!
  board[1][2] = 3  (binary 11, alive->alive)

Processing cell (2,0): current = 1 (alive)
  Neighbors: (1,0)=0(bit0), (1,1)=0, (2,1)=1, (3,0)=0, (3,1)=0
  live_neighbors = 1
  Alive cell, neighbors < 2 -> dies
  board[2][0] = 1  (binary 01, alive->dead)

Processing cell (2,1): current = 1 (alive)
  Neighbors: (1,0)=0(bit0), (1,1)=0, (1,2)=1(bit0), (2,0)=1(bit0),
             (2,2)=1, (3,0)=0, (3,1)=0, (3,2)=0
  live_neighbors = 3
  Alive cell, neighbors in {2,3} -> survives!
  board[2][1] = 3  (binary 11, alive->alive)

Processing cell (2,2): current = 1 (alive)
  Neighbors: (1,1)=0, (1,2)=1(bit0), (2,1)=1(bit0), (3,1)=0, (3,2)=0
  live_neighbors = 2
  Alive cell, neighbors in {2,3} -> survives!
  board[2][2] = 3  (binary 11, alive->alive)

Processing cell (3,0): current = 0 (dead)
  Neighbors: (2,0)=1(bit0), (2,1)=1(bit0), (3,1)=0
  live_neighbors = 2
  Dead cell, neighbors != 3 -> stays dead
  board[3][0] = 0  (binary 00, dead->dead)

Processing cell (3,1): current = 0 (dead)
  Neighbors: (2,0)=1(bit0), (2,1)=1(bit0), (2,2)=1(bit0), (3,0)=0, (3,2)=0
  live_neighbors = 3
  Dead cell, neighbors == 3 -> becomes alive!
  board[3][1] = 2  (binary 10, dead->alive)

Processing cell (3,2): current = 0 (dead)
  Neighbors: (2,1)=1(bit0), (2,2)=1(bit0), (3,1)=0(bit0!)
  Note: board[3][1] is now 2 (binary 10), bit 0 = 0 -> old state was dead
  live_neighbors = 2
  Dead cell, neighbors != 3 -> stays dead
  board[3][2] = 0  (binary 00, dead->dead)
```

**Board after STEP 1 (encoded values):**
```
  0  1  0
  2  0  3
  1  3  3
  0  2  0
```

**STEP 2: Right-shift every cell by 1**
```
  0>>1=0   1>>1=0   0>>1=0       0  0  0
  2>>1=1   0>>1=0   3>>1=1  -->  1  0  1
  1>>1=0   3>>1=1   3>>1=1       0  1  1
  0>>1=0   2>>1=1   0>>1=0       0  1  0
```

**Final board:**
```
  . . .
  X . X
  . X X
  . X .

Which matches the expected Game of Life output!
```

### Why O(1) Space Works

We never allocate a copy of the grid. The 2-bit encoding stores both states
in the original cells. Since we always read `& 1` (the old state), encoded
cells still report their original value correctly to all neighbors.

---

## Problem 2: Compute Turnstile Crossing Times

### Problem Statement

`n` people want to use a turnstile. Person `i` arrives at `time[i]` and wants
to either enter (direction `0`) or exit (direction `1`). Only one person can
use the turnstile per second. Priority rules:
- If the turnstile was used in the previous second, the person going the
  **same direction** has priority.
- If the turnstile was **idle** (not used in the previous second), **exit** (1)
  has priority.
- Among same-direction candidates, the one who arrived first goes first.

Return the time each person actually crosses.

### Pattern: Two-Queue Simulation with Priority Toggle

### Key Insight

Maintain two queues -- one for people wanting to enter, one for exit. At each
time step, decide which queue to serve based on the "last direction" state.
When both queues are empty but people remain, jump time forward.

### Code (C++)

```cpp
#include <vector>
#include <queue>
#include <algorithm>
#include <numeric>
using namespace std;

/*
 * Simulate turnstile crossing.
 *
 * Args:
 *     time:      vector<int> -- arrival time of person i
 *     direction: vector<int> -- 0 = enter, 1 = exit for person i
 *
 * Returns:
 *     vector<int> -- the actual crossing time for each person
 *
 * Time:  O(n log n) -- sorting dominates; each person enqueued/dequeued once
 * Space: O(n)       -- two queues can hold all n people at most
 */
vector<int> timeTaken(vector<int>& time, vector<int>& direction) {
    int n = time.size();
    vector<int> result(n, 0);       // result[i] = actual crossing time for person i

    // Two queues: store person indices
    // enter_q: people wanting to enter (direction 0)
    // exit_q:  people wanting to exit  (direction 1)
    queue<int> enter_q;
    queue<int> exit_q;

    // Sort people by arrival time; break ties by original index
    // so we process in chronological order
    vector<int> order(n);
    iota(order.begin(), order.end(), 0);            // fill with 0, 1, ..., n-1
    sort(order.begin(), order.end(), [&](int a, int b) {
        if (time[a] != time[b]) return time[a] < time[b];
        return a < b;
    });

    int idx = 0;                    // pointer into the sorted order
    int current_time = 0;           // the current second being processed
    int last_dir = -1;              // direction used in the PREVIOUS second
                                    // -1 means "idle" (no one used it recently)

    while (idx < n || !enter_q.empty() || !exit_q.empty()) {
        // ---- Enqueue everyone who has arrived by current_time ----
        while (idx < n && time[order[idx]] <= current_time) {
            int person = order[idx];
            if (direction[person] == 0) {
                enter_q.push(person);       // wants to enter
            } else {
                exit_q.push(person);        // wants to exit
            }
            idx++;
        }

        // ---- Decide who crosses at current_time ----
        if (enter_q.empty() && exit_q.empty()) {
            // Nobody is waiting! Jump time forward to next arrival.
            // This avoids processing empty seconds one by one.
            if (idx < n) {
                current_time = time[order[idx]];
                last_dir = -1;              // turnstile goes idle
                continue;                   // re-loop to enqueue arrivals
            } else {
                break;                      // all done
            }
        }

        // Determine priority direction:
        // If idle (last_dir == -1), exit has priority (direction 1).
        // Otherwise, same direction as last used has priority.
        int priority_dir;
        if (last_dir == -1) {
            priority_dir = 1;               // idle -> exit wins
        } else {
            priority_dir = last_dir;        // same direction wins
        }

        // Serve from the priority queue if it has someone waiting
        if (priority_dir == 1 && !exit_q.empty()) {
            int person = exit_q.front(); exit_q.pop();
            result[person] = current_time;
            last_dir = 1;
        } else if (priority_dir == 0 && !enter_q.empty()) {
            int person = enter_q.front(); enter_q.pop();
            result[person] = current_time;
            last_dir = 0;
        } else if (!exit_q.empty()) {
            // Priority was enter but enter_q is empty, serve exit
            int person = exit_q.front(); exit_q.pop();
            result[person] = current_time;
            last_dir = 1;
        } else {
            // Priority was exit but exit_q is empty, serve enter
            int person = enter_q.front(); enter_q.pop();
            result[person] = current_time;
            last_dir = 0;
        }

        current_time++;                 // advance one second
    }

    return result;
}
```

### Full Simulation Trace

**Input:**
```
time =      [0, 0, 1, 5]
direction = [0, 1, 1, 0]

Person 0: arrives t=0, wants to ENTER
Person 1: arrives t=0, wants to EXIT
Person 2: arrives t=1, wants to EXIT
Person 3: arrives t=5, wants to ENTER
```

**Sorted order by arrival time:** `[0, 1, 2, 3]` (already sorted)

```
------------------------------------------------------------
current_time=0, last_dir=-1 (idle), idx=0
  Enqueue: person 0 (t=0, enter) -> enter_q=[0]
           person 1 (t=0, exit)  -> exit_q=[1]
           person 2 (t=1, not yet) -- stop
  idx now = 2

  Queues: enter_q=[0], exit_q=[1]
  Priority: idle -> exit wins (priority_dir=1)
  Serve: exit_q -> person 1
  result[1] = 0
  last_dir = 1
  current_time -> 1

------------------------------------------------------------
current_time=1, last_dir=1 (exit), idx=2
  Enqueue: person 2 (t=1, exit) -> exit_q=[2]
  idx now = 3

  Queues: enter_q=[0], exit_q=[2]
  Priority: last was exit -> exit wins (priority_dir=1)
  Serve: exit_q -> person 2
  result[2] = 1
  last_dir = 1
  current_time -> 2

------------------------------------------------------------
current_time=2, last_dir=1 (exit), idx=3
  Enqueue: person 3 (t=5, not yet) -- none to add

  Queues: enter_q=[0], exit_q=[]
  Priority: last was exit -> exit wins, but exit_q is empty
  Fallback: serve enter_q -> person 0
  result[0] = 2
  last_dir = 0
  current_time -> 3

------------------------------------------------------------
current_time=3, last_dir=0 (enter), idx=3
  Enqueue: person 3 (t=5, not yet)

  Queues: enter_q=[], exit_q=[]
  Both empty! Jump time to next arrival: time[order[3]] = 5
  current_time = 5, last_dir = -1 (idle)
  continue

------------------------------------------------------------
current_time=5, last_dir=-1 (idle), idx=3
  Enqueue: person 3 (t=5, enter) -> enter_q=[3]
  idx now = 4

  Queues: enter_q=[3], exit_q=[]
  Priority: idle -> exit wins, but exit_q empty
  Fallback: serve enter_q -> person 3
  result[3] = 5
  last_dir = 0
  current_time -> 6

------------------------------------------------------------
idx=4 (done), both queues empty -> STOP

Final result = [2, 0, 1, 5]
  Person 0 crosses at t=2
  Person 1 crosses at t=0
  Person 2 crosses at t=1
  Person 3 crosses at t=5
```

---

## Problem 3: Implement Batched Undo/Redo for Document Properties

### Problem Statement

Design a document editor for a `map<string, string>` that supports:
- `set(key, value)` -- set a property
- `delete(key)` -- remove a property
- `get(key)` -- retrieve a property
- `beginBatch()` -- start grouping changes
- `endBatch()` -- finish grouping
- `undo()` -- revert the last batch
- `redo()` -- reapply the last undone batch

### Pattern: Snapshot Deltas with Undo/Redo Stacks

### Key Insight

Instead of storing the entire document for each batch, store only the **delta**:
for each key modified during the batch, record its value **before** the batch
started. To undo, restore those old values. To redo, we also need the values
**after** the batch. We store both.

Use a sentinel (e.g., a special marker) to represent "key did not exist" before the batch.

### Code (C++)

```cpp
#include <string>
#include <unordered_map>
#include <vector>
#include <optional>
#include <cassert>
using namespace std;

/*
 * A key-value document with batch undo/redo.
 *
 * Internal state:
 *     doc:         unordered_map  -- the actual document (key -> value)
 *     undo_stack:  vector of snap -- each entry is {key: old_value} for a batch
 *     after_stack: vector of snap -- each entry is {key: new_value} for a batch
 *     redo_stack:  vector of pair -- (before_snap, after_snap) for undone batches
 *     in_batch:    bool           -- are we inside a beginBatch/endBatch?
 *     batch_snap:  snap           -- snapshot of old values for the current batch
 *
 * Memory: O(k) per batch where k = number of distinct keys modified in that batch.
 *         Much better than O(n) for storing the full document each time.
 *
 * We use optional<string> where nullopt means "this key did not exist before."
 */
class BatchDocument {
public:
    // A snapshot maps each modified key to its value (nullopt = did not exist)
    using Snap = unordered_map<string, optional<string>>;

private:
    unordered_map<string, string> doc;      // the actual document
    vector<Snap> undo_stack;                // list of {key: old_value_before_batch}
    vector<Snap> after_stack;               // list of {key: value_after_batch}

    // redo_stack stores (before_snap, after_snap) pairs for undone batches
    vector<pair<Snap, Snap>> redo_stack;

    bool in_batch = false;                  // whether a batch is currently open
    Snap batch_snap;                        // old-value snapshot for current batch

public:
    BatchDocument() = default;

    string get(const string& key) const {
        /* Return value for key, or "" if not present. */
        auto it = doc.find(key);
        if (it != doc.end()) return it->second;
        return "";
    }

    void set(const string& key, const string& value) {
        /*
         * Set a key in the document.
         * If inside a batch, record the OLD value the FIRST time this key
         * is touched (so we can undo back to the pre-batch state).
         */
        if (in_batch && batch_snap.find(key) == batch_snap.end()) {
            // First modification of this key in this batch:
            // record what the key was BEFORE so we can undo later
            auto it = doc.find(key);
            if (it != doc.end()) {
                batch_snap[key] = it->second;
            } else {
                batch_snap[key] = nullopt;      // key didn't exist -> sentinel
            }
        }

        doc[key] = value;

        // Any new edit invalidates the redo history
        // (only if we are NOT replaying a redo -- handled by caller)
    }

    void del(const string& key) {
        /*
         * Delete a key from the document.
         * Similar to set: record old value on first touch within a batch.
         */
        if (in_batch && batch_snap.find(key) == batch_snap.end()) {
            auto it = doc.find(key);
            if (it != doc.end()) {
                batch_snap[key] = it->second;
            } else {
                batch_snap[key] = nullopt;
            }
        }

        doc.erase(key);    // remove if present, no-op if not
    }

    void beginBatch() {
        /* Start a new batch. All changes until endBatch() are one undo unit. */
        assert(!in_batch && "Cannot nest batches");
        in_batch = true;
        batch_snap.clear();     // fresh snapshot dict for this batch
    }

    void endBatch() {
        /*
         * End the current batch.
         * Compute the 'after' snapshot and push both onto undo stack.
         */
        assert(in_batch && "No batch to end");
        in_batch = false;

        if (batch_snap.empty()) {
            // No changes were made in this batch -- nothing to record
            return;
        }

        // Build the 'after' snapshot: for each key we touched, record its
        // CURRENT value (the value after the batch).
        Snap after_snap;
        for (auto& [key, _] : batch_snap) {
            auto it = doc.find(key);
            if (it != doc.end()) {
                after_snap[key] = it->second;
            } else {
                after_snap[key] = nullopt;
            }
        }

        // Push: undo gets the 'before' snapshot, redo stack is cleared
        undo_stack.push_back(move(batch_snap));
        after_stack.push_back(move(after_snap));
        redo_stack.clear();     // new edit invalidates redo history

        batch_snap.clear();
    }

    void undo() {
        /*
         * Revert the most recent batch.
         * Restore every key to its pre-batch value.
         * Push the batch onto redo stack so we can reapply it.
         */
        if (undo_stack.empty()) return;     // nothing to undo

        Snap before_snap = move(undo_stack.back());
        undo_stack.pop_back();
        Snap a_snap = move(after_stack.back());
        after_stack.pop_back();

        // Push onto redo stack so we can reapply later
        redo_stack.push_back({before_snap, a_snap});

        // Restore each key to its old (before-batch) value
        for (auto& [key, old_val] : before_snap) {
            if (!old_val.has_value()) {
                doc.erase(key);             // key didn't exist -> remove it
            } else {
                doc[key] = old_val.value();  // restore the old value
            }
        }
    }

    void redo() {
        /*
         * Reapply the most recently undone batch.
         * Restore every key to its post-batch value.
         */
        if (redo_stack.empty()) return;     // nothing to redo

        auto [before_snap, a_snap] = move(redo_stack.back());
        redo_stack.pop_back();

        // Push back onto undo stack
        undo_stack.push_back(move(before_snap));
        after_stack.push_back(a_snap);

        // Restore each key to its post-batch value
        for (auto& [key, new_val] : a_snap) {
            if (!new_val.has_value()) {
                doc.erase(key);
            } else {
                doc[key] = new_val.value();
            }
        }
    }
};
```

### Detailed Walkthrough: State After Each Operation

```
--- Initial State ---
doc = {}
undo_stack = []
redo_stack = []

--- Operation 1: begin_batch() ---
in_batch = true
batch_snap = {}

--- Operation 2: set("title", "Hello") ---
  key "title" NOT in batch_snap -> record old value
  batch_snap["title"] = nullopt  (key didn't exist)
  doc["title"] = "Hello"

  doc = {"title": "Hello"}
  batch_snap = {"title": nullopt}

--- Operation 3: set("color", "red") ---
  key "color" NOT in batch_snap -> record old value
  batch_snap["color"] = nullopt
  doc["color"] = "red"

  doc = {"title": "Hello", "color": "red"}
  batch_snap = {"title": nullopt, "color": nullopt}

--- Operation 4: set("title", "World") ---
  key "title" IS in batch_snap -> do NOT overwrite (we want the ORIGINAL old val)
  doc["title"] = "World"

  doc = {"title": "World", "color": "red"}
  batch_snap = {"title": nullopt, "color": nullopt}
  (Note: batch_snap still says "title" was nullopt before this batch)

--- Operation 5: end_batch() ---
  after_snap = {"title": "World", "color": "red"}   (current values)
  undo_stack = [{"title": nullopt, "color": nullopt}]
  after_stack = [{"title": "World", "color": "red"}]
  redo_stack = []  (cleared)

  doc = {"title": "World", "color": "red"}

--- Operation 6: begin_batch() + set("color", "blue") + end_batch() ---
  batch_snap records: {"color": "red"}  (old value of color)
  after_snap: {"color": "blue"}
  doc = {"title": "World", "color": "blue"}

  undo_stack = [
    {"title": nullopt, "color": nullopt},  # batch 1
    {"color": "red"}                        # batch 2
  ]

--- Operation 7: undo() ---
  Pop batch 2: before_snap = {"color": "red"}
  Restore: doc["color"] = "red"   (was "red" before batch 2)

  doc = {"title": "World", "color": "red"}
  redo_stack = [({"color": "red"}, {"color": "blue"})]

--- Operation 8: undo() ---
  Pop batch 1: before_snap = {"title": nullopt, "color": nullopt}
  Restore: delete "title", delete "color"

  doc = {}
  redo_stack now has both batches

--- Operation 9: redo() ---
  Re-apply batch 1: after_snap = {"title": "World", "color": "red"}
  doc["title"] = "World", doc["color"] = "red"

  doc = {"title": "World", "color": "red"}

--- Operation 10: redo() ---
  Re-apply batch 2: after_snap = {"color": "blue"}
  doc["color"] = "blue"

  doc = {"title": "World", "color": "blue"}
  (Back to where we were after operation 6!)
```

---

## Problem 4: Build a Next-Word Frequency Predictor

### Problem Statement

Given a corpus of sentences:
1. **Build** a data structure that, for each word, tracks which words follow it
   and how often.
2. **Predict** the most frequent next word for any given word in O(1) time.

### Pattern: Frequency Map + Precomputed Maximums

### Key Insight

During build time, create `HashMap<string, HashMap<string, int>>` to count
bigram frequencies. Then precompute the most frequent successor for each word
so that queries are O(1) lookups.

### Code (C++)

```cpp
#include <string>
#include <vector>
#include <unordered_map>
#include <sstream>
#include <algorithm>
using namespace std;

/*
 * Predicts the most likely next word based on bigram frequencies.
 *
 * Data structures:
 *     freq:      map<string, map<string, int>>  -- freq[w1][w2] = count of w2 after w1
 *     best_next: map<string, string>            -- best_next[w] = most frequent successor
 *
 * Build: O(total words in corpus)
 * Query: O(1)  -- single hash lookup
 */
class NextWordPredictor {
private:
    // freq[word_a][word_b] = number of times word_b follows word_a
    unordered_map<string, unordered_map<string, int>> freq;
    // best_next[word] = the most frequent word that follows 'word'
    unordered_map<string, string> best_next;

    // Helper: convert a string to lowercase
    static string toLower(const string& s) {
        string result = s;
        transform(result.begin(), result.end(), result.begin(), ::tolower);
        return result;
    }

public:
    NextWordPredictor() = default;

    void build(const vector<string>& sentences) {
        /*
         * Process a list of sentences (each sentence is a string).
         *
         * Step 1: Count bigram frequencies.
         * Step 2: For each word, find the successor with max count.
         */

        // ---- Step 1: Count bigrams ----
        for (const string& sentence : sentences) {
            // Normalize to lowercase and split into words
            istringstream iss(toLower(sentence));
            vector<string> words;
            string w;
            while (iss >> w) words.push_back(w);

            // Slide a window of size 2 across the words
            for (int i = 0; i + 1 < (int)words.size(); i++) {
                const string& current_word = words[i];
                const string& next_word = words[i + 1];
                freq[current_word][next_word]++;
                // Example: "the cat" -> freq["the"]["cat"] += 1
            }
        }

        // ---- Step 2: Precompute best successor for each word ----
        for (auto& [word, successors] : freq) {
            // successors is a map: {next_word: count, ...}
            // Find the next_word with the highest count
            string best_word;
            int best_count = 0;
            for (auto& [next_word, count] : successors) {
                if (count > best_count) {
                    best_count = count;
                    best_word = next_word;
                }
            }
            best_next[word] = best_word;
        }
    }

    string predict(const string& word) const {
        /*
         * Return the most frequent word that follows 'word'.
         * Returns "" if word was never seen or never had a successor.
         * O(1) lookup.
         */
        string lower_word = toLower(word);
        auto it = best_next.find(lower_word);
        if (it != best_next.end()) return it->second;
        return "";
    }

    unordered_map<string, int> getDistribution(const string& word) const {
        /*
         * Return the full frequency distribution of successors for debugging.
         */
        string lower_word = toLower(word);
        auto it = freq.find(lower_word);
        if (it != freq.end()) return it->second;
        return {};
    }
};
```

### Preprocessing Walkthrough

**Input corpus:**
```cpp
vector<string> sentences = {
    "I love to code",
    "I love to dance",
    "I love to code more",
    "to code is fun"
};
```

**Step 1: Count bigrams**
```
Processing "I love to code":
  ("i", "love") -> freq["i"]["love"] = 1
  ("love", "to") -> freq["love"]["to"] = 1
  ("to", "code") -> freq["to"]["code"] = 1

Processing "I love to dance":
  ("i", "love") -> freq["i"]["love"] = 2      (incremented!)
  ("love", "to") -> freq["love"]["to"] = 2
  ("to", "dance") -> freq["to"]["dance"] = 1

Processing "I love to code more":
  ("i", "love") -> freq["i"]["love"] = 3
  ("love", "to") -> freq["love"]["to"] = 3
  ("to", "code") -> freq["to"]["code"] = 2    (incremented!)
  ("code", "more") -> freq["code"]["more"] = 1

Processing "to code is fun":
  ("to", "code") -> freq["to"]["code"] = 3
  ("code", "is") -> freq["code"]["is"] = 1
  ("is", "fun") -> freq["is"]["fun"] = 1

Final frequency table:
  freq["i"]    = {"love": 3}
  freq["love"] = {"to": 3}
  freq["to"]   = {"code": 3, "dance": 1}
  freq["code"] = {"more": 1, "is": 1}
  freq["is"]   = {"fun": 1}
```

**Step 2: Precompute best successors**
```
  "i"    -> max of {"love": 3}         -> best_next["i"] = "love"
  "love" -> max of {"to": 3}           -> best_next["love"] = "to"
  "to"   -> max of {"code": 3, "dance": 1} -> best_next["to"] = "code"
  "code" -> max of {"more": 1, "is": 1}    -> best_next["code"] = "more" (tie-break)
  "is"   -> max of {"fun": 1}          -> best_next["is"] = "fun"
```

**Queries (O(1) each):**
```
  predict("I")    -> "love"    (3 occurrences)
  predict("to")   -> "code"    (3 occurrences, beats "dance" at 1)
  predict("code") -> "more"    (tie between "more" and "is", both 1)
  predict("xyz")  -> ""        (never seen)
```

---

## Problem 5: Detect and Remove Matched Words in Char Stream

### Problem Statement

Given a stream of characters and a set of target words, process characters
one by one. Whenever a target word appears at the end of the processed buffer,
remove it. After removal, previously non-adjacent characters become adjacent
and may form new target matches (chain reaction).

Example: stream = "aabcbcd", target = "abc" -> after removing first "abc",
remaining "abcd" might contain another match.

### Pattern: Stack-Based Removal with Trie Matching

### Key Insight

Use a **stack** of `(character, trie_node_pointer)` pairs. As each character
arrives, walk the trie from the current top-of-stack's trie node. If we reach
a terminal node (complete word match), pop the matched characters off the stack.
The stack naturally handles chain reactions: after popping, the new top has the
correct trie state for what came before the removed word.

### Code (C++)

```cpp
#include <string>
#include <vector>
#include <stack>
#include <unordered_map>
using namespace std;

/* A node in the Trie used for multi-pattern matching. */
struct TrieNode {
    unordered_map<char, TrieNode*> children;    // char -> TrieNode*
    int word_len = 0;       // if > 0, a word of this length ends here
};

/*
 * Processes a character stream, removing target words as they appear.
 * Handles chain reactions where removal creates new matches.
 *
 * Time:  O(n * L) where n = stream length, L = max target word length
 *        (each char is pushed/popped at most once per word length)
 * Space: O(n) for the stack in the worst case (no removals)
 */
class StreamFilter {
private:
    TrieNode* root;

public:
    /*
     * Build a trie from the list of target words.
     *
     * Args:
     *     targets: vector<string> -- words to detect and remove
     */
    StreamFilter(const vector<string>& targets) {
        root = new TrieNode();

        // Insert each target word into the trie
        for (const string& word : targets) {
            TrieNode* node = root;
            for (char ch : word) {
                if (node->children.find(ch) == node->children.end()) {
                    node->children[ch] = new TrieNode();
                }
                node = node->children[ch];
            }
            // Mark: a word of this length ends at this node
            node->word_len = (int)word.size();
        }
    }

    /*
     * Process the character stream and return the filtered result.
     *
     * The stack stores (character, trie_node) pairs.
     * trie_node represents "where we are in the trie after processing
     * all characters currently on the stack."
     *
     * Args:
     *     stream: string -- the input character stream
     *
     * Returns:
     *     string -- the stream with all target words removed (including chains)
     */
    string process(const string& stream) {
        // Stack of (char, trie_node_at_this_position)
        // trie_node tells us: "if the next char is X, check trie_node->children[X]"
        vector<pair<char, TrieNode*>> stk;

        for (char ch : stream) {
            // Determine the parent trie node:
            // If stack is non-empty, use the trie node from the top of stack.
            // Otherwise, start from the trie root.
            TrieNode* parent_node;
            if (!stk.empty()) {
                parent_node = stk.back().second;    // trie state after previous char
            } else {
                parent_node = root;
            }

            // Try to advance in the trie with the current character
            TrieNode* current_node;
            if (parent_node->children.count(ch)) {
                current_node = parent_node->children[ch];
            } else {
                // Current char doesn't continue any pattern from parent.
                // We still push it but with root as the trie state,
                // because a new pattern might start from root.
                // Actually, we need to check if ch starts a new word from root.
                if (root->children.count(ch)) {
                    current_node = root->children[ch];
                } else {
                    current_node = root;  // no pattern match at all
                }
            }

            // Push current character and its trie state onto the stack
            stk.push_back({ch, current_node});

            // Check: did we just complete a target word?
            if (current_node->word_len > 0) {
                // Remove the last 'word_len' characters from the stack
                int remove_count = current_node->word_len;
                for (int k = 0; k < remove_count; k++) {
                    stk.pop_back();
                }
                // After popping, the new stack top has the correct trie state
                // for chain-reaction matching (this is the key insight!)
            }
        }

        // Reconstruct the result from remaining stack characters
        string result;
        result.reserve(stk.size());
        for (auto& [c, _] : stk) {
            result += c;
        }
        return result;
    }

    ~StreamFilter() {
        // Clean up trie nodes (BFS/DFS deletion)
        destroyTrie(root);
    }

private:
    void destroyTrie(TrieNode* node) {
        if (!node) return;
        for (auto& [ch, child] : node->children) {
            destroyTrie(child);
        }
        delete node;
    }
};
```

### Dry Run

**Input:** `stream = "aabcbc"`, `targets = ["abc"]`

**Trie structure:**
```
root
  |
  a -> (node A)
        |
        b -> (node B)
              |
              c -> (node C, word_len=3)  <-- "abc" ends here
```

**Processing character by character:**

```
Step 1: ch = 'a'
  stack is empty -> parent = root
  root has child 'a' -> current_node = node_A
  stack: [('a', node_A)]
  node_A.word_len = 0 -> no removal

Step 2: ch = 'a'
  parent = node_A (top of stack)
  node_A has no child 'a' -> check root: root has child 'a' -> current_node = node_A
  stack: [('a', node_A), ('a', node_A)]
  node_A.word_len = 0 -> no removal

Step 3: ch = 'b'
  parent = node_A (top of stack)
  node_A has child 'b' -> current_node = node_B
  stack: [('a', node_A), ('a', node_A), ('b', node_B)]
  node_B.word_len = 0 -> no removal

Step 4: ch = 'c'
  parent = node_B (top of stack)
  node_B has child 'c' -> current_node = node_C
  stack: [('a', node_A), ('a', node_A), ('b', node_B), ('c', node_C)]
  node_C.word_len = 3 -> MATCH! Remove 3 chars from stack.
    pop ('c', node_C)
    pop ('b', node_B)
    pop ('a', node_A)
  stack: [('a', node_A)]
  
  Chain reaction check: the top of stack is ('a', node_A).
  The next character will use node_A as parent -- exactly right!
  The first 'a' still remembers it started a potential "abc" match.

Step 5: ch = 'b'
  parent = node_A (top of stack -- the surviving first 'a')
  node_A has child 'b' -> current_node = node_B
  stack: [('a', node_A), ('b', node_B)]
  node_B.word_len = 0 -> no removal

Step 6: ch = 'c'
  parent = node_B (top of stack)
  node_B has child 'c' -> current_node = node_C
  stack: [('a', node_A), ('b', node_B), ('c', node_C)]
  node_C.word_len = 3 -> MATCH! Remove 3 chars.
    pop ('c', node_C)
    pop ('b', node_B)
    pop ('a', node_A)
  stack: []

  Chain reaction: another "abc" was formed from 'a' (step 1) + 'b' (step 5) + 'c' (step 6)
  after the first "abc" (chars from steps 2,3,4) was removed!

Result: "" (empty string -- both "abc" instances removed)
```

**Visual timeline:**
```
Stream:     a   a   b   c   b   c
Stack:     [a] [a,a] [a,a,b] [a,a,b,c] -> remove "abc" -> [a]
                                                           [a,b] [a,b,c] -> remove "abc" -> []
```

---

## Problem 6: Design a Rolling Hit Counter

**Leetcode 362 -- Design Hit Counter**

### Problem Statement

Design a hit counter that counts hits received in the past 300 seconds (5 minutes).
- `hit(timestamp)` -- record a hit at the given timestamp.
- `getHits(timestamp)` -- return hits in `[timestamp - 299, timestamp]`.

Timestamps are in seconds and are non-decreasing.

### Pattern: Circular Buffer with Timestamp Validation

### Key Insight

Use two arrays of size 300:
- `times[i]` stores the timestamp that last wrote to slot `i`.
- `counts[i]` stores the hit count for that timestamp.

Slot index = `timestamp % 300`. If the stored timestamp matches, increment the
count. If it doesn't match (stale data from 300+ seconds ago), reset it.

### Code (C++)

```cpp
#include <vector>
using namespace std;

/*
 * Rolling hit counter using a circular buffer of size 300.
 *
 * Why 300? Because we need hits from the last 300 seconds.
 * Each second maps to exactly one slot via modulo.
 *
 * Time:  hit()     -> O(1)
 *        getHits() -> O(300) = O(1)  (fixed-size scan)
 * Space: O(300) = O(1)  (constant regardless of input size)
 */
class HitCounter {
private:
    static const int WINDOW = 300;          // 300-second window
    // times[i]: the timestamp that last used slot i
    int times[WINDOW] = {};
    // counts[i]: number of hits at times[i]
    int counts[WINDOW] = {};

public:
    HitCounter() = default;

    void hit(int timestamp) {
        /*
         * Record a hit at the given timestamp.
         *
         * Slot = timestamp % 300.
         * If the slot already has this timestamp, increment.
         * If it has an older timestamp, reset (that data is stale).
         */
        int slot = timestamp % WINDOW;

        if (times[slot] == timestamp) {
            // Same second -- just add to the count
            counts[slot]++;
        } else {
            // Different second -- this slot's data is from >= 300 seconds ago
            // (or a different second within the window, but since timestamps
            //  are non-decreasing, if it's different, the old one is expired)
            times[slot] = timestamp;
            counts[slot] = 1;       // reset to 1 (this hit)
        }
    }

    int getHits(int timestamp) const {
        /*
         * Return total hits in the window [timestamp - 299, timestamp].
         *
         * Scan all 300 slots. Only count slots whose stored timestamp
         * falls within the valid window.
         */
        int total = 0;
        for (int i = 0; i < WINDOW; i++) {
            // Check if the data in slot i is still within the 300-second window
            if (timestamp - times[i] < WINDOW) {
                total += counts[i];
            }
            // else: this slot's data is too old, ignore it
        }
        return total;
    }
};
```

### Dry Run

```
WINDOW = 300, all times[] = 0, all counts[] = 0

--- hit(1) ---
  slot = 1 % 300 = 1
  times[1] = 0, which != 1 -> reset
  times[1] = 1, counts[1] = 1
  
  times:  [0, 1, 0, 0, ...]
  counts: [0, 1, 0, 0, ...]

--- hit(2) ---
  slot = 2 % 300 = 2
  times[2] = 0 != 2 -> reset
  times[2] = 2, counts[2] = 1
  
  times:  [0, 1, 2, 0, ...]
  counts: [0, 1, 1, 0, ...]

--- hit(3) ---
  slot = 3 % 300 = 3
  times[3] = 3, counts[3] = 1

--- hit(3) --- (another hit at same time!)
  slot = 3 % 300 = 3
  times[3] = 3, which == 3 -> increment
  counts[3] = 2

  times:  [0, 1, 2, 3, ...]
  counts: [0, 1, 1, 2, ...]

--- getHits(4) ---
  Window: [4 - 299, 4] = [-295, 4]
  Scan all 300 slots:
    slot 0: times[0]=0, 4-0=4 < 300 -> count 0   (but counts[0]=0)
    slot 1: times[1]=1, 4-1=3 < 300 -> count 1    VALID
    slot 2: times[2]=2, 4-2=2 < 300 -> count 1    VALID
    slot 3: times[3]=3, 4-3=1 < 300 -> count 2    VALID
    slots 4-299: all times[i]=0, 4-0=4 < 300 but counts=0
  Total = 0 + 1 + 1 + 2 + 0 = 4

--- hit(300) ---
  slot = 300 % 300 = 0
  times[0] = 0 != 300 -> reset
  times[0] = 300, counts[0] = 1

--- getHits(300) ---
  Window: [300 - 299, 300] = [1, 300]
  Scan:
    slot 0: times[0]=300, 300-300=0 < 300   -> count 1   VALID
    slot 1: times[1]=1,   300-1=299 < 300   -> count 1   VALID (just barely!)
    slot 2: times[2]=2,   300-2=298 < 300   -> count 1   VALID
    slot 3: times[3]=3,   300-3=297 < 300   -> count 2   VALID
  Total = 1 + 1 + 1 + 2 = 5

--- getHits(301) ---
  Window: [301 - 299, 301] = [2, 301]
  Scan:
    slot 0: times[0]=300, 301-300=1 < 300   -> count 1   VALID
    slot 1: times[1]=1,   301-1=300 >= 300  -> EXPIRED!   (timestamp 1 is outside [2, 301])
    slot 2: times[2]=2,   301-2=299 < 300   -> count 1   VALID (just barely!)
    slot 3: times[3]=3,   301-3=298 < 300   -> count 2   VALID
  Total = 1 + 0 + 1 + 2 = 4
  (The hit at t=1 has expired -- it's now 300 seconds ago, outside the window)
```

### Why Circular Buffer Beats a Queue

A naive approach uses a queue of all timestamps and dequeues old ones. That's
O(n) space where n = total hits. The circular buffer is O(300) = O(1) space
regardless of how many hits occur, because it only stores counts per second.

---

## Problem 7: Find Secret Word with Match-Count Feedback

**Leetcode 843 -- Guess the Word**

### Problem Statement

Given a list of unique 6-letter words, one is the "secret." You can call
`matchCount(guess)` which returns how many positions have the same character.
Find the secret in at most 10 guesses.

### Pattern: Minimax Elimination Strategy

### Key Insight

After each guess, we learn the match count. We can **eliminate** all words from
our candidate list that would NOT produce the same match count against our guess.
To pick the best guess, choose the word that **minimizes the worst-case** number
of remaining candidates (minimax).

### Code (C++)

```cpp
#include <vector>
#include <string>
#include <functional>
#include <unordered_map>
#include <climits>
using namespace std;

/*
 * Find the secret word using minimax elimination.
 *
 * Args:
 *     wordlist:   vector<string>          -- list of 6-letter candidate words
 *     matchCount: function<int(string)>   -- returns # positional matches with secret
 *
 * Strategy:
 *     1. Start with all words as candidates.
 *     2. Pick the guess that minimizes the maximum group size
 *        (minimax: prepare for the worst case).
 *     3. Guess it, get the match count.
 *     4. Filter candidates: keep only words that have the SAME match count
 *        against our guess (because the secret must be one of them).
 *     5. Repeat until match count = 6 (found it).
 *
 * Time per guess: O(n^2 * L) where n = candidates, L = word length (6)
 * Total: at most 10 guesses, so O(10 * n^2 * 6) = O(n^2)
 */
void findSecretWord(vector<string>& wordlist,
                    function<int(const string&)> matchCount) {

    // Count positional matches between two words.
    // Compare character by character at each position.
    auto countMatches = [](const string& a, const string& b) -> int {
        int count = 0;
        for (int i = 0; i < (int)a.size(); i++) {
            if (a[i] == b[i]) count++;
        }
        return count;
    };

    /*
     * For each candidate, simulate: if we guess it, how do the remaining
     * candidates partition based on match count (0..6)?
     *
     * Pick the candidate whose LARGEST partition (worst case) is smallest.
     * This is the minimax strategy.
     */
    auto pickBestGuess = [&](vector<string>& candidates) -> string {
        if ((int)candidates.size() <= 2) {
            return candidates[0];   // with 1-2 candidates, just guess one
        }

        string best_word;
        int best_max_group = INT_MAX;

        for (const string& guess : candidates) {
            // Count how many candidates fall into each match-count bucket
            // groups[k] = number of candidates with k matches against 'guess'
            unordered_map<int, int> groups;
            for (const string& candidate : candidates) {
                int m = countMatches(guess, candidate);
                groups[m]++;
            }

            // The worst case is the largest group
            int max_group = 0;
            for (auto& [k, v] : groups) {
                max_group = max(max_group, v);
            }

            // We want to minimize this worst case
            if (max_group < best_max_group) {
                best_max_group = max_group;
                best_word = guess;
            }
        }

        return best_word;
    };

    vector<string> candidates = wordlist;   // start with all words as candidates

    for (int attempt = 0; attempt < 10; attempt++) {    // at most 10 guesses
        if (candidates.empty()) break;

        // Pick the best guess using minimax
        string guess = pickBestGuess(candidates);

        // Make the guess and get the match count
        int matches = matchCount(guess);

        if (matches == 6) return;           // found the secret!

        // Filter: keep only candidates that have the same match count
        // against our guess. The secret must produce this match count
        // against our guess, so any candidate that doesn't is eliminated.
        vector<string> filtered;
        for (const string& w : candidates) {
            if (countMatches(w, guess) == matches) {
                filtered.push_back(w);
            }
        }
        candidates = move(filtered);

        // The candidate list shrinks dramatically each round.
        // With minimax, we typically eliminate 80-90% of candidates per guess.
    }
}
```

### Elimination Process Walkthrough

**Setup:**
```
wordlist = ["acckzz", "ccbazz", "eiowzz", "abcczz", "aaczzt", "accbzz"]
secret = "acckzz"  (unknown to us)
```

**Round 1: Pick best guess via minimax**
```
Evaluating "acckzz" as a potential guess:
  vs "acckzz": matches=6  (group 6: 1 word)
  vs "ccbazz": matches=3  (group 3: 1 word)
  vs "eiowzz": matches=2  (group 2: 1 word)
  vs "abcczz": matches=4  (group 4: 1 word)
  vs "aaczzt": matches=3  (group 3: 2 words)
  vs "accbzz": matches=4  (group 4: 2 words)
  Largest group size = 2  (groups 3 and 4)

Evaluating "ccbazz" as a potential guess:
  vs "acckzz": matches=3
  vs "ccbazz": matches=6
  vs "eiowzz": matches=1
  vs "abcczz": matches=2
  vs "aaczzt": matches=1
  vs "accbzz": matches=3
  Largest group size = 2  (groups 1 and 3)

(After evaluating all words, suppose "acckzz" has the smallest max group)
Best guess: "acckzz"

Guess "acckzz" -> matchCount returns 6!!!
Secret found in 1 guess! (Lucky -- we guessed the secret itself)
```

**More realistic scenario (secret = "ccbazz"):**

```
Round 1: Guess "acckzz"
  matchCount("acckzz") = 3  (positions 2='c', 4='z', 5='z' match "ccbazz")
  
  Filter candidates to those with 3 matches against "acckzz":
    "ccbazz" vs "acckzz" -> a!=c, c==c, c!=b, k!=a, z==z, z==z -> 3 matches KEEP
    "eiowzz" vs "acckzz" -> 2 matches -> ELIMINATE
    "abcczz" vs "acckzz" -> 4 matches -> ELIMINATE
    "aaczzt" vs "acckzz" -> 3 matches -> KEEP
    "accbzz" vs "acckzz" -> 4 matches -> ELIMINATE
  
  Remaining candidates: ["ccbazz", "aaczzt"]  (from 6 down to 2!)

Round 2: Guess "ccbazz" (minimax picks one of the two)
  matchCount("ccbazz") = 6 -> FOUND!
  
Total: 2 guesses (well within the 10-guess limit)
```

**Why minimax works:** By choosing guesses that evenly split candidates across
match-count groups, we guarantee logarithmic-like elimination. Even in the worst
case, 10 guesses are enough for lists up to ~100 words.

---

## Problem 8: Decompress Encoded String with Nested Repeats

### Problem Statement

Decode a string like `"a(b(c){2}){3}d"` into `"abccbccbccd"`.

Rules:
- Characters outside parentheses are literal.
- `(...)` groups a substring.
- `{n}` after a closing `)` means repeat the group `n` times.
- Groups can be **nested**.

### Pattern: Stack-Based Recursive Decompression

### Key Insight

Use a **stack** where each level represents a nesting context. When we see `(`,
push the current accumulated string onto the stack and start fresh. When we see
`)`, pop the previous string, parse the `{n}` repeat count, and append the
repeated current string to the popped string.

This naturally handles arbitrary nesting depth.

### Code (C++)

```cpp
#include <string>
#include <vector>
#include <stack>
using namespace std;

/*
 * Decompress a string with nested repeat groups.
 * Format: "a(b(c){2}){3}d" -> "abccbccbccd"
 *
 * Algorithm:
 *     Maintain a stack of strings.
 *     - On '(': push current string, reset current to ""
 *     - On ')': parse {n}, pop previous, append current*n to previous
 *     - On regular char: append to current
 *
 * Time:  O(output length)  -- we build the output string
 * Space: O(output length + nesting depth)
 *
 * Args:
 *     s: const string& -- the encoded string
 *
 * Returns:
 *     string -- the decoded string
 */
string decompress(const string& s) {
    stack<string> stk;              // stack of previous context strings
    string current;                 // characters accumulated at current nesting level
    int i = 0;                      // index into the input string
    int n = (int)s.size();

    while (i < n) {
        char ch = s[i];

        if (ch == '(') {
            // ---- OPEN GROUP ----
            // Save current accumulated string and start a new level
            // Think of it as: "everything before this '(' is safe, set it aside"
            stk.push(current);
            current.clear();            // fresh accumulator for inside the group
            i++;

        } else if (ch == ')') {
            // ---- CLOSE GROUP ----
            // Step 1: Move past the ')'
            i++;

            // Step 2: Parse the repeat count {n}
            int repeat = 1;             // default: if no {n}, repeat once
            if (i < n && s[i] == '{') {
                // Find the matching '}'
                int j = s.find('}', i);
                repeat = stoi(s.substr(i + 1, j - i - 1));  // extract number between { and }
                i = j + 1;                  // move past '}'
            }

            // Step 3: Pop the previous context and combine
            string inner = current;         // the string inside (...)
            string prev = stk.top();        // the string before the '('
            stk.pop();
            // Combine: previous + inner repeated 'repeat' times
            current = prev;
            for (int r = 0; r < repeat; r++) {
                current += inner;
            }

        } else {
            // ---- REGULAR CHARACTER ----
            current += ch;
            i++;
        }
    }

    return current;
}
```

### Detailed Dry Run: Stack State at Each Character

**Input:** `"a(b(c){2}){3}d"`

```
i=0, ch='a' -> regular character
  current = "a"
  stack = []

i=1, ch='(' -> OPEN GROUP
  Push "a" onto stack
  stack = ["a"]
  current = ""

i=2, ch='b' -> regular character
  current = "b"
  stack = ["a"]

i=3, ch='(' -> OPEN GROUP
  Push "b" onto stack
  stack = ["a", "b"]
  current = ""

i=4, ch='c' -> regular character
  current = "c"
  stack = ["a", "b"]

i=5, ch=')' -> CLOSE GROUP
  i becomes 6
  s[6] = '{' -> parse repeat count
    Find '}' at index 8
    repeat = int("2") = 2
    i becomes 9
  inner = "c"
  prev = stack.pop() = "b"
  current = "b" + "c" * 2 = "bcc"
  stack = ["a"]

  STATE CHECK:
    We've decoded the inner group (c){2} = "cc"
    Combined with the "b" before it: "bcc"
    This is the content inside the outer (...) so far.

i=9, ch=')' -> CLOSE GROUP
  i becomes 10
  s[10] = '{' -> parse repeat count
    Find '}' at index 12
    repeat = int("3") = 3
    i becomes 13
  inner = "bcc"
  prev = stack.pop() = "a"
  current = "a" + "bcc" * 3 = "abccbccbcc"
  stack = []

  STATE CHECK:
    Outer group (b(c){2}){3} = "bcc" repeated 3 = "bccbccbcc"
    Combined with "a" before it: "abccbccbcc"

i=13, ch='d' -> regular character
  current = "abccbccbccd"
  stack = []

i=14, end of string

Result: "abccbccbccd"
```

**Stack visualization at key moments:**
```
Input: a ( b ( c ) { 2 } ) { 3 } d
       |   |   |         |         |
       |   |   |   pop "b", make   |
       |   |   |   "bcc"           |
       |   |   push "b"            |
       |   push "a"     pop "a",   append 'd'
       append 'a'       make
                         "abccbccbcc"

Step-by-step stack:
  After 'a':            stack=[]          current="a"
  After '(':            stack=["a"]       current=""
  After 'b':            stack=["a"]       current="b"
  After '(':            stack=["a","b"]   current=""
  After 'c':            stack=["a","b"]   current="c"
  After '){2}':         stack=["a"]       current="bcc"
  After '){3}':         stack=[]          current="abccbccbcc"
  After 'd':            stack=[]          current="abccbccbccd"
```

**Another example for clarity: `"(ab){2}(cd){3}"`**
```
i=0, '(' -> push "" onto stack, current=""
i=1, 'a' -> current="a"
i=2, 'b' -> current="ab"
i=3, ')' -> parse {2}: inner="ab", prev="", current="abab"
i=6, '(' -> push "abab" onto stack, current=""
i=7, 'c' -> current="c"
i=8, 'd' -> current="cd"
i=9, ')' -> parse {3}: inner="cd", prev="abab", current="ababcdcdcd"

Result: "ababcdcdcd"
```

---

## Summary Table

| # | Problem | Key Pattern | Core Trick | Time | Space |
|---|---------|-------------|------------|------|-------|
| 1 | Game of Life | Bit-packing | Encode old+new state in 2 bits | O(mn) | O(1) |
| 2 | Turnstile | Two-queue sim | Priority toggle + time-skip | O(n) | O(n) |
| 3 | Batch Undo/Redo | Delta snapshots | Store only changed keys' old values | O(k) per op | O(k) per batch |
| 4 | Next-Word Predict | Precomputed max | Bigram frequency + cached argmax | O(1) query | O(V^2) |
| 5 | Stream Word Removal | Stack + Trie | Stack preserves trie state for chain reactions | O(nL) | O(n) |
| 6 | Hit Counter | Circular buffer | `timestamp % 300` with staleness check | O(1) hit, O(1) getHits | O(1) |
| 7 | Guess Secret Word | Minimax elimination | Pick guess minimizing worst-case survivors | O(n^2) per guess | O(n) |
| 8 | Nested Decompress | Stack contexts | Push on `(`, pop+repeat on `)` | O(output) | O(output) |

### Common Themes Across These Problems

1. **In-place encoding**: When you can't allocate extra space, encode multiple
   pieces of information in the same cell (Problem 1: bit-packing).

2. **Stack for nested/sequential state**: Stacks naturally handle undo (Problem 3),
   nested grouping (Problem 8), and chain-reaction matching (Problem 5).

3. **Circular buffers for sliding windows**: When the window size is fixed,
   a circular buffer gives O(1) space (Problem 6).

4. **Simulation with priority rules**: Model the system faithfully, use queues
   for waiting entities, and handle edge cases like idle/empty states (Problem 2).

5. **Precomputation for O(1) queries**: Build heavy, query light. If the build
   phase can afford O(n^2) or more, precompute the answer (Problem 4).

6. **Elimination/pruning**: Reduce the search space aggressively after each
   observation (Problem 7: minimax cuts candidates by 80-90% per guess).
