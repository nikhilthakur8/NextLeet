import { useCallback, useEffect, useState } from "react";
import { getProgress, saveProgress } from "../../api/chapterProgress";

const logError = (error) => console.error("Chapter progress:", error);

export function useProgress() {
	// { chapterSlug: { completed, currentSectionSlug, updatedAt } }, one entry per started chapter
	const [progress, setProgress] = useState({});

	useEffect(() => {
		getProgress()
			.then((rows) =>
				setProgress(
					Object.fromEntries(rows.map((row) => [row.chapterSlug, row]))
				)
			)
			.catch(logError);
	}, []);

	const updateChapter = useCallback((chapter, changes) => {
		setProgress((prev) => ({
			...prev,
			[chapter.slug]: { ...prev[chapter.slug], ...changes },
		}));
		saveProgress(chapter, changes).catch(logError);
	}, []);

	return { progress, updateChapter };
}
