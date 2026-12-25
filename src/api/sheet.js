import api from "./api";

const DIFFICULTY = { 1: "Easy", 2: "Medium", 3: "Hard" };

export const getCompanySheet = async (companySlug, filter) => {
	const { data } = await api.get(
		`/api/sheet/${encodeURIComponent(companySlug)}`,
		{
			params: {
				difficulty: DIFFICULTY[filter.difficulty],
				timeframe: filter.timeFrame,
				topics: filter.topics ? filter.topics.join(",") : "",
				hotQuestions: filter.hotQuestions,
				sortBy: filter.sortBy,
				order: filter.order,
			},
		}
	);
	return data.data;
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
