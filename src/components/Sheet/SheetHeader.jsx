import { Share2 } from "lucide-react";
import { toast } from "sonner";
import { PageBreadcrumb } from "../PageBreadcrumb";
import { Button } from "../ui/button";
import { Skeleton } from "../ui/skeleton";
import { CompanyLogo } from "./CompanyLogo";

const BREADCRUMB_LINKS = [{ label: "Companies", to: "/search/sheet" }];

const copyLink = () => {
	navigator.clipboard.writeText(window.location.href);
	toast.success("Link copied");
};

const CompanyTitle = ({ company }) => (
	<>
		<CompanyLogo website={company.website} className="size-14 rounded-xl md:size-20" />
		<div className="min-w-0 flex-1">
			<h1 className="truncate text-3xl font-bold text-neutral-100 md:text-5xl md:leading-tight">
				{company.name}
			</h1>
			<p className="mt-0.5 text-neutral-400">
				{company.totalProblems.toLocaleString("en-IN")} interview questions
			</p>
		</div>
	</>
);

const TitleSkeleton = () => (
	<>
		<Skeleton className="size-14 rounded-xl bg-neutral-800 md:size-20" />
		<div className="flex-1">
			<Skeleton className="h-8 w-32 bg-neutral-800 md:h-12 md:w-48" />
			<Skeleton className="mt-2 h-5 w-40 bg-neutral-800" />
		</div>
	</>
);

export const SheetHeader = ({ company }) => (
	<header>
		<PageBreadcrumb links={BREADCRUMB_LINKS} page={company?.name} />
		<div className="mt-5 flex items-center gap-4">
			{company ? <CompanyTitle company={company} /> : <TitleSkeleton />}
			<Button
				variant="outline"
				onClick={copyLink}
				aria-label="Copy link"
				className="h-9 cursor-pointer rounded-lg border-neutral-800 bg-transparent font-normal text-neutral-300 hover:bg-neutral-900 hover:text-neutral-100 dark:border-neutral-800 dark:bg-transparent dark:hover:bg-neutral-900"
			>
				<Share2 className="size-4" />
				<span className="hidden sm:inline">Share</span>
			</Button>
		</div>
	</header>
);
