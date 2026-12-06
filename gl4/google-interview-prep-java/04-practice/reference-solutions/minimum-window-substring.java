// P004 | Track outstanding required multiplicities. Expand right to meet them, then shrink left until the window ceases to be valid. Each pointer advances at most n times. O(|s|+|t|) time and O(alphabet) auxiliary space (excluding output).
import java.util.*;
class Main {
static String solve(String s,String t){
    if(t.isEmpty())return "";
    int[] need=new int[128];for(char c:t.toCharArray())need[c]++;
    int missing=t.length(),l=0,best=s.length()+1,start=0;
    for(int r=0;r<s.length();r++){
        char c=s.charAt(r);if(need[c]>0)missing--;need[c]--;
        while(missing==0){
            if(r-l+1<best){best=r-l+1;start=l;}
            if(++need[s.charAt(l++)]>0)missing++;
        }
    }
    return best>s.length()?"":s.substring(start,start+best);
}
static String brute(String s,String t){
    int[] target=new int[128];for(char c:t.toCharArray())target[c]++;
    for(int n=0;n<=s.length();n++)for(int i=0;i+n<=s.length();i++){
        int[] f=new int[128];for(int j=i;j<i+n;j++)f[s.charAt(j)]++;
        boolean ok=true;for(int c=0;c<128;c++)if(f[c]<target[c])ok=false;
        if(ok)return s.substring(i,i+n);
    }
    return "";
}
public static void main(String[] args){
    Random rng=new Random(17);String alphabet="abAB";
    for(int t=0;t<5000;t++){
        StringBuilder s=new StringBuilder(),p=new StringBuilder();
        int n=rng.nextInt(10),m=rng.nextInt(5);
        for(int i=0;i<n;i++)s.append(alphabet.charAt(rng.nextInt(4)));
        for(int i=0;i<m;i++)p.append(alphabet.charAt(rng.nextInt(4)));
        if(!solve(s.toString(),p.toString()).equals(brute(s.toString(),p.toString())))throw new AssertionError();
    }
    if(!solve("ADOBECODEBANC","ABC").equals("BANC")||!solve("a","aa").isEmpty())throw new AssertionError();
    System.out.println("PASS");
}
}
