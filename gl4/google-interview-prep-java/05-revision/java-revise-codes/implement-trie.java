import java.util.*;

public class Main {
    public static void main(String[] args) {
        Trie trie = new Trie();
        trie.insert("apple");
        System.out.println(trie.searchWord("apple"));   // true
        System.out.println(trie.searchWord("app"));     // false
        System.out.println(trie.searchPrefix("app"));   // true
        trie.insert("app");
        System.out.println(trie.searchWord("app"));     // true
    }
}

class TrieNode {
    private TrieNode[] links = new TrieNode[26];
    private boolean endOfWord;

    TrieNode() {
        for (int ch = 0; ch < 26; ch++) {
            links[ch] = null;
        }
        endOfWord = false;
    }

    void put(char ch, TrieNode node) {
        links[ch - 'a'] = node;
    }

    TrieNode get(char ch) {
        return links[ch - 'a'];
    }

    boolean isContains(char ch) {
        return links[ch - 'a'] != null;
    }

    boolean isEnd() {
        return endOfWord;
    }

    void setEnd() {
        endOfWord = true;
    }
}

class Trie {
    private TrieNode root;

    Trie() {
        root = new TrieNode();
    }

    void insert(String word) {
        TrieNode node = root;

        for (int i = 0; i < word.length(); i++) {
            // (C++ original wrote isContains[word[i]], a typo for the call isContains(word[i]))
            if (!node.isContains(word.charAt(i))) {
                node.put(word.charAt(i), new TrieNode());
            }
            node = node.get(word.charAt(i));
        }
        node.setEnd();
    }

    boolean searchWord(String word) {
        TrieNode node = root;

        for (int i = 0; i < word.length(); i++) {
            if (!node.isContains(word.charAt(i))) {
                return false;
            }
            node = node.get(word.charAt(i));
        }
        return node.isEnd();
    }

    boolean searchPrefix(String word) {
        TrieNode node = root;

        for (int i = 0; i < word.length(); i++) {
            if (!node.isContains(word.charAt(i)))
                return false;
            node = node.get(word.charAt(i));
        }
        return true;
    }
}
