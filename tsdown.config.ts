import { defineConfig } from "tsdown";

const isDev = process.env.NODE_ENV === "development";
const isMinify = false;

export default defineConfig({
  // Entry points
  entry: {
    index: "src/index.ts",
    "components/index": "src/components/index.ts",
    "utils/index": "src/utils/index.ts",
  },

  // Output configuration
  outDir: "dist",
  format: ["es"], // ESM only
  platform: "browser",
  target: "es2020",

  // Optimization
  minify: isMinify, // Minify library which will be used in other project is bad idea
  treeshake: true, // Always tree-shake for optimal bundles
  clean: true, // Clean output directory before build

  // Source maps and debugging
  sourcemap: isMinify, // Source maps in development only

  // TypeScript declarations
  dts: {
    resolve: true, // Resolve type imports
    sourcemap: isMinify, // Disable .d.ts.map files
  },

  // File naming (stable for import maps)
  hash: false, // Predictable filenames for import maps

  // External dependencies (mark as external to avoid bundling)
  external: [],

  // Environment variables
  define: {
    __DEV__: isDev ? "true" : "false",
    __VERSION__: JSON.stringify(process.env.npm_package_version || "1.0.0"),
  },

  // Build feedback
  logLevel: "info",
});
