import { CircleCheck, CircleDashed } from "lucide-react";

export function ChapterStatus({ progress }) {
	if (!progress) return null;
	return progress.completed ? (
		<CircleCheck
			aria-label="Finished"
			className="size-4 text-green-500"
		/>
	) : (
		<CircleDashed
			aria-label="In progress"
			className="size-4 text-neutral-500"
		/>
	);
}
