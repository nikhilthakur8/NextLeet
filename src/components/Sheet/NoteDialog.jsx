import { useEffect, useState } from "react";
import { toast } from "sonner";
import { getNote, saveQuestionProgress } from "../../api/questionProgress";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "../ui/dialog";
import { Skeleton } from "../ui/skeleton";
import { isNoteTooLong } from "./notes";

export const NoteDialog = ({ question, onSaved, onClose }) => {
	const { titleSlug, title } = question;
	const [loaded, setLoaded] = useState(null);
	const [failed, setFailed] = useState(false);

	useEffect(() => {
		Promise.all([import("./NoteEditor"), getNote(titleSlug)])
			.then(([{ NoteEditor }, note]) => setLoaded({ NoteEditor, note }))
			.catch(() => setFailed(true));
	}, [titleSlug]);

	const save = async (note) => {
		if (note && isNoteTooLong(note)) {
			toast.error("This note is too long. Please shorten it.");
			return;
		}
		try {
			await saveQuestionProgress([{ titleSlug, note }]);
			onSaved(titleSlug, Boolean(note));
			onClose();
		} catch {
			toast.error("Couldn't save your note. Please try again.");
		}
	};

	return (
		<Dialog open onOpenChange={onClose}>
			<DialogContent
				onInteractOutside={(event) => event.preventDefault()}
				className="flex h-[80svh] flex-col border-neutral-800 bg-neutral-950 text-neutral-100 sm:max-w-2xl"
			>
				<DialogHeader>
					<DialogTitle>{title}</DialogTitle>
					<DialogDescription className="text-neutral-400">
						Only you can see this note.
					</DialogDescription>
				</DialogHeader>
				{failed && (
					<p className="m-auto text-neutral-400">
						Couldn&apos;t load your note. Please try again.
					</p>
				)}
				{!failed && !loaded && (
					<Skeleton className="flex-1 rounded-lg bg-neutral-900" />
				)}
				{loaded && (
					<loaded.NoteEditor
						note={loaded.note}
						onSave={save}
						onCancel={onClose}
					/>
				)}
			</DialogContent>
		</Dialog>
	);
};
