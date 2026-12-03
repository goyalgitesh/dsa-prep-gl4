/*

Problem Description
You are given a time in 24-hour format as a string "HH:MM" (like "19:34" or "23:59"). Your task is to find the next closest time that can be formed by reusing only the digits that appear in the given time. You can use any digit from the original time as many times as you want.

For example:

If the input is "19:34", you can only use the digits 1, 9, 3, and 4 to form the next time
Each digit can be reused multiple times - you could use 1 four times to make "11:11" if that's valid
The next closest time means the earliest valid time that comes after the given time. If no such time exists on the same day (within 24 hours), you should wrap around to the next day and find the earliest possible time using the available digits.

Key constraints:

The input time string is always valid (proper format with two digits for hours and minutes)
The output must be a valid 24-hour time (hours from 00 to 23, minutes from 00 to 59)
You must use only the digits present in the original time, but can repeat them as needed
For instance:

Input: "19:34" might return "19:39" (using digits 1, 9, 3, 4)
Input: "23:59" might return "22:22" (wrapping to next day's earliest time with digits 2, 3, 5, 9)

*/


#include <bits/stdc++.h>
using namespace std;


#include <bits/stdc++.h>
using namespace std;

class Solution {
private:
    int startTime;
    int bestDiff;
    string answer;
    vector<char> digits;

    int toMinutes(const string& t) {
        int h = stoi(t.substr(0, 2));
        int m = stoi(t.substr(3, 2));
        return h * 60 + m;
    }

    void backtrack(string curr) {
        if (curr.size() == 4) {

            int h = (curr[0] - '0') * 10 + (curr[1] - '0');
            int m = (curr[2] - '0') * 10 + (curr[3] - '0');

            if (h >= 24 || m >= 60)
                return;

            string candidate =
                curr.substr(0, 2) + ":" + curr.substr(2, 2);

            int candidateMinutes = h * 60 + m;

            int diff =
                (candidateMinutes - startTime + 1440) % 1440;

            if (diff == 0)
                return;

            if (diff < bestDiff) {
                bestDiff = diff;
                answer = candidate;
            }

            return;
        }

        for (char d : digits) {
            curr.push_back(d);
            backtrack(curr);
            curr.pop_back();
        }
    }

public:
    string nextClosestTime(string time) {
        startTime = toMinutes(time);

        bestDiff = INT_MAX;
        answer = "";

        unordered_set<char> st;

        for (char c : time) {
            if (c != ':')
                st.insert(c);
        }

        digits.assign(st.begin(), st.end());

        backtrack("");

        return answer;
    }
};


int main() {


    return 0;
}