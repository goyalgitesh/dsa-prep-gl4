# Trees - Visual Walkthroughs

## Walkthrough 1: LCA of Binary Tree

```
Tree:       3
          /   \
         5     1
        / \   / \
       6   2 0   8
          / \
         7   4

Find LCA(5, 1):
  dfs(3): left=dfs(5), right=dfs(1)
    dfs(5): node==p → return 5
    dfs(1): node==q → return 1
  left=5 (not null), right=1 (not null) → return 3

Find LCA(5, 4):
  dfs(3): left=dfs(5), right=dfs(1)
    dfs(5): node==p → return 5 (won't recurse further)
    dfs(1): left=dfs(0)=null, right=dfs(8)=null → return null
  left=5, right=null → return 5

Answer: LCA(5,4) = 5 (5 is ancestor of 4)
```

## Walkthrough 2: Binary Tree Maximum Path Sum

```
Tree:    -10
        /    \
       9      20
             /  \
            15   7

dfs(-10):
  left = dfs(9):
    left=dfs(null)=0, right=dfs(null)=0
    result = max(result, 0+0+9) = 9
    return max(0,0)+9 = 9
  right = dfs(20):
    left = dfs(15): return 15, result=max(9,15)=15
    right = dfs(7): return 7, result=max(15,7)=15
    result = max(15, 15+7+20) = 42 ★
    return max(15,7)+20 = 35
  
  left=max(0,9)=9, right=max(0,35)=35
  result = max(42, 9+35+(-10)) = max(42, 34) = 42
  return max(9,35)+(-10) = 25

Answer: 42 (path: 15 → 20 → 7)
```

## Walkthrough 3: Serialize/Deserialize (Preorder)

```
Tree:     1
         / \
        2   3
           / \
          4   5

Serialize: "1,2,#,#,3,4,#,#,5,#,#"
  Visit 1 → "1,"
  Visit 2 → "2," → null → "#," → null → "#,"
  Visit 3 → "3,"
  Visit 4 → "4," → null → "#," → null → "#,"
  Visit 5 → "5," → null → "#," → null → "#,"

Deserialize: stream = [1, 2, #, #, 3, 4, #, #, 5, #, #]
  Read "1" → node(1)
    Read "2" → node(2)
      Read "#" → null (left of 2)
      Read "#" → null (right of 2)
    Read "3" → node(3)
      Read "4" → node(4)
        Read "#" → null
        Read "#" → null
      Read "5" → node(5)
        Read "#" → null
        Read "#" → null
```

## Walkthrough 4: Validate BST with Bounds

```
Tree:     5
         / \
        3   7
       / \
      1   6  ← Invalid! 6 > 5 but in left subtree

isValidBST(5, -∞, +∞):
  5 in (-∞, +∞) ✓
  Check left: isValidBST(3, -∞, 5):
    3 in (-∞, 5) ✓
    Check left: isValidBST(1, -∞, 3): ✓
    Check right: isValidBST(6, 3, 5):
      6 NOT in (3, 5) ✗ → return false!

Answer: false
```

## Walkthrough 5: Distribute Coins

```
Tree:     0
         / \
        3   0

dfs(0):
  left = dfs(3):
    left=dfs(null)=0, right=dfs(null)=0
    moves += |0| + |0| = 0
    return 3-1+0+0 = 2 (excess: 2 coins to send to parent)
  right = dfs(0):
    return 0-1+0+0 = -1 (deficit: needs 1 coin from parent)
  moves += |2| + |-1| = 3
  return 0-1+2+(-1) = 0 (balanced at root)

Answer: 3 moves
```
