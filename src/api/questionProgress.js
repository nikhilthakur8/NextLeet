import api from "./api";

export const saveQuestionProgress = async (questions) => {
	const { data } = await api.put("/api/user/question-progress", {
		questions,
	});
	return data.data;
};

export const getNote = async (titleSlug) => {
	const { data } = await api.get(
		`/api/user/question-progress/${encodeURIComponent(titleSlug)}/note`
	);
	return data.data;
};
