import { spawnSync } from "node:child_process";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REGISTRY = "https://registry.npmjs.org/";
const SCOPE = "@node-slider-captcha";
const ORG = "node-slider-captcha";
const PACKAGES = [
  { dir: "web-sdk", name: `${SCOPE}/web-sdk` },
  { dir: "react", name: `${SCOPE}/react` },
  { dir: "vue", name: `${SCOPE}/vue` },
  { dir: "angular", name: `${SCOPE}/angular` },
  { dir: "svelte", name: `${SCOPE}/svelte` },
  { dir: "solid", name: `${SCOPE}/solid` },
  { dir: "element", name: `${SCOPE}/element` },
];

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const flags = new Set(args.filter((arg) => arg.startsWith("--") && !arg.startsWith("--only=")));
const onlyArg = args.find((arg) => arg.startsWith("--only="));

if (flags.has("--help") || flags.has("-h")) {
  console.log(`Usage: npm run publish_2_npm -- [options]

Options:
  --dry-run             Pack and run npm publish --dry-run; publish nothing.
  --skip-checks         Skip local build, typecheck and test commands.
  --skip-git-check      Allow publishing from a dirty working tree.
  --skip-scope-check    Skip npm organization ownership check.
  --only=a,b            Publish only selected package directory names.
  --help                Show this help.

Packages are always processed in dependency order: web-sdk first, then adapters.
Already-published versions are skipped so an interrupted release can be resumed.`);
  process.exit(0);
}

const dryRun = flags.has("--dry-run");
const skipChecks = flags.has("--skip-checks");
const skipGitCheck = flags.has("--skip-git-check");
const skipScopeCheck = flags.has("--skip-scope-check");

function run(command, commandArgs, options = {}) {
  return spawnSync(command, commandArgs, {
    cwd: root,
    encoding: options.capture ? "utf8" : undefined,
    stdio: options.capture ? "pipe" : "inherit",
    env: process.env,
  });
}

function fail(message) {
  console.error(`\n[publish_2_npm] ${message}`);
  process.exit(1);
}

function selectedPackages() {
  if (!onlyArg) return PACKAGES;
  const requested = onlyArg.slice("--only=".length).split(",").map((item) => item.trim()).filter(Boolean);
  if (requested.length === 0) fail("--only requires at least one package directory name");
  const unknown = requested.filter((name) => !PACKAGES.some((pkg) => pkg.dir === name));
  if (unknown.length) fail(`Unknown --only package(s): ${unknown.join(", ")}`);
  return PACKAGES.filter((pkg) => requested.includes(pkg.dir));
}

async function inspectPackages(packages) {
  const versions = JSON.parse(await readFile(path.join(root, "versions.json"), "utf8"));
  const expectedVersion = versions.sdk;
  if (typeof expectedVersion !== "string" || !/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(expectedVersion)) {
    fail(`versions.json: invalid sdk version ${String(expectedVersion)}`);
  }
  for (const entry of packages) {
    const pkgPath = path.join(root, "packages", entry.dir, "package.json");
    const pkg = JSON.parse(await readFile(pkgPath, "utf8"));
    if (pkg.name !== entry.name) fail(`${pkgPath}: package name must be ${entry.name}`);
    if (pkg.version !== expectedVersion) fail(`${pkgPath}: version ${pkg.version} does not match versions.json sdk ${expectedVersion}`);
    if (entry.dir !== "web-sdk" && pkg.dependencies?.["@node-slider-captcha/web-sdk"] !== expectedVersion) {
      fail(`${pkgPath}: @node-slider-captcha/web-sdk dependency must match SDK ${expectedVersion}`);
    }
    if (pkg.license !== "MIT") fail(`${pkgPath}: license must be MIT`);
    if (pkg.publishConfig?.access !== "public") fail(`${pkgPath}: publishConfig.access must be public`);
    if (pkg.publishConfig?.registry !== REGISTRY) fail(`${pkgPath}: publishConfig.registry must be ${REGISTRY}`);
    try {
      await access(path.join(root, "packages", entry.dir, "dist", "index.js"));
      await access(path.join(root, "packages", entry.dir, "dist", "index.cjs"));
      await access(path.join(root, "packages", entry.dir, "dist", "types", "index.d.ts"));
      await access(path.join(root, "packages", entry.dir, "LICENSE"));
    } catch {
      fail(`${entry.name}: missing build output or LICENSE; run npm run build first`);
    }
    entry.version = expectedVersion;
  }
  return expectedVersion;
}

