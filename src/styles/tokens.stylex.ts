import * as stylex from '@stylexjs/stylex'

/*
 * NyctoUI design tokens: the only place raw values belong.
 *
 * Every length sits on one grid. `SCALE` is the grid unit in pixels and
 * `step(n)` is n units of it, written in rem so text zoom and the user's root
 * font size carry through. With SCALE = 2, `sizes._1` is 2px (0.125rem),
 * `sizes._4` is 8px and `sizes._16` is 32px. Set SCALE to 4 and the whole
 * library scales with it: `sizes._1` becomes 4px, a md control 64px, control
 * text 28px. Font sizes, radii, control heights and table rows all come from
 * `step()`, so nothing falls off the grid.
 *
 * A few values stay outside the grid on purpose, and say so where they are
 * defined: stroke widths (`borders`), shadow offsets, viewport breakpoints,
 * and the iPhone geometry in `device`, which is measured hardware.
 *
 * StyleX evaluates `SCALE` and `step()` at build time and writes literal rem
 * values into the CSS. They only work inside this file: a constant imported
 * from another file evaluates to NaN. Keep every grid-derived group here.
 *
 * Colors are `oklch()` inside `light-dark()`, so one token follows the
 * `color-scheme` of the element it is used on.
 */

/** The grid unit, in px. Every size, radius and font size is a multiple. */
export const SCALE = 2

/** The browser default root font size, which rem values are relative to. */
const ROOT = 16

/** `n` grid units as a rem length. */
const step = (n: number) => `${(n * SCALE) / ROOT}rem`

/* -------------------------------------------------------------------------- */
/* Sizes                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * The spacing and dimension scale: padding, margin, gap, width, height and
 * offsets. Keys count grid units, so `_n` is `n × SCALE` px. Every unit up to
 * 32px, then coarser steps the larger a value gets, the way layouts use them.
 */
export const sizes = stylex.defineVars({
  _1: step(1),
  _2: step(2),
  _3: step(3),
  _4: step(4),
  _5: step(5),
  _6: step(6),
  _7: step(7),
  _8: step(8),
  _9: step(9),
  _10: step(10),
  _11: step(11),
  _12: step(12),
  _13: step(13),
  _14: step(14),
  _15: step(15),
  _16: step(16),
  _18: step(18),
  _20: step(20),
  _22: step(22),
  _24: step(24),
  _26: step(26),
  _28: step(28),
  _30: step(30),
  _32: step(32),
  _36: step(36),
  _40: step(40),
  _44: step(44),
  _48: step(48),
  _56: step(56),
  _60: step(60),
  _64: step(64),
  _72: step(72),
  _80: step(80),
  _90: step(90),
  _100: step(100),
  _110: step(110),
  _120: step(120),
  _130: step(130),
  _140: step(140),
  _150: step(150),
  _160: step(160),
  _180: step(180),
  _200: step(200),
  _220: step(220),
  _240: step(240),
  _260: step(260),
  _280: step(280),
  _300: step(300),
  _320: step(320),
  _360: step(360),
  _400: step(400),
  _480: step(480),
  _560: step(560),
  _640: step(640),
})

/**
 * Corner radii, keyed in grid units like `sizes`. Buttons are pills (`full`),
 * inputs and select triggers `_4`, popups `_6` with `_4` items. A group of
 * its own so a theme can sharpen or soften corners without moving spacing.
 */
export const radii = stylex.defineVars({
  _1: step(1),
  _2: step(2),
  _3: step(3),
  _4: step(4),
  _5: step(5),
  _6: step(6),
  _8: step(8),
  // Large enough to round any control into a pill. Fixed: it is a cap, not a
  // length on the grid.
  full: '9999px',
})

/**
 * Stroke widths. Fixed pixels, off the grid on purpose: a line should stay
 * one device-independent pixel however far the grid scales, and whole pixels
 * render crisply at every zoom level and density, where half pixels smear.
 */
export const borders = stylex.defineVars({
  hairline: '1px',
  // Focus outlines, and the offset that holds them clear of the control.
  ring: '2px',
})

/** Shared heights so buttons, inputs and triggers line up in a row. */
export const controls = stylex.defineVars({
  heightSm: step(12),
  heightMd: step(16),
  heightLg: step(20),
  iconSize: step(8),
})

/* -------------------------------------------------------------------------- */
/* Typography                                                                 */
/* -------------------------------------------------------------------------- */

