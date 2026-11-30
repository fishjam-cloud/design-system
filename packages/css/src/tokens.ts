// The Fishjam design system in one file: every token of every Fishjam app.
//
// Everything else is built from it (scripts/build.mjs): the CSS variables of tokens.css, the Tailwind theme, the
// Panda preset of the marketing site (./panda.ts) and the token data for scripts (tokens.json). The styleguide
// lists the tokens straight from these objects.
//
// Plain data with no imports. Light is the base value; a colour role that changes in the dark theme has
// `{ base, _dark }`, and the dark values apply under `.dark` or `[data-theme="dark"]`.
//
// Key shapes follow the base preset (@swmansion/ui-components/src/preset.ts), because Panda only overrides a
// token when the key path matches: semantic colours, radii and shadows are nested; `sizes."container.*"` keeps
// its dotted keys. Tokens that exist only here are nested, which gives clean variable names
// (`--spacing-shell-top`).

/** A token: its value, the name the designer knows it by, and what it is for. */
const t = <Value>(value: Value, label: string, description: string) => ({
  value,
  description,
  extensions: { label },
});

/** A colour role: its light value and its value in the dark theme (draft, see the styleguide's open questions). */
const role = (
  light: string,
  dark: string,
  label: string,
  description: string,
) => t({ base: light, _dark: dark }, label, description);

/**
 * A second name for a token, kept only because the library components read it ("fonts.heading" is DM Sans, the
 * same as "fonts.body"). The styleguide folds it into the row of its target, and the site's own code reads the
 * target (tests/design-tokens.test.js).
 */
const alias = (target: string, description: string) => ({
  value: `{${target}}`,
  description,
  extensions: { label: "Alias", aliasOf: target },
});

// Named breakpoints (min-width). `mdlg` and `lgxl` are Fishjam's; the rest restate the base preset.
export const breakpoints = {
  sm: "375px",
  md: "768px",
  mdlg: "896px",
  lg: "1024px",
  lgxl: "1152px",
  xl: "1440px",
  "2xl": "1536px",
};

export const breakpointNotes: Record<keyof typeof breakpoints, string> = {
  sm: "Small phones and up.",
  md: "Tablets and up. Below it the custom sections switch to their mobile layout (max-width: 767px).",
  mdlg: "Large tablets: the navbar and a few split layouts change here.",
  lg: "Small laptops and up.",
  lgxl: "Laptops: wide grids open up.",
  xl: "Desktop, the width the designs are drawn at.",
  "2xl": "Large desktop.",
};

