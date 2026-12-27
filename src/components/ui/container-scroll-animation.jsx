import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";

export const ContainerScroll = ({ titleComponent, children }) => {
	const containerRef = useRef(null);
	const { scrollYProgress } = useScroll({
		target: containerRef,
		offset: ["start start", "end start"],
	});
	const rotateX = useTransform(scrollYProgress, [0, 0.45], [22, 0]);
	const scale = useTransform(scrollYProgress, [0, 0.45], [1.03, 1]);
	const y = useTransform(scrollYProgress, [0, 0.45], [0, -40]);

	return (
		<div ref={containerRef} className="relative [perspective:1000px]">
			<motion.div style={{ y }} className="max-md:!transform-none">
				{titleComponent}
			</motion.div>
			<motion.div
				style={{ rotateX, scale }}
				className="mx-auto mt-14 max-w-5xl rounded-2xl border border-neutral-700 bg-neutral-900 p-2 shadow-2xl shadow-black max-md:!transform-none md:rounded-[28px] md:p-4"
			>
				{children}
			</motion.div>
		</div>
	);
};
