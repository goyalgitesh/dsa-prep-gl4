import java.util.*;

public class Main {
    static int[] buildPrefix(int[] nums) {
        int n = nums.length;
        // Note: the C++ original allocated size n but wrote prefix[i+1] (out of bounds); size must be n + 1.
        int[] prefix = new int[n + 1];
        for (int i = 0; i < nums.length; i++) {
            prefix[i + 1] = prefix[i] + nums[i];
        }

        return prefix;
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(buildPrefix(new int[]{1, 2, 3, 4}))); // [0, 1, 3, 6, 10]
    }
}
