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

#include <bits/stdc++.h>
using namespace std;
string solve(string s){set<char>d;for(char c:s)if(c!=':')d.insert(c);int t=stoi(s.substr(0,2))*60+stoi(s.substr(3,2));for(int k=1;k<=1440;k++){int v=(t+k)%1440;char a[6];snprintf(a,sizeof a,"%02d:%02d",v/60,v%60);string r=a;bool ok=true;for(char c:r)if(c!=':'&&!d.count(c))ok=false;if(ok)return r;}throw logic_error("unreachable");}
int main(){assert(solve("19:34")=="19:39");assert(solve("23:59")=="22:22");assert(solve("11:11")=="11:11");}
