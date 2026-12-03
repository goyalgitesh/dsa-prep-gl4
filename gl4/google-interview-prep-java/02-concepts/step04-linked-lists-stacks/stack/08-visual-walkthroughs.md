# 08 - Visual Walkthroughs

## Walkthrough 1: Basic Calculator - "3 + (2 - (1 + 4))"

### Algorithm: Track result + sign, push context on `(`, pop on `)`

```
State: result=0, sign=+1, num=0
Stack (nums): []
Stack (signs): []

Step 1: '3' -> num=3
Step 2: ' ' -> skip
Step 3: '+' -> result = 0 + 1*3 = 3, sign=+1, num=0
Step 4: ' ' -> skip
Step 5: '(' -> push(result=3), push(sign=+1), reset: result=0, sign=+1

    Stack (nums):  [3]
    Stack (signs): [+1]
    result=0, sign=+1, num=0

Step 6: '2' -> num=2
Step 7: ' ' -> skip
Step 8: '-' -> result = 0 + 1*2 = 2, sign=-1, num=0
Step 9: ' ' -> skip
Step 10: '(' -> push(result=2), push(sign=-1), reset: result=0, sign=+1

    Stack (nums):  [3, 2]
    Stack (signs): [+1, -1]
    result=0, sign=+1, num=0

Step 11: '1' -> num=1
Step 12: ' ' -> skip
Step 13: '+' -> result = 0 + 1*1 = 1, sign=+1, num=0
Step 14: '4' -> num=4
Step 15: ')' -> result = 1 + 1*4 = 5, num=0
          Pop: result = 2 + (-1)*5 = -3

    Stack (nums):  [3]
    Stack (signs): [+1]
    result=-3, num=0

Step 16: ')' -> (no pending num)
          Pop: result = 3 + (+1)*(-3) = 0

    Stack (nums):  []
    Stack (signs): []
    result=0

Final: result + sign*num = 0 + 1*0 = 0
```

**Wait, let's verify**: `3 + (2 - (1 + 4))` = `3 + (2 - 5)` = `3 + (-3)` = `0`. Correct!

### Key State Diagram

```
Depth 0:  result=3  ──push──>  result=2  ──push──>  result=5
                                                         │
                                                     pop (sign=-1)
                                                         │
                         result=-3  <────────────────────┘
                              │
                          pop (sign=+1)
                              │
          result=0  <─────────┘

Final answer: 0
```

---

## Walkthrough 2: Decode String - "3[a2[bc]]"

### Algorithm: Two stacks (strings + counts)

```
State: current="", num=0
String Stack: []
Num Stack: []

Step 1: '3' -> num=3
Step 2: '[' -> push(current=""), push(num=3), reset: current="", num=0

    String Stack: [""]
    Num Stack:    [3]
    current="", num=0

Step 3: 'a' -> current="a"
Step 4: '2' -> num=2
Step 5: '[' -> push(current="a"), push(num=2), reset: current="", num=0

    String Stack: ["", "a"]
    Num Stack:    [3, 2]
    current="", num=0

Step 6: 'b' -> current="b"
Step 7: 'c' -> current="bc"
Step 8: ']' -> decoded = "bc"
              pop string: parent = "a"
              pop num: repeat = 2
              current = "a" + "bc"*2 = "abcbc"

    String Stack: [""]
    Num Stack:    [3]
    current="abcbc"

Step 9: ']' -> decoded = "abcbc"
              pop string: parent = ""
              pop num: repeat = 3
              current = "" + "abcbc"*3 = "abcbcabcbcabcbc"

    String Stack: []
    Num Stack:    []
    current="abcbcabcbcabcbc"

Final: "abcbcabcbcabcbc"
```

### Nesting Visualization

```
3[a2[bc]]

Level 0: "" ─── waiting for level 1 result, will repeat 3x
              │
Level 1: "a" ─── waiting for level 2 result, will repeat 2x
                   │
Level 2: "bc" ─── complete!
                   │
Level 1: "a" + "bc"*2 = "abcbc" ─── complete!
              │
Level 0: "" + "abcbc"*3 = "abcbcabcbcabcbc" ─── complete!
```

---

