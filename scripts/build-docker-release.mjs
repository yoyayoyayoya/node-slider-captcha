import { createHash } from "node:crypto";
import { createReadStream, createWriteStream } from "node:fs";
import { spawnSync } from "node:child_process";
import { mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";
import { createGzip } from "node:zlib";

const PLATFORMS = {
  "linux/amd64": { arch: "amd64", output: "linux-amd64" },
  "linux/arm64": { arch: "arm64", output: "linux-arm64" },
};
const args = process.argv.slice(2);
const platformIndex = args.indexOf("--platform");
const platform = platformIndex >= 0 ? args[platformIndex + 1] : undefined;
if (!platform || !(platform in PLATFORMS)) {
  throw new Error(`Usage: node scripts/build-docker-release.mjs --platform <${Object.keys(PLATFORMS).join("|")}>`);
}
const target = PLATFORMS[platform];
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const versions = JSON.parse(await readFile(path.join(root, "versions.json"), "utf8"));
const version = versions.server;
const image = `node-slider-captcha-server:${version}-${target.arch}`;
const artifact = path.join(root, "release", `node-slider-captcha-server-docker-${version}-${target.output}.tar.gz`);
const rawImage = path.join(root, "release", ".build", `node-slider-captcha-server-${version}-${target.output}.docker.tar`);

await mkdir(path.dirname(rawImage), { recursive: true });
await rm(rawImage, { force: true });
await rm(artifact, { force: true });
const build = spawnSync(
  "docker",
  [
    "build", "--platform", platform, "--tag", image,
    "--label", `org.opencontainers.image.version=${version}`,
    "--label", "org.opencontainers.image.title=Node Slider Captcha Server", ".",
  ],
  { cwd: root, stdio: "inherit" },
);
if (build.status !== 0) throw new Error("Docker build failed");

const inspect = spawnSync("docker", ["image", "inspect", image, "--format", "{{json .}}"], { encoding: "utf8" });
if (inspect.status !== 0) throw new Error(inspect.stderr);
const metadata = JSON.parse(inspect.stdout);
if (metadata.Os !== "linux" || metadata.Architecture !== target.arch) {
  throw new Error(`Unexpected image platform: ${metadata.Os}/${metadata.Architecture}; expected ${platform}`);
}
const save = spawnSync("docker", ["save", "--output", rawImage, image], { stdio: "inherit" });
if (save.status !== 0) throw new Error("docker save failed");
await pipeline(createReadStream(rawImage), createGzip({ level: 9 }), createWriteStream(artifact));
const savedTarBytes = (await stat(rawImage)).size;
await rm(rawImage, { force: true });

const compressedBytes = (await stat(artifact)).size;
const digest = createHash("sha256").update(await readFile(artifact)).digest("hex");
await writeFile(`${artifact}.sha256`, `${digest}  ${path.basename(artifact)}\n`);
const report = {
  artifact: path.basename(artifact), image, target: target.output, platform,
  compressedBytes, savedTarBytes, imageSizeBytes: metadata.Size, sha256: digest,
};
await writeFile(path.join(root, "release", `docker-${target.arch}-size.json`), `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report));
