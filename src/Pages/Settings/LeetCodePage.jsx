import { Link } from "react-router-dom";
import { ImportCard } from "../../components/LeetCodeSync/ImportCard";

export default function LeetCodePage() {
	return (
		<div className="max-w-lg">
			<h2 className="text-lg font-semibold text-neutral-100">
				Import your solved questions
			</h2>
			<p className="mt-1 mb-4 text-neutral-400">
				Questions you solved on LeetCode get ticked on your company sheets. It
				works on a computer.
			</p>
			<ImportCard />
			<p className="mt-4 text-sm text-neutral-400">
				First time?{" "}
				<Link to="/docs/leetcode-sync" className="text-neutral-200 underline">
					Set up the extension
				</Link>
			</p>
		</div>
	);
}
