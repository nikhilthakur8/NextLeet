import { memo } from "react";
import { NotebookPen } from "lucide-react";
import { cn } from "../../service/utils";
import { Button } from "../ui/button";
import { TableCell, TableRow } from "../ui/table";
import { DIFFICULTY_COLORS } from "./difficulties";
import { FrequencyBar } from "./FrequencyBar";
import { PremiumBadge } from "./PremiumBadge";
import { questionUrl } from "./questionUrl";
import { STRIPED_ROW_STYLE } from "./rowStyle";
import { SolvedCheckbox } from "./SolvedCheckbox";
import { getLastAsked } from "./timeframes";

export const Question = memo(
	({ question, isSolved, hasNote, showTopics, onToggleSolved, onOpenNote }) => {
		const { questionId: details, timeframes, cumulativeFrequency } = question;
		const { title, questionFrontendId, difficulty, topicTags, isPaidOnly } =
			details;
		const acceptance = `${parseFloat(details.stats.acRate).toFixed(1)}%`;
		const level = (
			<span className={DIFFICULTY_COLORS[difficulty]}>{difficulty}</span>
		);

		return (
			<TableRow className={cn("group hover:[&>td]:bg-neutral-800", STRIPED_ROW_STYLE)}>
				<TableCell className="py-2.5 pl-3 md:pl-4 md:[&:has([role=checkbox])]:pr-3 [&>[role=checkbox]]:translate-y-0">
					<SolvedCheckbox
						title={title}
						checked={isSolved}
						onChange={(checked) => onToggleSolved(details, checked)}
					/>
				</TableCell>
				<TableCell className="w-full py-2.5 pl-3 text-base whitespace-normal md:py-3 md:pl-2">
					<a
						href={questionUrl(details)}
						target="_blank"
						rel="noopener noreferrer"
						className="font-medium text-neutral-100 hover:underline"
					>
						{questionFrontendId}. {title}
					</a>
					{isPaidOnly && (
						<PremiumBadge className="ml-2 hidden align-middle md:inline-flex" />
					)}
					<p className="mt-1 flex gap-2 text-sm text-neutral-400 md:hidden">
						{level} <span>{acceptance}</span>
						{isPaidOnly && <PremiumBadge className="py-0" />}
					</p>
					{showTopics && (
						<p className="mt-1 text-sm text-neutral-500">
							{topicTags.map(({ name }) => name).join(", ")}
						</p>
					)}
				</TableCell>
				<TableCell className="hidden pr-6 text-neutral-400 xl:table-cell">
					{getLastAsked(timeframes)}
				</TableCell>
				<TableCell className="hidden pr-6 text-neutral-400 tabular-nums md:table-cell">
					{acceptance}
				</TableCell>
				<TableCell className="hidden pr-6 md:table-cell">{level}</TableCell>
				<TableCell className="px-0 py-0 text-center md:px-2">
					<Button
						variant="ghost"
						size="icon"
						onClick={() => onOpenNote(details)}
						aria-label={`Notes for ${title}`}
						title={hasNote ? "Edit note" : "Add a note"}
						className={cn(
							"size-8 cursor-pointer hover:bg-transparent dark:hover:bg-transparent",
							hasNote
								? "text-yellow-500 hover:text-yellow-500"
								: "text-neutral-500 hover:text-neutral-200 [@media(hover:hover)]:group-[:not(:hover)]:not-focus-visible:opacity-0"
						)}
					>
						<NotebookPen className="size-4" />
					</Button>
				</TableCell>
				<TableCell className="pr-3 md:pr-4">
					<FrequencyBar percent={cumulativeFrequency} />
				</TableCell>
			</TableRow>
		);
	}
);
