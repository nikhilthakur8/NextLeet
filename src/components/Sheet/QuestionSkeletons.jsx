import { Skeleton } from "../ui/skeleton";
import { TableCell, TableRow } from "../ui/table";

const ROW_COUNT = 12;

export const QuestionSkeletons = () =>
	Array.from({ length: ROW_COUNT }, (_, index) => (
		<TableRow key={index} className="border-0 hover:bg-transparent [&>td:first-child]:rounded-l-lg [&>td:last-child]:rounded-r-lg odd:[&>td]:bg-neutral-900">
			<TableCell className="py-2.5 pl-3 md:pr-3 md:pl-4">
				<Skeleton className="size-5 rounded-full bg-neutral-800" />
			</TableCell>
			<TableCell className="w-full py-2.5 pl-3 md:py-3 md:pl-2">
				<Skeleton className="my-1 h-4 w-3/5 bg-neutral-800" />
				<Skeleton className="mt-3 h-3 w-24 bg-neutral-800 md:hidden" />
			</TableCell>
			<TableCell className="hidden pr-6 xl:table-cell">
				<Skeleton className="h-4 w-20 bg-neutral-800" />
			</TableCell>
			<TableCell className="hidden pr-6 md:table-cell">
				<Skeleton className="h-4 w-10 bg-neutral-800" />
			</TableCell>
			<TableCell className="hidden pr-6 md:table-cell">
				<Skeleton className="h-4 w-12 bg-neutral-800" />
			</TableCell>
			<TableCell className="px-0 py-0 md:px-2">
				<Skeleton className="mx-auto size-4 bg-neutral-800" />
			</TableCell>
			<TableCell className="pr-3 md:pr-4">
				<Skeleton className="ml-auto h-3.5 w-9 bg-neutral-800" />
			</TableCell>
		</TableRow>
	));
