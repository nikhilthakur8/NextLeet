import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { getFeatureRequestsPage, voteForFeature } from "../../api/featureRequests";
import { FeatureRequestDialog } from "../../components/FeatureRequest/FeatureRequestDialog";
import { FeatureRequestItem } from "../../components/FeatureRequest/FeatureRequestItem";
import { FeatureRequestSkeletons } from "../../components/FeatureRequest/FeatureRequestSkeletons";
import { PagedListStatus } from "../../components/Sheet/PagedListStatus";
import { usePagedList } from "../../components/Sheet/usePagedList";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "../../components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { useUserContext } from "../../context/context";
import { cn } from "../../service/utils";

const STATUSES = [
	{ value: "pending", label: "Pending", emptyText: "Nothing is pending right now." },
	{ value: "in-progress", label: "In progress", emptyText: "Nothing is in progress right now." },
	{ value: "completed", label: "Completed", emptyText: "Nothing is completed yet." },
	{ value: "rejected", label: "Rejected", emptyText: "Nothing has been rejected." },
];
const SORTS = [
	{ value: "recent", label: "Newest first" },
	{ value: "votes", label: "Most votes" },
	{ value: "oldest", label: "Oldest first" },
];

const findOption = (options, value) =>
	options.find((option) => option.value === value) ?? options[0];

export default function FeatureRequest() {
	const { userData } = useUserContext();
	const [searchParams, setSearchParams] = useSearchParams();
	const [version, setVersion] = useState(0);
	const status = findOption(STATUSES, searchParams.get("status"));
	const sortBy = findOption(SORTS, searchParams.get("sort")).value;
	const list = usePagedList(getFeatureRequestsPage, {
		status: status.value,
		sortBy,
		version,
	});

	useEffect(() => {
		document.title = "Feature Requests | NextLeet";
		window.scrollTo(0, 0);
	}, []);

	const reload = () => setVersion((prev) => prev + 1);

	const setFilters = (changes) => {
		const filters = { status: status.value, sort: sortBy, ...changes };
		if (filters.status === STATUSES[0].value) delete filters.status;
		if (filters.sort === SORTS[0].value) delete filters.sort;
		setSearchParams(filters, { replace: true });
	};

	const showNewRequest = () => {
		setFilters({ status: STATUSES[0].value, sort: SORTS[0].value });
		reload();
	};

	const vote = async (id, value) => {
		if (!userData) {
			toast.error("Log in to vote.");
			return;
		}
		try {
			await voteForFeature(id, value);
			reload();
		} catch {
			toast.error("Couldn't save your vote. Please try again.");
		}
	};

	return (
		<div className="mx-auto min-h-svh w-full max-w-3xl px-5 pt-28 pb-16 md:pt-36">
			<header className="text-center">
				<h1 className="text-3xl font-bold text-neutral-100 md:text-5xl">
					Feature requests
				</h1>
				<p className="mt-3 text-base text-neutral-400">
					Tell us what to build next, and vote for what you want most.
				</p>
				<FeatureRequestDialog onSent={showNewRequest} />
			</header>

			<div className="mt-10 flex flex-col gap-3 border-b border-neutral-800 sm:flex-row sm:items-center sm:justify-between">
				<Tabs
					value={status.value}
					onValueChange={(value) => setFilters({ status: value })}
					className="order-2 sm:order-1"
				>
					<TabsList
						variant="line"
						aria-label="Status"
						className="h-11 w-full justify-between p-0 sm:w-fit sm:gap-3"
					>
						{STATUSES.map(({ value, label }) => (
							<TabsTrigger
								key={value}
								value={value}
								className="h-full flex-none cursor-pointer px-1 text-neutral-400 after:-bottom-px after:bg-yellow-500 hover:text-neutral-100 data-[state=active]:text-neutral-100 sm:px-2"
							>
								{label}
							</TabsTrigger>
						))}
					</TabsList>
				</Tabs>
				<Select value={sortBy} onValueChange={(value) => setFilters({ sort: value })}>
					<SelectTrigger
						aria-label="Sort by"
						className="order-1 cursor-pointer self-end rounded-lg border-neutral-800 bg-neutral-950 text-sm text-neutral-200 focus-visible:border-neutral-500 focus-visible:ring-0 sm:order-2 sm:mb-2 sm:self-auto dark:border-neutral-800 dark:bg-neutral-950 dark:hover:bg-neutral-900"
					>
						<SelectValue />
					</SelectTrigger>
					<SelectContent className="border-neutral-800 bg-neutral-950 text-neutral-200">
						{SORTS.map(({ value, label }) => (
							<SelectItem
								key={value}
								value={value}
								className="cursor-pointer focus:bg-neutral-800 focus:text-neutral-100"
							>
								{label}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			</div>

			<ul
				className={cn(
					"divide-y divide-neutral-800/70 transition-opacity",
					list.refreshing && "opacity-50"
				)}
			>
				{list.items.map((request) => (
					<FeatureRequestItem key={request._id} request={request} onVote={vote} />
				))}
				{list.loadingRows && <FeatureRequestSkeletons />}
			</ul>
			<PagedListStatus list={list} emptyText={status.emptyText} />
		</div>
	);
}
