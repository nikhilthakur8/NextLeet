import api from "./api";

export const getAllCompanies = async () => {
	const { data } = await api.get("/api/all-companies");
	return data.data;
};

export const getCompaniesPage = async (params, signal) => {
	const { data } = await api.get("/api/all-companies", { params, signal });
	return { items: data.data, pagination: data.pagination };
};
