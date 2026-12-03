# Advanced Design Problems

## Problem 1: Design Auction System

**Problem:** Design an auction system supporting:
- `createAuction(auctionId, startPrice, endTime)` - create a new auction
- `placeBid(auctionId, userId, amount)` - place a bid (must exceed current highest)
- `getHighestBid(auctionId)` - get current highest bid
- `getAuctionsByUser(userId)` - get all auctions a user has bid on
- `closeAuction(auctionId)` - close auction and return winner

**Design Considerations:**
- Bid validation (amount > current max, auction still active)
- Efficient lookup by auction and by user
- Thread safety considerations for real-time bidding

```cpp
class AuctionSystem {
    struct Bid {
        int userId;
        double amount;
        int timestamp;
    };
    
    struct Auction {
        int auctionId;
        double startPrice;
        int endTime;
        bool active;
        vector<Bid> bids;  // sorted by time
        double highestBid;
        int highestBidder;
    };
    
    unordered_map<int, Auction> auctions;
    unordered_map<int, unordered_set<int>> userAuctions;  // userId -> set of auctionIds
    int currentTime;
    
public:
    AuctionSystem() : currentTime(0) {}
    
    bool createAuction(int auctionId, double startPrice, int endTime) {
        if (auctions.count(auctionId)) return false;
        
        auctions[auctionId] = {auctionId, startPrice, endTime, true, {}, startPrice, -1};
        return true;
    }
    
    bool placeBid(int auctionId, int userId, double amount) {
        if (!auctions.count(auctionId)) return false;
        
        Auction& auction = auctions[auctionId];
        if (!auction.active) return false;
        if (amount <= auction.highestBid) return false;
        
        auction.bids.push_back({userId, amount, currentTime++});
        auction.highestBid = amount;
        auction.highestBidder = userId;
        
        userAuctions[userId].insert(auctionId);
        return true;
    }
    
    pair<double, int> getHighestBid(int auctionId) {
        if (!auctions.count(auctionId)) return {-1, -1};
        auto& a = auctions[auctionId];
        return {a.highestBid, a.highestBidder};
    }
    
    vector<int> getAuctionsByUser(int userId) {
        if (!userAuctions.count(userId)) return {};
        return vector<int>(userAuctions[userId].begin(), userAuctions[userId].end());
    }
    
    int closeAuction(int auctionId) {
        if (!auctions.count(auctionId)) return -1;
        Auction& auction = auctions[auctionId];
        auction.active = false;
        return auction.highestBidder;  // -1 if no bids
    }
    
    // Extension: get top K bidders for an auction
    vector<pair<int, double>> getTopBidders(int auctionId, int k) {
        if (!auctions.count(auctionId)) return {};
        
        // Track highest bid per user
        unordered_map<int, double> userMaxBid;
        for (auto& bid : auctions[auctionId].bids) {
            userMaxBid[bid.userId] = max(userMaxBid[bid.userId], bid.amount);
        }
        
        // Get top K
        vector<pair<double, int>> sorted;
        for (auto& [uid, amt] : userMaxBid) {
            sorted.push_back({amt, uid});
        }
        partial_sort(sorted.begin(), sorted.begin() + min(k, (int)sorted.size()),
                     sorted.end(), greater<>());
        
        vector<pair<int, double>> result;
        for (int i = 0; i < min(k, (int)sorted.size()); i++) {
            result.push_back({sorted[i].second, sorted[i].first});
        }
        return result;
    }
};
// Time: createAuction O(1), placeBid O(1), getHighestBid O(1),
//       getAuctionsByUser O(k), closeAuction O(1)
// Space: O(auctions + total bids + user-auction relationships)
```

**Interview Discussion Points:**
- Concurrency: mutex per auction, or lock-free compare-and-swap for bid updates
- Scaling: shard by auctionId, use event sourcing for bid history
- Extension: reserve price, auto-close at endTime (timer/scheduler)

---

## Problem 2: Simple Bank System

**Problem:** Design a bank system supporting:
- `Bank(vector<long long>& balance)` - initialize with n accounts (1-indexed)
- `transfer(account1, account2, money)` - transfer money between accounts
- `deposit(account, money)` - deposit money
- `withdraw(account, money)` - withdraw money (fail if insufficient)

