import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
	ArrowLeft,
	ArrowRight,
	List,
	PanelLeftClose,
	PanelLeftOpen,
	TableOfContents,
} from "lucide-react";
import chaptersBySubject from "virtual:chapters";
import { SUBJECTS, getFolder } from "../../content/subjects";
import { Loading } from "../../components/Loading";
import { PageBreadcrumb } from "../../components/PageBreadcrumb";
import { NotFound } from "../NotFound";
import {
	Sheet,
	SheetContent,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/sheet";
import { Article } from "./components/Article";
import { AskAi } from "./components/AskAi";
import { ChapterNav } from "./components/ChapterNav";
import { CompleteButton } from "./components/CompleteButton";
import { LanguageSelect } from "./components/LanguageSelect";
import { OnThisPage } from "./components/OnThisPage";
import { ScrollArea } from "./components/ScrollArea";
import { Video } from "./components/Video";
import { useActiveHeading } from "./useActiveHeading";
import { useLanguage } from "./useLanguage";
import { useProgress } from "./useProgress";
import "./Learn.css";

const loaders = import.meta.glob("/src/content/**/*.md", {
	import: "default",
});
const SIDEBAR_KEY = "systemDesignSidebar";
const SAVE_DELAY = 1500; // ms on a section before it is saved as the reading position

const NO_SECTIONS = [];

export default function ChapterPage() {
	const { subjectSlug, slug } = useParams();
	const subject = SUBJECTS.find((item) => item.slug === subjectSlug);
	const chapters = chaptersBySubject[subjectSlug];
	const chapter = chapters?.find((item) => item.slug === slug);
	const { progress, updateChapter } = useProgress();

	if (!chapter) return <NotFound />;
	return (
		<Reader
			key={subject.slug}
			subject={subject}
			chapters={chapters}
			chapter={chapter}
			progress={progress}
			updateChapter={updateChapter}
		/>
	);
}

function Reader({ subject, chapters, chapter, progress, updateChapter }) {
	const { completed, currentSectionSlug } = progress[chapter.slug] || {};
	const { hash, key } = useLocation();
	const navigate = useNavigate();
	const [language, setLanguage] = useLanguage(subject);
	const file = `/src/content/${getFolder(subject, language)}/${chapter.slug}.md`;
	const [loaded, setLoaded] = useState(null);
	const content = loaded?.file === file ? loaded.content : null;
	const sections = content?.sections || NO_SECTIONS;
	const [sidebarOpen, setSidebarOpen] = useState(
		() => localStorage.getItem(SIDEBAR_KEY) !== "closed"
	);

	const toggleSidebar = () => {
		localStorage.setItem(SIDEBAR_KEY, sidebarOpen ? "closed" : "open");
		setSidebarOpen(!sidebarOpen);
	};

	// Stay on the same heading when the other language has it too.
	const changeLanguage = (value) => {
		setLanguage(value);
		navigate(`#${activeId || ""}`, { replace: true });
	};

	const headingIds = useMemo(
		() =>
			sections.flatMap(({ slug, subheadings }) => [
				slug,
				...subheadings.map((heading) => heading.slug),
			]),
		[sections]
	);
	const activeId = useActiveHeading(headingIds);
	const activeSection = sections.find(
		({ slug, subheadings }) =>
			slug === activeId || subheadings.some((h) => h.slug === activeId)
	)?.slug;

	useEffect(() => {
		document.title = `${chapter.title} | NextLeet`;
		let current = true;
		loaders[file]().then(
			(content) => current && setLoaded({ file, content })
		);
		return () => {
			current = false;
		};
	}, [chapter, file]);

	useEffect(() => {
		if (!content) return;
		const target = document.getElementById(decodeURIComponent(hash.slice(1)));
		if (target) target.scrollIntoView();
		else window.scrollTo(0, 0);
	}, [content, hash, key]);

	useEffect(() => {
		if (!activeSection || activeSection === currentSectionSlug) return;
		const timer = setTimeout(
			() => updateChapter(chapter, { currentSectionSlug: activeSection }),
			SAVE_DELAY
		);
		return () => clearTimeout(timer);
	}, [chapter, activeSection, currentSectionSlug, updateChapter]);

	const chapterNav = (
		<ChapterNav
			subject={subject}
			chapters={chapters}
			activeSlug={chapter.slug}
			progress={progress}
		/>
	);
	const onThisPage = <OnThisPage sections={sections} activeId={activeId} />;

	return (
		<div className="text-neutral-300">
			<div className="lg:hidden sticky top-0 z-40 flex justify-between border-b border-neutral-800 bg-black px-5 pt-16 pb-2">
				<MobilePanel side="left" icon={List} label="Chapters">
					{chapterNav}
				</MobilePanel>
				<MobilePanel side="right" icon={TableOfContents} label="On this page">
					{onThisPage}
				</MobilePanel>
			</div>

			<div
				className={`mx-auto grid max-w-[1400px] grid-cols-1 gap-10 px-5 pt-8 pb-20 lg:grid-cols-[var(--sidebar)_minmax(0,1fr)] lg:pt-28 xl:grid-cols-[var(--sidebar)_minmax(0,1fr)_230px] ${
					sidebarOpen ? "[--sidebar:280px]" : "[--sidebar:36px]"
				}`}
			>
				<ScrollArea className="hidden lg:block">
					<SidebarToggle open={sidebarOpen} onClick={toggleSidebar} />
					{sidebarOpen && chapterNav}
				</ScrollArea>

				<main className="mx-auto w-full max-w-[720px]">
					<header className="mb-8 border-b border-neutral-800 pb-6">
						<PageBreadcrumb
							links={[
								{ label: "Learn", to: "/learn" },
								{ label: subject.title, to: `/learn/${subject.slug}` },
							]}
							page={chapter.title}
							className="mb-4"
						/>
						<h1 className="mb-3 text-[1.75rem] leading-tight font-bold text-neutral-100 md:text-4xl">
							{chapter.title}
						</h1>
						<div className="flex items-center justify-between gap-4">
							<p className="text-sm text-neutral-500">
								Chapter {chapter.number} of {chapters.length} ·{" "}
								{chapter.minutes} min read
							</p>
							<div className="flex shrink-0 items-center gap-2">
								<LanguageSelect
									languages={subject.languages}
									value={language}
									onChange={changeLanguage}
								/>
								<AskAi
									topic={chapter.title}
									getText={() => document.querySelector(".sd-article").innerText}
								/>
							</div>
						</div>
					</header>

					{chapter.video && (
						<Video key={chapter.video} id={chapter.video} title={chapter.title} />
					)}

					{content ? (
						<Article title={chapter.title} content={content} />
					) : (
						<Loading size="size-8" />
					)}

					<footer className="mt-14 border-t border-neutral-800 pt-8">
						<CompleteButton
							completed={completed}
							onChange={(value) => updateChapter(chapter, { completed: value })}
						/>
						<div className="mt-8 grid gap-4 sm:grid-cols-2">
							<PagerLink subject={subject} chapter={chapters[chapter.number - 2]} />
							<PagerLink subject={subject} chapter={chapters[chapter.number]} next />
						</div>
					</footer>
				</main>

				<ScrollArea className="hidden xl:block">{onThisPage}</ScrollArea>
			</div>
		</div>
	);
}

function SidebarToggle({ open, onClick }) {
	const Icon = open ? PanelLeftClose : PanelLeftOpen;
	const label = open ? "Hide chapters" : "Show chapters";
	return (
		<div className="sticky top-0 z-10 bg-black pb-2">
			<button
				onClick={onClick}
				aria-label={label}
				aria-expanded={open}
				title={label}
				className="flex size-9 cursor-pointer items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-neutral-900 hover:text-neutral-100"
			>
				<Icon className="size-[18px]" />
			</button>
		</div>
	);
}

function MobilePanel({ side, icon, label, children }) {
	const Icon = icon;
	const [open, setOpen] = useState(false);
	return (
		<Sheet open={open} onOpenChange={setOpen}>
			<SheetTrigger className="flex items-center gap-2 py-1 text-sm text-neutral-300">
				<Icon className="size-4" /> {label}
			</SheetTrigger>
			<SheetContent
				side={side}
				className="overflow-y-auto border-neutral-800 bg-neutral-950 p-5 pt-12 text-neutral-300"
				onClick={(event) => event.target.closest("a") && setOpen(false)}
				onCloseAutoFocus={(event) => event.preventDefault()}
			>
				<SheetTitle className="sr-only">{label}</SheetTitle>
				{children}
			</SheetContent>
		</Sheet>
	);
}

function PagerLink({ subject, chapter, next = false }) {
	if (!chapter) return <span />;
	const Icon = next ? ArrowRight : ArrowLeft;
	return (
		<Link
			to={`/learn/${subject.slug}/${chapter.slug}`}
			className={`rounded-lg border border-neutral-800 p-4 transition-colors hover:border-neutral-600 ${
				next ? "text-right" : ""
			}`}
		>
			<span
				className={`flex items-center gap-1 text-sm text-neutral-500 ${
					next ? "flex-row-reverse" : ""
				}`}
			>
				<Icon className="size-3.5" /> {next ? "Next" : "Previous"}
			</span>
			<span className="font-medium text-neutral-200">{chapter.title}</span>
		</Link>
	);
}
