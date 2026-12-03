import * as React from 'react'
import {
  NumberInput as UiNumberInput,
  NumberInputControl as UiNumberInputControl,
  NumberInputDecrement as UiNumberInputDecrement,
  NumberInputGroup as UiNumberInputGroup,
  NumberInputIncrement as UiNumberInputIncrement,
  NumberInputScrubArea as UiNumberInputScrubArea,
  NumberInputScrubAreaCursor as UiNumberInputScrubAreaCursor,
} from '@ui-sdk/react/number-input'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import {
  IconArrowsHorizontal,
  IconArrowsVertical,
  IconMinus,
  IconPlus,
} from '@tabler/icons-react'

import {
  borders,
  colors,
  controls,
  fontSizes,
  fontWeights,
  fonts,
  media,
  motion,
  radii,
  sizes,
} from '../styles/tokens.stylex'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

export type NumberInputSize = 'sm' | 'md' | 'lg'

const SizeContext = React.createContext<NumberInputSize>('md')

/* -------------------------------------------------------------------------- */
/* Root                                                                       */
/* -------------------------------------------------------------------------- */

export interface NumberInputProps
  extends WithSx<React.ComponentProps<typeof UiNumberInput>> {
  /** Control height; matches `Input` and `Button` sizes. @default 'md' */
  size?: NumberInputSize
}

/**
 * Holds a numeric value and formats it for display. Put a
 * `NumberInputGroup` inside, with the input and any step buttons, and an
 * optional `NumberInputScrubArea` to change the value by dragging. The value
 * is `null` while the field is empty.
 */
export function NumberInput({ size = 'md', sx, ...props }: NumberInputProps) {
  return (
    <SizeContext value={size}>
      <UiNumberInput {...props} {...stylex.props(styles.root, sx)} />
    </SizeContext>
  )
}

/* -------------------------------------------------------------------------- */
/* Group and control                                                          */
/* -------------------------------------------------------------------------- */

export type NumberInputGroupProps = WithSx<
  React.ComponentProps<typeof UiNumberInputGroup>
>

/**
 * The field's box, drawn like `InputGroup`: the input and its step buttons
 * sit inside it, in the order you write them.
 */
export function NumberInputGroup({ sx, ...props }: NumberInputGroupProps) {
  const size = React.use(SizeContext)
  return (
    <UiNumberInputGroup
      {...props}
      {...stylex.props(styles.group, groupSizes[size], sx)}
    />
  )
}

export type NumberInputControlProps = WithSx<
  React.ComponentProps<typeof UiNumberInputControl>
>

/** The text input. Digits are tabular, so the width holds while stepping. */
export function NumberInputControl({ sx, ...props }: NumberInputControlProps) {
  const size = React.use(SizeContext)
  return (
    <UiNumberInputControl
      {...props}
      {...stylex.props(styles.control, controlSizes[size], sx)}
    />
  )
}

/* -------------------------------------------------------------------------- */
/* Step buttons                                                               */
/* -------------------------------------------------------------------------- */

export type NumberInputStepProps = WithSx<
  React.ComponentProps<typeof UiNumberInputIncrement>
>

/**
 * Steps the value down, and repeats while held. Shows a minus unless you
 * pass children. Stays out of the tab order: the input's arrow keys do the
 * same.
 */
export function NumberInputDecrement({
  'aria-label': ariaLabel = 'Decrease',
  children,
  sx,
  ...props
}: NumberInputStepProps) {
  const size = React.use(SizeContext)
  return (
    <UiNumberInputDecrement
      aria-label={ariaLabel}
      {...props}
      {...stylex.props(styles.step, stepSizes[size], sx)}
    >
      {children ?? <IconMinus size={size === 'sm' ? 12 : 16} aria-hidden />}
    </UiNumberInputDecrement>
  )
}

/** Steps the value up, and repeats while held. Shows a plus by default. */
export function NumberInputIncrement({
  'aria-label': ariaLabel = 'Increase',
  children,
  sx,
  ...props
}: NumberInputStepProps) {
  const size = React.use(SizeContext)
  return (
    <UiNumberInputIncrement
      aria-label={ariaLabel}
      {...props}
      {...stylex.props(styles.step, stepSizes[size], sx)}
    >
      {children ?? <IconPlus size={size === 'sm' ? 12 : 16} aria-hidden />}
    </UiNumberInputIncrement>
  )
}

/* -------------------------------------------------------------------------- */
/* Scrub area                                                                 */
/* -------------------------------------------------------------------------- */

export type NumberInputScrubAreaProps = WithSx<
  React.ComponentProps<typeof UiNumberInputScrubArea>
>

/**
 * Drag it sideways (or up and down with `orientation="vertical"`) to change
 * the value, as in a design tool. Wrap the field's label in it, or a short
 * handle such as “W” inside the group. Draws its own cursor while dragging.
 */
