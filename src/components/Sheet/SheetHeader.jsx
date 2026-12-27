import { Link } from "react-router-dom";
import { ArrowLeft, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "../ui/button";
import { Progress } from "../ui/progress";
import { Skeleton } from "../ui/skeleton";
import { CompanyLogo } from "./CompanyLogo";

const HeaderButton = ({ icon: Icon, label, ...props }) => (
	<Button
		variant="outline"
		size="icon"
		aria-label={label}
		title={label}
		className="size-10 cursor-pointer rounded-full border-neutral-800 bg-neutral-900 text-neutral-300 hover:border-neutral-600 hover:bg-neutral-900 hover:text-neutral-100 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:bg-neutral-900"
		{...props}
	>
		<Icon className="size-4" />
	</Button>
);

const copyLink = () => {
	navigator.clipboard.writeText(window.location.href);
	toast.success("Link copied");
};

export const SheetHeader = ({ company, progress }) => (
	<header>
		<Link
			to="/search/sheet"
			className="inline-flex items-center gap-1.5 text-sm text-neutral-400 transition-colors hover:text-neutral-100"
		>
			<ArrowLeft className="size-4" /> Companies
		</Link>
		<div className="mt-5 flex items-center gap-4 md:gap-5">
			{company ? (
				<CompanyLogo
					website={company.website}
					className="size-14 rounded-xl md:size-16"
				/>
			) : (
				<Skeleton className="size-14 rounded-xl bg-neutral-800 md:size-16" />
			)}
			<div className="min-w-0 flex-1">
				{company ? (
					<h1 className="text-2xl font-bold tracking-tight text-neutral-100 md:text-4xl">
						{company.name}
					</h1>
				) : (
					<Skeleton className="h-8 w-32 bg-neutral-800 md:h-10 md:w-40" />
				)}
				{progress ? (
					<p className="mt-1 text-sm text-neutral-400 md:text-base">
						{progress.solved} of {progress.total.toLocaleString("en-IN")} solved
					</p>
				) : (
					<Skeleton className="mt-2 h-4 w-28 bg-neutral-800 md:h-5" />
				)}
			</div>
			<HeaderButton icon={Share2} label="Copy link" onClick={copyLink} />
		</div>
		<Progress
			value={progress?.total ? (progress.solved / progress.total) * 100 : 0}
			aria-label="Solved questions"
			className="mt-5 h-1 bg-neutral-800 [&>[data-slot=progress-indicator]]:bg-green-500"
		/>
	</header>
);
