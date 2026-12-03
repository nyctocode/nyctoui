import * as React from 'react'
import { Field as UiField, FieldLabel as UiFieldLabel } from '@ui-sdk/react/field'
import {
  Slider as UiSlider,
  SliderControl as UiSliderControl,
  SliderIndicator as UiSliderIndicator,
  SliderThumb as UiSliderThumb,
  SliderTrack as UiSliderTrack,
  SliderValue as UiSliderValue,
} from '@ui-sdk/react/slider'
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
  motion,
  radii,
  shadows,
  sizes,
} from '../styles/tokens.stylex'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

interface SliderContextValue {
  values: ReadonlyArray<number>
  min: number
  max: number
  vertical: boolean
}

// Marks and the histogram tint themselves by the current value, which the
// root reads from the slider's state and hands down.
const SliderContext = React.createContext<SliderContextValue | null>(null)

function useSlider(part: string) {
  const context = React.use(SliderContext)
  if (!context) throw new Error(`${part} must be placed inside a Slider`)
  return context
}

function percent(value: number, min: number, max: number) {
  return ((value - min) / (max - min)) * 100
}

/** The span the indicator covers: min to value, or first to last thumb. */
function selectedRange({ values, min }: SliderContextValue): [number, number] {
  if (values.length === 1) return [min, values[0]]
  return [values[0], values[values.length - 1]]
}

export type SliderProps = WithSx<
  Omit<React.ComponentProps<typeof UiSlider>, 'render' | 'children'>
> & { children?: React.ReactNode }

/**
 * Groups the parts of a slider. Pass a number for one thumb, or an array
 * with one value per thumb for a range.
 */
export function Slider({
  sx,
  min = 0,
  max = 100,
  orientation = 'horizontal',
  disabled,
  children,
  ...props
}: SliderProps) {
  const vertical = orientation === 'vertical'
  return (
    // The field lets `SliderLabel` name the thumb, or the group of a range.
    <UiField
      disabled={disabled}
      data-orientation={orientation}
      {...stylex.props(styles.root, sx)}
    >
      <UiSlider
        min={min}
        max={max}
        orientation={orientation}
        disabled={disabled}
        {...props}
        {...stylex.props(styles.slider)}
      >
        {(state) => (
          <SliderContext
            value={{
              values: Array.isArray(state.value) ? state.value : [state.value],
              min,
              max,
              vertical,
            }}
          >
            {children}
          </SliderContext>
        )}
      </UiSlider>
    </UiField>
  )
}

