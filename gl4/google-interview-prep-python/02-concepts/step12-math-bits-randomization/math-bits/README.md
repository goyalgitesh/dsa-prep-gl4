# Math & Bit Manipulation - Study Guide

## Overview

This study guide covers mathematical concepts and bit manipulation techniques commonly tested in coding interviews at the L4 (senior) level. These problems require a solid understanding of number theory, modular arithmetic, binary representations, and the ability to derive elegant solutions from mathematical properties.

## Topics Covered

### 1. Number Theory
- Prime numbers and the Sieve of Eratosthenes
- GCD/LCM (Euclidean algorithm)
- Divisibility rules and factor counting
- Factorial properties (trailing zeroes, digit counting)

### 2. Modular Arithmetic
- Properties of mod operation
- Modular exponentiation (fast power)
- Modular multiplicative inverse
- Large number computations under mod (10^9 + 7)

### 3. Bit Manipulation
- Bitwise operators and their properties
- Common bit tricks (isolate, set, clear, toggle bits)
- XOR-based problem solving
- Binary arithmetic without arithmetic operators
- Brian Kernighan's algorithm and variations

### 4. Geometry Basics
- Collinearity and slope calculations (avoiding floating point)
- Rectangle overlap and area computation
- Sum of squares and Pythagorean relationships

## File Structure

| File | Content |
|------|---------|
| `01-fundamentals.md` | Core templates: bit ops, modular arithmetic, GCD, primes |
| `02-bit-manipulation.md` | 8 bit manipulation problems with solutions |
| `03-math-problems.md` | 10 general math problems with solutions |
| `04-modular-arithmetic.md` | 6 modular arithmetic / number theory problems |
| `05-combinatorics.md` | Permutations, counting, and voting problems |
| `06-problem-solving-framework.md` | Pattern recognition and proof techniques |
| `07-practice-problems-by-difficulty.md` | 30 curated problems organized by tier |
| `08-visual-walkthroughs.md` | Visual explanations of key concepts |
| `09-common-tricks.md` | Quick-reference templates and tricks |

## Key Insight

Math and bit manipulation problems reward pattern recognition. The core skill is translating a problem's constraints into a known mathematical property or bit-level operation. Unlike DP or graph problems, these often have O(1) or O(log n) solutions once the underlying math is identified.

## Complexity Targets for Interviews

- Bit manipulation: O(1) or O(log n) time, O(1) space
- Prime sieve: O(n log log n) time, O(n) space
- Modular exponentiation: O(log n) time, O(1) space
- GCD: O(log(min(a,b))) time, O(1) space
