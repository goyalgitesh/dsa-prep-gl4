# Ordered sets and multisets

**Study priority:** Follow-up / extension. [P059](#patterns/P059) · [P022](#patterns/P022) · [P047](#patterns/P047)

## Recognize

Dynamic sorted keys, predecessor/successor, nearest value, duplicate-aware insertion/deletion.

## Invariant and correctness

The structure represents the current multiset exactly. The lower bound is the first key >= x. Its predecessor, if present, is the largest key < x. No other key can be closer.

## Reusable approach

Use a balanced search tree for arbitrary updates. A heap alone cannot efficiently find both neighbors or remove arbitrary entries. Python's standard library has no balanced ordered multiset; bisect plus list is a correct O(n)-update baseline, not an O(log n)-update replacement. For offline known keys, coordinate compression plus Fenwick counts is an alternative.

## Worked dry run

Insert 2, 5, 5, 8. Query 6: lower bound 8, predecessor 5, choose 5. Delete one 5; the other remains. Query 6 still returns 5. Delete the second 5; nearest becomes 8.

## Complexity

C++ multiset / Java TreeMap: O(log n) insert, remove one, and nearest query, O(n) space. Python sorted-list baseline: O(n) insert/remove, O(log n) nearest query, O(n) space.

## Edge-case checklist

Empty collection; duplicate keys; exact match; target below/above all keys; equidistant tie (choose smaller); wide arithmetic for differences.

## Runnable implementation and checks

The standalone example below includes assertions. It is independently runnable in the selected language. The deployment tests compile or run it; passing tests are not a proof for all inputs.

<!-- CURATED_STANDALONE_EXAMPLE -->
```java
import java.util.*;
class Main{
    static Integer closest(TreeMap<Integer,Integer> m,int x){
        Integer l=m.floorKey(x),r=m.ceilingKey(x);
        if(l==null)return r;if(r==null)return l;
        return (long)x-l<=(long)r-x?l:r;
    }
    static void erase(TreeMap<Integer,Integer> m,int x){
        m.computeIfPresent(x,(k,v)->v==1?null:v-1);
    }
    public static void main(String[] args){
        TreeMap<Integer,Integer> m=new TreeMap<>();
        for(int x:new int[]{2,5,5,8})m.merge(x,1,Integer::sum);
        if(closest(m,6)!=5)throw new AssertionError();
        erase(m,5);if(closest(m,6)!=5)throw new AssertionError();
        erase(m,5);if(closest(m,6)!=8||closest(m,5)!=2)throw new AssertionError();
        if(closest(new TreeMap<>(),5)!=null)throw new AssertionError();
        m.clear();m.put(Integer.MIN_VALUE,1);m.put(Integer.MAX_VALUE,1);
        if(closest(m,0)!=Integer.MAX_VALUE)throw new AssertionError();
    }
}
```

## Practice and follow-up

- [Anchor exercise](https://leetcode.com/problems/contains-duplicate-iii/) — solve before opening hints; adapt the template to the actual contract.
- **Part 2:** Add a sliding time window and arbitrary expirations. Track occurrence counts and prove that only two neighbors must be examined.
- Explain your invariant, complexity and boundary tests aloud before moving on.
