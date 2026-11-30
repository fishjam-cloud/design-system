// The Fishjam theme as a Panda preset, for the marketing site (Astro + Panda + @swmansion/ui-components). Put it
// after the library's base preset: presets: ["@pandacss/preset-panda", basePreset, fishjamPreset].
// A plain object, so the package needs no Panda at run time.
import { breakpoints, keyframes, semanticTokens, tokens } from "./tokens.ts";

export const fishjamPreset = {
  name: "fishjam",
  theme: {
    extend: {
      breakpoints,
      keyframes,
      tokens,
      semanticTokens,
    },
  },
};
