import { memo } from "react";
import { Lightbulb } from "lucide-react";
import { cn } from "../../service/utils";
import { Badge } from "../ui/badge";
import { Skeleton } from "../ui/skeleton";
import { ComplexityChart } from "./ComplexityChart";

const ResultSkeleton = () => (
	<div role="status" aria-label="Analyzing your code" className="space-y-8 p-5">
		{["time", "space"].map((name) => (
			<div key={name}>
				<Skeleton className="h-4 w-12 bg-neutral-800" />
				<Skeleton className="mt-2 h-9 w-24 bg-neutral-800" />
				<Skeleton className="mt-3 h-4 w-full bg-neutral-800" />
				<Skeleton className="mt-2 h-4 w-3/5 bg-neutral-800" />
			</div>
		))}
		<Skeleton className="h-44 w-full bg-neutral-900" />
	</div>
);

const Message = ({ title, text, ...props }) => (
	<div className="p-5" {...props}>
		<p className="font-medium text-neutral-100">{title}</p>
		<p className="mt-1 text-sm text-neutral-400">{text}</p>
	</div>
);

const Verdict = ({ canBeFaster }) => (
	<Badge
		className={cn(
			"rounded-full border-0 px-3 py-1 text-sm font-medium",
			canBeFaster
				? "bg-yellow-500/15 text-yellow-400"
				: "bg-green-500/15 text-green-400"
		)}
	>
		{canBeFaster ? "Can be faster" : "Good"}
	</Badge>
);

const Complexity = ({ label, value, explanation, children }) => (
	<div className="border-b border-neutral-800 p-5">
		<h3 className="text-sm text-neutral-400">{label}</h3>
		<div className="mt-1 flex flex-wrap items-center justify-between gap-2">
			<p className="text-3xl font-bold text-neutral-100">{value}</p>
			{children}
		</div>
		<p className="mt-2 text-sm leading-relaxed text-neutral-300">{explanation}</p>
	</div>
);

export const AnalysisResult = memo(({ result, loading }) => {
	if (loading) return <ResultSkeleton />;
	if (!result)
		return (
			<Message
				title="Your result shows here"
				text="Paste your code and press Analyze."
			/>
		);
	if (result.error)
		return (
			<Message
				role="alert"
				title="This code couldn’t be analyzed"
				text={result.error}
			/>
		);

	return (
		<>
			<Complexity
				label="Time"
				value={result.timeComplexity}
				explanation={result.timeExplanation}
			>
				<Verdict canBeFaster={result.canBeFaster} />
			</Complexity>
			{result.canBeFaster && result.tip && (
				<div className="flex gap-3 border-b border-neutral-800 p-5 text-sm leading-relaxed">
					<Lightbulb className="mt-0.5 size-4 shrink-0 text-yellow-500" />
					<div>
						<h3 className="font-medium text-neutral-100">How to make it faster</h3>
						<p className="mt-1 text-neutral-300">{result.tip}</p>
					</div>
				</div>
			)}
			<Complexity
				label="Space"
				value={result.spaceComplexity}
				explanation={result.spaceExplanation}
			/>
			<div className="p-5">
				<h3 className="mb-4 text-sm text-neutral-400">
					How they grow with input size
				</h3>
				<ComplexityChart result={result} />
			</div>
		</>
	);
});
AnalysisResult.displayName = "AnalysisResult";
