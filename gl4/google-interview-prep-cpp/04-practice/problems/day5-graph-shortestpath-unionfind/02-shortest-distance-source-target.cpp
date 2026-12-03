/*
============================================================
 2. Shortest Distance from Source to Target in a Weighted Graph  (Part 2)
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 5 — Shortest Path & Union-Find

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given a weighted graph with non-negative edge weights. Nodes are
 labeled from 0 to n - 1. Return the shortest distance from source to
 target. If target is unreachable, return -1. If directed is True, each
 edge (u, v, w) is directed from u to v. If directed is False, each edge
 is undirected.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 n, edges (list of (u, v, w)), source, target, directed

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 An integer distance, or -1 if unreachable.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  (5, [(0,1,2),(1,2,3),(0,2,10),(2,4,1)], 0, 4, True)
   Output:  6
   Why   :  Shortest path 0 -> 1 -> 2 -> 4 with weight 2 + 3 + 1 = 6.

 Example 2
   Input :  (4, [(0,1,5),(1,2,1)], 0, 3, True)
   Output:  -1
   Why   :  Node 3 is unreachable from node 0.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= n <= 10^5
 - 0 <= len(edges) <= 2 * 10^5
 - 0 <= u, v < n for every edge
 - 0 <= w <= 10^9 for every edge
 - 0 <= source, target < n
============================================================
*/

#include <bits/stdc++.h>
using namespace std;

// TODO: design your interface, implement, and test below.

class Solution {
public:
    long long shortestPath(vector<vector<int>>& edges, int n, int src, int target, bool directed) {
        // Adjacency list storing {neighbor, edge_weight}
        vector<vector<pair<int, int>>> adj(n);

        for(auto& edge : edges) {
            int u = edge[0];
            int v = edge[1];
            int w = edge[2];

            adj[u].push_back({v, w});
            if(!directed) {
                adj[v].push_back({u, w});
            }
        }

        // Min-Heap stores {current_distance, node}
        // Changed to long long to prevent integer overflow!
        priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<pair<long long, int>>> pq;

        // Use 1e18 as a safe "Infinity" for long long
        const long long INF = 1e18; 
        vector<long long> distances(n, INF);
        
        distances[src] = 0;
        pq.push({0, src});

        while(!pq.empty()) {
            auto [dist, u] = pq.top();
            pq.pop();

            // Optimization 1: Skip stale entries in the heap
            if (dist > distances[u]) continue;

            // Optimization 2: Early exit if we reached the target
            if (u == target) return dist;

            // Corrected syntax for iterating through pairs
            for(auto& it : adj[u]) {
                int v = it.first;
                int edgeWt = it.second;

                // Relaxation step
                if(distances[u] + edgeWt < distances[v]) {
                    distances[v] = distances[u] + edgeWt;
                    pq.push({distances[v], v});
                }
            }
        }

        return distances[target] == INF ? -1 : distances[target];
    }
};

int main() {
    return 0;
}
