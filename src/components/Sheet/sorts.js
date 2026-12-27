export const SORTS = [
	{ value: "frequency-desc", label: "Most asked" },
	{ value: "frequency-asc", label: "Least asked" },
	{ value: "lastAsked-desc", label: "Asked recently" },
	{ value: "lastAsked-asc", label: "Asked long ago" },
	{ value: "difficulty-asc", label: "Easiest first" },
	{ value: "difficulty-desc", label: "Hardest first" },
	{ value: "acceptance-desc", label: "Highest acceptance" },
	{ value: "acceptance-asc", label: "Lowest acceptance" },
	{ value: "questionId-asc", label: "Number: low to high" },
	{ value: "questionId-desc", label: "Number: high to low" },
];

export const toSortParams = (sort) => {
	const [sortBy, order] = sort.split("-");
	return { sortBy, order };
};
