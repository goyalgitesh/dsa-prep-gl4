#!/usr/bin/env bash
# Run one Java practice file (Java 11+ single-file source launch).
#   ./run.sh day1-arrays-prefix-sums/01-largest-subset-common-digit.java
set -euo pipefail
[ $# -ge 1 ] || { echo "usage: ./run.sh <path-to-java>"; exit 1; }
cd "$(dirname "$0")"
echo ">> java $1"
java "$1"
