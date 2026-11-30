# design-system

The Fishjam design system (see README.md). pnpm workspace, Node 22, Biome (2 spaces, double quotes, 80 columns).

## Commands

```bash
pnpm build                  # packages/css: src -> dist (Panda writes the CSS variables, tsc the JS and types)
pnpm test                   # package tests + the sync test; needs a build first
pnpm sync <repo>            # copy into a repository with a fishjam-design-system.json (after pnpm build)
pnpm check                  # biome check --write
```

## Rules

- **`packages/css/src/tokens.ts` is the one source.** Never write a value into dist, a part, a component or a
  consumer. A new token follows the key shapes of the library's base preset (see the comment at the top of the file).
- **The marketing site's light values do not move by accident.** `tests/fixtures/site-vars.json` pins every
  variable as the site's build defines it. Change a light value only on purpose, then update the fixture in the same
  change and say so.
- **Every colour role has a dark value** written with `role(light, dark, label, description)`. Text pairs must reach
  4.5:1 in both themes (`PAIRS` in the package test); a known exception goes into `KNOWN_LOW` with its reason.
- **Primitives are plain CSS with no `@layer`.** They read only variables of `tokens.css` and their own `--fjx-*`
  hooks, draw the focus ring as `outline: 2px solid var(--colors-interactive-focus-ring)` and set `box-sizing`
  where size matters, so they work without the site's reset. Text on a light tint stays ink in the dark theme
  (`:is(.dark, [data-theme="dark"])` rule); pieces that are ink in both themes read the palette, not roles.
- **Registry components** follow the site's rules: ink fill, 8px controls, 16px cards, no shadows, a light edge
  (`border-input`) instead of an outline, one focus ring. They export components only (React Refresh), use
  `import type`, import `cn` from `@/lib/utils`, and must stay formatted at 80 columns: consumers run Prettier in
  ESLint and fail their build otherwise. Classes inside one string follow the order of `prettier-plugin-tailwindcss`
  (`web-react/fishjam-chat` in the examples repository runs it with the Fishjam theme). After editing one, run
  `pnpm check`, sync, and run the consumer's `prettier --check` and `eslint`. Add a component only when an app
  renders it.
- **Copied files carry a version and a hash** (`scripts/check.mjs`). Never edit them in a consumer; change this repo
  and sync.
