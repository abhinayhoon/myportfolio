import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

function publicIndexFallback(): Plugin {
  return {
    name: "public-dir-index",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = (req.url || "").split("?")[0];
        if (pathname.startsWith("/PythonRoadmap")) {
          const clean = pathname.endsWith("/")
            ? pathname + "index.html"
            : pathname === "/PythonRoadmap"
              ? "/PythonRoadmap/index.html"
              : pathname;
          const file = join(process.cwd(), "public", clean);
          if (clean.endsWith(".html") && existsSync(file)) {
            res.statusCode = 200;
            res.setHeader("Content-Type", "text/html; charset=utf-8");
            res.end(readFileSync(file));
            return;
          }
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), publicIndexFallback()],
  server: {
    proxy: {
      "^/radiohai(?:/|$)": {
        target: "https://radiohai.vercel.app",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/radiohai\/?/, "/") || "/",
      },
    },
  },
});
