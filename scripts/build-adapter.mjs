import { rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const EXTERNAL = {
  vue: ["vue"],
  angular: ["@angular/core"],
  svelte: ["svelte"],
  solid: ["solid-js"],
  element: [],
};
const name = process.argv[2];
if (!name || !(name in EXTERNAL)) throw new Error(`Usage: node scripts/build-adapter.mjs <${Object.keys(EXTERNAL).join("|")}>`);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pkg = path.join(root, "packages", name);
const dist = path.join(pkg, "dist");
await rm(dist, { recursive: true, force: true });
const shared = {
  entryPoints: [path.join(pkg, "src", "index.ts")], bundle: true, platform: "browser", target: ["es2020"],
  external: EXTERNAL[name], sourcemap: true, legalComments: "none", logLevel: "info",
};
await Promise.all([
  build({ ...shared, format: "esm", outfile: path.join(dist, "index.js") }),
  build({ ...shared, format: "cjs", outfile: path.join(dist, "index.cjs") }),
]);
