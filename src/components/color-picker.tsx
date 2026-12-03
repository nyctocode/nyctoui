import * as React from 'react'
import {
  ColorPicker as UiColorPicker,
  ColorPickerArea as UiColorPickerArea,
  ColorPickerAreaCanvas as UiColorPickerAreaCanvas,
  ColorPickerAreaThumb as UiColorPickerAreaThumb,
  ColorPickerChannelInput as UiColorPickerChannelInput,
  ColorPickerEyeDropper as UiColorPickerEyeDropper,
  ColorPickerInput as UiColorPickerInput,
  ColorPickerSlider as UiColorPickerSlider,
  ColorPickerSliderThumb as UiColorPickerSliderThumb,
  ColorPickerSwatch as UiColorPickerSwatch,
  ColorPickerSwatches as UiColorPickerSwatches,
  ColorPickerSwatchItem as UiColorPickerSwatchItem,
} from '@ui-sdk/react/color-picker'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import { IconColorPicker } from '@tabler/icons-react'

import {
  borders,
  colors,
  fontSizes,
  fontWeights,
  fonts,
  media,
  motion,
  radii,
  shadows,
  sizes,
} from '../styles/tokens.stylex'
import { Button } from './button'
import { InputAddon, InputGroup } from './input'
import type { InputSize } from './input'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

interface ColorPickerContextValue {
  value: string
  space: string
}

const ColorPickerContext = React.createContext<ColorPickerContextValue | null>(
  null,
)

function useColorPicker(part: string) {
  const context = React.use(ColorPickerContext)
  if (!context) throw new Error(`${part} must be placed inside a ColorPicker`)
  return context
}

/* -------------------------------------------------------------------------- */
/* Root                                                                       */
/* -------------------------------------------------------------------------- */

export type ColorPickerProps = WithSx<
  Omit<React.ComponentProps<typeof UiColorPicker>, 'children'>
> & { children?: React.ReactNode }

/**
 * Holds a color, as a CSS color string, and lays its parts out in a column.
 * Every part is optional: an area, sliders, a text input, presets. Name it
 * with `aria-label`, or put it in a `Field`. To open it from a button, put a
 * `Popover` inside it; the parts in the popup edit the same color.
 */
export function ColorPicker({ sx, children, ...props }: ColorPickerProps) {
  return (
    <UiColorPicker {...props} {...stylex.props(styles.root, sx)}>
      {(state) => (
        <ColorPickerContext value={{ value: state.value, space: state.space }}>
          {children}
        </ColorPickerContext>
      )}
    </UiColorPicker>
  )
}

/* -------------------------------------------------------------------------- */
/* Area                                                                       */
/* -------------------------------------------------------------------------- */

export type ColorPickerAreaProps = WithSx<
  Omit<React.ComponentProps<typeof UiColorPickerArea>, 'children'>
>

/**
 * Edits two channels at once, saturation across and brightness up by
 * default. Draws its own thumb, and paints itself pixel by pixel where no
 * gradient can, as for OKLCH or custom `x` and `y` channels.
 */
export function ColorPickerArea({ sx, x, y, ...props }: ColorPickerAreaProps) {
  const { space } = useColorPicker('ColorPickerArea')
  const painted = space === 'oklch' || x !== undefined || y !== undefined
  return (
    <UiColorPickerArea
      x={x}
      y={y}
      {...props}
      {...stylex.props(styles.area, sx)}
    >
      {painted && <UiColorPickerAreaCanvas {...stylex.props(styles.canvas)} />}
      <UiColorPickerAreaThumb {...stylex.props(styles.thumb, styles.areaThumb)} />
    </UiColorPickerArea>
  )
}

/* -------------------------------------------------------------------------- */
/* Slider                                                                     */
/* -------------------------------------------------------------------------- */

export type ColorPickerSliderProps = WithSx<
  Omit<React.ComponentProps<typeof UiColorPickerSlider>, 'children'>
>

/**
 * Edits one `channel`, such as `hue` or `alpha`, along a thin track drawn
 * with the channel's gradient. An alpha track shows a checkerboard through
 * the clear end.
 */
