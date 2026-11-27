import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  build: {
    rolldownOptions: {
      output: {
        // Button Sounds resolves sprites by their original file names.
        assetFileNames: ({ originalFileNames }) =>
          originalFileNames.some((name) =>
            name.includes("button-sounds/assets/")
          )
            ? "assets/button-sounds/[name][extname]"
            : "assets/[name]-[hash][extname]",
      },
    },
  },
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: "serve",
  },
  plugins: [
    tailwindcss(),
    react(),
    babel({ presets: [reactCompilerPreset()] }),
  ],
});
