import { renderElement, type PartProps } from '@ui-sdk/react/primitive'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'

import { colors, controls, media, motion, radii, sizes } from '../styles/tokens.stylex'

export type SkeletonShape = 'block' | 'text' | 'pill' | 'circle'

export interface SkeletonProps extends Omit<PartProps<'div'>, 'className' | 'style'> {
  /**
   * `block` is a card or media area with 8px corners; `text` is one line of
   * 14px text; `pill` matches a button; `circle` an avatar or icon.
   * @default 'block'
   */
  shape?: SkeletonShape
  /** StyleX styles merged after the built-in ones. Set the size here. */
  sx?: StyleXStyles
}

/**
 * A placeholder in the shape of content that is still loading, so the page
 * keeps its layout when the content arrives. Hidden from assistive
 * technology: mark the region that is loading with `aria-busy` instead.
 * Size it with `sx`; `text` fills the line and `circle` and `pill` take a
 * control's height until told otherwise.
 */
export function Skeleton({ shape = 'block', render, sx, ...props }: SkeletonProps) {
  return renderElement(
    'div',
    {
      'aria-hidden': true,
      'data-shape': shape,
      ...props,
      ...stylex.props(styles.base, shapes[shape], sx),
    },
    render,
  )
}

// Opacity only, so the loop stays on the compositor however many skeletons
// a page shows.
const pulse = stylex.keyframes({
  '0%, 100%': { opacity: 1 },
  '50%': { opacity: 0.5 },
})

const styles = stylex.create({
  base: {
    display: 'block',
    flexShrink: 0,
    minWidth: 0,
    backgroundColor: colors.bgTint,
    animationName: { default: pulse, [media.reducedMotion]: 'none' },
    animationDuration: motion.skeletonPulse,
    animationTimingFunction: motion.easeInOutCubic,
    animationIterationCount: 'infinite',
    userSelect: 'none',
    pointerEvents: 'none',
  },
})

const shapes = stylex.create({
  block: {
    width: '100%',
    height: sizes._40,
    borderRadius: radii._4,
  },
  // The 14px glyph box of control text; stack lines with a gap to match its
  // line height.
  text: {
    width: '100%',
    height: sizes._7,
    borderRadius: radii._2,
  },
  pill: {
    width: sizes._40,
    height: controls.heightMd,
    borderRadius: radii.full,
  },
  circle: {
    width: controls.heightMd,
    height: controls.heightMd,
    borderRadius: radii.full,
  },
})