export const tokens = {
  colors: {
    // Plain white, under Panda's own name so its variable stays --colors-white: the roles below point at it.
    white: t("#FFFFFF", "White", "Surfaces, and text and marks on ink."),
    fishjam: {
      blue: {
        100: t(
          "#001A72",
          "Blue 100",
          "Navy. A stripe in the test-card visuals.",
        ),
        80: t(
          "#0A495C",
          "Blue 80",
          "Deep teal. Text links and small accents on light backgrounds.",
        ),
        60: t("#218BAB", "Blue 60", "Mid blue. Link hover in long-form text."),
        40: t(
          "#38B5DC",
          "Blue 40",
          "Fishjam blue. Focus ring, active markers, highlights.",
        ),
        30: t(
          "#ADE2FF",
          "Blue 30",
          "Card tint (blue). Tier and feature cards, diagram nodes.",
        ),
        25: t(
          "#CBECFE",
          "Blue 25",
          "Band / Sky deep. The closing call-to-action band.",
        ),
        20: t("#E8F6FD", "Blue 20", "Band / Sky. Section backgrounds."),
      },
      orange: {
        60: t(
          "#ED716D",
          "Orange 60",
          "Accent (coral). The top banner, hero headline, badges.",
        ),
        30: t("#F5B2A3", "Orange 30", "Card tint (coral)."),
        20: t("#FCE6E1", "Orange 20", "Band / Coral. Section backgrounds."),
      },
      yellow: {
        60: t(
          "#FBCC51",
          "Yellow 60",
          "Accent (sun). Highlights and status marks.",
        ),
        30: t(
          "#FAE19E",
          "Yellow 30",
          "Card tint (sand). Also the hover of outline buttons.",
        ),
        20: t(
          "#FCF6E7",
          "Yellow 20",
          "Band / Sand. Section backgrounds and quiet hovers.",
        ),
      },
      // The one grey ramp of the site: every grey role points here, none at the library's neutral `gray`.
      grey: {
        100: t(
          "#221F1C",
          "Grey 100",
          "Warm black. Long-form body copy, the primary button's hover, copy pills.",
        ),
        80: t(
          "#3E3D3C",
          "Grey 80",
          "Soft ink. Secondary text, the primary button pressed.",
        ),
        70: t(
          "#6E6E6E",
          "Grey 70",
          "Muted ink. Meta text and hints: the lightest grey that still reads as text on Grey 10 (4.68:1; 5.1:1 on white).",
        ),
        60: t(
          "#908F8D",
          "Grey 60",
          "Faint ink. Placeholders, control outlines, comments in code.",
        ),
        40: t(
          "#D3D2D2",
          "Grey 40",
          "Panel line. Borders of form panels and inputs.",
        ),
        30: t(
          "#E9E9E8",
          "Grey 30",
          "Hairline. Dividers and quiet fills; code text on the dark card.",
        ),
        10: t(
          "#F5F5F5",
          "Grey 10",
          "Quiet fill. Secondary buttons, tracks, fills inside panels.",
        ),
      },
      red: {
        60: t("#B4452F", "Red 60", "Error text and marks."),
      },
      almostBlack: t(
        "#090A0B",
        "Almost black",
        "Ink. Text, outlines and dark surfaces.",
      ),
      // The four cost roles of an estimate: the same colours in the breakdown bar, its legend and the PDF.
      chart: {
        audience: t(
          "#2A78D6",
          "Chart / Audience",
          "Estimate breakdown: viewers.",
        ),
        publisher: t(
          "#008300",
          "Chart / Publisher",
          "Estimate breakdown: publishers.",
        ),
        recording: t(
          "#E87BA4",
          "Chart / Recording",
          "Estimate breakdown: recording.",
        ),
        compositing: t(
          "#EDA100",
          "Chart / Compositing",
          "Estimate breakdown: compositing.",
        ),
      },
    },
  },
  fonts: {
    // Astro's <Font> (astro.config.ts) defines --font-dm-sans with the hashed family name.
    body: t(
      "var(--font-dm-sans), sans-serif",
      "DM Sans",
      "The one typeface of the site: headings, body, numerals.",
    ),
    heading: alias(
      "fonts.body",
      "The library's name for the heading typeface.",
    ),
    // One monospace stack: system fonts, nothing to download.
    mono: t(
      '"SFMono-Regular", Consolas, "Liberation Mono", monospace',
      "Mono",
      "Code, install commands, timecodes.",
    ),
    code: alias(
      "fonts.mono",
      "The library's name for code: keeps its code style off DM Mono, which the site does not load.",
    ),
  },
  fontSizes: {
    xs: t(
      "0.75rem",
      "12",
      "Captions, tags, eyebrows, micro labels; secondary text in dense panels and code.",
    ),
    sm: t(
      "0.875rem",
      "14",
      "Small body, labels, table text; primary text in dense panels.",
    ),
    md: t("1rem", "16", "Body."),
    lg: t("1.125rem", "18", "Lead body, card titles."),
    xl: t("1.25rem", "20", "Subtitles."),
    "2xl": t("1.5rem", "24", "Card and block titles."),
    "3xl": t("1.875rem", "30", "Small headings."),
    "4xl": t("2.25rem", "36", "Section and hero headings on mobile."),
    "5xl": t("3rem", "48", "Hero heading on tablets, large numerals."),
    "6xl": t("3.75rem", "60", "Section headings on desktop."),
    "7xl": t("4.5rem", "72", "Hero heading on desktop."),
    "8xl": t("6rem", "96", "Display numerals."),
  },
  fontWeights: {
    regular: t("400", "Regular", "Body text."),
    medium: t("500", "Medium", "Headings, buttons."),
    semibold: t("600", "Semibold", "Labels, eyebrows, emphasis."),
    bold: t("700", "Bold", "Numerals and strong emphasis."),
  },
  // Five steps. `snug` and `relaxed` also replace the base preset's 1.1 and 1.75.
  lineHeights: {
    none: t("1", "1", "Numerals and single-line labels."),
    tight: t("1.1", "1.1", "Display and section headings."),
    snug: t("1.25", "1.25", "Card and block titles, short multi-line labels."),
    normal: t("1.5", "1.5", "Body and UI text in panels and cards."),
    relaxed: t("1.6", "1.6", "Long-form reading (blog, legal) and code."),
  },
  letterSpacings: {
    tighter: t("-0.03em", "-3%", "Display numerals and display headings."),
    tight: t("-0.01em", "-1%", "Headings."),
    wide: t("0.05em", "+5%", "Eyebrows and uppercase labels."),
  },
  radii: {
    sm: t("0.25rem", "4", "Checkboxes, small marks and details."),
    lg: t("0.5rem", "8", "Buttons, inputs, small controls inside panels."),
    xl: t("0.75rem", "12", "Inset card: cards inside a card."),
    "2xl": t("1rem", "16", "Card."),
    "3xl": t("1.5rem", "24", "Panel: the large rounded containers."),
    full: t("9999px", "Pill", "Pills, chips, tags."),
  },
  durations: {
    fast: t("120ms", "Fast", "Hover and press feedback."),
    normal: t("200ms", "Normal", "Toggles, reveals."),
    slow: t("300ms", "Slow", "Panels and larger moves."),
  },
  sizes: {
    // The library Button at its medium size (dotted key, as in the base preset); .fjx-btn reads it too.
    "button.md": t(
      "3rem",
      "48",
      "Button height: the library Button and .fjx-btn.",
    ),
    // Library Container widths (dotted keys, as in the base preset).
    "container.md": t(
      "50rem",
      "800",
      "Library Container: content (section header column, blog and legal text).",
    ),
    "container.xl": alias(
      "sizes.container.2xl",
      "The library navbar's name for the wide container: the width of its inner row.",
    ),
    "container.2xl": t(
      "96rem",
      "1536",
      "Library Container: wide, the one most sections use.",
    ),
    // Content width of the custom sections.
    shell: {
      wide: t("82rem", "1312", "Section content width."),
      compact: t(
        "70rem",
        "1120",
        "Content width of denser sections: the product cards, the rates table.",
      ),
      narrow: t("53.75rem", "860", "Section heading column."),
    },
  },
};

