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

```java
class AuctionSystem {
    static class Bid {
        int userId;
        double amount;
        int timestamp;
        Bid(int userId, double amount, int timestamp) {
            this.userId = userId; this.amount = amount; this.timestamp = timestamp;
        }
    }
    
    static class Auction {
        int auctionId;
        double startPrice;
        int endTime;
        boolean active;
        List<Bid> bids = new ArrayList<>();  // sorted by time
        double highestBid;
        int highestBidder;
        Auction(int auctionId, double startPrice, int endTime) {
            this.auctionId = auctionId; this.startPrice = startPrice; this.endTime = endTime;
            this.active = true;
            this.highestBid = startPrice;
            this.highestBidder = -1;
        }
    }
    
    private final Map<Integer, Auction> auctions = new HashMap<>();
    private final Map<Integer, Set<Integer>> userAuctions = new HashMap<>();  // userId -> set of auctionIds
    private int currentTime;
    
    public AuctionSystem() { currentTime = 0; }
    
    public boolean createAuction(int auctionId, double startPrice, int endTime) {
        if (auctions.containsKey(auctionId)) return false;
        
        auctions.put(auctionId, new Auction(auctionId, startPrice, endTime));
        return true;
    }
    
    public boolean placeBid(int auctionId, int userId, double amount) {
        if (!auctions.containsKey(auctionId)) return false;
        
        Auction auction = auctions.get(auctionId);
        if (!auction.active) return false;
        if (amount <= auction.highestBid) return false;
        
        auction.bids.add(new Bid(userId, amount, currentTime++));
        auction.highestBid = amount;
        auction.highestBidder = userId;
        
        userAuctions.computeIfAbsent(userId, x -> new HashSet<>()).add(auctionId);
        return true;
    }
    
    public double[] getHighestBid(int auctionId) {  // {highestBid, highestBidder}
        if (!auctions.containsKey(auctionId)) return new double[]{-1, -1};
        Auction a = auctions.get(auctionId);
        return new double[]{a.highestBid, a.highestBidder};
    }
    
    public List<Integer> getAuctionsByUser(int userId) {
        if (!userAuctions.containsKey(userId)) return new ArrayList<>();
        return new ArrayList<>(userAuctions.get(userId));
    }
    
    public int closeAuction(int auctionId) {
        if (!auctions.containsKey(auctionId)) return -1;
        Auction auction = auctions.get(auctionId);
        auction.active = false;
        return auction.highestBidder;  // -1 if no bids
    }
    
    // Extension: get top K bidders for an auction
    public List<Map.Entry<Integer, Double>> getTopBidders(int auctionId, int k) {
        if (!auctions.containsKey(auctionId)) return new ArrayList<>();
        
        // Track highest bid per user
        Map<Integer, Double> userMaxBid = new HashMap<>();
        for (Bid bid : auctions.get(auctionId).bids) {
            userMaxBid.merge(bid.userId, bid.amount, Math::max);
        }
        
        // Get top K
        List<Map.Entry<Integer, Double>> sorted = new ArrayList<>(userMaxBid.entrySet());
        // sort by amount descending, then userId descending (like greater<> on {amt, uid})
        sorted.sort((a, b) -> {
            int c = Double.compare(b.getValue(), a.getValue());
            return c != 0 ? c : Integer.compare(b.getKey(), a.getKey());
        });
        
        List<Map.Entry<Integer, Double>> result = new ArrayList<>();
        for (int i = 0; i < Math.min(k, sorted.size()); i++) {
            result.add(Map.entry(sorted.get(i).getKey(), sorted.get(i).getValue()));
        }
        return result;
    }
}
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
- `Bank(long[] balance)` - initialize with n accounts (1-indexed)
- `transfer(account1, account2, money)` - transfer money between accounts
- `deposit(account, money)` - deposit money
- `withdraw(account, money)` - withdraw money (fail if insufficient)

```java
class Bank {
    private final long[] balances;
    private final int n;
    
    private boolean validAccount(int account) {
        return account >= 1 && account <= n;
    }
    
    public Bank(long[] balance) {
        this.balances = balance.clone();
        this.n = balance.length;
    }
    
    public boolean transfer(int account1, int account2, long money) {
        if (!validAccount(account1) || !validAccount(account2)) return false;
        if (balances[account1 - 1] < money) return false;
        
        balances[account1 - 1] -= money;
        balances[account2 - 1] += money;
        return true;
    }
    
    public boolean deposit(int account, long money) {
        if (!validAccount(account)) return false;
        balances[account - 1] += money;
        return true;
    }
    
    public boolean withdraw(int account, long money) {
        if (!validAccount(account)) return false;
        if (balances[account - 1] < money) return false;
        balances[account - 1] -= money;
        return true;
    }
}
// Time: O(1) for all operations
// Space: O(n)
```

**Extended Version with Transaction History:**

```java
class BankExtended {
    record Transaction(int fromAccount, int toAccount, long amount, int timestamp, String type) {
        // type: "transfer", "deposit", "withdraw"
    }
    
    private final long[] balances;
    private final int n;
    private int timestamp;
    private final List<Transaction> history = new ArrayList<>();
    private final Map<Integer, List<Integer>> accountHistory = new HashMap<>();  // account -> indices into history
    
    private boolean validAccount(int account) {
        return account >= 1 && account <= n;
    }
    
