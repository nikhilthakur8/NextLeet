import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "../../service/utils";

const POSITIONS = [
	"radial-gradient(24% 55% at 50% 0%, #fde68a 0%, rgba(253, 230, 138, 0) 100%)",
	"radial-gradient(18% 50% at 100% 50%, #fde68a 0%, rgba(253, 230, 138, 0) 100%)",
	"radial-gradient(24% 55% at 50% 100%, #fde68a 0%, rgba(253, 230, 138, 0) 100%)",
	"radial-gradient(18% 50% at 0% 50%, #fde68a 0%, rgba(253, 230, 138, 0) 100%)",
];
const HOVERED =
	"radial-gradient(75% 180% at 50% 50%, #eab308 0%, rgba(234, 179, 8, 0) 100%)";

export const HoverBorderGradient = ({
	as: Tag = "button",
	className,
	children,
	...props
}) => {
	const [hovered, setHovered] = useState(false);
	const [position, setPosition] = useState(0);
	const reducedMotion = useReducedMotion();

	useEffect(() => {
		if (hovered || reducedMotion) return;
		const id = setInterval(
			() => setPosition((current) => (current + 1) % POSITIONS.length),
			1000
		);
		return () => clearInterval(id);
	}, [hovered, reducedMotion]);

	return (
		<Tag
			onMouseEnter={() => setHovered(true)}
			onMouseLeave={() => setHovered(false)}
			className="group relative inline-flex rounded-full bg-neutral-700 p-[1.5px]"
			{...props}
		>
			<motion.span
				className="absolute inset-0 rounded-full blur-[2px]"
				initial={false}
				animate={{ background: hovered ? HOVERED : POSITIONS[position] }}
				transition={{ ease: "linear", duration: hovered ? 0.3 : 1 }}
			/>
			<span
				className={cn(
					"relative flex items-center gap-2 rounded-full bg-neutral-950 px-5 py-2.5 text-sm font-semibold text-neutral-50 transition-colors group-hover:bg-neutral-900 md:px-8 md:py-3.5 md:text-base",
					className
				)}
			>
				{children}
			</span>
		</Tag>
	);
};
