import { BentoGrid, BentoGridItem } from "../ui/bento-grid";
import { COMPANIES } from "./companies";
import { SUBJECTS } from "../../content/subjects";

const LearnHeader = () => (
	<ul className="flex flex-wrap gap-2">
		{SUBJECTS.map(({ slug, title }) => (
			<li
				key={slug}
				className="rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm text-neutral-200"
			>
				{title}
			</li>
		))}
	</ul>
);

const InsightsHeader = () => (
	<div>
		<p className="text-sm text-neutral-400">
			<span className="font-medium text-neutral-100">Two Sum</span> was asked by
			115 companies
		</p>
		<div className="mt-3 flex -space-x-2">
			{COMPANIES.slice(0, 6).map(({ slug, logo }) => (
				<img
					key={slug}
					src={logo}
					alt=""
					loading="lazy"
					className="size-10 rounded-full border-2 border-neutral-950 bg-white"
				/>
			))}
		</div>
	</div>
);

const ProgressHeader = () => (
	<div>
		<div className="flex justify-between text-sm">
			<span className="text-neutral-100">Amazon</span>
			<span className="text-neutral-400 tabular-nums">84 solved</span>
		</div>
		<div className="mt-3 h-2 rounded-full bg-neutral-800">
			<div className="h-full w-1/3 rounded-full bg-yellow-500" />
		</div>
	</div>
);

const AnalyzerHeader = () => (
	<div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
		<pre className="overflow-x-auto rounded-lg bg-neutral-900 p-4 text-xs leading-relaxed text-neutral-300">
			{`for (int i = 0; i < n; i++)
  if (seen.count(target - a[i]))
    return true;
  else seen.insert(a[i]);`}
		</pre>
		<dl className="flex gap-6 text-sm sm:flex-col sm:gap-3">
			<div>
				<dt className="text-neutral-500">Time</dt>
				<dd className="font-mono text-green-500">O(n)</dd>
			</div>
			<div>
				<dt className="text-neutral-500">Space</dt>
				<dd className="font-mono text-yellow-500">O(n)</dd>
			</div>
		</dl>
	</div>
);

export const Features = () => (
	<section className="mx-auto max-w-6xl px-5">
		<h2 className="text-center text-3xl font-bold tracking-tight text-neutral-100 md:text-4xl">
			Everything for the interview in one place
		</h2>
		<BentoGrid className="mt-10">
			<BentoGridItem
				className="md:col-span-2"
				to="/learn"
				title="Learn CS concepts"
				description="Short notes for the theory round, with the questions interviewers ask."
				header={<LearnHeader />}
			/>
			<BentoGridItem
				to="/insights"
				title="Question insights"
				description="See which companies asked a question before you spend time on it."
				header={<InsightsHeader />}
			/>
			<BentoGridItem
				to="/search/sheet"
				title="Company sheets"
				description="Tick off questions and see how far you've got for each company."
				header={<ProgressHeader />}
			/>
			<BentoGridItem
				className="md:col-span-2"
				to="/analyze"
				title="Code Analyzer"
				description="Paste your solution and get its time and space complexity."
				header={<AnalyzerHeader />}
			/>
		</BentoGrid>
	</section>
);
