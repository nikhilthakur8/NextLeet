import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDebounceValue } from "usehooks-ts";
import { searchQuestions } from "../../api/insights";
import { DIFFICULTY_COLORS } from "../Sheet/difficulties";
import { Command, CommandInput, CommandItem, CommandList } from "../ui/command";

const SEARCH_DELAY = 200;
const PROBLEM_LINK = /problems?\/([\w-]+)/i;

const toSearch = (text) => (text.match(PROBLEM_LINK)?.[1] || text).trim();

export const QuestionSearch = () => {
	const navigate = useNavigate();
	const [text, setText] = useState("");
	const [query] = useDebounceValue(toSearch(text), SEARCH_DELAY);
	const [found, setFound] = useState(null);
	const [selected, setSelected] = useState("");
	const isOpen = text.trim() && found;

	useEffect(() => {
		if (!query) {
			setFound(null);
			return;
		}
		const controller = new AbortController();
		searchQuestions(query, controller.signal)
			.then((questions) => {
				setFound({ query, questions });
				setSelected(questions[0]?.titleSlug || "");
			})
			.catch(() => {
				if (!controller.signal.aborted) setFound({ query, failed: true });
			});
		return () => controller.abort();
	}, [query]);

	return (
		<Command
			shouldFilter={false}
			value={selected}
			onValueChange={setSelected}
			className="relative h-auto overflow-visible bg-transparent [&_[data-slot=command-input-wrapper]]:h-12 [&_[data-slot=command-input-wrapper]]:gap-3 [&_[data-slot=command-input-wrapper]]:rounded-full [&_[data-slot=command-input-wrapper]]:border [&_[data-slot=command-input-wrapper]]:border-neutral-800 [&_[data-slot=command-input-wrapper]]:bg-neutral-900 [&_[data-slot=command-input-wrapper]]:px-5 [&_[data-slot=command-input-wrapper]]:text-neutral-100 [&_[data-slot=command-input-wrapper]]:transition-colors [&_[data-slot=command-input-wrapper]]:focus-within:border-neutral-600"
		>
			<CommandInput
				value={text}
				onValueChange={setText}
				maxLength={200}
				aria-label="Search questions"
				placeholder="Name, number or LeetCode link"
				className="text-base md:text-sm"
			/>
			<CommandList
				className={
					isOpen
						? "absolute inset-x-0 top-full z-10 mt-2 max-h-96 rounded-xl border border-neutral-800 bg-neutral-950 p-1.5 shadow-2xl"
						: "hidden"
				}
			>
				{found?.failed && (
					<p className="p-3 text-sm text-neutral-400">
						Search didn&apos;t work. Please try again.
					</p>
				)}
				{found?.questions?.length === 0 && (
					<p className="p-3 text-sm text-neutral-400">
						No question matches “{found.query}”.
					</p>
				)}
				{found?.questions?.map(
					({ titleSlug, title, questionFrontendId, difficulty }) => (
						<CommandItem
							key={titleSlug}
							value={titleSlug}
							onSelect={() => navigate(`/problems/${titleSlug}`)}
							className="cursor-pointer justify-between gap-4 rounded-lg px-3 py-2.5 data-[selected=true]:bg-neutral-800 data-[selected=true]:text-neutral-100"
						>
							<span className="text-base text-neutral-100">
								{questionFrontendId}. {title}
							</span>
							<span className={DIFFICULTY_COLORS[difficulty]}>{difficulty}</span>
						</CommandItem>
					)
				)}
			</CommandList>
		</Command>
	);
};
