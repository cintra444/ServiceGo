import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const demoMode = env.VITE_DEMO_MODE === "true";

  return {
    plugins: [react()],
    server: {
      port: 5173,
      ...(demoMode ? {} : {
        proxy: {
          "/api": {
            target: "http://localhost:8080",
            changeOrigin: true,
          },
        },
      }),
    },
  };
});
