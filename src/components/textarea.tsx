import type * as React from 'react'
import { Textarea as BaseTextarea } from '@ui-sdk/react/textarea'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'

import {
  borders,
  colors,
  controls,
  fontSizes,
  fontWeights,
  fonts,
  lineHeights,
  media,
  motion,
  radii,
  sizes,
} from '../styles/tokens.stylex'

export type TextareaSize = 'sm' | 'md' | 'lg'

export interface TextareaProps
  extends Omit<
    React.ComponentProps<typeof BaseTextarea>,
    'className' | 'style' | 'autoResize'
  > {
  /** Text size and padding; matches `Input` sizes. @default 'md' */
  size?: TextareaSize
  /**
   * Grows and shrinks with its content instead of scrolling, starting at
   * `rows`.
   * @default false
   */
  autoResize?: boolean
  /** With `autoResize`, the height at which it stops growing and scrolls. */
  maxRows?: number
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

/**
 * Multi-line text input. Looks like `Input` and works the same way inside a
 * `Field`: the label, description, validity and `CharacterCounter` all find it.
 */
export function Textarea({
  size = 'md',
  autoResize = false,
  maxRows,
  rows = 3,
  sx,
  ...props
}: TextareaProps) {
  return (
    <BaseTextarea
      rows={rows}
      autoResize={autoResize}
      {...props}
      {...stylex.props(
        styles.base,
        sizeStyles[size],
        textSizes[size],
        autoResize ? styles.autoResize : styles.fixed,
        autoResize &&
          maxRows !== undefined &&
          styles.maxRows(maxRows, PADDING_BLOCK[size]),
        sx,
      )}
    />
  )
}

const styles = stylex.create({
  // The same box as Input: a hairline on a transparent fill, and a 1px line
  // just inside the edge on focus.
  base: {
    display: 'block',
    width: '100%',
    minWidth: 0,
    margin: 0,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontWeight: fontWeights.normal,
    color: colors.textPrimary,
    backgroundColor: 'transparent',
    borderWidth: borders.hairline,
    borderStyle: 'solid',
    borderRadius: radii._4,
    borderColor: {
      default: colors.borderControl,
      ':hover': { default: null, [media.hover]: colors.borderControlHover },
      '[data-invalid]': colors.red,
      '[aria-invalid="true"]': colors.red,
    },
    outlineWidth: borders.hairline,
    outlineOffset: `calc(${borders.hairline} * -1)`,
    outlineStyle: { default: 'none', ':focus': 'solid' },
    outlineColor: {
      default: colors.accent,
      '[data-invalid]': colors.red,
      '[aria-invalid="true"]': colors.red,
    },
    opacity: { default: 1, ':disabled': 0.5 },
    cursor: { default: 'text', ':disabled': 'not-allowed' },
    transitionProperty: 'border-color',
    transitionDuration: motion.control,
    transitionTimingFunction: motion.easeOutQuad,
    '::placeholder': {
      color: colors.textQuaternary,
      opacity: 1,
    },
  },
  fixed: {
    resize: { default: 'vertical', ':disabled': 'none' },
  },
  autoResize: {
    resize: 'none',
  },
  // `lh` is one line of this element's own text, so the limit follows the size.
  maxRows: (rows: number, paddingBlock: string) => ({
    maxHeight: `calc(${rows}lh + ${paddingBlock} * 2 + ${borders.hairline} * 2)`,
  }),
})

// One line plus block padding fills the control height (24 / 32 / 40px), so a
// single-row textarea lines up with an Input of the same size.
// Block padding that puts one line at a control's height: half of what the
// line height and two hairlines leave of it.
const PADDING_BLOCK = {
  sm: `calc((${controls.heightSm} - ${sizes._8}) / 2 - ${borders.hairline})`,
  md: `calc((${controls.heightMd} - ${sizes._10}) / 2 - ${borders.hairline})`,
  lg: `calc((${controls.heightLg} - ${sizes._12}) / 2 - ${borders.hairline})`,
} as const

const sizeStyles = stylex.create({
  sm: {
    paddingBlock: PADDING_BLOCK.sm,
    paddingInline: sizes._4,
    borderRadius: radii._3,
  },
  md: {
    paddingBlock: PADDING_BLOCK.md,
    paddingInline: sizes._6,
  },
  lg: {
    paddingBlock: PADDING_BLOCK.lg,
    paddingInline: sizes._7,
  },
})

// Line heights are whole pixels so the rows add up to the control heights.
// Touch devices get 16px text so iOS does not zoom the page on focus, and a
// relative line height to suit it; heights need not line up there.
const textSizes = stylex.create({
  sm: {
    fontSize: { default: fontSizes.mini, [media.coarse]: '16px' },
    lineHeight: { default: sizes._8, [media.coarse]: lineHeights.snug },
  },
  md: {
    fontSize: { default: fontSizes.small, [media.coarse]: '16px' },
    lineHeight: { default: sizes._10, [media.coarse]: lineHeights.snug },
  },
  lg: {
    fontSize: { default: fontSizes.regular, [media.coarse]: '16px' },
    lineHeight: { default: sizes._12, [media.coarse]: lineHeights.snug },
  },
})
