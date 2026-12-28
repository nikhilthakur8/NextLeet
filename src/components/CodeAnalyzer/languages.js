import { cpp } from "@codemirror/lang-cpp";
import { java } from "@codemirror/lang-java";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";

const OTHER = { name: "Other", extension: cpp() };

export const LANGUAGES = [
	{
		name: "Python",
		pattern: /^\s*(def \w+\s*\(|class \w+.*:\s*$|from \w+ import |elif |for .+ in .+:\s*$)/m,
		extension: python(),
	},
	{
		name: "C++",
		pattern: /#include|std::|\bvector<|\bcout\b/,
		extension: cpp(),
	},
	{
		name: "Java",
		pattern: /\bpublic (static|class|int|boolean|void|List)|System\.out/,
		extension: java(),
	},
	{
		name: "JavaScript",
		pattern: /\b(function|const|let|var)\b|=>/,
		extension: javascript({ typescript: true }),
	},
	OTHER,
];

export const detectLanguage = (code) =>
	(LANGUAGES.find(({ pattern }) => pattern?.test(code)) || OTHER).name;

export const getExtension = (name) =>
	LANGUAGES.find((language) => language.name === name).extension;
