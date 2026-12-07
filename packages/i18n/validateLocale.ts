export type IssueKind =
  | "missing"
  | "extra"
  | "type"
  | "empty"
  | "placeholder"
  | "tag"
  | "nesting"
  | "variable"
  | "plural"
  | "untranslated"
  | "arabic-chars";

export type Issue = { key: string; kind: IssueKind; message: string };

export type LocaleCoverage = { total: number; translated: number; percent: number };

export type LocaleValidationResult = {
  errors: Issue[];
  warnings: Issue[];
  coverage: LocaleCoverage;
};

export type ValidateLocaleOptions = {
  /** When false, keys missing from the target are not reported; coverage still reflects them. */
  strict?: boolean;
  /** Enables locale-specific checks, currently only "fa". */
  locale?: string;
};

// Brand names and technical terms that are legitimately left in Latin script.
const UNTRANSLATED_ALLOWLIST = [
  "Cal.diy",
  "Cal.com",
  "Google",
  "Zoom",
  "Stripe",
  "API",
  "URL",
  "SAML",
  "OIDC",
  "SSO",
  "CSV",
  "ICS",
  "UTC",
  "OAuth",
  "Webhook",
  "iCloud",
  "Outlook",
  "Office 365",
  "Microsoft Teams",
  "Slack",
  "WhatsApp",
  "Telegram",
  "GitHub",
  "PayPal",
  "Zapier",
];

const PLACEHOLDER_PATTERN = /\{\{([^{}]*)\}\}/g;
const NESTING_PATTERN = /\$t\([^()]*\)/g;
// Event-name variables such as {Organiser}; the lookarounds keep {{placeholders}} out.
const VARIABLE_PATTERN = /(?<!\{)\{[A-Z][^{}]*\}(?!\})/g;
// Requires whitespace, "/" or ">" right after the name so "<john@example.com>" is not read as a tag.
const TAG_PATTERN = /<(\/)?(\d+|[a-z][a-z0-9]*)(?:\s[^<>]*?)?(\/)?>/g;
const LATIN_WORD_PATTERN = /[A-Za-z]{3,}/;
const ARABIC_YEH_OR_KAF_PATTERN = /[يك]/;
const PLURAL_ONE_SUFFIX = "_one";
const PLURAL_OTHER_SUFFIX = "_other";

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const brandPattern = new RegExp(
  `(?<![A-Za-z])(?:${[...UNTRANSLATED_ALLOWLIST]
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp)
    .join("|")})s?(?![A-Za-z])`,
  "gi"
);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function flatten(source: Record<string, unknown>, prefix = "", out = new Map<string, unknown>()) {
  for (const [name, value] of Object.entries(source)) {
    const path = prefix ? `${prefix}.${name}` : name;
    if (isRecord(value)) {
      flatten(value, path, out);
      continue;
    }
    out.set(path, value);
  }
  return out;
}

function normalizePlaceholder(inner: string) {
  const normalized = inner
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^-\s*/, "-")
    .replace(/\s*,\s*/g, ", ");
  return `{{${normalized}}}`;
}

function extractPlaceholders(value: string) {
  return Array.from(value.matchAll(PLACEHOLDER_PATTERN), (match) => normalizePlaceholder(match[1]));
}

function extractTags(value: string) {
  return Array.from(
    value.matchAll(TAG_PATTERN),
    (match) => `<${match[1] ?? ""}${match[2]}${match[3] ?? ""}>`
  );
}

function extractNestingTokens(value: string) {
  return Array.from(value.matchAll(NESTING_PATTERN), (match) => match[0].replace(/\s+/g, " "));
}

function extractVariables(value: string) {
  return Array.from(value.matchAll(VARIABLE_PATTERN), (match) => match[0]);
}

function countTokens(tokens: string[]) {
  const counts = new Map<string, number>();
  for (const token of tokens) {
    counts.set(token, (counts.get(token) ?? 0) + 1);
  }
  return counts;
}

function describeMultisetDifference(expected: string[], actual: string[]) {
  const expectedCounts = countTokens(expected);
  const actualCounts = countTokens(actual);
  const missing: string[] = [];
  const unexpected: string[] = [];

  for (const [token, count] of expectedCounts) {
    const diff = count - (actualCounts.get(token) ?? 0);
    for (let i = 0; i < diff; i++) missing.push(token);
  }
  for (const [token, count] of actualCounts) {
    const diff = count - (expectedCounts.get(token) ?? 0);
    for (let i = 0; i < diff; i++) unexpected.push(token);
  }

  if (missing.length === 0 && unexpected.length === 0) return null;

  const parts: string[] = [];
  if (missing.length > 0) parts.push(`missing ${missing.join(" ")}`);
  if (unexpected.length > 0) parts.push(`unexpected ${unexpected.join(" ")}`);
  return parts.join("; ");
}

