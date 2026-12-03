import type * as React from 'react'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'

import {
  borders,
  colors,
  fontSizes,
  fontWeights,
  lineHeights,
  sizes,
} from '../styles/tokens.stylex'

export type BlockquoteVariant = 'rule' | 'pull'

export interface BlockquoteProps
  extends Omit<React.ComponentProps<'blockquote'>, 'className' | 'style'> {
  /**
   * `rule` sets a quote inside running text, against a hairline at its start
   * edge, at the size of the text around it. `pull` is a larger quote that
   * stands on its own, such as a testimonial. @default 'rule'
   */
  variant?: BlockquoteVariant
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

/**
 * Words quoted from someone else. A `<blockquote>`; pass the source’s URL as
 * `cite`. To name who said it, wrap it in a `BlockquoteFigure` with a
 * `BlockquoteCaption` after it, since the attribution belongs outside the
 * quote.
 */
export function Blockquote({ variant = 'rule', sx, ...props }: BlockquoteProps) {
  return (
    <blockquote
      {...props}
      {...stylex.props(styles.quote, variant === 'rule' ? styles.rule : styles.pull, sx)}
    />
  )
}

export interface BlockquoteFigureProps
  extends Omit<React.ComponentProps<'figure'>, 'className' | 'style'> {
  sx?: StyleXStyles
}

/** A `<figure>` that holds a `Blockquote` and its `BlockquoteCaption`. */
export function BlockquoteFigure({ sx, ...props }: BlockquoteFigureProps) {
  return <figure {...props} {...stylex.props(styles.figure, sx)} />
}

export interface BlockquoteCaptionProps
  extends Omit<React.ComponentProps<'figcaption'>, 'className' | 'style'> {
  sx?: StyleXStyles
}

/**
 * Who said it and where, as a `<figcaption>`. Put the title of a work in a
 * `<cite>`.
 */
export function BlockquoteCaption({ sx, ...props }: BlockquoteCaptionProps) {
  return <figcaption {...props} {...stylex.props(styles.caption, sx)} />
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

const styles = stylex.create({
  quote: {
    margin: 0,
    // Geist has no italic and a slanted fallback reads as a rendering
    // fault, so a quote is set upright, marked by its rule or its size.
    fontStyle: 'normal',
    overflowWrap: 'break-word',
  },
  // Inherits the surrounding size and line height, so it sits in a column
  // of text at any scale.
  rule: {
    paddingInlineStart: sizes._8,
    borderInlineStartWidth: borders.hairline,
    borderInlineStartStyle: 'solid',
    borderInlineStartColor: colors.borderControlHover,
    color: colors.textSecondary,
  },
  pull: {
    fontSize: fontSizes.title3,
    fontWeight: fontWeights.normal,
    lineHeight: lineHeights.snug,
    color: colors.textPrimary,
    textWrap: 'pretty',
  },
  figure: {
    display: 'flex',
    flexDirection: 'column',
    gap: sizes._4,
    margin: 0,
  },
  caption: {
    fontSize: fontSizes.small,
    lineHeight: lineHeights.snug,
    color: colors.textTertiary,
  },
})
