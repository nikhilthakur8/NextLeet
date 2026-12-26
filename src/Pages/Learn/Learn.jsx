import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import chaptersBySubject from "virtual:chapters";
import { SUBJECTS } from "../../content/subjects";
import { GlowingEffect } from "../../components/ui/glowing-effect";
import { SubjectCover } from "./components/SubjectCover";
import { useProgress } from "./useProgress";

export default function Learn() {
	const { progress } = useProgress();

	useEffect(() => {
		window.scrollTo(0, 0);
		document.title = "Learn | NextLeet";
	}, []);

	return (
		<div className="mx-auto min-h-svh max-w-6xl px-5 pt-28 pb-20 text-neutral-300 md:pt-36">
			<header className="mb-10">
				<h1 className="text-3xl font-bold text-neutral-100 md:text-5xl">
					Learn
				</h1>
				<p className="mt-3 text-neutral-400 md:text-lg">
					CS concepts for interviews, in short chapters.
				</p>
			</header>
			<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
				{SUBJECTS.map((subject) => (
					<SubjectCard key={subject.slug} subject={subject} progress={progress} />
				))}
			</div>
		</div>
	);
}

function SubjectCard({ subject, progress }) {
	const chapters = chaptersBySubject[subject.slug];
	const unfinished = chapters.filter(({ slug }) => !progress[slug]?.completed);
	const finished = chapters.length - unfinished.length;
	const [next] = unfinished;
	const url = `/learn/${subject.slug}`;

	return (
		<article className="relative flex flex-col rounded-xl border border-neutral-800 bg-neutral-950">
			<GlowingEffect />
			<SubjectCover slug={subject.slug} />
			<div className="flex flex-1 flex-col p-5">
				<h2 className="text-lg font-semibold text-neutral-100">
					{/* the link covers the whole card */}
					<Link to={url} className="after:absolute after:inset-0">
						{subject.title}
					</Link>
				</h2>
				<p className="mt-1 text-sm text-neutral-400">{subject.description}</p>

				<div className="mt-auto pt-5">
					<div className="flex justify-between text-sm text-neutral-400">
						<span>{chapters.length} chapters</span>
						<span>{finished} finished</span>
					</div>
					<div className="mt-2 h-1 rounded-full bg-neutral-800">
						<div
							className="h-full rounded-full bg-green-500 transition-all duration-500"
							style={{ width: `${(finished / chapters.length) * 100}%` }}
						/>
					</div>
				</div>
			</div>

			{next && (
				<Link
					to={`${url}/${next.slug}`}
					className="group relative flex items-center gap-3 border-t border-neutral-800 px-5 py-3.5 text-sm"
				>
					<span className="shrink-0 text-neutral-500">Up next</span>
					<span className="flex-1 truncate text-neutral-200 group-hover:text-white">
						{next.title}
					</span>
					<ArrowRight className="size-4 shrink-0 text-neutral-500 transition-transform group-hover:translate-x-0.5" />
				</Link>
			)}
		</article>
	);
}