export const fonts = stylex.defineVars({
  // Geist first, then each platform's system UI font.
  regular:
    '"Geist Variable", "Geist", "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen", "Ubuntu", "Cantarell", "Open Sans", "Helvetica Neue", sans-serif',
  // Geist Mono pairs with Geist.
  monospace:
    '"Geist Mono Variable", "Geist Mono", ui-monospace, "SF Mono", "Menlo", monospace',
  // Geist's defaults. Opt into its numbered stylistic sets here if you want
  // them.
  features: 'normal',
  // Each platform's color emoji font, so a picker never falls back to the
  // monochrome glyphs some text fonts carry.
  emoji:
    '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "Twemoji Mozilla", "Android Emoji", sans-serif',
})

/**
 * The type scale, on the grid like everything else. Control and item text is
 * `small`; secondary text, hints, counters and key caps are `mini`. Larger
 * sizes are for docs and headings.
 */
export const fontSizes = stylex.defineVars({
  mini: step(6), // 12px
  small: step(7), // 14px
  regular: step(8), // 16px
  large: step(9), // 18px
  title3: step(10), // 20px
  title2: step(12), // 24px
  title1: step(18), // 36px
  // Marketing headlines only. Scales with the viewport between title1 and
  // 56px.
  display: `clamp(${step(18)}, ${step(12)} + 3.2vw, ${step(28)})`,
})

/**
 * Line heights as ratios of the font size, so they follow any type scale.
 * `snug` is the default for control and body text.
 */
export const lineHeights = stylex.defineVars({
  none: '1',
  tight: '1.2',
  snug: '1.4',
  normal: '1.5',
  relaxed: '1.6',
})

export const fontWeights = stylex.defineVars({
  // Whole hundreds only; in-between values like 450 make the scale harder to
  // hold to. `semibold` and `bold` stay for marketing-style headings.
  light: '300',
  normal: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
})

/* -------------------------------------------------------------------------- */
/* Media                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Viewport breakpoints, as media-query keys:
 * `padding: { default: sizes._8, [breakpoints.belowMd]: sizes._4 }`.
 * Off the grid on purpose: they describe the screen, not the interface, so
 * they stay put when SCALE changes. rem in a media query is the browser's
 * default 16px, whatever the page's root size.
 */
export const breakpoints = stylex.defineConsts({
  sm: '@media (width >= 40rem)', // 640px
  md: '@media (width >= 48rem)', // 768px
  lg: '@media (width >= 64rem)', // 1024px
  xl: '@media (width >= 80rem)', // 1280px
  belowSm: '@media (width < 40rem)',
  belowMd: '@media (width < 48rem)',
  belowLg: '@media (width < 64rem)',
  belowXl: '@media (width < 80rem)',
})

/** Input and preference queries, as media-query keys. */
export const media = stylex.defineConsts({
  // A real hover, so touch screens do not keep a hover state after a tap.
  hover: '@media (hover: hover)',
  noHover: '@media (hover: none)',
  // A finger: larger hit areas, and 16px input text so iOS does not zoom.
  coarse: '@media (pointer: coarse)',
  touch: '@media (hover: none) and (pointer: coarse)',
  reducedMotion: '@media (prefers-reduced-motion: reduce)',
})

/* -------------------------------------------------------------------------- */
/* Color                                                                      */
/* -------------------------------------------------------------------------- */

/*
 * Every neutral (surfaces, borders, text, brand) sits on one hue. The default,
 * 256, is a cool blue-gray taken from the Nyctocode landing page, so the
 * library and the studio site read as one family. Chroma is low but visible:
 * about 0.006-0.008 on light surfaces (the landing's ground is 0.945 /
 * 0.0063), 0.008-0.012 on dark ones, 0.01-0.014 on borders and 0.012-0.018 on
 * text, so the grays read as tinted rather than pure. Contrast lives in
 * lightness, which matches the earlier pure grays, so contrast is unchanged.
 *
 * `neutrals(hue, k)` builds the whole set from that one table, so a tint
 * is the same palette turned to another hue: every lightness stays put, so
 * every contrast pair holds on every tint. `k` scales the chroma; 0 gives pure
 * grays.
 */

/**
 * The neutral tints, as a hue and a chroma scale for `neutrals()`. Blue is the
 * Nyctocode blue-gray; gray drops the chroma to pure grays.
 */
const TINTS = {
  blue: { hue: 256, chroma: 1 },
  gray: { hue: 256, chroma: 0 },
  purple: { hue: 300, chroma: 1 },
  pink: { hue: 350, chroma: 1 },
  red: { hue: 22, chroma: 1 },
  orange: { hue: 55, chroma: 1 },
  green: { hue: 150, chroma: 1 },
}