export function NumberInputScrubArea({
  sx,
  children,
  orientation = 'horizontal',
  ...props
}: NumberInputScrubAreaProps) {
  return (
    <UiNumberInputScrubArea
      orientation={orientation}
      {...props}
      {...stylex.props(
        styles.scrub,
        orientation === 'vertical' && styles.scrubVertical,
        sx,
      )}
    >
      {(state) => (
        <>
          {typeof children === 'function' ? children(state) : children}
          <UiNumberInputScrubAreaCursor {...stylex.props(styles.cursor)}>
            {orientation === 'vertical' ? (
              <IconArrowsVertical size={16} aria-hidden />
            ) : (
              <IconArrowsHorizontal size={16} aria-hidden />
            )}
          </UiNumberInputScrubAreaCursor>
        </>
      )}
    </UiNumberInputScrubArea>
  )
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: sizes._3,
    minWidth: 0,
  },
  // The same box as `InputGroup`: a hairline on a transparent fill, with a
  // 1px line drawn just inside the edge while the input has focus.
  group: {
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    minWidth: 0,
    borderWidth: borders.hairline,
    borderStyle: 'solid',
    borderColor: {
      default: colors.borderControl,
      ':hover': { default: null, [media.hover]: colors.borderControlHover },
      ':has([data-invalid])': { default: colors.red, [media.hover]: colors.red },
      ':has([aria-invalid="true"])': { default: colors.red, [media.hover]: colors.red },
    },
    backgroundColor: 'transparent',
    outlineWidth: borders.hairline,
    outlineOffset: `calc(${borders.hairline} * -1)`,
    outlineStyle: { default: 'none', ':focus-within': 'solid' },
    outlineColor: {
      default: colors.accent,
      ':has([data-invalid])': colors.red,
      ':has([aria-invalid="true"])': colors.red,
    },
    opacity: { default: 1, '[data-disabled]': 0.5 },
    cursor: { default: 'text', '[data-disabled]': 'not-allowed' },
    transitionProperty: 'border-color',
    transitionDuration: motion.control,
    transitionTimingFunction: motion.easeOutQuad,
  },
  control: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
    height: '100%',
    margin: 0,
    paddingBlock: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
    outlineStyle: 'none',
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontWeight: fontWeights.normal,
    fontVariantNumeric: 'tabular-nums',
    color: colors.textPrimary,
    cursor: { default: 'text', ':disabled': 'not-allowed' },
    '::placeholder': {
      color: colors.textQuaternary,
      opacity: 1,
    },
  },
  // A ghost icon button tucked inside the box. A button at its bound dims,
  // as a disabled one does.
  step: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    margin: 0,
    padding: 0,
    borderWidth: 0,
    color: {
      default: colors.textTertiary,
      ':hover': { default: null, [media.hover]: colors.textPrimary },
    },
    backgroundColor: {
      default: 'transparent',
      ':hover': {
        default: 'transparent',
        [media.hover]: colors.bgHover,
      },
      // Restated under the hover query, whose doubled class would otherwise
      // outrank the press while the pointer is over the control.
      ':active': { default: colors.bgActive, [media.hover]: colors.bgActive },
    },
    opacity: { default: 1, '[data-disabled]': 0.5 },
    pointerEvents: { default: 'auto', '[data-disabled]': 'none' },
    cursor: 'default',
    userSelect: 'none',
    touchAction: 'manipulation',
    WebkitTapHighlightColor: 'transparent',
    outlineStyle: { default: 'none', ':focus-visible': 'solid' },
    outlineWidth: borders.ring,
    outlineColor: colors.focusRing,
    outlineOffset: 0,
    transitionProperty: 'color, background-color',
    transitionDuration: {
      default: motion.control,
      [media.reducedMotion]: '0s',
    },
    transitionTimingFunction: motion.easeOutQuad,
  },
  scrub: {
    display: 'inline-flex',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: sizes._2,
    flexShrink: 0,
    cursor: 'ew-resize',
    userSelect: 'none',
    touchAction: 'none',
  },
  scrubVertical: {
    cursor: 'ns-resize',
  },
  // ui-sdk places the cursor under the pointer while it is locked; this
  // only draws it.
  cursor: {
    display: 'inline-flex',
    color: colors.textPrimary,
    filter: `drop-shadow(0 0 ${borders.hairline} ${colors.bgPrimary})`,
    pointerEvents: 'none',
  },
})

// The group's padding plus the control's matches `Input`'s text inset at
// each size (8, 12, 14px), so a column of fields lines up.
const groupSizes = stylex.create({
  sm: {
    height: controls.heightSm,
    paddingInline: sizes._1,
    gap: sizes._1,
    borderRadius: radii._3,
    fontSize: fontSizes.mini,
  },
  md: {
    height: controls.heightMd,
    paddingInline: sizes._2,
    gap: sizes._1,
    borderRadius: radii._4,
    fontSize: fontSizes.small,
  },
  lg: {
    height: controls.heightLg,
    paddingInline: sizes._3,
    gap: sizes._2,
    borderRadius: radii._4,
    fontSize: fontSizes.regular,
  },
})

// Touch devices get 16px so iOS does not zoom the page on focus.
const controlSizes = stylex.create({
  sm: {
    paddingInline: sizes._3,
    fontSize: { default: fontSizes.mini, [media.coarse]: '16px' },
  },
  md: {
    paddingInline: sizes._4,
    fontSize: { default: fontSizes.small, [media.coarse]: '16px' },
  },
  lg: {
    paddingInline: sizes._4,
    fontSize: { default: fontSizes.regular, [media.coarse]: '16px' },
  },
})

// One control step down from the box, so the button sits inset by the
// group's padding on every side.
const stepSizes = stylex.create({
  sm: { width: sizes._9, height: sizes._9, borderRadius: radii._2 },
  md: {
    width: controls.heightSm,
    height: controls.heightSm,
    borderRadius: radii._3,
  },
  lg: {
    width: controls.heightMd,
    height: controls.heightMd,
    borderRadius: radii._3,
  },
})
