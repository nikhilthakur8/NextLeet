import { ChevronDown, X } from "lucide-react";
import { CompanyLogo } from "../Sheet/CompanyLogo";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { CompanyList } from "./CompanyList";

export const CompanyPicker = ({
	value,
	onChange,
	max,
	companies,
	failed,
	findCompany,
	ref,
	...props
}) => {
	const toggle = (slug) =>
		onChange(
			value.includes(slug)
				? value.filter((item) => item !== slug)
				: [...value, slug]
		);

	return (
		<>
			<Popover>
				<PopoverTrigger asChild>
					<Button
						ref={ref}
						type="button"
						variant="outline"
						className="h-10 w-full cursor-pointer justify-between rounded-lg border-neutral-800 bg-neutral-950 px-3 text-base font-normal text-neutral-100 hover:bg-neutral-900 hover:text-neutral-100 focus-visible:border-neutral-500 focus-visible:ring-0 md:text-sm dark:border-neutral-800 dark:bg-neutral-950 dark:hover:bg-neutral-900"
						{...props}
					>
						{value.length ? (
							`${value.length} of ${max} picked`
						) : (
							<span className="text-neutral-600">Pick companies</span>
						)}
						<ChevronDown className="size-4 text-neutral-500" />
					</Button>
				</PopoverTrigger>
				<PopoverContent
					align="start"
					className="w-(--radix-popover-trigger-width) border-neutral-800 bg-neutral-950 p-0 text-neutral-200"
				>
					<CompanyList
						companies={companies}
						failed={failed}
						selected={value}
						isFull={value.length >= max}
						onToggle={toggle}
					/>
				</PopoverContent>
			</Popover>

			{value.length > 0 && (
				<ul className="mt-3 flex flex-wrap gap-2">
					{value.map(findCompany).map(({ slug, name, website }) => (
						<li key={slug}>
							<Badge
								variant="outline"
								className="gap-0 rounded-full border-neutral-800 bg-neutral-950 py-0 pr-0 pl-3 text-sm font-normal text-neutral-100"
							>
							{website && (
								<CompanyLogo website={website} className="mr-2 size-5 rounded-full" />
							)}
							{name}
							<Button
								type="button"
								variant="link"
								size="icon"
								onClick={() => toggle(slug)}
								aria-label={`Remove ${name}`}
								className="cursor-pointer text-neutral-500 hover:text-neutral-100"
							>
								<X className="size-4" />
							</Button>
							</Badge>
						</li>
					))}
				</ul>
			)}
		</>
	);
};
