# Day 22 (Wed Sep 2) — Arrays In-Place + Matrix — 5 problems

Concepts: `concepts/matrix/`, `hash-design-master-framework/05-index-as-hash-toolkit.md`

**Today's one idea.** When the question says O(1) extra space, the answer must be stored
inside the input itself. There are five ways to do that, and today is one per problem.

| Trick | Problem | What gets stored in the input |
|---|---|---|
| Value sits at its own index | LC 41 | Value v moves to index v-1, so presence becomes position |
| The tail already tells you where to change | LC 31 | The falling tail is already the largest arrangement |
| Two flips make a rotation | LC 48 | Transpose, then reverse each row |
| Borrow a row and a column as notepads | LC 73 | Row 0 and column 0 hold the zero flags |
| Two directions of running product | LC 238 | The output array holds the left products first |

Recognition cue for the whole day: the phrase "in place" or "O(1) extra space". Ask what
can be written into the input that will not be read again.

---

### 45-min SIM — do this one as a full timed interview

## Q1. Smallest unused ticket number · LC 41 — First Missing Positive

**The problem (as an interviewer would say it)**
A queue system hands out numbered tickets starting at 1. You have the list of tickets
currently held by people in the room. The list is unsorted, may repeat, and may contain
junk values such as zero or negatives. Report the smallest positive ticket number that
nobody in the room holds. It must run in linear time and use no extra arrays.

**Input / Output**
- Input: `nums` (array of ints, any values, may repeat)
- Output: the smallest positive integer missing from the array
- Constraints: 1 <= n <= 100000, values from `Integer.MIN_VALUE` to `Integer.MAX_VALUE`

**Example**
```
Input:  nums = [3,4,-1,1]
Output: 2
Why:    1 is held, 2 is not, so 2 is the smallest missing positive number.
```

**How to recognise it (under 2 minutes)**
- "smallest missing positive" plus O(1) space -> the array itself must store presence.
- With n slots the answer can only be 1 through n+1, so anything outside that is noise.
- Values in range become their own index, which is the index-as-hash idea.
- After placing, the first slot that does not hold its own number names the answer.

**The idea in plain words**
With n slots, the answer is somewhere between 1 and n+1. Values at or below zero, and
values above n, can never be the answer, so their slots are free for reuse.

Walk the array and send each in-range value to its home slot, which is `value - 1`. Keep
swapping the current slot until it holds something out of range or something already home.
Then scan once. The first slot whose value is not its index plus one names the answer.

*Key insight:* the guard compares values, not indices. Writing it as "does the home slot
already hold this value" makes a duplicate a no-op instead of an endless swap.

**Why the swap loop finishes, in plain words**
Every swap puts one value into its final slot. A value in its own slot is never moved
again, because the guard refuses to touch a satisfied slot. There are only n slots, so the
whole outer loop performs at most n swaps. The total work is therefore linear.

**Approach step by step**
1. For each index, look at the value there.
2. While the value is between 1 and n, and its home slot does not already hold it, swap.
3. Move to the next index once the current slot is settled.
4. Scan the array and return the first `index + 1` where the value is not `index + 1`.
5. Return n+1 when every slot holds its own number.

**Complexity**
- Time: O(n) because there are at most n swaps in total, plus two linear scans.
- Space: O(1) because the placement happens inside the input.

**Edge cases to say out loud**
- Ask whether the input may be mutated. If not, the answer is a hash set at O(n) space.
- Empty array: the answer is 1.
- `[1]` gives 2, and `[2]` gives 1.
- All negatives or all zeros: the answer is 1.
- All values above n, such as `[10,20,30]`: the answer is 1.
- A complete run such as `[1,2,3]`: the answer is n+1, which is 4.
- Duplicates such as `[1,1]` give 2, and this is the case the value guard exists for.
- `Integer.MIN_VALUE` is filtered by the range check before any arithmetic, so nothing overflows.

