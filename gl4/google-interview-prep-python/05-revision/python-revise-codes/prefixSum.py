def build_prefix(nums: list[int]) -> list[int]:
    n = len(nums)
    # Note: the C++ original allocated size n but wrote prefix[i+1] (out of bounds); size must be n + 1.
    prefix = [0] * (n + 1)
    for i in range(len(nums)):
        prefix[i + 1] = prefix[i] + nums[i]

    return prefix


def main() -> None:
    print(build_prefix([1, 2, 3, 4]))  # [0, 1, 3, 6, 10]


if __name__ == "__main__":
    main()
