export const DIFFICULTIES = [
	{ value: "1", name: "Easy", text: "text-green-500" },
	{ value: "2", name: "Medium", text: "text-yellow-500" },
	{ value: "3", name: "Hard", text: "text-red-500" },
];

export const DIFFICULTY_COLORS = Object.fromEntries(
	DIFFICULTIES.map(({ name, text }) => [name, text])
);
