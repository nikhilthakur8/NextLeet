import api from "./api";

const getSheet = async (companySlug, params, signal) => {
	const { data } = await api.get(
		`/api/sheet/${encodeURIComponent(companySlug)}`,
		{ params, signal }
	);
	return data.data;
};

export const getCompanyTopics = async (companySlug) => {
	const { data } = await api.get(
		`/api/sheet/${encodeURIComponent(companySlug)}/topics`
	);
	return data.data;
};

export const getCompanyProgress = async (companySlug) => {
	const { data } = await api.get(
		`/api/sheet/${encodeURIComponent(companySlug)}/progress`
	);
	return data.data;
};

export const getQuestionsPage = async ({ companySlug, ...params }, signal) => {
	const { questions, pagination } = await getSheet(companySlug, params, signal);
	return { items: questions, pagination };
};

export const getCompanyBySlug = async (slug) => {
	const { data } = await api.get(`/api/company/${encodeURIComponent(slug)}`);
	return data.data;
};

export const getCompaniesByQuestionSlug = async (titleSlug) => {
	const { data } = await api.get(`/api/question/companies/${titleSlug}`);
	if (!data.data.length) throw new Error("Company tag not found");
	return data.data.map((companyName) => ({ companyName }));
};
