/*
============================================================
 2. Online Target-Sum Subarray Counting for a Stream  (Part 2)
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 2 — Subarrays, Hashing & Top-K

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Numbers arrive one by one in a stream. After each new number arrives,
 report the total number of contiguous subarrays seen so far whose sum
 is exactly k. Your algorithm should update its answer online instead of
 recomputing from scratch after every arrival.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 stream : list of integers (arriving one at a time)
 k      : target sum (integer)

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 A list: the running total after each arrival.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  stream = [1, 1, 1], k = 2
   Output:  [0, 1, 2]
   Why   :  After each step the count becomes 0, then 1, then 2.

/*
3 < k => 0
3 +4 = k => 1
3 + 4 + 7 => 2

 Example 2
   Input :  stream = [3, 4, 7, 2, -3, 1, 4, 2], k = 7
   Output:  [0, 1, 2, 2, 2, 3, 3, 4]
   Why   :  Running total after each arrival.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= len(stream) <= 200000
 - -10^9 <= stream[i] <= 10^9
 - -10^9 <= k <= 10^9
============================================================
*/

#include <bits/stdc++.h>
using namespace std;


vector<int> totalSubarrays(vector<int> &nums, int k) {
  unordered_map<long long,int>> prefixMap;

  prefixMap[0] = 1; // always 1 subarray of 0 

  vector<int> ans;

  int curr_prefix_sum = 0;
  int totalSubarrays = 0;

  for(auto &num : nums) {

    curr_prefix_sum += num;

    int target_to_remove =  curr_prefix_sum - k;

    if(prefixMap.count(target_to_remove)) {
      totalSubarrays += prefixMap[target_to_remove];
    }

    ans.push_back(totalSubarrays);

    prefixMap[curr_prefix_sum]++;

  }

  return ans;

}

// TODO: design your interface, implement, and test below.

int main() {
    return 0;
}