**Java solution**
```java
class Solution {
    public int firstMissingPositive(int[] nums) {
        final int n = nums.length;

        // Phase 1: send every value between 1 and n to its home slot.
        for (int index = 0; index < n; ++index) {
            while (belongsInsideArray(nums[index], n) && !isAlreadyHome(nums, nums[index])) {
                final int home = homeIndexOf(nums[index]);
                int temp = nums[index];
                nums[index] = nums[home];
                nums[home] = temp;
            }
        }

        // Phase 2: the first slot not holding its own number names the answer.
        for (int index = 0; index < n; ++index)
            if (nums[index] != index + 1) return index + 1;

        return n + 1;   // every number from 1 to n is present
    }

    private static boolean belongsInsideArray(int value, int size) {
        return value >= 1 && value <= size;
    }

    private static int homeIndexOf(int value) { return value - 1; }

    // Compares VALUES, not indices, so a duplicate ends the loop instead of repeating it.
    private static boolean isAlreadyHome(int[] nums, int value) {
        return nums[homeIndexOf(value)] == value;
    }
}
```

**State-wise dry run**
Input: `nums = [3,4,-1,1]`, so n = 4.

| Step | index | Value there | Home index | Array after this step | What happened |
|---|---|---|---|---|---|
| 1 | 0 | 3 | 2 | `[-1,4,3,1]` | Home slot held -1, so 3 was swapped into place |
| 2 | 0 | -1 | - | `[-1,4,3,1]` | Value is outside 1 to 4, so this slot is settled |
| 3 | 1 | 4 | 3 | `[-1,1,3,4]` | Home slot held 1, so 4 was swapped into place |
| 4 | 1 | 1 | 0 | `[1,-1,3,4]` | Home slot held -1, so 1 was swapped into place |
| 5 | 1 | -1 | - | `[1,-1,3,4]` | Value is outside the range, so this slot is settled |
| 6 | 2 | 3 | 2 | `[1,-1,3,4]` | Home slot already holds 3, so nothing moves |
| 7 | 3 | 4 | 3 | `[1,-1,3,4]` | Home slot already holds 4, so nothing moves |
| 8 | scan 0 | 1 | - | `[1,-1,3,4]` | Slot 0 holds 1, which matches index plus one |
| 9 | scan 1 | -1 | - | `[1,-1,3,4]` | Slot 1 does not hold 2, so the answer is 2 |

Answer: **2**. Three swaps happened for four slots, which matches the at-most-n bound.

Second run, the duplicate case. Input: `nums = [1,1]`, so n = 2.

| Step | index | Value there | Home index | Array after this step | What happened |
|---|---|---|---|---|---|
| 1 | 0 | 1 | 0 | `[1,1]` | Home slot already holds 1, so nothing moves |
| 2 | 1 | 1 | 0 | `[1,1]` | Home slot already holds 1, so the loop exits at once |
| 3 | scan 1 | 1 | - | `[1,1]` | Slot 1 does not hold 2, so the answer is 2 |

Answer: **2**, with no repeated swapping, because the guard compared values.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 442 — Find All Duplicates in an Array**: values are guaranteed to be 1 through n, so
  place them the same way, then every slot not holding its own number holds a duplicate. A
  cheaper option flips the sign of the value at index `|x| - 1`, and an already negative
  entry marks a duplicate. That sign trick needs the in-range guarantee that LC 41 lacks.
- **LC 448 — Find All Numbers Disappeared in an Array**: the same sign pass, then report the
  indices still positive as `index + 1`. One line differs from LC 442.
- **LC 287 — Find the Duplicate Number**: when the array must stay unchanged, do not place
  values. Read `index -> nums[index]` as a linked list with a cycle and run Floyd's two
  pointers, then the entry-point step. O(n) time, O(1) space, no mutation. Binary search on
  the value range, counting entries at or below the middle, is a third read-only option at
  O(n log n).

---

## Q2. Advance a dial to its next larger reading · LC 31 — Next Permutation

**The problem (as an interviewer would say it)**
A combination dial shows a row of digits. You must set it to the next reading that is
larger than the current one, using the same digits. If the current reading is already the
largest possible arrangement, wrap around to the smallest. Do it in place with no extra
array.

**Input / Output**
- Input: `nums` (array of ints), rearranged in place
- Output: nothing returned, the array is modified
- Constraints: 1 <= n <= 100, values 0..100, duplicates allowed

