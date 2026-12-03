/*
============================================================
 3. Shortest Source-to-Target Path That Must Pass Through a Required Node  (Part 3)
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 5 — Shortest Path & Union-Find

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given a weighted graph with non-negative edge weights. Nodes are
 labeled from 0 to n - 1. Find the minimum total distance of a path from
 source to target that must visit the required intermediate node mid. If
 no such path exists, return -1. If directed is True, each edge (u, v, w)
 is directed from u to v. If directed is False, each edge is undirected.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 n, edges (list of (u, v, w)), source, target, mid, directed

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 An integer distance, or -1.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  (5, [(0,1,2),(1,2,2),(2,4,3),(0,3,10),(3,4,1)], 0, 4, 2, True)
   Output:  7
   Why   :  Best valid route 0 -> 1 -> 2 -> 4 with distance 2 + 2 + 3 = 7.

 Example 2
   Input :  (5, [(0,1,1),(1,4,1),(0,2,1)], 0, 4, 3, True)
   Output:  -1
   Why   :  The required node 3 is not reachable from the source.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= n <= 10^5
 - 0 <= len(edges) <= 2 * 10^5
 - 0 <= u, v < n for every edge
 - 0 <= w <= 10^9 for every edge

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 "Must pass through mid" decomposes into pieces you already solved in
 Part 2 — but mind the directed case (the direction of the second leg
 matters for how you run the search).
============================================================
*/

#include <bits/stdc++.h>
using namespace std;

// TODO: design your interface, implement, and test below.

class Solution {
private:
    // Helper function that runs Dijkstra and returns the shortest path distance.
    // Returns 1e18 (INF) if the end node is unreachable.
    long long getShortestPath(int n, const vector<vector<pair<int, int>>>& adj, int start, int end) {
        const long long INF = 1e18;
        vector<long long> distances(n, INF);
        priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<pair<long long, int>>> pq;

        distances[start] = 0;
        pq.push({0, start});

        while (!pq.empty()) {
            auto [dist, u] = pq.top();
            pq.pop();

            // Optimization 1: Skip stale entries
            if (dist > distances[u]) continue;

            // Optimization 2: Early exit
            if (u == end) return dist;

            for (const auto& it : adj[u]) {
                int v = it.first;
                int weight = it.second;

                if (distances[u] + weight < distances[v]) {
                    distances[v] = distances[u] + weight;
                    pq.push({distances[v], v});
                }
            }
        }
        
        return INF;
    }

public:
    long long shortestPathWithMid(int n, vector<vector<int>>& edges, int src, int target, int mid, bool directed) {
        // 1. Build the Adjacency List once
        vector<vector<pair<int, int>>> adj(n);
        for (const auto& edge : edges) {
            int u = edge[0];
            int v = edge[1];
            int w = edge[2];

            adj[u].push_back({v, w});
            if (!directed) {
                adj[v].push_back({u, w});
            }
        }

        const long long INF = 1e18;

        // 2. Run Dijkstra: Source -> Mid
        long long distToMid = getShortestPath(n, adj, src, mid);
        
        // If we can't even reach mid, the required path is impossible.
        if (distToMid == INF) return -1; 

        // 3. Run Dijkstra: Mid -> Target
        long long distToTarget = getShortestPath(n, adj, mid, target);
        
        // If we reached mid, but can't reach target from mid, it's impossible.
        if (distToTarget == INF) return -1;

        // 4. Combine the paths!
        return distToMid + distToTarget;
    }
};

int main() {
    return 0;
}
