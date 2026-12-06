# Segment tree: point update and range maximum

**Study priority:** Follow-up / extension. [P057](#patterns/P057) · [P106](#patterns/P106)

## Recognize

Many interleaved updates and range aggregate queries; max/min/sum with an associative merge.

## Invariant and correctness

Every tree node stores the merge of its represented range. The iterative query on [l,r) consumes disjoint nodes that partition the interval. Use the identity (negative infinity for maximum), never zero if values may be negative.

## Reusable approach

Pad leaves to a power of two, build parents bottom-up. Update one leaf, then ancestors. Query by moving both endpoints upward; include an odd left endpoint and decrement/include an odd right endpoint. Range updates require compatible lazy tags, not repeated point updates.

## Worked dry run

A=[-5,-2,-9,4]. max[0,3)=-2. Set A[1]=-10. max[0,3)=-5; max[2,4)=4. Each point update changes only the ancestors of its leaf.

## Complexity

O(n) build, O(log n) point update/query, O(n) space. Empty query returns identity; public callers validate 0 <= l <= r <= n.

## Edge-case checklist

All negative values; n=1; empty range; non-power-of-two size; repeated updates; range end exclusive.

## Runnable implementation and checks

The standalone example below includes assertions. It is independently runnable in the selected language. The deployment tests compile or run it; passing tests are not a proof for all inputs.

<!-- CURATED_STANDALONE_EXAMPLE -->
```java
import java.util.*;
class Main{
    static class Seg{
        int n=1;long[] t;
        Seg(long[] a){while(n<a.length)n*=2;t=new long[2*n];Arrays.fill(t,Long.MIN_VALUE);System.arraycopy(a,0,t,n,a.length);for(int i=n-1;i>0;i--)t[i]=Math.max(t[2*i],t[2*i+1]);}
        void set(int i,long v){i+=n;t[i]=v;while(i>1){i/=2;t[i]=Math.max(t[2*i],t[2*i+1]);}}
        long query(int l,int r){long ans=Long.MIN_VALUE;for(l+=n,r+=n;l<r;l/=2,r/=2){if((l&1)==1)ans=Math.max(ans,t[l++]);if((r&1)==1)ans=Math.max(ans,t[--r]);}return ans;}
    }
    public static void main(String[]args){Random g=new Random(13);for(int n=1;n<=33;n++){long[] a=new long[n];Arrays.fill(a,-7);Seg t=new Seg(a);for(int z=0;z<200;z++){int i=g.nextInt(n);a[i]=g.nextInt(101)-50;t.set(i,a[i]);int l=g.nextInt(n),r=l+1+g.nextInt(n-l);long best=Long.MIN_VALUE;for(int j=l;j<r;j++)best=Math.max(best,a[j]);if(t.query(l,r)!=best)throw new AssertionError();}}}
}
```

## Practice and follow-up

- [Anchor exercise](https://leetcode.com/problems/range-sum-query-mutable/) — solve before opening hints; adapt the template to the actual contract.
- **Part 2:** Support range addition plus maximum queries with lazy propagation; define tag composition and when to push before descending.
- Explain your invariant, complexity and boundary tests aloud before moving on.