**Example**
```
Input:  nums = [1,3,5,4,2]
Output: [1,4,2,3,5]
Why:    the tail 5,4,2 is already maximal, so the 3 must grow to the next larger digit.
```

**How to recognise it (under 2 minutes)**
- "next larger arrangement" plus in place -> there is a structural rule, not a search.
- A falling tail is already the largest arrangement of those digits, so it cannot improve.
- The change must therefore happen at the position just before the falling tail.
- Turning a falling tail into a rising one is just a reverse.

**The idea in plain words**
Find the pivot: the rightmost position whose digit is smaller than the digit on its right.
Everything after the pivot is falling, so that part is already at its largest.

Swap the pivot with the smallest digit to its right that still beats it. Because the tail
falls, scanning from the far right finds that digit first. Then reverse the tail, which
turns the largest arrangement into the smallest one.

*Key insight:* when no pivot exists the whole array is falling, which is the last reading.
Reversing from `pivot + 1` handles that case with no separate branch, because the pivot is -1.

**Approach step by step**
1. Walk from the second-to-last position left while the digit is at least the next one.
2. That stopping position is the pivot, and -1 means the reading was already the largest.
3. If a pivot exists, walk from the far right while digits are at most the pivot digit, then swap.
4. Reverse everything after the pivot.

**Complexity**
- Time: O(n) because each of the three steps is a single pass at most.
- Space: O(1) because everything happens inside the array.

**Edge cases to say out loud**
- n = 1: unchanged, since the first loop never runs and reversing one element does nothing.
- Fully falling, such as `[3,2,1]`: no pivot, so the whole array reverses to `[1,2,3]`.
- Fully rising, such as `[1,2,3]`: only the last two swap, giving `[1,3,2]`.
- Duplicates need care over which comparison is strict. Step 1 uses at least, because equal
  digits are not an increase. Step 3 uses at most, because the swap must strictly grow.
- Reversing from `pivot + 1` works even when the pivot is -1, which is why no `if` is needed.

**Java solution**
```java
class Solution {
    public void nextPermutation(int[] digits) {
        final int n = digits.length;

        // Step 1: the pivot is the rightmost position that can still grow.
        // Uses >= because equal digits are not an increase.
        int pivot = n - 2;
        while (pivot >= 0 && digits[pivot] >= digits[pivot + 1]) --pivot;

        // Step 2: swap the pivot with the smallest digit on its right that beats it.
        // The tail falls, so scanning from the right finds that digit first.
        if (pivot >= 0) {
            int successor = n - 1;
            while (digits[successor] <= digits[pivot]) --successor;
            swap(digits, pivot, successor);
        }

        // Step 3: the tail still falls, so reverse it into the smallest arrangement.
        // pivot == -1 falls through here and reverses the whole array.
        reverse(digits, pivot + 1, n - 1);
    }

    private void swap(int[] a, int i, int j) {
        int temp = a[i];
        a[i] = a[j];
        a[j] = temp;
    }

    private void reverse(int[] a, int from, int to) {
        while (from < to) swap(a, from++, to--);
    }
}
```

**State-wise dry run**
Input: `nums = [1,3,5,4,2]`.

| Step | Phase | Position looked at | Comparison | Array after this step | What happened |
|---|---|---|---|---|---|
| 1 | find pivot | 3 | is 4 >= 2? yes | `[1,3,5,4,2]` | Still falling, keep moving left |
| 2 | find pivot | 2 | is 5 >= 4? yes | `[1,3,5,4,2]` | Still falling, keep moving left |
| 3 | find pivot | 1 | is 3 >= 5? no | `[1,3,5,4,2]` | Pivot found at position 1, holding 3 |
| 4 | find successor | 4 | is 2 <= 3? yes | `[1,3,5,4,2]` | Too small, keep moving left |
| 5 | find successor | 3 | is 4 <= 3? no | `[1,3,5,4,2]` | Successor found at position 3, holding 4 |
| 6 | swap | 1 and 3 | - | `[1,4,5,3,2]` | Pivot grew from 3 to 4, the smallest larger digit |
| 7 | reverse tail | 2 to 4 | - | `[1,4,2,3,5]` | The falling tail 5,3,2 became the rising tail 2,3,5 |

Answer: **`[1,4,2,3,5]`**. Step 6 makes the reading larger, and step 7 makes it the
smallest reading that is still larger.

