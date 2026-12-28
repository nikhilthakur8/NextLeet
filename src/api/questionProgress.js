import api from "./api";

export const saveQuestionProgress = async (questions, isImport = false) => {
	const { data } = await api.put("/api/user/question-progress", {
		questions,
		isImport,
	});
	return data.data;
};

export const getUserProgress = async () => {
	const { data } = await api.get("/api/user/question-progress");
	return data.data;
};

export const getActivity = async () => {
	const { data } = await api.get("/api/user/question-progress/activity");
	return data.data;
};

export const getNote = async (titleSlug) => {
	const { data } = await api.get(
		`/api/user/question-progress/${encodeURIComponent(titleSlug)}/note`
	);
	return data.data;
};
