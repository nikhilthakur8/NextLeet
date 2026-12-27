import { useRef } from "react";
import { ChevronDown, X } from "lucide-react";
import { cn } from "../../service/utils";
import { SearchBar } from "../SearchBar";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
} from "../ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "../ui/select";
import { SORTS, toSortParams } from "./sorts";
import { TIMEFRAMES } from "./timeframes";

const ANY = "any";
const DIFFICULTIES = [
	{ value: "1", label: "Easy" },
	{ value: "2", label: "Medium" },
	{ value: "3", label: "Hard" },
];
const STATUSES = [
	{ value: "solved", label: "Solved" },
	{ value: "unsolved", label: "Not solved" },
];
const NOTE_OPTIONS = [
	{ value: "true", label: "With notes" },
	{ value: "false", label: "Without notes" },
];
const SEARCH_EXAMPLES = ["two sum", "146", "binary tree"];
const pillClass =
	"h-10 w-full cursor-pointer rounded-full border border-neutral-800 bg-neutral-900 px-4 text-sm font-normal text-neutral-200 transition-colors hover:border-neutral-600 hover:bg-neutral-900 hover:text-neutral-200 has-[>svg]:px-4 data-[size=default]:h-10 md:w-auto dark:border-neutral-800 dark:bg-neutral-900 dark:hover:bg-neutral-900";

const FilterSelect = ({ label, value, options, onChange, className }) => (
	<Select value={value} onValueChange={onChange}>
		<SelectTrigger aria-label={label} className={cn(pillClass, className)}>
			<SelectValue />
		</SelectTrigger>
		<SelectContent className="border-neutral-800 bg-neutral-950 text-neutral-200">
			{options.map((option) => (
				<SelectItem
					key={option.value}
					value={option.value}
					className="cursor-pointer focus:bg-neutral-800 focus:text-white"
				>
					{option.label}
				</SelectItem>
			))}
		</SelectContent>
	</Select>
);

const TopicSelect = ({ topics, selected, onToggle }) => {
	const listRef = useRef(null);

	return (
		<Popover>
			<PopoverTrigger asChild>
				<Button variant="outline" className={cn(pillClass, "justify-between")}>
					Topics{selected.length > 0 && ` (${selected.length})`}
					<ChevronDown className="size-4 opacity-50" />
				</Button>
			</PopoverTrigger>
			<PopoverContent
				align="start"
				className="w-64 border-neutral-800 bg-neutral-950 p-0 text-neutral-200"
			>
				<Command className="bg-transparent text-neutral-200 [&_[data-slot=command-input-wrapper]]:border-neutral-800">
					<CommandInput
						placeholder="Search topics"
						onValueChange={() =>
							requestAnimationFrame(() => listRef.current?.scrollTo(0, 0))
						}
						className="text-base md:text-sm"
					/>
					<CommandList ref={listRef} className="max-h-60">
						<CommandEmpty>No topics found.</CommandEmpty>
						<CommandGroup className="text-neutral-200">
							{topics.map((topic) => (
								<CommandItem
									key={topic}
									value={topic}
									onSelect={() => onToggle(topic)}
									className="cursor-pointer gap-2.5 data-[selected=true]:bg-neutral-800 data-[selected=true]:text-neutral-100"
								>
									<Checkbox
										checked={selected.includes(topic)}
										tabIndex={-1}
										className="pointer-events-none border-neutral-600"
									/>
									{topic}
								</CommandItem>
							))}
						</CommandGroup>
					</CommandList>
				</Command>
			</PopoverContent>
		</Popover>
	);
};

export const SheetFilters = ({
	search,
	onSearch,
	filters,
	onChange,
	onClear,
	topics,
}) => {
	const { timeframe, difficulty, status, hasNote, sort, selectedTopics } =
		filters;
	const setOrClear = (name) => (value) =>
		onChange({ [name]: value === ANY ? "" : value });
	const toggleTopic = (topic) =>
		onChange({
			topics: (selectedTopics.includes(topic)
				? selectedTopics.filter((selected) => selected !== topic)
				: [...selectedTopics, topic]
			).join(","),
		});
	const filtered =
		search ||
		timeframe ||
		difficulty ||
		status ||
		hasNote ||
		selectedTopics.length > 0;

	return (
		<div className="mt-8">
			<div className="flex flex-col gap-3 lg:flex-row">
				<div className="flex lg:flex-1">
					<SearchBar
						value={search}
						onChange={onSearch}
						label="Search questions"
						examples={SEARCH_EXAMPLES}
					/>
				</div>
				<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:flex md:flex-wrap lg:flex-nowrap">
					<FilterSelect
						label="Last asked"
						value={timeframe || ANY}
						options={[{ value: ANY, label: "Any time" }, ...TIMEFRAMES]}
						onChange={setOrClear("timeframe")}
					/>
					<FilterSelect
						label="Difficulty"
						value={difficulty || ANY}
						options={[{ value: ANY, label: "Any difficulty" }, ...DIFFICULTIES]}
						onChange={setOrClear("difficulty")}
					/>
					<TopicSelect
						topics={topics}
						selected={selectedTopics}
						onToggle={toggleTopic}
					/>
					<FilterSelect
						label="Status"
						value={status || ANY}
						options={[{ value: ANY, label: "All questions" }, ...STATUSES]}
						onChange={setOrClear("status")}
					/>
					<FilterSelect
						label="Notes"
						value={hasNote || ANY}
						options={[{ value: ANY, label: "Any notes" }, ...NOTE_OPTIONS]}
						onChange={setOrClear("hasNote")}
					/>
					<FilterSelect
						label="Sort by"
						value={sort}
						options={SORTS}
						onChange={(value) => onChange(toSortParams(value))}
						className="md:hidden"
					/>
				</div>
			</div>
			{filtered && (
				<div className="mt-3 flex flex-wrap items-center gap-2">
					{selectedTopics.map((topic) => (
						<Button
							key={topic}
							variant="outline"
							onClick={() => toggleTopic(topic)}
							aria-label={`Remove ${topic}`}
							className="h-auto cursor-pointer gap-1.5 rounded-full border-neutral-700 bg-transparent py-1 font-normal text-neutral-200 hover:border-neutral-500 hover:bg-transparent dark:border-neutral-700 dark:bg-transparent dark:hover:bg-transparent"
						>
							{topic} <X className="size-3.5 text-neutral-500" />
						</Button>
					))}
					<Button
						variant="link"
						onClick={onClear}
						className="h-auto cursor-pointer px-2 py-1 font-normal text-yellow-500"
					>
						Clear filters
					</Button>
				</div>
			)}
		</div>
	);
};
