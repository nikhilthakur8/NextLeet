import { useCallback, useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { useDebounceValue } from "usehooks-ts";
import {
	getCompanyBySlug,
	getCompanyProgress,
	getCompanyTopics,
	getQuestionsPage,
} from "../../api/sheet";
import { saveQuestionProgress } from "../../api/questionProgress";
import { NotFound } from "../../Pages/NotFound";
import { cn } from "../../service/utils";
import { Table, TableBody } from "../ui/table";
import { TooltipProvider } from "../ui/tooltip";
import { BuddyLink } from "./BuddyLink";
import { DIFFICULTIES } from "./difficulties";
import { ImportLink } from "./ImportLink";
import { NoteDialog } from "./NoteDialog";
import { PagedListStatus } from "./PagedListStatus";
import { ProgressCard } from "./ProgressCard";
import { Question } from "./Question";
import { QuestionSkeletons } from "./QuestionSkeletons";
import { SheetFilters } from "./SheetFilters";
import { SheetHeader } from "./SheetHeader";
import { SheetTableHeader } from "./SheetTableHeader";
import { SORTS, toSortParams } from "./sorts";
import { TIMEFRAMES } from "./timeframes";
import { usePagedList } from "./usePagedList";
import { useProgressSync } from "./useProgressSync";

const DIFFICULTY = Object.fromEntries(
	DIFFICULTIES.map(({ value, name }) => [value, name])
);
const STATUSES = ["solved", "unsolved"];
const NOTE_FILTERS = ["true", "false"];
const SEARCH_DELAY = 300;

const readFilters = (params) => {
	const sort = `${params.get("sortBy") || "frequency"}-${params.get("order") || "desc"}`;
	const timeframe =
		params.get("timeframe") || (params.get("hotQuestions") ? "thirtyDays" : "");
	return {
		timeframe: TIMEFRAMES.some(({ value }) => value === timeframe)
			? timeframe
			: "",
		difficulty: DIFFICULTY[params.get("difficulty")]
			? params.get("difficulty")
			: "",
		status: STATUSES.includes(params.get("status")) ? params.get("status") : "",
		hasNote: NOTE_FILTERS.includes(params.get("hasNote"))
			? params.get("hasNote")
			: "",
		selectedTopics: params.get("topics")?.split(",") || [],
		sort: SORTS.some(({ value }) => value === sort) ? sort : SORTS[0].value,
	};
};

const toQuery = (
	{ timeframe, difficulty, status, hasNote, selectedTopics, sort },
	search
) => {
	return {
		search,
		timeframe,
		difficulty: DIFFICULTY[difficulty],
		status,
		hasNote,
		topics: selectedTopics.join(","),
		...toSortParams(sort),
	};
};

const countSolved = (progress, difficulty, change) => ({
	...progress,
	solved: progress.solved + change,
	difficulties: progress.difficulties.map((item) =>
		item.name === difficulty ? { ...item, solved: item.solved + change } : item
	),
});

const CompanySheet = ({ companySlug, synced }) => {
	const [searchParams, setSearchParams] = useSearchParams();
	const [search, setSearch] = useState("");
	const [company, setCompany] = useState(null);
	const [topics, setTopics] = useState([]);
	const [progress, setProgress] = useState(null);
	const [error, setError] = useState(null);
	const [solvedChanges, setSolvedChanges] = useState({});
	const [noteChanges, setNoteChanges] = useState({});
	const [openQuestion, setOpenQuestion] = useState(null);
	const [showTopics, setShowTopics] = useState(false);

	const filters = readFilters(searchParams);
	const [debouncedSearch] = useDebounceValue(search.trim(), SEARCH_DELAY);
	const query = toQuery(filters, debouncedSearch);
	const list = usePagedList(getQuestionsPage, { companySlug, ...query }, synced);

	useEffect(() => {
		window.scrollTo(0, 0);
		getCompanyBySlug(companySlug)
			.then((company) => {
				document.title = `${company.name} Questions | NextLeet`;
				setCompany(company);
			})
			.catch(setError);
		getCompanyTopics(companySlug).then(setTopics).catch(setError);
	}, [companySlug]);

	useEffect(() => {
		if (synced)
			getCompanyProgress(companySlug).then(setProgress).catch(setError);
	}, [companySlug, synced]);

	const isSolved = (question) =>
		solvedChanges[question.questionId.titleSlug] ?? question.isSolved;

	const hasNote = (question) =>
		noteChanges[question.questionId.titleSlug] ?? question.hasNote;

	const stillMatches = (question) =>
		(!filters.status ||
			isSolved(question) === (filters.status === "solved")) &&
		(!filters.hasNote || hasNote(question) === (filters.hasNote === "true"));

	const loadMore = () => list.loadMore(list.items.filter(stillMatches).length);

	const changeFilters = (changes) =>
		setSearchParams(
			(prev) => {
				const params = new URLSearchParams(prev);
				params.delete("hotQuestions");
				Object.entries(changes).forEach(([name, value]) =>
					value ? params.set(name, value) : params.delete(name)
				);
				return params;
			},
			{ replace: true }
		);

	const clearFilters = () => {
		setSearch("");
		setSearchParams({}, { replace: true });
	};

	const toggleSolved = useCallback(
		async ({ titleSlug, difficulty }, isSolved) => {
			const apply = (value) => {
				setSolvedChanges((prev) => ({ ...prev, [titleSlug]: value }));
				setProgress(
					(prev) => prev && countSolved(prev, difficulty, value ? 1 : -1)
				);
			};
			apply(isSolved);
			try {
				await saveQuestionProgress([{ titleSlug, isSolved }]);
			} catch {
				apply(!isSolved);
				toast.error("Couldn't save your progress. Please try again.");
			}
		},
		[]
	);

	const markNote = (titleSlug, hasNote) =>
		setNoteChanges((prev) => ({ ...prev, [titleSlug]: hasNote }));

	if (error?.response?.status === 404) return <NotFound />;
	if (error)
		return (
			<p className="flex min-h-svh items-center justify-center px-5 text-neutral-400">
				Couldn&apos;t load this sheet. Please refresh the page.
			</p>
		);

	return (
		<div className="mx-auto min-h-svh w-full max-w-7xl px-5 pt-28 pb-10 [--sticky-top:5.5rem]">
			<div className="fixed inset-x-0 top-0 z-20 h-(--sticky-top) bg-black" />
			<SheetHeader company={company} />
			<div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-8">
				<aside className="lg:order-last">
					<div className="lg:sticky lg:top-(--sticky-top)">
						<ProgressCard progress={progress} />
						<ImportLink />
						<BuddyLink company={company} />
					</div>
				</aside>
				<div>
					<SheetFilters
						search={search}
						onSearch={setSearch}
						filters={filters}
						onChange={changeFilters}
						onClear={clearFilters}
						topics={topics}
						total={list.total}
						showTopics={showTopics}
						onToggleTopics={() => setShowTopics((prev) => !prev)}
					/>
					{(list.items.length > 0 || list.loadingRows) && (
						<div
							className={cn(
								"mt-2 transition-opacity",
								list.refreshing && "opacity-50"
							)}
						>
							<TooltipProvider delayDuration={100}>
								<Table>
									<SheetTableHeader sort={filters.sort} onSort={changeFilters} />
									<TableBody>
										{list.items.map((question) => (
											<Question
												key={question.questionId.titleSlug}
												question={question}
												isSolved={isSolved(question)}
												hasNote={hasNote(question)}
												showTopics={showTopics}
												onToggleSolved={toggleSolved}
												onOpenNote={setOpenQuestion}
											/>
										))}
										{list.loadingRows && <QuestionSkeletons />}
									</TableBody>
								</Table>
							</TooltipProvider>
						</div>
					)}
					<PagedListStatus
						list={{ ...list, loadMore }}
						emptyText="No questions match these filters."
					/>
				</div>
			</div>

			{openQuestion && (
				<NoteDialog
					question={openQuestion}
					onSaved={markNote}
					onClose={() => setOpenQuestion(null)}
				/>
			)}
		</div>
	);
};

export default function Sheet() {
	const { companyName } = useParams();
	const synced = useProgressSync();
	return (
		<CompanySheet key={companyName} companySlug={companyName} synced={synced} />
	);
}