Second run, with duplicates. Input: `nums = [2,3,1,3,3]`.

| Step | Phase | Position looked at | Comparison | Array after this step | What happened |
|---|---|---|---|---|---|
| 1 | find pivot | 3 | is 3 >= 3? yes | `[2,3,1,3,3]` | Equal digits are not an increase, keep moving left |
| 2 | find pivot | 2 | is 1 >= 3? no | `[2,3,1,3,3]` | Pivot found at position 2, holding 1 |
| 3 | find successor | 4 | is 3 <= 1? no | `[2,3,1,3,3]` | Successor found at once at position 4 |
| 4 | swap | 2 and 4 | - | `[2,3,3,3,1]` | Pivot grew from 1 to 3 |
| 5 | reverse tail | 3 to 4 | - | `[2,3,3,1,3]` | The tail 3,1 became 1,3 |

Answer: **`[2,3,3,1,3]`**, the next larger reading.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 556 — Next Greater Element III**: turn the number into its digit string, run exactly
  the code above, and convert back. Return -1 when the digits were already falling, and -1
  when the result passes the int limit. Check the limit with a `long`.
- **LC 1053 — Previous Permutation With One Swap**: the mirror. Find the rightmost position
  whose digit beats the next one, then to its right pick the largest digit still below it.
  Among equal candidates take the leftmost one, so the change is as small as possible. Only
  one swap is allowed, so there is no reverse step.

---

## Q3. Turn a scanned photo a quarter turn · LC 48 — Rotate Image

**The problem (as an interviewer would say it)**
A scanner produced a square image stored as a grid of pixel values. The page went in
sideways, so the image must be turned 90 degrees clockwise. Memory is tight, so the turn
must happen inside the same grid with no second grid allocated.

**Input / Output**
- Input: `matrix` (n by n grid of ints), rotated in place
- Output: nothing returned, the grid is modified
- Constraints: 1 <= n <= 20, values -1000..1000

**Example**
```
Input:  [[1,2,3],[4,5,6],[7,8,9]]
Output: [[7,4,1],[8,5,2],[9,6,3]]
Why:    the old first column 1,4,7 becomes the new first row, read bottom to top.
```

**How to recognise it (under 2 minutes)**
- Square grid plus "rotate in place" -> compose two simple flips, do not derive index maths.
- Transpose swaps rows with columns, and reversing rows flips left with right.
- Doing both gives exactly a clockwise quarter turn.
- The grid must be square, because any other shape changes size when rotated.

**The idea in plain words**
First transpose the grid. That means swapping the value at row r column c with the value at
row c column r. Then reverse each row from left to right. Together those two passes are a
clockwise quarter turn.

The column loop must start at `row + 1`. Starting at 0 would swap every pair twice and give
back the original grid.

*Key insight:* every quarter turn and flip is two of these three moves, so nothing needs to
be derived under time pressure.

| Wanted turn | The two moves |
|---|---|
| 90 degrees clockwise | Transpose, then reverse each row |
| 90 degrees counter-clockwise | Transpose, then reverse each column |
| 180 degrees | Reverse the order of the rows, then reverse each row |

**Approach step by step**
1. For each row, loop columns from `row + 1` to the end.
2. Swap the value at (row, col) with the value at (col, row).
3. Reverse each row in place.

**Complexity**
- Time: O(n^2) because each value is touched a constant number of times.
- Space: O(1) because both passes swap inside the grid.

**Edge cases to say out loud**
- n = 1: nothing happens, which is correct.
- n = 2: one swap plus two row reversals, worth checking by hand.
- Even and odd sizes need no special case, because the diagonal stays fixed on its own.
- A non-square grid cannot be rotated in place, because its shape changes.
- The four-way ring swap is an alternative one-pass method, but its index bounds are easy to
  get wrong.

