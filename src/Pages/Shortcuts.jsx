import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Lock } from "lucide-react";
import { BackgroundRipple } from "../components/ui/background-ripple";

const ROTATE_DELAY = 2500; // ms

const SHORTCUTS = [
	{
		title: "Open a question by its number",
		text: "Add the number, and you land on that LeetCode question.",
		path: "132",
		matches: /^\d+$/,
		result: (path) => `Opens LeetCode question ${path}`,
	},
	{
		title: "Problem of the Day",
		text: "Go straight to today's LeetCode challenge.",
		path: "potd",
		matches: /^potd$/i,
		result: () => "Opens today's LeetCode challenge",
	},
	{
		title: "See who asks a question",
		text: "On any LeetCode question, change leetcode to nextleet in the address.",
		path: "problems/two-sum",
		matches: /^problems\/[\w-]+/,
		result: () => "Shows which companies ask this question",
		pro: true,
	},
];

export const Shortcuts = () => {
	const [path, setPath] = useState("");
	const inputRef = useRef(null);
	const active = SHORTCUTS.find(({ matches }) => matches.test(path));

	useEffect(() => {
		document.title = "Shortcuts | NextLeet";
		window.scrollTo(0, 0);
	}, []);

	const handleSubmit = (e) => {
		e.preventDefault();
		if (active) window.open(`/${path}`, "_blank", "noreferrer");
	};

	const tryShortcut = (shortcut) => {
		setPath(shortcut.path);
		inputRef.current.focus();
	};

	let hint = "Type a shortcut, or paste a LeetCode link";
	if (active) hint = active.result(path);
	else if (path) hint = "Try a question number, potd, or a LeetCode link";

	return (
		<div className="relative min-h-svh overflow-hidden px-5 pt-32 pb-24 text-neutral-300 md:pt-44">
			<BackgroundRipple />
			<div className="pointer-events-none relative mx-auto max-w-3xl *:pointer-events-auto">
				<header className="pointer-events-none! text-center">
					<h1 className="text-4xl font-bold text-neutral-100 md:text-6xl">
						Skip the search
					</h1>
					<p className="mt-4 text-neutral-400 md:text-lg">
						Three shortcuts for your address bar. Try them here.
					</p>
				</header>

				<form
					onSubmit={handleSubmit}
					className="mt-10 flex h-14 items-center rounded-full border border-neutral-700 bg-neutral-900 pr-2 pl-5 font-mono text-sm transition-colors focus-within:border-neutral-500 md:h-16 md:text-lg"
				>
					<Lock className="mr-3 size-4 shrink-0 text-neutral-500 max-md:hidden" />
					<label htmlFor="shortcut" className="text-neutral-500">
						nextleet.com/
					</label>
					<div className="relative h-full min-w-0 flex-1">
						<input
							id="shortcut"
							ref={inputRef}
							value={path}
							onChange={(e) => setPath(toPath(e.target.value))}
							autoComplete="off"
							autoCapitalize="none"
							spellCheck={false}
							className="size-full bg-transparent text-neutral-100 outline-none"
						/>
						{!path && <Placeholder />}
					</div>
					<button
						disabled={!active}
						aria-label="Open"
						className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-green-600 text-white transition-colors hover:bg-green-500 disabled:cursor-not-allowed disabled:bg-neutral-800 disabled:text-neutral-500 md:size-12"
					>
						<ArrowRight className="size-5" />
					</button>
				</form>
				<p
					role="status"
					className={`mt-4 text-center text-sm ${active ? "text-green-400" : "text-neutral-500"}`}
				>
					{hint}
				</p>

				<ul className="mt-14 divide-y divide-neutral-800 rounded-2xl border border-neutral-800 bg-neutral-950">
					{SHORTCUTS.map((shortcut) => (
						<li key={shortcut.path}>
							<button
								onClick={() => tryShortcut(shortcut)}
								className="group flex w-full cursor-pointer flex-col gap-3 p-5 text-left md:flex-row md:items-center md:justify-between"
							>
								<span>
									<span className="flex items-center gap-2 font-semibold text-neutral-100">
										{shortcut.title}
										{shortcut.pro && (
											<span className="rounded-full bg-yellow-400/10 px-2 py-0.5 text-xs font-medium text-yellow-400">
												Pro
											</span>
										)}
									</span>
									<span className="mt-1 block text-sm text-neutral-400">
										{shortcut.text}
									</span>
								</span>
								<code
									className={`w-fit shrink-0 rounded-lg border px-3 py-1.5 text-sm transition-colors ${
										shortcut === active
											? "border-green-500/50 text-green-400"
											: "border-neutral-800 text-neutral-300 group-hover:border-neutral-600"
									}`}
								>
									/{shortcut.path}
								</code>
							</button>
						</li>
					))}
				</ul>
			</div>
		</div>
	);
};

// A pasted link keeps only the part after the domain.
const toPath = (text) =>
	text
		.trim()
		.replace(/^(https?:\/\/)?(www\.)?(leetcode|nextleet)\.com/i, "")
		.replace(/^\/+/, "");

// Based on Aceternity UI "Placeholders And Vanish Input".
function Placeholder() {
	const [index, setIndex] = useState(0);

	useEffect(() => {
		const timer = setInterval(
			() => setIndex((i) => (i + 1) % SHORTCUTS.length),
			ROTATE_DELAY
		);
		return () => clearInterval(timer);
	}, []);

	return (
		<div className="pointer-events-none absolute inset-0 flex items-center">
			<AnimatePresence mode="wait" initial={false}>
				<motion.span
					key={index}
					className="truncate text-neutral-600"
					initial={{ opacity: 0, y: 8 }}
					animate={{ opacity: 1, y: 0 }}
					exit={{ opacity: 0, y: -8 }}
					transition={{ duration: 0.2 }}
				>
					{SHORTCUTS[index].path}
				</motion.span>
			</AnimatePresence>
		</div>
	);
}
