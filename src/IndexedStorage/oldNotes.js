const NOTES_KEY = "questionNotes";

const readNotes = () => JSON.parse(localStorage.getItem(NOTES_KEY)) || {};

export const getOldNotes = () =>
	Object.entries(readNotes()).filter(([, text]) => text?.trim());

export const removeOldNotes = (slugs) => {
	const notes = readNotes();
	slugs.forEach((slug) => delete notes[slug]);
	if (Object.values(notes).some((text) => text?.trim()))
		localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
	else localStorage.removeItem(NOTES_KEY);
};
