import java.util.*;

public class Main {
    public static void main(String[] args) {
        LRU lru = new LRU(2);
        lru.put(1, 1);
        lru.put(2, 2);
        System.out.println(lru.get(1)); // 1
        lru.put(3, 3);                  // evicts key 2
        System.out.println(lru.get(2)); // -1
        lru.put(4, 4);                  // evicts key 1
        System.out.println(lru.get(1)); // -1
        System.out.println(lru.get(3)); // 3
        System.out.println(lru.get(4)); // 4
    }
}

class LRU {
    private int cap;
    // dll holds {key, value} entries, front = most recently used.
    // A LinkedHashMap in access order gives the same O(1) "splice to front" behaviour
    // without a hand-rolled list: get/put move the entry to the end (most recent).
    private final LinkedHashMap<Integer, Integer> cache = new LinkedHashMap<>(16, 0.75f, true);

    LRU(int capacity) {
        cap = capacity;
    }

    int get(int key) {
        if (!cache.containsKey(key)) return -1;

        int value = cache.get(key); // access moves it to most-recent ("splice to front")
        return value;
    }

    void put(int key, int value) {
        if (cache.containsKey(key)) {
            cache.put(key, value); // update + move to most-recent
            return;
        }

        if (cap == cache.size()) {
            int oldest = cache.keySet().iterator().next(); // least recently used ("dll.back()")
            cache.remove(oldest);
        }

        cache.put(key, value);
    }
}
