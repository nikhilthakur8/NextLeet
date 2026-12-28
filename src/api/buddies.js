import api from "./api";

const PAGE_SIZE = 24;
const REGEX_CHARACTERS = /[.*+?^${}()|[\]\\]/g;

export const getBuddiesPage = async ({ page, search, language, company }, signal) => {
	const { data } = await api.get("/api/getAllBuddies", {
		params: {
			page,
			limit: PAGE_SIZE,
			search: search.replace(REGEX_CHARACTERS, "\\$&"),
			preferredLanguage: language,
			company,
		},
		signal,
	});
	const { totalBuddies, ...pagination } = data.pagination;
	return { items: data.data, pagination: { ...pagination, total: totalBuddies } };
};

export const getContactLink = async (buddyId) => {
	const { data } = await api.get(`/api/connect/${buddyId}`);
	return data.data.contactLink;
};

export const getMyBuddyProfile = async () => {
	const { data } = await api.get("/api/user/buddy-profile", {
		validateStatus: (status) => status === 200 || status === 404,
	});
	return data.data;
};

export const saveMyBuddyProfile = (profile) =>
	api.post("/api/user/register-buddy", profile);

export const getLeetCodeProfile = async (username) => {
	const { data } = await api.post("/api/leetcode-profile", { username });
	return data.data;
};
