import { useCallback, useEffect, useState } from "react";
import { getProgress, saveProgress } from "../../api/systemDesign";

const logError = (error) => console.error("System design progress:", error);

export function useProgress() {
	// { chapterSlug: { completed, currentSectionSlug } }, one entry per started chapter
	const [progress, setProgress] = useState({});
	const [lastRead, setLastRead] = useState(null);

	useEffect(() => {
		getProgress()
			.then((rows) => {
				setProgress(
					Object.fromEntries(rows.map((row) => [row.chapterSlug, row]))
				);
				const [latest] = rows.sort(
					(a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
				);
				setLastRead(latest || null);
			})
			.catch(logError);
	}, []);

	const updateChapter = useCallback((chapter, changes) => {
		setProgress((prev) => ({
			...prev,
			[chapter.slug]: { ...prev[chapter.slug], ...changes },
		}));
		saveProgress(chapter, changes).catch(logError);
	}, []);

	return { progress, lastRead, updateChapter };
}
