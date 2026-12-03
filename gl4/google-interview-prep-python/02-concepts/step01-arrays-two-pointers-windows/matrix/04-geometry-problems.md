# Geometry Problems

## Problem 1: Minimum Area Rectangle (LC 939)

**Problem**: Given a set of points in the XY plane, find the minimum area of a rectangle formed by these points with sides parallel to the axes.

**Approach**: For every pair of points that could be diagonal corners (different x and y), check if the other two corners exist in the set.

**Key Insight**: Two points (x1,y1) and (x2,y2) form a diagonal if x1 != x2 AND y1 != y2. The other two corners are (x1,y2) and (x2,y1).

```python
class Solution:
    def minAreaRect(self, points: list[list[int]]) -> int:
        point_set = {(p[0], p[1]) for p in points}

        min_area = float('inf')
        n = len(points)

        for i in range(n):
            for j in range(i + 1, n):
                x1, y1 = points[i][0], points[i][1]
                x2, y2 = points[j][0], points[j][1]

                # Must have different x and y to form a diagonal
                if x1 == x2 or y1 == y2:
                    continue

                # Check if the other two corners exist
                if (x1, y2) in point_set and (x2, y1) in point_set:
                    area = abs(x2 - x1) * abs(y2 - y1)
                    min_area = min(min_area, area)

        return 0 if min_area == float('inf') else min_area
```

**Optimized approach** (group by columns):

```python
from collections import defaultdict


class Solution:
    def minAreaRect(self, points: list[list[int]]) -> int:
        # Group points by x-coordinate
        x_to_ys = defaultdict(list)
        for p in points:
            x_to_ys[p[0]].append(p[1])

        min_area = float('inf')
        # For each pair of x values, find common y pairs
        last_x = {}  # (y1, y2) -> last x where both appeared

        # Visit x values in increasing order; sort y values for each x
        for x in sorted(x_to_ys):
            ys = sorted(x_to_ys[x])
            for i in range(len(ys)):
                for j in range(i + 1, len(ys)):
                    key = (ys[i], ys[j])
                    if key in last_x:
                        area = (x - last_x[key]) * (ys[j] - ys[i])
                        min_area = min(min_area, area)
                    last_x[key] = x

        return 0 if min_area == float('inf') else min_area
```

**Complexity**: O(n^2) time for brute force, O(n^2) worst case for optimized. O(n) space.

---

## Problem 2: Detect Squares (LC 2013)

**Problem**: Design a data structure that supports adding points and counting axis-aligned squares that can be formed with a query point.

**Approach**: For a query point (qx, qy), iterate over all points (px, py) that share the same x-coordinate (px == qx, py != qy). The side length is |py - qy|. Check if the other two corners exist.

**Key Insight**: Store point counts in a map. For each candidate side length d, check both directions (left and right squares).

```python
from collections import Counter


class DetectSquares:
    def __init__(self):
        self.point_count = Counter()   # (x, y) -> how many times added

    def add(self, point: list[int]) -> None:
        self.point_count[(point[0], point[1])] += 1

    def count(self, point: list[int]) -> int:
        qx, qy = point[0], point[1]
        total = 0

        for (px, py), cnt in self.point_count.items():
            # Need diagonal point: different x AND different y, and |dx| == |dy|
            if abs(px - qx) == 0 or abs(px - qx) != abs(py - qy):
                continue

            # Check if the other two corners exist (Counter returns 0 for missing keys)
            c1 = self.point_count[(qx, py)]
            c2 = self.point_count[(px, qy)]
            total += cnt * c1 * c2
        return total
```

**Optimized** (iterate only over same-x points):

```python
from collections import defaultdict


class DetectSquares:
    def __init__(self):
        self.cnt = defaultdict(int)
        self.x_to_ys = defaultdict(list)  # x -> list of y coords added

    @staticmethod
    def _encode(x: int, y: int) -> int:
        return x * 40001 + y   # a tuple (x, y) would also work as a dict key

    def add(self, point: list[int]) -> None:
        self.cnt[self._encode(point[0], point[1])] += 1
        self.x_to_ys[point[0]].append(point[1])

    def count(self, point: list[int]) -> int:
        qx, qy = point[0], point[1]
        total = 0

        # For each point with same x as query
        if qx not in self.x_to_ys:
            return 0
        for py in self.x_to_ys[qx]:
            d = py - qy
            if d == 0:
                continue

            # Try square to the right (+d) and left (-d)
            # Right square corners: (qx+d, qy) and (qx+d, py)
            total += self.cnt[self._encode(qx + d, qy)] * self.cnt[self._encode(qx + d, py)]
            # Left square corners: (qx-d, qy) and (qx-d, py)
            total += self.cnt[self._encode(qx - d, qy)] * self.cnt[self._encode(qx - d, py)]
        return total
```

