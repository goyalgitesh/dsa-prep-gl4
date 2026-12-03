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

```python
from collections import defaultdict
from dataclasses import dataclass, field

@dataclass
class Bid:
    userId: int
    amount: float
    timestamp: int

@dataclass
class Auction:
    auctionId: int
    startPrice: float
    endTime: int
    active: bool
    bids: list[Bid] = field(default_factory=list)  # sorted by time
    highestBid: float = 0.0
    highestBidder: int = -1

class AuctionSystem:
    def __init__(self):
        self.auctions: dict[int, Auction] = {}
        self.userAuctions = defaultdict(set)  # userId -> set of auctionIds
        self.currentTime = 0

    def createAuction(self, auctionId: int, startPrice: float, endTime: int) -> bool:
        if auctionId in self.auctions:
            return False

        self.auctions[auctionId] = Auction(auctionId, startPrice, endTime, True, [], startPrice, -1)
        return True

    def placeBid(self, auctionId: int, userId: int, amount: float) -> bool:
        if auctionId not in self.auctions:
            return False

        auction = self.auctions[auctionId]
        if not auction.active:
            return False
        if amount <= auction.highestBid:
            return False

        auction.bids.append(Bid(userId, amount, self.currentTime))
        self.currentTime += 1
        auction.highestBid = amount
        auction.highestBidder = userId

        self.userAuctions[userId].add(auctionId)
        return True

    def getHighestBid(self, auctionId: int) -> tuple[float, int]:
        if auctionId not in self.auctions:
            return (-1, -1)
        a = self.auctions[auctionId]
        return (a.highestBid, a.highestBidder)

    def getAuctionsByUser(self, userId: int) -> list[int]:
        if userId not in self.userAuctions:
            return []
        return list(self.userAuctions[userId])

    def closeAuction(self, auctionId: int) -> int:
        if auctionId not in self.auctions:
            return -1
        auction = self.auctions[auctionId]
        auction.active = False
        return auction.highestBidder  # -1 if no bids

    # Extension: get top K bidders for an auction
    def getTopBidders(self, auctionId: int, k: int) -> list[tuple[int, float]]:
        if auctionId not in self.auctions:
            return []

        # Track highest bid per user
        userMaxBid = {}
        for bid in self.auctions[auctionId].bids:
            userMaxBid[bid.userId] = max(userMaxBid.get(bid.userId, 0), bid.amount)

        # Get top K
        top = sorted(((amt, uid) for uid, amt in userMaxBid.items()), reverse=True)[:k]
        return [(uid, amt) for amt, uid in top]
# Time: createAuction O(1), placeBid O(1), getHighestBid O(1),
#       getAuctionsByUser O(k), closeAuction O(1)
# Space: O(auctions + total bids + user-auction relationships)
```

**Interview Discussion Points:**
- Concurrency: mutex per auction, or lock-free compare-and-swap for bid updates
- Scaling: shard by auctionId, use event sourcing for bid history
- Extension: reserve price, auto-close at endTime (timer/scheduler)

---

## Problem 2: Simple Bank System

**Problem:** Design a bank system supporting:
- `Bank(balance: list[int])` - initialize with n accounts (1-indexed)
- `transfer(account1, account2, money)` - transfer money between accounts
- `deposit(account, money)` - deposit money
- `withdraw(account, money)` - withdraw money (fail if insufficient)

```python
class Bank:
    def __init__(self, balance: list[int]):
        self.balances = list(balance)  # Python ints are arbitrary precision (no long long needed)
        self.n = len(balance)

    def _validAccount(self, account: int) -> bool:
        return 1 <= account <= self.n

    def transfer(self, account1: int, account2: int, money: int) -> bool:
        if not self._validAccount(account1) or not self._validAccount(account2):
            return False
        if self.balances[account1 - 1] < money:
            return False

        self.balances[account1 - 1] -= money
        self.balances[account2 - 1] += money
        return True

    def deposit(self, account: int, money: int) -> bool:
        if not self._validAccount(account):
            return False
        self.balances[account - 1] += money
        return True

    def withdraw(self, account: int, money: int) -> bool:
        if not self._validAccount(account):
            return False
        if self.balances[account - 1] < money:
            return False
        self.balances[account - 1] -= money
        return True
# Time: O(1) for all operations
# Space: O(n)
```

**Extended Version with Transaction History:**

