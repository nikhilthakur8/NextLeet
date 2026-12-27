import { memo } from "react";
import { NotebookPen } from "lucide-react";
import { cn } from "../../service/utils";
import { AnimatedTooltip } from "../ui/animated-tooltip";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import { TableCell, TableRow } from "../ui/table";
import { questionUrl } from "./questionUrl";
import { getLastAsked } from "./timeframes";

const BAR_COUNT = 8;
const DIFFICULTY_LABELS = { Easy: "Easy", Medium: "Med.", Hard: "Hard" };
const DIFFICULTY_COLORS = {
	Easy: "text-green-500",
	Medium: "text-yellow-500",
	Hard: "text-red-500",
};

const getBarColor = (percent) => {
	if (percent > 50) return "bg-green-500";
	if (percent > 30) return "bg-yellow-500";
	return "bg-red-500";
};

const FrequencyBar = ({ percent }) => {
	const filled = Math.round((percent / 100) * BAR_COUNT);
	const frequency = `${Math.round(percent)}%`;
	return (
		<AnimatedTooltip title={frequency} description="Frequency">
			<span
				role="img"
				aria-label={`Frequency: ${frequency}`}
				className="flex justify-end gap-0.5 py-2"
			>
				{Array.from({ length: BAR_COUNT }, (_, i) => (
					<span
						key={i}
						className={cn(
							"h-3.5 w-0.5 rounded-full md:w-1",
							i < filled ? getBarColor(percent) : "bg-neutral-700"
						)}
					/>
				))}
			</span>
		</AnimatedTooltip>
	);
};

export const Question = memo(
	({ question, isSolved, hasNote, showTopics, onToggleSolved, onOpenNote }) => {
		const { questionId: details, timeframes, cumulativeFrequency } = question;
		const { titleSlug, title, questionFrontendId, difficulty, topicTags } = details;
		const acceptance = `${parseFloat(details.stats.acRate).toFixed(1)}%`;
		const level = (
			<span className={DIFFICULTY_COLORS[difficulty]}>
				{DIFFICULTY_LABELS[difficulty]}
			</span>
		);

		return (
			<TableRow className="border-neutral-800/80 hover:bg-neutral-900/70">
				<TableCell className="py-3 pl-3 md:pl-5 md:[&:has([role=checkbox])]:pr-3 [&>[role=checkbox]]:translate-y-0">
					<Checkbox
						checked={isSolved}
						onCheckedChange={(checked) => onToggleSolved(titleSlug, checked)}
						aria-label={`Mark ${title} as solved`}
						className="relative flex size-5 cursor-pointer items-center justify-center rounded-full border-neutral-600 after:absolute after:-inset-2 hover:border-neutral-400 data-[state=checked]:border-green-500 data-[state=checked]:bg-green-500 data-[state=checked]:text-black dark:data-[state=checked]:border-green-500 dark:data-[state=checked]:bg-green-500"
					/>
				</TableCell>
				<TableCell className="hidden pr-4 text-neutral-500 tabular-nums md:table-cell">
					{questionFrontendId}
				</TableCell>
				<TableCell className="w-full py-3 pl-3 text-base whitespace-normal md:pl-2">
					<a
						href={questionUrl(details)}
						target="_blank"
						rel="noopener noreferrer"
						className="font-medium text-neutral-100 hover:underline"
					>
						<span className="mr-2 text-neutral-500 tabular-nums md:hidden">
							{questionFrontendId}
						</span>
						{title}
					</a>
					<p className="mt-1 flex gap-2 text-sm text-neutral-400 md:hidden">
						{level} <span>{acceptance}</span>
					</p>
					{showTopics && (
						<p className="mt-1 text-sm text-neutral-500">
							{topicTags.map(({ name }) => name).join(", ")}
						</p>
					)}
				</TableCell>
				<TableCell className="hidden pr-8 text-neutral-400 lg:table-cell">
					{getLastAsked(timeframes)}
				</TableCell>
				<TableCell className="hidden pr-6 text-neutral-400 tabular-nums md:table-cell">
					{acceptance}
				</TableCell>
				<TableCell className="hidden pr-6 md:table-cell">{level}</TableCell>
				<TableCell className="px-0 text-center md:px-2">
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
								: "text-neutral-600 hover:text-neutral-300"
						)}
					>
						<NotebookPen className="size-4" />
					</Button>
				</TableCell>
				<TableCell className="pr-3 md:pr-5">
					<FrequencyBar percent={cumulativeFrequency} />
				</TableCell>
			</TableRow>
		);
	}
);
