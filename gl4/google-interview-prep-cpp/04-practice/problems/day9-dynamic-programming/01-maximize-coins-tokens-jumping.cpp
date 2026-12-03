/*
============================================================
 1. Maximize Coins Collected by Tokens Jumping +3
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 9 — Dynamic Programming

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given a single-player board game represented by a string
 board of length N. Each character is one of:
   '.': empty cell
   'T': a player token
   'C': a coin

 A move consists of selecting one token at index i and moving it
 exactly 3 positions to the right, from i to i + 3.

 Rules:
   - A move is only allowed if i + 3 < N.
   - A move is not allowed if the destination cell currently
     contains another token ('T').
   - The token does not interact with the two intermediate cells.
   - If a token lands on a cell containing a coin ('C'), that coin
     is collected and removed.
   - Tokens may be moved multiple times.

 Return the maximum number of coins that can be collected.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 board : a string of length N over the alphabet {'.', 'T', 'C'}.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 The maximum number of coins that can be collected.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  "TT.T.CCCCC"
   Output:  3
   Why   :  Split by indices modulo 3. Coins at indices 6, 7,
            and 9 each have a token earlier in the same lane, so
            they can be collected. Coins at 5 and 8 cannot.

 Example 2
   Input :  "T...CCCC"
   Output:  1
   Why   :  Only the coin at index 6 is in the same modulo-3 lane
            as the token at index 0. The other coins are
            unreachable.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= len(board) <= 100
 - Each character of board is one of '.', 'T', or 'C'.

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The fixed step size partitions the board into independent
 groups; think about which cells can ever influence which others,
 and what "another token blocks the destination" means when many
 tokens share the same group.
============================================================
*/

#include <bits/stdc++.h>
using namespace std;

// TODO: design your interface, implement, and test below.

class Solution {
public:
    int maxCoins(string board) {
        int n = board.size();
        int totalCoins = 0;

        // Check each of the 3 independent modulo lanes
        for (int lane = 0; lane < 3; lane++) {
            bool seenToken = false;
            
            // Traverse the current lane
            for (int i = lane; i < n; i += 3) {
                if (board[i] == 'T') {
                    seenToken = true; 
                } 
                else if (board[i] == 'C' && seenToken) {
                    // If we found a coin and there is a token anywhere 
                    // behind it in this lane, we can collect it!
                    totalCoins++;
                }
            }
        }

        return totalCoins;
    }
};

int main() {
    return 0;
}
