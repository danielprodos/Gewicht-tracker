import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Relatieve paden zodat de build werkt onder elke GitHub Pages-subpad
  // (https://<gebruiker>.github.io/<repo>/) zonder aanpassing.
  base: "./",
});