function checkRegistry() {
  const result = run("npm", ["config", "get", "registry"], { capture: true });
  if (result.status !== 0) fail("Could not read npm registry configuration");
  const registry = result.stdout.trim();
  if (registry !== REGISTRY) fail(`npm registry is ${registry}; set npm config registry to ${REGISTRY} before publishing`);
}

function checkLogin() {
  const result = run("npm", ["whoami", `--registry=${REGISTRY}`], { capture: true });
  if (result.status !== 0) fail("Not logged in to official npm. Run: npm login --auth-type=web --registry=https://registry.npmjs.org/");
  const user = result.stdout.trim().split("\n").at(-1);
  console.log(`[publish_2_npm] official npm user: ${user}`);
}

function checkScope() {
  const result = run("npm", ["org", "ls", ORG, `--registry=${REGISTRY}`], { capture: true });
  if (result.status !== 0 || !result.stdout.includes("owner")) {
    fail(`The ${SCOPE} scope is not available to this account. Create the ${ORG} npm Organization first, then retry.`);
  }
  console.log(`[publish_2_npm] scope ${SCOPE} is available`);
}

function checkGit() {
  if (skipGitCheck) return;
  const result = run("git", ["status", "--porcelain"], { capture: true });
  if (result.status !== 0) fail("Could not inspect Git working tree");
  if (result.stdout.trim()) fail("Git working tree is not clean. Commit release changes first or pass --skip-git-check.");
}

function isPublished(name, version) {
  const result = run("npm", ["view", `${name}@${version}`, "version", `--registry=${REGISTRY}`, "--json"], { capture: true });
  if (result.status === 0) {
    try {
      const value = JSON.parse(result.stdout);
      return value === version || (Array.isArray(value) && value.includes(version));
    } catch {
      return result.stdout.includes(version);
    }
  }
  if (`${result.stderr ?? ""}${result.stdout ?? ""}`.includes("E404")) return false;
  fail(`Could not query ${name}@${version} from npm: ${result.stderr || result.stdout}`);
}

const packages = selectedPackages();
console.log(`[publish_2_npm] ${dryRun ? "DRY RUN" : "RELEASE"} — registry ${REGISTRY}`);
console.log(`[publish_2_npm] packages: ${packages.map((pkg) => pkg.name).join(", ")}`);
checkRegistry();

if (!skipChecks && !dryRun) {
  console.log("\n[publish_2_npm] running build and checks");
  if (run("npm", ["run", "build"]).status !== 0) fail("npm run build failed");
  if (run("npm", ["run", "check"]).status !== 0) fail("npm run check failed");
}

const version = await inspectPackages(packages);
checkLogin();
if (!skipScopeCheck) checkScope();
if (!dryRun) checkGit();

for (const pkg of packages) {
  console.log(`\n[publish_2_npm] ${pkg.name}@${version}`);
  if (!dryRun && isPublished(pkg.name, version)) {
    console.log(`[publish_2_npm] already published — skipped`);
    continue;
  }
  const publishArgs = ["publish", "--workspace", pkg.name, "--access", "public", `--registry=${REGISTRY}`];
  if (dryRun) publishArgs.push("--dry-run");
  const result = run("npm", publishArgs);
  if (result.status !== 0) {
    fail(`${pkg.name}@${version} failed to publish. Fix the error and rerun; already-published packages will be skipped.`);
  }
}

console.log(`\n[publish_2_npm] completed ${packages.length} package(s)${dryRun ? " (dry run)" : ""}`);
