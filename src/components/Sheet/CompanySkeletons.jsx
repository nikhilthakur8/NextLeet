import { Skeleton } from "../ui/skeleton";

const CARD_COUNT = 12;

export const CompanySkeletons = () =>
	Array.from({ length: CARD_COUNT }, (_, index) => (
		<li
			key={index}
			className="flex items-center gap-4 rounded-2xl border border-neutral-800 bg-neutral-950 p-4"
		>
			<Skeleton className="size-11 rounded-lg bg-neutral-800" />
			<div>
				<Skeleton className="my-1 h-4 w-28 bg-neutral-800" />
				<Skeleton className="mt-2 mb-1 h-3 w-20 bg-neutral-800" />
			</div>
		</li>
	));
