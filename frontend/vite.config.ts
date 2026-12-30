import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "maillido-crm-index",
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          if (req.url === "/crm/") req.url = "/crm/index.html";
          next();
        });
      },
    },
  ],
  server: {
    proxy: { "/api": "http://127.0.0.1:8000" },
    strictPort: true,
  },
});
