class Node:
    def __init__(self, key: int = 0, value: int = 0):
        self.key = key
        self.value = value
        self.prev = None
        self.next = None


class LRU:
    def __init__(self, capacity: int):
        self.cap = capacity
        # dll: doubly linked list, front (head.next) = most recently used, back (tail.prev) = least
        self.head = Node()
        self.tail = Node()
        self.head.next = self.tail
        self.tail.prev = self.head
        self.cache: dict[int, Node] = {}

    def _unlink(self, node: Node) -> None:
        node.prev.next = node.next
        node.next.prev = node.prev

    def _push_front(self, node: Node) -> None:
        node.next = self.head.next
        node.prev = self.head
        self.head.next.prev = node
        self.head.next = node

    def get(self, key: int) -> int:
        if key not in self.cache:
            return -1

        node = self.cache[key]
        value = node.value
        self._unlink(node)      # "splice" to front: O(1) in-place move
        self._push_front(node)
        return value

    def put(self, key: int, value: int) -> None:
        if key in self.cache:
            node = self.cache[key]
            node.value = value
            self._unlink(node)
            self._push_front(node)
            return

        if self.cap == len(self.cache):
            last = self.tail.prev  # dll.back()
            del self.cache[last.key]
            self._unlink(last)     # dll.pop_back()

        node = Node(key, value)    # dll.push_front({key, value})
        self._push_front(node)
        self.cache[key] = node


def main() -> None:
    lru = LRU(2)
    lru.put(1, 1)
    lru.put(2, 2)
    print(lru.get(1))  # 1
    lru.put(3, 3)      # evicts key 2
    print(lru.get(2))  # -1
    lru.put(4, 4)      # evicts key 1
    print(lru.get(1))  # -1
    print(lru.get(3))  # 3
    print(lru.get(4))  # 4


if __name__ == "__main__":
    main()
