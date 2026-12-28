import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { CircleCheck, LoaderCircle } from "lucide-react";
import { useUserContext } from "../../context/context";
import { saveInBatches } from "../Sheet/saveInBatches";
import { Button } from "../ui/button";
import { readSolvedQuestions } from "./extension";

const PRIMARY_STYLE =
	"h-10 cursor-pointer rounded-lg bg-neutral-100 px-5 font-medium text-black hover:bg-neutral-300";
const ERRORS = {
	"not-installed":
		"We can’t find the extension. Install it in this browser, then refresh this page.",
	"signed-out": "You’re not signed in to LeetCode. Sign in there, then try again.",
	failed: "LeetCode didn’t give us your list. Please try again in a minute.",
	"not-saved": "Couldn’t save your questions. Please try again.",
};

const countQuestions = (count) =>
	`${count.toLocaleString()} solved ${count === 1 ? "question" : "questions"}`;

export const ImportCard = () => {
	const { userData } = useUserContext();
	const { pathname } = useLocation();
	const [busyText, setBusyText] = useState("");
	const [error, setError] = useState("");
	const [found, setFound] = useState(null);
	const [importedCount, setImportedCount] = useState(null);

	const find = async () => {
		setError("");
		setBusyText("Reading your LeetCode list");
		const response = await readSolvedQuestions();
		setBusyText("");
		if (response.error) setError(response.error);
		else setFound(response);
	};

	const save = async () => {
		setError("");
		setBusyText("Saving");
		try {
			setImportedCount(
				await saveInBatches(
					found.solved.map((titleSlug) => ({
						titleSlug,
						isSolved: true,
						solvedAt: found.dates?.[titleSlug],
					}))
				)
			);
		} catch {
			setError("not-saved");
		} finally {
			setBusyText("");
		}
	};

	const renderContent = () => {
		if (!userData)
			return (
				<>
					<p>Log in to NextLeet first, so we know where to save them.</p>
					<Button asChild className={PRIMARY_STYLE}>
						<Link to={`/login?redirect_uri=${encodeURIComponent(pathname)}`}>
							Log in
						</Link>
					</Button>
				</>
			);
		if (importedCount !== null)
			return (
				<>
					<p className="flex items-center gap-2 text-neutral-100">
						<CircleCheck className="size-5 shrink-0 text-green-500" />
						{countQuestions(importedCount)} imported.
					</p>
					<Button asChild className={PRIMARY_STYLE}>
						<Link to="/search/sheet">See your company sheets</Link>
					</Button>
				</>
			);
		if (busyText)
			return (
				<p role="status" className="flex h-10 items-center gap-2">
					<LoaderCircle className="size-4 animate-spin" />
					{busyText}…
				</p>
			);
		if (found?.solved.length === 0)
			return (
				<p>
					LeetCode user <span className="text-neutral-100">{found.username}</span>{" "}
					has no solved questions yet.
				</p>
			);
		if (found)
			return (
				<>
					<p>
						Import{" "}
						<span className="text-neutral-100">
							{countQuestions(found.solved.length)}
						</span>{" "}
						from LeetCode user{" "}
						<span className="text-neutral-100">{found.username}</span>?
					</p>
					<div className="flex gap-2">
						<Button onClick={save} className={PRIMARY_STYLE}>
							Import
						</Button>
						<Button
							variant="ghost"
							onClick={() => setFound(null)}
							className="h-10 cursor-pointer rounded-lg font-normal text-neutral-400 hover:bg-neutral-900 hover:text-neutral-100 dark:hover:bg-neutral-900"
						>
							Cancel
						</Button>
					</div>
				</>
			);
		return (
			<Button onClick={find} className={PRIMARY_STYLE}>
				Import from LeetCode
			</Button>
		);
	};

	return (
		<div className="flex flex-col items-start gap-4 rounded-xl border border-neutral-800 bg-neutral-950 p-5">
			{renderContent()}
			{error && (
				<p role="alert" className="text-sm text-red-400">
					{ERRORS[error] || ERRORS.failed}
				</p>
			)}
		</div>
	);
};