```python
from collections import defaultdict
from dataclasses import dataclass

@dataclass
class Transaction:
    fromAccount: int
    toAccount: int
    amount: int
    timestamp: int
    type: str  # "transfer", "deposit", "withdraw"

class BankExtended:
    def __init__(self, balance: list[int]):
        self.balances = list(balance)
        self.n = len(balance)
        self.timestamp = 0
        self.history: list[Transaction] = []
        self.accountHistory = defaultdict(list)  # account -> indices into history

    def _validAccount(self, account: int) -> bool:
        return 1 <= account <= self.n

    def _recordTransaction(self, frm: int, to: int, amount: int, type_: str) -> None:
        idx = len(self.history)
        self.history.append(Transaction(frm, to, amount, self.timestamp, type_))
        self.timestamp += 1
        if frm > 0:
            self.accountHistory[frm].append(idx)
        if to > 0 and to != frm:
            self.accountHistory[to].append(idx)

    def transfer(self, account1: int, account2: int, money: int) -> bool:
        if not self._validAccount(account1) or not self._validAccount(account2):
            return False
        if self.balances[account1 - 1] < money:
            return False

        self.balances[account1 - 1] -= money
        self.balances[account2 - 1] += money
        self._recordTransaction(account1, account2, money, "transfer")
        return True

    def deposit(self, account: int, money: int) -> bool:
        if not self._validAccount(account):
            return False
        self.balances[account - 1] += money
        self._recordTransaction(0, account, money, "deposit")
        return True

    def withdraw(self, account: int, money: int) -> bool:
        if not self._validAccount(account):
            return False
        if self.balances[account - 1] < money:
            return False
        self.balances[account - 1] -= money
        self._recordTransaction(account, 0, money, "withdraw")
        return True

    # Get last K transactions for an account
    def getRecentTransactions(self, account: int, k: int) -> list[Transaction]:
        result = []
        indices = self.accountHistory[account]
        start = max(0, len(indices) - k)
        for i in range(len(indices) - 1, start - 1, -1):
            result.append(self.history[indices[i]])
        return result

    def getBalance(self, account: int) -> int:
        return self.balances[account - 1] if self._validAccount(account) else -1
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

```python
class TextEditor:
    def __init__(self):
        self.left = []   # chars to the left of cursor (end = closest to cursor); list of chars since str is immutable
        self.right = []  # chars to the right of cursor (end = closest to cursor)

    def _getLeftContext(self) -> str:
        length = min(10, len(self.left))
        return "".join(self.left[len(self.left) - length:])

    def addText(self, text: str) -> None:
        self.left.extend(text)

    def deleteText(self, k: int) -> int:
        toDelete = min(k, len(self.left))
        del self.left[len(self.left) - toDelete:]
        return toDelete

    def cursorLeft(self, k: int) -> str:
        moves = min(k, len(self.left))
        for _ in range(moves):
            self.right.append(self.left.pop())
        return self._getLeftContext()

    def cursorRight(self, k: int) -> str:
        moves = min(k, len(self.right))
        for _ in range(moves):
            self.left.append(self.right.pop())
        return self._getLeftContext()
# Time: addText O(|text|), deleteText O(k), cursorLeft O(k), cursorRight O(k)
# Space: O(total text length)
```

**Why two stacks (gap buffer) is optimal here:**
- Cursor operations only move characters between the two stacks
- No shifting of large arrays needed
- addText and deleteText only touch the left stack

**Alternative: Rope or linked list of chunks** (for follow-up about very large documents):

```python
# For large documents, a rope (balanced BST of strings) gives:
# - O(log n) split and concatenate
# - O(log n) insert at any position
# But for this problem, the two-stack approach is simpler and sufficient.
```

**Extended: Supporting Undo/Redo:**

```python
from dataclasses import dataclass
from enum import Enum

class CmdType(Enum):
    ADD = 0
    DELETE = 1
    MOVE_LEFT = 2
    MOVE_RIGHT = 3

@dataclass
class Command:
    type: CmdType
    text: str = ""   # for ADD: text added; for DELETE: text deleted
    amount: int = 0  # for MOVE: how many positions

class TextEditorWithUndo:
    def __init__(self):
        self.left = []
        self.right = []
        self.undoStack: list[Command] = []
        self.redoStack: list[Command] = []

    def _getLeftContext(self) -> str:
        length = min(10, len(self.left))
        return "".join(self.left[len(self.left) - length:])

    def addText(self, text: str) -> None:
        self.left.extend(text)
        self.undoStack.append(Command(CmdType.ADD, text, 0))
        self.redoStack.clear()

    def deleteText(self, k: int) -> int:
        toDelete = min(k, len(self.left))
        deleted = "".join(self.left[len(self.left) - toDelete:])
        del self.left[len(self.left) - toDelete:]
        self.undoStack.append(Command(CmdType.DELETE, deleted, 0))
        self.redoStack.clear()
        return toDelete

    def undo(self) -> None:
        if not self.undoStack:
            return
        cmd = self.undoStack.pop()

        if cmd.type == CmdType.ADD:
            del self.left[len(self.left) - len(cmd.text):]
        elif cmd.type == CmdType.DELETE:
            self.left.extend(cmd.text)
        elif cmd.type == CmdType.MOVE_LEFT:
            for _ in range(cmd.amount):
                self.left.append(self.right.pop())
        elif cmd.type == CmdType.MOVE_RIGHT:
            for _ in range(cmd.amount):
                self.right.append(self.left.pop())
        self.redoStack.append(cmd)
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