/**
 * The project's tint: every neutral token (`colors`, `heatmap`, `landing`,
 * `device`) is built on it. Set once at install, from the user's answer;
 * change it to retint the whole project. The other tints exist only as
 * switchable themes at the end of this file, and only when the project keeps
 * all of them.
 */
const TINT: keyof typeof TINTS = 'blue'

const NEUTRAL_HUE = TINTS[TINT].hue
const NEUTRAL_CHROMA = TINTS[TINT].chroma

/** A neutral at lightness `l` and chroma `c × k` on hue `h`. */
const ink = (l: number, c: number, h: number, k: number) =>
  `oklch(${l} ${Math.round(c * k * 1000) / 1000} ${h})`

/** A light and a dark neutral on one hue, as one `light-dark()` token. */
const pair = (
  h: number,
  k: number,
  light: [number, number],
  dark: [number, number],
) => `light-dark(${ink(light[0], light[1], h, k)}, ${ink(dark[0], dark[1], h, k)})`

/** As `pair`, over pure white in light mode. */
const onWhite = (h: number, k: number, dark: [number, number]) =>
  `light-dark(oklch(1 0 0), ${ink(dark[0], dark[1], h, k)})`

/** Every hue-carrying color token, on hue `h` with chroma scaled by `k`. */
const neutrals = (h: number, k: number) => ({
  // Backgrounds
  bgPrimary: onWhite(h, k, [0.139, 0.008]),
  bgSecondary: pair(h, k, [0.98, 0.006], [0.228, 0.011]),
  bgTertiary: pair(h, k, [0.963, 0.007], [0.257, 0.012]),
  bgQuaternary: pair(h, k, [0.947, 0.008], [0.278, 0.012]),
  bgLevel1: pair(h, k, [0.979, 0.006], [0.172, 0.009]),
  bgLevel2: pair(h, k, [0.967, 0.007], [0.195, 0.01]),
  bgLevel3: pair(h, k, [0.955, 0.008], [0.217, 0.011]),

  // App shell: the sidebar sits on `bgInset` and the main view is an inset
  // panel of `bgMain`, lighter than the shell in both themes. Same lightness
  // as bgLevel1 / bgPrimary, swapped in dark.
  bgInset: pair(h, k, [0.979, 0.006], [0.137, 0.008]),
  bgMain: onWhite(h, k, [0.178, 0.009]),
  // Code blocks in the docs: a step off bgMain in either direction.
  bgCode: pair(h, k, [0.975, 0.006], [0.205, 0.01]),

  // Surfaces. In dark mode raised surfaces get lighter than the page behind
  // them, as shadows alone don't read on a dark ground.
  bgCard: onWhite(h, k, [0.218, 0.011]),
  bgPopover: onWhite(h, k, [0.248, 0.012]),

  // Borders
  borderPrimary: pair(h, k, [0.932, 0.009], [0.264, 0.013]),
  borderSecondary: pair(h, k, [0.915, 0.01], [0.327, 0.014]),
  borderTertiary: pair(h, k, [0.893, 0.01], [0.366, 0.014]),
  // Input outlines: a step darker than borderTertiary so an empty field still
  // reads as a field, and darker again on hover.
  borderControl: pair(h, k, [0.88, 0.011], [0.33, 0.014]),
  borderControlHover: pair(h, k, [0.8, 0.012], [0.42, 0.014]),

  // Text
  textPrimary: pair(h, k, [0.285, 0.014], [0.978, 0.005]),
  textSecondary: pair(h, k, [0.374, 0.018], [0.874, 0.018]),
  textTertiary: pair(h, k, [0.542, 0.014], [0.649, 0.016]),
  textQuaternary: pair(h, k, [0.618, 0.012], [0.509, 0.014]),

  /*
   * Brand and accent: a neutral near-black that flips to near-white in dark
   * mode, on the shared neutral hue like every gray above. Hover and active
   * keep the hue and step lightness toward mid-gray in both themes, so the
   * change is easy to see: about 0.1 L on hover, a further 0.06 when pressed.
   */
  brandBg: pair(h, k, [0.285, 0.014], [0.922, 0.008]),
  brandBgHover: pair(h, k, [0.385, 0.014], [0.82, 0.008]),
  brandBgActive: pair(h, k, [0.445, 0.014], [0.76, 0.008]),
  brandText: onWhite(h, k, [0.139, 0.008]),
  accent: pair(h, k, [0.285, 0.014], [0.922, 0.008]),
  accentHover: pair(h, k, [0.385, 0.014], [0.82, 0.008]),
  accentTint: pair(h, k, [0.967, 0.007], [0.195, 0.01]),

  // Draggable knobs (slider thumbs) stay light in both themes, as physical
  // controls do; dark mode steps down a little so it does not glare.
  bgKnob: onWhite(h, k, [0.94, 0.005]),
})

