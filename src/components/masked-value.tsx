import { renderElement, type PartProps } from '@ui-sdk/react/primitive'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import * as React from 'react'

import { borders, colors, fontSizes, fonts } from '../styles/tokens.stylex'

/* -------------------------------------------------------------------------- */
/* Masking                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * `code` sets keys and tokens in monospace. `card` sets a card number in the
 * text face, 12 mask characters in groups of four: `•••• •••• •••• 4242`.
 */
export type MaskedValueVariant = 'code' | 'card'

export interface MaskOptions {
  /** The readable characters before the mask, e.g. a key’s `sk_live_`. */
  start?: string
  /** The readable characters after the mask, e.g. a card’s last four digits. */
  end?: string
  /** Sets the defaults for `maskLength` and `groupSize`. @default 'code' */
  variant?: MaskedValueVariant
  /**
   * How many mask characters to draw. The secret is not on the client, so
   * this is a picture of one, not its real length. @default 8, or 12 for `card`
   */
  maskLength?: number
  /** Drawn for each hidden character. @default '•' */
  maskChar?: string
  /**
   * Splits the whole text, readable parts included, into groups of this
   * many characters, counted from the start. `0` turns grouping off.
   * @default 4 for `card`, otherwise 0
   */
  groupSize?: number
  /** Placed between groups. @default ' ' */
  groupSeparator?: string
}

/** One stretch of the displayed text: readable, or drawn as mask. */
export interface MaskRun {
  text: string
  masked: boolean
}

/**
 * Lays out `start`, the mask and `end` as readable and masked runs, with
 * group separators placed in them.
 */
export function maskRuns({
  start = '',
  end = '',
  variant = 'code',
  maskLength = variant === 'card' ? 12 : 8,
  maskChar = '•',
  groupSize = variant === 'card' ? 4 : 0,
  groupSeparator = ' ',
}: MaskOptions = {}): Array<MaskRun> {
  const cells = [
    ...Array.from(start, (char) => ({ char, masked: false })),
    ...Array.from({ length: Math.max(0, Math.floor(maskLength)) }, () => ({
      char: maskChar,
      masked: true,
    })),
    ...Array.from(end, (char) => ({ char, masked: false })),
  ]

  const runs: Array<MaskRun> = []
  cells.forEach((cell, index) => {
    const last = runs.at(-1)
    // A separator joins the run before it, so a card’s masked groups and
    // the separators between them read as one hidden stretch.
    if (last && groupSize > 0 && index % groupSize === 0) {
      last.text += groupSeparator
    }
    if (last && last.masked === cell.masked) last.text += cell.char
    else runs.push({ text: cell.char, masked: cell.masked })
  })
  return runs
}

/** The masked value as plain text, e.g. for a toast or a title. */
export function maskValue(options?: MaskOptions): string {
  return maskRuns(options)
    .map((run) => run.text)
    .join('')
}

/* -------------------------------------------------------------------------- */
/* MaskedValue                                                                */
/* -------------------------------------------------------------------------- */

export interface MaskedValueProps
  extends Omit<PartProps<'span'>, 'className' | 'style' | 'children'>,
    MaskOptions {
  /**
   * Read by screen readers in place of the mask characters, which they
   * would otherwise read one by one. @default 'hidden'
   */
  maskLabel?: string
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

/**
 * A secret drawn with most of it hidden, from the parts the client is
 * allowed to have: `<MaskedValue start="sk_live_" end="d8af" />`. Text
 * only; put a `CopyButton` or other controls beside it.
 */
export function MaskedValue({
  start,
  end,
  variant = 'code',
  maskLength,
  maskChar,
  groupSize,
  groupSeparator,
  maskLabel = 'hidden',
  render,
  sx,
  ...props
}: MaskedValueProps) {
  const runs = maskRuns({
    start,
    end,
    variant,
    maskLength,
    maskChar,
    groupSize,
    groupSeparator,
  })

  return renderElement(
    'span',
    {
      'data-variant': variant,
      ...props,
      children: runs.map((run, index) =>
        run.masked ? (
          <React.Fragment key={index}>
            <span
              aria-hidden
              {...stylex.props(styles.mask, variant === 'card' && styles.maskCard)}
            >
              {run.text}
            </span>
            {/* Spaces around the label keep it from running into the
                readable characters when read aloud. */}
            <span {...stylex.props(styles.srOnly)}> {maskLabel} </span>
          </React.Fragment>
        ) : (
          <React.Fragment key={index}>{run.text}</React.Fragment>
        ),
      ),
      ...stylex.props(
        styles.root,
        variant === 'card' ? styles.card : styles.code,
        sx,
      ),
    },
    render,
  )
}

const styles = stylex.create({
  root: {
    // Separators and readable parts may hold spaces; keep them, and keep the
    // value on one line.
    whiteSpace: 'pre',
    fontSize: fontSizes.small,
    // Takes the weight and color around it, so a card number in a medium
    // title stays medium.
    fontWeight: 'inherit',
    color: 'inherit',
  },
  // Keys and tokens are code: monospace keeps the mask and the readable
  // characters on one grid.
  code: {
    fontFamily: fonts.monospace,
  },
  // Billing screens write card numbers in the text face; tabular figures
  // keep the digit groups even.
  card: {
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontVariantNumeric: 'tabular-nums',
  },
  // Dimmed, so the readable characters carry the eye. Tertiary rather than
  // quaternary: a bullet is a small glyph and fades out at the lighter tone.
  mask: {
    color: colors.textTertiary,
    userSelect: 'none',
  },
  // Geist sets bullets tight; open them up so a group reads as four marks.
  // The last mark's spacing would widen the gap after the mask, so a
  // matching negative margin takes it back.
  maskCard: {
    letterSpacing: '0.12em',
    marginInlineEnd: '-0.12em',
  },
  srOnly: {
    position: 'fixed',
    width: borders.hairline,
    height: borders.hairline,
    overflow: 'hidden',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
  },
})
