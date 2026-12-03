import * as stylex from '@stylexjs/stylex'

import { colors } from '../styles/tokens.stylex'

/*
 * The status tones shared by `Badge`, `Banner` and `Callout`, so a badge
 * inside a banner or a callout of the same tone matches it exactly. Each
 * component picks the sets it needs: `ink` for text, `tint` for a soft fill,
 * `line` for an outline (whichever sides the component draws).
 */

export type Tone = 'neutral' | 'red' | 'orange' | 'yellow' | 'green' | 'blue'

/** Text in the tone: a darker ink of the hue that stays legible at 12px. */
export const ink = stylex.create({
  neutral: { color: colors.textSecondary },
  red: { color: colors.redInk },
  orange: { color: colors.orangeInk },
  yellow: { color: colors.yellowInk },
  green: { color: colors.greenInk },
  blue: { color: colors.blueInk },
})

// A tone's tint is its fill color mixed into transparent, so it reads on
// cards, popovers and the page alike.
/** A soft fill: 14% of the hue. */
export const tint = stylex.create({
  neutral: { backgroundColor: colors.bgTint },
  red: { backgroundColor: `color-mix(in oklch, ${colors.red} 14%, transparent)` },
  orange: { backgroundColor: `color-mix(in oklch, ${colors.orange} 14%, transparent)` },
  yellow: { backgroundColor: `color-mix(in oklch, ${colors.yellow} 14%, transparent)` },
  green: { backgroundColor: `color-mix(in oklch, ${colors.green} 14%, transparent)` },
  blue: { backgroundColor: `color-mix(in oklch, ${colors.blue} 14%, transparent)` },
})

/** A hairline's color: 35% of the hue. */
export const line = stylex.create({
  neutral: { borderColor: colors.borderControl },
  red: { borderColor: `color-mix(in oklch, ${colors.red} 35%, transparent)` },
  orange: { borderColor: `color-mix(in oklch, ${colors.orange} 35%, transparent)` },
  yellow: { borderColor: `color-mix(in oklch, ${colors.yellow} 35%, transparent)` },
  green: { borderColor: `color-mix(in oklch, ${colors.green} 35%, transparent)` },
  blue: { borderColor: `color-mix(in oklch, ${colors.blue} 35%, transparent)` },
})
