import { Skeleton } from "../ui/skeleton";

const CARD_COUNT = 9;

export const BuddySkeletons = () =>
	Array.from({ length: CARD_COUNT }, (_, index) => (
		<li
			key={index}
			className="rounded-2xl border border-neutral-800 bg-neutral-950 p-5"
		>
			<div className="flex items-center gap-3">
				<Skeleton className="size-12 rounded-full bg-neutral-800" />
				<div>
					<Skeleton className="h-4 w-32 bg-neutral-800" />
					<Skeleton className="mt-2 h-3 w-24 bg-neutral-800" />
				</div>
			</div>
			<Skeleton className="mt-4 mb-5 h-11 w-full bg-neutral-900" />
			<Skeleton className="h-5 w-full bg-neutral-900" />
		</li>
	));
