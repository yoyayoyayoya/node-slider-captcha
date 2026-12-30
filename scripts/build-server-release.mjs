import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { chmod, cp, mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const TARGETS = {
  "linux-x64": {
    os: "linux", cpu: "x64", libc: "glibc", archive: "tar.gz",
    required: ["@img/sharp-linux-x64", "@img/sharp-libvips-linux-x64"], scripts: ["start.sh", "node-slider-captcha.service"],
  },
  "linux-arm64": {
    os: "linux", cpu: "arm64", libc: "glibc", archive: "tar.gz",
    required: ["@img/sharp-linux-arm64", "@img/sharp-libvips-linux-arm64"], scripts: ["start.sh", "node-slider-captcha.service"],
  },
  "win32-x64": {
    os: "win32", cpu: "x64", libc: null, archive: "zip",
    required: ["@img/sharp-win32-x64"], scripts: ["start.cmd"],
  },
};

const args = process.argv.slice(2);
const targetIndex = args.indexOf("--target");
const targetName = targetIndex >= 0 ? args[targetIndex + 1] : undefined;
if (!targetName || !(targetName in TARGETS)) {
  throw new Error(`Usage: node scripts/build-server-release.mjs --target <${Object.keys(TARGETS).join("|")}>`);
}
const target = TARGETS[targetName];
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rootPackage = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
const versions = JSON.parse(await readFile(path.join(root, "versions.json"), "utf8"));
const version = versions.server;
const folder = `node-slider-captcha-server-${version}-${targetName}`;
const buildRoot = path.join(root, "release", ".build", "server", targetName);
const packageRoot = path.join(buildRoot, folder);
const archive = path.join(root, "release", `${folder}.${target.archive}`);

await rm(buildRoot, { recursive: true, force: true });
await rm(archive, { force: true });
await mkdir(path.join(packageRoot, "deploy"), { recursive: true });
await cp(path.join(root, "dist"), path.join(packageRoot, "dist"), { recursive: true });
await cp(path.join(root, "assets"), path.join(packageRoot, "assets"), { recursive: true });
await cp(path.join(root, "deploy", "server", ".env.example"), path.join(packageRoot, ".env.example"));
await cp(path.join(root, "deploy", "server", "README.md"), path.join(packageRoot, "README.md"));
await cp(path.join(root, "deploy", "server", "README.en.md"), path.join(packageRoot, "README.en.md"));
for (const script of target.scripts) {
  await cp(path.join(root, "deploy", "server", script), path.join(packageRoot, "deploy", script));
}
await cp(path.join(root, "deploy", "server", "nginx.conf.example"), path.join(packageRoot, "deploy", "nginx.conf.example"));
if (target.os === "linux") await chmod(path.join(packageRoot, "deploy", "start.sh"), 0o755);

const deploymentPackage = {
  name: "node-slider-captcha-server-release",
  version,
  private: true,
  type: "module",
  engines: { node: ">=24" },
  scripts: { start: "node --env-file-if-exists=.env dist/index.js" },
  dependencies: rootPackage.dependencies,
};
await writeFile(path.join(packageRoot, "package.json"), `${JSON.stringify(deploymentPackage, null, 2)}\n`);
await writeFile(
  path.join(packageRoot, "VERSION"),
  `version=${version}\ntarget=${targetName}\nos=${target.os}\ncpu=${target.cpu}\nnode>=24\nbuiltAt=${new Date().toISOString()}\n`,
);

const npmArgs = [
  "install", "--omit=dev", "--ignore-scripts", "--no-audit", "--no-fund", "--package-lock=false",
  "--registry=https://registry.npmjs.org", `--os=${target.os}`, `--cpu=${target.cpu}`,
];
if (target.libc) npmArgs.push(`--libc=${target.libc}`);
const install = spawnSync("npm", npmArgs, { cwd: packageRoot, stdio: "inherit", env: process.env });
if (install.status !== 0) throw new Error(`Could not install ${targetName} production dependencies`);
for (const required of [...target.required, "fastify"]) {
  await stat(path.join(packageRoot, "node_modules", required, "package.json"));
}

if (target.archive === "tar.gz") {
  const tar = spawnSync("tar", ["-czf", archive, "-C", buildRoot, folder], {
    env: { ...process.env, COPYFILE_DISABLE: "1" }, encoding: "utf8",
  });
  if (tar.status !== 0) throw new Error(`tar failed: ${tar.stderr}`);
} else {
  const zip = spawnSync("zip", ["-qr", archive, folder], { cwd: buildRoot, encoding: "utf8" });
  if (zip.status !== 0) throw new Error(`zip failed: ${zip.stderr}`);
}

async function directorySize(directory) {
  let total = 0;
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name);
    total += entry.isDirectory() ? await directorySize(entryPath) : (await stat(entryPath)).size;
  }
  return total;
}

const compressedBytes = (await stat(archive)).size;
const unpackedBytes = await directorySize(packageRoot);
const digest = createHash("sha256").update(await readFile(archive)).digest("hex");
await writeFile(`${archive}.sha256`, `${digest}  ${path.basename(archive)}\n`);
await rm(buildRoot, { recursive: true, force: true });
const report = {
  artifact: path.basename(archive), target: targetName, os: target.os, cpu: target.cpu,
  compressedBytes, unpackedBytes, nodeRequirement: ">=24", sha256: digest,
};
await writeFile(path.join(root, "release", `server-${targetName}-size.json`), `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report));