export const colors = stylex.defineVars({
  ...neutrals(NEUTRAL_HUE, NEUTRAL_CHROMA),

  // Hue-free overlays: black or white at low alpha, so they sit on any tint.
  bgTranslucent: 'light-dark(oklch(0 0 0 / 0.02), oklch(1 0 0 / 0.05))',
  // Dims the page behind a modal popup such as a drawer.
  bgOverlay: 'light-dark(oklch(0 0 0 / 0.2), oklch(0 0 0 / 0.5))',
  bgHover: 'light-dark(oklch(0 0 0 / 0.05), oklch(1 0 0 / 0.07))',
  bgActive: 'light-dark(oklch(0 0 0 / 0.08), oklch(1 0 0 / 0.12))',
  // Dims a photo outside a crop selection. The same in both themes: it sits
  // on an image, not on the page, so it should not follow color-scheme.
  bgScrim: 'oklch(0 0 0 / 0.5)',
  // Strokes drawn over a photo (crop edges, thirds), white in both themes.
  strokeOnImage: 'oklch(1 0 0 / 0.9)',
  strokeOnImageSubtle: 'oklch(1 0 0 / 0.4)',

  // Tinted fill for borderless controls: secondary buttons, select triggers.
  bgTint: 'light-dark(oklch(0 0 0 / 0.05), oklch(1 0 0 / 0.07))',
  bgTintHover: 'light-dark(oklch(0 0 0 / 0.08), oklch(1 0 0 / 0.11))',
  bgTintActive: 'light-dark(oklch(0 0 0 / 0.11), oklch(1 0 0 / 0.15))',
  // The chosen segment's panel on a bgTint track. Light is a white card; dark
  // is a white tint over the track rather than bgPopover, whose blue cast
  // reads as navy against the neutral tint around it.
  bgSegment: 'light-dark(oklch(1 0 0), oklch(1 0 0 / 0.1))',

  borderTranslucent: 'light-dark(oklch(0 0 0 / 0.05), oklch(1 0 0 / 0.05))',
  borderTranslucentStrong:
    'light-dark(oklch(0 0 0 / 0.08), oklch(1 0 0 / 0.08))',
  borderPopover: 'light-dark(oklch(0 0 0 / 0.08), oklch(1 0 0 / 0.1))',

  // Status
  red: 'oklch(0.653 0.183 23.7)',
  redHover: 'oklch(0.688 0.166 22.4)',
  redActive: 'oklch(0.61 0.177 24)',
  redText: 'oklch(1 0 0)',
  orange: 'oklch(0.719 0.176 42.1)',
  // Orange for small text, such as a counter near its limit. `orange` is too
  // light to read on white at 12px; this one clears 4.5:1. Dark keeps `orange`.
  orangeText: 'light-dark(oklch(0.58 0.15 45), oklch(0.719 0.176 42))',
  yellow: 'oklch(0.825 0.169 90)',
  green: 'oklch(0.637 0.175 146.7)',
  blue: 'oklch(0.712 0.151 249.9)',
  teal: 'oklch(0.716 0.123 208.5)',
  // Status colors for text: 12px on a tint of themselves, as in a Badge, or
  // on a plain surface, as in an error message. The fills above are too
  // light to read as text on white; these clear 4.5:1 against their own 14%
  // tint over bgMain in both themes, keeping the hue.
  redInk: 'light-dark(oklch(0.51 0.18 25), oklch(0.75 0.14 22))',
  orangeInk: 'light-dark(oklch(0.52 0.14 45), oklch(0.78 0.14 50))',
  yellowInk: 'light-dark(oklch(0.51 0.1 85), oklch(0.85 0.13 90))',
  greenInk: 'light-dark(oklch(0.49 0.12 150), oklch(0.78 0.14 150))',
  blueInk: 'light-dark(oklch(0.5 0.15 252), oklch(0.77 0.11 245))',

  focusRing: 'light-dark(oklch(0 0 0 / 0.5), oklch(1 0 0 / 0.5))',
})

/**
 * Code highlighting for the docs. Muted hues at matched lightness, so code
 * reads as text first; dark values are lighter and a little less saturated.
 * Plain text, comments and punctuation use the text colors.
 */