function looksUntranslated(english: string) {
  const remainder = english
    .replace(PLACEHOLDER_PATTERN, " ")
    .replace(NESTING_PATTERN, " ")
    .replace(VARIABLE_PATTERN, " ")
    .replace(TAG_PATTERN, " ")
    .replace(brandPattern, " ");
  return LATIN_WORD_PATTERN.test(remainder);
}

function findPluralPairs(en: Map<string, unknown>) {
  const pairs: { one: string; other: string }[] = [];
  for (const key of en.keys()) {
    if (!key.endsWith(PLURAL_ONE_SUFFIX)) continue;
    const other = `${key.slice(0, -PLURAL_ONE_SUFFIX.length)}${PLURAL_OTHER_SUFFIX}`;
    if (en.has(other)) pairs.push({ one: key, other });
  }
  return pairs;
}

const TOKEN_CHECKS: { kind: IssueKind; label: string; extract: (value: string) => string[] }[] = [
  { kind: "placeholder", label: "Placeholder", extract: extractPlaceholders },
  { kind: "nesting", label: "Nesting token", extract: extractNestingTokens },
  { kind: "variable", label: "Variable", extract: extractVariables },
  { kind: "tag", label: "Tag", extract: extractTags },
];

function checkValue(key: string, english: string, value: string, locale: string | undefined) {
  const errors: Issue[] = [];
  const warnings: Issue[] = [];

  for (const check of TOKEN_CHECKS) {
    const diff = describeMultisetDifference(check.extract(english), check.extract(value));
    if (diff) {
      errors.push({ key, kind: check.kind, message: `${check.label} mismatch: ${diff}` });
    }
  }

  if (value === english && looksUntranslated(english)) {
    warnings.push({ key, kind: "untranslated", message: "Value is identical to English" });
  }

  if (locale === "fa" && ARABIC_YEH_OR_KAF_PATTERN.test(value)) {
    warnings.push({
      key,
      kind: "arabic-chars",
      message: "Contains Arabic yeh (ي) or kaf (ك); use Persian ی and ک",
    });
  }

  return { errors, warnings };
}

export function validateLocale(
  en: unknown,
  target: unknown,
  options: ValidateLocaleOptions = {}
): LocaleValidationResult {
  const { strict = true, locale } = options;

  if (!isRecord(en)) {
    throw new Error("validateLocale: the en locale must be a JSON object");
  }
  if (!isRecord(target)) {
    throw new Error("validateLocale: the target locale must be a JSON object");
  }

  const enFlat = flatten(en);
  const targetFlat = flatten(target);
  const errors: Issue[] = [];
  const warnings: Issue[] = [];
  let translated = 0;

  // A half-present plural pair is reported once as "plural", not again as "missing".
  const reportedAsPlural = new Set<string>();
  for (const { one, other } of findPluralPairs(enFlat)) {
    const hasOne = targetFlat.has(one);
    const hasOther = targetFlat.has(other);
    if (hasOne === hasOther) continue;
    const absent = hasOne ? other : one;
    reportedAsPlural.add(absent);
    errors.push({
      key: absent,
      kind: "plural",
      message: `Plural pair is incomplete: ${hasOne ? one : other} is present but ${absent} is not`,
    });
  }

  for (const [key, english] of enFlat) {
    if (!targetFlat.has(key)) {
      if (strict && !reportedAsPlural.has(key)) {
        errors.push({ key, kind: "missing", message: "Key is missing from the target locale" });
      }
      continue;
    }

    const value = targetFlat.get(key);
    if (typeof english !== "string") continue;

    if (typeof value !== "string") {
      errors.push({ key, kind: "type", message: `Expected a string but found ${describeType(value)}` });
      continue;
    }
    if (value.trim() === "") {
      errors.push({ key, kind: "empty", message: "Value is empty" });
      continue;
    }

    translated++;
    const issues = checkValue(key, english, value, locale);
    errors.push(...issues.errors);
    warnings.push(...issues.warnings);
  }

  for (const key of targetFlat.keys()) {
    if (!enFlat.has(key)) {
      errors.push({ key, kind: "extra", message: "Key does not exist in the English locale" });
    }
  }

  const total = enFlat.size;
  const percent = total === 0 ? 0 : Math.round((translated / total) * 10000) / 100;

  return { errors, warnings, coverage: { total, translated, percent } };
}

function describeType(value: unknown) {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value;
}
