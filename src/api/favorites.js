import api from "./api";

export const getFavorites = async () => {
	const { data } = await api.get("/api/user/favorites");
	return data.data;
};

export const addFavorites = (slugs) => api.put("/api/user/favorites", { slugs });

export const removeFavorite = (slug) => api.delete(`/api/user/favorites/${slug}`);
