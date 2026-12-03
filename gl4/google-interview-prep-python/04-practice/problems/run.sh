#!/usr/bin/env bash
# Run one Python practice file.
#   ./run.sh day1-arrays-prefix-sums/01-largest-subset-common-digit.py
set -euo pipefail
[ $# -ge 1 ] || { echo "usage: ./run.sh <path-to-py>"; exit 1; }
cd "$(dirname "$0")"
echo ">> python3 $1"
python3 "$1"
