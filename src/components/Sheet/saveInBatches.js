import { saveQuestionProgress } from "../../api/questionProgress";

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

export const saveInBatches = async (questions, onSaved) => {
	let count = 0;
	for (const batch of toBatches(questions)) {
		const saved = await saveQuestionProgress(batch, true);
		await onSaved?.(saved);
		count += saved.length;
	}
	return count;
};