```cpp
class Bank {
    vector<long long> balances;
    int n;
    
    bool validAccount(int account) {
        return account >= 1 && account <= n;
    }
    
public:
    Bank(vector<long long>& balance) : balances(balance), n(balance.size()) {}
    
    bool transfer(int account1, int account2, long long money) {
        if (!validAccount(account1) || !validAccount(account2)) return false;
        if (balances[account1 - 1] < money) return false;
        
        balances[account1 - 1] -= money;
        balances[account2 - 1] += money;
        return true;
    }
    
    bool deposit(int account, long long money) {
        if (!validAccount(account)) return false;
        balances[account - 1] += money;
        return true;
    }
    
    bool withdraw(int account, long long money) {
        if (!validAccount(account)) return false;
        if (balances[account - 1] < money) return false;
        balances[account - 1] -= money;
        return true;
    }
};
// Time: O(1) for all operations
// Space: O(n)
```

**Extended Version with Transaction History:**

```cpp
class BankExtended {
    struct Transaction {
        int fromAccount, toAccount;
        long long amount;
        int timestamp;
        string type;  // "transfer", "deposit", "withdraw"
    };
    
    vector<long long> balances;
    int n;
    int timestamp;
    vector<Transaction> history;
    unordered_map<int, vector<int>> accountHistory;  // account -> indices into history
    
    bool validAccount(int account) {
        return account >= 1 && account <= n;
    }
    
    void recordTransaction(int from, int to, long long amount, const string& type) {
        int idx = history.size();
        history.push_back({from, to, amount, timestamp++, type});
        if (from > 0) accountHistory[from].push_back(idx);
        if (to > 0 && to != from) accountHistory[to].push_back(idx);
    }
    
public:
    BankExtended(vector<long long>& balance) 
        : balances(balance), n(balance.size()), timestamp(0) {}
    
    bool transfer(int account1, int account2, long long money) {
        if (!validAccount(account1) || !validAccount(account2)) return false;
        if (balances[account1 - 1] < money) return false;
        
        balances[account1 - 1] -= money;
        balances[account2 - 1] += money;
        recordTransaction(account1, account2, money, "transfer");
        return true;
    }
    
    bool deposit(int account, long long money) {
        if (!validAccount(account)) return false;
        balances[account - 1] += money;
        recordTransaction(0, account, money, "deposit");
        return true;
    }
    
    bool withdraw(int account, long long money) {
        if (!validAccount(account)) return false;
        if (balances[account - 1] < money) return false;
        balances[account - 1] -= money;
        recordTransaction(account, 0, money, "withdraw");
        return true;
    }
    
    // Get last K transactions for an account
    vector<Transaction> getRecentTransactions(int account, int k) {
        vector<Transaction> result;
        auto& indices = accountHistory[account];
        int start = max(0, (int)indices.size() - k);
        for (int i = indices.size() - 1; i >= start; i--) {
            result.push_back(history[indices[i]]);
        }
        return result;
    }
    
    long long getBalance(int account) {
        return validAccount(account) ? balances[account - 1] : -1;
    }
};
```

**Interview Discussion Points:**
- Atomicity: transfer must be atomic (both debit and credit succeed or neither)
- Concurrency: fine-grained locking (lock both accounts in consistent order to avoid deadlock)
- Scaling: partition accounts across shards, distributed transactions for cross-shard transfers
- Overflow: use checked arithmetic or big integers for large amounts

---

## Problem 3: Design a Text Editor (LC 2296)

**Problem:** Design a text editor supporting:
- `addText(text)` - add text at cursor position
- `deleteText(k)` - delete k characters left of cursor, return count deleted
- `cursorLeft(k)` - move cursor left k positions, return last min(10, len) chars left of cursor
- `cursorRight(k)` - move cursor right k positions, return last min(10, len) chars left of cursor

**Key Insight:** Use two stacks (or strings acting as stacks): one for text left of cursor, one for text right of cursor.

