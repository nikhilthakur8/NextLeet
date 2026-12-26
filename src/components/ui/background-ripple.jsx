import { useRef } from "react";

const COLUMNS = 31;
const ROWS = 11;
const STEP = 45; // ms between one ring of cells and the next

// Based on Aceternity UI "Background Ripple Effect": a grid whose cells light
// up in a circle around the clicked one. The parent needs "relative".
export function BackgroundRipple() {
	const ref = useRef(null);

	const ripple = (clicked) => {
		if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		[...ref.current.children].forEach((cell, i) => {
			const distance = Math.hypot(
				(i % COLUMNS) - (clicked % COLUMNS),
				Math.floor(i / COLUMNS) - Math.floor(clicked / COLUMNS)
			);
			cell.animate(
				{ backgroundColor: ["transparent", "#404040", "transparent"] },
				{ duration: 500, delay: distance * STEP, easing: "ease-out" }
			);
		});
	};

	return (
		<div
			aria-hidden
			className="absolute inset-x-0 top-0 flex justify-center overflow-hidden [mask-image:radial-gradient(ellipse_60%_100%_at_50%_0%,black_30%,transparent)]"
		>
			<div
				ref={ref}
				className="grid shrink-0"
				style={{ gridTemplateColumns: `repeat(${COLUMNS}, 56px)` }}
			>
				{Array.from({ length: COLUMNS * ROWS }, (_, i) => (
					<div
						key={i}
						onClick={() => ripple(i)}
						className="h-14 border-r border-b border-neutral-800/70 transition-colors duration-300 hover:bg-neutral-900"
					/>
				))}
			</div>
		</div>
	);
}
