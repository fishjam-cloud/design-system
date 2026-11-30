# fishjam-ui

The Fishjam design system for every Fishjam app: one token file, built into CSS variables, a Tailwind theme, a
Panda preset, shadcn/ui components and token data for scripts.

```
packages/css/            @fishjam-ui/css
  src/tokens.ts          every token: colours (light and dark), type, radii, sizes, motion. The one source.
  src/primitives/        the fjx-* CSS primitives of the marketing site (plain CSS, no layer of their own)
  src/fonts/             DM Sans (SIL Open Font License)
  scripts/build.mjs      src/ -> dist/ (tokens.css, tailwind.css, primitives.css, tokens.json, the Panda preset...)
  tests/                 light values identical to the marketing site's, dark values that read, no dangling var()
registry/                shadcn/ui components restyled to Fishjam (registry.json, ui/*.tsx)
scripts/sync.mjs         copies the design system into a public repository; check.mjs guards the copy there
```

## Use it

### From the package (the marketing site, internal apps)

`@fishjam-ui/css` is published to the private GitLab registry. Pick what the stack needs:

| Stack | Import |
| --- | --- |
| Tailwind v4 (shadcn) | `@import "tailwindcss"; @import "@fishjam-ui/css/fonts.css"; @import "@fishjam-ui/css/tokens.css"; @import "@fishjam-ui/css/tailwind.css";` |
| Plain CSS, CSS modules, Docusaurus | `@fishjam-ui/css/styles.css` (fonts, tokens, primitives) and read `var(--colors-text-default)`... |
| No reset of its own | add `@fishjam-ui/css/base.css` (box sizing, body font and colours, the focus ring) |
| Panda (the marketing site) | `presets: ["@pandacss/preset-panda", basePreset, fishjamPreset]` with `import { fishjamPreset } from "@fishjam-ui/css/panda"` |
| JS (three.js, canvas) | `import data from "@fishjam-ui/css/tokens.json"` |
| Unbundled scripts (an extension) | `tokens.global.js`, then `fishjamTokens["colors.text.default"].light` |

The primitives have no layer of their own: give them one where they are imported, e.g.
`@import "@fishjam-ui/css/primitives.css" layer(components);` in a Tailwind app.

### Copied into a public repository (examples, documentation, pufferfish)

Public repositories cannot install from the private registry, so they get files instead:

1. Put a `fishjam-ui.json` at the root of the repository: which app takes which CSS parts and which components (the
   format is at the top of `scripts/sync.mjs`; `fishjam-cloud/examples` has one).
2. Here: `pnpm build && pnpm sync <path to the repository>`.
3. There: import the CSS file from the app's stylesheet, commit the copied files, and run
   `node scripts/fishjam-ui-check.mjs` in CI. It fails when a copied file was edited by hand.

Components come with shadcn's API (`<Button variant="outline">`), so an app keeps its code and changes its look.

## Change the design system

1. Change `packages/css/src/tokens.ts` (or a primitive, or a component in `registry/ui`).
2. `pnpm build && pnpm test`. The marketing site's light values are pinned in
   `packages/css/tests/fixtures/site-vars.json`: a light value changes there on purpose or not at all.
3. Publish a new version of the package, and `pnpm sync` every repository that copies it.

## Dark theme

Every colour role has a dark value (`role(light, dark, ...)` in `src/tokens.ts`). They apply under `.dark`
(shadcn, Tailwind) or `[data-theme="dark"]` (Docusaurus). The values are a draft waiting for the designer; the
marketing site is light only.

## Status

- Not published yet: the GitLab project and the `@fishjam-ui` scope still have to be created.
- The styleguide still lives in the marketing site (`/styleguide`); it moves here as `@fishjam-ui/styleguide`.
