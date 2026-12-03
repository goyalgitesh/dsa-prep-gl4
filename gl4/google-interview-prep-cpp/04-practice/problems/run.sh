#!/usr/bin/env bash
# Build + run one practice file.
#   ./run.sh day1-arrays-prefix-sums/01-largest-subset-common-digit.cpp
#
# Picks a real GCC if present (needed for <bits/stdc++.h>); falls back to g++.
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "usage: ./run.sh <path-to-cpp>"; exit 1
fi

CXX=""
for c in g++-15 g++-14 g++-13 g++; do
  if command -v "$c" >/dev/null 2>&1; then CXX="$c"; break; fi
done
[ -n "$CXX" ] || { echo "no C++ compiler found"; exit 1; }

out="$(mktemp /tmp/prep.XXXXXX)"
echo ">> $CXX -std=c++17 -O2 -Wall -Wextra $1"
"$CXX" -std=c++17 -O2 -Wall -Wextra "$1" -o "$out"
echo ">> running"
"$out"
