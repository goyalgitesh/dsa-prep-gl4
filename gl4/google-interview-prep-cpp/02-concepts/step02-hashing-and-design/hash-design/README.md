# Hash Maps & System Design Problems

A comprehensive study guide targeting Google L4 interview preparation, covering two complementary skill sets:

## Part 1: Hash Map Patterns for Algorithmic Problems

Hash maps are the most frequently used data structure in coding interviews. Mastery involves recognizing which problems benefit from O(1) lookup/insert and understanding the tradeoffs vs. sorted structures.

**Key pattern categories:**
- Counting and frequency analysis
- Grouping by computed keys
- Index-as-hash (in-place hashing)
- Two-sum family and complement lookups
- Sliding window with hash map state
- Prefix sum with hash map for subarray problems

## Part 2: Object-Oriented Design Problems

Design problems test your ability to architect clean, efficient data structures from scratch. They combine algorithmic thinking with API design and require you to reason about time/space complexity for each operation.

**Key design categories:**
- Cache designs (LRU, LFU)
- Randomized data structures
- Time-series and interval structures
- Domain-specific systems (Twitter, Bank, Auction)

## File Index

| File | Topic |
|------|-------|
| `01-fundamentals.md` | Hash map/set operations, collision handling, design problem methodology |
| `02-counting-grouping.md` | 8 problems: grouping, counting, consecutive sequences |
| `03-design-data-structures.md` | 8 problems: LRU, LFU, RandomizedSet, Twitter, etc. |
| `04-interval-design.md` | 4 problems: calendars, range module, RLE iterator |
| `05-advanced-design.md` | Auction system, bank system, text editor |
| `06-problem-solving-framework.md` | Interview methodology for design problems |
| `07-practice-problems-by-difficulty.md` | 30 problems organized by tier |
| `08-visual-walkthroughs.md` | State diagrams for LRU, LFU, RandomizedSet |
| `09-common-tricks.md` | Reusable techniques and building blocks |

## How to Use This Guide

1. Start with `01-fundamentals.md` to refresh core concepts
2. Work through `02` to `05` in order, implementing each problem
3. Use `06` as your interview-day framework
4. Reference `08` and `09` for quick revision before interviews
5. Use `07` for additional practice sorted by difficulty

## Complexity Targets

For Google L4, you should be able to:
- Implement any hash-map-based solution in under 20 minutes
- Design and code a complete data structure (like LRU Cache) in 25 minutes
- Articulate tradeoffs between alternative approaches clearly
- Handle follow-up questions about scaling, thread safety, and edge cases
