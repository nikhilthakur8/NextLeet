import { cn } from "../../service/utils";

const followMouse = ({ currentTarget, clientX, clientY }) => {
	const { left, top } = currentTarget.getBoundingClientRect();
	currentTarget.style.setProperty("--x", `${clientX - left}px`);
	currentTarget.style.setProperty("--y", `${clientY - top}px`);
};

export const CardSpotlight = ({ as: Tag = "div", className, children, ...props }) => (
	<Tag
		onMouseMove={followMouse}
		className={cn(
			"group/spotlight relative overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950 transition-colors hover:border-neutral-600",
			className
		)}
		{...props}
	>
		<span className="pointer-events-none absolute inset-0 bg-[radial-gradient(220px_circle_at_var(--x)_var(--y),rgba(234,179,8,0.14),transparent_80%)] opacity-0 transition-opacity duration-300 group-hover/spotlight:opacity-100" />
		{children}
	</Tag>
);
