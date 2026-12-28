import { cn } from "../../service/utils";
import { Button } from "../ui/button";

export const FloatingButton = ({ label, className, ...props }) => (
	<Button
		size="icon"
		aria-label={label}
		title={label}
		className={cn(
			"cursor-pointer rounded-full transition duration-200 focus-visible:ring-2 focus-visible:ring-neutral-100 motion-reduce:transition-none",
			className
		)}
		{...props}
	/>
);
