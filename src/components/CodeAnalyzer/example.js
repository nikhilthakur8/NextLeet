export const EXAMPLE_CODE = `def two_sum(nums, target):
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            if nums[i] + nums[j] == target:
                return [i, j]
    return []
`;

export const EXAMPLE_RESULT = {
	timeComplexity: "O(n²)",
	timeComplexityType: "quadratic",
	timeExplanation:
		"For every number, the inner loop goes through all the numbers after it.",
	spaceComplexity: "O(1)",
	spaceComplexityType: "constant",
	spaceExplanation: "Only a few variables are used, whatever the input size.",
	slowestLine: 4,
	canBeFaster: true,
	tip: "Store the numbers you have seen in a hash map to get O(n).",
};
