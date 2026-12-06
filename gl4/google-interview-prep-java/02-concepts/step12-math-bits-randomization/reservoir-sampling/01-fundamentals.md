# Reservoir sampling: uniform sample from a stream

**Study priority:** Follow-up / extension. [P089](#patterns/P089) · [P104](#patterns/P104)

## Recognize

Unknown stream length, one pass, constant memory, uniform sample over occurrences.

## Invariant and correctness

After i items, each has probability 1/i of being selected. The new item replaces the sample with probability 1/i; any old item survives with probability (1/(i-1))*(1-1/i)=1/i.

## Reusable approach

For k items, first fill k slots. For item i>k, draw a uniform integer j in [0,i); if j<k replace slot j. Avoid modulo bias and distinguish sampling occurrences from sampling distinct values.

## Worked dry run

Stream A,B,C. Keep A initially. B replaces A with probability 1/2. C replaces with probability 1/3. Both A and B end with probability 1/3; C also 1/3.

## Complexity

O(n) time and O(1) space for one item; O(k) for k slots. Stream count must fit the chosen integer representation.

## Edge-case checklist

Empty stream returns no sample; one item always selected; duplicate values are separate occurrences; k=0; fewer than k items; unbiased RNG.

## Runnable implementation and checks

The standalone example below includes assertions. It is independently runnable in the selected language. The deployment tests compile or run it; passing tests are not a proof for all inputs.

<!-- CURATED_STANDALONE_EXAMPLE -->
```java
import java.util.*;
class Main{
    static Integer sample(Iterable<Integer> stream,Random rng){Integer chosen=null;int i=0;for(int x:stream){i=Math.incrementExact(i);if(rng.nextInt(i)==0)chosen=x;}return chosen;}
    public static void main(String[]args){Random g=new Random(5);if(sample(List.of(),g)!=null||sample(List.of(7),g)!=7)throw new AssertionError();int[]c=new int[3];for(int i=0;i<30000;i++)c[sample(List.of(0,1,2),g)]++;for(int n:c)if(n<=9000||n>=11000)throw new AssertionError();}
}
```

## Practice and follow-up

- [Anchor exercise](https://leetcode.com/problems/linked-list-random-node/) — solve before opening hints; adapt the template to the actual contract.
- **Part 2:** Sample k occurrences without replacement; prove each occurrence has probability k/n of inclusion.
- Explain your invariant, complexity and boundary tests aloud before moving on.
