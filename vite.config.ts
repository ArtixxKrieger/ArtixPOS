import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

// Short, human-checkable id of the deployed bundle (shown in Settings).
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
    // Target modern browsers — smaller, faster output (no IE polyfills)
    target: ["es2020", "chrome89", "safari14", "firefox90"],
    cssCodeSplit: true,
    // Raise the warning threshold — our single vendor chunk is intentionally large
    chunkSizeWarningLimit: 2500,
    // Minification: esbuild is ~10-20× faster than terser with near-identical output
    minify: "esbuild",
    sourcemap: false,
    rollupOptions: {
      output: {
        // ALL node_modules go into one vendor chunk.
        //
        // Splitting node_modules into separate chunks (react-vendor, charts,
        // motion, etc.) creates circular chunk dependencies in Rollup's output
        // because many packages call createContext() / use const-TDZ values
        // at module top level. When chunks execute in the wrong order those
        // exports are undefined → ReferenceError / TypeError → white screen.
        //
        // A single large vendor chunk is heavily cached (immutable hash URL)
        // and only downloaded once. Page-level code is already split via
        // React.lazy() so the lazy routes stay in their own small chunks.
        manualChunks(id) {
          // Heavy, page-specific libraries — split into their own cached chunks
          // so they are only downloaded when the relevant page is first visited.
          // These libraries are standalone (no shared createContext TDZ issues).
          // recharts plus its private dependency tree (verified to have no other
          // importers) — otherwise these land in `vendor` and load eagerly for a
          // chart package that only two analytics pages use.
          if (
            /node_modules\/(recharts|victory|victory-vendor|d3-[a-z-]+|internmap|decimal\.js-light)\//.test(
              id,
            )
          ) {
            return "chunk-recharts";
          }
          // jspdf's whole dependency subtree must travel with it. Matching only
          // jspdf left html2canvas/canvg/core-js/pako behind in `vendor`, where
          // they were downloaded eagerly for a PDF button on one admin page.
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
          // Animation libraries are used only by the desktop marketing landing,
          // which is lazily mounted — keep them out of the eager vendor chunk.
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
        // Use content-hash for all output filenames — enables infinite cache TTL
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
    // Warm up the most-visited modules so first HMR is instant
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
  // Pre-bundle deps that are slow to transform on first import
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
    // Exclude packages with broken source maps or complex peer deps
    exclude: ["motion", "framer-motion", "jspdf"],
    // Force re-bundle when lock file changes
    force: false,
  },
  // esbuild transform options (applies to both dev and build)
  esbuild: {
    // Drop console.log in production to shave a few KB and improve perf
    drop: process.env.NODE_ENV === "production" ? ["console", "debugger"] : [],
    // Pure annotation — tree-shake React.createElement in JSX
    pure:
      process.env.NODE_ENV === "production" ? ["console.log", "console.debug", "console.info"] : [],
    legalComments: "none",
  },
});
