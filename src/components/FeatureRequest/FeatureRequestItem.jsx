import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "../ui/button";

const VOTE_STYLE =
	"size-9 cursor-pointer text-neutral-400 hover:bg-neutral-800 hover:text-neutral-100 dark:hover:bg-neutral-800";
const DATE_FORMAT = { day: "numeric", month: "short", year: "numeric" };

export const FeatureRequestItem = ({ request, onVote }) => {
	const { _id, title, description, createdAt, upvote, downvote } = request;
	const [voting, setVoting] = useState(false);

	const vote = async (value) => {
		setVoting(true);
		await onVote(_id, value);
		setVoting(false);
	};

	return (
		<li className="flex gap-4 py-6 sm:gap-6">
			<div className="flex h-fit shrink-0 flex-col items-center rounded-lg border border-neutral-800 bg-neutral-950">
				<Button
					variant="ghost"
					size="icon"
					disabled={voting}
					onClick={() => vote(1)}
					aria-label={`Vote up: ${title}`}
					className={VOTE_STYLE}
				>
					<ChevronUp className="size-5" />
				</Button>
				<span className="text-base font-semibold text-neutral-100 tabular-nums">
					{upvote - downvote}
				</span>
				<Button
					variant="ghost"
					size="icon"
					disabled={voting}
					onClick={() => vote(-1)}
					aria-label={`Vote down: ${title}`}
					className={VOTE_STYLE}
				>
					<ChevronDown className="size-5" />
				</Button>
			</div>
			<div className="min-w-0">
				<h2 className="text-lg font-semibold break-words text-neutral-100">
					{title}
				</h2>
				<p className="mt-1 text-base break-words whitespace-pre-line text-neutral-400">
					{description.trim()}
				</p>
				<time
					dateTime={createdAt}
					className="mt-2 block text-sm text-neutral-500"
				>
					{new Date(createdAt).toLocaleDateString("en-IN", DATE_FORMAT)}
				</time>
			</div>
		</li>
	);
};
