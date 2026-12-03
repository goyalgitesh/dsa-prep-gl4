/*
============================================================
 6. Determine Reporting Relationships
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium  (incremental org-tree / ancestry queries)
 Day 5 — Shortest Path & Union-Find

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Implement an in-memory organization model that processes operations on
 employee IDs in order. Each operation is a tuple (op, a, b) where:
   ("add_manager", a, b): employee a becomes the direct manager of b.
   ("add_peer", a, b)   : employees a and b share the same direct manager.
   ("is_manager", a, b) : ask whether a is a direct or indirect manager
                          of b.

 Relationships can be inferred from earlier operations. For example, after
 add_manager(m, x) and add_peer(x, y), is_manager(m, y) should be True.

 Process the operations sequentially and return a list of answers for all
 is_manager queries, in order.

 Notes:
   - The input is logically consistent.
   - No operation creates a cycle in the org chart.
   - Repeating the same valid relationship is allowed.
   - An employee is not considered their own manager.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 operations : list of (op, a, b)

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 A list of booleans (one per is_manager query, in order).

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [("add_manager",1,2),("add_peer",2,3),("is_manager",1,3)]
   Output:  [True]
   Why   :  2 reports to 1. Since 2 and 3 are peers, 3 also reports to 1.

 Example 2
   Input :  [("add_manager",2,4),("is_manager",1,4),("add_manager",1,2),
             ("is_manager",1,4),("is_manager",2,4),("is_manager",4,2)]
   Output:  [False, True, True, False]
   Why   :  Before 2 gets a manager, 1 is not a manager of 4. After adding
            1 as manager of 2, 1 becomes an indirect manager of 4.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= len(operations) <= 20000
 - Employee IDs are integers in [-10^9, 10^9]
 - At most 10000 distinct employee IDs appear
 - The sequence is logically consistent and does not create cycles

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 "add_peer" before a manager exists is the subtle part: peers must keep
 sharing a manager even if that manager is assigned later. Decide what
 structure lets a later add_manager flow down to already-grouped peers.
============================================================
*/


/*
parent : 1 1 
nodes  : 2 3 

parent : 2  1
node   : 4  2

*/

#include <bits/stdc++.h>
using namespace std;

class DSU {
  vector<int> parent;
  vector<int> sizes;

public: 

  DSU(int n) {
    parent.resize(n);
    sizes.resize(n,1);

    for(int i=0; i<n; i++) {
      parent[i] = i;
    }
  }


  int find(int u) {
    if(parent[u] == u) return u;

    return parent[u] = find(parent[u]);

  }

  bool unite(int u, int v) {
    int parent_u = parent[u];
    int parent_v = parent[v];

    if(parent_u == parent_v) return false;

    if(sizes[parent_u] >= sizes[parent_v]) {
      parent[parent_v] = parent_u;
      sizes[parent_u] += sizes[parent_v];
      return true;
    }

      parent[parent_u] = parent_v;
      sizes[parent_v] += sizes[parent_u];
      return true;

  }


};



class OrgModel {
private:
 unordered_map<int,int> managerMap;

 public:

 void addPeer(int a, int b) {
  int manager_a = managerMap[a];
  int manager_b = managerMap[b];

  if(managerMap.count(manager_a)) {
    managerMap[b] = manager_a;
    return;
  }
  else {
    managerMap[a] = manager_b;
    return;
  }
 }

 void addManager(int a, int b) {
  managerMap[b] = a;
 }


 bool isManager(int a, int b) {

  if(!managerMap.count(b)) return false;
  int manager_b = managerMap[b];
  if(manager_b == a) return true;

  return isManager(a,manager_b);

 }

};

// TODO: design your interface, implement, and test below.

int main() {
    return 0;
}
