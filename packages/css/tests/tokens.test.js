// Guards the build: dist/ has to keep the marketing site's light values, give every colour role a dark value that
// reads, and never point at a variable it does not define. Run `pnpm build` first (`pnpm test` at the root does).
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { collect, resolve } from "../scripts/manifest.mjs";
import { TAILWIND_PATHS } from "../scripts/tailwind.mjs";
import * as source from "../src/tokens.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const DIST = path.join(ROOT, "dist");
const read = (file) => fs.readFileSync(path.join(DIST, file), "utf8");
const rows = resolve(collect(source));
const byPath = new Map(rows.map((row) => [row.path, row]));

const declarations = (css) =>
  Object.fromEntries(
    [...css.matchAll(/(--[\w\\.-]+)\s*:\s*([^;}]+)/g)].map((m) => [
      m[1],
      m[2].trim(),
    ]),
  );
// The site's build is minified: the same value with other spaces, no leading zero (.75rem) and times in seconds
// (.12s for 120ms).
const normalise = (value) =>
  value
    .replace(/(-?\d*\.?\d+)(ms|s)\b/g, (_, n, unit) =>
      String(Number(n) * (unit === "s" ? 1000 : 1)),
    )
    .replace(/(^|[^\d.])0\.(\d)/g, "$1.$2")
    .replace(/\s*([,()])\s*/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

const tokensCss = read("tokens.css");
const [, rootBody] = tokensCss.match(/:where\(:root, :host\) \{([^}]*)\}/);
const [, darkBody] = tokensCss.match(
  /:where\(\.dark, \[data-theme="dark"\]\) \{([^}]*)\}/,
);
const [, mdBody] = tokensCss.match(
  /@media screen and \(min-width: 48rem\) \{\s*:where\(:root, :host\) \{([^}]*)\}/,
);
const ROOT_VARS = declarations(rootBody);
const DARK_VARS = declarations(darkBody);
const MD_VARS = declarations(mdBody);

test("light values are the marketing site's, variable for variable", () => {
  const site = JSON.parse(
    fs.readFileSync(path.join(ROOT, "tests/fixtures/site-vars.json"), "utf8"),
  );
  const problems = [];
  for (const [block, ours] of [
    ["root", ROOT_VARS],
    ["md", MD_VARS],
  ])
    for (const [name, value] of Object.entries(site[block])) {
      if (!(name in ours)) problems.push(`${block}  ${name} is missing`);
      else if (normalise(ours[name]) !== normalise(value))
        problems.push(
          `${block}  ${name}: the site has ${value}, the package ${ours[name]}`,
        );
    }
  assert.deepEqual(problems, [], `\n${problems.join("\n")}\n`);
});

// Roles that are the same in both themes on purpose.
const SAME_IN_BOTH = new Set([
  "colors.interactive.focusRing",
  "colors.interactive.secondary",
]);
const ROLE_GROUPS = /^colors\.(text|bg|border|interactive|state)\./;

test("every colour role has a dark value", () => {
  const missing = rows
    .filter(
      (row) =>
        ROLE_GROUPS.test(row.path) &&
        !row.aliasOf &&
        !SAME_IN_BOTH.has(row.path) &&
        !(typeof row.value === "object" && "_dark" in row.value),
    )
    .map((row) => row.path);
  assert.deepEqual(missing, [], `No dark value: ${missing.join(", ")}`);
  for (const row of rows.filter((r) => r.value?._dark))
    assert.ok(
      row.cssVar in DARK_VARS,
      `${row.cssVar} is not in the dark block`,
    );
});

// ---- Contrast (WCAG 2): text on the surfaces it is meant for, in both themes.
const channel = (c) => {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) =>
    channel(Number.parseInt(hex.slice(i, i + 2), 16)),
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const PAIRS = [
  ["colors.text.default", "colors.bg.surface", 4.5],
  ["colors.text.body", "colors.bg.surface", 4.5],
  ["colors.text.soft", "colors.bg.surface", 4.5],
  ["colors.text.muted", "colors.bg.surface", 4.5],
  ["colors.text.link", "colors.bg.surface", 4.5],
  ["colors.state.error", "colors.bg.surface", 4.5],
  ["colors.text.default", "colors.bg.surfaceMuted", 4.5],
  ["colors.text.muted", "colors.bg.surfaceMuted", 4.5],
  ["colors.text.inverse", "colors.interactive.primary", 4.5],
  ["colors.text.inverse", "colors.interactive.primaryHover", 4.5],
  ["colors.text.inverse", "colors.bg.inverse", 4.5],
  ["colors.text.default", "colors.interactive.ghostHover", 4.5],
  ["colors.text.default", "colors.interactive.secondaryHover", 4.5],
  // Non-text: a control's edge and the focus ring against the page (WCAG 1.4.11).
  ["colors.border.strong", "colors.bg.surface", 3],
  ["colors.interactive.focusRing", "colors.bg.surface", 2],
];

