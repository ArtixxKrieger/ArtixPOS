import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

const BUILD_ID =
  process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ??
  process.env.GITHUB_SHA?.slice(0, 7) ??
  process.env.CF_PAGES_COMMIT_SHA?.slice(0, 7) ??
  "dev";

export default defineConfig({
  base: "/",
  define: {
    __APP_BUILD__: JSON.stringify(BUILD_ID),
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(process.cwd(), "client", "src"),
      "@shared": path.resolve(process.cwd(), "shared"),
      "@assets": path.resolve(process.cwd(), "attached_assets"),
    },
  },
  root: path.resolve(process.cwd(), "client"),
  publicDir: path.resolve(process.cwd(), "public"),
  build: {
    outDir: path.resolve(process.cwd(), "dist/public"),
    emptyOutDir: true,
    assetsDir: "assets",
    target: ["es2020", "chrome89", "safari14", "firefox90"],
    cssCodeSplit: true,
    chunkSizeWarningLimit: 2500,
    minify: "esbuild",
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (
            /node_modules\/(recharts|victory|victory-vendor|d3-[a-z-]+|internmap|decimal\.js-light)\//.test(
              id,
            )
          ) {
            return "chunk-recharts";
          }
          if (
            /node_modules\/(jspdf|jspdf-autotable|html2canvas|canvg|css-line-break|text-segmentation|fflate|fast-png|pako|iobuffer|dompurify|rgbcolor|stackblur-canvas|svg-pathdata|raf|core-js|regenerator-runtime|@babel\/runtime)\//.test(
              id,
            )
          ) {
            return "chunk-pdf";
          }
          if (id.includes("node_modules/exceljs")) {
            return "chunk-excel";
          }
          if (/node_modules\/(gsap)\//.test(id)) {
            return "chunk-gsap";
          }
          if (/node_modules\/(framer-motion|motion-dom|motion-utils)\//.test(id)) {
            return "chunk-motion";
          }
          if (id.includes("node_modules/")) {
            return "vendor";
          }
        },
        entryFileNames: "assets/[name]-[hash].js",
        chunkFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash].[ext]",
      },
    },
  },
  server: {
    host: "0.0.0.0",
    port: 5000,
    allowedHosts: true,
    warmup: {
      clientFiles: [
        "./src/main.tsx",
        "./src/App.tsx",
        "./src/pages/dashboard.tsx",
        "./src/pages/pos.tsx",
        "./src/components/layout/app-layout.tsx",
      ],
    },
    fs: {
      strict: true,
      deny: ["**/.*"],
    },
  },
  optimizeDeps: {
    include: [
      "react",
      "react-dom",
      "react-dom/client",
      "@tanstack/react-query",
      "wouter",
      "lucide-react",
      "clsx",
      "tailwind-merge",
      "class-variance-authority",
      "zod",
      "date-fns",
      "recharts",
    ],
    exclude: ["motion", "framer-motion", "jspdf"],
    force: false,
  },
  esbuild: {
    drop: process.env.NODE_ENV === "production" ? ["console", "debugger"] : [],
    pure:
      process.env.NODE_ENV === "production" ? ["console.log", "console.debug", "console.info"] : [],
    legalComments: "none",
  },
});
