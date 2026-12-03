/*
============================================================
 1. Part 1: Top-K Points by Frequency with Distance Tie-Break
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 11 — Heaps, K-way Merge & Sliding Window

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Given a list of 2D integer points, where duplicate points may
 appear, return the top k distinct points ranked by these rules:
   (1) higher frequency first,
   (2) if frequencies tie, smaller squared distance to the origin
       first, and
   (3) if still tied, smaller x first, then smaller y.
 The result must contain exactly k distinct points in ranked order.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 A list of 2D integer points (duplicates may appear) and an
 integer k.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 Exactly k distinct points, in ranked order according to the rules
 above.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  ([[1,1],[2,2],[2,2],[1,1],[2,2],[3,3]], 2)
   Output:  [[2, 2], [1, 1]]
   Why   :  Point [2,2] appears 3 times and [1,1] appears 2
            times, so they are the top 2 distinct points.

 Example 2
   Input :  ([[1,2],[0,2],[1,2],[2,1],[0,2],[2,1],[3,0]], 3)
   Output:  [[0, 2], [1, 2], [2, 1]]
   Why   :  The points [0,2], [1,2], and [2,1] each appear twice.
            Their squared distances are 4, 5, and 5, so [0,2]
            comes first. Between [1,2] and [2,1], x is smaller for
            [1,2].

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= len(points) <= 2 * 10^5
 - -10^4 <= x, y <= 10^4
 - 1 <= k <= number of distinct points

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The ranking is a multi-key comparison; be precise about the exact
 tie-break order and remember "distinct" means duplicates collapse
 before ranking. Watch how squared distance behaves with the full
 negative coordinate range.
============================================================
*/

#include <bits/stdc++.h>
using namespace std;

// TODO: design your interface, implement, and test below

#include <bits/stdc++.h>
using namespace std;

class Solution {
    // 1. Clean struct to hold our point data
    struct PointInfo {
        int x, y, freq;
        long long dist;
    };

    // 2. The "Inverted" Comparator for the Min-Heap
    struct Compare {
        bool operator()(const PointInfo& a, const PointInfo& b) {
            if (a.freq != b.freq) return a.freq > b.freq; 
            if (a.dist != b.dist) return a.dist < b.dist; 
            if (a.x != b.x) return a.x < b.x;             
            return a.y < b.y;                             
        }
    };

public:
    vector<vector<int>> distinctPoints(vector<vector<int>>& points, int k) {
        unordered_map<string, int> counts;
        
        // 3. Populate the map using the Readable String Hack
        for (const auto& p : points) {
            string key = to_string(p[0]) + "," + to_string(p[1]);
            counts[key]++;
        }

        priority_queue<PointInfo, vector<PointInfo>, Compare> minHeap;

        // 4. Process the map
        for (const auto& [key, freq] : counts) {
            // Unpack the string back into x and y
            int comma_pos = key.find(',');
            int x = stoi(key.substr(0, comma_pos));
            int y = stoi(key.substr(comma_pos + 1));
            
            // Calculate distance
            long long dist = 1LL * x * x + 1LL * y * y;
            
            minHeap.push({x, y, freq, dist});
            
            // Keep heap size strictly at K
            if (minHeap.size() > k) {
                minHeap.pop();
            }
        }

        // 5. Extract results
        vector<vector<int>> result;
        while (!minHeap.empty()) {
            PointInfo p = minHeap.top();
            minHeap.pop();
            result.push_back({p.x, p.y});
        }

        // 6. Reverse to get the best elements at the front
        reverse(result.begin(), result.end());

        return result;
    }
};




int main() {
    return 0;
}
