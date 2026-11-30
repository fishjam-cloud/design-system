// Builds dist/ from src/: run with `pnpm build` (Node strips the types of src/tokens.ts).
//
//   dist/tokens.css            the CSS variables, light, dark (.dark, [data-theme="dark"]) and the 48rem step
//   dist/fonts.css, fonts/     DM Sans and --font-dm-sans
//   dist/base.css              optional page base for apps without a reset
//   dist/primitives.css        every fjx-* primitive, no layer; dist/primitives/<name>.css one by one
//   dist/tailwind.css          the Tailwind v4 theme (@theme inline) and the dark variant
//   dist/styles.css            fonts + tokens + primitives in one file
//   dist/tokens.js, .d.ts      the token objects of src/tokens.ts; dist/panda.js the Panda preset
//   dist/tokens.json           every token resolved (light, dark, md), for scripts and other languages
//   dist/tokens.global.js      the same as a classic script (globalThis.fishjamTokens), for unbundled code
//   dist/copy-pill.js          the script of the copy pill
//   dist/parts/*.css           the pieces `pnpm sync` assembles into the files copied into other repos
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import * as source from "../src/tokens.ts";
import { collect, publicRows, resolve } from "./manifest.mjs";
import { tailwindTheme } from "./tailwind.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC = path.join(ROOT, "src");
const DIST = path.join(ROOT, "dist");
const { version } = JSON.parse(
  fs.readFileSync(path.join(ROOT, "package.json"), "utf8"),
);

// The order of the marketing site's src/styles/index.css: later primitives may refine earlier ones.
export const PRIMITIVES = [
  "section",
  "button",
  "link",
  "copy-pill",
  "tag",
  "label",
  "toggle-pill",
  "radio-card",
  "chip",
  "segmented",
  "code-card",
  "visually-hidden",
];

const read = (file) => fs.readFileSync(file, "utf8");
const write = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text.endsWith("\n") ? text : `${text}\n`);
};
const run = (command, args) => {
  const result = spawnSync(command, args, { cwd: ROOT, stdio: "inherit" });
  if (result.status !== 0)
    throw new Error(`${command} ${args.join(" ")} failed`);
};

fs.rmSync(DIST, { recursive: true, force: true });

