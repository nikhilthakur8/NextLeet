import { Link } from "react-router-dom";

const EXAMPLE_QUESTIONS = [
	{ id: 1, title: "Two Sum", acceptance: "58.3%", level: "Easy", frequency: 8 },
	{ id: 146, title: "LRU Cache", acceptance: "48.6%", level: "Med.", frequency: 7 },
	{ id: 56, title: "Merge Intervals", acceptance: "53.3%", level: "Med.", frequency: 6 },
	{ id: 49, title: "Group Anagrams", acceptance: "73.7%", level: "Med.", frequency: 6 },
	{ id: 20, title: "Valid Parentheses", acceptance: "45.6%", level: "Easy", frequency: 5 },
];

const LEVEL_COLORS = {
	Easy: "text-green-500",
	"Med.": "text-yellow-500",
	Hard: "text-red-500",
};

export const SheetPreview = ({ company }) => (
	<Link
		to={`/sheet/${company.slug}`}
		aria-label={`Open the ${company.name} question sheet`}
		className="block rounded-xl bg-neutral-950 p-4 text-left md:rounded-2xl md:p-7"
	>
		<div className="flex items-center gap-4">
			<img src={company.logo} alt="" className="size-11 rounded-lg bg-white md:size-14" />
			<div>
				<p className="text-lg font-semibold text-neutral-100 md:text-xl">{company.name}</p>
				<p className="text-sm text-neutral-400">
					{company.problems.toLocaleString("en-IN")}+ questions
				</p>
			</div>
			<p className="ml-auto hidden text-sm text-neutral-500 sm:block">
				How often it&apos;s asked
			</p>
		</div>
		<ul className="mt-5 divide-y divide-neutral-800/80 border-t border-neutral-800/80 md:mt-7">
			{EXAMPLE_QUESTIONS.map(({ id, title, acceptance, level, frequency }) => (
				<li key={id} className="flex items-center gap-4 py-3 text-sm md:py-4 md:text-base">
					<span className="hidden w-9 text-neutral-500 tabular-nums sm:block">{id}</span>
					<span className="min-w-0 flex-1 truncate text-neutral-200">{title}</span>
					<span className="hidden text-neutral-400 tabular-nums md:block">{acceptance}</span>
					<span className={`w-10 ${LEVEL_COLORS[level]}`}>{level}</span>
					<span className="flex gap-0.5" aria-hidden="true">
						{Array.from({ length: 8 }, (_, i) => (
							<span
								key={i}
								className={`h-3.5 w-0.5 rounded-full md:w-1 ${
									i < frequency ? "bg-green-500" : "bg-neutral-700"
								}`}
							/>
						))}
					</span>
				</li>
			))}
		</ul>
	</Link>
);
