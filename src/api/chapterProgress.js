import api from "./api";

export const getProgress = async () => {
	const { data } = await api.get("/api/system-design/progress");
	return data.data;
};

// changes: { completed } or { currentSectionSlug }
export const saveProgress = (chapter, changes) =>
	api.put("/api/system-design/progress", {
		chapterNo: chapter.number,
		chapterSlug: chapter.slug,
		...changes,
	});
