import api from "./api";

export const getQuestionDetailsBySlug = async (titleSlug) => {
	const { data } = await api.get(`/api/question/details/${titleSlug}`);
	return data.data;
};

export const getQuestionSlugByNumber = async (questionNumber) => {
	const { data } = await api.get(`/api/question/${questionNumber}`);
	return data.data;
};

export const getPotd = async () => {
	const { data } = await api.get("/api/potd");
	return data.data;
};
