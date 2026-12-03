# Two Pointers - Basic Problems

## Problem 1: Two Sum II - Input Array Is Sorted (LC 167)

**Problem**: Find two numbers in sorted array that sum to target.

**Pattern**: Opposite direction

```java
class Solution {
    public int[] twoSum(int[] numbers, int target) {
        int left = 0, right = numbers.length - 1;
        while (left < right) {
            int sum = numbers[left] + numbers[right];
            if (sum == target) return new int[]{left + 1, right + 1};
            else if (sum < target) left++;
            else right--;
        }
        return new int[]{};
    }
}
```

---

## Problem 2: Remove Duplicates from Sorted Array (LC 26)

**Problem**: Remove duplicates in-place from sorted array, return new length.

**Pattern**: Same direction (read-write)

```java
class Solution {
    public int removeDuplicates(int[] nums) {
        if (nums.length == 0) return 0;
        int write = 1;
        for (int read = 1; read < nums.length; read++) {
            if (nums[read] != nums[write - 1]) {
                nums[write++] = nums[read];
            }
        }
        return write;
    }
}
```

---

## Problem 3: Move Zeroes (LC 283)

**Problem**: Move all zeros to end while maintaining relative order of non-zeros.

**Pattern**: Same direction (read-write) — write pointer tracks next non-zero position

```java
class Solution {
    public void moveZeroes(int[] nums) {
        int write = 0;
        for (int read = 0; read < nums.length; read++) {
            if (nums[read] != 0) {
                int tmp = nums[write];
                nums[write++] = nums[read];
                nums[read] = tmp;
            }
        }
    }
}
```

---

## Problem 4: Valid Palindrome (LC 125)

**Problem**: Check if string is palindrome considering only alphanumeric characters.

**Pattern**: Opposite direction

```java
class Solution {
    public boolean isPalindrome(String s) {
        int left = 0, right = s.length() - 1;
        while (left < right) {
            while (left < right && !Character.isLetterOrDigit(s.charAt(left))) left++;
            while (left < right && !Character.isLetterOrDigit(s.charAt(right))) right--;
            if (Character.toLowerCase(s.charAt(left)) != Character.toLowerCase(s.charAt(right))) return false;
            left++;
            right--;
        }
        return true;
    }
}
```

---

## Problem 5: Merge Sorted Array (LC 88)

**Problem**: Merge nums2 into nums1 (both sorted). nums1 has extra space.

**Pattern**: Merge-style from the end (avoids overwriting)

```java
class Solution {
    public void merge(int[] nums1, int m, int[] nums2, int n) {
        int i = m - 1, j = n - 1, k = m + n - 1;
        while (i >= 0 && j >= 0) {
            if (nums1[i] > nums2[j]) nums1[k--] = nums1[i--];
            else nums1[k--] = nums2[j--];
        }
        while (j >= 0) nums1[k--] = nums2[j--];
    }
}
```

**Key Insight**: Merge from the end to avoid overwriting unprocessed elements.

---

## Problem 6: Squares of a Sorted Array (LC 977)

**Problem**: Return squares of sorted array in sorted order.

**Pattern**: Opposite direction — largest squares come from the ends

```java
class Solution {
    public int[] sortedSquares(int[] nums) {
        int n = nums.length;
        int[] result = new int[n];
        int left = 0, right = n - 1, pos = n - 1;
        while (left <= right) {
            int lsq = nums[left] * nums[left];
            int rsq = nums[right] * nums[right];
            if (lsq > rsq) {
                result[pos--] = lsq;
                left++;
            } else {
                result[pos--] = rsq;
                right--;
            }
        }
        return result;
    }
}
```

---

## Problem 7: Is Subsequence (LC 392)

**Problem**: Check if s is a subsequence of t.

**Pattern**: Same direction — one pointer per string

```java
class Solution {
    public boolean isSubsequence(String s, String t) {
        int i = 0, j = 0;
        while (i < s.length() && j < t.length()) {
            if (s.charAt(i) == t.charAt(j)) i++;
            j++;
        }
        return i == s.length();
    }
}
```

---

## Problem 8: Reverse String (LC 344)

**Problem**: Reverse a string in-place.

**Pattern**: Opposite direction — swap from both ends

```java
class Solution {
    public void reverseString(char[] s) {
        int left = 0, right = s.length - 1;
        while (left < right) {
            char tmp = s[left];
            s[left++] = s[right];
            s[right--] = tmp;
        }
    }
}
```