/** Visible label, associated with the thumbs. */
export function SliderLabel({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiFieldLabel>>) {
  return <UiFieldLabel {...props} {...stylex.props(styles.label, sx)} />
}

/**
 * The current value as text, at the end of the label row. Formats with the
 * root's `format`; pass a function as `children` to lay it out yourself.
 */
export function SliderValue({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiSliderValue>>) {
  return <UiSliderValue {...props} {...stylex.props(styles.value, sx)} />
}

/**
 * The pressable area with the track and its indicator. Place a
 * `SliderThumb` per value inside it, and any `SliderMark`s.
 */
export function SliderControl({
  sx,
  children,
  ...props
}: WithSx<Omit<React.ComponentProps<typeof UiSliderControl>, 'children'>> & {
  children?: React.ReactNode
}) {
  return (
    <UiSliderControl {...props} {...stylex.props(styles.control, sx)}>
      <UiSliderTrack {...stylex.props(styles.track)}>
        <UiSliderIndicator {...stylex.props(styles.indicator)} />
        {children}
      </UiSliderTrack>
    </UiSliderControl>
  )
}

/**
 * The draggable knob. In a range, give each thumb its `index` and an
 * `aria-label` such as "Minimum price".
 */
export function SliderThumb({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiSliderThumb>>) {
  return <UiSliderThumb {...props} {...stylex.props(styles.thumb, sx)} />
}

export interface SliderMarkProps
  extends Omit<React.ComponentProps<'span'>, 'className' | 'style'> {
  /** Where the mark sits, in the slider's units. */
  value: number
  /** Optional label drawn beside the track. */
  children?: React.ReactNode
  sx?: StyleXStyles
}

/** A dot on the track at `value`, with an optional label under it. */
export function SliderMark({ value, children, sx, ...props }: SliderMarkProps) {
  const context = useSlider('SliderMark')
  const [start, end] = selectedRange(context)
  const selected = value >= start && value <= end
  const position = percent(value, context.min, context.max)

  return (
    <span
      aria-hidden
      {...props}
      {...stylex.props(
        styles.mark,
        context.vertical
          ? markPosition.vertical(position)
          : markPosition.horizontal(position),
        selected && styles.markSelected,
        sx,
      )}
    >
      {children != null && (
        <span
          data-slider-mark-label=""
          {...stylex.props(
            styles.markLabel,
            context.vertical ? styles.markLabelVertical : styles.markLabelHorizontal,
          )}
        >
          {children}
        </span>
      )}
    </span>
  )
}

export interface SliderHistogramProps
  extends Omit<React.ComponentProps<'div'>, 'className' | 'style' | 'children'> {
  /**
   * How many items fall in each bucket, from `min` to `max` in equal steps.
   * Bars whose middle falls inside the selected range are drawn solid.
   */
  data: ReadonlyArray<number>
  sx?: StyleXStyles
}

/**
 * Bars showing how values spread across the range, drawn just above the
 * track, as on price filters. Horizontal sliders only.
 */
export function SliderHistogram({ data, sx, ...props }: SliderHistogramProps) {
  const context = useSlider('SliderHistogram')
  const [start, end] = selectedRange(context)
  const peak = Math.max(1, ...data)
  const bucket = (context.max - context.min) / data.length

  return (
    <div aria-hidden {...props} {...stylex.props(styles.histogram, sx)}>
      {data.map((count, index) => {
        const middle = context.min + bucket * (index + 0.5)
        const selected = middle >= start && middle <= end
        return (
          <span
            key={index}
            {...stylex.props(
              styles.bar,
              barHeight.of(count === 0 ? 0 : Math.max(4, (count / peak) * 100)),
              selected && styles.barSelected,
            )}
          />
        )
      })}
    </div>
  )
}

const vertical = '[data-orientation="vertical"]'

const styles = stylex.create({
  // Label and value share the first row; the control and histogram span it.
  root: {
    display: {
      default: 'grid',
      [vertical]: 'inline-grid',
    },
    // Vertical sliders stack the label under the control in one column.
    gridTemplateColumns: { default: '1fr auto', [vertical]: 'auto' },
    alignItems: 'baseline',
    justifyItems: { default: 'stretch', [vertical]: 'center' },
    columnGap: { default: sizes._6, [vertical]: 0 },
    rowGap: sizes._4,
    minWidth: 0,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    opacity: { default: 1, '[data-disabled]': 0.5 },
  },
  // The slider's own element steps aside so its parts sit in the field's grid.
  slider: {
    display: 'contents',
  },
  label: {
    gridColumn: 1,
    fontSize: fontSizes.small,
    fontWeight: fontWeights.medium,
    lineHeight: lineHeights.snug,
    color: colors.textPrimary,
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
  // The whole 24px row is pressable, matching the small control height, so
  // the thin track is easy to hit.
  control: {
    gridColumn: '1 / -1',
    alignSelf: 'center',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: { default: '100%', [vertical]: controls.heightSm },
    height: { default: controls.heightSm, [vertical]: sizes._80 },
    // Room for mark labels, which hang below the track.
    marginBlockEnd: {
      default: 0,
      ':has([data-slider-mark-label])': { default: sizes._9, [vertical]: 0 },
    },
    touchAction: 'none',
    userSelect: 'none',
    cursor: 'default',
  },
  track: {
    width: { default: '100%', [vertical]: sizes._2 },
    height: { default: sizes._2, [vertical]: '100%' },
    borderRadius: radii.full,
    backgroundColor: colors.bgTintActive,
  },
  indicator: {
    borderRadius: radii.full,
    backgroundColor: colors.accent,
  },
  thumb: {
    width: sizes._8,
    height: sizes._8,
    borderRadius: radii.full,
    backgroundColor: colors.bgKnob,
    boxShadow: shadows.knob,
    outlineWidth: borders.ring,
    outlineOffset: borders.ring,
    outlineColor: colors.focusRing,
    outlineStyle: { default: 'none', ':has(:focus-visible)': 'solid' },
    transitionProperty: 'outline-color',
    transitionDuration: motion.control,
    transitionTimingFunction: motion.easeOutQuad,
  },
  mark: {
    position: 'absolute',
    width: sizes._2,
    height: sizes._2,
    borderRadius: radii.full,
    backgroundColor: colors.textQuaternary,
    pointerEvents: 'none',
  },
  // A light dot on the dark indicator, so steps stay visible once passed.
  markSelected: {
    backgroundColor: colors.brandText,
  },
  markLabel: {
    position: 'absolute',
    fontSize: fontSizes.mini,
    lineHeight: lineHeights.none,
    fontVariantNumeric: 'tabular-nums',
    color: colors.textTertiary,
    whiteSpace: 'nowrap',
  },
  // 10px from the track's center clears the 16px thumb.
  markLabelHorizontal: {
    top: sizes._9,
    left: '50%',
    translate: '-50% 0',
  },
  markLabelVertical: {
    left: sizes._9,
    top: '50%',
    translate: '0 -50%',
  },
  histogram: {
    gridColumn: '1 / -1',
    display: 'flex',
    alignItems: 'flex-end',
    gap: sizes._1,
    height: sizes._24,
    // Sit the bars on the track: past the row gap and the control's padding
    // above the track (24px row, 4px track), leaving a 2px seam.
    marginBlockEnd: `calc(${sizes._8} * -1)`,
    pointerEvents: 'none',
  },
  bar: {
    flexGrow: 1,
    flexBasis: 0,
    minWidth: 0,
    borderStartStartRadius: radii._1,
    borderStartEndRadius: radii._1,
    backgroundColor: colors.bgTintActive,
  },
  barSelected: {
    backgroundColor: colors.textQuaternary,
  },
})

const markPosition = stylex.create({
  horizontal: (position: number) => ({
    insetInlineStart: `${position}%`,
    top: '50%',
    translate: '-50% -50%',
  }),
  vertical: (position: number) => ({
    bottom: `${position}%`,
    left: '50%',
    translate: '-50% 50%',
  }),
})

const barHeight = stylex.create({
  of: (height: number) => ({ height: `${height}%` }),
})
