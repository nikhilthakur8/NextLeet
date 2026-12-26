import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import chapters from "./plugins/chapters.js";

// https://vite.dev/config/
export default defineConfig({
	server: {
		host: "0.0.0.0",
		allowedHosts: ["f5546ea873db.ngrok-free.app"],
	},
	plugins: [react(), tailwindcss(), chapters()],
	resolve: {
		alias: {
			"@": path.resolve(__dirname, "./src"),
		},
	},
});
