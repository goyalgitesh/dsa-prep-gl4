# P002 | Count only earlier prefixes equal to current prefix minus k. Initialize the zero prefix once, then query before inserting the current prefix to exclude empty subarrays. Signed values forbid a monotone sum window. O(n) expected time, O(n) space; use 64-bit counts and sums.
def solve(a,k):
    freq={0:1}
    p=ans=0
    for x in a:
        p+=x
        ans+=freq.get(p-k,0)
        freq[p]=freq.get(p,0)+1
    return ans

def brute(a,k):
    return sum(sum(a[i:j])==k for i in range(len(a)) for j in range(i+1,len(a)+1))

if __name__=="__main__":
    from itertools import product
    assert solve([1,1,1],2)==2
    assert solve([1,2,3],3)==2
    for n in range(6):
        for a in product(range(-2,3),repeat=n):
            for k in range(-4,5):
                assert solve(a,k)==brute(a,k)
    assert solve([0]*200000,0)==20000100000
    print("PASS")