export const syntax = stylex.defineVars({
  keyword: 'light-dark(oklch(0.5 0.14 300), oklch(0.78 0.1 300))',
  string: 'light-dark(oklch(0.5 0.11 150), oklch(0.8 0.09 150))',
  tag: 'light-dark(oklch(0.5 0.12 250), oklch(0.78 0.09 250))',
  attribute: 'light-dark(oklch(0.55 0.12 60), oklch(0.82 0.09 70))',
  number: 'light-dark(oklch(0.56 0.14 35), oklch(0.8 0.1 35))',
})

/**
 * Offsets and blurs are whole pixels, off the grid on purpose: a shadow is
 * light falling on the surface, and whole pixels keep its edge on the pixel
 * grid at every zoom.
 */
export const shadows = stylex.defineVars({
  tiny: '0px 1px 1px 0px light-dark(oklch(0 0 0 / 0.09), oklch(0 0 0 / 0.2))',
  low: '0px 1px 4px -1px light-dark(oklch(0 0 0 / 0.09), oklch(0 0 0 / 0.3))',
  medium: '0px 3px 12px light-dark(oklch(0 0 0 / 0.09), oklch(0 0 0 / 0.2))',
  high: '0px 7px 24px light-dark(oklch(0 0 0 / 0.06), oklch(0 0 0 / 0.35))',

  // A tight lift under filled buttons, three stacked layers under popups, and
  // a 1px ring plus lift around cards.
  control:
    '0px 1px 1px 0px light-dark(oklch(0 0 0 / 0.08), oklch(0 0 0 / 0.3))',
  popover:
    '0px 3px 8px 0px light-dark(oklch(0 0 0 / 0.07), oklch(0 0 0 / 0.125)), 0px 2px 5px 0px light-dark(oklch(0 0 0 / 0.07), oklch(0 0 0 / 0.125)), 0px 1px 1px 0px light-dark(oklch(0 0 0 / 0.07), oklch(0 0 0 / 0.125))',
  // A 1px ring plus a short drop, so a light knob reads on a light track.
  knob: '0px 0px 0px 1px light-dark(oklch(0 0 0 / 0.08), oklch(0 0 0 / 0.3)), 0px 1px 3px 0px light-dark(oklch(0 0 0 / 0.16), oklch(0 0 0 / 0.5))',
  card: '0px 0px 0px 1px light-dark(oklch(0 0 0 / 0.06), oklch(1 0 0 / 0.06)), 0px 1px 1px 0px light-dark(oklch(0 0 0 / 0.03), oklch(0 0 0 / 0.3))',
  // The lift of `card` as a filter, for a shape a box shadow can't follow:
  // the cut edge of a Receipt, which draws its own ring.
  paper:
    'drop-shadow(0px 1px 1px light-dark(oklch(0 0 0 / 0.06), oklch(0 0 0 / 0.3)))',
  // Modal surfaces (dialogs, drawers): a wide, soft drop over a close one, so
  // the panel lifts clear of the dimmed page.
  dialog:
    '0px 16px 48px -8px light-dark(oklch(0 0 0 / 0.16), oklch(0 0 0 / 0.5)), 0px 2px 6px 0px light-dark(oklch(0 0 0 / 0.06), oklch(0 0 0 / 0.3))',
})

/* -------------------------------------------------------------------------- */
/* Motion and stacking                                                        */
/* -------------------------------------------------------------------------- */

