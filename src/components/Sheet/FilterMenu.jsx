import { ListFilter } from "lucide-react";
import { Button } from "../ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { ToggleGroup, ToggleGroupItem } from "../ui/toggle-group";

export const FilterMenu = ({ groups, values, onChange, className }) => {
	const count = groups.filter(({ name }) => values[name]).length;

	return (
		<Popover>
			<PopoverTrigger asChild>
				<Button variant="outline" className={className}>
					<ListFilter className="size-4 text-neutral-400" />
					Filter{count > 0 && ` (${count})`}
				</Button>
			</PopoverTrigger>
			<PopoverContent
				align="end"
				className="w-72 space-y-4 border-neutral-800 bg-neutral-950 text-neutral-200"
			>
				{groups.map(({ name, label, options }) => (
					<div key={name}>
						<p className="mb-2 text-sm text-neutral-400">{label}</p>
						<ToggleGroup
							type="single"
							value={values[name]}
							onValueChange={(value) => onChange({ [name]: value })}
							aria-label={label}
							className="w-full"
						>
							{options.map((option) => (
								<ToggleGroupItem
									key={option.value}
									value={option.value}
									className="h-9 flex-1 cursor-pointer border-neutral-800 font-normal text-neutral-300 hover:bg-neutral-900 hover:text-neutral-100 data-[state=on]:bg-neutral-800 data-[state=on]:text-neutral-100"
								>
									{option.label}
								</ToggleGroupItem>
							))}
						</ToggleGroup>
					</div>
				))}
			</PopoverContent>
		</Popover>
	);
};
