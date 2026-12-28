import { useEffect } from "react";
import { MostAsked } from "../../components/Insights/MostAsked";
import { QuestionSearch } from "../../components/Insights/QuestionSearch";

export default function Insights() {
	useEffect(() => {
		document.title = "Question Insights | NextLeet";
		window.scrollTo(0, 0);
	}, []);

	return (
		<div className="mx-auto min-h-svh w-full max-w-3xl px-5 pt-28 pb-20 text-neutral-300 md:pt-36">
			<div className="text-center">
				<h1 className="text-3xl font-bold text-balance text-neutral-100 md:text-5xl">
					Who asks this question?
				</h1>
				<p className="mt-3 hidden text-lg text-neutral-400 md:block">
					See which companies ask it, how often and how recently.
				</p>
			</div>
			<div className="mt-8">
				<QuestionSearch />
				<p className="mt-3 hidden text-center text-sm text-neutral-500 md:block">
					On LeetCode? Change <span className="text-neutral-300">leetcode</span>{" "}
					to <span className="text-neutral-300">nextleet</span> in the link to
					land here.
				</p>
			</div>
			<div className="mt-12">
				<MostAsked />
			</div>
		</div>
	);
}
