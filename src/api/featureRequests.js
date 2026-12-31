import api from "./api";

const PAGE_SIZE = 20;

export const getFeatureRequestsPage = async ({ page, status, sortBy }, signal) => {
	const { data } = await api.get("/api/feature-requests", {
		params: { page, limit: PAGE_SIZE, status, sortBy },
		signal,
	});
	return { items: data.data, pagination: data.pagination };
};

export const sendFeatureRequest = (request) =>
	api.post("/api/feature-requests", request);

export const voteForFeature = (featureRequestId, vote) =>
	api.post("/api/user/register-vote", { featureRequestId, vote });