**Java solution**
```java
class Solution {
    public void rotate(int[][] matrix) {
        transposeInPlace(matrix);
        for (int[] row : matrix) {
            for (int i = 0, j = row.length - 1; i < j; ++i, --j) {   // reverse each row
                int temp = row[i];
                row[i] = row[j];
                row[j] = temp;
            }
        }
    }

    // Swap across the main diagonal. col starts at row + 1 so each pair moves once.
    private void transposeInPlace(int[][] matrix) {
        final int size = matrix.length;
        for (int row = 0; row < size; ++row)
            for (int col = row + 1; col < size; ++col) {
                int temp = matrix[row][col];
                matrix[row][col] = matrix[col][row];
                matrix[col][row] = temp;
            }
    }
}
```

**State-wise dry run**
Input: `[[1,2,3],[4,5,6],[7,8,9]]`.

| Step | Phase | Cells swapped | Grid after this step | What happened |
|---|---|---|---|---|
| 1 | transpose | (0,1) with (1,0) | `[[1,4,3],[2,5,6],[7,8,9]]` | The 2 and the 4 traded places |
| 2 | transpose | (0,2) with (2,0) | `[[1,4,7],[2,5,6],[3,8,9]]` | The 3 and the 7 traded places |
| 3 | transpose | (1,2) with (2,1) | `[[1,4,7],[2,5,8],[3,6,9]]` | The 6 and the 8 traded places, transpose done |
| 4 | reverse rows | row 0 | `[[7,4,1],[2,5,8],[3,6,9]]` | Row 0 flipped left to right |
| 5 | reverse rows | row 1 | `[[7,4,1],[8,5,2],[3,6,9]]` | Row 1 flipped left to right |
| 6 | reverse rows | row 2 | `[[7,4,1],[8,5,2],[9,6,3]]` | Row 2 flipped, rotation complete |

Answer: **`[[7,4,1],[8,5,2],[9,6,3]]`**. Only three swaps were needed for the transpose,
because each pair moves exactly once.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 54 — Spiral Matrix**: not a composition. Keep four bounds named top, bottom, left and
  right. Walk right along the top and raise the top. Walk down the right side and lower the
  right bound. Then guard before walking back left and up. The two guards are the whole
  problem, because a single remaining row or column would otherwise be emitted twice.

  ```java
  public List<Integer> spiralOrder(int[][] matrix) {
      List<Integer> order = new ArrayList<>();
      if (matrix.length == 0 || matrix[0].length == 0) return order;
      int top = 0;
      int bottom = matrix.length - 1;
      int left = 0;
      int right = matrix[0].length - 1;

      while (top <= bottom && left <= right) {
          for (int col = left; col <= right; ++col) order.add(matrix[top][col]);
          ++top;
          for (int row = top; row <= bottom; ++row) order.add(matrix[row][right]);
          --right;

          if (top <= bottom) {                       // guard: one row might be left
              for (int col = right; col >= left; --col) order.add(matrix[bottom][col]);
              --bottom;
          }
          if (left <= right) {                       // guard: one column might be left
              for (int row = bottom; row >= top; --row) order.add(matrix[row][left]);
              ++left;
          }
      }
      return order;
  }
  ```
  New cases: a single-row grid and a single-column grid, which is what the guards protect.
- **LC 59 — Spiral Matrix II**: the same four bounds, writing values instead of reading them.
- **LC 1914 — Cyclic Rotating a Grid**: peel each ring into a flat list, rotate it by k
  modulo the ring length, and write it back. The modulo matters because k can be very large.
- **LC 1861 — Rotating the Box**: a clockwise turn as above, plus a gravity pass per row.
  Walk each row from the right with a write pointer for the next free slot, and reset that
  pointer at every obstacle.

---

## Q4. Blank out rows and columns of a sheet · LC 73 — Set Matrix Zeroes

**The problem (as an interviewer would say it)**
A spreadsheet holds numbers in a grid. Any cell holding zero means its whole row and its
whole column are invalid and must be blanked to zero. Blanking must reflect the original
grid, not the cells you already blanked, and it must happen in place with no extra arrays.

**Input / Output**
- Input: `matrix` (rows by cols grid of ints), modified in place
- Output: nothing returned, the grid is modified
- Constraints: 1 <= rows, cols <= 200, values -2^31 to 2^31 - 1

**Example**
```
Input:  [[0,1,2,0],[3,4,5,2],[1,3,1,5]]
Output: [[0,0,0,0],[0,4,5,0],[0,3,1,0]]
Why:    the zeros at row 0 columns 0 and 3 blank two columns and all of row 0.
```

