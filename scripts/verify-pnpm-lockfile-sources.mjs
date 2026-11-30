import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const lockfilePath = resolve(process.cwd(), "pnpm-lock.yaml");
const lockfileContent = readFileSync(lockfilePath, "utf8");

// Keep the source allow-list explicit so lockfile URL additions are reviewed.
const allowedHosts = new Set(["registry.npmjs.org", "npm.pkg.github.com"]);
// pnpm records maintainer deprecation copy in the lockfile. Those notices are not fetch sources.
const sourceLines = lockfileContent.split("\n").filter((line) => !/^\s*deprecated:/.test(line));
const urlMatches = sourceLines.flatMap((line) =>
  Array.from(line.matchAll(/https?:\/\/[^\s'"]+/g), ([match]) => match),
);
const violations = [];

for (const rawUrl of urlMatches) {
  let parsedUrl;

  try {
    parsedUrl = new URL(rawUrl);
  } catch {
    violations.push(`Invalid URL found in pnpm-lock.yaml: ${rawUrl}`);
    continue;
  }

  if (parsedUrl.protocol !== "https:") {
    violations.push(`Non-HTTPS URL is not allowed: ${rawUrl}`);
  }

  if (!allowedHosts.has(parsedUrl.hostname)) {
    violations.push(`Host is not in the allow-list (${parsedUrl.hostname}): ${rawUrl}`);
  }
}

if (violations.length > 0) {
  console.error("pnpm lockfile source validation failed.");
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log(`pnpm lockfile source validation passed (${urlMatches.length} URL entries checked).`);