export const semanticTokens = {
  colors: {
    // Roles reuse the base preset's names, so the library components and the custom sections read the same
    // variables. Each role has a light and a dark value; the marketing site is light only.
    text: {
      default: role(
        "{colors.fishjam.almostBlack}",
        "{colors.fishjam.grey.10}",
        "Ink",
        "Text and headings.",
      ),
      heading: alias(
        "colors.text.default",
        "The library's name for heading text.",
      ),
      subtle: alias(
        "colors.text.default",
        "The library's name for section descriptions.",
      ),
      brand: alias(
        "colors.text.default",
        "The library's name for the text of outline buttons.",
      ),
      body: role(
        "{colors.fishjam.grey.100}",
        "{colors.fishjam.grey.30}",
        "Ink / Body",
        "Long-form body copy.",
      ),
      soft: role(
        "{colors.fishjam.grey.80}",
        "{colors.fishjam.grey.40}",
        "Ink / Soft",
        "Secondary text: descriptions, notes, table cells.",
      ),
      muted: role(
        "{colors.fishjam.grey.70}",
        "{colors.fishjam.grey.60}",
        "Ink / Muted",
        "Meta text, hints, de-emphasised labels.",
      ),
      placeholder: role(
        "{colors.fishjam.grey.60}",
        "{colors.fishjam.grey.70}",
        "Ink / Faint",
        "Placeholders and disabled text.",
      ),
      inverse: role(
        "{colors.white}",
        "{colors.fishjam.almostBlack}",
        "On ink",
        "Text on ink surfaces: primary buttons, code cards.",
      ),
      link: role(
        "{colors.fishjam.blue.80}",
        "{colors.fishjam.blue.40}",
        "Accent / Link",
        "Text links on light backgrounds.",
      ),
    },
    bg: {
      surface: role(
        "{colors.white}",
        "{colors.fishjam.almostBlack}",
        "Surface",
        "The page, cards and panels.",
      ),
      surfaceMuted: role(
        "{colors.fishjam.grey.10}",
        "{colors.fishjam.grey.100}",
        "Surface / Muted",
        "Quiet fills: secondary buttons, tracks, fills inside panels.",
      ),
      inverse: role(
        "{colors.fishjam.almostBlack}",
        "{colors.fishjam.grey.10}",
        "Surface / Ink",
        "Ink surfaces: dark pills, tooltips.",
      ),
    },
    border: {
      default: role(
        "{colors.fishjam.grey.30}",
        "{colors.fishjam.grey.80}",
        "Line / Hairline",
        "Dividers and quiet card edges.",
      ),
      emphasis: role(
        "{colors.fishjam.grey.40}",
        "{colors.fishjam.grey.70}",
        "Line / Panel",
        "Light edges: form panels and inputs, chips and option cards, a white card on white.",
      ),
      strong: role(
        "{colors.fishjam.grey.60}",
        "{colors.fishjam.grey.60}",
        "Line / Control",
        "Unselected control marks, dashed 'not in use' outlines, the stronger rules of a table.",
      ),
      brand: role(
        "{colors.fishjam.almostBlack}",
        "{colors.fishjam.grey.10}",
        "Line / Ink",
        "The ink outline of buttons and chosen form controls, and line art. Not for cards or pills.",
      ),
    },
    interactive: {
      primary: role(
        "{colors.fishjam.almostBlack}",
        "{colors.fishjam.grey.10}",
        "Action",
        "Primary button fill, selected controls.",
      ),
      primaryHover: role(
        "{colors.fishjam.grey.100}",
        "{colors.fishjam.grey.30}",
        "Action / Hover",
        "Primary button on hover and focus.",
      ),
      primaryActive: role(
        "{colors.fishjam.grey.80}",
        "{colors.fishjam.grey.40}",
        "Action / Pressed",
        "Primary button while pressed.",
      ),
      secondary: t(
        "transparent",
        "Action / Outline",
        "Outline and secondary buttons at rest.",
      ),
      secondaryHover: role(
        "{colors.fishjam.yellow.30}",
        "{colors.fishjam.grey.100}",
        "Action / Outline hover",
        "Outline and secondary buttons on hover.",
      ),
      focusRing: t(
        "{colors.fishjam.blue.40}",
        "Focus",
        "The one focus ring: 2px, offset 2px. The same in both themes.",
      ),
      ghostHover: role(
        "{colors.fishjam.yellow.20}",
        "{colors.fishjam.grey.100}",
        "Action / Ghost hover",
        "Hover fill of navbar items, menu items and ghost buttons.",
      ),
    },
    state: {
      // Red 60 is too dark to read on ink (about 3:1), so the dark theme borrows the coral accent until the palette
      // has a light red.
      error: role(
        "{colors.fishjam.red.60}",
        "{colors.fishjam.orange.60}",
        "Error",
        "Validation messages and failed states.",
      ),
    },
    // Ink and white at fixed opacities, three steps each: faint, mid, strong.
    alpha: {
      ink: {
        12: t(
          "{colors.fishjam.almostBlack/12}",
          "Ink 12%",
          "Faint fills and rules on tinted surfaces.",
        ),
        40: t(
          "{colors.fishjam.almostBlack/40}",
          "Ink 40%",
          "Dashed guides and muted marks on tinted surfaces.",
        ),
        70: t(
          "{colors.fishjam.almostBlack/70}",
          "Ink 70%",
          "Scrims and dark chips.",
        ),
      },
      white: {
        16: t(
          "{colors.white/16}",
          "White 16%",
          "Rules and hover fills on dark surfaces.",
        ),
        55: t(
          "{colors.white/55}",
          "White 55%",
          "Secondary text and muted marks on dark surfaces; soft fills over tints.",
        ),
        94: t(
          "{colors.white/94}",
          "White 94%",
          "Text on dark surfaces, near-opaque overlays.",
        ),
      },
    },
    // The dark code card: one theme for every code sample outside the blog. It sits on bg.inverse, with
    // alpha.white.16 rules.
    code: {
      fg: t("{colors.fishjam.grey.30}", "Code / Text", "Code text."),
      muted: t(
        "{colors.fishjam.grey.60}",
        "Code / Muted",
        "Comments, tab labels, footers.",
      ),
      keyword: t("{colors.fishjam.yellow.30}", "Code / Keyword", "Keywords."),
      function: t(
        "{colors.fishjam.blue.30}",
        "Code / Function",
        "Function and component names.",
      ),
      string: t("{colors.fishjam.orange.30}", "Code / String", "Strings."),
      flash: t(
        "{colors.fishjam.blue.40/28}",
        "Code / Flash",
        "A line highlighted when a toggle changes it.",
      ),
    },
  },
  // Nested, as in the base preset.
  radii: {
    button: t(
      "{radii.lg}",
      "Button",
      "Corner of buttons: the library Button and .fjx-btn.",
    ),
  },
  borders: {
    outline: t(
      "1px solid {colors.border.brand}",
      "Outline",
      "An ink line, for line art in the mock-ups. Cards, pills and controls take a light edge or none.",
    ),
    hairline: t(
      "1px solid {colors.border.default}",
      "Hairline",
      "Dividers and quiet card edges.",
    ),
  },
  spacing: {
    // The vertical rhythm and side gutters shared by every custom section.
    shell: {
      top: t(
        { base: "5rem", md: "7rem" },
        "Section top",
        "Padding above a section: 80, from tablet 112.",
      ),
      bottom: t(
        { base: "5.5rem", md: "7.5rem" },
        "Section bottom",
        "Padding below a section: 88, from tablet 120.",
      ),
      gutter: t(
        { base: "0.875rem", md: "1.5rem" },
        "Gutter",
        "Side margin of the content: 14, from tablet 24.",
      ),
      head: t(
        { base: "2.75rem", md: "4rem" },
        "Heading gap",
        "Space under a section heading: 44, from tablet 64.",
      ),
    },
  },
};

export const keyframes = {
  "object-float": {
    "0%, 100%": { transform: "translateY(0)" },
    "50%": { transform: "translateY(-10px)" },
  },
  "bubble-pop": {
    "0%, 8%": { opacity: "0", transform: "scale(0.6) translateY(8px)" },
    "11%": { opacity: "1", transform: "scale(1.06) translateY(0)" },
    "14%, 60%": { opacity: "1", transform: "scale(1) translateY(0)" },
    "64%, 100%": { opacity: "0", transform: "scale(0.6) translateY(8px)" },
  },
  "bubble-pop-alt": {
    "0%, 7%": { opacity: "0", transform: "scale(0.6) translateY(8px)" },
    "10%": { opacity: "1", transform: "scale(1.06) translateY(0)" },
    "13%, 54%": { opacity: "1", transform: "scale(1) translateY(0)" },
    "58%, 100%": { opacity: "0", transform: "scale(0.6) translateY(8px)" },
  },
};
