import { memo, useEffect, useRef } from "react";
import { animate } from "motion/react";

// Based on Aceternity UI "Glowing Effect": the border lights up on the side
// nearest to the mouse. The parent needs "relative" and a border radius.
const GRADIENT = `radial-gradient(circle, #dd7bbb 10%, #dd7bbb00 20%),
	radial-gradient(circle at 40% 40%, #d79f1e 5%, #d79f1e00 15%),
	radial-gradient(circle at 60% 60%, #5a922c 10%, #5a922c00 20%),
	radial-gradient(circle at 40% 60%, #4c7894 10%, #4c789400 20%),
	repeating-conic-gradient(from 236.84deg at 50% 50%,
		#dd7bbb 0%, #d79f1e 5%, #5a922c 10%, #4c7894 15%, #dd7bbb 20%)`;

export const GlowingEffect = memo(({ proximity = 48, spread = 40 }) => {
	const ref = useRef(null);

	useEffect(() => {
		let frame;
		let rotation;

		const handleMove = ({ x, y }) => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => {
				const { style } = ref.current;
				const { left, top, width, height } = ref.current.getBoundingClientRect();
				const near =
					x > left - proximity &&
					x < left + width + proximity &&
					y > top - proximity &&
					y < top + height + proximity;
				style.setProperty("--active", near ? "1" : "0");
				if (!near) return;

				const angle = parseFloat(style.getPropertyValue("--start")) || 0;
				const target =
					(180 * Math.atan2(y - top - height / 2, x - left - width / 2)) /
						Math.PI +
					90;
				const turn = ((target - angle + 540) % 360) - 180; // the shorter way round
				rotation?.stop();
				rotation = animate(angle, angle + turn, {
					duration: 1.5,
					ease: [0.16, 1, 0.3, 1],
					onUpdate: (value) => style.setProperty("--start", String(value)),
				});
			});
		};

		document.body.addEventListener("pointermove", handleMove, { passive: true });
		return () => {
			cancelAnimationFrame(frame);
			rotation?.stop();
			document.body.removeEventListener("pointermove", handleMove);
		};
	}, [proximity]);

	return (
		<div
			ref={ref}
			aria-hidden="true"
			style={{ "--spread": spread, "--gradient": GRADIENT }}
			className='pointer-events-none absolute -inset-px rounded-[inherit] after:absolute after:inset-0 after:rounded-[inherit] after:border-2 after:border-transparent after:opacity-[var(--active,0)] after:transition-opacity after:duration-300 after:content-[""] after:[background:var(--gradient)_border-box_fixed] after:[mask-clip:padding-box,border-box] after:[mask-composite:intersect] after:[mask-image:linear-gradient(#0000,#0000),conic-gradient(from_calc((var(--start,0)-var(--spread))*1deg),#00000000_0deg,#fff,#00000000_calc(var(--spread)*2deg))]'
		/>
	);
});
GlowingEffect.displayName = "GlowingEffect";
