/*
============================================================
 1. Find Largest Subset Sharing a Common Digit
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Easy  (warm-up)
 Day 1 — Arrays & Prefix Sums

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given an array nums of length N, where each element is a
 two-digit integer from 10 to 99 inclusive.

 Choose as many elements as possible so that all chosen elements share
 at least one common digit. That means there must exist some digit d
 from 0 to 9 such that every selected number contains d in either its
 tens place or ones place.

 Return the maximum possible number of elements you can choose.

 Notes:
   - Duplicate numbers count as separate elements.
   - A number like 11 contains digit 1, but it should only be counted
     once for digit 1.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 nums : list of two-digit integers (10..99)

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 An integer: the maximum count of elements sharing a common digit.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [52, 25, 11, 52, 34, 55]
   Output:  4
   Why   :  Digit 5 appears in 52, 25, 52, and 55, so the largest
            valid subset has size 4.

 Example 2
   Input :  [71, 23, 57, 15]
   Output:  2
   Why   :  Best possible size is 2. e.g. 71 and 57 share digit 7;
            71 and 15 share 1; 57 and 15 share 5.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= N <= 100
 - 10 <= nums[i] <= 99
 - Each nums[i] is a strictly two-digit integer
============================================================
*/

#include <bits/stdc++.h>
using namespace std;


int countElements(vector<int> &nums) {
   if(nums.size() == 1) return 1;
   
   unordered_map<int,int> digitCounts;
   
   for(auto &val : nums) {
    int temp = val;
    int digit1 = temp%10;
    int digit2 = temp/10;
    if(digit1 != digit2) {
      digitCounts[digit1]++;
      digitCounts[digit2]++;
    }
    else {
      digitCounts[digit1]++; // increment once
    }
    
  }


  int ans = 0;
  for(auto it : digitCounts) {
    int count = it.second;
    ans = max(ans,count);
  }

  return ans;

}

int main() {
    return 0;
}
