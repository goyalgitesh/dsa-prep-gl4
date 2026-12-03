/*
============================================================
 3. Determine Whether a Word Exists in a Graph
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium  (DFS with backtracking)
 Day 4 — Graphs, Grids & Traversal

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given a directed graph where each node stores a single character
 and a list of neighboring nodes that can be visited next. Your task is
 to determine whether there exists a simple path whose characters, in
 order, exactly form the given target string.

 The graph is represented as a list where node i is stored as
 (value, neighbors):
   value     : a one-character string
   neighbors : a list of indices of nodes reachable from i

 Implement solution(nodes, target) returning True if such a path exists
 and False otherwise.

 Rules:
   - The path may start from any node.
   - During one attempted match, the same node cannot be reused.
   - The graph may contain cycles.
   - Node values may repeat.
   - An empty target should return True.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 nodes  : list of (value, neighbors)
 target : string

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 A boolean.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [('C',[1]),('A',[2]),('T',[])], target = "CAT"
   Output:  True
   Why   :  Starting at node 0 gives 0 -> 1 -> 2, which spells C-A-T.

 Example 2
   Input :  [('X',[1]),('A',[2]),('B',[]),('A',[4]),('B',[])], target = "AB"
   Output:  True
   Why   :  The target can start from any node; e.g. node 1 -> node 2
            spells A-B.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= len(nodes) <= 200
 - 0 <= len(target) <= 15
 - Each node is (value, neighbors); value is a single-character string
 - Each neighbor index is a valid index into nodes
 - The graph is directed and may contain cycles and repeated characters
 - A node cannot be reused within the same matched path
============================================================
*/

#include <bits/stdc++.h>
using namespace std;


class Solution {
private:
unordered_map<int,vector<pair<int,char>>> adj;
unordered_map<char,int> mapping;

public:
void makeGraph(vector<pair<char,int>> &edges) {
  for(int i=0; i<edges.size();i++) {
    auto edge = edges[i];
    char c = edge.first;
    int v = edge.second;
    adj[i].push_back({v,c});
    mapping[c] = i;
  }
}

bool dfs(char src, vector<int> &visited) {
  if(visited[src]) return true;

}

};

// TODO: design your interface, implement, and test below.

int main() {
    return 0;
}