export const motion = stylex.defineVars({
  quick: '0.1s',
  // Hover and focus transitions on controls: long enough to soften a color
  // change, short enough that a quick pass over a row never lags.
  control: '0.15s',
  highlightFadeOut: '0.15s',
  regular: '0.25s',
  easeOutQuad: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  easeOutCubic: 'cubic-bezier(0.215, 0.61, 0.355, 1)',
  easeOutQuart: 'cubic-bezier(0.165, 0.84, 0.44, 1)',
  easeOutExpo: 'cubic-bezier(0.19, 1, 0.22, 1)',
  // The iOS sheet curve: a fast start that settles softly. ui-sdk moves the
  // Drawer itself on a spring; sheets of our own, like the keyboard dock,
  // still slide on this.
  drawer: '0.4s',
  easeDrawer: 'cubic-bezier(0.32, 0.72, 0, 1)',
  // A collapsed sidebar peeking over the page. It is a large surface, so a
  // little longer than a popover, and it only fades: sliding its whole width
  // in read as a snap followed by a crawl.
  peek: '0.2s',
  // Toasts slide in and restack on the same curve, a little quicker.
  toast: '0.35s',
  // One pass of an indeterminate progress bar across its track. It loops, so
  // it eases in and out: an ease-out curve would snap back at each restart.
  progressSweep: '1.6s',
  easeInOutCubic: 'cubic-bezier(0.645, 0.045, 0.355, 1)',
  // One breath of a loading skeleton, dim and back. As slow as the progress
  // sweep, so a page of placeholders reads as waiting, not flashing.
  skeletonPulse: '1.6s',
  // How long a scrollbar stays after the pointer leaves or scrolling stops,
  // so it does not flicker away between two flicks of the wheel.
  scrollbarLinger: '0.4s',
  // The logo opening from NUI to NYCTOUI. Its box travels 16 modules, far
  // more than any control moves, so it takes a little longer than a popover
  // to stay readable while the letters slide out.
  logo: '0.35s',
  // The landing's inspector callout, played in sequence: the dot lands, the
  // leader line draws, then the callout opens from the line's end and its
  // contents step in. A rare, marketing-page moment, so it may take ~0.6s in
  // all; each step alone stays inside the popover range.
  inspectLine: '0.24s',
  inspectLineDelay: '0.12s',
  inspectCallout: '0.25s',
  inspectCalloutDelay: '0.33s',
  // One ripple of the dot's pulse. Slow, so a looping ring reads as calm.
  inspectPulse: '1.6s',
})

/**
 * The docs site's landing page glyphs, each acting out its
 * component on hover. Enter, exit and travel reuse `motion` (regular,
 * control, quick and their curves); these are the steps between the parts of
 * one gesture, so a part that would cross another waits its turn. They are
 * small on purpose: a slower set (300ms moves, longer handoffs) was tried and
 * felt sluggish, and every glyph should settle within about 300ms.
 */
export const glyphMotion = stylex.defineVars({
  // Handoffs between parts, smallest first.
  handoff: '0.05s',
  step: '0.08s',
  beat: '0.12s',
  // A pointer has landed and the control responds.
  land: '0.2s',
  // A second line of typing, after the first.
  second: '0.3s',
  // Typing: a line appears a character at a time.
  type: '0.42s',
  typeShort: '0.3s',
  typeSteps: 'steps(7)',
  // Keys lit in a typing rhythm, and one dot after another in a reveal.
  keystroke: '0.18s',
  stagger: '0.04s',
  // A diagonal wave across a grid, scaled by the square root of the step.
  wave: '0.08s',
  // A press: down and back up once.
  press: '0.36s',
  // A load bar drawing across, and when it fades once it has arrived.
  load: '0.35s',
  loadFade: '0.4s',
  // Loops: a caret blink, which starts once typing has settled, marching
  // ants and a ripple.
  blink: '1s',
  settle: '0.5s',
  march: '0.9s',
  pulse: '1.6s',
})

// Popups, dialogs and toasts sit in the browser's top layer, which stacks
// them in the order they open, so they need no z-index of their own.
export const layers = stylex.defineVars({
  // The Dynamic Island and home indicator inside `Phone`, over any drawer or
  // toast portalled onto its screen, as hardware sits over every app.
  device: '800',
})

/* -------------------------------------------------------------------------- */
/* Component groups                                                           */
/* -------------------------------------------------------------------------- */

/**
 * The landing page's ground and the text and borders retuned for it, built
 * like `neutrals`.
 */
const landingNeutrals = (h: number, k: number) => ({
  ground: pair(h, k, [0.945, 0.008], [0.139, 0.008]),
  groundInset: pair(h, k, [0.945, 0.008], [0.137, 0.008]),
  borderPrimary: pair(h, k, [0.9, 0.01], [0.264, 0.013]),
  borderSecondary: pair(h, k, [0.88, 0.01], [0.327, 0.014]),
  textTertiary: pair(h, k, [0.52, 0.014], [0.649, 0.016]),
  textQuaternary: pair(h, k, [0.585, 0.012], [0.509, 0.014]),
})

/**
 * The marketing landing page sits on a darker blue-gray ground, the Nyctocode
 * studio site's #eaedf1, with white panels on top. The docs site's home page
 * maps these onto `colors` with `createTheme`; the docs keep the near-white
 * ground. Light mode only: dark values repeat the defaults. Components don't
 * use them.
 *
 * The ground is 0.055 L below white, so text and borders step down with it:
 * textTertiary 0.542 → 0.52 keeps 4.5:1 (it would fall to 4.3:1),
 * textQuaternary 0.618 → 0.585 keeps the ~3.6:1 it had on white, and the
 * borders open the same gap from the ground they had from white.
 */
