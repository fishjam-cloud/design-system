// Only used to build dist/tokens.css: Panda turns src/tokens.ts into CSS variables, named and valued exactly as in
// the marketing site's build (tests/tokens.test.js holds the two together). No utilities, no reset.
import { defineConfig } from "@pandacss/dev";
import { fishjamPreset } from "./src/panda.ts";

export default defineConfig({
  presets: [fishjamPreset],
  include: [],
  outdir: ".panda/system",
  preflight: false,
  hash: false,
  minify: false,
  // A reference to a token that does not exist would otherwise only warn and leave broken CSS.
  validation: "error",
  // Dark values apply under .dark (shadcn, Tailwind) and [data-theme="dark"] (Docusaurus).
  conditions: {
    extend: {
      dark: '.dark &, [data-theme="dark"] &',
    },
  },
});
