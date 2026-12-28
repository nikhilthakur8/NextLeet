import api from "./api";

export const searchQuestions = async (search, signal) => {
	const { data } = await api.get("/api/insights/search", {
		params: { search },
		signal,
	});
	return data.data;
};

export const getMostAsked = async () => {
	const { data } = await api.get("/api/insights/most-asked");
	return data.data;
};

export const getQuestionInsights = async (titleSlug) => {
	const { data } = await api.get(
		`/api/insights/questions/${encodeURIComponent(titleSlug)}`
	);
	return data.data;
};
