import { Link } from "react-router-dom";
import { cn } from "../../service/utils";
import { STRIPED_ROW_STYLE } from "../Sheet/rowStyle";
import { Progress } from "../ui/progress";
import { Skeleton } from "../ui/skeleton";
import { Table, TableBody, TableCell, TableRow } from "../ui/table";

const SKELETON_COUNT = 4;

const formatCount = (count) => count.toLocaleString("en-IN");

const Row = ({ to, icon, name, done, total }) => (
	<TableRow
		className={cn("relative hover:[&>td]:bg-neutral-800", STRIPED_ROW_STYLE)}
	>
		<TableCell className="w-full py-3 pl-4 whitespace-normal">
			<Link
				to={to}
				className="flex items-center gap-3 text-base font-medium text-neutral-100 after:absolute after:inset-0"
			>
				{icon}
				{name}
			</Link>
		</TableCell>
		<TableCell className="hidden w-40 pr-6 sm:table-cell">
			<Progress
				value={total ? (done / total) * 100 : 0}
				aria-label={`${name} progress`}
				className="h-1 w-40 bg-neutral-800 [&>[data-slot=progress-indicator]]:bg-green-500"
			/>
		</TableCell>
		<TableCell className="pr-4 text-right sm:min-w-32 text-neutral-400 tabular-nums">
			<span className="text-neutral-100">{formatCount(done)}</span> of{" "}
			{formatCount(total)}
		</TableCell>
	</TableRow>
);

export const RowSkeletons = () => (
	<div className="space-y-2">
		{Array.from({ length: SKELETON_COUNT }, (_, index) => (
			<Skeleton key={index} className="h-12 rounded-lg bg-neutral-900" />
		))}
	</div>
);

export const ProgressRows = ({ rows }) => (
	<Table>
		<TableBody>
			{rows.map((row) => (
				<Row key={row.to} {...row} />
			))}
		</TableBody>
	</Table>
);