```cpp
class TextEditor {
    string left;   // text to the left of cursor (back = closest to cursor)
    string right;  // text to the right of cursor (back = closest to cursor)
    
    string getLeftContext() {
        int len = min(10, (int)left.size());
        return left.substr(left.size() - len);
    }
    
public:
    TextEditor() {}
    
    void addText(string text) {
        left += text;
    }
    
    int deleteText(int k) {
        int toDelete = min(k, (int)left.size());
        left.resize(left.size() - toDelete);
        return toDelete;
    }
    
    string cursorLeft(int k) {
        int moves = min(k, (int)left.size());
        for (int i = 0; i < moves; i++) {
            right.push_back(left.back());
            left.pop_back();
        }
        return getLeftContext();
    }
    
    string cursorRight(int k) {
        int moves = min(k, (int)right.size());
        for (int i = 0; i < moves; i++) {
            left.push_back(right.back());
            right.pop_back();
        }
        return getLeftContext();
    }
};
// Time: addText O(|text|), deleteText O(k), cursorLeft O(k), cursorRight O(k)
// Space: O(total text length)
```

**Why two stacks (gap buffer) is optimal here:**
- Cursor operations only move characters between the two stacks
- No shifting of large arrays needed
- addText and deleteText only touch the left stack

**Alternative: Rope or linked list of chunks** (for follow-up about very large documents):

```cpp
// For large documents, a rope (balanced BST of strings) gives:
// - O(log n) split and concatenate
// - O(log n) insert at any position
// But for this problem, the two-stack approach is simpler and sufficient.
```

**Extended: Supporting Undo/Redo:**

```cpp
class TextEditorWithUndo {
    string left, right;
    
    struct Command {
        enum Type { ADD, DELETE, MOVE_LEFT, MOVE_RIGHT };
        Type type;
        string text;  // for ADD: text added; for DELETE: text deleted
        int amount;   // for MOVE: how many positions
    };
    
    stack<Command> undoStack;
    stack<Command> redoStack;
    
    string getLeftContext() {
        int len = min(10, (int)left.size());
        return left.substr(left.size() - len);
    }
    
public:
    void addText(string text) {
        left += text;
        undoStack.push({Command::ADD, text, 0});
        while (!redoStack.empty()) redoStack.pop();
    }
    
    int deleteText(int k) {
        int toDelete = min(k, (int)left.size());
        string deleted = left.substr(left.size() - toDelete);
        left.resize(left.size() - toDelete);
        undoStack.push({Command::DELETE, deleted, 0});
        while (!redoStack.empty()) redoStack.pop();
        return toDelete;
    }
    
    void undo() {
        if (undoStack.empty()) return;
        Command cmd = undoStack.top();
        undoStack.pop();
        
        switch (cmd.type) {
            case Command::ADD:
                left.resize(left.size() - cmd.text.size());
                break;
            case Command::DELETE:
                left += cmd.text;
                break;
            case Command::MOVE_LEFT:
                for (int i = 0; i < cmd.amount; i++) {
                    left.push_back(right.back());
                    right.pop_back();
                }
                break;
            case Command::MOVE_RIGHT:
                for (int i = 0; i < cmd.amount; i++) {
                    right.push_back(left.back());
                    left.pop_back();
                }
                break;
        }
        redoStack.push(cmd);
    }
};
```

---

## Design Problem Comparison

| Problem | Core Pattern | Key Data Structures | Tricky Parts |
|---------|-------------|--------------------:|--------------|
| Auction System | Multi-index lookup | HashMap + Set per user | Concurrency, bid validation |
| Bank System | Direct array access | Vector + validation | Atomicity, overflow |
| Text Editor | Gap buffer / Two stacks | Two strings as stacks | Cursor movement efficiency |

## Common Follow-Up Questions

**For all design problems:**
1. How would you handle concurrent access?
2. How would you persist state?
3. What happens if the system crashes mid-operation?
4. How would you scale horizontally?

**Auction-specific:**
- How to handle last-second bidding (anti-sniping)?
- How to support proxy/automatic bidding?

**Bank-specific:**
- How to handle distributed transactions?
- How to detect fraud (unusual patterns)?

**Text Editor-specific:**
- How to support collaborative editing (CRDT/OT)?
- How to efficiently handle very large files?
