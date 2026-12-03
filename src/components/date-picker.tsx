import * as React from 'react'
import {
  DatePicker as UiDatePicker,
  DatePickerClear as UiDatePickerClear,
  DatePickerContent as UiDatePickerContent,
  DatePickerHint as UiDatePickerHint,
  DatePickerInput as UiDatePickerInput,
  DatePickerPreset as UiDatePickerPreset,
  DatePickerTrigger as UiDatePickerTrigger,
} from '@ui-sdk/react/date-picker'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import { IconCalendar, IconX } from '@tabler/icons-react'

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
  shadows,
  sizes,
} from '../styles/tokens.stylex'
import { Button } from './button'
import {
  CalendarLayoutProvider,
  CalendarMonths,
  CalendarNav,
  CalendarTooltipProvider,
} from './calendar'
import type { CalendarSize } from './calendar'
import { InputGroup } from './input'
import type { InputSize } from './input'

export { createDatePickerController } from '@ui-sdk/react/date-picker'
export type {
  DatePickerController,
  DatePickerMode,
  DatePickerValue,
} from '@ui-sdk/react/date-picker'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

interface FieldContextValue {
  size: InputSize
  field: HTMLElement | null
  setField: (element: HTMLElement | null) => void
}

const FieldContext = React.createContext<FieldContextValue>({
  size: 'md',
  field: null,
  setField: () => {},
})

/* -------------------------------------------------------------------------- */
/* Root                                                                       */
/* -------------------------------------------------------------------------- */

export type DatePickerProps = WithSx<React.ComponentProps<typeof UiDatePicker>> & {
  /** Day size in the popup's calendar. @default 'md' */
  calendarSize?: CalendarSize
}

/**
 * A date field with a calendar popup, for one date or a range. People can
 * type a date in their language or pick one; the value is an ISO date
 * string either way.
 */
export function DatePicker({
  calendarSize = 'md',
  months = 1,
  fixedWeeks = false,
  // As in Calendar: fixed weeks show the neighboring months' days.
  showOutsideDays = fixedWeeks,
  sx,
  ...props
}: DatePickerProps) {
  const [field, setField] = React.useState<HTMLElement | null>(null)
  const context = React.useMemo(
    () => ({ size: 'md' as InputSize, field, setField }),
    [field],
  )
  return (
    <CalendarLayoutProvider size={calendarSize} months={months}>
      <FieldContext value={context}>
        <UiDatePicker
          months={months}
          fixedWeeks={fixedWeeks}
          showOutsideDays={showOutsideDays}
          {...props}
          {...stylex.props(styles.root, sx)}
        />
      </FieldContext>
    </CalendarLayoutProvider>
  )
}

/* -------------------------------------------------------------------------- */
/* Field                                                                      */
/* -------------------------------------------------------------------------- */

export interface DatePickerFieldProps
  extends WithSx<React.ComponentProps<'div'>> {
  /** Control height; matches `Input` and `Button`. @default 'md' */
  size?: InputSize
}

/**
 * The input box around one `DatePickerInput`, or two for a range, and the
 * trigger. The popup lines up under it.
 */
export function DatePickerField({
  size = 'md',
  sx,
  ...props
}: DatePickerFieldProps) {
  const parent = React.use(FieldContext)
  const context = React.useMemo(() => ({ ...parent, size }), [parent, size])
  return (
    <FieldContext value={context}>
      <InputGroup
        ref={parent.setField}
        size={size}
        {...props}
        sx={[styles.field, sx]}
      />
    </FieldContext>
  )
}

/**
 * Where a date is typed. It reads the locale's order, ISO dates and month
 * names, and formats the date once it is committed with Enter or on blur.
 * Add `end` for a range's second input. Give it an `aria-label`.
 */
