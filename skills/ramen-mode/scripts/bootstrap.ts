import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const scriptsDirectory = import.meta.dirname;
const nodeModulesDirectory = join(scriptsDirectory, "node_modules");
const commanderPackagePath = join(
  nodeModulesDirectory,
  "commander",
  "package.json"
);
const installKeyPath = join(
  nodeModulesDirectory,
  ".ramen-mode-tools-install-key"
);

// Bun installs from bun.lock. Node installs from package-lock.json with npm. `npm install` keeps the
// packages that are already there, where `npm ci` would delete them under a watcher that is running.
const runsOnBun = typeof process.versions.bun === "string";
const lockfileName = runsOnBun ? "bun.lock" : "package-lock.json";
const installCommand = runsOnBun
  ? [process.execPath, "install", "--frozen-lockfile"]
  : ["npm", "install", "--omit=dev", "--no-save", "--ignore-scripts", "--no-audit", "--no-fund"];
const installLabel = runsOnBun
  ? "bun install --frozen-lockfile"
  : "npm install --omit=dev";

function currentInstallKey(): string {
  return createHash("sha256")
    .update(readFileSync(join(scriptsDirectory, "package.json")))
    .update("\0")
    .update(readFileSync(join(scriptsDirectory, lockfileName)))
    .digest("hex");
}

export function ensureDependenciesInstalled(): void {
  const installKey = currentInstallKey();
  if (
    existsSync(commanderPackagePath) &&
    existsSync(installKeyPath) &&
    readFileSync(installKeyPath, "utf8").trim() === installKey
  ) {
    return;
  }

  const result = spawnSync(installCommand[0], installCommand.slice(1), {
    cwd: scriptsDirectory,
    encoding: "utf8",
  });
  if (result.error) {
    throw new Error(`${installLabel} could not start: ${result.error.message}`);
  }
  if (result.status !== 0) {
    process.stdout.write(result.stdout);
    process.stderr.write(result.stderr);
    throw new Error(`${installLabel} exited with status ${result.status}`);
  }
  if (!existsSync(commanderPackagePath)) {
    throw new Error(`${installLabel} completed without installing commander`);
  }

  writeFileSync(installKeyPath, `${installKey}\n`);

  const restarted = spawnSync(
    process.execPath,
    [...process.execArgv, ...process.argv.slice(1)],
    { cwd: process.cwd(), env: process.env, stdio: "inherit" }
  );
  process.exit(restarted.status ?? 1);
}
