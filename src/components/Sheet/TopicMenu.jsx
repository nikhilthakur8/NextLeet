import { useRef } from "react";
import { Tag } from "lucide-react";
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

export const TopicMenu = ({ topics, selected, onToggle, className }) => {
	const listRef = useRef(null);

	return (
		<Popover>
			<PopoverTrigger asChild>
				<Button variant="outline" className={className}>
					<Tag className="size-4 text-neutral-400" />
					Topics{selected.length > 0 && ` (${selected.length})`}
				</Button>
			</PopoverTrigger>
			<PopoverContent
				align="end"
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
