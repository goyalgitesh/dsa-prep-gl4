# 05 - Advanced Problems

## Problem 1: Design a Text Editor (LC 2296) - Hard

Design a text editor with cursor that supports addText, deleteText, and cursorLeft/cursorRight operations. Return up to 10 characters to the left of cursor after move operations.

```python
class TextEditor:
    def __init__(self):
        # Two stacks (lists of chars): left of cursor and right of cursor
        self.left = []
        self.right = []

    def addText(self, text: str) -> None:
        self.left.extend(text)

    def deleteText(self, k: int) -> int:
        deleted = min(k, len(self.left))
        del self.left[len(self.left) - deleted:]
        return deleted

    def cursorLeft(self, k: int) -> str:
        moves = min(k, len(self.left))
        for _ in range(moves):
            self.right.append(self.left.pop())
        return "".join(self.left[max(0, len(self.left) - 10):])

    def cursorRight(self, k: int) -> str:
        moves = min(k, len(self.right))
        for _ in range(moves):
            self.left.append(self.right.pop())
        return "".join(self.left[max(0, len(self.left) - 10):])
```

**Key insight**: Two-stack (or two-string) approach. `left` is everything to the left of cursor, `right` is everything to the right (stored reversed). Cursor movement transfers characters between the two halves.

**Why two stacks**: Every operation becomes O(k) where k is the operation parameter, not O(n) where n is total text length. Insert/delete at cursor is O(text_length) for addText but O(1) amortized per character.

**Time**: addText O(len), deleteText O(k), cursorLeft/Right O(k), **Space**: O(total_chars)

---

## Problem 2: Number of Atoms (LC 726) - Hard

Parse a chemical formula and return counts of each atom sorted alphabetically.

Example: `"Mg(OH)2"` -> `"H2MgO2"`

```python
from collections import defaultdict


def countOfAtoms(formula: str) -> str:
    st = [defaultdict(int)]
    i, n = 0, len(formula)

    while i < n:
        if formula[i] == '(':
            st.append(defaultdict(int))
            i += 1
        elif formula[i] == ')':
            i += 1
            # Parse multiplier after ')'
            mult = 0
            while i < n and formula[i].isdigit():
                mult = mult * 10 + int(formula[i])
                i += 1
            if mult == 0:
                mult = 1

            # Multiply all atoms in current scope and merge with parent
            top = st.pop()
            for atom, count in top.items():
                st[-1][atom] += count * mult
        else:
            # Parse atom name: uppercase followed by lowercase letters
            atom = formula[i]
            i += 1
            while i < n and formula[i].islower():
                atom += formula[i]
                i += 1

            # Parse count
            count = 0
            while i < n and formula[i].isdigit():
                count = count * 10 + int(formula[i])
                i += 1
            if count == 0:
                count = 1

            st[-1][atom] += count

    # Build result sorted by atom name (C++ std::map is ordered; dict is not, so sort)
    result = []
    for atom, count in sorted(st[-1].items()):
        result.append(atom)
        if count > 1:
            result.append(str(count))
    return "".join(result)
```

**Key insight**: Stack of maps. Each `(` creates a new scope (map). Each `)` pops the scope, multiplies all counts, and merges into parent scope. Same pattern as decode string but with maps instead of strings.

**Time**: O(n^2) worst case (many nested groups), **Space**: O(n)

---

## Problem 3: Tag Validator (LC 591) - Hard

Validate a code snippet with tags. Rules:
- Tags: `<TAG_NAME>...</TAG_NAME>` (uppercase, 1-9 chars)
- CDATA: `<![CDATA[...]]>` (content is literal)
- Content between tags can be anything valid
- Entire code must be wrapped in one valid closed tag

```python
def isValid(code: str) -> bool:
    st = []
    i, n = 0, len(code)

    # Must start with an opening tag
    if code[0] != '<':
        return False

    while i < n:
        # After all tags are closed, there shouldn't be more content
        if i > 0 and not st:
            return False

        if code[i:i + 9] == "<![CDATA[":
            # CDATA section - find closing ]]>
            end = code.find("]]>", i + 9)
            if end == -1:
                return False
            i = end + 3
        elif code[i:i + 2] == "</":
            # Closing tag
            end = code.find('>', i + 2)
            if end == -1:
                return False
            tag = code[i + 2:end]
            if not isValidTag(tag):
                return False
            if not st or st[-1] != tag:
                return False
            st.pop()
            i = end + 1
        elif code[i] == '<':
            # Opening tag
            end = code.find('>', i + 1)
            if end == -1:
                return False
            tag = code[i + 1:end]
            if not isValidTag(tag):
                return False
            st.append(tag)
            i = end + 1
        else:
            i += 1  # Regular content
    return not st


def isValidTag(tag: str) -> bool:
    if not tag or len(tag) > 9:
        return False
    for c in tag:
        if not c.isupper():
            return False
    return True
```

**Key insight**: Classic matching problem - stack of open tag names. Closing tag must match most recent open tag. CDATA sections are treated as opaque content (just skip to `]]>`). Crucial edge case: entire content must be wrapped in one root tag.

**Time**: O(n), **Space**: O(n)

---

## Connecting Themes in Advanced Problems

These three problems share a common DNA:

1. **Nested scope management**: Each uses the stack to track nested contexts (cursor position halves, chemical formula scopes, XML tag nesting)

2. **Context save/restore**: On entering a deeper level, save current state. On exiting, merge results back.

3. **Parsing with multiple token types**: All require identifying different token types (text/operations, atoms/groups/multipliers, tags/CDATA/content) and handling each differently.

**Interview tip**: For any problem involving nested structures with different delimiters, think stack. The stack's depth represents nesting level, and each frame stores the accumulated state for that level.
