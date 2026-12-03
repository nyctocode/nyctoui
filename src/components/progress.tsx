import type * as React from 'react'
import {
  Progress as UiProgress,
  ProgressIndicator as UiProgressIndicator,
  ProgressLabel as UiProgressLabel,
  ProgressTrack as UiProgressTrack,
  ProgressValue as UiProgressValue,
} from '@ui-sdk/react/progress'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'

import {
  colors,
  fontSizes,
  fontWeights,
  fonts,
  lineHeights,
  media,
  motion,
  radii,
  sizes,
} from '../styles/tokens.stylex'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

/**
 * Groups the parts of a progress bar: how far a task has got toward done.
 * Pass `value={null}` while the amount is unknown. For a quantity that is not
 * heading anywhere, such as storage used, use Meter.
 */
export function Progress({ sx, ...props }: WithSx<React.ComponentProps<typeof UiProgress>>) {
  return <UiProgress {...props} {...stylex.props(styles.root, sx)} />
}

/** Visible label, at the start of the first row. */
export function ProgressLabel({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiProgressLabel>>) {
  return <UiProgressLabel {...props} {...stylex.props(styles.label, sx)} />
}

/**
 * The value as text, at the end of the first row. A percentage by default,
 * or written with the root's `format`; pass a function as `children` to lay
 * it out yourself. Empty while indeterminate.
 */
export function ProgressValue({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiProgressValue>>) {
  return <UiProgressValue {...props} {...stylex.props(styles.value, sx)} />
}

/**
 * The track and the indicator that fills it, spanning the full width. While
 * indeterminate, a short bar sweeps across it instead.
 */
export function ProgressTrack({
  sx,
  children,
  ...props
}: WithSx<Omit<React.ComponentProps<typeof UiProgressTrack>, 'children'>> & {
  children?: React.ReactNode
}) {
  return (
    <UiProgressTrack {...props} {...stylex.props(styles.track, sx)}>
      <UiProgressIndicator {...stylex.props(styles.indicator)} />
      {children}
    </UiProgressTrack>
  )
}

// From fully off the left edge to fully off the right: the bar is 40% of the
// track, so 250% of its own width carries it past the end.
const sweep = stylex.keyframes({
  from: { transform: 'translateX(-100%)' },
  to: { transform: 'translateX(250%)' },
})

// With reduced motion the bar fills the track and breathes instead of moving.
const pulse = stylex.keyframes({
  '0%, 100%': { opacity: 1 },
  '50%': { opacity: 0.4 },
})

const indeterminate = '[data-indeterminate]'

const styles = stylex.create({
  // Label and value share the first row; the track spans it, as in Slider.
  root: {
    display: 'grid',
    gridTemplateColumns: '1fr auto',
    alignItems: 'baseline',
    columnGap: sizes._6,
    rowGap: sizes._4,
    minWidth: 0,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
  },
  label: {
    gridColumn: 1,
    minWidth: 0,
    fontSize: fontSizes.small,
    fontWeight: fontWeights.medium,
    lineHeight: lineHeights.snug,
    color: colors.textPrimary,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  value: {
    gridColumn: 2,
    justifySelf: 'end',
    fontSize: fontSizes.small,
    fontWeight: fontWeights.normal,
    fontVariantNumeric: 'tabular-nums',
    lineHeight: lineHeights.snug,
    color: colors.textTertiary,
    whiteSpace: 'nowrap',
  },
  // Same 4px track and tint as Slider, so the two read as one family.
  track: {
    gridColumn: '1 / -1',
    position: 'relative',
    overflow: 'hidden',
    height: sizes._2,
    borderRadius: radii.full,
    backgroundColor: colors.bgTintActive,
  },
  // Width eases between updates, so a value that arrives in steps (upload
  // chunks, media time updates) still reads as one movement.
  indicator: {
    height: { default: null, [indeterminate]: '100%' },
    width: {
      default: null,
      [indeterminate]: { default: '40%', [media.reducedMotion]: '100%' },
    },
    borderRadius: radii.full,
    backgroundColor: colors.accent,
    transitionProperty: 'width',
    transitionDuration: { default: motion.regular, [media.reducedMotion]: '0s' },
    transitionTimingFunction: motion.easeOutQuad,
    animationName: {
      default: 'none',
      [indeterminate]: { default: sweep, [media.reducedMotion]: pulse },
    },
    animationDuration: motion.progressSweep,
    animationTimingFunction: motion.easeInOutCubic,
    animationIterationCount: 'infinite',
  },
})
