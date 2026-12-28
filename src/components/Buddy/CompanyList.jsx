import { useRef, useState } from "react";
import { Checkbox } from "../ui/checkbox";
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList as CommandItems,
} from "../ui/command";

export const CompanyList = ({ companies, failed, selected, isFull, onToggle }) => {
	const [search, setSearch] = useState("");
	const listRef = useRef(null);
	const matches = companies.filter(({ name }) =>
		name.toLowerCase().includes(search.trim().toLowerCase())
	);

	return (
		<Command
			shouldFilter={false}
			className="bg-transparent text-neutral-200 [&_[data-slot=command-input-wrapper]]:border-neutral-800"
		>
			<CommandInput
				placeholder="Search companies"
				value={search}
				onValueChange={(text) => {
					setSearch(text);
					requestAnimationFrame(() => listRef.current?.scrollTo(0, 0));
				}}
				className="text-base md:text-sm"
			/>
			<CommandItems ref={listRef} className="max-h-60">
				<CommandEmpty>
					{failed ? "Couldn't load companies." : "No companies found."}
				</CommandEmpty>
				<CommandGroup className="text-neutral-200">
					{matches.map(({ slug, name }) => {
						const checked = selected.includes(slug);
						return (
							<CommandItem
								key={slug}
								value={slug}
								disabled={isFull && !checked}
								onSelect={() => onToggle(slug)}
								className="cursor-pointer gap-2.5 data-[selected=true]:bg-neutral-800 data-[selected=true]:text-neutral-100"
							>
								<Checkbox
									checked={checked}
									tabIndex={-1}
									className="pointer-events-none border-neutral-600"
								/>
								{name}
							</CommandItem>
						);
					})}
				</CommandGroup>
			</CommandItems>
		</Command>
	);
};
