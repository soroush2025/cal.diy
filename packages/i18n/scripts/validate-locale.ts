import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";

import type { Issue, LocaleValidationResult } from "../validateLocale";
import { validateLocale } from "../validateLocale";

const MAX_ISSUES_PER_KIND = 50;
const LOCALES_DIR = path.resolve(__dirname, "..", "locales");
const USAGE =
  "Usage: npx ts-node --transpile-only packages/i18n/scripts/validate-locale.ts <locale> [--no-strict] [--json <file>]";

type CliArgs = { locale: string; strict: boolean; jsonPath: string | null };

function parseArgs(argv: string[]): CliArgs | null {
  let locale: string | null = null;
  let strict = true;
  let jsonPath: string | null = null;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--no-strict") {
      strict = false;
    } else if (arg === "--strict") {
      strict = true;
    } else if (arg === "--json") {
      jsonPath = argv[++i] ?? null;
      if (!jsonPath) return null;
    } else if (arg.startsWith("-") || locale !== null) {
      return null;
    } else {
      locale = arg;
    }
  }

  if (!locale || locale === "en") return null;
  return { locale, strict, jsonPath };
}

function readLocaleFile(locale: string): unknown {
  const filePath = path.join(LOCALES_DIR, locale, "common.json");
  try {
    return JSON.parse(readFileSync(filePath, "utf8"));
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`Unable to read ${filePath}: ${reason}`);
  }
}

function groupByKind(issues: Issue[]) {
  const groups = new Map<string, Issue[]>();
  for (const issue of issues) {
    const group = groups.get(issue.kind) ?? [];
    group.push(issue);
    groups.set(issue.kind, group);
  }
  return groups;
}

function printIssues(heading: string, issues: Issue[]) {
  console.log(`\n${heading}: ${issues.length}`);
  for (const [kind, group] of groupByKind(issues)) {
    console.log(`\n  [${kind}] ${group.length}`);
    for (const issue of group.slice(0, MAX_ISSUES_PER_KIND)) {
      console.log(`    ${issue.key}: ${issue.message}`);
    }
    if (group.length > MAX_ISSUES_PER_KIND) {
      console.log(`    ... and ${group.length - MAX_ISSUES_PER_KIND} more (use --json for the full report)`);
    }
  }
}

function printReport(locale: string, strict: boolean, result: LocaleValidationResult) {
  const { coverage } = result;
  console.log(`Locale: ${locale} (${strict ? "strict" : "non-strict"})`);
  console.log(`Coverage: ${coverage.translated}/${coverage.total} keys (${coverage.percent}%)`);
  printIssues("Errors", result.errors);
  printIssues("Warnings", result.warnings);
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args) {
    console.error(USAGE);
    return 2;
  }

  let result: LocaleValidationResult;
  try {
    result = validateLocale(readLocaleFile("en"), readLocaleFile(args.locale), {
      strict: args.strict,
      locale: args.locale,
    });
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    return 2;
  }

  printReport(args.locale, args.strict, result);

  if (args.jsonPath) {
    const report = { locale: args.locale, strict: args.strict, ...result };
    writeFileSync(args.jsonPath, `${JSON.stringify(report, null, 2)}\n`);
    console.log(`\nFull report written to ${args.jsonPath}`);
  }

  return result.errors.length > 0 ? 1 : 0;
}

process.exitCode = main();
