/*
 * Viva: Configures Vite to process the React frontend with its official React plugin.
 * Vite serves the frontend during development and creates the static production build. Django serves the API separately.
 */

// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
});
