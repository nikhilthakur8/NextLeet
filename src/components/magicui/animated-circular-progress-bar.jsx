import { cn } from "@/lib/utils";

const CIRCUMFERENCE = 2 * Math.PI * 45;
const RING_STYLE = {
	"--circumference": CIRCUMFERENCE,
	"--percent-to-px": `${CIRCUMFERENCE / 100}px`,
	"--gap-percent": "5",
	"--percent-to-deg": "3.6deg",
	transform: "translateZ(0)",
};
const CIRCLE_PROPS = {
	cx: "50",
	cy: "50",
	r: "45",
	strokeWidth: "10",
	strokeLinecap: "round",
	strokeLinejoin: "round",
};
const CIRCLE_STYLE = {
	strokeDasharray:
		"calc(var(--stroke-percent) * var(--percent-to-px)) var(--circumference)",
	transition: "all 1s ease",
	transformOrigin: "50px 50px",
};

export function AnimatedCircularProgressBar({
	value = 0,
	gaugePrimaryColor,
	gaugeSecondaryColor,
	className,
	children,
}) {
	return (
		<div
			className={cn("relative size-40 text-2xl font-semibold", className)}
			style={RING_STYLE}
		>
			<svg fill="none" className="size-full" viewBox="0 0 100 100">
				{value <= 90 && (
					<circle
						{...CIRCLE_PROPS}
						style={{
							...CIRCLE_STYLE,
							stroke: gaugeSecondaryColor,
							"--stroke-percent": value > 0 ? 90 - value : 100,
							transform:
								"rotate(calc(1turn - 90deg - (var(--gap-percent) * var(--percent-to-deg)))) scaleY(-1)",
						}}
					/>
				)}
				{value > 0 && (
					<circle
						{...CIRCLE_PROPS}
						style={{
							...CIRCLE_STYLE,
							stroke: gaugePrimaryColor,
							"--stroke-percent": value,
							transform: "rotate(-90deg)",
						}}
					/>
				)}
			</svg>
			<span className="absolute inset-0 m-auto size-fit">{children}</span>
		</div>
	);
}
