import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["./src/index.ts", "./src/worker.ts"],
  format: ["esm"],
  noExternal: [/^@repo\//],
  shims: true,
  banner: {
    js: `import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);`,
  },
  splitting: false,




  bundle: true,
  outDir: "./dist",
  clean: true,
  env: { IS_SERVER_BUILD: "true" },
  loader: { ".json": "json" },
  minify: true,
  sourcemap: false,
});