    private void recordTransaction(int from, int to, long amount, String type) {
        int idx = history.size();
        history.add(new Transaction(from, to, amount, timestamp++, type));
        if (from > 0) accountHistory.computeIfAbsent(from, x -> new ArrayList<>()).add(idx);
        if (to > 0 && to != from) accountHistory.computeIfAbsent(to, x -> new ArrayList<>()).add(idx);
    }
    
    public BankExtended(long[] balance) {
        this.balances = balance.clone();
        this.n = balance.length;
        this.timestamp = 0;
    }
    
    public boolean transfer(int account1, int account2, long money) {
        if (!validAccount(account1) || !validAccount(account2)) return false;
        if (balances[account1 - 1] < money) return false;
        
        balances[account1 - 1] -= money;
        balances[account2 - 1] += money;
        recordTransaction(account1, account2, money, "transfer");
        return true;
    }
    
    public boolean deposit(int account, long money) {
        if (!validAccount(account)) return false;
        balances[account - 1] += money;
        recordTransaction(0, account, money, "deposit");
        return true;
    }
    
    public boolean withdraw(int account, long money) {
        if (!validAccount(account)) return false;
        if (balances[account - 1] < money) return false;
        balances[account - 1] -= money;
        recordTransaction(account, 0, money, "withdraw");
        return true;
    }
    
    // Get last K transactions for an account
    public List<Transaction> getRecentTransactions(int account, int k) {
        List<Transaction> result = new ArrayList<>();
        List<Integer> indices = accountHistory.computeIfAbsent(account, x -> new ArrayList<>());
        int start = Math.max(0, indices.size() - k);
        for (int i = indices.size() - 1; i >= start; i--) {
            result.add(history.get(indices.get(i)));
        }
        return result;
    }
    
    public long getBalance(int account) {
        return validAccount(account) ? balances[account - 1] : -1;
    }
}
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

```java
class TextEditor {
    private final StringBuilder left = new StringBuilder();   // text to the left of cursor (end = closest to cursor)
    private final StringBuilder right = new StringBuilder();  // text to the right of cursor (end = closest to cursor)
    
    private String getLeftContext() {
        int len = Math.min(10, left.length());
        return left.substring(left.length() - len);
    }
    
    public TextEditor() {}
    
    public void addText(String text) {
        left.append(text);
    }
    
    public int deleteText(int k) {
        int toDelete = Math.min(k, left.length());
        left.setLength(left.length() - toDelete);
        return toDelete;
    }
    
    public String cursorLeft(int k) {
        int moves = Math.min(k, left.length());
        for (int i = 0; i < moves; i++) {
            right.append(left.charAt(left.length() - 1));
            left.setLength(left.length() - 1);
        }
        return getLeftContext();
    }
    
    public String cursorRight(int k) {
        int moves = Math.min(k, right.length());
        for (int i = 0; i < moves; i++) {
            left.append(right.charAt(right.length() - 1));
            right.setLength(right.length() - 1);
        }
        return getLeftContext();
    }
}
// Time: addText O(|text|), deleteText O(k), cursorLeft O(k), cursorRight O(k)
// Space: O(total text length)
```

**Why two stacks (gap buffer) is optimal here:**
- Cursor operations only move characters between the two stacks
- No shifting of large arrays needed
- addText and deleteText only touch the left stack

**Alternative: Rope or linked list of chunks** (for follow-up about very large documents):

```java
// For large documents, a rope (balanced BST of strings) gives:
// - O(log n) split and concatenate
// - O(log n) insert at any position
// But for this problem, the two-stack approach is simpler and sufficient.
```

**Extended: Supporting Undo/Redo:**

```java
class TextEditorWithUndo {
    private final StringBuilder left = new StringBuilder(), right = new StringBuilder();
    
    static class Command {
        enum Type { ADD, DELETE, MOVE_LEFT, MOVE_RIGHT }
        Type type;
        String text;  // for ADD: text added; for DELETE: text deleted
        int amount;   // for MOVE: how many positions
        Command(Type type, String text, int amount) {
            this.type = type; this.text = text; this.amount = amount;
        }
    }
    
    private final Deque<Command> undoStack = new ArrayDeque<>();
    private final Deque<Command> redoStack = new ArrayDeque<>();
    
    private String getLeftContext() {
        int len = Math.min(10, left.length());
        return left.substring(left.length() - len);
    }
    
    public void addText(String text) {
        left.append(text);
        undoStack.push(new Command(Command.Type.ADD, text, 0));
        redoStack.clear();
    }
    
    public int deleteText(int k) {
        int toDelete = Math.min(k, left.length());
        String deleted = left.substring(left.length() - toDelete);
        left.setLength(left.length() - toDelete);
        undoStack.push(new Command(Command.Type.DELETE, deleted, 0));
        redoStack.clear();
        return toDelete;
    }
    
    public void undo() {
        if (undoStack.isEmpty()) return;
        Command cmd = undoStack.pop();
        
        switch (cmd.type) {
            case ADD:
                left.setLength(left.length() - cmd.text.length());
                break;
            case DELETE:
                left.append(cmd.text);
                break;
            case MOVE_LEFT:
                for (int i = 0; i < cmd.amount; i++) {
                    left.append(right.charAt(right.length() - 1));
                    right.setLength(right.length() - 1);
                }
                break;
            case MOVE_RIGHT:
                for (int i = 0; i < cmd.amount; i++) {
                    right.append(left.charAt(left.length() - 1));
                    left.setLength(left.length() - 1);
                }
                break;
        }
        redoStack.push(cmd);
    }
}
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
