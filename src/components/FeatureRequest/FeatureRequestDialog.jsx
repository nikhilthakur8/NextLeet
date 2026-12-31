import { useState } from "react";
import { Button } from "../ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "../ui/dialog";
import { FeatureRequestForm } from "./FeatureRequestForm";

export const FeatureRequestDialog = ({ onSent }) => {
	const [open, setOpen] = useState(false);

	const finish = () => {
		setOpen(false);
		onSent();
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<Button className="mt-6 h-10 cursor-pointer rounded-lg bg-neutral-100 px-5 text-black hover:bg-neutral-300">
					Suggest a feature
				</Button>
			</DialogTrigger>
			<DialogContent className="gap-0 rounded-xl border-neutral-800 bg-neutral-950 text-neutral-300 sm:max-w-md">
				<DialogHeader>
					<DialogTitle className="text-lg font-semibold text-neutral-100">
						What should we build?
					</DialogTitle>
					<DialogDescription className="text-sm text-neutral-400">
						You can also report something that isn&apos;t working.
					</DialogDescription>
				</DialogHeader>
				<FeatureRequestForm onSent={finish} />
			</DialogContent>
		</Dialog>
	);
};
