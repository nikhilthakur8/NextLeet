import { useState } from "react";

const LANGUAGE_KEY = "learnLanguage";

// The reader's choice is remembered across chapters and visits.
export function useLanguage({ languages }) {
	const [saved, setSaved] = useState(() => localStorage.getItem(LANGUAGE_KEY));
	const language = languages?.find(({ slug }) => slug === saved) || languages?.[0];

	const setLanguage = (slug) => {
		localStorage.setItem(LANGUAGE_KEY, slug);
		setSaved(slug);
	};
	return [language?.slug, setLanguage];
}
