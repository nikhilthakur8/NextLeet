import { Link } from "react-router-dom";
import { cn } from "../../service/utils";
import { DIFFICULTY_COLORS } from "../Sheet/difficulties";
import { STRIPED_ROW_STYLE } from "../Sheet/rowStyle";
import { Table, TableBody, TableCell, TableRow } from "../ui/table";
import { getDaysAgo } from "./activity";
import { RowSkeletons } from "./ProgressRows";
import { Section } from "./Section";

const Row = ({ question }) => {
	const { title, titleSlug, questionFrontendId, difficulty, solvedAt } =
		question;
	return (
		<TableRow
			className={cn("relative hover:[&>td]:bg-neutral-800", STRIPED_ROW_STYLE)}
		>
			<TableCell className="w-full py-3 pl-4 text-base whitespace-normal">
				<Link
					to={`/problems/${titleSlug}`}
					className="font-medium text-neutral-100 after:absolute after:inset-0"
				>
					{questionFrontendId}. {title}
				</Link>
			</TableCell>
			<TableCell
				className={cn("hidden pr-10 sm:table-cell", DIFFICULTY_COLORS[difficulty])}
			>
				{difficulty}
			</TableCell>
			<TableCell className="pr-4 text-right text-neutral-400 tabular-nums">
				{getDaysAgo(solvedAt)}
			</TableCell>
		</TableRow>
	);
};

export const RecentlySolved = ({ questions }) => (
	<Section title="Recently solved">
		{!questions && <RowSkeletons />}
		{questions?.length === 0 && (
			<p className="rounded-lg bg-neutral-900 p-5 text-neutral-400">
				Tick a question on a company sheet or import from LeetCode, and it
				shows up here.
			</p>
		)}
		{questions?.length > 0 && (
			<Table>
				<TableBody>
					{questions.map((question) => (
						<Row key={question.titleSlug} question={question} />
					))}
				</TableBody>
			</Table>
		)}
	</Section>
);
