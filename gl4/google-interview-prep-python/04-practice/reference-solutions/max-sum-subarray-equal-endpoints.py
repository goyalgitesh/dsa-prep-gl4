# P015 | For endpoint value x, retain the smallest prefix sum before an occurrence of x; on ties retain the earliest index. Insert the current occurrence before scoring to allow singletons. Compare candidates by descending sum, ascending left, ascending right. O(n) expected time, O(n) space.
def solve(a):
    best = None
    prefix = 0
    mins = {}
    for j, x in enumerate(a):
        if x not in mins or prefix < mins[x][0]:
            mins[x] = (prefix, j)
        low, i = mins[x]
        prefix += x
        candidate = (-(prefix-low), i, j)
        if best is None or candidate < best:
            best = candidate
    return None if best is None else best[1:]

def brute(a):
    choices = [(-sum(a[i:j+1]), i, j) for i in range(len(a))
               for j in range(i,len(a)) if a[i]==a[j]]
    return min(choices)[1:] if choices else None

if __name__ == "__main__":
    from itertools import product
    assert solve([2,-1,2]) == (0,2)
    assert solve([5,-10,5,5]) == (2,3)
    for n in range(7):
        for a in product(range(-2,3), repeat=n):
            assert solve(a) == brute(a), a
    print("PASS")
