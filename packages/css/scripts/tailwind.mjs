// The Tailwind v4 theme of the Fishjam design system, written from the tokens. Every utility reads a Fishjam CSS
// variable (`@theme inline`), so it follows the dark theme wherever .dark or [data-theme="dark"] is set, and a
// token changed in src/tokens.ts reaches every app on the next sync.

// The names shadcn/ui components use, and the role each one plays.
const SHADCN = [
  ["background", "colors.bg.surface"],
  ["foreground", "colors.text.default"],
  ["card", "colors.bg.surface"],
  ["card-foreground", "colors.text.default"],
  ["popover", "colors.bg.surface"],
  ["popover-foreground", "colors.text.default"],
  ["primary", "colors.interactive.primary"],
  ["primary-foreground", "colors.text.inverse"],
  ["secondary", "colors.bg.surfaceMuted"],
  ["secondary-foreground", "colors.text.default"],
  ["muted", "colors.bg.surfaceMuted"],
  ["muted-foreground", "colors.text.muted"],
  ["accent", "colors.interactive.ghostHover"],
  ["accent-foreground", "colors.text.default"],
  ["destructive", "colors.state.error"],
  ["border", "colors.border.default"],
  ["input", "colors.border.emphasis"],
  ["ring", "colors.interactive.focusRing"],
  ["chart-1", "colors.fishjam.chart.audience"],
  ["chart-2", "colors.fishjam.chart.publisher"],
  ["chart-3", "colors.fishjam.chart.recording"],
  ["chart-4", "colors.fishjam.chart.compositing"],
  ["chart-5", "colors.fishjam.blue.40"],
  ["sidebar", "colors.bg.surfaceMuted"],
  ["sidebar-foreground", "colors.text.default"],
  ["sidebar-primary", "colors.interactive.primary"],
  ["sidebar-primary-foreground", "colors.text.inverse"],
  ["sidebar-accent", "colors.interactive.ghostHover"],
  ["sidebar-accent-foreground", "colors.text.default"],
  ["sidebar-border", "colors.border.default"],
  ["sidebar-ring", "colors.interactive.focusRing"],
];

// Fishjam roles that shadcn has no name for.
const ROLES = [
  ["soft", "colors.text.soft"],
  ["placeholder", "colors.text.placeholder"],
  ["link", "colors.text.link"],
  ["outline", "colors.border.brand"],
  ["surface", "colors.bg.surface"],
  ["surface-muted", "colors.bg.surfaceMuted"],
  ["inverse", "colors.bg.inverse"],
  ["on-inverse", "colors.text.inverse"],
  ["emphasis", "colors.border.emphasis"],
  ["strong", "colors.border.strong"],
  ["primary-hover", "colors.interactive.primaryHover"],
  ["primary-active", "colors.interactive.primaryActive"],
  ["secondary-hover", "colors.interactive.secondaryHover"],
];

const OTHER = [
  ["--font-sans", "fonts.body"],
  ["--font-mono", "fonts.mono"],
  ...[
    "xs",
    "sm",
    "md",
    "lg",
    "xl",
    "2xl",
    "3xl",
    "4xl",
    "5xl",
    "6xl",
    "7xl",
    "8xl",
  ]
    .filter((size) => size !== "md")
    .map((size) => [`--text-${size}`, `fontSizes.${size}`]),
  ["--text-base", "fontSizes.md"],
  ["--font-weight-normal", "fontWeights.regular"],
  ["--font-weight-medium", "fontWeights.medium"],
  ["--font-weight-semibold", "fontWeights.semibold"],
  ["--font-weight-bold", "fontWeights.bold"],
  ["--tracking-tighter", "letterSpacings.tighter"],
  ["--tracking-tight", "letterSpacings.tight"],
  ["--tracking-wide", "letterSpacings.wide"],
  ["--leading-tight", "lineHeights.tight"],
  ["--leading-snug", "lineHeights.snug"],
  ["--leading-normal", "lineHeights.normal"],
  ["--leading-relaxed", "lineHeights.relaxed"],
  // Fishjam has no 6px step: md is the nearest, 8px.
  ["--radius-sm", "radii.sm"],
  ["--radius-md", "radii.lg"],
  ["--radius-lg", "radii.lg"],
  ["--radius-xl", "radii.xl"],
  ["--radius-2xl", "radii.2xl"],
  ["--radius-3xl", "radii.3xl"],
  ["--default-transition-duration", "durations.fast"],
];

/** `@theme inline` for Tailwind v4, from the resolved token rows and the breakpoints of src/tokens.ts. */
export function tailwindTheme(rows, breakpoints) {
  const byPath = new Map(rows.map((row) => [row.path, row]));
  const line = (name, path) => {
    const row = byPath.get(path);
    if (!row)
      throw new Error(
        `tailwind.mjs maps ${name} to ${path}, which is not a token`,
      );
    return `  ${name}: var(${row.cssVar});`;
  };
  const palette = rows
    .filter((row) => row.path.startsWith("colors.fishjam.") && !row.aliasOf)
    .map((row) =>
      line(
        `--color-fishjam-${row.cssVar.slice("--colors-fishjam-".length)}`,
        row.path,
      ),
    );
  // Tailwind's own sm (640px) and xl (1280px) stay, so existing layouts do not move; Fishjam adds its two.
  const extraBreakpoints = ["mdlg", "lgxl"].map(
    (name) => `  --breakpoint-${name}: ${breakpoints[name]};`,
  );
  return [
    "@theme inline {",
    "  /* shadcn/ui names */",
    ...SHADCN.map(([name, path]) => line(`--color-${name}`, path)),
    "",
    "  /* Fishjam roles without a shadcn name */",
    ...ROLES.map(([name, path]) => line(`--color-${name}`, path)),
    "",
    "  /* The palette: bands, tints and accents */",
    ...palette,
    "",
    "  /* Type, shape, motion */",
    ...OTHER.map(([name, path]) => line(name, path)),
    "",
    "  /* Breakpoints Fishjam adds to Tailwind's */",
    ...extraBreakpoints,
    "}",
  ].join("\n");
}

/** The paths the theme reads, for the tests. */
export const TAILWIND_PATHS = [...SHADCN, ...ROLES, ...OTHER].map(
  ([, path]) => path,
);
