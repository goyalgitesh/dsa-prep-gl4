/*
============================================================
 1. Count Contiguous Segments with a Target Sum  (Part 1)
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 2 — Subarrays, Hashing & Top-K

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Given an integer array nums and an integer k, return the number of
 contiguous subarrays whose sum is exactly k. The array may contain
 positive numbers, negative numbers, and zeros.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 nums : list of integers
 k    : target sum (integer)

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 An integer count.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  nums = [1, 1, 1], k = 2
   Output:  2
   Why   :  Valid subarrays are [1, 1] at indices 0..1 and 1..2.

 Example 2
   Input :  nums = [1, 2, 3], k = 3
   Output:  2
   Why   :  Valid subarrays are [1, 2] and [3].

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= len(nums) <= 200000
 - -10^9 <= nums[i] <= 10^9
 - -10^9 <= k <= 10^9
 - The answer fits in a signed 64-bit integer.
============================================================
*/

#include <bits/stdc++.h>
using namespace std;

// TODO: design your interface, implement, and test below.


/*

nums = [1,1,1] , k = 2

left = 1, right = 2
count = 2,  curr_sum = 2, 

*/

long long validSubarrays(vector<int> &nums, int k) {
  int n = nums.size();
  unordered_map<long long,long long> count;
  long long ans = 0;

  count[0] = 1; // initial empty prefix (not an empty subarray in the answer)
  long long prefix = 0;
  for(auto &num : nums) {
    prefix += num;
    ans += count[prefix - k];
    count[prefix]++;
  }

  return ans;

}

int main() {
    return 0;
}
