# AlgoPath visualization design reference

This is the standing design standard requested in the December 7, 2026 visual-reference conversation. The supplied screenshots are design inspiration; their original image files are not bundled here.

## Goal
Make the learner understand why a transition is valid, what information is being reused, and how the final answer follows. Do not confuse a sequence of array snapshots with an algorithm explanation.

## Visual contract
- Put an algorithm-specific diagram first, with a clear title, active step, and labeled elements.
- Use distinct semantic states: current/being inspected, accepted or best-so-far, rejected/discarded, and not yet visited. Reinforce colors with labels and outlines.
- Draw actual relationships: links between nodes, parent/child edges, pointer positions, overlapping intervals, rectangle geometry, and dependencies between DP states.
- Keep the complete input visible whenever possible. Highlight only the actual change and explain why it happened.
- Explain each step in plain English, with the concrete arithmetic or comparison where meaningful.
- Supply previous/next, play/pause, reset, progress and speed controls. Support editable inputs for algorithmically computed examples; validate input and regenerate the trace.
- Keep raw container values and variables inspectable, but secondary to the explanatory diagram when a diagram exists.
- Use responsive SVG/HTML, readable contrast in both themes, and reduced-motion support.

## Diagram types
| Family | Primary visualization |
| --- | --- |
| Arrays, windows, search | Index labels, boundary pointers, active range, discarded range |
| Prefix sums, string matching | Boundary totals and aligned prefix/suffix comparisons |
| Stack, deque, linked list, LRU | Top/front/back, directional references, insertions/removals |
| Histogram and geometry | Actual bars, measured rectangle, boundaries, width × height |
| Intervals and events | Scaled timeline and current sweep position |
| Graphs, trees, tries | Nodes, edges, visited/frontier status, explicit direction and weights |
| Heap and ranking | Heap roots, tree structure, partition and balancing |
| Backtracking | Decision tree, current path, choose/undo |
| Dynamic programming | State dependencies, recurrence, active grid cell and computed result |
| Math and bits | Bit positions, operations, arithmetic steps |

## Integration
Use the shared renderer in assets/extras.js across Pattern Recognition Atlas, concept and practice readers, module explorers, and Visual Lab Library. Prefer exact problem-specific input and traces. If only a related family animation exists, label it as related, not as a solution to the original question.

A conceptual animation is not a runtime debugger. Source-line execution, call-stack frames, heap object identities and mutation events belong to recorded/actual execution tooling. Never invent physical memory addresses or claim an illustrative frame executes the selected code.

## Coverage and acceptance
A diagram is complete only after algorithm-specific semantics and each transition are checked. A generic container fallback is not completion. Independently authored pattern lessons must include plain-English explanation, brute-force comparison, recognition cues, reusable runnable C++/Java/Python code, dry run, family article, 4–5 practice problems, and related patterns. Existing Markdown is optional supporting reading, not a substitute.

Test expected answers, unusual inputs, frame consistency, playback controls and mobile/desktop layout before marking a visualization complete.
