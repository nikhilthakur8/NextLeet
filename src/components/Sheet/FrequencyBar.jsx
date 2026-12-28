import { cn } from "../../service/utils";
import { AnimatedTooltip } from "../ui/animated-tooltip";

const BAR_COUNT = 8;

const getBarColor = (percent) => {
	if (percent > 50) return "bg-green-500";
	if (percent > 30) return "bg-yellow-500";
	return "bg-red-500";
};

export const FrequencyBar = ({ percent }) => {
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
