export const LANGUAGES = [
	{ value: "cpp", label: "C++" },
	{ value: "java", label: "Java" },
	{ value: "python", label: "Python" },
	{ value: "javascript", label: "JavaScript" },
	{ value: "typescript", label: "TypeScript" },
	{ value: "csharp", label: "C#" },
	{ value: "go", label: "Go" },
	{ value: "ruby", label: "Ruby" },
	{ value: "php", label: "PHP" },
	{ value: "swift", label: "Swift" },
	{ value: "kotlin", label: "Kotlin" },
	{ value: "rust", label: "Rust" },
];

export const LANGUAGE_NAMES = Object.fromEntries(
	LANGUAGES.map(({ value, label }) => [value, label])
);
