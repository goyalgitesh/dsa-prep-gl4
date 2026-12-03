class TrieNode:
    def __init__(self):
        self._links: list["TrieNode | None"] = [None] * 26
        self._end_of_word = False

    def put(self, ch: str, node: "TrieNode") -> None:
        self._links[ord(ch) - ord('a')] = node

    def get(self, ch: str) -> "TrieNode | None":
        return self._links[ord(ch) - ord('a')]

    def is_contains(self, ch: str) -> bool:
        return self._links[ord(ch) - ord('a')] is not None

    def is_end(self) -> bool:
        return self._end_of_word

    def set_end(self) -> None:
        self._end_of_word = True


class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word: str) -> None:
        node = self.root

        for i in range(len(word)):
            # (C++ original wrote isContains[word[i]], a typo for the call isContains(word[i]))
            if not node.is_contains(word[i]):
                node.put(word[i], TrieNode())
            node = node.get(word[i])
        node.set_end()

    def search_word(self, word: str) -> bool:
        node = self.root

        for i in range(len(word)):
            if not node.is_contains(word[i]):
                return False
            node = node.get(word[i])
        return node.is_end()

    def search_prefix(self, word: str) -> bool:
        node = self.root

        for i in range(len(word)):
            if not node.is_contains(word[i]):
                return False
            node = node.get(word[i])
        return True


def main() -> None:
    trie = Trie()
    trie.insert("apple")
    print(trie.search_word("apple"))   # True
    print(trie.search_word("app"))     # False
    print(trie.search_prefix("app"))   # True
    trie.insert("app")
    print(trie.search_word("app"))     # True


if __name__ == "__main__":
    main()
