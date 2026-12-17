import { renderElement, type PartProps } from '@ui-sdk/react/primitive'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import * as React from 'react'
import type { ComponentProps } from 'react'

import {
  borders,
  fontSizes,
  fontWeights,
  fonts,
  lineHeights,
  radii,
  sizes,
} from '../styles/tokens.stylex'
import { ink, line, tint, type Tone } from './tone'

export type BadgeTone = Tone
export type BadgeVariant = 'soft' | 'outline'

export interface BadgeProps extends Omit<PartProps<'span'>, 'className' | 'style'> {
  /** Color. Use a status hue only when the badge reports a status. @default 'neutral' */
  tone?: BadgeTone
  /** `soft` fills with a tint of the tone; `outline` draws a hairline. @default 'soft' */
  variant?: BadgeVariant
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

/**
 * A short, non-interactive label for a status, a count or a category. A
 * `<span>` by default; pass `render` for another element, such as a link.
 * Put a `BadgeDot` or a 12px icon before the text to mark a status.
 */
export function Badge({
  tone = 'neutral',
  variant = 'soft',
  render,
  sx,
  children,
  ...props
}: BadgeProps) {
  return renderElement(
    'span',
    {
      'data-tone': tone,
      ...props,
      children: wrapText(children),
      ...stylex.props(
        styles.base,
        ink[tone],
        variant === 'soft' ? tint[tone] : [styles.outline, line[tone]],
        sx,
      ),
    },
    render,
  )
}

/**
 * Puts each run of text in a span that ends in an ellipsis when the badge is
 * squeezed to its container; bare text in the flex badge would spill out of
 * it instead. Dots and icons stay as they are.
 */
function wrapText(children: BadgeProps['children']) {
  if (typeof children === 'function') return children
  const out: Array<React.ReactNode> = []
  let run: Array<string | number> = []
  const flush = () => {
    if (run.length === 0) return
    out.push(
      <span key={`text-${out.length}`} {...stylex.props(styles.text)}>
        {run.join('')}
      </span>,
    )
    run = []
  }
  // toArray keys the elements and drops null and booleans.
  for (const child of React.Children.toArray(children)) {
    if (typeof child === 'string' || typeof child === 'number') run.push(child)
    else {
      flush()
      out.push(child)
    }
  }
  flush()
  return out
}

export interface BadgeDotProps
  extends Omit<ComponentProps<'span'>, 'className' | 'style' | 'children'> {
  sx?: StyleXStyles
}

/** A 6px dot in the badge’s color, before the text. Decorative. */
export function BadgeDot({ sx, ...props }: BadgeDotProps) {
  return <span aria-hidden {...props} {...stylex.props(styles.dot, sx)} />
}

const styles = stylex.create({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    flexShrink: 0,
    gap: sizes._2,
    height: sizes._10,
    maxWidth: '100%',
    paddingInline: sizes._3,
    borderWidth: borders.hairline,
    borderStyle: 'solid',
    borderColor: 'transparent',
    borderRadius: radii._2,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontSize: fontSizes.mini,
    fontWeight: fontWeights.medium,
    fontVariantNumeric: 'tabular-nums',
    lineHeight: lineHeights.none,
    whiteSpace: 'nowrap',
    textDecoration: 'none',
    verticalAlign: 'middle',
    userSelect: 'none',
  },
  outline: {
    backgroundColor: 'transparent',
  },
  text: {
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  dot: {
    flexShrink: 0,
    width: sizes._3,
    height: sizes._3,
    borderRadius: radii.full,
    backgroundColor: 'currentColor',
  },
})
