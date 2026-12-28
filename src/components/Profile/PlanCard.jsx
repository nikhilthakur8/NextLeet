import { Link } from "react-router-dom";
import { cn } from "../../service/utils";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";

const SPONSOR_URL = "https://github.com/sponsors/nikhilthakur8";
const BUTTON_STYLE = "mt-4 h-10 w-full rounded-lg";
const PRO_STYLE = "bg-yellow-500/15 text-yellow-500";
const ENDED_STYLE = "bg-red-500/15 text-red-400";
const NO_PLAN_STYLE = "bg-neutral-800 text-neutral-300";

const formatDate = (date) =>
	new Date(date).toLocaleDateString("en-IN", {
		day: "numeric",
		month: "short",
		year: "numeric",
	});

const getPlan = (subscription) => {
	if (!subscription)
		return {
			name: "No plan",
			style: NO_PLAN_STYLE,
			text: "Get Pro to open every company sheet.",
			action: "Get Pro",
		};
	const { source, isActive, endDate } = subscription;
	if (source === "international")
		return { name: "Pro", style: PRO_STYLE, text: "Free in your country." };
	if (!isActive)
		return {
			name: "Ended",
			style: ENDED_STYLE,
			text: `Ended on ${formatDate(endDate)}.`,
			action: "Get Pro",
		};
	if (source === "trial")
		return {
			name: "Free trial",
			style: PRO_STYLE,
			text: `Ends on ${formatDate(endDate)}.`,
			action: "Get Pro",
		};
	return {
		name: "Pro",
		style: PRO_STYLE,
		text: `Active until ${formatDate(endDate)}.`,
	};
};

export const PlanCard = ({ subscription }) => {
	const { name, style, text, action } = getPlan(subscription);

	return (
		<section className="rounded-xl border border-neutral-800 bg-neutral-950 p-5">
			<div className="flex items-center justify-between">
				<h2 className="text-sm text-neutral-400">Your plan</h2>
				<Badge variant="secondary" className={style}>
					{name}
				</Badge>
			</div>
			<p className="mt-2 text-neutral-100">{text}</p>
			{action && (
				<Button
					asChild
					className={cn(BUTTON_STYLE, "bg-yellow-500 text-black hover:bg-yellow-400")}
				>
					<Link to="/pricing">{action}</Link>
				</Button>
			)}
			{subscription?.source === "international" && (
				<Button
					asChild
					variant="outline"
					className={cn(
						BUTTON_STYLE,
						"border-neutral-800 bg-transparent font-normal text-neutral-200 hover:bg-neutral-900 hover:text-neutral-100 dark:border-neutral-800 dark:bg-transparent dark:hover:bg-neutral-900"
					)}
				>
					<a href={SPONSOR_URL} target="_blank" rel="noopener noreferrer">
						Support NextLeet
					</a>
				</Button>
			)}
		</section>
	);
};
