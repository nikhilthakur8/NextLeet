import { Link } from "react-router-dom";
import { cn } from "../../service/utils";

export const BentoGrid = ({ className, children }) => (
	<div className={cn("grid gap-4 md:grid-cols-3 md:gap-5", className)}>
		{children}
	</div>
);

export const BentoGridItem = ({ className, title, description, header, to }) => (
	<Link
		to={to}
		className={cn(
			"group/bento flex flex-col justify-between gap-8 rounded-2xl border border-neutral-800 bg-neutral-950 p-5 transition-colors hover:border-neutral-600 md:p-6",
			className
		)}
	>
		{header}
		<div className="transition-transform duration-200 group-hover/bento:translate-x-1.5">
			<h3 className="text-lg font-semibold text-neutral-100">{title}</h3>
			<p className="mt-1 text-sm leading-relaxed text-neutral-400">
				{description}
			</p>
		</div>
	</Link>
);
