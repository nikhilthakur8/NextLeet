// Each subject's chapters live in src/content/<slug>/*.md, or in
// src/content/<slug>/<language>/*.md when they are written per language.
// Every language must have the same chapters; the first one is the default.
export const SUBJECTS = [
	{
		slug: "system-design",
		title: "System Design",
		description:
			"Design real systems, from a rate limiter to a stock exchange.",
		searchExamples: [
			"rate limiter",
			"consistent hashing",
			"database replication",
			"geohash",
		],
	},
	{
		slug: "oop",
		title: "Object-Oriented Programming",
		description:
			"The four pillars and more, in C++, Java, Python, C#, Go and Rust.",
		// these have to find something in every language
		searchExamples: [
			"overriding",
			"getters and setters",
			"multiple inheritance",
			"data hiding",
			"loose coupling",
		],
		languages: [
			{ slug: "cpp", name: "C++" },
			{ slug: "java", name: "Java" },
			{ slug: "python", name: "Python" },
			{ slug: "csharp", name: "C#" },
			{ slug: "go", name: "Go" },
			{ slug: "rust", name: "Rust" },
		],
	},
	{
		slug: "dbms",
		title: "DBMS",
		description:
			"Keys, normalization, transactions, indexing and scaling, with interview questions.",
		searchExamples: [
			"candidate key",
			"BCNF",
			"phantom read",
			"deadlock",
			"composite index",
		],
	},
	{
		slug: "sql",
		title: "SQL",
		description:
			"Joins, subqueries, window functions and the classic interview queries, with real results.",
		searchExamples: [
			"left join",
			"second highest",
			"running total",
			"NOT IN",
			"upsert",
		],
	},
	{
		slug: "operating-systems",
		title: "Operating Systems",
		description:
			"Processes, scheduling, deadlocks, memory and files, with every answer worked out.",
		searchExamples: [
			"round robin",
			"race condition",
			"page fault",
			"Banker's algorithm",
			"zombie",
		],
	},
];

export const getFolder = (subject, language) =>
	language ? `${subject.slug}/${language}` : subject.slug;
