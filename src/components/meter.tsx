import * as React from 'react'
import {
  Meter as UiMeter,
  MeterIndicator as UiMeterIndicator,
  MeterLabel as UiMeterLabel,
  MeterTrack as UiMeterTrack,
  MeterValue as UiMeterValue,
} from '@ui-sdk/react/meter'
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

export type MeterTone = 'neutral' | 'warning' | 'danger'

// The tone lives on the root but colors the indicator, two elements down.
// StyleX cannot style descendants, so the root hands it over in context.
const MeterToneContext = React.createContext<MeterTone>('neutral')

export interface MeterProps extends WithSx<React.ComponentProps<typeof UiMeter>> {
  /**
   * Indicator color. Status only: `warning` and `danger` for a quota close
   * to or over its limit. @default 'neutral'
   */
  tone?: MeterTone
}

/**
 * Groups the parts of a meter: a quantity within a known range, such as
 * storage used or a quota. For a task that moves toward done, use Progress.
 */
export function Meter({ tone = 'neutral', sx, ...props }: MeterProps) {
  return (
    <MeterToneContext value={tone}>
      <UiMeter {...props} {...stylex.props(styles.root, sx)} />
    </MeterToneContext>
  )
}

/** Visible label, at the start of the first row. */
export function MeterLabel({ sx, ...props }: WithSx<React.ComponentProps<typeof UiMeterLabel>>) {
  return <UiMeterLabel {...props} {...stylex.props(styles.label, sx)} />
}

/**
 * The value as text, at the end of the first row. A percentage by default,
 * or written with the root's `format`; pass a function as `children` to lay
 * it out yourself.
 */
export function MeterValue({ sx, ...props }: WithSx<React.ComponentProps<typeof UiMeterValue>>) {
  return <UiMeterValue {...props} {...stylex.props(styles.value, sx)} />
}

/** The track and the indicator that fills it, spanning the full width. */
export function MeterTrack({
  sx,
  children,
  ...props
}: WithSx<Omit<React.ComponentProps<typeof UiMeterTrack>, 'children'>> & {
  children?: React.ReactNode
}) {
  const tone = React.use(MeterToneContext)
  return (
    <UiMeterTrack {...props} {...stylex.props(styles.track, sx)}>
      <UiMeterIndicator {...stylex.props(styles.indicator, tones[tone])} />
      {children}
    </UiMeterTrack>
  )
}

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
  // Width eases when the value changes, so an update reads as a movement
  // rather than a jump.
  indicator: {
    borderRadius: radii.full,
    transitionProperty: 'width',
    transitionDuration: {
      default: motion.regular,
      [media.reducedMotion]: '0s',
    },
    transitionTimingFunction: motion.easeOutQuad,
  },
})

const tones = stylex.create({
  neutral: { backgroundColor: colors.accent },
  warning: { backgroundColor: colors.orange },
  danger: { backgroundColor: colors.red },
})
