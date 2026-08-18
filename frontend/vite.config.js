import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Keep the requested REACT_APP_* environment variable names usable in Vite.
export default defineConfig({
  plugins: [react()],
  envPrefix: ["VITE_", "REACT_APP_"],
});
