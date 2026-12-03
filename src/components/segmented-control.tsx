import * as React from 'react'
import {
  SegmentedControl as UiSegmentedControl,
  SegmentedControlIndicator as UiSegmentedControlIndicator,
  SegmentedControlItem as UiSegmentedControlItem,
} from '@ui-sdk/react/segmented-control'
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

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

export type SegmentedControlSize = 'sm' | 'md' | 'lg'

const SizeContext = React.createContext<SegmentedControlSize>('md')

export interface SegmentedControlProps
  extends WithSx<
    Omit<React.ComponentProps<typeof UiSegmentedControl>, 'children'>
  > {
  children?: React.ReactNode
  /** Control height; matches `Button` and `Input` sizes. @default 'md' */
  size?: SegmentedControlSize
}

/**
 * Picks one of a few options from a row of segments, with a raised panel that
 * slides to the choice. Works as a radio group: one tab stop, arrow keys move
 * the choice. Name it with `aria-label`, a `Label` or a `Field`.
 */
export function SegmentedControl({
  size = 'md',
  sx,
  children,
  ...props
}: SegmentedControlProps) {
  return (
    <SizeContext value={size}>
      <UiSegmentedControl {...props} {...stylex.props(styles.root, roots[size], sx)}>
        <UiSegmentedControlIndicator
          {...stylex.props(styles.indicator, indicators[size])}
        />
        {children}
      </UiSegmentedControl>
    </SizeContext>
  )
}

export interface SegmentedControlItemProps
  extends WithSx<
    Omit<React.ComponentProps<typeof UiSegmentedControlItem>, 'children'>
  > {
  children?: React.ReactNode
  /** Square the segment for a single icon. Pass an `aria-label`. */
  iconOnly?: boolean
}

/** One option. Its `value` becomes the control’s value when chosen. */
export function SegmentedControlItem({
  iconOnly = false,
  sx,
  ...props
}: SegmentedControlItemProps) {
  const size = React.use(SizeContext)
  return (
    <UiSegmentedControlItem
      {...props}
      {...stylex.props(
        styles.item,
        items[size],
        iconOnly && iconOnlyItems[size],
        sx,
      )}
    />
  )
}

const INSET = sizes._1
const vertical = '[data-orientation="vertical"]'

const styles = stylex.create({
  // A tinted track, the same fill as secondary buttons and select triggers.
  root: {
    position: 'relative',
    isolation: 'isolate',
    // Equal segments as grid tracks rather than `flex: 1 1 0`: a flex row is
    // as wide as its labels added up, then split evenly, which squeezes the
    // longest label. A 1fr track is as wide as the widest segment, so every
    // label fits and the segments still match.
    display: 'inline-grid',
    gridAutoFlow: { default: 'column', [vertical]: 'row' },
    gridAutoColumns: { default: '1fr', [vertical]: 'auto' },
    alignItems: 'stretch',
    flexShrink: 0,
    padding: INSET,
    backgroundColor: colors.bgTint,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    opacity: { default: 1, '[data-disabled]': 0.5 },
  },
  // The panel behind the checked segment: a flat surface edged with the
  // popup hairline, no drop, so it sits on the track like the rest of the
  // library's flat controls rather than floating above it.
  indicator: {
    position: 'absolute',
    zIndex: -1,
    top: 'var(--segmented-control-indicator-top)',
    left: 'var(--segmented-control-indicator-left)',
    width: 'var(--segmented-control-indicator-width)',
    height: 'var(--segmented-control-indicator-height)',
    boxSizing: 'border-box',
    borderWidth: borders.hairline,
    borderStyle: 'solid',
    borderColor: colors.borderPopover,
    backgroundColor: colors.bgSegment,
    transitionProperty: 'top, left, width, height',
    transitionDuration: {
      default: motion.regular,
      '[data-activation-direction="none"]': '0s',
      [media.reducedMotion]: '0s',
    },
    transitionTimingFunction: motion.easeOutQuart,
  },
  item: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 0,
    margin: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
    fontFamily: 'inherit',
    fontFeatureSettings: 'inherit',
    fontWeight: fontWeights.medium,
    lineHeight: lineHeights.none,
    whiteSpace: 'nowrap',
    color: {
      default: colors.textTertiary,
      ':hover': { default: null, [media.hover]: colors.textSecondary },
      '[data-checked]': colors.textPrimary,
    },
    userSelect: 'none',
    cursor: 'default',
    WebkitTapHighlightColor: 'transparent',
    outlineStyle: { default: 'none', ':focus-visible': 'solid' },
    outlineWidth: borders.ring,
    outlineColor: colors.focusRing,
    outlineOffset: 0,
    opacity: {
      default: 1,
      // A disabled control dims as a whole; one disabled segment dims alone.
      '[data-disabled]:not([data-disabled] > *)': 0.5,
    },
    pointerEvents: { default: 'auto', '[data-disabled]': 'none' },
    transitionProperty: 'color',
    transitionDuration: motion.control,
    transitionTimingFunction: motion.easeOutQuad,
  },
})

// Track radius less the inset keeps the panel's corners concentric.
const roots = stylex.create({
  sm: { borderRadius: radii._3 },
  md: { borderRadius: radii._4 },
  lg: { borderRadius: radii._5 },
})

const indicators = stylex.create({
  sm: { borderRadius: radii._2 },
  md: { borderRadius: radii._3 },
  lg: { borderRadius: radii._4 },
})

const items = stylex.create({
  sm: {
    height: `calc(${controls.heightSm} - ${INSET} * 2)`,
    paddingInline: sizes._4,
    gap: sizes._2,
    borderRadius: radii._2,
    fontSize: fontSizes.mini,
  },
  md: {
    height: `calc(${controls.heightMd} - ${INSET} * 2)`,
    paddingInline: sizes._6,
    gap: sizes._3,
    borderRadius: radii._3,
    fontSize: fontSizes.small,
  },
  lg: {
    height: `calc(${controls.heightLg} - ${INSET} * 2)`,
    paddingInline: sizes._8,
    gap: sizes._4,
    borderRadius: radii._4,
    fontSize: fontSizes.regular,
  },
})

const iconOnlyItems = stylex.create({
  sm: { width: `calc(${controls.heightSm} - ${INSET} * 2)`, paddingInline: 0 },
  md: { width: `calc(${controls.heightMd} - ${INSET} * 2)`, paddingInline: 0 },
  lg: { width: `calc(${controls.heightLg} - ${INSET} * 2)`, paddingInline: 0 },
})
