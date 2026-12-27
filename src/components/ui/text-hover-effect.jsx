import { useRef, useState } from "react";
import { motion } from "motion/react";

const textProps = {
	x: "50%",
	y: "54%",
	textAnchor: "middle",
	dominantBaseline: "middle",
	className: "fill-transparent font-[helvetica] text-7xl font-bold [stroke-width:1] md:[stroke-width:0.5]",
};

export const TextHoverEffect = ({ text }) => {
	const svgRef = useRef(null);
	const [hovered, setHovered] = useState(false);
	const [center, setCenter] = useState({ cx: "50%", cy: "50%" });

	const followMouse = (e) => {
		const { left, top, width, height } =
			svgRef.current.getBoundingClientRect();
		setCenter({
			cx: `${((e.clientX - left) / width) * 100}%`,
			cy: `${((e.clientY - top) / height) * 100}%`,
		});
	};

	return (
		<svg
			ref={svgRef}
			viewBox="0 0 400 80"
			aria-hidden="true"
			onMouseEnter={() => setHovered(true)}
			onMouseLeave={() => setHovered(false)}
			onMouseMove={followMouse}
			className="w-full select-none"
		>
			<defs>
				<linearGradient id="hover-text-colors">
					<stop offset="0%" stopColor="#eab308" />
					<stop offset="25%" stopColor="#ef4444" />
					<stop offset="50%" stopColor="#3b82f6" />
					<stop offset="75%" stopColor="#06b6d4" />
					<stop offset="100%" stopColor="#8b5cf6" />
				</linearGradient>
				<radialGradient
					id="hover-text-reveal"
					gradientUnits="userSpaceOnUse"
					r="20%"
					{...center}
				>
					<stop offset="0%" stopColor="white" />
					<stop offset="100%" stopColor="black" />
				</radialGradient>
				<mask id="hover-text-mask">
					<rect width="100%" height="100%" fill="url(#hover-text-reveal)" />
				</mask>
			</defs>
			<motion.text
				{...textProps}
				stroke="#525252"
				initial={{ strokeDashoffset: 1000, strokeDasharray: 1000 }}
				whileInView={{ strokeDashoffset: 0 }}
				viewport={{ once: true }}
				transition={{ duration: 3, ease: "easeInOut" }}
			>
				{text}
			</motion.text>
			<text
				{...textProps}
				stroke="url(#hover-text-colors)"
				mask="url(#hover-text-mask)"
				style={{ opacity: hovered ? 1 : 0, transition: "opacity 0.3s" }}
			>
				{text}
			</text>
		</svg>
	);
};