**How to recognise it (under 2 minutes)**
- Blanking must reflect the original grid -> flags must be collected before any writing.
- Two boolean arrays would be O(rows + cols) space, and the question asks for O(1).
- So borrow row 0 and column 0 of the grid itself as the two notepads.
- Row 0 and column 0 share the cell at (0,0), which is the one collision to design around.

**The idea in plain words**
Row 0 and column 0 can hold the flags. Row 0 records which columns must be blanked, and
column 0 records which rows must be blanked. The problem is the corner cell, which both
would want.

Give the corner to column 0, and keep a separate boolean for row 0. Then mark the flags,
fill the inside of the grid, blank column 0, and blank row 0 last.

*Key insight:* the order matters because the flags live in the grid. Writing row 0 too early
erases the column flags, and writing column 0 too early erases the row flags.

**Approach step by step**
1. Scan row 0 and record in a separate boolean whether it holds a zero.
2. For rows 1 upward, a zero at (row, col) sets `matrix[row][0]` and `matrix[0][col]` to 0.
3. For every inside cell, blank it when its row flag or its column flag is 0.
4. If `matrix[0][0]` is 0, blank column 0 from row 1 down.
5. If the separate boolean is set, blank all of row 0.

**Complexity**
- Time: O(rows · cols) because every cell is read a constant number of times.
- Space: O(1) extra, since only one boolean is added.

**Edge cases to say out loud**
- A zero already sitting in row 0 or column 0 is exactly why the flag design exists. Test
  `[[0,1],[1,1]]` and `[[1,1],[1,0]]`.
- A single row or a single column: the inside loops never run and steps 4 and 5 do the work.
- All zeros stay all zeros, and a grid with no zeros is unchanged.
- Two clean boolean arrays are O(rows + cols) space and much easier to read. Mention that
  trade-off, since the O(1) version costs clarity.

**Java solution**
```java
class Solution {
    public void setZeroes(int[][] matrix) {
        final int rows = matrix.length;
        final int cols = matrix[0].length;

        // The corner cell can only hold one flag, so give it column 0.
        // Row 0 therefore needs a flag of its own.
        boolean firstRowHasZero = false;
        for (int col = 0; col < cols; ++col)
            if (matrix[0][col] == 0) { firstRowHasZero = true; break; }

        // Mark: a zero at (row, col) writes a flag into column 0 and into row 0.
        for (int row = 1; row < rows; ++row)
            for (int col = 0; col < cols; ++col)
                if (matrix[row][col] == 0) {
                    matrix[row][0] = 0;
                    matrix[0][col] = 0;
                }

        // Inside first, while the flags are still readable.
        for (int row = 1; row < rows; ++row)
            for (int col = 1; col < cols; ++col) {
                final boolean rowIsFlagged = (matrix[row][0] == 0);
                final boolean colIsFlagged = (matrix[0][col] == 0);
                if (rowIsFlagged || colIsFlagged) matrix[row][col] = 0;
            }

        // Column 0 next, using the corner cell as its flag.
        if (matrix[0][0] == 0)
            for (int row = 1; row < rows; ++row) matrix[row][0] = 0;

        // Row 0 last, using its own boolean, or step 3 would lose its flags.
        if (firstRowHasZero)
            for (int col = 0; col < cols; ++col) matrix[0][col] = 0;
    }
}
```

**State-wise dry run**
Input: `[[0,1,2,0],[3,4,5,2],[1,3,1,5]]`.