export const landing = stylex.defineVars(
  landingNeutrals(NEUTRAL_HUE, NEUTRAL_CHROMA),
)

/** The heatmap's hue-carrying steps, built like `neutrals`. */
const heatmapNeutrals = (h: number, k: number) => ({
  empty: pair(h, k, [0.945, 0.008], [0.255, 0.012]),
  neutral1: pair(h, k, [0.86, 0.01], [0.36, 0.012]),
  neutral2: pair(h, k, [0.72, 0.012], [0.52, 0.012]),
  neutral3: pair(h, k, [0.55, 0.014], [0.7, 0.01]),
})

/**
 * Heatmap intensity scale: an empty step and four filled ones. The default is
 * green, as activity graphs usually are; `heatmap.tsx` swaps in a neutral
 * scale with `createTheme`, built from the `neutral` steps here and
 * `colors.brandBg`. Dark mode runs the other way, lighter for more, so the
 * busiest days stand out against a dark page in both themes.
 */
export const heatmap = stylex.defineVars({
  ...heatmapNeutrals(NEUTRAL_HUE, NEUTRAL_CHROMA),
  level1: 'light-dark(oklch(0.87 0.08 150), oklch(0.36 0.07 150))',
  level2: 'light-dark(oklch(0.75 0.13 150), oklch(0.48 0.11 150))',
  level3: 'light-dark(oklch(0.62 0.15 150), oklch(0.61 0.14 150))',
  level4: 'light-dark(oklch(0.48 0.12 150), oklch(0.75 0.16 150))',
})

/**
 * Heatmap square size, gap and corner: 10px squares on a 12px pitch, close to
 * how activity graphs draw a year. `heatmap.tsx` swaps in a larger set for
 * small grids. A group of its own, so a size theme and a color theme can sit
 * on one element.
 */
export const heatmapSize = stylex.defineVars({
  cell: step(5),
  gap: step(1),
  radius: step(1),
})

/**
 * Table row heights. Every row, the header included, is exactly one
 * `rowHeight` tall, so pinned rows can stack under a sticky header at
 * multiples of it. `Table` points `rowHeight` at one of the three densities:
 * compact and regular reuse the md and lg control heights, so a 24px button
 * sits in a compact row with 4px to spare; comfortable adds one more 8px step.
 */
export const table = stylex.defineVars({
  rowHeight: step(20),
  rowCompact: step(16),
  rowRegular: step(20),
  rowComfortable: step(24),
  // Soft shadow a pinned column casts on the columns scrolling under it.
  edgeShadow: 'light-dark(oklch(0 0 0 / 0.08), oklch(0 0 0 / 0.4))',
})

/**
 * iPhone geometry for `Phone`, in CSS pixels at 1:1 with iOS points, so
 * content inside lays out as it would in Safari on the device. Off the grid
 * on purpose: these are the hardware's measurements, and they must not move
 * when SCALE does.
 *
 * The screen is the 6.3" iPhone 17 Pro (and 16 Pro): 402 × 874pt at @3x, with
 * Apple's safe-area insets of 62pt top and 34pt bottom. The body is Apple's
 * 71.9 × 150 mm at 460 ppi (1pt ≈ 0.1657 mm), so 434 × 906pt: a 16pt
 * border on every side. Only the proportions are the hardware's; the frame
 * is drawn as a card surface. Screen corner and Dynamic Island sizes
 * are community measurements of the 16 Pro panel, which the 17 Pro shares.
 * The body radius is the screen radius plus the border, so corners nest.
 */
export const device = stylex.defineVars({
  width: '434px',
  height: '906px',
  screenWidth: '402px',
  screenHeight: '874px',
  border: '16px',
  radius: '78px',
  screenRadius: '62px',
  islandWidth: '125px',
  islandHeight: '37px',
  islandTop: '11px',
  safeTop: '62px',
  safeBottom: '34px',

  // Near-black on the textPrimary hue in both themes, a step deeper on a
  // dark screen so it still separates from bgMain.
  colorIsland: pair(NEUTRAL_HUE, NEUTRAL_CHROMA, [0.22, 0.01], [0.1, 0.005]),
})

// nyctoui:tints:start
/* -------------------------------------------------------------------------- */
/* Tints                                                                      */
/* -------------------------------------------------------------------------- */

