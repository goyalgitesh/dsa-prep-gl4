/*
============================================================
 4. Find longest increasing contiguous subarray
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium   (Technical Screen)
 Day 1 — Arrays & Prefix Sums

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given an integer array nums (length n).

 Part 1
 Find the length of the longest contiguous subarray that is
 strictly increasing (i.e., for every adjacent pair in the
 subarray, a[i] < a[i+1]).
   Input  : nums: int[]
   Output : maxLen: int

 Follow-up
 Now suppose you may modify (replace) the value of at most one
 element within a chosen contiguous subarray (replace it with any
 integer value you want) in order to make that subarray strictly
 increasing. Return the maximum possible length of a contiguous
 subarray that can be made strictly increasing with <= 1
 replacement.

 Clarification/assumption (make explicit in interview): The
 replacement value is unconstrained (can be any integer), and you
 are asked only for the maximum achievable length.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 nums : an integer array of length n.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 Part 1   : maxLen, the length of the longest strictly increasing
            contiguous subarray.
 Follow-up: the maximum length of a contiguous subarray that can be
            made strictly increasing with at most one replacement.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1 (Part 1)
   Input :  nums = [1, 2, 2, 3, 4]
   Output:  3
   Why   :  longest strictly increasing contiguous subarray is
            [2, 3, 4], so maxLen = 3.

 Example 2 (Follow-up)
   Input :  nums = [1, 5, 3, 4]
   Output:  4
   Why   :  by replacing 5 with 2, the whole array can become
            [1, 2, 3, 4], so the answer is 4.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= n <= 2e5
 - -1e9 <= nums[i] <= 1e9
 - Aim for better than O(n^2) in the follow-up.

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 "Strictly" increasing matters at equal adjacent values; in the
 follow-up be careful about where a single replacement can bridge
 two runs and whether such a bridge is actually feasible given the
 surrounding values.
============================================================
*/

#include <bits/stdc++.h>
using namespace std;

// TODO: design your interface, implement, and test below.

/*

*/

int longestContiguousSubsequenceII(vector<int>& nums) {
        int n = nums.size();
        
        // 1. Handle edge cases immediately
        if (n <= 1) return n;

        vector<int> left(n, 1);
        vector<int> right(n, 1);

        int curr_length = 1;
        int max_original = 1; // Track the best sequence we already have

        // 2. Build the LEFT state array
        for (int i = 1; i < n; i++) {
            if (nums[i] > nums[i - 1]) {
                left[i] = ++curr_length;
            } else {
                left[i] = 1;
                curr_length = 1;
            }
            max_original = max(max_original, left[i]);
        }

        // 3. Build the RIGHT state array
        curr_length = 1;
        for (int i = n - 2; i >= 0; i--) {
            if (nums[i] < nums[i + 1]) {
                right[i] = ++curr_length;
            } else {
                curr_length = 1;
                right[i] = curr_length;
            }
        }

        // 4. The Default Best: We can always extend the longest existing sequence by 1 
        // (unless it already spans the entire array)
        int ans = min(n, max_original + 1);

        // 5. Try to bridge sequences
        // Notice the bound is i < n - 1
        for (int i = 1; i < n - 1; i++) {
            if (nums[i + 1] - nums[i - 1] >= 2) { 
                int bridge_length = left[i - 1] + 1 + right[i + 1];
                ans = max(ans, bridge_length);
            }
        }

        return ans;
    }



int longestContiguousSubsequence(vector<int> &nums) {
  int n = nums.size();

  int ans = 1;
  int curr_len =1;

  for(int i=1; i<nums.size(); i++) {
    if(nums[i] > nums[i-1]) {
      curr_len++;
      ans = max(ans,curr_len);
    }
    else curr_len = 1;
  }

  return ans;
 
}

int main() {
    return 0;
}
