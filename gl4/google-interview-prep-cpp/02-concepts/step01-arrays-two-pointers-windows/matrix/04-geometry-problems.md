# Geometry Problems

## Problem 1: Minimum Area Rectangle (LC 939)

**Problem**: Given a set of points in the XY plane, find the minimum area of a rectangle formed by these points with sides parallel to the axes.

**Approach**: For every pair of points that could be diagonal corners (different x and y), check if the other two corners exist in the set.

**Key Insight**: Two points (x1,y1) and (x2,y2) form a diagonal if x1 != x2 AND y1 != y2. The other two corners are (x1,y2) and (x2,y1).

```cpp
class Solution {
public:
    int minAreaRect(vector<vector<int>>& points) {
        set<pair<int,int>> pointSet;
        for (auto& p : points)
            pointSet.insert({p[0], p[1]});
        
        int minArea = INT_MAX;
        int n = points.size();
        
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                int x1 = points[i][0], y1 = points[i][1];
                int x2 = points[j][0], y2 = points[j][1];
                
                // Must have different x and y to form a diagonal
                if (x1 == x2 || y1 == y2) continue;
                
                // Check if the other two corners exist
                if (pointSet.count({x1, y2}) && pointSet.count({x2, y1})) {
                    int area = abs(x2 - x1) * abs(y2 - y1);
                    minArea = min(minArea, area);
                }
            }
        }
        
        return minArea == INT_MAX ? 0 : minArea;
    }
};
```

**Optimized approach** (group by columns):

```cpp
class Solution {
public:
    int minAreaRect(vector<vector<int>>& points) {
        // Group points by x-coordinate
        map<int, vector<int>> xToYs;
        for (auto& p : points)
            xToYs[p[0]].push_back(p[1]);
        
        // For each x, sort y values
        for (auto& [x, ys] : xToYs)
            sort(ys.begin(), ys.end());
        
        int minArea = INT_MAX;
        // For each pair of x values, find common y pairs
        map<pair<int,int>, int> lastX; // (y1, y2) -> last x where both appeared
        
        for (auto& [x, ys] : xToYs) {
            for (int i = 0; i < (int)ys.size(); i++) {
                for (int j = i + 1; j < (int)ys.size(); j++) {
                    auto key = make_pair(ys[i], ys[j]);
                    if (lastX.count(key)) {
                        int area = (x - lastX[key]) * (ys[j] - ys[i]);
                        minArea = min(minArea, area);
                    }
                    lastX[key] = x;
                }
            }
        }
        
        return minArea == INT_MAX ? 0 : minArea;
    }
};
```

**Complexity**: O(n^2) time for brute force, O(n^2) worst case for optimized. O(n) space.

---

## Problem 2: Detect Squares (LC 2013)

**Problem**: Design a data structure that supports adding points and counting axis-aligned squares that can be formed with a query point.

**Approach**: For a query point (qx, qy), iterate over all points (px, py) that share the same x-coordinate (px == qx, py != qy). The side length is |py - qy|. Check if the other two corners exist.

**Key Insight**: Store point counts in a map. For each candidate side length d, check both directions (left and right squares).

```cpp
class DetectSquares {
    map<pair<int,int>, int> pointCount;
    vector<pair<int,int>> allPoints;
    
public:
    DetectSquares() {}
    
    void add(vector<int> point) {
        pointCount[{point[0], point[1]}]++;
        allPoints.push_back({point[0], point[1]});
    }
    
    int count(vector<int> point) {
        int qx = point[0], qy = point[1];
        int total = 0;
        
        for (auto& [p, cnt] : pointCount) {
            int px = p.first, py = p.second;
            // Need diagonal point: different x AND different y, and |dx| == |dy|
            if (abs(px - qx) == 0 || abs(px - qx) != abs(py - qy)) continue;
            
            // Check if the other two corners exist
            int c1 = pointCount.count({qx, py}) ? pointCount[{qx, py}] : 0;
            int c2 = pointCount.count({px, qy}) ? pointCount[{px, qy}] : 0;
            total += cnt * c1 * c2;
        }
        return total;
    }
};
```

**Optimized** (iterate only over same-x points):

