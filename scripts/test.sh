#!/usr/bin/env bash
# Run every check this repository has. Stops at the first failure. CI runs this same script.
#
#   scripts/test.sh            everything
#   scripts/test.sh --lint     the lint checks: port check, shell scripts, plugin validator, types
#   scripts/test.sh --suites   the test suites of the bundled scripts
#
# A tool that is not installed is skipped on your machine. In CI (CI is set) a missing tool
# fails the run instead, so GitHub never skips a check.
set -euo pipefail
cd "$(dirname "$0")/.."

mode=${1:-all}
case "$mode" in
all | --lint | --suites) ;;
--quick) mode=--lint ;;
*) echo "usage: scripts/test.sh [--lint | --suites]" >&2; exit 2 ;;
esac

missing() {
	if [ -n "${CI:-}" ]; then
		echo "FAIL $1 is not installed, and CI runs every check" >&2
		exit 1
	fi
	echo "   skipped: $1 is not installed"
}

bash_scripts=(scripts/test.sh skills/ramen-mode/scripts/worktree-audit.sh skills/show-me-your-work/scripts/log.sh)
sh_scripts=(skills/ramen-mode/scripts/watch-pr/watch-pr skills/statechart/scripts/statechart)

lint() {
	echo "== port check"
	node scripts/check-port.mjs

	echo "== shell syntax"
	for script in "${bash_scripts[@]}"; do bash -n "$script"; done
	for script in "${sh_scripts[@]}"; do sh -n "$script"; done

	echo "== shellcheck"
	if command -v shellcheck >/dev/null 2>&1; then
		shellcheck --severity=warning "${bash_scripts[@]}" "${sh_scripts[@]}"
		echo "   ${#bash_scripts[@]} bash and ${#sh_scripts[@]} sh scripts clean"
	else
		missing shellcheck
	fi

	echo "== plugin validator"
	if command -v claude >/dev/null 2>&1; then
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
			console.log(problems.length ? "plugin validation failed" : `   ${report.provides.skills.length} skills and ${report.provides.agents.length} agents exposed`);
			process.exit(problems.length ? 1 : 0);
		'
	else
		missing "the claude CLI"
	fi

	echo "== PR watcher types"
	(
		cd skills/ramen-mode/scripts
		npm ci --ignore-scripts --no-audit --no-fund >/dev/null
		npx --no-install tsc --project watch-pr/tsconfig.json --noEmit --strict
		echo "   no type errors"
	)
}

suites() {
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
}

case "$mode" in
all) lint; suites; echo "all checks passed" ;;
--lint) lint; echo "lint passed" ;;
--suites) suites; echo "suites passed" ;;
esac
