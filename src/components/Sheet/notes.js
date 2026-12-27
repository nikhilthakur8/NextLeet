const MAX_NOTE_LENGTH = 30000;

export const isNoteTooLong = (note) =>
	JSON.stringify(note).length > MAX_NOTE_LENGTH;

export const textToNote = (text) => ({
	type: "doc",
	content: text.split(/\r?\n/).map((line) => ({
		type: "paragraph",
		...(line && { content: [{ type: "text", text: line }] }),
	})),
});