```cpp
class DetectSquares {
    unordered_map<long long, int> cnt;
    unordered_map<int, vector<int>> xToYs; // x -> list of y coords added
    
    long long encode(int x, int y) { return (long long)x * 40001 + y; }
    
public:
    DetectSquares() {}
    
    void add(vector<int> point) {
        cnt[encode(point[0], point[1])]++;
        xToYs[point[0]].push_back(point[1]);
    }
    
    int count(vector<int> point) {
        int qx = point[0], qy = point[1];
        int total = 0;
        
        // For each point with same x as query
        if (xToYs.find(qx) == xToYs.end()) return 0;
        for (int py : xToYs[qx]) {
            int d = py - qy;
            if (d == 0) continue;
            
            // Try square to the right (+d) and left (-d)
            // Right square corners: (qx+d, qy) and (qx+d, py)
            total += cnt[encode(qx + d, qy)] * cnt[encode(qx + d, py)];
            // Left square corners: (qx-d, qy) and (qx-d, py)
            total += cnt[encode(qx - d, qy)] * cnt[encode(qx - d, py)];
        }
        return total;
    }
};
```

**Complexity**: add() O(1), count() O(n) where n = points with same x.

---

## Problem 3: Largest Magic Square (LC 1895)

**Problem**: Find the largest k x k magic square in the grid (all rows, columns, and both diagonals have the same sum).

**Approach**: Precompute prefix sums for rows and columns. For each possible top-left corner and size k, check the magic square property.

**Key Insight**: Use row prefix sums to check row sums in O(1), column prefix sums for column sums in O(1). Diagonals still take O(k) unless you also precompute diagonal prefix sums.

```cpp
class Solution {
public:
    int largestMagicSquare(vector<vector<int>>& grid) {
        int m = grid.size(), n = grid[0].size();
        
        // Row prefix sums: rowPre[i][j] = sum of grid[i][0..j-1]
        vector<vector<int>> rowPre(m, vector<int>(n + 1, 0));
        // Col prefix sums: colPre[i][j] = sum of grid[0..i-1][j]
        vector<vector<int>> colPre(m + 1, vector<int>(n, 0));
        
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++) {
                rowPre[i][j+1] = rowPre[i][j] + grid[i][j];
                colPre[i+1][j] = colPre[i][j] + grid[i][j];
            }
        
        int maxK = min(m, n);
        
        for (int k = maxK; k >= 2; k--) {
            for (int i = 0; i + k <= m; i++) {
                for (int j = 0; j + k <= n; j++) {
                    if (isMagic(grid, rowPre, colPre, i, j, k))
                        return k;
                }
            }
        }
        return 1; // 1x1 is always magic
    }
    
private:
    bool isMagic(vector<vector<int>>& grid, 
                 vector<vector<int>>& rowPre,
                 vector<vector<int>>& colPre,
                 int r, int c, int k) {
        // Target sum = first row sum
        int target = rowPre[r][c + k] - rowPre[r][c];
        
        // Check all rows
        for (int i = r + 1; i < r + k; i++) {
            if (rowPre[i][c + k] - rowPre[i][c] != target)
                return false;
        }
        
        // Check all columns
        for (int j = c; j < c + k; j++) {
            if (colPre[r + k][j] - colPre[r][j] != target)
                return false;
        }
        
        // Check main diagonal
        int diagSum = 0;
        for (int d = 0; d < k; d++)
            diagSum += grid[r + d][c + d];
        if (diagSum != target) return false;
        
        // Check anti-diagonal
        int antiDiagSum = 0;
        for (int d = 0; d < k; d++)
            antiDiagSum += grid[r + d][c + k - 1 - d];
        if (antiDiagSum != target) return false;
        
        return true;
    }
};
```

**Complexity**: O(m * n * min(m,n)^2) time, O(m*n) space for prefix sums.

---

## Problem 4: Rectangle Area (LC 223)

**Problem**: Find the total area covered by two rectangles (given by bottom-left and top-right corners).

**Approach**: Total area = area1 + area2 - overlap area. Calculate overlap by finding intersection of x-ranges and y-ranges.

**Key Insight**: Overlap in x = max(0, min(x2a, x2b) - max(x1a, x1b)). Same for y. If either is 0, no overlap.

```cpp
class Solution {
public:
    int computeArea(int ax1, int ay1, int ax2, int ay2,
                    int bx1, int by1, int bx2, int by2) {
        int area1 = (ax2 - ax1) * (ay2 - ay1);
        int area2 = (bx2 - bx1) * (by2 - by1);
        
        // Calculate overlap
        int overlapX = max(0, min(ax2, bx2) - max(ax1, bx1));
        int overlapY = max(0, min(ay2, by2) - max(ay1, by1));
        int overlap = overlapX * overlapY;
        
        return area1 + area2 - overlap;
    }
};
```

