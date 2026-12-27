import { Skeleton } from "../ui/skeleton";
import { TableCell, TableRow } from "../ui/table";

const ROW_COUNT = 10;

export const QuestionSkeletons = () =>
	Array.from({ length: ROW_COUNT }, (_, index) => (
		<TableRow key={index} className="border-neutral-800/80 hover:bg-transparent">
			<TableCell className="py-3 pl-3 md:pr-3 md:pl-5">
				<Skeleton className="size-5 rounded-full bg-neutral-800" />
			</TableCell>
			<TableCell className="hidden pr-4 md:table-cell">
				<Skeleton className="h-4 w-8 bg-neutral-800" />
			</TableCell>
			<TableCell className="w-full py-3 pl-3 md:pl-2">
				<Skeleton className="my-1 h-4 w-3/5 bg-neutral-800" />
				<Skeleton className="mt-3 h-3 w-24 bg-neutral-800 md:hidden" />
			</TableCell>
			<TableCell className="hidden pr-8 lg:table-cell">
				<Skeleton className="h-4 w-20 bg-neutral-800" />
			</TableCell>
			<TableCell className="hidden pr-6 md:table-cell">
				<Skeleton className="h-4 w-10 bg-neutral-800" />
			</TableCell>
			<TableCell className="hidden pr-6 md:table-cell">
				<Skeleton className="h-4 w-9 bg-neutral-800" />
			</TableCell>
			<TableCell className="px-0 md:px-2">
				<Skeleton className="mx-auto my-2 size-4 bg-neutral-800" />
			</TableCell>
			<TableCell className="pr-3 md:pr-5">
				<Skeleton className="ml-auto h-3.5 w-9 bg-neutral-800" />
			</TableCell>
		</TableRow>
	));
