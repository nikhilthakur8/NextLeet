import { Tabs, TabsList, TabsTrigger } from "../ui/tabs";
import { TIMEFRAMES } from "./timeframes";

const ALL = "all";
const TABS = [{ value: ALL, shortLabel: "All" }, ...TIMEFRAMES];

export const TimeTabs = ({ value, onChange }) => (
	<Tabs
		value={value || ALL}
		onValueChange={(tab) => onChange(tab === ALL ? "" : tab)}
		className="border-b border-neutral-800"
	>
		<TabsList
			variant="line"
			aria-label="Last asked"
			className="hide-scrollbar h-10 w-full justify-start gap-5 overflow-x-auto p-0 sm:gap-6"
		>
			{TABS.map(({ value, shortLabel }) => (
				<TabsTrigger
					key={value}
					value={value}
					className="h-full flex-none cursor-pointer rounded-none border-0 px-0 text-neutral-400 after:bottom-0 after:bg-yellow-500 hover:text-neutral-100 data-[state=active]:text-neutral-100"
				>
					{shortLabel}
				</TabsTrigger>
			))}
		</TabsList>
	</Tabs>
);
