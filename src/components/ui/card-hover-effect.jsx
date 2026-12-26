import { useState } from "react";
// eslint-disable-next-line no-unused-vars -- the rule misses <motion.span>
import { AnimatePresence, motion } from "motion/react";

// Based on Aceternity UI "Card Hover Effect": a background slides to the card
// under the mouse. Every item needs a "key"; renderItem returns its card.
export function HoverEffect({ items, renderItem, className = "" }) {
	const [hovered, setHovered] = useState(null);

	return (
		<div className={`-m-2 grid ${className}`}>
			{items.map((item) => (
				<div
					key={item.key}
					className="relative p-2"
					onMouseEnter={() => setHovered(item.key)}
					onMouseLeave={() => setHovered(null)}
				>
					<AnimatePresence>
						{hovered === item.key && (
							<motion.span
								layoutId="hoverBackground"
								className="absolute inset-0 rounded-2xl bg-neutral-800"
								initial={{ opacity: 0 }}
								animate={{ opacity: 1, transition: { duration: 0.15 } }}
								exit={{ opacity: 0, transition: { duration: 0.15, delay: 0.2 } }}
							/>
						)}
					</AnimatePresence>
					{renderItem(item)}
				</div>
			))}
		</div>
	);
}
