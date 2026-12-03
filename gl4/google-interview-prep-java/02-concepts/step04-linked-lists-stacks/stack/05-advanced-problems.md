# 05 - Advanced Problems

## Problem 1: Design a Text Editor (LC 2296) - Hard

Design a text editor with cursor that supports addText, deleteText, and cursorLeft/cursorRight operations. Return up to 10 characters to the left of cursor after move operations.

```java
class TextEditor {
    // Two stacks: left of cursor and right of cursor
    private StringBuilder left = new StringBuilder(), right = new StringBuilder();

    public TextEditor() {}

    public void addText(String text) {
        left.append(text);
    }

    public int deleteText(int k) {
        int deleted = Math.min(k, left.length());
        left.setLength(left.length() - deleted);
        return deleted;
    }

    public String cursorLeft(int k) {
        int moves = Math.min(k, left.length());
        for (int i = 0; i < moves; i++) {
            right.append(left.charAt(left.length() - 1));
            left.setLength(left.length() - 1);
        }
        return left.substring(Math.max(0, left.length() - 10));
    }

    public String cursorRight(int k) {
        int moves = Math.min(k, right.length());
        for (int i = 0; i < moves; i++) {
            left.append(right.charAt(right.length() - 1));
            right.setLength(right.length() - 1);
        }
        return left.substring(Math.max(0, left.length() - 10));
    }
}
```

**Key insight**: Two-stack (or two-string) approach. `left` is everything to the left of cursor, `right` is everything to the right (stored reversed). Cursor movement transfers characters between the two halves.

**Why two stacks**: Every operation becomes O(k) where k is the operation parameter, not O(n) where n is total text length. Insert/delete at cursor is O(text_length) for addText but O(1) amortized per character.

**Time**: addText O(len), deleteText O(k), cursorLeft/Right O(k), **Space**: O(total_chars)

---

## Problem 2: Number of Atoms (LC 726) - Hard

Parse a chemical formula and return counts of each atom sorted alphabetically.

Example: `"Mg(OH)2"` -> `"H2MgO2"`

```java
String countOfAtoms(String formula) {
    Deque<TreeMap<String, Integer>> st = new ArrayDeque<>();
    st.push(new TreeMap<>());
    int i = 0, n = formula.length();

    while (i < n) {
        if (formula.charAt(i) == '(') {
            st.push(new TreeMap<>());
            i++;
        } else if (formula.charAt(i) == ')') {
            i++;
            // Parse multiplier after ')'
            int mult = 0;
            while (i < n && Character.isDigit(formula.charAt(i)))
                mult = mult * 10 + (formula.charAt(i++) - '0');
            if (mult == 0) mult = 1;

            // Multiply all atoms in current scope and merge with parent
            TreeMap<String, Integer> top = st.pop();
            for (Map.Entry<String, Integer> e : top.entrySet())
                st.peek().merge(e.getKey(), e.getValue() * mult, Integer::sum);
        } else {
            // Parse atom name: uppercase followed by lowercase letters
            StringBuilder atom = new StringBuilder();
            atom.append(formula.charAt(i++));
            while (i < n && Character.isLowerCase(formula.charAt(i)))
                atom.append(formula.charAt(i++));

            // Parse count
            int count = 0;
            while (i < n && Character.isDigit(formula.charAt(i)))
                count = count * 10 + (formula.charAt(i++) - '0');
            if (count == 0) count = 1;

            st.peek().merge(atom.toString(), count, Integer::sum);
        }
    }

    // Build result sorted by atom name (TreeMap iterates in sorted key order)
    StringBuilder result = new StringBuilder();
    for (Map.Entry<String, Integer> e : st.peek().entrySet()) {
        result.append(e.getKey());
        if (e.getValue() > 1) result.append(e.getValue());
    }
    return result.toString();
}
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

```java
boolean isValid(String code) {
    Deque<String> st = new ArrayDeque<>();
    int i = 0, n = code.length();

    // Must start with an opening tag
    if (code.charAt(0) != '<') return false;

    while (i < n) {
        // After all tags are closed, there shouldn't be more content
        if (i > 0 && st.isEmpty()) return false;

        if (code.startsWith("<![CDATA[", i)) {
            // CDATA section - find closing ]]>
            int end = code.indexOf("]]>", i + 9);
            if (end == -1) return false;
            i = end + 3;
        } else if (code.startsWith("</", i)) {
            // Closing tag
            int end = code.indexOf('>', i + 2);
            if (end == -1) return false;
            String tag = code.substring(i + 2, end);
            if (!isValidTag(tag)) return false;
            if (st.isEmpty() || !st.peek().equals(tag)) return false;
            st.pop();
            i = end + 1;
        } else if (code.charAt(i) == '<') {
            // Opening tag
            int end = code.indexOf('>', i + 1);
            if (end == -1) return false;
            String tag = code.substring(i + 1, end);
            if (!isValidTag(tag)) return false;
            st.push(tag);
            i = end + 1;
        } else {
            i++;  // Regular content
        }
    }
    return st.isEmpty();
}

boolean isValidTag(String tag) {
    if (tag.isEmpty() || tag.length() > 9) return false;
    for (char c : tag.toCharArray())
        if (!(c >= 'A' && c <= 'Z')) return false;
    return true;
}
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
