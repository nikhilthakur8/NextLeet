import api from "./api";

export const subscribe = (email) => api.post("/api/newsletter", { email });
