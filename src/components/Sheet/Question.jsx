import { CheckCircle, File } from "lucide-react";
import React from "react";
import { addDoneQuestion } from "../../IndexedStorage/config";

import { toast } from "sonner";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { TooltipProvider } from "@radix-ui/react-tooltip";
const difficultyLabel = { Easy: "Easy", Medium: "Med.", Hard: "Hard" };
const difficultyColor = {
	Easy: "text-green-500",
	Medium: "text-yellow-500",
	Hard: "text-red-500",
};

const getTimeFrameLabel = (timeframe) => {
	if (timeframe === "thirtyDays") return "within 30 Days";
	if (timeframe === "threeMonths") return "within 3 Months";
	if (timeframe === "sixMonths") return "within 6 Months";
	if (timeframe === "moreThanSixMonths") return "> 6 Months";
	return "> 1 Year";
};
export const Question = React.memo(
	({
		idx,
		question,
		isDone = false,
		setCompletedQuestions,
		isTopicVisible,
		handleOpenNotesDialog,
		notesMap,
	}) => {
		const details = question.questionId;

		return (
			<div
				className={`my-3 ${
					idx % 2 == 1 ? "bg-gray-800" : ""
				} cursor-pointer gap-3 group flex justify-between items-center px-2 md:px-6 py-3 rounded-md transform duration-300`}
			>
				{/* // question title and link */}
				<div className="flex gap-3 flex-col flex-1 h-full">
					<a
						className=" font-semibold w-full  text-sky-500"
						href={
							details.isPaidOnly
								? `https://code.nextleet.com/problem/${details.titleSlug}/`
								: `https://leetcode.com/problems/${details.titleSlug}`
						}
						target="_blank"
						rel="noopener noreferrer"
					>
						<TooltipProvider delayDuration={50}>
							<Tooltip>
								<TooltipTrigger asChild>
									<div className="font-semibold w-full flex gap-2 items-center text-sky-500 relative">
										<p className="shrink-0">
											{details.questionFrontendId || 0} .
										</p>
										<span>{details.title}</span>
									</div>
								</TooltipTrigger>

								<TooltipContent
									side="top"
									align="center"
									className="bg-gray-900 text-normal flex flex-col border-none text-gray-300"
									tooltipClassName="fill-gray-900"
								>
									<span className="">Last Asked :</span>
									{question.timeframes.map((freq, idx) => (
										<span
											key={idx}
											className="text-gray-400"
										>
											{getTimeFrameLabel(freq)}
										</span>
									))}
								</TooltipContent>
							</Tooltip>
						</TooltipProvider>
					</a>
					{isTopicVisible && (
						<div className="hidden flex-wrap gap-2 shrink-0 lg:flex">
							{details.topicTags.map(({ name }) => (
								<span
									key={name}
									className={`border border-neutral-800 px-3 py-1 rounded-full bg-gray-900 text-neutral-300 font-medium text-sm mr-1`}
								>
									{name}
								</span>
							))}
						</div>
					)}
				</div>
				<div className="flex items-center gap-3">
					<p className="text-gray-300 font-semibold hidden sm:block">
						{parseFloat(details.stats.acRate).toFixed(1)}%
					</p>
					<p
						className={`${
							difficultyColor[details.difficulty]
						} w-auto md:w-10`}
					>
						{difficultyLabel[details.difficulty]}
					</p>
					<p
						className="text-gray-600 hidden sm:block hover:bg-gray-700 p-2 rounded-full"
						onClick={(e) => {
							addDoneQuestion(details.titleSlug, !isDone);
							setCompletedQuestions((prev) => {
								if (prev.includes(details.titleSlug)) {
									return prev.filter(
										(t) => t !== details.titleSlug
									);
								} else return [...prev, details.titleSlug];
							});
							isDone
								? toast.error("Marked as unDone")
								: toast.success("Marked as Done");
						}}
					>
						<CheckCircle
							className={`${
								isDone ? "text-green-400" : "text-gray-500"
							}`}
						/>
					</p>
					<p
						className="text-gray-600 cursor-pointer hidden sm:block hover:bg-gray-700 p-2 rounded-full"
						onClick={(e) => {
							e.stopPropagation();
							handleOpenNotesDialog(details.titleSlug);
						}}
					>
						<File
							className={`${
								notesMap[details.titleSlug]
									? "text-blue-500"
									: "text-gray-500"
							}`}
						/>
					</p>
					<FrequnecyBar percent={question.cumulativeFrequency} />
				</div>
			</div>
		);
	}
);

const FrequnecyBar = ({ percent }) => {
	return (
		<TooltipProvider delayDuration={20}>
			<Tooltip>
				<TooltipTrigger>
					<div className="group relative flex gap-[3px] text-sm sm:text-xl">
						{Array.from({ length: 8 }).map((_, index) => {
							const filledBars = Math.round((percent / 100) * 8);
							const isFilled = index < filledBars;
							return (
								<div
									key={index}
									className={`w-[2px] md:w-[3px] h-3 md:h-4 rounded-sm transition-all duration-200 ${
										isFilled
											? percent > 50
												? "bg-green-500"
												: percent > 30
												? "bg-yellow-400"
												: "bg-red-500"
											: "bg-gray-600"
									}`}
								/>
							);
						})}
					</div>
				</TooltipTrigger>
				<TooltipContent
					className="bg-gray-900 text-normal flex flex-col border-none  text-gray-300"
					tooltipClassName="fill-gray-900"
					side="top"
					align="center"
				>
					Frequency :{" "}
					{percent.toFixed(2)}%
				</TooltipContent>
			</Tooltip>
		</TooltipProvider>
	);
};
