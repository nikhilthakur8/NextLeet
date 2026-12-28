import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMostAsked } from "../../api/insights";
import { cn } from "../../service/utils";
import { DIFFICULTY_COLORS } from "../Sheet/difficulties";
import { STRIPED_ROW_STYLE } from "../Sheet/rowStyle";
import { Skeleton } from "../ui/skeleton";
import { Table, TableBody, TableCell, TableRow } from "../ui/table";

const ROW_COUNT = 10;

const RowSkeletons = () =>
	Array.from({ length: ROW_COUNT }, (_, index) => (
		<TableRow key={index} className={STRIPED_ROW_STYLE}>
			<TableCell className="w-full py-3 pl-4">
				<Skeleton className="my-1 h-4 w-3/5 bg-neutral-800" />
			</TableCell>
			<TableCell className="hidden pr-6 sm:table-cell">
				<Skeleton className="h-4 w-12 bg-neutral-800" />
			</TableCell>
			<TableCell className="pr-4">
				<Skeleton className="ml-auto h-4 w-20 bg-neutral-800" />
			</TableCell>
		</TableRow>
	));

const Row = ({ question }) => {
	const { title, titleSlug, questionFrontendId, difficulty, companyCount } =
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
				<p className={cn("mt-1 text-sm sm:hidden", DIFFICULTY_COLORS[difficulty])}>
					{difficulty}
				</p>
			</TableCell>
			<TableCell
				className={cn("hidden pr-6 sm:table-cell", DIFFICULTY_COLORS[difficulty])}
			>
				{difficulty}
			</TableCell>
			<TableCell className="pr-4 text-right text-neutral-400 tabular-nums">
				{companyCount} companies
			</TableCell>
		</TableRow>
	);
};

export const MostAsked = () => {
	const [questions, setQuestions] = useState(null);
	const [failed, setFailed] = useState(false);

	useEffect(() => {
		getMostAsked()
			.then(setQuestions)
			.catch(() => setFailed(true));
	}, []);

	if (failed) return null;
	return (
		<section>
			<h2 className="mb-3 px-4 text-sm text-neutral-400">
				Asked by the most companies
			</h2>
			<Table>
				<TableBody>
					{questions ? (
						questions.map((question) => (
							<Row key={question.titleSlug} question={question} />
						))
					) : (
						<RowSkeletons />
					)}
				</TableBody>
			</Table>
		</section>
	);
};
