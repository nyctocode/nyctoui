import type * as React from 'react'
import { renderElement, type PartProps } from '@ui-sdk/react/primitive'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'

import {
  borders,
  controls,
  fontSizes,
  fontWeights,
  fonts,
  lineHeights,
  radii,
  sizes,
} from '../styles/tokens.stylex'
import { ink, line, tint, type Tone } from './tone'

export type CalloutTone = Tone
export type CalloutVariant = 'soft' | 'outline'

export interface CalloutProps extends Omit<PartProps<'div'>, 'className' | 'style'> {
  /** Color, as on `Badge`. Use a status hue only when the callout warns or confirms. @default 'neutral' */
  tone?: CalloutTone
  /** `soft` fills with a tint of the tone; `outline` draws a hairline around it. @default 'soft' */
  variant?: CalloutVariant
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

/**
 * A boxed aside inside the content: a tip, a note, a warning, set apart from
 * the text around it. A `<div>` with `role="note"`; pass `render` for another
 * element. Put an optional `CalloutIcon`, an optional `CalloutTitle` and a
 * `CalloutDescription` inside, in that order.
 */
export function Callout({
  tone = 'neutral',
  variant = 'soft',
  render,
  sx,
  ...props
}: CalloutProps) {
  return renderElement(
    'div',
    {
      role: 'note',
      'data-tone': tone,
      ...props,
      ...stylex.props(
        styles.root,
        ink[tone],
        variant === 'soft' ? tint[tone] : [styles.outline, line[tone]],
        sx,
      ),
    },
    render,
  )
}

export interface CalloutIconProps
  extends Omit<React.ComponentProps<'span'>, 'className' | 'style'> {
  sx?: StyleXStyles
}

/**
 * A slot for a 16px Tabler icon in its own column, level with the first
 * line of text and in the callout’s color. Decorative.
 */
export function CalloutIcon({ sx, ...props }: CalloutIconProps) {
  return (
    <span
      aria-hidden
      data-callout-icon=""
      {...props}
      {...stylex.props(styles.icon, sx)}
    />
  )
}

export interface CalloutTitleProps
  extends Omit<React.ComponentProps<'div'>, 'className' | 'style'> {
  sx?: StyleXStyles
}

/**
 * A short label in medium weight. A `<div>`, not a heading, so callouts stay
 * out of the page’s outline.
 */
export function CalloutTitle({ sx, ...props }: CalloutTitleProps) {
  return <div {...props} {...stylex.props(styles.text, styles.title, sx)} />
}

export interface CalloutDescriptionProps
  extends Omit<React.ComponentProps<'div'>, 'className' | 'style'> {
  sx?: StyleXStyles
}

/** The body. A `<div>`, so it can hold paragraphs, lists, links and code. */
export function CalloutDescription({ sx, ...props }: CalloutDescriptionProps) {
  return <div {...props} {...stylex.props(styles.text, sx)} />
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

const styles = stylex.create({
  // Two columns once there is an icon: the icon, then everything else. Title
  // and description pin themselves to the last column, so they stack beside
  // the icon whether or not it is there.
  root: {
    display: 'grid',
    gridTemplateColumns: {
      default: 'minmax(0, 1fr)',
      ':has(> [data-callout-icon])': `${controls.iconSize} minmax(0, 1fr)`,
    },
    columnGap: sizes._5,
    rowGap: sizes._1,
    boxSizing: 'border-box',
    paddingBlock: sizes._6,
    paddingInline: sizes._7,
    borderWidth: borders.hairline,
    borderStyle: 'solid',
    borderColor: 'transparent',
    borderRadius: radii._5,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontSize: fontSizes.small,
    fontWeight: fontWeights.normal,
    lineHeight: lineHeights.normal,
    textAlign: 'start',
  },
  outline: {
    backgroundColor: 'transparent',
  },
  // As tall as one line of text, so the icon centers on the first line.
  icon: {
    gridColumn: '1',
    gridRow: '1',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: controls.iconSize,
    height: `calc(${fontSizes.small} * ${lineHeights.normal})`,
  },
  text: {
    gridColumn: '-2 / -1',
    minWidth: 0,
    overflowWrap: 'break-word',
  },
  title: {
    fontWeight: fontWeights.medium,
  },
})