**Complexity**: add() O(1), count() O(n) where n = points with same x.

---

## Problem 3: Largest Magic Square (LC 1895)

**Problem**: Find the largest k x k magic square in the grid (all rows, columns, and both diagonals have the same sum).

**Approach**: Precompute prefix sums for rows and columns. For each possible top-left corner and size k, check the magic square property.

**Key Insight**: Use row prefix sums to check row sums in O(1), column prefix sums for column sums in O(1). Diagonals still take O(k) unless you also precompute diagonal prefix sums.

```python
class Solution:
    def largestMagicSquare(self, grid: list[list[int]]) -> int:
        m, n = len(grid), len(grid[0])

        # Row prefix sums: row_pre[i][j] = sum of grid[i][0..j-1]
        row_pre = [[0] * (n + 1) for _ in range(m)]
        # Col prefix sums: col_pre[i][j] = sum of grid[0..i-1][j]
        col_pre = [[0] * n for _ in range(m + 1)]

        for i in range(m):
            for j in range(n):
                row_pre[i][j + 1] = row_pre[i][j] + grid[i][j]
                col_pre[i + 1][j] = col_pre[i][j] + grid[i][j]

        max_k = min(m, n)

        for k in range(max_k, 1, -1):
            for i in range(m - k + 1):
                for j in range(n - k + 1):
                    if self._is_magic(grid, row_pre, col_pre, i, j, k):
                        return k
        return 1  # 1x1 is always magic

    def _is_magic(self, grid: list[list[int]],
                  row_pre: list[list[int]],
                  col_pre: list[list[int]],
                  r: int, c: int, k: int) -> bool:
        # Target sum = first row sum
        target = row_pre[r][c + k] - row_pre[r][c]

        # Check all rows
        for i in range(r + 1, r + k):
            if row_pre[i][c + k] - row_pre[i][c] != target:
                return False

        # Check all columns
        for j in range(c, c + k):
            if col_pre[r + k][j] - col_pre[r][j] != target:
                return False

        # Check main diagonal
        diag_sum = 0
        for d in range(k):
            diag_sum += grid[r + d][c + d]
        if diag_sum != target:
            return False

        # Check anti-diagonal
        anti_diag_sum = 0
        for d in range(k):
            anti_diag_sum += grid[r + d][c + k - 1 - d]
        if anti_diag_sum != target:
            return False

        return True
```

**Complexity**: O(m * n * min(m,n)^2) time, O(m*n) space for prefix sums.

---

## Problem 4: Rectangle Area (LC 223)

**Problem**: Find the total area covered by two rectangles (given by bottom-left and top-right corners).

**Approach**: Total area = area1 + area2 - overlap area. Calculate overlap by finding intersection of x-ranges and y-ranges.

**Key Insight**: Overlap in x = max(0, min(x2a, x2b) - max(x1a, x1b)). Same for y. If either is 0, no overlap.

```python
class Solution:
    def computeArea(self, ax1: int, ay1: int, ax2: int, ay2: int,
                    bx1: int, by1: int, bx2: int, by2: int) -> int:
        area1 = (ax2 - ax1) * (ay2 - ay1)
        area2 = (bx2 - bx1) * (by2 - by1)

        # Calculate overlap
        overlap_x = max(0, min(ax2, bx2) - max(ax1, bx1))
        overlap_y = max(0, min(ay2, by2) - max(ay1, by1))
        overlap = overlap_x * overlap_y

        return area1 + area2 - overlap
```

**Complexity**: O(1) time and space.

---

## Problem 5: Rectangle Area II (LC 850) - Sweep Line

