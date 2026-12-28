import api from "./api";

export const sendFeatureRequest = (request) =>
	api.post("/api/feature-requests", request);
