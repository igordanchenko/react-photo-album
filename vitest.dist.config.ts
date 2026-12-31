import { defineConfig } from "vitest/config";

/** Runs the public API specs against the build output. Requires `npm run build`. */
export default defineConfig({
  resolve: {
    // goes through `exports` in package.json, so internal modules do not resolve
    alias: [{ find: /^(?:\.\.\/)+src(?=\/|$)/, replacement: "react-photo-album" }],
  },
  test: {
    dir: "test/api",
    environment: "jsdom",
    setupFiles: "./test/vitest.setup.ts",
    // cached transforms keep resolved paths, so changes to `exports` would go unnoticed
    fsModuleCache: false,
  },
});
