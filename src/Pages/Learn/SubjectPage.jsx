import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import chaptersBySubject from "virtual:chapters";
import { PageBreadcrumb } from "../../components/PageBreadcrumb";
import { SearchBar } from "../../components/SearchBar";
import { HoverEffect } from "../../components/ui/card-hover-effect";
import { SUBJECTS, getFolder } from "../../content/subjects";
import { NotFound } from "../NotFound";
import { ChapterCover } from "./components/ChapterCover";
import { ChapterStatus } from "./components/ChapterStatus";
import { LanguageSelect } from "./components/LanguageSelect";
import { loadTopics, searchChapters } from "./searchChapters";
import { useLanguage } from "./useLanguage";
import { useProgress } from "./useProgress";

const BREADCRUMB_LINKS = [{ label: "Learn", to: "/learn" }];

export default function SubjectPage() {
	const { subjectSlug } = useParams();
	const subject = SUBJECTS.find(({ slug }) => slug === subjectSlug);
	if (!subject) return <NotFound />;
	return <Subject key={subject.slug} subject={subject} />;
}

function Subject({ subject }) {
	const chapters = chaptersBySubject[subject.slug];
	const { progress } = useProgress();
	const [language, setLanguage] = useLanguage(subject);
	const [query, setQuery] = useState("");
	const searching = query !== "";
	const [topics, setTopics] = useState(null);
	const results = searchChapters(chapters, query, topics || []);
	const [lastChapter] = chapters
		.filter(({ slug }) => progress[slug])
		.sort(
			(a, b) =>
				new Date(progress[b.slug].updatedAt) -
				new Date(progress[a.slug].updatedAt)
		);
	const finished = chapters.filter(
		({ slug }) => progress[slug]?.completed
	).length;

	useEffect(() => {
		window.scrollTo(0, 0);
		document.title = `${subject.title} Notes | NextLeet`;
	}, [subject]);

	useEffect(() => {
		if (searching) loadTopics(getFolder(subject, language)).then(setTopics);
	}, [subject, language, searching]);

	return (
		<div className="min-h-svh max-w-6xl mx-auto px-5 pt-28 md:pt-36 pb-20 text-neutral-300">
			<header className="mb-8 md:w-fit">
				<PageBreadcrumb
					links={BREADCRUMB_LINKS}
					page={subject.title}
					className="mb-4"
				/>
				<h1 className="text-3xl font-bold text-neutral-100 md:text-5xl">
					{subject.title} Notes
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
				<SearchBar
					value={query}
					onChange={setQuery}
					label="Search chapters and topics"
					examples={subject.searchExamples}
				/>
				<LanguageSelect
					languages={subject.languages}
					value={language}
					onChange={setLanguage}
					className="px-4 text-sm max-md:w-full data-[size=sm]:h-10"
				/>
				{lastChapter && (
					<Link
						to={`/learn/${subject.slug}/${lastChapter.slug}#${
							progress[lastChapter.slug].currentSectionSlug || ""
						}`}
						className="group flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-neutral-800 bg-neutral-900 px-5 text-sm font-medium text-neutral-100 transition-colors hover:border-neutral-600"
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
			<HoverEffect
				className="sm:grid-cols-2 lg:grid-cols-3"
				items={results.map((result) => ({ ...result, key: result.chapter.slug }))}
				renderItem={({ chapter, topic, excerpt }) => (
					<ChapterCard
						subject={subject}
						chapter={chapter}
						topic={topic}
						excerpt={excerpt}
						progress={progress[chapter.slug]}
					/>
				)}
			/>
		</div>
	);
}

function ChapterCard({ subject, chapter, topic, excerpt, progress }) {
	return (
		<Link
			to={`/learn/${subject.slug}/${chapter.slug}${topic?.slug ? `#${topic.slug}` : ""}`}
			className="relative z-10 flex h-full flex-col rounded-xl border border-neutral-800 bg-neutral-950 p-4 after:absolute after:-inset-2"
		>
			<ChapterCover subject={subject} chapter={chapter} />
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
