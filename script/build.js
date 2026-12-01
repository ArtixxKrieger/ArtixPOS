#!/usr/bin/env node

import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

console.log("\n Building full-stack application for production...\n");

const ESBUILD_BASE = [
  "--bundle",
  "--platform=node",
  "--format=cjs",
  "--target=node18",
  "--packages=external",
  "--minify",
  "--tsconfig=tsconfig.json",
].join(" ");

try {
  const distDir = path.join(projectRoot, "dist");
  if (!fs.existsSync(distDir)) fs.mkdirSync(distDir, { recursive: true });

  const dkEsbuildDir = path.join(projectRoot, "node_modules/drizzle-kit/node_modules/esbuild");
  if (fs.existsSync(dkEsbuildDir)) {
    fs.rmSync(dkEsbuildDir, { recursive: true, force: true });
    console.log("✓ drizzle-kit esbuild conflict resolved\n");
  }


  console.log("[1/4] Building frontend with Vite...");
  try {
    execSync("npx vite build", { stdio: "inherit", cwd: projectRoot });
    console.log("✓ Frontend built to dist/public\n");
  } catch (err) {
    console.warn("⚠  Vite build failed:", err.message, "\n");
  }

  console.log("[2/4] Bundling server/index.ts → dist/index.cjs...");
  execSync(
    `npx esbuild server/index.ts ${ESBUILD_BASE} --outfile=dist/index.cjs`,
    { stdio: "inherit", cwd: projectRoot }
  );
  console.log("✓ dist/index.cjs ready\n");

  console.log("[3/4] Bundling server/cluster.ts → dist/cluster.cjs...");
  execSync(
    `npx esbuild server/cluster.ts ${ESBUILD_BASE} --outfile=dist/cluster.cjs`,
    { stdio: "inherit", cwd: projectRoot }
  );
  console.log("✓ dist/cluster.cjs ready\n");

  console.log("[4/4] Copying migrations...");
  const migrationsSource = path.join(projectRoot, "migrations");
  const migrationsTarget = path.join(distDir, "migrations");
  if (fs.existsSync(migrationsSource)) {
    try {
      if (fs.existsSync(migrationsTarget)) {
        fs.rmSync(migrationsTarget, { recursive: true, force: true });
      }
      const copyDir = (src, dest) => {
        if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
        for (const file of fs.readdirSync(src)) {
          const s = path.join(src, file);
          const d = path.join(dest, file);
          fs.lstatSync(s).isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d);
        }
      };
      copyDir(migrationsSource, migrationsTarget);
      console.log("✓ Migrations copied\n");
    } catch (err) {
      console.warn("⚠  Could not copy migrations:", err.message, "\n");
    }
  } else {
    console.log("  (no migrations directory — skipped)\n");
  }

  const size = (file) => {
    const p = path.join(distDir, file);
    if (!fs.existsSync(p)) return "MISSING";
    const kb = (fs.statSync(p).size / 1024).toFixed(0);
    return `${kb} KB ✓`;
  };

  console.log(" Build complete!");
  console.log(`  Frontend        : dist/public           (${fs.existsSync(path.join(distDir, "public")) ? "✓" : "MISSING"})`);
  console.log(`  Server          : dist/index.cjs        ${size("index.cjs")}`);
  console.log(`  Cluster (prod)  : dist/cluster.cjs      ${size("cluster.cjs")}`);
  console.log("\n  Single-process  : node ./dist/index.cjs");
  console.log("  Multi-core      : node ./dist/cluster.cjs\n");

} catch (error) {
  console.error("\n Build failed:", error.message);
  process.exit(1);
}
