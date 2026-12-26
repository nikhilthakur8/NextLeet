import { useEffect, useRef, useState } from "react";
// eslint-disable-next-line no-unused-vars -- the rule misses <motion.p>
import { AnimatePresence, motion } from "motion/react";
import { Search, X } from "lucide-react";

const ROTATE_DELAY = 3000; // ms

// Based on Aceternity UI's Placeholders And Vanish Input, without the vanish
// effect: that clears the text on Enter, but this search filters as you type.
export function SearchBar({ value, onChange, examples }) {
	const placeholders = [
		"Search chapters and topics",
		...examples.map((example) => `Try “${example}”`),
	];
	const count = placeholders.length;
	const [index, setIndex] = useState(0);
	const inputRef = useRef(null);

	useEffect(() => {
		if (value) return;
		const timer = setInterval(
			() => setIndex((prev) => (prev + 1) % count),
			ROTATE_DELAY
		);
		return () => clearInterval(timer);
	}, [value, count]);

	const clear = () => {
		onChange("");
		inputRef.current.focus();
	};

	return (
		<div className="relative h-10 w-full shrink-0 rounded-full md:w-auto md:flex-1 md:shrink border border-neutral-800 bg-neutral-900 transition-colors focus-within:border-neutral-600">
			<Search className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-neutral-500" />
			<input
				ref={inputRef}
				value={value}
				onChange={(event) => onChange(event.target.value)}
				aria-label="Search chapters and topics"
				className="size-full rounded-full bg-transparent pr-12 pl-11 text-base text-neutral-100 md:text-sm outline-none"
			/>
			{value ? (
				<button
					onClick={clear}
					aria-label="Clear search"
					className="absolute top-1/2 right-1.5 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-neutral-100"
				>
					<X className="size-4" />
				</button>
			) : (
				<div className="pointer-events-none absolute inset-0 flex items-center pr-4 pl-11">
					<AnimatePresence mode="wait">
						<motion.p
							key={index}
							initial={{ y: 5, opacity: 0 }}
							animate={{ y: 0, opacity: 1 }}
							exit={{ y: -15, opacity: 0 }}
							transition={{ duration: 0.3, ease: "linear" }}
							className="truncate text-neutral-500 md:text-sm"
						>
							{placeholders[index]}
						</motion.p>
					</AnimatePresence>
				</div>
			)}
		</div>
	);
}
