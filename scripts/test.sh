#!/usr/bin/env bash
# Run every check this repository has. Stops at the first failure.
#
#   scripts/test.sh            everything
#   scripts/test.sh --quick    the port check and the plugin validator only
set -euo pipefail
cd "$(dirname "$0")/.."
root=$PWD

echo "== port check"
node scripts/check-port.mjs

echo "== shell syntax"
bash -n scripts/test.sh
bash -n skills/ramen-mode/scripts/worktree-audit.sh
bash -n skills/show-me-your-work/scripts/log.sh
sh -n skills/ramen-mode/scripts/watch-pr/watch-pr
sh -n skills/statechart/scripts/statechart

if command -v claude >/dev/null 2>&1; then
	echo "== claude plugin validate"
	claude plugin validate . --json | node -e '
		const report = JSON.parse(require("node:fs").readFileSync(0, "utf8"));
		const problems = [];
		if (!report.success) problems.push("the validator rejected the plugin");
		for (const error of report.manifest.errors) problems.push(`${error.path}: ${error.message}`);
		if (report.provides.skills.length !== 63) problems.push(`${report.provides.skills.length} skills exposed, expected 63`);
		const agents = report.provides.agents.join(" ");
		if (agents !== "ramenstack:comment-sicko ramenstack:ramen-agent") problems.push(`agents exposed: ${agents}`);
		if (report.provides.skills.some((name) => !name.startsWith("ramenstack:"))) problems.push("a skill is outside the ramenstack: namespace");
		for (const problem of problems) console.log(`FAIL ${problem}`);
		console.log(problems.length ? "plugin validation failed" : `${report.provides.skills.length} skills and ${report.provides.agents.length} agents exposed`);
		process.exit(problems.length ? 1 : 0);
	'
else
	echo "== claude plugin validate: skipped, the claude CLI is not installed"
fi

[ "${1:-}" = "--quick" ] && { echo "quick checks passed"; exit 0; }

echo "== statechart suite"
(
	cd skills/statechart/scripts
	npm install --ignore-scripts --no-audit --no-fund --no-package-lock >/dev/null
	# One upstream test builds a relative symlink out of the temp directory, which breaks when
	# that directory is itself reached through a symlink, as /var is on macOS.
	log=$(mktemp)
	status=0
	TMPDIR="$(cd "${TMPDIR:-/tmp}" && pwd -P)" node --disable-warning=ExperimentalWarning --test test/*.test.ts > "$log" 2>&1 || status=$?
	grep -E '^ℹ (tests|pass|fail|skipped) ' "$log" || true
	[ "$status" -eq 0 ] || { awk '/failing tests:/{found=1} found' "$log"; exit "$status"; }
)

echo "== PR watcher suite"
(
	cd skills/ramen-mode/scripts
	./watch-pr/watch-pr --help >/dev/null
	if command -v bun >/dev/null 2>&1; then
		bun install --frozen-lockfile >/dev/null
		bun test watch-pr
	else
		# The tests import bun:test. Vitest has the same describe, it and expect.
		config=$(mktemp -d)/vitest.config.mjs
		printf 'export default { root: %s, resolve: { alias: { "bun:test": "vitest" } }, test: { include: ["watch-pr/*.test.ts"] } };\n' "\"$PWD\"" > "$config"
		npx --yes vitest@5.1.2 run --config "$config"
	fi
)

echo "all checks passed"
