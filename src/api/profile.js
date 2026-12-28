import api from "./api";

export const saveName = async (name) => {
	const { data } = await api.patch("/api/user/profile", { name });
	return data.data.name;
};

export const clearProgress = () => api.delete("/api/user/progress");
