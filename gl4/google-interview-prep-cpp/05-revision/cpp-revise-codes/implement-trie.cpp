#include <bits/stdc++.h>
using namespace std;

struct TrieNode {
private:
TrieNode* links[26];
bool endOfWord;

public:
TrieNode() {
    for(int ch=0; ch<26; ch++) {
        links[ch] = nullptr;
    }
    endOfWord = false;
}

void put(char ch, TrieNode* node) {
    links[ch - 'a'] = node;
}

TrieNode* get(char ch) {
    return links[ch - 'a'];
}

bool isContains(char ch) {
    return links[ch - 'a'] != nullptr;
}

bool isEnd() {
    return endOfWord;
}

void setEnd() {
    endOfWord = true;
}

};

class Trie {
private:
TrieNode* root;

public:
Trie() {
    root = new TrieNode();
}

void insert(const string &word) {
    TrieNode* node = root;

    for(int i=0; i<word.size(); i++) {
        if(!node->isContains[word[i]]) {
            node->put(word[i],new TrieNode());
        }
        node = node->get(word[i]);
    }
    node->setEnd();
}

bool searchWord(const string &word) {
    TrieNode* node = root;

    for(int i=0; i<word.size(); i++) {
        if(!node->isContains[word[i]]) {
           return false;
        }
        node = node->get(word[i]);
    }
    return node->isEnd();
}

bool searchPrefix(const string &word) {
    TrieNode* node = root;

    for(int i=0; i<word.size(); i++) {
        if(!node->isContains[word[i]])
            return false;
        node = node->get(word[i]);
    }
    return true;
}

};