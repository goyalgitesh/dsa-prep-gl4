/*
============================================================
 6. Check Pivot After Removing One Element
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Hard
 Day 1 — Arrays & Prefix Sums

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given an integer array nums. You must remove exactly one element
 (choose one index to delete). The remaining elements stay in their
 original relative order.

 A pivot index in an array is an index p such that the sum of elements
 strictly to the left of p equals the sum of elements strictly to the
 right of p.

 Return True if there exists some single element you can remove so that
 the resulting array has at least one pivot index. Otherwise return False.

 Notes:
   - The pivot element itself is not included in either sum.
   - Empty sides have sum 0.
   - Pivot indices are checked only after the removal.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 nums : list of integers

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 A boolean.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [1, 2]
   Output:  True
   Why   :  Remove either element. The remaining single-element array has
            index 0 as a pivot because both side sums are 0.

 Example 2
   Input :  [2, 1, 1, 2]
   Output:  True
   Why   :  Remove one of the middle 1s to get [2, 1, 2]. Index 1 is a
            pivot because the left sum and right sum are both 2.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 2 <= len(nums) <= 2 * 10^5
 - -10^9 <= nums[i] <= 10^9
 - The total sum can exceed 32-bit range; use 64-bit arithmetic.
============================================================
*/

#include <bits/stdc++.h>
using namespace std;

// TODO: design your interface, implement, and test below.


// [1,2]
// total = 2

// rightFreq : {"2" : 1, 1: 1}
// leftFreq  : {}
// leftSum : 
// rightSum : 
// need : 
// cut : 0
// element : 1

bool checkPivotExistence(vector<int> &nums) {
  int n = nums.size();
  long long total = accumulate(nums.begin(),nums.end(),0);
  
  if(n <= 2) return true;
 
unordered_map<long long,long long> leftFreq;
unordered_map<long long,long long> rightFreq;

  for(auto &x : nums) {
    rightFreq[x]++;
  }

  long long leftSum = 0;
  long long rightSum = 0;
  for(int pivot=0; pivot<n; pivot++) {
    long long element = nums[pivot];
    rightSum = total - leftSum - element;
    rightFreq[element]--;
    if(rightFreq[element] == 0) rightFreq.erase(element);

    if(leftSum > rightSum) {
      int need = leftSum - rightSum;
      if(leftFreq.count(need)) return true;
    }

    if(rightSum > leftSum) {
      int need = rightSum - leftSum;
      if(rightFreq.count(need)) return true;
    }

    leftFreq[element]++;
    leftSum += element; // move current element
  }

  return false;
}

int main() {
    return 0;
}
