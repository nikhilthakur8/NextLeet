import { X } from "lucide-react";
import { cn } from "../../service/utils";
import { SearchBar } from "../SearchBar";
import { Button } from "../ui/button";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "../ui/select";
import { Skeleton } from "../ui/skeleton";
import { DIFFICULTIES } from "./difficulties";
import { FilterMenu } from "./FilterMenu";
import { SORTS, toSortParams } from "./sorts";
import { TimeTabs } from "./TimeTabs";
import { TopicMenu } from "./TopicMenu";

const FILTER_GROUPS = [
	{
		name: "difficulty",
		label: "Difficulty",
		options: DIFFICULTIES.map(({ value, name }) => ({ value, label: name })),
	},
	{
		name: "status",
		label: "Status",
		options: [
			{ value: "solved", label: "Solved" },
			{ value: "unsolved", label: "Not solved" },
		],
	},
	{
		name: "hasNote",
		label: "Notes",
		options: [
			{ value: "true", label: "With notes" },
			{ value: "false", label: "Without notes" },
		],
	},
];
const SEARCH_EXAMPLES = ["two sum", "146", "binary tree"];
const BUTTON_STYLE =
	"h-10 cursor-pointer rounded-lg border-neutral-800 bg-transparent px-3 font-normal text-neutral-200 hover:bg-neutral-900 hover:text-neutral-100 has-[>svg]:px-3 dark:border-neutral-800 dark:bg-transparent dark:hover:bg-neutral-900";
const LINK_STYLE =
	"h-7 cursor-pointer px-1 font-normal text-neutral-400 hover:text-neutral-100 hover:no-underline";

const SortSelect = ({ value, onChange }) => (
	<Select value={value} onValueChange={onChange}>
		<SelectTrigger
			aria-label="Sort by"
			className={cn(BUTTON_STYLE, "min-w-0 flex-1 data-[size=default]:h-10 md:hidden")}
		>
			<SelectValue />
		</SelectTrigger>
		<SelectContent className="border-neutral-800 bg-neutral-950 text-neutral-200">
			{SORTS.map((sort) => (
				<SelectItem
					key={sort.value}
					value={sort.value}
					className="cursor-pointer focus:bg-neutral-800 focus:text-white"
				>
					{sort.label}
				</SelectItem>
			))}
		</SelectContent>
	</Select>
);

const FilterChip = ({ label, onRemove }) => (
	<Button
		variant="outline"
		onClick={onRemove}
		aria-label={`Remove ${label}`}
		className="h-7 cursor-pointer gap-1.5 rounded-md border-neutral-800 bg-neutral-900 px-2.5 font-normal text-neutral-200 hover:bg-neutral-800 hover:text-neutral-100 has-[>svg]:px-2.5 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:bg-neutral-800"
	>
		{label} <X className="size-3.5 text-neutral-500" />
	</Button>
);

export const SheetFilters = ({
	search,
	onSearch,
	filters,
	onChange,
	onClear,
	topics,
	total,
	showTopics,
	onToggleTopics,
}) => {
	const { timeframe, sort, selectedTopics } = filters;
	const toggleTopic = (topic) =>
		onChange({
			topics: (selectedTopics.includes(topic)
				? selectedTopics.filter((selected) => selected !== topic)
				: [...selectedTopics, topic]
			).join(","),
		});

	const chips = [
		...FILTER_GROUPS.filter(({ name }) => filters[name]).map(
			({ name, options }) => ({
				label: options.find(({ value }) => value === filters[name]).label,
				onRemove: () => onChange({ [name]: "" }),
			})
		),
		...selectedTopics.map((topic) => ({
			label: topic,
			onRemove: () => toggleTopic(topic),
		})),
	];

	return (
		<div>
			<TimeTabs
				value={timeframe}
				onChange={(value) => onChange({ timeframe: value })}
			/>
			<div className="mt-4 flex flex-col gap-2 md:flex-row">
				<SearchBar
					value={search}
					onChange={onSearch}
					label="Search questions"
					examples={SEARCH_EXAMPLES}
					className="rounded-lg bg-transparent"
				/>
				<div className="flex gap-2">
					<FilterMenu
						groups={FILTER_GROUPS}
						values={filters}
						onChange={onChange}
						className={BUTTON_STYLE}
					/>
					<TopicMenu
						topics={topics}
						selected={selectedTopics}
						onToggle={toggleTopic}
						className={BUTTON_STYLE}
					/>
					<SortSelect
						value={sort}
						onChange={(value) => onChange(toSortParams(value))}
					/>
				</div>
			</div>
			<div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-neutral-400">
				{total === undefined ? (
					<Skeleton className="h-5 w-24 bg-neutral-800" />
				) : (
					<p className="mr-1">
						{total.toLocaleString("en-IN")}{" "}
						{total === 1 ? "question" : "questions"}
					</p>
				)}
				{chips.map((chip) => (
					<FilterChip key={chip.label} {...chip} />
				))}
				{chips.length > 0 && (
					<Button variant="link" onClick={onClear} className={LINK_STYLE}>
						Clear
					</Button>
				)}
				<Button
					variant="link"
					onClick={onToggleTopics}
					className={cn(LINK_STYLE, "ml-auto")}
				>
					{showTopics ? "Hide topics" : "Show topics"}
				</Button>
			</div>
		</div>
	);
};
