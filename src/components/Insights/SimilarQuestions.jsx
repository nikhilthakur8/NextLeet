import { useState } from "react";
import { Link } from "react-router-dom";
import { cn } from "../../service/utils";
import { DIFFICULTY_COLORS } from "../Sheet/difficulties";
import { Button } from "../ui/button";

const FIRST_COUNT = 6;

export const SimilarQuestions = ({ questions }) => {
	const [showAll, setShowAll] = useState(false);
	const visible = showAll ? questions : questions.slice(0, FIRST_COUNT);

	return (
		<section className="rounded-xl border border-neutral-800 bg-neutral-950 p-5">
			<h2 className="text-sm text-neutral-400">Similar questions</h2>
			<ul className="mt-3 space-y-3">
				{visible.map(({ title, titleSlug, difficulty }) => (
					<li key={titleSlug} className="flex justify-between gap-4 text-sm">
						<Link
							to={`/problems/${titleSlug}`}
							className="text-neutral-100 hover:underline"
						>
							{title}
						</Link>
						<span className={cn("shrink-0", DIFFICULTY_COLORS[difficulty])}>
							{difficulty}
						</span>
					</li>
				))}
			</ul>
			{questions.length > FIRST_COUNT && (
				<Button
					variant="link"
					onClick={() => setShowAll((prev) => !prev)}
					className="mt-4 h-auto cursor-pointer p-0 font-normal text-neutral-400 hover:text-neutral-100 hover:no-underline"
				>
					{showAll ? "Show less" : `Show all ${questions.length}`}
				</Button>
			)}
		</section>
	);
};
