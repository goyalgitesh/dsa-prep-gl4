/*
============================================================
 3. Part 1: Implement Batched Undo/Redo for Document Properties
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 12 — Design & Data Structures II

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given a sequence of operations for an initially empty
 document represented as a map<string, string>. A batch starts
 with ('begin',), contains zero or more ('set', key, value)
 operations, and ends with ('end',). Each committed batch must
 be undoable and redoable as one unit.

 Operation ('snapshot',) asks you to append the current document
 to the answer; snapshots may appear while a batch is open and
 should reflect the live document state.

 If a key is set multiple times in one batch, undo must restore
 the value from before the batch began. If a key did not exist
 before the batch, undo must remove it. If a new non-empty batch
 is committed after an undo, the redo history is cleared. If undo
 or redo is impossible, do nothing. If end closes an empty batch,
 treat it as a no-op.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 A sequence of operations, each one of:
   ('begin',)
   ('set', key, value)
   ('end',)
   ('undo',)
   ('redo',)
   ('snapshot',)

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 A list of document states (one per snapshot operation), in
 order.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [('begin',), ('set', 'color', 'red'), ('end',),
             ('snapshot',), ('undo',), ('snapshot',), ('redo',),
             ('snapshot',)]
   Output:  [{'color': 'red'}, {}, {'color': 'red'}]
   Why   :  A single batch is committed, undone, and redone.

 Example 2
   Input :  [('begin',), ('set', 'a', '1'), ('end',), ('begin',),
             ('set', 'a', '2'), ('set', 'a', '3'),
             ('set', 'b', '9'), ('end',), ('snapshot',),
             ('undo',), ('snapshot',), ('redo',), ('snapshot',)]
   Output:  [{'a': '3', 'b': '9'}, {'a': '1'}, {'a': '3', 'b': '9'}]
   Why   :  The second batch updates 'a' twice and adds 'b'.
            Undo must restore the exact pre-batch state.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= len(operations) <= 200000
 - The total number of ('set', key, value) operations is at most
   200000
 - Keys and values are strings of length 1 to 50
 - Batches are not nested
 - If a batch contains no set operations, committing it does not
   create history

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 Watch the interaction between an open batch and snapshots, and
 the rule that a new non-empty batch clears redo history. Restoring
 keys that previously did not exist is a distinct case from
 restoring a prior value.
============================================================
*/

#include <bits/stdc++.h>
using namespace std;

// TODO: design your interface, implement, and test below.

// data structure
class BatchProcessor {
private:
stack<unordered_map<string,string>> operations;
unordered_map<string,string> activeMap;

public:
void set(string key, string value, unordered_map<string,string>> &mp) {
  mp[key] = value;
  operations.push(mp);
  activeMap = mp;
}

void undo() {
  if(!operations.empty()) {
    auto mp = operations.top();
    operations.pop();
    activeMap = mp;
  }

}

void redo() {
  operations.push(activeMap);
}

unordered_map<string,string> snapshot() {
  if(!operations.empty())
    return operations.top();

  unordered_map<string,string> emptyMap;
  return emptyMap;
}

};

int main() {


    return 0;
}
