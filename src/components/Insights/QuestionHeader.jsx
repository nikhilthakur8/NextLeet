import { ArrowUpRight, NotebookPen } from "lucide-react";
import { cn } from "../../service/utils";
import { PageBreadcrumb } from "../PageBreadcrumb";
import { DIFFICULTY_COLORS } from "../Sheet/difficulties";
import { PremiumBadge } from "../Sheet/PremiumBadge";
import { questionUrl } from "../Sheet/questionUrl";
import { SolvedCheckbox } from "../Sheet/SolvedCheckbox";
import { Button } from "../ui/button";

const BREADCRUMB_LINKS = [{ label: "Insights", to: "/insights" }];
const BUTTON_STYLE = "h-10 cursor-pointer rounded-lg font-normal";
const OUTLINE_STYLE =
	"border-neutral-800 bg-transparent text-neutral-200 hover:bg-neutral-900 hover:text-neutral-100 dark:border-neutral-800 dark:bg-transparent dark:hover:bg-neutral-900";

export const QuestionHeader = ({
	question,
	isSolved,
	hasNote,
	onToggleSolved,
	onOpenNote,
}) => {
	const { title, questionFrontendId, difficulty, topics, acceptance, companies, isPaidOnly } =
		question;
	const recentCount = companies.filter(({ timeframes }) =>
		timeframes.includes("thirtyDays")
	).length;
	const facts = [
		companies.length > 0 &&
			`Asked by ${companies.length} ${companies.length === 1 ? "company" : "companies"}`,
		recentCount > 0 && `${recentCount} in the last 30 days`,
		`${parseFloat(acceptance).toFixed(1)}% accepted`,
	].filter(Boolean);

	return (
		<header>
			<PageBreadcrumb links={BREADCRUMB_LINKS} page={title} />
			<h1 className="mt-4 text-3xl font-bold text-balance text-neutral-100 md:text-5xl md:leading-tight">
				{questionFrontendId}. {title}
			</h1>
			<p className="mt-3 text-neutral-300">{facts.join(" · ")}</p>
			<p className="mt-1 text-sm text-neutral-400">
				<span className={DIFFICULTY_COLORS[difficulty]}>{difficulty}</span>
				{topics.length > 0 && ` · ${topics.join(", ")}`}
				{isPaidOnly && <PremiumBadge className="ml-2 align-middle" />}
			</p>
			<div className="mt-6 flex flex-wrap items-center gap-2 sm:gap-3">
				<Button
					asChild
					className={cn(BUTTON_STYLE, "bg-neutral-100 px-5 text-black hover:bg-neutral-300")}
				>
					<a href={questionUrl(question)} target="_blank" rel="noopener noreferrer">
						Solve it
						<ArrowUpRight className="size-4" />
					</a>
				</Button>
				<Button
					variant="outline"
					onClick={onOpenNote}
					className={cn(BUTTON_STYLE, OUTLINE_STYLE)}
				>
					<NotebookPen className={cn("size-4", hasNote && "text-yellow-500")} />
					{hasNote ? "Edit note" : "Add a note"}
				</Button>
				<div className="flex h-10 items-center gap-2 pl-1 text-sm text-neutral-200">
					<SolvedCheckbox
						title={title}
						checked={isSolved}
						onChange={onToggleSolved}
					/>
					Solved
				</div>
			</div>
		</header>
	);
};
