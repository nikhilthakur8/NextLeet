import { useEffect, useState } from "react";
import { toast } from "sonner";
import { saveQuestionProgress } from "../../api/questionProgress";
import {
	getAllDoneQuestions,
	removeDoneQuestions,
} from "../../IndexedStorage/config";
import { getOldNotes, removeOldNotes } from "../../IndexedStorage/oldNotes";
import { isNoteTooLong, textToNote } from "./notes";

const MAX_BATCH_SIZE = 500;
const MAX_BATCH_LENGTH = 30000;

const toBatches = (questions) => {
	const batches = [];
	let length = 0;
	questions.forEach((question) => {
		const batch = batches.at(-1);
		const added = JSON.stringify(question).length;
		if (
			batch &&
			batch.length < MAX_BATCH_SIZE &&
			length + added <= MAX_BATCH_LENGTH
		) {
			batch.push(question);
			length += added;
		} else {
			batches.push([question]);
			length = added;
		}
	});
	return batches;
};

const moveToAccount = async (questions, removeFromBrowser) => {
	let count = 0;
	for (const batch of toBatches(questions)) {
		const saved = await saveQuestionProgress(batch);
		await removeFromBrowser(saved);
		count += saved.length;
	}
	return count;
};

const moveOldProgress = async () => {
	const solved = await getAllDoneQuestions();
	const notes = getOldNotes()
		.map(([titleSlug, text]) => ({ titleSlug, note: textToNote(text) }))
		.filter(({ note }) => !isNoteTooLong(note));

	const solvedCount = await moveToAccount(
		solved.map((titleSlug) => ({ titleSlug, isSolved: true })),
		removeDoneQuestions
	);
	const noteCount = await moveToAccount(notes, removeOldNotes);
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