/*
 * Neutral tints: the whole neutral palette turned to another hue, built by
 * the same `neutrals()` table as the default. Lightness, and so every
 * contrast pair, is identical across tints; only the hue moves, at the same
 * chroma. OKLCH chroma is perceptual, so at these low values equal chroma
 * reads as an equal amount of tint on every hue. Status colors, overlays and
 * the syntax palette do not move.
 *
 * These themes are for switching tint at runtime, as the docs' theme menu
 * does. A project that uses one tint sets `TINT` above and deletes this whole
 * section, marker lines included: nothing in the components imports it.
 *
 * A tint is three themes, over `colors`, `heatmap` and `landing`. Apply them
 * to an element and its subtree takes the tint, as color-scheme does:
 * `stylex.props(tintRed, tintRedHeatmap)`, plus `tintRedLanding` where the
 * landing tokens are used. The tint named by `TINT` is the default, so its
 * theme only matters to restore it inside another tint.
 */

export const tintBlue = stylex.createTheme(
  colors,
  neutrals(TINTS.blue.hue, TINTS.blue.chroma),
)
export const tintBlueHeatmap = stylex.createTheme(
  heatmap,
  heatmapNeutrals(TINTS.blue.hue, TINTS.blue.chroma),
)
export const tintBlueLanding = stylex.createTheme(
  landing,
  landingNeutrals(TINTS.blue.hue, TINTS.blue.chroma),
)

export const tintGray = stylex.createTheme(
  colors,
  neutrals(TINTS.gray.hue, TINTS.gray.chroma),
)
export const tintGrayHeatmap = stylex.createTheme(
  heatmap,
  heatmapNeutrals(TINTS.gray.hue, TINTS.gray.chroma),
)
export const tintGrayLanding = stylex.createTheme(
  landing,
  landingNeutrals(TINTS.gray.hue, TINTS.gray.chroma),
)

export const tintPurple = stylex.createTheme(
  colors,
  neutrals(TINTS.purple.hue, TINTS.purple.chroma),
)
export const tintPurpleHeatmap = stylex.createTheme(
  heatmap,
  heatmapNeutrals(TINTS.purple.hue, TINTS.purple.chroma),
)
export const tintPurpleLanding = stylex.createTheme(
  landing,
  landingNeutrals(TINTS.purple.hue, TINTS.purple.chroma),
)

export const tintPink = stylex.createTheme(
  colors,
  neutrals(TINTS.pink.hue, TINTS.pink.chroma),
)
export const tintPinkHeatmap = stylex.createTheme(
  heatmap,
  heatmapNeutrals(TINTS.pink.hue, TINTS.pink.chroma),
)
export const tintPinkLanding = stylex.createTheme(
  landing,
  landingNeutrals(TINTS.pink.hue, TINTS.pink.chroma),
)

export const tintRed = stylex.createTheme(
  colors,
  neutrals(TINTS.red.hue, TINTS.red.chroma),
)
export const tintRedHeatmap = stylex.createTheme(
  heatmap,
  heatmapNeutrals(TINTS.red.hue, TINTS.red.chroma),
)
export const tintRedLanding = stylex.createTheme(
  landing,
  landingNeutrals(TINTS.red.hue, TINTS.red.chroma),
)

export const tintOrange = stylex.createTheme(
  colors,
  neutrals(TINTS.orange.hue, TINTS.orange.chroma),
)
export const tintOrangeHeatmap = stylex.createTheme(
  heatmap,
  heatmapNeutrals(TINTS.orange.hue, TINTS.orange.chroma),
)
export const tintOrangeLanding = stylex.createTheme(
  landing,
  landingNeutrals(TINTS.orange.hue, TINTS.orange.chroma),
)

export const tintGreen = stylex.createTheme(
  colors,
  neutrals(TINTS.green.hue, TINTS.green.chroma),
)
export const tintGreenHeatmap = stylex.createTheme(
  heatmap,
  heatmapNeutrals(TINTS.green.hue, TINTS.green.chroma),
)
export const tintGreenLanding = stylex.createTheme(
  landing,
  landingNeutrals(TINTS.green.hue, TINTS.green.chroma),
)

/**
 * A mid-tone sample of each tint's hue, for a tint picker. The neutrals are
 * too faint to tell apart at swatch size, so swatches show the hue at a
 * readable chroma, one value for all, which every hue holds inside sRGB at
 * this lightness.
 */
export const tintSwatches = stylex.defineConsts({
  blue: 'oklch(0.62 0.09 256)',
  gray: 'oklch(0.62 0 0)',
  purple: 'oklch(0.62 0.09 300)',
  pink: 'oklch(0.62 0.09 350)',
  red: 'oklch(0.62 0.09 22)',
  orange: 'oklch(0.62 0.09 55)',
  green: 'oklch(0.62 0.09 150)',
})
// nyctoui:tints:end
