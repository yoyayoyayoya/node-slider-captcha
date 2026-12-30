import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const reactPackage = path.join(root, "packages", "react");
const dist = path.join(reactPackage, "dist");
const template = path.join(reactPackage, "vendor");
const output = path.join(root, "release", "vendor", "slider-captcha");
const vendorRoot = path.join(root, "release", "vendor");
const downloads = path.join(root, "public", "downloads");

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

for (const [from, to] of [
  [path.join(dist, "index.js"), path.join(output, "index.js")],
  [path.join(dist, "index.js.map"), path.join(output, "index.js.map")],
  [path.join(template, "index.d.ts"), path.join(output, "index.d.ts")],
  [path.join(template, "README.md"), path.join(output, "README.md")],
  [path.join(template, "README.en.md"), path.join(output, "README.en.md")],
]) {
  await copyFile(from, to);
}

const packageJson = JSON.parse(await readFile(path.join(reactPackage, "package.json"), "utf8"));
const versions = JSON.parse(await readFile(path.join(root, "versions.json"), "utf8"));
if (packageJson.version !== versions.sdk) {
  throw new Error(`React SDK ${packageJson.version} does not match versions.json sdk ${versions.sdk}`);
}
const runtime = await readFile(path.join(output, "index.js"));
const manifest = {
  name: "@node-slider-captcha/react-vendor",
  version: packageJson.version,
  format: "esm",
  entry: "index.js",
  types: "index.d.ts",
  peerDependencies: { react: ">=18.0.0" },
  integrity: { algorithm: "sha256", value: createHash("sha256").update(runtime).digest("hex") },
};
await writeFile(path.join(output, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);

const archiveName = `node-slider-captcha-react-vendor-${manifest.version}.zip`;
const archivePath = path.join(root, "release", archiveName);
await rm(archivePath, { force: true });
const zip = spawnSync("zip", ["-qr", archivePath, "slider-captcha"], { cwd: vendorRoot });
if (zip.status !== 0) throw new Error(`Could not create ${archiveName}: ${zip.stderr?.toString() ?? "zip failed"}`);
await mkdir(downloads, { recursive: true });
const publishedArchive = path.join(downloads, archiveName);
await copyFile(archivePath, publishedArchive);
const archiveHash = createHash("sha256").update(await readFile(publishedArchive)).digest("hex");
await writeFile(path.join(downloads, "SHA256SUMS"), `${archiveHash}  ${archiveName}\n`);

console.log(`vendor SDK ${manifest.version} → ${path.relative(root, output)}`);
console.log(`sha256 ${manifest.integrity.value}`);
console.log(`download /downloads/${archiveName}`);
