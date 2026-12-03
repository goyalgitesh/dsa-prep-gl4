/*
============================================================
 3. Find Shortest Subarray With At Least K Distinct Integers
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 11 — Heaps, K-way Merge & Sliding Window

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Given an integer array nums and an integer k, return the length of
 the shortest contiguous subarray that contains at least k distinct
 integers. A subarray is contiguous, and values are considered
 distinct by their integer value. If no such subarray exists,
 return -1.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 An integer array nums and an integer k.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 The length of the shortest contiguous subarray containing at least
 k distinct integers, or -1 if no such subarray exists.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  ([1, 2, 1, 3, 4], 3)
   Output:  3
   Why   :  The shortest valid subarrays are [2, 1, 3] and
            [1, 3, 4], both of length 3.

 Example 2
   Input :  ([1, 1, 1], 2)
   Output:  -1
   Why   :  There is only 1 distinct integer in the entire array,
            so reaching 2 distinct integers is impossible.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= len(nums) <= 2 * 10^5
 - 1 <= k <= len(nums)
 - -10^9 <= nums[i] <= 10^9

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 Note this asks for "at least k distinct" rather than "exactly k",
 which changes how a window should expand and contract. Watch the
 impossible case where the whole array has fewer than k distinct
 values, and that values span the full signed range.
============================================================
*/

#include <bits/stdc++.h>
using namespace std;

// TODO: design your interface, implement, and test below.

/*
{1,2,1,3,4} , k = 3

seen : {2:1,3:1}
left = 2
right = 3
curr_len = 3
min_len = 3

*/

int atLeastKDistinct(vector<int> &nums, int k) {
  unordered_map<int,int> seen;
  if(nums.size() < k) return -1;

  int left = 0;

  int min_len = INT_MAX;
  for(int right =0; right < nums.size(); right++) {
    seen[nums[right]]++;

    while(seen.size() == k) {
      int curr_len = right-left+1;
      if(curr_len < min_len) {
        min_len = curr_len;
      }
      seen[nums[left]]--;
      if(seen[nums[left]] == 0) seen.erase(nums[left]);
      left++;
    }

  }

  if (min_len == INT_MAX) return -1;
  return min_len;

}

int main() {
    return 0;
}