| Step | Phase | Cell looked at | Flags read or written | Grid after this step | What happened |
|---|---|---|---|---|---|
| 1 | scan row 0 | (0,0) holds 0 | firstRowHasZero becomes true | `[[0,1,2,0],[3,4,5,2],[1,3,1,5]]` | Row 0 holds a zero, remembered in the separate boolean |
| 2 | mark | rows 1 and 2 | none written | unchanged | Neither lower row holds a zero |
| 3 | mark | row 0 as given | column flags at (0,0) and (0,3) | unchanged | The original zeros in row 0 already serve as column flags |
| 4 | inside | (1,1) | row flag 3, column flag 1 | unchanged | Neither flag is set, so keep the 4 |
| 5 | inside | (1,2) | row flag 3, column flag 2 | unchanged | Neither flag is set, so keep the 5 |
| 6 | inside | (1,3) | column flag at (0,3) is 0 | `[[0,1,2,0],[3,4,5,0],[1,3,1,5]]` | Column 3 is flagged, so blank the cell |
| 7 | inside | (2,1) | row flag 1, column flag 1 | unchanged | Neither flag is set, so keep the 3 |
| 8 | inside | (2,2) | row flag 1, column flag 2 | unchanged | Neither flag is set, so keep the 1 |
| 9 | inside | (2,3) | column flag at (0,3) is 0 | `[[0,1,2,0],[3,4,5,0],[1,3,1,0]]` | Column 3 is flagged, so blank the cell |
| 10 | column 0 | corner cell is 0 | blank rows 1 and 2 | `[[0,1,2,0],[0,4,5,0],[0,3,1,0]]` | Column 0 was flagged by the corner |
| 11 | row 0 | separate boolean | blank all of row 0 | `[[0,0,0,0],[0,4,5,0],[0,3,1,0]]` | Row 0 done last, so the flags survived long enough |

Answer: **`[[0,0,0,0],[0,4,5,0],[0,3,1,0]]`**. Steps 10 and 11 come last on purpose,
because steps 4 to 9 were still reading the flags.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 289 — Game of Life**: the same idea of hiding extra state inside the input, done with
  bits instead of a borrowed row. Keep the current state in bit 0. Write the next state into
  bit 1 with `cell |= next << 1`, then shift every cell right in a second pass. That also
  solves the real requirement, which is that all updates must appear simultaneous. New case:
  the infinite-board follow-up, where only live cells are stored as coordinates.

---

## Q5. Every other stall's takings · LC 238 — Product of Array Except Self

**The problem (as an interviewer would say it)**
A market has stalls, and each reports a multiplier for the day. For every stall, the
organiser wants the product of all the other stalls' multipliers. Division is not allowed,
because a stall may report zero. It must run in linear time.

**Input / Output**
- Input: `nums` (array of ints)
- Output: array where entry i is the product of every other entry
- Constraints: 2 <= n <= 100000, values -30..30, every answer fits in an int

**Example**
```
Input:  nums = [1,2,3,4]
Output: [24,12,8,6]
Why:    entry 0 is 2·3·4, entry 1 is 1·3·4, and so on.
```

**How to recognise it (under 2 minutes)**
- "product of everything except me" -> the product left of me times the product right of me.
- "no division" -> the two-sided product, which also survives zeros with no special cases.
- Linear time -> one pass per direction, not a pass per entry.
- O(1) extra space -> hold the left products in the output array and the right side in a scalar.

**The idea in plain words**
Fill the output array with the product of everything strictly to the left of each position.
Then walk back from the right carrying one running product of everything to the right.

At each position, multiply the stored left product by the running right product. Only then
widen the running product with the current value, so it never includes the position itself.

*Key insight:* multiply first, then widen. Swapping those two lines makes each answer
include its own value.

**Approach step by step**
1. Create the output array filled with 1.
2. Walk left to right setting `result[i] = result[i-1] * nums[i-1]`.
3. Set a running suffix product to 1.
4. Walk right to left, multiply `result[i]` by the running product, then multiply the
   running product by `nums[i]`.

**Complexity**
- Time: O(n) because there are two linear passes.
- Space: O(1) extra, since the output array is not counted as extra by the problem.

**Edge cases to say out loud**
- Exactly one zero: that position gets the product of the rest, and every other gets 0.
- Two or more zeros: every entry is 0, with no counting logic needed.
- n = 2: the answer is the two values swapped.
- Negative values need nothing special, since ordinary multiplication handles the sign.
- The dividing-by-self shortcut needs an explicit zero count, which is why it is avoided.
- Answers fit an int by guarantee, so use `long` if that guarantee is removed.

