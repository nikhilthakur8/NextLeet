import { useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { clearProgress } from "../../api/profile";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "../ui/alert-dialog";
import { Button } from "../ui/button";

const DANGER_STYLE =
	"cursor-pointer bg-red-600 text-white hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700";

export const ClearProgress = ({ onClear }) => {
	const [open, setOpen] = useState(false);
	const [clearing, setClearing] = useState(false);

	const clear = async (event) => {
		event.preventDefault();
		setClearing(true);
		try {
			await clearProgress();
			setOpen(false);
			toast.success("Your progress is cleared");
			onClear();
		} catch {
			toast.error("Couldn't clear your progress. Please try again.");
		} finally {
			setClearing(false);
		}
	};

	return (
		<AlertDialog open={open} onOpenChange={clearing ? undefined : setOpen}>
			<section className="flex flex-col items-start justify-between gap-4 rounded-xl border border-neutral-800 bg-neutral-950 p-5 sm:flex-row sm:items-center">
				<div>
					<h2 className="text-lg font-semibold text-neutral-100">
						Clear all progress
					</h2>
					<p className="mt-1 text-sm text-neutral-400">
						Start again from zero. This can&apos;t be undone.
					</p>
				</div>
				<AlertDialogTrigger asChild>
					<Button className={DANGER_STYLE}>
						<Trash2 />
						Clear progress
					</Button>
				</AlertDialogTrigger>
			</section>
			<AlertDialogContent className="border-neutral-800 bg-neutral-950">
				<AlertDialogHeader>
					<AlertDialogTitle className="text-neutral-100">
						Clear all your progress?
					</AlertDialogTitle>
					<AlertDialogDescription className="text-neutral-400">
						This permanently deletes your solved questions and their dates, all
						your notes, and your progress in Learn. You can&apos;t undo this.
						Your starred companies, account and plan stay.
					</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogCancel
						disabled={clearing}
						className="cursor-pointer border-neutral-700 bg-neutral-900 text-neutral-100 hover:bg-neutral-800 hover:text-neutral-100"
					>
						Cancel
					</AlertDialogCancel>
					<AlertDialogAction
						onClick={clear}
						disabled={clearing}
						className={DANGER_STYLE}
					>
						{clearing ? "Clearing…" : "Yes, clear everything"}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
};
