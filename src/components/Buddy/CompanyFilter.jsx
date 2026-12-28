import { useState } from "react";
import { Building2, ChevronDown, X } from "lucide-react";
import { Button } from "../ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { CompanyList } from "./CompanyList";

export const CompanyFilter = ({ companies, failed, company, onChange, className }) => {
	const [open, setOpen] = useState(false);

	const toggle = (slug) => {
		onChange(slug === company?.slug ? "" : slug);
		setOpen(false);
	};

	return (
		<div className="flex items-center">
			<Popover open={open} onOpenChange={setOpen}>
				<PopoverTrigger asChild>
					<Button variant="outline" className={className}>
						<Building2 className="size-4 text-neutral-400" />
						{company ? company.name : "Preparing for"}
						<ChevronDown className="size-4 text-neutral-500" />
					</Button>
				</PopoverTrigger>
				<PopoverContent
					align="start"
					className="w-64 border-neutral-800 bg-neutral-950 p-0 text-neutral-200"
				>
					<CompanyList
						companies={companies}
						failed={failed}
						selected={company ? [company.slug] : []}
						onToggle={toggle}
					/>
				</PopoverContent>
			</Popover>
			{company && (
				<Button
					variant="link"
					size="icon"
					onClick={() => onChange("")}
					aria-label="Show all companies"
					className="cursor-pointer text-neutral-500 hover:text-neutral-100"
				>
					<X className="size-4" />
				</Button>
			)}
		</div>
	);
};
