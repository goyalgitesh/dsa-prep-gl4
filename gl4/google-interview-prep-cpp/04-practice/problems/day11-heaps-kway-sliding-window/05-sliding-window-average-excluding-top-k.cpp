/*
============================================================
 5. Compute sliding-window average excluding top k
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium   (Technical Screen)
 Day 11 — Heaps, K-way Merge & Sliding Window

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given an integer array nums, a window size windowSize = w,
 and an integer k.
 For every contiguous subarray (window) of length w as the window
 slides from left to right by 1, compute the average of the
 elements after removing the largest k elements in that window.
 More precisely, for each window nums[i .. i+w-1]:
   1. Identify the k largest values in the window (if there are
      ties, removing any k elements among the maximum values is
      fine).
   2. Remove those k elements.
   3. Compute the arithmetic mean of the remaining w - k elements.
 Return the list of averages in order, one per window.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - nums: array of integers
 - w: window size (1 <= w <= len(nums))
 - k: number of largest elements to exclude (0 <= k < w)

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 An array ans of length len(nums) - w + 1, where ans[i] is the
 average for the window starting at index i.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  w = 3, k = 1, nums = [1, 3, 2, 6, 4]
   Output:  [1.5, 2.5, 3.0]
   Why   :  Window [1,3,2] remove max 3 -> average of [1,2] = 1.5
            Window [3,2,6] remove max 6 -> average of [3,2] = 2.5
            Window [2,6,4] remove max 6 -> average of [2,4] = 3.0

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= w <= len(nums)
 - 0 <= k < w
 - Use floating-point averages (do not floor/round unless
   specified).
 - Constraints are not provided; propose an algorithm more
   efficient than recomputing from scratch for each window.

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The source asks for something better than recomputing each window
 from scratch, so think about incremental maintenance as the window
 slides. Mind tie handling when the k-th largest value repeats and
 the boundary where k could equal w-1.
============================================================
*/

#include <bits/stdc++.h>
using namespace std;


vector<double> averageExcludingK(vector<int> &nums, int w, int k) {
  int left = 0;
  int right = 0;
  priority_queue<int> max_heap;
  vector<double> res;

  for(int i=0; i<nums.size(); i++) {
    max_heap.push(nums[i]);
    if((i+1)%w == 0) { // means we inseted
      int to_remove = k;
      while(!max_heap.empty() && to_remove--) {
        max_heap.pop();
      }
      double sum = 0;
      int n = max_heap.size();
      while(!max_heap.empty()) {
        sum += max_heap.top();
        max_heap.pop();
      }
      double avg = sum/n;
      res.push_back(avg);
    }
  
  }


}

int main() {
    return 0;
}
