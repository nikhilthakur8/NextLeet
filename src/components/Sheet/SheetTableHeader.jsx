import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "../../service/utils";
import { Button } from "../ui/button";
import { TableHead, TableHeader, TableRow } from "../ui/table";
import { toSortParams } from "./sorts";

const ARROWS = [
	{ order: "asc", Icon: ChevronUp },
	{ order: "desc", Icon: ChevronDown },
];
const ARIA_SORT = { asc: "ascending", desc: "descending" };

const SortableHead = ({ label, name, firstOrder, sort, onSort, className }) => {
	const { sortBy, order } = toSortParams(sort);
	const active = sortBy === name;
	const nextOrder = active ? (order === "asc" ? "desc" : "asc") : firstOrder;

	return (
		<TableHead
			aria-sort={active ? ARIA_SORT[order] : undefined}
			className={className}
		>
			<Button
				variant="ghost"
				onClick={() => onSort({ sortBy: name, order: nextOrder })}
				aria-label={`Sort by ${label}`}
				className={cn(
					"h-auto cursor-pointer gap-1 p-0 text-xs font-normal text-neutral-400 hover:bg-transparent hover:text-neutral-100 dark:hover:bg-transparent",
					active && "text-neutral-100"
				)}
			>
				{label}
				<span className="flex flex-col">
					{ARROWS.map(({ order: arrowOrder, Icon }) => (
						<Icon
							key={arrowOrder}
							strokeWidth={3}
							className={cn(
								"-my-0.5 size-3",
								active && order === arrowOrder
									? "text-yellow-500"
									: "text-neutral-600"
							)}
						/>
					))}
				</span>
			</Button>
		</TableHead>
	);
};

export const SheetTableHeader = ({ sort, onSort }) => {
	const sorting = { sort, onSort };

	return (
		<TableHeader className="hidden md:table-header-group">
			<TableRow className="border-neutral-800 hover:bg-transparent">
				<TableHead className="pl-5">
					<span className="sr-only">Solved</span>
				</TableHead>
				<SortableHead label="No." name="questionId" firstOrder="asc" {...sorting} />
				<TableHead className="w-full text-xs font-normal text-neutral-400">
					Question
				</TableHead>
				<SortableHead
					label="Last asked"
					name="lastAsked"
					firstOrder="desc"
					className="hidden lg:table-cell"
					{...sorting}
				/>
				<SortableHead label="Acceptance" name="acceptance" firstOrder="desc" {...sorting} />
				<SortableHead label="Difficulty" name="difficulty" firstOrder="asc" {...sorting} />
				<TableHead className="text-center text-xs font-normal text-neutral-400">
					Notes
				</TableHead>
				<SortableHead
					label="How often"
					name="frequency"
					firstOrder="desc"
					className="pr-5 text-right"
					{...sorting}
				/>
			</TableRow>
		</TableHeader>
	);
};
