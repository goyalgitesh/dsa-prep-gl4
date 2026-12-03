/*
============================================================
 6. Random Node / Random Leaf in a Growing Tree
============================================================
 Source     : Google — Onsite ("addNode + getRandomNode, all O(1)")
 Difficulty : Medium
 Day 15 — Gap Fillers (NEW tool: reservoir sampling)

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You start with a root TreeNode. Support:
   addNode(TreeNode* parent, int val) -> create a node, attach to parent.
   getRandomNode()                    -> return a uniformly random node.
 Follow-up:
   getRandomLeafNode()                -> uniformly random among leaves.

 Aim for O(1) (amortized) per operation.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - Tree grows over time; total node count is not known in advance.
 - getRandomNode must be uniform over ALL nodes added so far.
 - The leaf follow-up must stay uniform as nodes stop being leaves when
   they gain a child.

 ---------------------------------------------------------
 NOTE (spoiler-free)
 ---------------------------------------------------------
 Two angles depending on whether you may store all nodes:
   (a) If you can keep a flat list/array of node pointers, getRandomNode
       is just one index pick — O(1). Maintaining the leaf set is the
       interesting part: when a node gets its first child it leaves the
       leaf collection; use the swap-with-last + index-map trick so
       removal is O(1) and the pick stays uniform.
   (b) If you may NOT store them all and only have a stream of nodes, this
       is the textbook reservoir-sampling problem: keep the chosen node
       and replace it with probability 1/count as each new node arrives.
 Be ready to explain WHY reservoir sampling is uniform (induction on the
 nth element). The leaf variant samples only over the current leaf set.
============================================================
*/

import java.util.*;

// Run:  ../run.sh day15-gap-fillers/06-random-tree-node-and-leaf.java      (or: java 06-random-tree-node-and-leaf.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
