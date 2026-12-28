import { cn } from "../../service/utils";
import { AnimatedCircularProgressBar } from "../magicui/animated-circular-progress-bar";
import { Progress } from "../ui/progress";
import { Skeleton } from "../ui/skeleton";
import { DIFFICULTIES } from "./difficulties";

const RING_COLOR = "var(--color-green-500)";
const RING_TRACK_COLOR = "var(--color-neutral-800)";
const BAR_STYLES = {
	Easy: "[&>[data-slot=progress-indicator]]:bg-green-500",
	Medium: "[&>[data-slot=progress-indicator]]:bg-yellow-500",
	Hard: "[&>[data-slot=progress-indicator]]:bg-red-500",
};

const toPercent = ({ solved, total }) => (total ? (solved / total) * 100 : 0);

const formatPercent = (percent) =>
	percent > 0 && percent < 1 ? "<1%" : `${Math.floor(percent)}%`;

const DifficultyProgress = ({ name, text, progress }) => (
	<li className="flex-1">
		<div className="flex flex-col text-sm sm:flex-row sm:justify-between">
			<span className={text}>{name}</span>
			<span className="text-neutral-400 tabular-nums">
				<span className="text-neutral-100">{progress.solved}</span>/
				{progress.total.toLocaleString("en-IN")}
			</span>
		</div>
		<Progress
			value={toPercent(progress)}
			aria-label={`${name} questions solved`}
			className={cn("mt-2 h-1 bg-neutral-800", BAR_STYLES[name])}
		/>
	</li>
);

export const ProgressCard = ({ progress, isWide }) => {
	if (!progress)
		return (
			<Skeleton className={cn(
					"h-44 rounded-xl bg-neutral-900 sm:h-28",
					!isWide && "lg:h-80"
				)} />
		);

	const percent = toPercent(progress);
	return (
		<section
			aria-label="Your progress"
			className={cn(
				"flex flex-col gap-5 rounded-xl border border-neutral-800 bg-neutral-950 p-5 sm:flex-row sm:items-center sm:gap-8",
				!isWide && "lg:flex-col lg:items-stretch lg:gap-6"
			)}
		>
			<div className={cn(
					"flex items-center gap-4",
					!isWide && "lg:flex-col lg:text-center"
				)}>
				<AnimatedCircularProgressBar
					value={percent}
					gaugePrimaryColor={RING_COLOR}
					gaugeSecondaryColor={RING_TRACK_COLOR}
					className={cn(
						"size-14 shrink-0 text-xs text-neutral-100",
						!isWide && "lg:size-28 lg:text-xl"
					)}
				>
					{formatPercent(percent)}
				</AnimatedCircularProgressBar>
				<div>
					<h2 className="text-sm text-neutral-400">Your progress</h2>
					<p className="mt-0.5 font-medium whitespace-nowrap text-neutral-100 tabular-nums">
						{progress.solved.toLocaleString("en-IN")} of{" "}
						{progress.total.toLocaleString("en-IN")} solved
					</p>
				</div>
			</div>
			<ul className={cn("flex flex-1 gap-5", !isWide && "lg:flex-col lg:gap-4")}>
				{DIFFICULTIES.map(({ name, text }) => (
					<DifficultyProgress
						key={name}
						name={name}
						text={text}
						progress={progress.difficulties.find((item) => item.name === name)}
					/>
				))}
			</ul>
		</section>
	);
};
