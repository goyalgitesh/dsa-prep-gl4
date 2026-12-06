"""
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
"""

def solve(s):
    digits = set(s.replace(":", ""))
    t = int(s[:2])*60 + int(s[3:])
    for k in range(1, 1441):
        v = (t+k)%1440
        r = f"{v//60:02d}:{v%60:02d}"
        if set(r.replace(":", "")) <= digits:
            return r

if __name__ == "__main__":
    assert solve("19:34") == "19:39"
    assert solve("23:59") == "22:22"
    assert solve("11:11") == "11:11"