// ---- tokens.css: Panda names and values the variables, the same code that builds the marketing site's.
fs.mkdirSync(path.join(ROOT, ".panda"), { recursive: true });
run("pnpm", [
  "exec",
  "panda",
  "cssgen",
  "tokens",
  "--outfile",
  ".panda/tokens.css",
  "--silent",
]);
const generated = read(path.join(ROOT, ".panda/tokens.css"));
const blocks = [
  ...generated.matchAll(
    /(@media[^{]+\{\s*)?(:where\([^{]+\))\s*\{([^{}]*)\}(\s*\})?/g,
  ),
].map(([, media, selector, body]) => ({
  media: media?.replace(/\{\s*$/, "").trim(),
  selector: selector.replace(/\s+/g, " "),
  declarations: body
    .split(";")
    .map((line) => line.trim())
    .filter(Boolean),
}));
const expected = [
  ":where(:root, :host)",
  ':where(.dark, [data-theme="dark"])',
  ":where(:root, :host)",
];
if (
  blocks.length !== 3 ||
  blocks.some((block, i) => block.selector !== expected[i]) ||
  !blocks[2].media
)
  throw new Error(
    `Unexpected shape of Panda's token CSS: ${blocks.map((b) => `${b.media ?? ""} ${b.selector}`).join(" | ")}`,
  );
const cssBlock = ({ selector, declarations }, indent = "") =>
  [
    `${indent}${selector} {`,
    ...declarations.map((line) => `${indent}  ${line};`),
    `${indent}}`,
  ].join("\n");
const tokensCss = [
  `/* Fishjam design tokens ${version}: generated from src/tokens.ts, do not edit. Light values on the root, dark`,
  '   values under .dark or [data-theme="dark"], the section rhythm one step larger from 48rem (768px). */',
  cssBlock(blocks[0]),
  "",
  cssBlock(blocks[1]),
  "",
  `${blocks[2].media} {`,
  cssBlock(blocks[2], "  "),
  "}",
].join("\n");
write(path.join(DIST, "tokens.css"), tokensCss);

// ---- Fonts, base, primitives, the copy pill.
fs.mkdirSync(path.join(DIST, "fonts"), { recursive: true });
for (const file of ["dm-sans.woff2", "OFL.txt"])
  fs.copyFileSync(
    path.join(SRC, "fonts", file),
    path.join(DIST, "fonts", file),
  );
const fontsCss = read(path.join(SRC, "fonts.css"));
write(path.join(DIST, "fonts.css"), fontsCss);
write(path.join(DIST, "base.css"), read(path.join(SRC, "base.css")));
fs.copyFileSync(
  path.join(SRC, "copy-pill.js"),
  path.join(DIST, "copy-pill.js"),
);

const primitives = PRIMITIVES.map((name) => {
  const css = read(path.join(SRC, "primitives", `${name}.css`));
  write(path.join(DIST, "primitives", `${name}.css`), css);
  return css.trim();
});
const primitivesCss = [
  `/* Fishjam CSS primitives ${version} (fjx-* classes). Plain CSS with no layer of its own: import it into the layer`,
  '   your app wants, e.g. @import "@fishjam-cloud/design-system/primitives.css" layer(components); It reads tokens.css. */',
  ...primitives,
].join("\n\n");
write(path.join(DIST, "primitives.css"), primitivesCss);

write(
  path.join(DIST, "styles.css"),
  [
    `/* Fishjam design system ${version}: DM Sans, the tokens and the primitives in one file. */`,
    fontsCss.trim(),
    tokensCss,
    primitivesCss,
  ].join("\n\n"),
);

// ---- Token data.
const rows = resolve(collect(source));
const data = {
  version,
  breakpoints: source.breakpoints,
  tokens: publicRows(rows),
};
write(path.join(DIST, "tokens.json"), JSON.stringify(data, null, 2));
const flat = Object.fromEntries(
  rows.map((row) => [
    row.path,
    {
      cssVar: row.cssVar,
      light: row.light,
      ...(row.dark && { dark: row.dark }),
      ...(row.md && { md: row.md }),
    },
  ]),
);
write(
  path.join(DIST, "tokens.global.js"),
  `// Fishjam design tokens ${version}, for code that is not bundled (a content script, a page without a build):\n` +
    `// <script src="tokens.global.js"></script>, then fishjamTokens["colors.text.default"].light.\n` +
    `globalThis.fishjamTokens = ${JSON.stringify(flat, null, 2)};`,
);

// ---- Tailwind theme.
const tailwindCss = [
  `/* Fishjam theme for Tailwind v4 ${version}: generated from src/tokens.ts, do not edit. Import it after tailwindcss`,
  "   and tokens.css. The utilities read the Fishjam variables, so they follow the dark theme. */",
  '@custom-variant dark (&:where(.dark, .dark *, [data-theme="dark"], [data-theme="dark"] *));',
  "",
  tailwindTheme(rows, source.breakpoints),
].join("\n");
write(path.join(DIST, "tailwind.css"), tailwindCss);

// ---- JS and types of the token objects and the preset.
run("pnpm", ["exec", "tsc", "-p", "tsconfig.json"]);

// ---- Parts for `pnpm sync`. The fonts part points at ./fonts/dm-sans.woff2, which sync copies next to the CSS.
const parts = {
  fonts: fontsCss,
  tokens: tokensCss,
  base: read(path.join(SRC, "base.css")),
  tailwind: tailwindCss,
  primitives: primitivesCss,
};
for (const [name, css] of Object.entries(parts))
  write(path.join(DIST, "parts", `${name}.css`), css.trim());

console.log(
  `Built @fishjam-cloud/design-system ${version}: ${rows.length} tokens, ${PRIMITIVES.length} primitives.`,
);
