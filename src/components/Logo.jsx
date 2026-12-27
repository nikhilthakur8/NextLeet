import { cn } from "../service/utils";

export const Logo = ({ className, iconClassName }) => (
	<span
		className={cn(
			"inline-flex items-center gap-2.5 text-xl font-bold tracking-tight text-neutral-50",
			className
		)}
	>
		<img
			src="/favicon.svg"
			alt=""
			className={cn("size-9 rounded-lg border border-neutral-700", iconClassName)}
		/>
		NextLeet
	</span>
);
