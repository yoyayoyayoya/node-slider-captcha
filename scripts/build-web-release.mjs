import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const versions = JSON.parse(await readFile(path.join(root, "versions.json"), "utf8"));
const version = versions.site;
const sitePackage = JSON.parse(await readFile(path.join(root, "examples", "site", "package.json"), "utf8"));
if (sitePackage.version !== version) {
  throw new Error(`Web site ${sitePackage.version} does not match versions.json site ${version}`);
}
const folder = `node-slider-captcha-web-${version}`;
const buildRoot = path.join(root, "release", ".build", "web");
const packageRoot = path.join(buildRoot, folder);
const archive = path.join(root, "release", `${folder}.zip`);

await rm(buildRoot, { recursive: true, force: true });
await mkdir(packageRoot, { recursive: true });

await cp(path.join(root, "public"), packageRoot, {
  recursive: true,
  filter: (source) => !source.endsWith(".map"),
});
await cp(path.join(root, "deploy", "web", "README.md"), path.join(packageRoot, "README.md"));
await cp(path.join(root, "deploy", "web", "README.en.md"), path.join(packageRoot, "README.en.md"));
await cp(path.join(root, "deploy", "web", "nginx.conf.example"), path.join(packageRoot, "nginx.conf.example"));

await rm(archive, { force: true });
const zip = spawnSync("zip", ["-qr", archive, folder], { cwd: buildRoot, encoding: "utf8" });
if (zip.status !== 0) throw new Error(`zip failed: ${zip.stderr}`);

async function directorySize(directory) {
  let total = 0;
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    total += entry.isDirectory() ? await directorySize(target) : (await stat(target)).size;
  }
  return total;
}

const compressedBytes = (await stat(archive)).size;
const unpackedBytes = await directorySize(packageRoot);
const digest = createHash("sha256").update(await readFile(archive)).digest("hex");
await writeFile(`${archive}.sha256`, `${digest}  ${path.basename(archive)}\n`);
await rm(buildRoot, { recursive: true, force: true });
await writeFile(
  path.join(root, "release", "web-size.json"),
  `${JSON.stringify({ artifact: path.basename(archive), target: "static-web", compressedBytes, unpackedBytes, sha256: digest }, null, 2)}\n`,
);
console.log(JSON.stringify({ artifact: path.basename(archive), compressedBytes, unpackedBytes }));
