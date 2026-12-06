// P015 | For endpoint value x, retain the smallest prefix sum before an occurrence of x; on ties retain the earliest index. Insert the current occurrence before scoring to allow singletons. Compare candidates by descending sum, ascending left, ascending right. O(n) expected time, O(n) space.
import java.util.*;
class Main {
static int[] solve(long[] a){
    Map<Long,long[]> mins=new HashMap<>();
    long p=0,best=Long.MIN_VALUE;
    int[] ans={-1,-1};
    for(int j=0;j<a.length;j++){
        long[] v=mins.get(a[j]);
        if(v==null||p<v[0]){v=new long[]{p,j};mins.put(a[j],v);}
        p+=a[j]; long score=p-v[0];int i=(int)v[1];
        if(ans[0]<0||score>best||score==best&&(i<ans[0]||i==ans[0]&&j<ans[1])){
            best=score;ans=new int[]{i,j};
        }
    }
    return ans;
}
static int[] brute(long[] a){
    long best=Long.MIN_VALUE;int[] ans={-1,-1};
    for(int i=0;i<a.length;i++){
        long s=0;
        for(int j=i;j<a.length;j++){
            s+=a[j];if(a[i]==a[j]&&(ans[0]<0||s>best)){best=s;ans=new int[]{i,j};}
        }
    }
    return ans;
}
public static void main(String[] args){
    Random rng=new Random(17);
    for(int t=0;t<20000;t++){
        long[] a=new long[rng.nextInt(15)];
        for(int i=0;i<a.length;i++)a[i]=rng.nextInt(11)-5;
        if(!Arrays.equals(solve(a),brute(a)))throw new AssertionError();
    }
    if(!Arrays.equals(solve(new long[]{2,-1,2}),new int[]{0,2})||
       !Arrays.equals(solve(new long[]{5,-10,5,5}),new int[]{2,3}))throw new AssertionError();
    System.out.println("PASS");
}
}
