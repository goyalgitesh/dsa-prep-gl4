/*
============================================================
 4. Find k pairs with smallest sums
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Easy   (Technical Screen)
 Day 11 — Heaps, K-way Merge & Sliding Window

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given two sorted integer arrays arr1 and arr2 (each sorted
 in non-decreasing order), and an integer k.
 Consider all possible pairs formed by taking one element from arr1
 and one element from arr2. For indices i and j, the pair is
 (arr1[i], arr2[j]) with sum arr1[i] + arr2[j].
 Your task is to return the k pairs (arr1[i], arr2[j]) with the
 smallest sums. If there are fewer than k total possible pairs,
 return all possible pairs.
 You may return the pairs in any order.

 Function Signature (one possible form):
   kSmallestPairs(arr1: List[int], arr2: List[int], k: int)
       -> List[Tuple[int, int]]

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 Two sorted integer arrays arr1 and arr2 (each non-decreasing) and
 an integer k.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 The k pairs (arr1[i], arr2[j]) with the smallest sums (or all
 pairs if fewer than k exist). Order among returned pairs does not
 matter.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  arr1 = [1, 7, 11], arr2 = [2, 4, 6], k = 3
   Output:  [(1, 2), (1, 4), (1, 6)]
   Why   :  All possible pairs and their sums are:
              (1, 2) -> 3      (7, 6)  -> 13
              (1, 4) -> 5      (11, 2) -> 13
              (1, 6) -> 7      (11, 4) -> 15
              (7, 2) -> 9      (11, 6) -> 17
              (7, 4) -> 11
            The 3 pairs with the smallest sums are
            [(1, 2), (1, 4), (1, 6)]. (Order does not matter.)

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - arr1 and arr2 are each sorted in non-decreasing order.
 - You may assume the arrays are large, so a solution that
   explicitly generates and sorts all len(arr1) * len(arr2) pairs
   is too slow.
 (No formal numeric constraints in source — construct your own to
 validate.)

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The source explicitly asks you to beat the brute-force
 len(arr1) * len(arr2) generate-and-sort approach and to analyze
 time/space complexity. Mind the case where total pairs are fewer
 than k, and that the inputs are already sorted.
============================================================
*/

#include <bits/stdc++.h>
using namespace std;

// TODO: design your interface, implement, and test below.
class Solution {
public:
/*
Let's completely forget about code for a second and look at this like a 
physical spreadsheet.Imagine arr1 = [1, 7, 11] and arr2 = [2, 4, 6]. 
We can map every possible combination on a grid where we add the row 
and the column together:
             Col 0(2)  Col 1(4)  Col 2(6)
Row 0(1)       3         5        7
Row 1(7)       9        11       13
Row 2(11)     13        15       17


Because both arrays are sorted, this grid has two absolute rules:
As you move Right ($\rightarrow$), the numbers strictly increase.
As you move Down ($\downarrow$), the numbers strictly increase.

The "Why j+1?" 
Logic

Step 1: The InitializationBefore our loop even starts, we push the 
entire first column into our Min-Heap.
Our heap now contains the starting point of every single row: 3, 9, and 13.

Step 2: The PopWe ask the heap for the absolute smallest number. 
It pops out the 3 (from Row 0, Col 0). 
We put 3 in our final answer.

Step 3: The Replacement (The Trick)Now that 3 is gone, 
we need to add new candidates to the heap. What are the potential 
"next smallest" numbers to replace it? Looking at the grid, the next smallest 
number could either be:The number to the right: 5 (Row 0, Col 1)
The number below it: 9 (Row 1, Col 0)But wait... 9 is already inside the heap! 
We put it there during Step 1 when we loaded the entire first column.
Because the "downward" neighbor is already sitting in the heap waiting its turn, 
the only new candidate we need to invite to the competition is the "rightward" 
neighbor (j + 1).So, we push 5 (Row 0, Col 1) into the heap.

Step 4: RepeatThe heap now contains 5, 9, and 13.The heap pops 5. 
We add 5 to our result.We look at where 5 came from (Row 0, Col 1). 
The downward neighbor (11) is safely blocked by 9 which is already in the heap. 
So we only invite the rightward neighbor: 7 (Row 0, Col 2).

By loading the first column initially, we completely eliminate the need to ever 
look "down." We only ever need to walk to the "right" (j + 1) along the rows 
as they win the Min-Heap competition.



*/

    vector<vector<int>> kSmallestPairs(vector<int>& arr1, vector<int>& arr2, int k) {
        vector<vector<int>> res;
        if (arr1.empty() || arr2.empty() || k <= 0) return res;

        // Min-Heap stores vectors of: {sum, index_in_arr1, index_in_arr2}
        // Custom comparator to make it a Min-Heap based on the sum (index 0)
        auto comp = [](const vector<int>& a, const vector<int>& b) {
            return a[0] > b[0]; 
        };
        priority_queue<vector<int>, vector<vector<int>>, decltype(comp)> minHeap(comp);

        // 1. Initialize the heap with the first element of each row.
        // Optimization: We never need more than 'k' rows!
        int limit = min((int)arr1.size(), k);
        for (int i = 0; i < limit; i++) {
            minHeap.push({arr1[i] + arr2[0], i, 0});
        }

        // 2. Extract exactly K times
        while (k-- > 0 && !minHeap.empty()) {
            auto top = minHeap.top();
            minHeap.pop();
            
            int i = top[1];
            int j = top[2];
            
            // Add the smallest pair to our result
            res.push_back({arr1[i], arr2[j]});

            // 3. Push the NEXT element in the same row (i, j + 1)
            if (j + 1 < arr2.size()) {
                minHeap.push({arr1[i] + arr2[j + 1], i, j + 1});
            }
        }

        return res;
    }
};

int main() {
    return 0;
}
