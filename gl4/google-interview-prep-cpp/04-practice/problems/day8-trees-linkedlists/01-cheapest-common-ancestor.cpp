/*
============================================================
 1. Find Cheapest Common Ancestor in a Tree
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 8 — Trees & Linked Lists

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given a rooted tree with nodes labeled from 0 to
 n - 1. The tree is represented by a parent array, where
 parent[i] is the parent of node i and the root has
 parent[i] = -1. Each node also has an integer price given
 by prices[i].

 For two nodes a and b, return the identifier of the common
 ancestor of both nodes that has the minimum price. A node
 is considered an ancestor of itself. If multiple common
 ancestors have the same minimum price, return the deepest
 one (the one farthest from the root).

 A brute-force approach may compare ancestor chains directly,
 but you should aim for an O(h) solution for a single query,
 where h is the tree height.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - parent : array of length n (parent[root] = -1)
 - prices : array of length n (price of each node)
 - a, b   : two node identifiers to query

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 The identifier of the cheapest common ancestor of a and b.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  ([-1, 0, 0, 1, 1, 2, 2], [10, 5, 8, 7, 2, 6, 1], 3, 4)
   Output:  1
   Why   :  The common ancestors of nodes 3 and 4 are 1 and
            0. Their prices are 5 and 10, so node 1 is the
            cheapest.

 Example 2
   Input :  ([-1, 0, 0, 1, 1, 2, 2], [10, 5, 8, 7, 2, 6, 1], 5, 6)
   Output:  2
   Why   :  The common ancestors of nodes 5 and 6 are 2 and
            0. Their prices are 8 and 10, so node 2 is the
            cheapest.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= n == len(parent) == len(prices) <= 10^5
 - The input forms a valid rooted tree with exactly one root
 - -10^9 <= prices[i] <= 10^9
 - 0 <= a, b < n
 - a and b belong to the same tree and may be equal

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 A node is its own ancestor, and equal prices break ties by
 depth — be careful about which "common" ancestors actually
 qualify and how you compare across the two ancestor chains.
============================================================

*/

#include <bits/stdc++.h>
using namespace std;


/*
          0   1  2  3  4  5  6
parent = [-1, 0, 0, 1, 1, 2, 2]
cost =   [10, 5, 8, 7, 2, 6, 1]
u = 3, v = 4

minPrice = 5, ans = 1

dfs(parent,cost,3,4)
parent_u = 1
parent_v = 1 ## same
curr_cost = 5
    dfs(parent,cost,1,1)
    parent_u = 0
    parent_v = 0
    curr_cost = 10
    dfs(parent_cost,0,0)


*/


int getDepth(vector<int> &parent, int node) {
  int depth = 0;
  while(node != -1) {
    depth++;
    node = parent[node];
  }
  return depth;
}

nt getCheapestCommonAncestor(vector<int>& parent, vector<int>& prices, int a, int b) {
  // base case, no parent
  int depthA = getDepth(parent,a);
  int depthB = getDepth(parent,b);


  while(depthA > depthB) {
    a = parent[a];
    depthA--;
  }

  while(depthB > depthA) {
    b = parent[b];
    depthB--;
  }


  while(a != b) {
    a = parent[a];
    b = parent[b];
  }


int lca = a;
int minPrice = INT_MAX;
int ans = -1;


int curr = lca;

while(curr != -1) {
  if(prices[curr] < minPrice) {
    minPrice = prices[curr];
    ans = curr;
  }

  curr = parent[curr];
}

return ans;
  
}

int main() {
    return 0;
}
