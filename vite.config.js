import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // GitHub Pages serves this repository from /AI-Shorts-Studio/.
  base: process.env.GITHUB_ACTIONS === "true" ? "/AI-Shorts-Studio/" : "/",
  plugins: [react()]
});