export function ColorPickerSlider({
  sx,
  orientation = 'horizontal',
  ...props
}: ColorPickerSliderProps) {
  const vertical = orientation === 'vertical'
  return (
    <UiColorPickerSlider
      orientation={orientation}
      {...props}
      {...stylex.props(
        styles.slider,
        vertical ? styles.sliderVertical : styles.sliderHorizontal,
        sx,
      )}
    >
      <UiColorPickerSliderThumb
        {...stylex.props(
          styles.thumb,
          vertical ? styles.sliderThumbVertical : styles.sliderThumbHorizontal,
        )}
      />
    </UiColorPickerSlider>
  )
}

/* -------------------------------------------------------------------------- */
/* Swatch and value                                                           */
/* -------------------------------------------------------------------------- */

export type ColorPickerSwatchProps = WithSx<
  React.ComponentProps<typeof UiColorPickerSwatch>
>

/**
 * A square of the current color, named for screen readers (“vivid blue”).
 * Use it in a trigger, or beside the text input.
 */
export function ColorPickerSwatch({ sx, ...props }: ColorPickerSwatchProps) {
  return (
    <UiColorPickerSwatch
      {...props}
      {...stylex.props(styles.swatch, styles.checker, sx)}
    />
  )
}

export interface ColorPickerValueProps
  extends Omit<React.ComponentProps<'span'>, 'className' | 'style' | 'children'> {
  /** Writes the value another way, e.g. `(value) => value.toUpperCase()`. */
  children?: (value: string) => React.ReactNode
  sx?: StyleXStyles
}

/** The current value as text, for a trigger. Digits are tabular. */
export function ColorPickerValue({
  children,
  sx,
  ...props
}: ColorPickerValueProps) {
  const { value } = useColorPicker('ColorPickerValue')
  return (
    <span {...props} {...stylex.props(styles.value, sx)}>
      {children ? children(value) : value}
    </span>
  )
}

/* -------------------------------------------------------------------------- */
/* Inputs                                                                     */
/* -------------------------------------------------------------------------- */

export interface ColorPickerInputProps
  extends WithSx<Omit<React.ComponentProps<typeof UiColorPickerInput>, 'size'>> {
  /** Control height; matches `Input`. @default 'md' */
  size?: InputSize
  /** Shows a small swatch of the color before the text. @default true */
  swatch?: boolean
}

/**
 * Reads any CSS color, such as `#0ea5e9` or `rebeccapurple`, on Enter or
 * when focus leaves. Text that is not a color goes back to the value. Drawn
 * as an `InputGroup`.
 */
export function ColorPickerInput({
  size = 'md',
  swatch = true,
  sx,
  ...props
}: ColorPickerInputProps) {
  return (
    <InputGroup size={size} sx={[styles.grow, sx]}>
      {swatch && (
        <InputAddon>
          <UiColorPickerSwatch
            aria-hidden
            {...stylex.props(styles.swatch, styles.checker, styles.swatchInline)}
          />
        </InputAddon>
      )}
      <UiColorPickerInput
        spellCheck={false}
        autoComplete="off"
        {...props}
        {...stylex.props(styles.bareInput, inputText[size])}
      />
    </InputGroup>
  )
}

export interface ColorPickerChannelInputProps
  extends WithSx<
    Omit<React.ComponentProps<typeof UiColorPickerChannelInput>, 'size'>
  > {
  /** Control height; matches `Input`. @default 'md' */
  size?: InputSize
  /** A unit after the number, such as `%` for alpha. */
  suffix?: React.ReactNode
}

/**
 * Edits one `channel` as a number, in the units people read it in: 0 to 255
 * for red, degrees for hue, percent for alpha. Sets it on Enter, on blur or
 * with the arrow keys.
 */
export function ColorPickerChannelInput({
  size = 'md',
  suffix,
  sx,
  ...props
}: ColorPickerChannelInputProps) {
  return (
    <InputGroup size={size} sx={[styles.channel, sx]}>
      <UiColorPickerChannelInput
        {...props}
        {...stylex.props(styles.bareInput, styles.channelInput, inputText[size])}
      />
      {suffix != null && <InputAddon>{suffix}</InputAddon>}
    </InputGroup>
  )
}

export interface ColorPickerEyeDropperProps
  extends WithSx<React.ComponentProps<typeof UiColorPickerEyeDropper>> {
  /** Matches the inputs beside it. @default 'md' */
  size?: InputSize
}

/**
 * Picks a color from anywhere on the screen. Hidden in browsers that cannot,
 * such as Safari and Firefox.
 */