**Problem**: Given a list of axis-aligned rectangles, find the total area covered (accounting for overlaps).

**Approach**: Coordinate compression + sweep line. Sweep a vertical line from left to right. At each x-event, update which y-intervals are active, then add the covered y-length times the x-distance to next event.

**Key Insight**: Compress y-coordinates. At each x-boundary (left edge = add, right edge = remove), recalculate the total covered y-length using a count array on compressed y-segments.

```python
from bisect import bisect_left


class Solution:
    def rectangleArea(self, rectangles: list[list[int]]) -> int:
        MOD = 10**9 + 7

        # Collect all y-coordinates for compression
        ys = []
        # Events: (x, type, y1, y2) where type: 0=open, 1=close
        events = []

        for r in rectangles:
            ys.append(r[1])
            ys.append(r[3])
            events.append((r[0], 0, r[1], r[3]))  # left edge opens
            events.append((r[2], 1, r[1], r[3]))  # right edge closes

        # Compress y-coordinates
        ys = sorted(set(ys))
        num_y = len(ys)

        def get_idx(y: int) -> int:
            return bisect_left(ys, y)

        # Sort events by x, opens before closes at same x
        events.sort(key=lambda e: (e[0], e[1]))

        # Count array: how many rectangles cover each y-segment
        cnt = [0] * num_y

        total_area = 0
        prev_x = events[0][0]

        for event in events:
            cur_x = event[0]

            # Calculate covered y-length
            if cur_x > prev_x:
                covered_y = 0
                for i in range(num_y - 1):
                    if cnt[i] > 0:
                        covered_y += ys[i + 1] - ys[i]
                total_area = (total_area + covered_y * (cur_x - prev_x)) % MOD

            # Update counts
            y1_idx = get_idx(event[2])
            y2_idx = get_idx(event[3])
            delta = 1 if event[1] == 0 else -1
            for i in range(y1_idx, y2_idx):
                cnt[i] += delta

            prev_x = cur_x

        return total_area
```

**Complexity**: O(n^2) time (n rectangles, each event updates O(n) y-segments), O(n) space.

**Note**: Can be optimized to O(n log n) with a segment tree for y-coverage.

---

## Problem 6: Maximum Number of Visible Points (LC 1610)

**Problem**: Given a list of points and your location, find the maximum number of points visible within a viewing angle of `angle` degrees. You can look in any direction.

**Approach**: Convert all points to angles relative to your position using atan2. Sort angles, then use a sliding window on the circular array (duplicate the array by adding 360 to each angle).

**Key Insight**: Points at your exact location are always visible (count separately). Use atan2 for correct angle computation. Handle the circular nature by duplicating the sorted angle array.

```python
import math


class Solution:
    def visiblePoints(self, points: list[list[int]], angle: int, location: list[int]) -> int:
        angles = []
        same = 0  # Points at the same location (always visible)

        for p in points:
            dx = p[0] - location[0]
            dy = p[1] - location[1]
            if dx == 0 and dy == 0:
                same += 1
                continue
            a = math.atan2(dy, dx) * 180.0 / math.pi
            if a < 0:
                a += 360.0
            angles.append(a)

        angles.sort()

        # Duplicate for circular handling
        n = len(angles)
        for i in range(n):
            angles.append(angles[i] + 360.0)

        # Sliding window
        max_visible = 0
        left = 0
        for right in range(len(angles)):
            while angles[right] - angles[left] > float(angle):
                left += 1
            max_visible = max(max_visible, right - left + 1)

        return max_visible + same
```

**Complexity**: O(n log n) time (sorting), O(n) space.

---

## Summary Table

| Problem | Key Technique | Time | Space |
|---------|--------------|------|-------|
| Minimum Area Rectangle | Check diagonal pairs + corner existence | O(n^2) | O(n) |
| Detect Squares | Count-based lookup for square corners | O(n) per query | O(n) |
| Largest Magic Square | Prefix sums + brute force sizes | O(m*n*min(m,n)^2) | O(m*n) |
| Rectangle Area | Overlap = intersection of ranges | O(1) | O(1) |
| Rectangle Area II | Sweep line + coordinate compression | O(n^2) | O(n) |
| Maximum Visible Points | Angle sorting + circular sliding window | O(n log n) | O(n) |
