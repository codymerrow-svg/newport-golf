import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" so the build works at https://<user>.github.io/<repo>/ without knowing the repo name.
export default defineConfig({ base: "./", plugins: [react()], build: { target: "es2020", sourcemap: false } });
