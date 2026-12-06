# P065 | Use a min-priority queue over the smallest known maximum CELL height, including the source. Relax with max(cost,height[next]); discard stale heap entries. First popped destination is optimal. This is not the minimum edge-difference problem. O(RC log(RC)) time, O(RC) space on a grid. Assume a nonempty rectangular grid.
import heapq
def solve(g):
    r,c=len(g),len(g[0])
    dist=[[float("inf")]*c for _ in g]
    dist[0][0]=g[0][0]
    q=[(g[0][0],0,0)]
    while q:
        cost,i,j=heapq.heappop(q)
        if cost!=dist[i][j]:continue
        if (i,j)==(r-1,c-1):return cost
        for di,dj in ((1,0),(-1,0),(0,1),(0,-1)):
            x,y=i+di,j+dj
            if 0<=x<r and 0<=y<c:
                new=max(cost,g[x][y])
                if new<dist[x][y]:
                    dist[x][y]=new
                    heapq.heappush(q,(new,x,y))

def brute(g):
    r,c=len(g),len(g[0])
    for h in sorted({v for row in g for v in row}):
        if g[0][0]>h:continue
        stack=[(0,0)];seen={(0,0)}
        while stack:
            i,j=stack.pop()
            if (i,j)==(r-1,c-1):return h
            for di,dj in ((1,0),(-1,0),(0,1),(0,-1)):
                x,y=i+di,j+dj
                if 0<=x<r and 0<=y<c and g[x][y]<=h and (x,y) not in seen:
                    seen.add((x,y));stack.append((x,y))

if __name__=="__main__":
    import random
    rng=random.Random(17)
    assert solve([[-7]])==-7
    for _ in range(3000):
        r,c=rng.randrange(1,6),rng.randrange(1,6)
        a=rng.sample(range(-100,100),r*c)
        g=[a[i*c:(i+1)*c] for i in range(r)]
        assert solve(g)==brute(g),g
    print("PASS")
