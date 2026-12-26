import chapters from "virtual:system-design-chapters";

const SNIPPET_LENGTH = 110;

// The full text of the notes is large, so load it only when someone searches.
export const loadTopics = () =>
	import("virtual:system-design-topics").then((module) => module.default);

function snippet(text, word) {
	const start = Math.max(0, text.toLowerCase().indexOf(word) - 30);
	const from = start && text.indexOf(" ", start) + 1;
	const end = from + SNIPPET_LENGTH;
	return `${from ? "…" : ""}${text.slice(from, end)}${end < text.length ? "…" : ""}`;
}

const countMentions = ({ text }, words) =>
	words.reduce((sum, word) => sum + text.toLowerCase().split(word).length - 1, 0);

// Best matches first: chapter title or description, then a heading, then the text.
// Every word of the query has to match.
export function searchChapters(query, topics) {
	const words = query.toLowerCase().split(/\s+/).filter(Boolean);
	const matches = (value) =>
		words.every((word) => value.toLowerCase().includes(word));

	return chapters
		.flatMap((chapter) => {
			if (matches(`${chapter.title} ${chapter.description}`))
				return { rank: 0, chapter };

			const own = topics.filter((topic) => topic.chapter === chapter.slug);
			const heading = own.find(({ title }) => matches(title));
			if (heading) return { rank: 1, chapter, topic: heading };

			// the topic that mentions the words most is the one that explains them
			const [topic] = own
				.filter(({ title, text }) => matches(`${title} ${text}`))
				.sort((a, b) => countMentions(b, words) - countMentions(a, words));
			if (!topic) return [];
			const word = words.find((w) => topic.text.toLowerCase().includes(w));
			return { rank: 2, chapter, topic, excerpt: snippet(topic.text, word) };
		})
		.sort((a, b) => a.rank - b.rank);
}