// Pairs below the minimum that are known and waiting for a design decision, with the reason. The test fails when
// one of them reads again, so the row goes together with the fix.
/** @type {{ theme: string, pair: string, reason: string }[]} */
const KNOWN_LOW = [];

test("text reads on its surfaces in both themes", () => {
  const problems = [];
  const low = new Set();
  for (const theme of ["light", "dark"])
    for (const [fg, bg, min] of PAIRS) {
      const a = byPath.get(fg)[theme] ?? byPath.get(fg).light;
      const b = byPath.get(bg)[theme] ?? byPath.get(bg).light;
      const ratio = contrast(a, b);
      if (ratio >= min) continue;
      const known = KNOWN_LOW.find(
        (row) => row.theme === theme && row.pair === `${fg} on ${bg}`,
      );
      if (known) low.add(known);
      else
        problems.push(
          `${theme}  ${fg} (${a}) on ${bg} (${b}): ${ratio.toFixed(2)}:1, needs ${min}:1`,
        );
    }
  assert.deepEqual(problems, [], `\n${problems.join("\n")}\n`);
  for (const row of KNOWN_LOW)
    assert.ok(
      low.has(row),
      `${row.theme}: ${row.pair} reads now, remove it from KNOWN_LOW`,
    );
});

// ---- Nothing reads a variable that is not defined.
const DEFINED = new Set([
  ...Object.keys(ROOT_VARS),
  ...Object.keys(declarations(read("fonts.css"))),
]);
const LOCAL = /^--fjx-/; // hooks a primitive offers to the markup that uses it

test("the primitives, the base and the Tailwind theme read only defined variables", () => {
  const problems = [];
  for (const file of ["primitives.css", "base.css", "tailwind.css"]) {
    const css = read(file).replace(/\/\*[\s\S]*?\*\//g, "");
    for (const [, name] of css.matchAll(/var\((--[\w\\.-]+)/g))
      if (!DEFINED.has(name) && !LOCAL.test(name))
        problems.push(`${file}  ${name}`);
  }
  assert.deepEqual(problems, [], `\n${problems.join("\n")}\n`);
  for (const tokenPath of TAILWIND_PATHS)
    assert.ok(byPath.has(tokenPath), `tailwind.mjs maps ${tokenPath}`);
});

test("every token resolves to a value", () => {
  for (const row of rows)
    for (const value of [row.light, row.dark, row.md].filter(Boolean))
      assert.doesNotMatch(value, /\{/, `${row.path} -> ${value}`);
});

// ---- The primitives keep the design system's rules (the marketing site's token test applies the same).
const RULES = [
  [
    "raw colour",
    (_prop, value) =>
      /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?)\(/i.test(
        value.replace(/var\([^()]*\)/g, ""),
      ),
  ],
  [
    "raw font-size",
    (prop, value) => prop === "font-size" && /\d(px|rem)\b/.test(value),
  ],
  [
    "raw font-weight",
    (prop, value) => prop === "font-weight" && /^\d+$/.test(value),
  ],
  [
    "raw border-radius",
    (prop, value) =>
      /^border(-[a-z]+)*-radius$/.test(prop) && /\d(px|rem)\b/.test(value),
  ],
  [
    "an outline other than the one focus ring",
    (prop, value) =>
      prop === "outline" &&
      !/^(none|0|2px solid var\(--colors-interactive-focus-ring\))$/.test(
        value,
      ),
  ],
];

test("the primitives carry no layer and read tokens, not raw values", () => {
  const problems = [];
  const dir = path.join(ROOT, "src/primitives");
  for (const file of fs.readdirSync(dir)) {
    const css = fs
      .readFileSync(path.join(dir, file), "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "");
    if (/@layer\b/.test(css)) problems.push(`${file}  opens a layer`);
    for (const [, prop, value] of css.matchAll(
      /(?<=[{;\s])([a-z-]+)\s*:\s*([^;{}]+);/g,
    ))
      for (const [rule, applies] of RULES)
        if (applies(prop, value.trim()))
          problems.push(`${file}  ${prop}: ${value.trim()}  <- ${rule}`);
  }
  assert.deepEqual(problems, [], `\n${problems.join("\n")}\n`);
});