**Java solution**
```java
class Solution {
    public int[] productExceptSelf(int[] nums) {
        final int n = nums.length;
        int[] result = new int[n];
        Arrays.fill(result, 1);

        // Pass 1: result[i] holds the product of everything strictly left of i.
        for (int index = 1; index < n; ++index)
            result[index] = result[index - 1] * nums[index - 1];

        // Pass 2: fold in everything strictly right of i, with one running product.
        int suffixProduct = 1;
        for (int index = n - 1; index >= 0; --index) {
            result[index] *= suffixProduct;    // apply the right side first
            suffixProduct *= nums[index];      // then widen it, so it never includes index
        }
        return result;
    }
}
```

**State-wise dry run**
Input: `nums = [1,2,3,4]`.

| Step | Pass | index | result[index] before | suffixProduct used | result[index] after | suffixProduct after | What happened |
|---|---|---|---|---|---|---|---|
| 1 | left to right | 1 | 1 | - | 1 | - | Product of everything left of index 1 is 1 |
| 2 | left to right | 2 | 1 | - | 2 | - | Product of everything left of index 2 is 1·2 |
| 3 | left to right | 3 | 1 | - | 6 | - | Product of everything left of index 3 is 2·3 |
| 4 | right to left | 3 | 6 | 1 | 6 | 4 | Nothing to the right, then the running product picks up the 4 |
| 5 | right to left | 2 | 2 | 4 | 8 | 12 | Left product 2 times right product 4 |
| 6 | right to left | 1 | 1 | 12 | 12 | 24 | Left product 1 times right product 12 |
| 7 | right to left | 0 | 1 | 24 | 24 | 24 | Left product 1 times right product 24 |

Answer: **`[24,12,8,6]`**. Each row multiplies a stored left product by a running right
product, and the current value only joins the running product afterwards.

Second run, with zeros. Input: `nums = [0,4,0]`. Pass 1 gives `[1,0,0]`.

| Step | index | result[index] before | suffixProduct used | result[index] after | suffixProduct after | What happened |
|---|---|---|---|---|---|---|
| 1 | 2 | 0 | 1 | 0 | 0 | Left product was already 0, and the running product picks up the 0 |
| 2 | 1 | 0 | 0 | 0 | 0 | Zero on both sides |
| 3 | 0 | 1 | 0 | 0 | 0 | The zero to the right makes this entry 0 |

Answer: **`[0,0,0]`**, produced with no zero counting at all.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 189 — Rotate Array**: three reversals. Reverse the whole array, reverse the first k,
  then reverse the rest, after reducing k modulo n. The modulo is the usual bug, since k can
  exceed n. The cyclic-replacement alternative needs gcd bookkeeping, which is easy to
  fumble.
- **LC 128 — Longest Consecutive Sequence**: put values in a hash set, then only start
  counting at a chain start, meaning a value whose predecessor is absent. That single
  condition makes it linear instead of quadratic. Duplicates are absorbed by the set.
- **LC 396 — Rotate Function**: derive the step instead of recomputing.
  `F(k) = F(k-1) + total - n · values[n-k]`. It is the same instinct as reusing a
  neighbouring answer, and the running values need `long`.

---

## 60-second recap

**LC 41 — First Missing Positive.** The answer is between 1 and n+1. Send value v to index
v-1 while it is in range and not already home. Guard on values, not indices, or duplicates
loop forever. Each swap seats one value permanently, so at most n swaps run in total.

**LC 31 — Next Permutation.** Three steps. Find the rightmost position smaller than its
neighbour, scanning with at least. Find the rightmost digit larger than it, scanning with at
most, and swap. Reverse everything after the pivot. A pivot of -1 reverses the whole array.

**LC 48 — Rotate Image.** Transpose with the inner loop starting at `row + 1`, then reverse
each row. Counter-clockwise reverses each column instead. 180 degrees reverses the row order
and then each row.

**LC 73 — Set Matrix Zeroes.** Borrow row 0 and column 0 as flags, and give row 0 its own
boolean because the corner cell is shared. Order: mark, then inside, then column 0, then row 0.

**LC 238 — Product Except Self.** Left products into the output array, then one running
right product from the far end. Multiply before widening. Zeros need no special case, which
is the reason division is avoided.

**One-liners from the small changes.** LC 54 needs the two bounds guards. LC 189 is k modulo
n plus three reversals. LC 128 only starts a chain when the predecessor is absent. LC 289
packs the next state into bit 1.
