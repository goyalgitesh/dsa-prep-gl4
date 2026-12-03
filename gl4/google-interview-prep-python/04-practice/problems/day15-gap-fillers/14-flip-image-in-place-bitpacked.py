"""
============================================================
 14. Flip a Bit-Packed Image Horizontally, In Place
============================================================
 Source     : Google — Onsite ("Flipping an Image II", bytearray)
 Difficulty : Medium
 Day 15 — Gap Fillers (NEW tool: bit manipulation, in-place)

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 A grayscale image is stored as a packed bit buffer: each pixel is ONE
 bit. Given the buffer plus width w (in bits, a multiple of 8) and height
 h, flip the image horizontally IN PLACE — reverse the bit order within
 each row. No second buffer of equal size.

   void flipHorizontallyInPlace(vector<uint8_t>& image, int w, int h);

 ---------------------------------------------------------
 EXAMPLE
 ---------------------------------------------------------
 Row of 16 bits: 10100011 00001111  ->  11110000 11000101
 (the whole row's bit sequence reversed, then re-packed into bytes)

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 8 <= w <= 10^4, 1 <= h <= 10^3, total bytes = (w*h)/8.
 - In place; mind that reversing a row crosses byte boundaries.

 ---------------------------------------------------------
 NOTE (spoiler-free)
 ---------------------------------------------------------
 The hard part is that bit i of the row may land in a different byte than
 where it started, so you can't just reverse bytes — you reverse the BIT
 sequence of each row. Approaches: (a) two bit-pointers from both ends of
 the row, read bit, write swapped bit; or (b) reverse the byte order of
 the row AND reverse the 8 bits within each byte (a reverse-byte lookup
 table makes this O(bytes)). Make sure (a) and (b) compose to the right
 net permutation. Watch rows that span a partial last byte (here w%8==0,
 so rows are byte-aligned — use that).
============================================================
"""
# Run:  ../run.sh day15-gap-fillers/14-flip-image-in-place-bitpacked.py      (or: python3 14-flip-image-in-place-bitpacked.py)
from __future__ import annotations

import bisect
import heapq
import math
from collections import Counter, defaultdict, deque
from functools import cache
from typing import List, Optional


# TODO: design your interface, implement, and test below.


def main() -> None:
    # Write your own tests here (given examples + edge cases).
    pass


if __name__ == "__main__":
    main()
