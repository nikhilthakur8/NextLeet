import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
	getAllDoneQuestions,
	removeDoneQuestions,
} from "../../IndexedStorage/config";
import { getOldNotes, removeOldNotes } from "../../IndexedStorage/oldNotes";
import { isNoteTooLong, textToNote } from "./notes";
import { saveInBatches } from "./saveInBatches";

const moveOldProgress = async () => {
	const solved = await getAllDoneQuestions();
	const notes = getOldNotes()
		.map(([titleSlug, text]) => ({ titleSlug, note: textToNote(text) }))
		.filter(({ note }) => !isNoteTooLong(note));

	const solvedCount = await saveInBatches(
		solved.map((titleSlug) => ({ titleSlug, isSolved: true })),
		removeDoneQuestions
	);
	const noteCount = await saveInBatches(notes, removeOldNotes);
	return solvedCount + noteCount;
};

export const useProgressSync = () => {
	const [synced, setSynced] = useState(false);

	useEffect(() => {
		moveOldProgress()
			.then((count) => {
				if (count > 0)
					toast.success("Your progress is now saved to your account", {
						id: "progress-sync",
					});
			})
			.catch(() =>
				toast.error("Couldn't save your old progress. We'll try again next time.", {
					id: "progress-sync",
				})
			)
			.finally(() => setSynced(true));
	}, []);

	return synced;
};
