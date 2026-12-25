import api from "./api";

export const getCompanySheet = async (companySlug, filter) => {
	const { data } = await api.get(
		`/api/sheet/${encodeURIComponent(companySlug)}`,
		{
			params: {
				difficulty: filter.difficulty,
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

export const getCompaniesByQuestionSlug = async (titleSlug) => {
	const { data } = await api.get(`/api/question/companies/${titleSlug}`);
	if (!data.data.length) throw new Error("Company tag not found");
	return data.data.map((companyName) => ({ companyName }));
};
