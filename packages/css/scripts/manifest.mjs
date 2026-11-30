// The tokens of src/tokens.ts as rows: path, CSS variable, the value as written, and the value it resolves to in the
// light and the dark theme (references followed, opacity applied). The source of tokens.json, of the Tailwind
// theme and of the tests.

const kebab = (key) =>
  key.replace(/\./g, "\\.").replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** The CSS variable Panda gives a token path, from its keys: ["sizes", "container.md"] -> --sizes-container\.md */
export const cssVarOf = (keys) => `--${keys.map(kebab).join("-")}`;

/** Every token, in file order. `semantic` marks the ones of `semanticTokens`. */
export function collect({ tokens, semanticTokens }) {
  const rows = [];
  const walk = (node, keys, semantic) => {
    if (node && typeof node === "object" && "value" in node) {
      rows.push({
        path: keys.join("."),
        keys,
        category: keys[0],
        name: keys.slice(1).join("."),
        cssVar: cssVarOf(keys),
        value: node.value,
        label: node.extensions?.label ?? "",
        description: node.description ?? "",
        aliasOf: node.extensions?.aliasOf,
        semantic,
      });
      return;
    }
    for (const [key, child] of Object.entries(node))
      walk(child, [...keys, key], semantic);
  };
  walk(tokens, [], false);
  walk(semanticTokens, [], true);
  return rows;
}

const HEX = /^#([0-9a-f]{6})$/i;

function withOpacity(color, percent) {
  const match = HEX.exec(color);
  if (!match) return `color-mix(in srgb, ${color} ${percent}%, transparent)`;
  const alpha = Math.round((Number(percent) / 100) * 255)
    .toString(16)
    .padStart(2, "0")
    .toUpperCase();
  return `#${match[1].toUpperCase()}${alpha}`;
}

/** The value of a token in one condition: "base" (light), "_dark" or a breakpoint ("md"). */
const pick = (value, condition) =>
  value && typeof value === "object" ? (value[condition] ?? value.base) : value;

/** Adds `light`, `dark` (when it differs) and `md` (when the token is responsive) to every row. */
export function resolve(rows) {
  const byPath = new Map(rows.map((row) => [row.path, row]));
  const valueIn = (path, condition, trail) => {
    const row = byPath.get(path);
    if (!row)
      throw new Error(
        `${trail.at(-1) ?? path} points at ${path}, which is not a token`,
      );
    if (trail.includes(path))
      throw new Error(`Circular reference: ${[...trail, path].join(" -> ")}`);
    return String(pick(row.value, condition)).replace(
      /\{([^}/]+)(?:\/(\d+))?\}/g,
      (_, target, percent) => {
        const resolved = valueIn(target, condition, [...trail, path]);
        return percent ? withOpacity(resolved, percent) : resolved;
      },
    );
  };
  return rows.map((row) => {
    const light = valueIn(row.path, "base", []);
    const dark = valueIn(row.path, "_dark", []);
    const out = { ...row, light };
    if (dark !== light) out.dark = dark;
    if (row.value && typeof row.value === "object" && "md" in row.value)
      out.md = valueIn(row.path, "md", []);
    return out;
  });
}

/** The rows as published in tokens.json: no key arrays, no flags. */
export const publicRows = (rows) =>
  rows.map(({ keys, semantic, value, ...row }) => ({
    ...row,
    value: typeof value === "object" ? value : String(value),
  }));
