import { Skeleton } from "../ui/skeleton";

const ROW_COUNT = 5;

export const FeatureRequestSkeletons = () =>
	Array.from({ length: ROW_COUNT }, (_, index) => (
		<li key={index} className="flex gap-4 py-6 sm:gap-6">
			<Skeleton className="h-24 w-9 shrink-0 bg-neutral-900" />
			<div className="flex-1">
				<Skeleton className="h-5 w-48 bg-neutral-800" />
				<Skeleton className="mt-3 h-4 w-full bg-neutral-900" />
				<Skeleton className="mt-3 h-3 w-24 bg-neutral-900" />
			</div>
		</li>
	));
