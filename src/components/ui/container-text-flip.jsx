import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "../../service/utils";

export const ContainerTextFlip = ({ words, interval = 2600, className }) => {
	const [index, setIndex] = useState(0);
	const [width, setWidth] = useState("auto");
	const textRef = useRef(null);
	const reducedMotion = useReducedMotion();
	const word = words[index];

	useEffect(() => {
		const updateWidth = () => setWidth(textRef.current.offsetWidth);
		updateWidth();
		window.addEventListener("resize", updateWidth);
		return () => window.removeEventListener("resize", updateWidth);
	}, [word]);

	useEffect(() => {
		if (reducedMotion) return;
		const id = setInterval(
			() => setIndex((current) => (current + 1) % words.length),
			interval
		);
		return () => clearInterval(id);
	}, [words, interval, reducedMotion]);

	return (
		<motion.span
			animate={{ width }}
			transition={{ duration: 0.35 }}
			className={cn(
				"inline-block overflow-hidden rounded-xl border border-neutral-700 bg-gradient-to-b from-neutral-800 to-neutral-900 align-bottom whitespace-nowrap",
				className
			)}
		>
			<span ref={textRef} className="inline-block px-3 md:px-5">
				{word.split("").map((letter, i) => (
					<motion.span
						key={`${word}-${i}`}
						className="inline-block"
						initial={{ opacity: 0, filter: "blur(10px)" }}
						animate={{ opacity: 1, filter: "blur(0px)" }}
						transition={{ delay: i * 0.03 }}
					>
						{letter}
					</motion.span>
				))}
			</span>
		</motion.span>
	);
};
