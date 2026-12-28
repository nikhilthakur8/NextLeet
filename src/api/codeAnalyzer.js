import api from "./api";

export const analyzeCode = async (code) => {
	const { data } = await api.post("/api/ai/analyze/complexity", { code });
	return JSON.parse(data.result);
};
