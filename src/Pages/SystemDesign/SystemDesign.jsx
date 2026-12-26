import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import chapters from "virtual:system-design-chapters";
import { ChapterStatus } from "./components/ChapterStatus";
import { SearchBar } from "./components/SearchBar";
import { loadTopics, searchChapters } from "./searchChapters";
import { useProgress } from "./useProgress";

export default function SystemDesign() {
	const { progress, lastRead } = useProgress();
	const [query, setQuery] = useState("");
	const [topics, setTopics] = useState(null);
	const results = searchChapters(query, topics || []);
	const lastChapter = chapters.find(
		({ slug }) => slug === lastRead?.chapterSlug
	);
	const finished = chapters.filter(
		({ slug }) => progress[slug]?.completed
	).length;

	useEffect(() => {
		window.scrollTo(0, 0);
		document.title = "System Design Notes | NextLeet";
	}, []);

	useEffect(() => {
		if (query && !topics) loadTopics().then(setTopics);
	}, [query, topics]);

	return (
		<div className="min-h-svh max-w-6xl mx-auto px-5 pt-28 md:pt-36 pb-20 text-neutral-300">
			<header className="mb-8 md:w-fit">
				<h1 className="text-3xl font-bold text-neutral-100 md:text-5xl">
					System Design Notes
				</h1>
				<p className="mt-3 text-neutral-400">
					{finished} of {chapters.length} chapters finished
				</p>
				<div className="mt-3 h-1 rounded-full bg-neutral-800">
					<div
						className="h-full rounded-full bg-green-500 transition-all duration-500"
						style={{ width: `${(finished / chapters.length) * 100}%` }}
					/>
				</div>
			</header>

			<div className="mb-8 flex flex-col gap-3 md:flex-row">
				<SearchBar value={query} onChange={setQuery} />
				{lastChapter && (
					<Link
						to={`/system-design/${lastChapter.slug}#${
							lastRead.currentSectionSlug || ""
						}`}
						className="group flex h-12 shrink-0 items-center justify-center gap-2 rounded-full border border-neutral-800 bg-neutral-900 px-6 text-sm font-medium text-neutral-100 transition-colors hover:border-neutral-600"
					>
						Continue reading
						<ArrowRight className="size-4 text-neutral-400 transition-transform group-hover:translate-x-0.5" />
					</Link>
				)}
			</div>

			{topics && results.length === 0 && (
				<p className="py-16 text-center text-neutral-500">
					No chapters match "{query.trim()}"
				</p>
			)}
			<div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
				{results.map(({ chapter, topic, excerpt }) => (
					<ChapterCard
						key={chapter.slug}
						chapter={chapter}
						topic={topic}
						excerpt={excerpt}
						progress={progress[chapter.slug]}
					/>
				))}
			</div>
		</div>
	);
}

function ChapterCard({ chapter, topic, excerpt, progress }) {
	return (
		<Link
			to={`/system-design/${chapter.slug}${topic?.slug ? `#${topic.slug}` : ""}`}
			className="flex flex-col rounded-lg border border-neutral-800 bg-neutral-950 p-5 hover:border-neutral-600 transition-colors"
		>
			<div className="flex justify-between text-sm text-neutral-500">
				<span>
					Chapter {chapter.number} · {chapter.minutes} min
				</span>
				<ChapterStatus progress={progress} />
			</div>
			<h2 className="mt-2 text-lg font-semibold text-neutral-100">
				{chapter.title}
			</h2>
			{topic?.title && (
				<p className="mt-1 text-sm text-neutral-200">In “{topic.title}”</p>
			)}
			{(!topic || excerpt) && (
				<p className="mt-1 text-sm text-neutral-400">
					{excerpt || chapter.description}
				</p>
			)}
		</Link>
	);
}
