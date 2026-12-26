import { CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/moving-border";

export function CompleteButton({ completed, onChange }) {
	if (completed) {
		return (
			<div className="flex h-12 items-center justify-center gap-2 text-sm text-neutral-300">
				<CircleCheck className="size-5 text-green-500" />
				Chapter completed
				<button
					onClick={() => onChange(false)}
					className="ml-2 cursor-pointer text-neutral-500 underline underline-offset-4 hover:text-neutral-300"
				>
					Undo
				</button>
			</div>
		);
	}
	return (
		<Button
			onClick={() => onChange(true)}
			containerClassName="mx-auto block h-12 w-60 cursor-pointer"
			borderClassName="bg-[radial-gradient(#22c55e_40%,transparent_60%)]"
			className="gap-2 border-neutral-800 bg-neutral-950/90 font-medium transition-colors hover:bg-neutral-900/90"
		>
			<CircleCheck className="size-4 text-green-500" />
			Mark chapter complete
		</Button>
	);
}
