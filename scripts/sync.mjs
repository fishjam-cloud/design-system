// Copies the Fishjam design system into another repository, as files: the shadcn components, and the CSS for a
// repository that would rather not depend on the npm package.
//
//   pnpm build && pnpm sync <path to the repository>
//
// The repository says what it takes in fishjam-design-system.json at its root:
//
//   { "version": "0.1.0",
//     "apps": [{ "dir": "web-react/livestreaming",
//                "css": [{ "path": "src/fishjam.css", "parts": ["fonts", "tokens", "tailwind", "primitives@components"] }],
//                "components": { "dir": "src/components/ui", "items": ["button", { "name": "sonner", "file": "toaster.tsx" }] } }] }
//
// Parts (packages/css/dist/parts): fonts (DM Sans; the font file is copied next to the CSS), tokens, base, tailwind (the Tailwind v4 theme),
// primitives; "name@layer" wraps a part in that cascade layer. Components come from registry/ui.
//
// Every copied file starts with a header holding the version and a hash of the rest; scripts/fishjam-design-system-check.mjs,
// copied too, fails CI when a copied file was edited by hand. The command also lists the copied CSS in the app's
// .prettierignore (generated files are not formatted) and warns about dependencies an app lacks.
import fs from "node:fs";
import path from "node:path";
import { CONFIG, listFiles, sha256 } from "./check.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const PARTS = path.join(ROOT, "packages/css/dist/parts");
const { version } = JSON.parse(
  fs.readFileSync(path.join(ROOT, "packages/css/package.json"), "utf8"),
);
const registry = JSON.parse(
  fs.readFileSync(path.join(ROOT, "registry/registry.json"), "utf8"),
);

const target = process.argv[2];
if (!target) {
  console.error(
    "Usage: pnpm sync <path to the repository with a fishjam-design-system.json>",
  );
  process.exit(1);
}
const repo = path.resolve(target);
const configPath = path.join(repo, CONFIG);
if (!fs.existsSync(configPath)) {
  console.error(
    `${configPath} does not exist. Write it first (see the top of scripts/sync.mjs).`,
  );
  process.exit(1);
}
if (!fs.existsSync(PARTS)) {
  console.error("packages/css/dist is missing: run `pnpm build` first.");
  process.exit(1);
}

const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
config.version = version;

const write = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
};

function cssFile(parts) {
  const body = `${parts
    .map((part) => {
      const [name, layer] = part.split("@");
      const file = path.join(PARTS, `${name}.css`);
      if (!fs.existsSync(file))
        throw new Error(`Unknown part "${name}" (packages/css/dist/parts)`);
      const css = fs.readFileSync(file, "utf8").trim();
      return layer ? `@layer ${layer} {\n${css}\n}` : css;
    })
    .join("\n\n")}\n`;
  return (
    `/* fishjam-design-system ${version} · ${parts.join(", ")}\n` +
    "   Copied from the Fishjam design system by `pnpm sync`: change it there and sync again, never here.\n" +
    (parts.some((part) => part.startsWith("fonts"))
      ? "   DM Sans: SIL Open Font License 1.1 (https://openfontlicense.org).\n"
      : "") +
    `   sha256:${sha256(body)} */\n${body}`
  );
}

function componentFile(name) {
  const item = registry.items.find((entry) => entry.name === name);
  if (!item) throw new Error(`"${name}" is not in registry/registry.json`);
  const source = item.files[0].path;
  const body = fs.readFileSync(path.join(ROOT, source), "utf8");
  return (
    `// fishjam-design-system ${version} · ${source}\n` +
    "// Copied from the Fishjam design system by `pnpm sync`: change it there.\n" +
    `// sha256:${sha256(body)}\n${body}`
  );
}

const FONTS = path.join(ROOT, "packages/css/dist/fonts");
const files = listFiles(config);
for (const file of files) {
  const destination = path.join(repo, file.path);
  if (file.kind === "asset") {
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.copyFileSync(path.join(FONTS, path.basename(file.path)), destination);
  } else
    write(
      destination,
      file.kind === "css" ? cssFile(file.parts) : componentFile(file.name),
    );
  console.log(`  ${file.path}`);
}

// Generated CSS is not for the formatter of the app.
for (const app of config.apps ?? []) {
  const ignoreFile = path.join(repo, app.dir, ".prettierignore");
  if (!fs.existsSync(ignoreFile) || !app.css?.length) continue;
  const lines = fs.readFileSync(ignoreFile, "utf8").split("\n");
  const missing = app.css
    .map((css) => css.path)
    .filter((p) => !lines.includes(p));
  if (missing.length)
    fs.writeFileSync(
      ignoreFile,
      `${lines.join("\n").replace(/\n*$/, "\n")}# Copied from the Fishjam design system\n${missing.join("\n")}\n`,
    );
}

// Dependencies the copied components need.
for (const app of config.apps ?? []) {
  const pkgPath = path.join(repo, app.dir, "package.json");
  if (!fs.existsSync(pkgPath)) continue;
  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
  const has = { ...pkg.dependencies, ...pkg.devDependencies };
  const names = (app.components?.items ?? []).map((item) =>
    typeof item === "string" ? item : item.name,
  );
  const needed = new Set(
    registry.items
      .filter((item) => names.includes(item.name))
      .flatMap((item) => [
        ...(item.dependencies ?? []),
        ...(item.devDependencies ?? []),
      ]),
  );
  const missing = [...needed].filter((dep) => !(dep in has));
  if (missing.length)
    console.warn(`  ! ${app.dir} needs: ${missing.join(", ")}`);
}

write(
  path.join(repo, "scripts/fishjam-design-system-check.mjs"),
  fs.readFileSync(path.join(ROOT, "scripts/check.mjs"), "utf8"),
);
write(configPath, `${JSON.stringify(config, null, 2)}\n`);
console.log(
  `fishjam-design-system ${version}: ${files.length} files copied into ${repo}. CI check: node scripts/fishjam-design-system-check.mjs`,
);
