# Fishjam design system

The design system of every Fishjam app: one token file, built into CSS variables, a Tailwind theme, a Panda preset,
CSS primitives, shadcn/ui components and token data for scripts. Its light values are those of the Fishjam website
([fishjam.swmansion.com](https://fishjam.swmansion.com)).

```
packages/css/            @fishjam-cloud/design-system (npm)
  src/tokens.ts          every token: colours (light and dark), type, radii, sizes, motion. The one source.
  src/primitives/        the fjx-* CSS primitives of the website (plain CSS, no layer of their own)
  src/fonts/             DM Sans (SIL Open Font License)
  scripts/build.mjs      src/ -> dist/ (tokens.css, tailwind.css, primitives.css, tokens.json, the Panda preset...)
  tests/                 light values identical to the website's, dark values that read, no dangling var()
registry/                shadcn/ui components restyled to Fishjam (registry.json, ui/*.tsx)
scripts/sync.mjs         copies components (and the CSS, if wanted) into another repository; check.mjs guards the copy
```

## Use it

### From npm

```bash
pnpm add @fishjam-cloud/design-system
```

Pick what the stack needs:

| Stack | Import |
| --- | --- |
| Tailwind v4 (shadcn) | `@import "tailwindcss"; @import "@fishjam-cloud/design-system/fonts.css"; @import "@fishjam-cloud/design-system/tokens.css"; @import "@fishjam-cloud/design-system/tailwind.css";` |
| Plain CSS, CSS modules, Docusaurus | `@fishjam-cloud/design-system/styles.css` (fonts, tokens, primitives) and read `var(--colors-text-default)`... |
| No reset of its own | add `@fishjam-cloud/design-system/base.css` (box sizing, body font and colours, the focus ring) |
| Panda (the website) | `presets: ["@pandacss/preset-panda", basePreset, fishjamPreset]` with `import { fishjamPreset } from "@fishjam-cloud/design-system/panda"` |
| JS (three.js, canvas) | `import data from "@fishjam-cloud/design-system/tokens.json"` |
| Unbundled scripts (an extension) | `tokens.global.js`, then `fishjamTokens["colors.text.default"].light` |

The primitives have no layer of their own: give them one where they are imported, e.g.
`@import "@fishjam-cloud/design-system/primitives.css" layer(components);` in a Tailwind app.

### Copied into a repository

The components are copied into an app, the shadcn way. A repository that would rather not depend on the package can
take the CSS as files too:

1. Put a `fishjam-design-system.json` at the root of the repository: which app takes which CSS parts and which
   components (the format is at the top of `scripts/sync.mjs`).
2. Here: `pnpm build && pnpm sync <path to the repository>`.
3. There: import the CSS file from the app's stylesheet, commit the copied files, and run
   `node scripts/fishjam-design-system-check.mjs` in CI. It fails when a copied file was edited by hand.

Components come with shadcn's API (`<Button variant="outline">`), so an app keeps its code and changes its look.

## Change the design system

1. Change `packages/css/src/tokens.ts` (or a primitive, or a component in `registry/ui`).
2. `pnpm build && pnpm test`. The website's light values are pinned in
   `packages/css/tests/fixtures/site-vars.json`: a light value changes there on purpose or not at all.
3. Release: raise `version` in `packages/css/package.json`, merge, and publish a GitHub release tagged
   `v<version>`. The release workflow tests the package and publishes it to npm (a pre-release goes out under the
   `rc` tag). Then `pnpm sync` every repository that copies files.

## Dark theme

Every colour role has a dark value (`role(light, dark, ...)` in `packages/css/src/tokens.ts`). They apply under
`.dark` (shadcn, Tailwind) or `[data-theme="dark"]` (Docusaurus). The values are a draft waiting for the designer;
the website is light only.

## Status

- Not on npm yet. The release workflow publishes through npm trusted publishing (no token); the first release waits
  for the package to be created on npm with `fishjam-cloud/design-system` and `release.yml` as its trusted publisher.
- The styleguide still lives in the website's repository (`/styleguide`); it moves here later.

## License

Apache-2.0 (see [LICENSE](LICENSE)). DM Sans is under the SIL Open Font License 1.1
(`packages/css/src/fonts/OFL.txt`).
