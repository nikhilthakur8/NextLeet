import { useState } from "react";
import { Link } from "react-router-dom";
import { cn } from "../../service/utils";
import { CompanyLogo } from "../Sheet/CompanyLogo";
import { FrequencyBar } from "../Sheet/FrequencyBar";
import { STRIPED_ROW_STYLE } from "../Sheet/rowStyle";
import { getLastAsked } from "../Sheet/timeframes";
import { TimeTabs } from "../Sheet/TimeTabs";
import { Button } from "../ui/button";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "../ui/table";
import { TooltipProvider } from "../ui/tooltip";

const FIRST_COUNT = 10;
const HEAD_STYLE = "text-sm font-normal text-neutral-400";

const Row = ({ company }) => {
	const { name, slug, website, frequency, timeframes } = company;
	const lastAsked = getLastAsked(timeframes);
	return (
		<TableRow className={cn("hover:[&>td]:bg-neutral-800", STRIPED_ROW_STYLE)}>
			<TableCell className="w-full py-3 pl-4 whitespace-normal">
				<Link
					to={`/sheet/${slug}`}
					className="flex items-center gap-3 text-base font-medium text-neutral-100 hover:underline"
				>
					<CompanyLogo website={website} className="size-7 rounded-md" />
					<span>
						{name}
						<span className="block text-sm font-normal text-neutral-400 md:hidden">
							{lastAsked}
						</span>
					</span>
				</Link>
			</TableCell>
			<TableCell className="hidden pr-10 text-neutral-400 md:table-cell">
				{lastAsked}
			</TableCell>
			<TableCell className="pr-4">
				<FrequencyBar percent={frequency} />
			</TableCell>
		</TableRow>
	);
};

export const CompaniesAsking = ({ companies }) => {
	const [timeframe, setTimeframe] = useState("");
	const [showAll, setShowAll] = useState(false);
	const matches = timeframe
		? companies.filter(({ timeframes }) => timeframes.includes(timeframe))
		: companies;
	const visible = showAll ? matches : matches.slice(0, FIRST_COUNT);

	return (
		<section aria-label="Who asks it">
			{companies.length > 0 && (
				<TimeTabs value={timeframe} onChange={setTimeframe} />
			)}
			{matches.length === 0 ? (
				<p className="py-10 text-center text-neutral-400">
					{timeframe
						? "No company asked it in this period."
						: "We haven’t seen a company ask this question yet."}
				</p>
			) : (
				<TooltipProvider delayDuration={100}>
					<Table className="mt-2">
						<TableHeader className="[&_tr]:border-0">
							<TableRow className="border-0 hover:bg-transparent">
								<TableHead className={cn(HEAD_STYLE, "pl-4")}>Company</TableHead>
								<TableHead className={cn(HEAD_STYLE, "hidden md:table-cell")}>
									Last asked
								</TableHead>
								<TableHead className={cn(HEAD_STYLE, "pr-4 text-right")}>
									How often
								</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{visible.map((company) => (
								<Row key={company.slug} company={company} />
							))}
						</TableBody>
					</Table>
				</TooltipProvider>
			)}
			{matches.length > FIRST_COUNT && (
				<Button
					variant="outline"
					onClick={() => setShowAll((prev) => !prev)}
					className="mx-auto mt-4 flex h-10 cursor-pointer rounded-lg border-neutral-800 bg-transparent px-5 font-normal text-neutral-200 hover:bg-neutral-900 hover:text-neutral-100 dark:border-neutral-800 dark:bg-transparent dark:hover:bg-neutral-900"
				>
					{showAll ? "Show less" : `Show all ${matches.length}`}
				</Button>
			)}
		</section>
	);
};
