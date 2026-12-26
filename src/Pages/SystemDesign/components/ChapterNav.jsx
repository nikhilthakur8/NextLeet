import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import chapters from "virtual:system-design-chapters";
import { ChapterStatus } from "./ChapterStatus";

export function ChapterNav({ activeSlug, progress }) {
	const activeRef = useRef(null);

	useEffect(() => {
		activeRef.current?.scrollIntoView({ block: "nearest" });
	}, [activeSlug]);

	return (
		<nav aria-label="Chapters" className="flex flex-col gap-0.5 pr-2 text-sm">
			{chapters.map((chapter) => {
				const active = chapter.slug === activeSlug;
				return (
					<Link
						key={chapter.slug}
						ref={active ? activeRef : null}
						to={`/system-design/${chapter.slug}`}
						aria-current={active ? "page" : undefined}
						className={`flex scroll-mt-12 items-start gap-2.5 rounded-md px-2.5 py-1.5 transition-colors ${
							active
								? "bg-[#1f1f1f] text-white"
								: "text-neutral-400 hover:bg-neutral-900 hover:text-neutral-200"
						}`}
					>
						<span className="w-5 shrink-0 text-neutral-500 tabular-nums">
							{chapter.number}
						</span>
						<span className="flex-1">{chapter.title}</span>
						<span className="mt-0.5 size-4 shrink-0">
							<ChapterStatus progress={progress[chapter.slug]} />
						</span>
					</Link>
				);
			})}
		</nav>
	);
}