export function ColorPickerEyeDropper({
  'aria-label': ariaLabel = 'Pick a color from the screen',
  size = 'md',
  children,
  sx,
  ...props
}: ColorPickerEyeDropperProps) {
  return (
    <UiColorPickerEyeDropper
      {...props}
      render={
        <Button
          iconOnly
          size={size}
          variant="ghost"
          aria-label={ariaLabel}
          // The conditional `display` widens its type; the style is valid.
          sx={[styles.eyeDropper as StyleXStyles, sx]}
        />
      }
    >
      {children ?? <IconColorPicker size={16} aria-hidden />}
    </UiColorPickerEyeDropper>
  )
}

/* -------------------------------------------------------------------------- */
/* Presets                                                                    */
/* -------------------------------------------------------------------------- */

export type ColorPickerSwatchesProps = WithSx<
  React.ComponentProps<typeof UiColorPickerSwatches>
>

/**
 * A wrapping row of preset colors. It is one tab stop; the arrow keys move
 * between presets. Name it with `aria-label`, such as “Presets”.
 */
export function ColorPickerSwatches({ sx, ...props }: ColorPickerSwatchesProps) {
  return (
    <UiColorPickerSwatches {...props} {...stylex.props(styles.swatches, sx)} />
  )
}

export type ColorPickerSwatchItemProps = WithSx<
  React.ComponentProps<typeof UiColorPickerSwatchItem>
>

/**
 * One preset, as any CSS color. It shows as selected while the value is its
 * color, however either is written.
 */
export function ColorPickerSwatchItem({
  sx,
  ...props
}: ColorPickerSwatchItemProps) {
  return (
    <UiColorPickerSwatchItem
      {...props}
      {...stylex.props(styles.swatch, styles.checker, styles.swatchItem, sx)}
    />
  )
}

/* -------------------------------------------------------------------------- */
/* Layout                                                                     */
/* -------------------------------------------------------------------------- */

export type ColorPickerRowProps = WithSx<React.ComponentProps<'div'>>

