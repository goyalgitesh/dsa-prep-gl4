/*
============================================================
 7. Next Closest Time
============================================================
 Difficulty : Medium
 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Given a valid 24-hour time HH:MM, return the next time that
 can be formed using only digits from the original time.
 Digits may be reused without limit. Search strictly after
 the input; wrap to the next day if needed. If the input is
 the only valid time, return it after 24 hours.
 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 A string HH:MM.
 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 The earliest valid later time, formatted HH:MM.
 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Input: "19:34"
 Output: "19:39"
 Input: "23:59"
 Output: "22:22"
 Input: "11:11"
 Output: "11:11"
 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 The input is a valid 24-hour time.
============================================================
*/

import java.util.*;
class Main{
 static String solve(String s){Set<Character>d=new HashSet<>();for(char c:s.toCharArray())if(c!=':')d.add(c);int t=Integer.parseInt(s.substring(0,2))*60+Integer.parseInt(s.substring(3));for(int k=1;k<=1440;k++){int v=(t+k)%1440;String r=String.format(Locale.ROOT,"%02d:%02d",v/60,v%60);boolean ok=true;for(char c:r.toCharArray())if(c!=':'&&!d.contains(c))ok=false;if(ok)return r;}throw new AssertionError();}
 public static void main(String[]args){if(!solve("19:34").equals("19:39")||!solve("23:59").equals("22:22")||!solve("11:11").equals("11:11"))throw new AssertionError();}
}
