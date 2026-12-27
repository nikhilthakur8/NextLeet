import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Search, X } from "lucide-react";
import { cn } from "../service/utils";
import { Button } from "./ui/button";
import { Input } from "./ui/text-input";

const ROTATE_DELAY = 3000;

export function SearchBar({ value, onChange, label, examples, className }) {
	const placeholders = [
		label,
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
		<div
			className={cn(
				"relative h-10 w-full shrink-0 rounded-full border border-neutral-800 bg-neutral-900 transition-colors focus-within:border-neutral-600 md:w-auto md:flex-1 md:shrink",
				className
			)}
		>
			<Search className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-neutral-500" />
			<Input
				ref={inputRef}
				value={value}
				onChange={(event) => onChange(event.target.value)}
				aria-label={label}
				maxLength={100}
				className="h-full rounded-full border-0 pr-12 pl-11 text-neutral-100 shadow-none focus-visible:ring-0 dark:bg-transparent"
			/>
			{value ? (
				<Button
					variant="ghost"
					size="icon"
					onClick={clear}
					aria-label="Clear search"
					className="absolute top-1/2 right-1.5 size-7 -translate-y-1/2 cursor-pointer rounded-full text-neutral-400 hover:bg-neutral-800 hover:text-neutral-100 dark:hover:bg-neutral-800"
				>
					<X className="size-4" />
				</Button>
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