/** A row of inputs and buttons, such as hex, alpha and the eye dropper. */
export function ColorPickerRow({ sx, ...props }: ColorPickerRowProps) {
  return <div {...props} {...stylex.props(styles.row, sx)} />
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

// A light checkerboard under anything that can be see-through, so alpha
// reads as alpha. 4px squares, on an 8px tile.
const CHECKER = `repeating-conic-gradient(${colors.bgTintActive} 0 25%, transparent 0 50%)`

// The thumb's ring, white in both themes: it sits on the color, not the page.
const THUMB_RING = 'oklch(1 0 0)'

const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: sizes._6,
    minWidth: 0,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    opacity: { default: 1, '[data-disabled]': 0.5 },
  },
  area: {
    position: 'relative',
    alignSelf: 'stretch',
    height: sizes._80,
    borderRadius: radii._4,
    backgroundImage: 'var(--color-area-background)',
    // A hairline inside the edge, so white and black corners still show the
    // area's shape on a matching surface.
    boxShadow: `inset 0 0 0 ${borders.hairline} ${colors.borderTranslucentStrong}`,
    touchAction: 'none',
    userSelect: 'none',
    cursor: 'default',
  },
  canvas: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    borderRadius: 'inherit',
  },
  // A white ring with a clear middle, so the color under it stays visible
  // and the ring reads on light and dark colors alike.
  thumb: {
    boxSizing: 'border-box',
    width: sizes._8,
    height: sizes._8,
    borderWidth: borders.ring,
    borderStyle: 'solid',
    borderColor: THUMB_RING,
    borderRadius: radii.full,
    backgroundColor: 'transparent',
    boxShadow: shadows.knob,
    outlineWidth: borders.ring,
    outlineOffset: borders.ring,
    outlineColor: colors.focusRing,
    outlineStyle: {
      default: 'none',
      ':focus-visible': 'solid',
      ':has(:focus-visible)': 'solid',
    },
    transitionProperty: 'outline-color',
    transitionDuration: motion.control,
    transitionTimingFunction: motion.easeOutQuad,
  },
  areaThumb: {
    translate: '-50% -50%',
  },
  slider: {
    position: 'relative',
    alignSelf: 'stretch',
    borderRadius: radii.full,
    backgroundImage: `var(--color-slider-background), ${CHECKER}`,
    backgroundSize: `100% 100%, ${sizes._4} ${sizes._4}`,
    backgroundColor: colors.bgPrimary,
    boxShadow: `inset 0 0 0 ${borders.hairline} ${colors.borderTranslucentStrong}`,
    touchAction: 'none',
    userSelect: 'none',
    cursor: 'default',
  },
  sliderHorizontal: {
    height: sizes._6,
  },
  sliderVertical: {
    alignSelf: 'auto',
    width: sizes._6,
    height: sizes._80,
  },
  sliderThumbHorizontal: {
    top: '50%',
    translate: '-50% -50%',
  },
  sliderThumbVertical: {
    left: '50%',
    translate: '-50% 50%',
  },
  swatch: {
    boxSizing: 'border-box',
    display: 'inline-block',
    flexShrink: 0,
    width: sizes._10,
    height: sizes._10,
    margin: 0,
    padding: 0,
    borderWidth: 0,
    borderRadius: radii._3,
    // The color over the checkerboard, with a hairline inside the edge so a
    // white swatch still shows on a white popover.
    boxShadow: `inset 0 0 0 ${borders.hairline} ${colors.borderTranslucentStrong}`,
  },
  checker: {
    backgroundImage: `linear-gradient(var(--color-picker-color), var(--color-picker-color)), ${CHECKER}`,
    backgroundSize: `100% 100%, ${sizes._4} ${sizes._4}`,
    backgroundColor: colors.bgPrimary,
  },
  swatchInline: {
    width: sizes._8,
    height: sizes._8,
    borderRadius: radii._2,
  },
  swatches: {
    alignSelf: 'stretch',
    display: 'flex',
    flexWrap: 'wrap',
    gap: sizes._3,
    outlineStyle: 'none',
  },
  // A ring just outside the swatch marks the chosen one; hover shows a
  // fainter ring, and keyboard focus the shared focus ring.
  swatchItem: {
    cursor: 'default',
    WebkitTapHighlightColor: 'transparent',
    outlineWidth: borders.ring,
    outlineOffset: borders.hairline,
    outlineStyle: {
      default: 'none',
      ':hover': { default: 'none', [media.hover]: 'solid' },
      '[data-selected]': 'solid',
      ':focus-visible': 'solid',
      '[data-highlighted]': 'solid',
    },
    outlineColor: {
      default: colors.borderControlHover,
      '[data-selected]': colors.accent,
      ':focus-visible': colors.focusRing,
    },
    opacity: { default: 1, '[data-disabled]': 0.5 },
    transitionProperty: 'outline-color',
    transitionDuration: {
      default: motion.control,
      [media.reducedMotion]: '0s',
    },
    transitionTimingFunction: motion.easeOutQuad,
  },
  value: {
    fontFamily: fonts.monospace,
    fontSize: fontSizes.mini,
    fontWeight: fontWeights.normal,
    fontVariantNumeric: 'tabular-nums',
    color: colors.textSecondary,
    whiteSpace: 'nowrap',
  },
  row: {
    alignSelf: 'stretch',
    display: 'flex',
    alignItems: 'center',
    gap: sizes._3,
    minWidth: 0,
  },
  grow: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
  },
  bareInput: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
    height: '100%',
    margin: 0,
    padding: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
    outlineStyle: 'none',
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontWeight: fontWeights.normal,
    fontVariantNumeric: 'tabular-nums',
    color: colors.textPrimary,
    cursor: { default: 'text', ':disabled': 'not-allowed' },
  },
  channel: {
    width: sizes._36,
    flexShrink: 0,
  },
  channelInput: {
    textAlign: 'end',
  },
  // The ghost button hides itself where the browser has no eye dropper.
  eyeDropper: {
    display: { default: 'inline-flex', '[data-unsupported]': 'none' },
    color: {
      default: colors.textTertiary,
      ':hover': { default: null, [media.hover]: colors.textPrimary },
    },
  },
})

// Touch devices get 16px so iOS does not zoom the page on focus.
const inputText = stylex.create({
  sm: { fontSize: { default: fontSizes.mini, [media.coarse]: '16px' } },
  md: { fontSize: { default: fontSizes.small, [media.coarse]: '16px' } },
  lg: { fontSize: { default: fontSizes.regular, [media.coarse]: '16px' } },
})
