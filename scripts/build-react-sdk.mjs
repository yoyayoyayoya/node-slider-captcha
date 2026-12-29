import { rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pkg = path.join(root, "packages", "react");
const dist = path.join(pkg, "dist");

await rm(dist, { recursive: true, force: true });

const shared = {
  entryPoints: [path.join(pkg, "src", "index.ts")],
  bundle: true,
  platform: "browser",
  target: ["es2020"],
  external: ["react"],
  sourcemap: true,
  legalComments: "none",
  logLevel: "info",
};

await Promise.all([
  build({ ...shared, format: "esm", outfile: path.join(dist, "index.js") }),
  build({ ...shared, format: "cjs", outfile: path.join(dist, "index.cjs") }),
]);