**Complexity**: O(1) time and space.

---

## Problem 5: Rectangle Area II (LC 850) - Sweep Line

**Problem**: Given a list of axis-aligned rectangles, find the total area covered (accounting for overlaps).

**Approach**: Coordinate compression + sweep line. Sweep a vertical line from left to right. At each x-event, update which y-intervals are active, then add the covered y-length times the x-distance to next event.

**Key Insight**: Compress y-coordinates. At each x-boundary (left edge = add, right edge = remove), recalculate the total covered y-length using a count array on compressed y-segments.

```cpp
class Solution {
public:
    int rectangleArea(vector<vector<int>>& rectangles) {
        const int MOD = 1e9 + 7;
        
        // Collect all y-coordinates for compression
        vector<int> ys;
        // Events: (x, type, y1, y2) where type: 0=open, 1=close
        vector<array<int, 4>> events;
        
        for (auto& r : rectangles) {
            ys.push_back(r[1]);
            ys.push_back(r[3]);
            events.push_back({r[0], 0, r[1], r[3]}); // left edge opens
            events.push_back({r[2], 1, r[1], r[3]}); // right edge closes
        }
        
        // Compress y-coordinates
        sort(ys.begin(), ys.end());
        ys.erase(unique(ys.begin(), ys.end()), ys.end());
        int numY = ys.size();
        
        auto getIdx = [&](int y) {
            return lower_bound(ys.begin(), ys.end(), y) - ys.begin();
        };
        
        // Sort events by x, opens before closes at same x
        sort(events.begin(), events.end(), [](auto& a, auto& b) {
            return a[0] < b[0] || (a[0] == b[0] && a[1] < b[1]);
        });
        
        // Count array: how many rectangles cover each y-segment
        vector<int> cnt(numY, 0);
        
        long long totalArea = 0;
        int prevX = events[0][0];
        
        for (auto& event : events) {
            int curX = event[0];
            
            // Calculate covered y-length
            if (curX > prevX) {
                long long coveredY = 0;
                for (int i = 0; i + 1 < numY; i++) {
                    if (cnt[i] > 0) {
                        coveredY += ys[i + 1] - ys[i];
                    }
                }
                totalArea = (totalArea + coveredY * (curX - prevX)) % MOD;
            }
            
            // Update counts
            int y1Idx = getIdx(event[2]);
            int y2Idx = getIdx(event[3]);
            int delta = (event[1] == 0) ? 1 : -1;
            for (int i = y1Idx; i < y2Idx; i++) {
                cnt[i] += delta;
            }
            
            prevX = curX;
        }
        
        return totalArea;
    }
};
```

**Complexity**: O(n^2) time (n rectangles, each event updates O(n) y-segments), O(n) space.

**Note**: Can be optimized to O(n log n) with a segment tree for y-coverage.

---

## Problem 6: Maximum Number of Visible Points (LC 1610)

**Problem**: Given a list of points and your location, find the maximum number of points visible within a viewing angle of `angle` degrees. You can look in any direction.

**Approach**: Convert all points to angles relative to your position using atan2. Sort angles, then use a sliding window on the circular array (duplicate the array by adding 360 to each angle).

**Key Insight**: Points at your exact location are always visible (count separately). Use atan2 for correct angle computation. Handle the circular nature by duplicating the sorted angle array.

```cpp
class Solution {
public:
    int visiblePoints(vector<vector<int>>& points, int angle, vector<int>& location) {
        vector<double> angles;
        int same = 0; // Points at the same location (always visible)
        
        for (auto& p : points) {
            int dx = p[0] - location[0];
            int dy = p[1] - location[1];
            if (dx == 0 && dy == 0) {
                same++;
                continue;
            }
            double a = atan2(dy, dx) * 180.0 / M_PI;
            if (a < 0) a += 360.0;
            angles.push_back(a);
        }
        
        sort(angles.begin(), angles.end());
        
        // Duplicate for circular handling
        int n = angles.size();
        for (int i = 0; i < n; i++)
            angles.push_back(angles[i] + 360.0);
        
        // Sliding window
        int maxVisible = 0;
        int left = 0;
        for (int right = 0; right < (int)angles.size(); right++) {
            while (angles[right] - angles[left] > (double)angle)
                left++;
            maxVisible = max(maxVisible, right - left + 1);
        }
        
        return maxVisible + same;
    }
};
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
