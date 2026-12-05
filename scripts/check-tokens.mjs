// Перевірка заборон ADR-024 / ADR-005. Запуск: npm run check:tokens
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, extname, relative, sep } from "node:path";

const ROOTS = ["app", "components", "lib"];
const EXTS = new Set([".ts", ".tsx", ".css"]);
const SKIP_FILES = new Set([["app", "globals.css"].join(sep)]);
const ALLOWED_STEPS = new Set(["0", "1", "2", "3", "4", "6", "8", "12"]);
const IGNORE = "check-tokens-ignore";

const SPACING_PREFIX =
  "p|px|py|pt|pr|pb|pl|ps|pe|m|mx|my|mt|mr|mb|ml|ms|me|gap|gap-x|gap-y|space-x|space-y|inset|inset-x|inset-y|top|right|bottom|left|size|w|h|min-w|min-h|max-w|max-h";
const PALETTE =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black";
const COLOR_UTIL =
  "bg|text|border|ring|fill|stroke|from|to|via|divide|outline|decoration|accent|caret|shadow";

const rules = [
  {
    name: "довільне значення [...]",
    re: /([\w-]+)-\[[^\]]*\]/g,
    skip: (m) => /(^|-)(aria|data)$|^(group|peer)(-|$)/.test(m[1]),
  },
  { name: "hex-колір", re: /#[0-9a-fA-F]{3,8}\b/g },
  { name: "rgb()/hsl()", re: /\b(?:rgba?|hsla?)\(/g },
  {
    name: "крок відступу поза {0,1,2,3,4,6,8,12}",
    re: new RegExp(
      `(?<![\\w-])-?(?:${SPACING_PREFIX})-(\\d+(?:\\.\\d+)?)(?![\\w.-])`,
      "g",
    ),
    skip: (m) => ALLOWED_STEPS.has(m[1]),
  },
  {
    name: "стандартна палітра Tailwind",
    re: new RegExp(
      `(?<![\\w-])(?:${COLOR_UTIL})-(?:${PALETTE})(?:-\\d{2,3})?(?![\\w-])`,
      "g",
    ),
  },
  {
    name: "стандартна шкала Tailwind (shadow/rounded/text)",
    re: /(?<![\w-])(?:shadow-(?:xs|sm|md|lg|xl|2xl|inner)|rounded-(?:md|lg|xl|2xl|3xl)|text-(?:xs|base|lg|xl|[2-9]xl))(?![\w-])/g,
  },
];

function* walk(dir) {
  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    return;
  }
  for (const name of entries) {
    if (name === "node_modules" || name === ".next") continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (EXTS.has(extname(p)) && !/\.test\.tsx?$/.test(p)) yield p;
  }
}

export function checkSource(text) {
  const problems = [];
  text.split("\n").forEach((line, i) => {
    if (line.includes(IGNORE)) return;
    for (const rule of rules) {
      for (const m of line.matchAll(rule.re)) {
        if (rule.skip?.(m)) continue;
        problems.push({ line: i + 1, rule: rule.name, text: m[0] });
      }
    }
  });
  return problems;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  let total = 0;
  for (const root of ROOTS) {
    for (const file of walk(root)) {
      if (SKIP_FILES.has(relative(".", file))) continue;
      for (const p of checkSource(readFileSync(file, "utf8"))) {
        total++;
        console.error(`${file}:${p.line}  ${p.rule}: ${p.text}`);
      }
    }
  }
  if (total > 0) {
    console.error(`\ncheck:tokens — знайдено порушень: ${total}`);
    process.exit(1);
  }
  console.log("check:tokens — OK");
}