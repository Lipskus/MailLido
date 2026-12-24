import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
export default defineConfig({
  server: {
    fs: {
      allow: [
        ".",
        fileURLToPath(new URL("../../assets/brand/", import.meta.url)),
        fileURLToPath(new URL("../../docs/design/generator/", import.meta.url)),
      ],
    },
  },
  build: { outDir: "dist" },
});