## Walkthrough 3: Asteroid Collision - [5, 10, -5, -10, -15]

### Algorithm: Stack processes left-to-right, resolve collisions on negative asteroids

```
Stack: []

Step 1: asteroid = 5 (moving right)
  No collision possible (stack empty or no opposing direction)
  Push 5
  Stack: [5]

Step 2: asteroid = 10 (moving right)
  No collision (both moving right)
  Push 10
  Stack: [5, 10]

Step 3: asteroid = -5 (moving left)
  Collision check: top=10 (right), current=-5 (left) -> COLLISION
    |10| > |-5| -> current destroyed
  Stack: [5, 10]

Step 4: asteroid = -10 (moving left)
  Collision check: top=10 (right), current=-10 (left) -> COLLISION
    |10| == |-10| -> BOTH destroyed
  Stack: [5]

Step 5: asteroid = -15 (moving left)
  Collision check: top=5 (right), current=-15 (left) -> COLLISION
    |5| < |-15| -> top destroyed, current survives (health doesn't change here)
    Pop 5
  Stack: []
  No more right-moving asteroids in stack
  Push -15
  Stack: [-15]

Final: [-15]
```

### State Diagram

```
Input:  [5, 10, -5, -10, -15]

Stack states after each element:
  [5]              <- 5 pushed
  [5, 10]         <- 10 pushed (same direction)
  [5, 10]         <- -5 destroyed by 10
  [5]             <- -10 destroys 10, both gone
  [-15]           <- -15 destroys 5, survives

Collision Resolution Detail for -15:
  Stack: [5]    incoming: -15
  ┌─────────────────────────┐
  │  5 -->    <-- -15       │
  │  |5| < |-15|           │
  │  5 destroyed            │
  │  Stack: []              │
  │  -15 survives, pushed   │
  └─────────────────────────┘
```

### More Complex Example: [8, -8, 6, -4, -6, 3]

```
Stack states:
  [8]          <- push 8
  []           <- -8 collides with 8, equal, both destroyed
  [6]          <- push 6
  [6]          <- -4 collides with 6, 6 wins (6 > 4)
  []           <- -6 collides with 6, equal, both destroyed
  [3]          <- push 3 (no collision, nothing moving right to collide with)

Wait - 3 is moving RIGHT and stack is empty, so just push.
Final: [3]
```

---

## Walkthrough 4: Longest Valid Parentheses - ")()())"

### Algorithm: Index stack with boundary marker

```
Stack: [-1]  (boundary marker)
maxLen = 0

i=0: ')' -> pop -> Stack: []
  Stack empty after pop -> push i=0 as new boundary
  Stack: [0]

i=1: '(' -> push index 1
  Stack: [0, 1]

i=2: ')' -> pop index 1 -> Stack: [0]
  Not empty -> length = 2 - 0 = 2, maxLen = 2
  Stack: [0]

i=3: '(' -> push index 3
  Stack: [0, 3]

i=4: ')' -> pop index 3 -> Stack: [0]
  Not empty -> length = 4 - 0 = 4, maxLen = 4
  Stack: [0]

i=5: ')' -> pop index 0 -> Stack: []
  Stack empty after pop -> push i=5 as new boundary
  Stack: [5]

Final: maxLen = 4 (substring "()()" from index 1 to 4)
```

### Visual

```
String: ) ( ) ( ) )
Index:  0 1 2 3 4 5

Stack evolution:
[-1] -> [0] -> [0,1] -> [0] -> [0,3] -> [0] -> [5]
               pop 1         pop 3         pop 0
              len=2-0=2    len=4-0=4      empty->boundary

The boundary marker (bottom of stack) tells us:
"The last position where we had an unmatched ')' "
Valid length = current_index - boundary
```

---

## General Stack Visualization Pattern

For any stack problem, draw this table:

```
| Step | Input | Action | Stack State | Result/Notes |
|------|-------|--------|-------------|--------------|
| 1    | ...   | push/pop/skip | [...] | ...   |
| 2    | ...   | ...    | [...]       | ...          |
```

This is the most effective way to:
1. Debug your solution
2. Explain your approach to an interviewer
3. Verify edge cases
