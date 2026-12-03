# 05 - Advanced Problems

## Problem 1: Design a Text Editor (LC 2296) - Hard

Design a text editor with cursor that supports addText, deleteText, and cursorLeft/cursorRight operations. Return up to 10 characters to the left of cursor after move operations.

```cpp
class TextEditor {
    // Two stacks: left of cursor and right of cursor
    string left, right;
    
public:
    TextEditor() {}
    
    void addText(string text) {
        left += text;
    }
    
    int deleteText(int k) {
        int deleted = min(k, (int)left.size());
        left.resize(left.size() - deleted);
        return deleted;
    }
    
    string cursorLeft(int k) {
        int moves = min(k, (int)left.size());
        for (int i = 0; i < moves; i++) {
            right += left.back();
            left.pop_back();
        }
        return left.substr(max(0, (int)left.size() - 10));
    }
    
    string cursorRight(int k) {
        int moves = min(k, (int)right.size());
        for (int i = 0; i < moves; i++) {
            left += right.back();
            right.pop_back();
        }
        return left.substr(max(0, (int)left.size() - 10));
    }
};
```

**Key insight**: Two-stack (or two-string) approach. `left` is everything to the left of cursor, `right` is everything to the right (stored reversed). Cursor movement transfers characters between the two halves.

**Why two stacks**: Every operation becomes O(k) where k is the operation parameter, not O(n) where n is total text length. Insert/delete at cursor is O(text_length) for addText but O(1) amortized per character.

**Time**: addText O(len), deleteText O(k), cursorLeft/Right O(k), **Space**: O(total_chars)

---

## Problem 2: Number of Atoms (LC 726) - Hard

Parse a chemical formula and return counts of each atom sorted alphabetically.

Example: `"Mg(OH)2"` -> `"H2MgO2"`

```cpp
string countOfAtoms(string formula) {
    stack<map<string, int>> st;
    st.push({});
    int i = 0, n = formula.size();
    
    while (i < n) {
        if (formula[i] == '(') {
            st.push({});
            i++;
        } else if (formula[i] == ')') {
            i++;
            // Parse multiplier after ')'
            int mult = 0;
            while (i < n && isdigit(formula[i]))
                mult = mult * 10 + (formula[i++] - '0');
            if (mult == 0) mult = 1;
            
            // Multiply all atoms in current scope and merge with parent
            map<string, int> top = st.top(); st.pop();
            for (auto& [atom, count] : top)
                st.top()[atom] += count * mult;
        } else {
            // Parse atom name: uppercase followed by lowercase letters
            string atom;
            atom += formula[i++];
            while (i < n && islower(formula[i]))
                atom += formula[i++];
            
            // Parse count
            int count = 0;
            while (i < n && isdigit(formula[i]))
                count = count * 10 + (formula[i++] - '0');
            if (count == 0) count = 1;
            
            st.top()[atom] += count;
        }
    }
    
    // Build result sorted by atom name
    string result;
    for (auto& [atom, count] : st.top()) {
        result += atom;
        if (count > 1) result += to_string(count);
    }
    return result;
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

```cpp
bool isValid(string code) {
    stack<string> st;
    int i = 0, n = code.size();
    
    // Must start with an opening tag
    if (code[0] != '<') return false;
    
    while (i < n) {
        // After all tags are closed, there shouldn't be more content
        if (i > 0 && st.empty()) return false;
        
        if (code.substr(i, 9) == "<![CDATA[") {
            // CDATA section - find closing ]]>
            int end = code.find("]]>", i + 9);
            if (end == string::npos) return false;
            i = end + 3;
        } else if (code.substr(i, 2) == "</") {
            // Closing tag
            int end = code.find('>', i + 2);
            if (end == string::npos) return false;
            string tag = code.substr(i + 2, end - i - 2);
            if (!isValidTag(tag)) return false;
            if (st.empty() || st.top() != tag) return false;
            st.pop();
            i = end + 1;
        } else if (code[i] == '<') {
            // Opening tag
            int end = code.find('>', i + 1);
            if (end == string::npos) return false;
            string tag = code.substr(i + 1, end - i - 1);
            if (!isValidTag(tag)) return false;
            st.push(tag);
            i = end + 1;
        } else {
            i++;  // Regular content
        }
    }
    return st.empty();
}

bool isValidTag(const string& tag) {
    if (tag.empty() || tag.size() > 9) return false;
    for (char c : tag)
        if (!isupper(c)) return false;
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
