import { cn } from "../../service/utils";
import { Button } from "../ui/button";

export const FloatingButton = ({ label, icon: Icon, className, ...props }) => (
	<Button
		variant="outline"
		size="icon"
		aria-label={label}
		title={label}
		className={cn(
			"size-10 cursor-pointer rounded-full border-neutral-800 bg-neutral-900 text-neutral-400 shadow-lg shadow-black/50 transition hover:border-neutral-700 hover:bg-neutral-800 hover:text-neutral-100 md:size-11 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:bg-neutral-800",
			className
		)}
		{...props}
	>
		<Icon className="size-5" />
	</Button>
);
