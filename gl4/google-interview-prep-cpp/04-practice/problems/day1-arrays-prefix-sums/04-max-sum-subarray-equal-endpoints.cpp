/*
============================================================
 4. Maximum-Sum Subarray with Equal Endpoints  (Part 3)
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 1 — Arrays & Prefix Sums

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Given an integer array a, find indices (i, j) such that
   0 <= i <= j < n, a[i] == a[j],
 and the subarray sum a[i] + a[i+1] + ... + a[j] is as large as possible.

 Return one optimal pair. If multiple pairs achieve the same maximum sum,
 return the one with the smallest i; if there is still a tie, return the
 one with the smallest j. If the array is empty, return None.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 a : list of integers

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 An (i, j) pair, or None if a is empty.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [2, -1, 2]
   Output:  (0, 2)
   Why   :  Endpoints match and the subarray sum is 3, better than any
            single-element choice.

 Example 2
   Input :  [5, -10, 5, 5]
   Output:  (2, 3)
   Why   :  Best valid subarray is [5, 5] from indices 2 to 3, sum 10.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= len(a) <= 200000
============================================================
*/



/*
nums = [5,-10,5,5]
prefixSum = [0,5,-5,0,5]

lookups = {
5 : {0,2,3}
-10 : {1}
}

max_l = 2
max_r = 3
res = 0

l = 0, r = 2
curr_sum = 3 - 0 = 3


*/


#include <bits/stdc++.h>
using namespace std;


class Solution {
public:
    vector<int> findMaximumValuePair(vector<int>& nums) {
        if (nums.empty()) return {};

        int n = nums.size();
        
        // prefix[k] stores the sum of nums[0...k-1]
        // This makes sum(i, j) exactly prefix[j+1] - prefix[i]
        vector<long long> prefix(n + 1, 0);
        for (int i = 0; i < n; i++) {
            prefix[i + 1] = prefix[i] + nums[i];
        }

        // Maps a value to the index 'i' that gave the minimum prefix[i]
        unordered_map<int, int> min_prefix_idx;

        long long max_sum = LLONG_MIN;
        int best_i = -1;
        int best_j = -1;

        for (int j = 0; j < n; j++) {
            int val = nums[j];

            // 1. Update the map with the best 'i' so far for this value
            // We use strictly less than (<) to preserve the smallest 'i' for tie-breakers!
            if (!min_prefix_idx.count(val) || prefix[j] < prefix[min_prefix_idx[val]]) {
                min_prefix_idx[val] = j;
            }

            // 2. Calculate the best sum ending at 'j'
            int i = min_prefix_idx[val];
            long long curr_sum = prefix[j + 1] - prefix[i];

            // 3. Evaluate and apply tie-breaker rules
            if (curr_sum > max_sum) {
                max_sum = curr_sum;
                best_i = i;
                best_j = j;
            } else if (curr_sum == max_sum) {
                // Tie-breaker rule: smallest i, then smallest j
                if (i < best_i || (i == best_i && j < best_j)) {
                    best_i = i;
                    best_j = j;
                }
            }
        }

        return {best_i, best_j};
    }
};


// TODO: design your interface, implement, and test below.

int main() {
    return 0;
}
