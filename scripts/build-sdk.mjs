import { rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sdk = path.join(root, "packages", "web-sdk");
const dist = path.join(sdk, "dist");
const browserBundle = path.join(root, "public", "sdk");

await rm(dist, { recursive: true, force: true });
await rm(browserBundle, { recursive: true, force: true });

const shared = {
  entryPoints: [path.join(sdk, "src", "index.ts")],
  bundle: true,
  platform: "browser",
  target: ["es2020"],
  sourcemap: true,
  legalComments: "none",
  logLevel: "info",
};

await Promise.all([
  build({ ...shared, format: "esm", outfile: path.join(dist, "index.js") }),
  build({ ...shared, format: "cjs", outfile: path.join(dist, "index.cjs") }),
  build({
    ...shared,
    format: "esm",
    minify: true,
    sourcemap: false,
    outfile: path.join(browserBundle, "index.js"),
  }),
]);