export function DatePickerInput({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiDatePickerInput>>) {
  const { size } = React.use(FieldContext)
  return (
    <UiDatePickerInput
      autoComplete="off"
      {...props}
      {...stylex.props(styles.input, inputSizes[size], sx)}
    />
  )
}

/** Opens the calendar. A ghost icon button, named by the chosen date. */
export function DatePickerTrigger({
  sx,
  children,
  ...props
}: WithSx<React.ComponentProps<typeof UiDatePickerTrigger>>) {
  const { size } = React.use(FieldContext)
  return (
    <UiDatePickerTrigger
      {...props}
      render={
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          sx={[styles.addonButton, addonSizes[size], sx]}
        />
      }
    >
      {children ?? <IconCalendar size={16} aria-hidden />}
    </UiDatePickerTrigger>
  )
}

/** Clears the value and focuses the input. Hidden while there is nothing to clear. */
export function DatePickerClear({
  'aria-label': ariaLabel = 'Clear date',
  sx,
  children,
  ...props
}: WithSx<React.ComponentProps<typeof UiDatePickerClear>>) {
  const { size } = React.use(FieldContext)
  return (
    <UiDatePickerClear
      aria-label={ariaLabel}
      {...props}
      render={
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          // StyleX types a conditional `display` loosely; the value is valid.
          sx={[styles.addonButton, addonSizes[size], styles.clear as StyleXStyles, sx]}
        />
      }
    >
      {children ?? <IconX size={16} aria-hidden />}
    </UiDatePickerClear>
  )
}

/**
 * Describes the expected format and is read with the input. A children
 * function gets an example date in the locale: `(state) => state.example`.
 */
export function DatePickerHint({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiDatePickerHint>>) {
  return <UiDatePickerHint {...props} {...stylex.props(styles.hint, sx)} />
}

/* -------------------------------------------------------------------------- */
/* Popup                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * The calendar popup. Opens under the field, aligned to its start. Without
 * children it renders the navigation and the months; write out the
 * `Calendar` parts to add prices, presets or a footer.
 */
export function DatePickerContent({
  side = 'bottom',
  align = 'start',
  sideOffset = 6,
  collisionPadding = 8,
  anchor,
  sx,
  children,
  ...props
}: WithSx<React.ComponentProps<typeof UiDatePickerContent>>) {
  const { field } = React.use(FieldContext)
  return (
    <UiDatePickerContent
      side={side}
      align={align}
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      anchor={anchor ?? field}
      {...props}
      {...stylex.props(styles.popup, sx)}
    >
      {typeof children === 'function' ? (
        (state) => (
          <CalendarTooltipProvider>{children(state)}</CalendarTooltipProvider>
        )
      ) : (
        <CalendarTooltipProvider>
          {children ?? (
            <div {...stylex.props(styles.calendar)}>
              <CalendarNav />
              <CalendarMonths />
            </div>
          )}
        </CalendarTooltipProvider>
      )}
    </UiDatePickerContent>
  )
}

/**
 * Lays a calendar out with the parts it needs, in place of the root
 * `Calendar` that `DatePickerContent` already provides.
 */
export function DatePickerCalendar({
  sx,
  ...props
}: WithSx<React.ComponentProps<'div'>>) {
  return <div {...props} {...stylex.props(styles.calendar, sx)} />
}

/** A column of presets beside the calendar. */
export function DatePickerPresets({
  sx,
  ...props
}: WithSx<React.ComponentProps<'div'>>) {
  return (
    <div
      role="group"
      {...props}
      {...stylex.props(styles.presets, sx)}
    />
  )
}

/**
 * Picks its `value` and closes the popup, like "Next weekend". Shows as
 * selected while the picker holds that value.
 */
export function DatePickerPreset({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiDatePickerPreset>>) {
  return <UiDatePickerPreset {...props} {...stylex.props(styles.preset, sx)} />
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

const styles = stylex.create({
  root: {
    display: 'inline-flex',
    flexDirection: 'column',
    gap: sizes._3,
    minWidth: 0,
  },
  field: {
    // The trigger sits closer to the edge than text would, as in a search field.
    paddingInlineEnd: sizes._2,
  },
  input: {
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
    '::placeholder': {
      color: colors.textQuaternary,
      opacity: 1,
    },
  },
  addonButton: {
    color: colors.textTertiary,
  },
  clear: {
    display: { default: 'inline-flex', '[data-empty]': 'none' },
  },
  hint: {
    fontSize: fontSizes.mini,
    lineHeight: lineHeights.snug,
    color: colors.textTertiary,
  },
  popup: {
    boxSizing: 'border-box',
    display: 'flex',
    gap: sizes._6,
    maxWidth: 'var(--available-width)',
    maxHeight: 'var(--available-height)',
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    padding: sizes._6,
    borderWidth: borders.hairline,
    borderStyle: 'solid',
    borderColor: colors.borderPopover,
    borderRadius: radii._6,
    backgroundColor: colors.bgPopover,
    backgroundClip: 'padding-box',
    boxShadow: shadows.popover,
    color: colors.textPrimary,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontSize: fontSizes.small,
    lineHeight: lineHeights.tight,
    outlineStyle: 'none',
    transformOrigin: 'var(--transform-origin)',
    opacity: {
      default: 1,
      '[data-starting-style]': 0,
      '[data-ending-style]': 0,
    },
    transform: {
      default: 'scale(1)',
      '[data-starting-style]': {
        default: 'scale(0.97)',
        [media.reducedMotion]: 'scale(1)',
      },
      '[data-ending-style]': {
        default: 'scale(0.97)',
        [media.reducedMotion]: 'scale(1)',
      },
    },
    transitionProperty: 'opacity, transform',
    transitionDuration: {
      default: '0.12s',
      '[data-ending-style]': motion.quick,
    },
    transitionTimingFunction: motion.easeOutQuad,
  },
  // Same box as the root `Calendar`: the nav floats over the captions.
  calendar: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    gap: sizes._6,
    minWidth: 0,
  },
  presets: {
    display: 'flex',
    flexDirection: 'column',
    gap: sizes._1,
    minWidth: sizes._64,
    paddingInlineEnd: sizes._6,
    borderInlineEndWidth: borders.hairline,
    borderInlineEndStyle: 'solid',
    borderInlineEndColor: colors.borderPopover,
  },
  // A menu item: instant background, no transition.
  preset: {
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0,
    height: controls.heightMd,
    margin: 0,
    paddingInline: sizes._4,
    borderWidth: 0,
    borderRadius: radii._4,
    fontFamily: fonts.regular,
    fontSize: fontSizes.small,
    fontWeight: fontWeights.normal,
    textAlign: 'start',
    whiteSpace: 'nowrap',
    cursor: 'default',
    userSelect: 'none',
    WebkitTapHighlightColor: 'transparent',
    color: {
      default: colors.textSecondary,
      ':hover': { default: null, [media.hover]: colors.textPrimary },
      '[data-selected]': colors.textPrimary,
    },
    backgroundColor: {
      default: 'transparent',
      ':hover': { default: null, [media.hover]: colors.bgHover },
      ':active': { default: colors.bgActive, [media.hover]: colors.bgActive },
      '[data-selected]': colors.bgActive,
    },
    opacity: { default: 1, ':disabled': 0.5, '[data-disabled]': 0.5 },
    outlineStyle: { default: 'none', ':focus-visible': 'solid' },
    outlineWidth: borders.ring,
    outlineOffset: `calc(${borders.ring} * -1)`,
    outlineColor: colors.focusRing,
  },
})

// Touch devices get 16px so iOS does not zoom the page on focus.
const inputSizes = stylex.create({
  sm: {
    fontSize: { default: fontSizes.mini, [media.coarse]: '16px' },
  },
  md: {
    fontSize: { default: fontSizes.small, [media.coarse]: '16px' },
  },
  lg: {
    fontSize: {
      default: fontSizes.regular,
      [media.coarse]: '16px',
    },
  },
})

// A 24px button would fill a 24px field edge to edge; it shrinks to fit.
const addonSizes = stylex.create({
  sm: { width: sizes._10, height: sizes._10 },
  md: {},
  lg: {},
})
