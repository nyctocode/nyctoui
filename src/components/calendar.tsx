import * as React from 'react'
import {
  Calendar as UiCalendar,
  CalendarDay as UiCalendarDay,
  CalendarGrid as UiCalendarGrid,
  CalendarHeading as UiCalendarHeading,
  CalendarNext as UiCalendarNext,
  CalendarPrevious as UiCalendarPrevious,
  CalendarWeekday as UiCalendarWeekday,
  CalendarWeekdays as UiCalendarWeekdays,
  CalendarWeeks as UiCalendarWeeks,
} from '@ui-sdk/react/calendar'
import type {
  CalendarDayState,
  CalendarGridCell,
} from '@ui-sdk/react/calendar'
import {
  Tooltip as UiTooltip,
  TooltipTrigger as UiTooltipTrigger,
  createTooltipController,
} from '@ui-sdk/react/tooltip'
import { dateParts, daysInMonth } from '@ui-sdk/core/date'
import { mergeProps } from '@ui-sdk/react/primitive'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react'

import {
  borders,
  colors,
  controls,
  fontSizes,
  fontWeights,
  fonts,
  lineHeights,
  media,
  radii,
  sizes,
} from '../styles/tokens.stylex'
import { Button } from './button'
import { calendarDay } from '../styles/markers.stylex'
import { TooltipContent } from './tooltip'

export { createCalendarController } from '@ui-sdk/react/calendar'
export type {
  CalendarController,
  CalendarDayState,
  CalendarGridCell,
  CalendarMode,
  CalendarValue,
  DateMatchers,
} from '@ui-sdk/react/calendar'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

/**
 * `md` days are 32px squares, for a popup or a sidebar. `lg` days are 40px,
 * with room for a hint such as a price under the date.
 */
export type CalendarSize = 'md' | 'lg'

interface CalendarLayout {
  size: CalendarSize
  months: number
}

const CalendarLayoutContext = React.createContext<CalendarLayout>({
  size: 'md',
  months: 1,
})

/**
 * Shares the day size and month count with the parts, so `DatePicker` can
 * render the same parts inside its popup. Internal to the two components.
 */
export function CalendarLayoutProvider({
  size,
  months,
  children,
}: CalendarLayout & { children: React.ReactNode }) {
  const value = React.useMemo(() => ({ size, months }), [size, months])
  return <CalendarLayoutContext value={value}>{children}</CalendarLayoutContext>
}

/** The parts' shared layout. Internal to Calendar and DatePicker. */
export function useCalendarLayout() {
  return React.use(CalendarLayoutContext)
}

/* -------------------------------------------------------------------------- */
/* Day tooltips                                                               */
/* -------------------------------------------------------------------------- */

type DayTooltipController = ReturnType<
  typeof createTooltipController<React.ReactNode>
>

const DayTooltipContext = React.createContext<DayTooltipController | null>(
  null,
)

/**
 * One tooltip for every day of a calendar: each day with a `tooltip` hands it
 * its text. Internal to Calendar and DatePicker.
 */
export function CalendarTooltipProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [controller] = React.useState(() =>
    createTooltipController<React.ReactNode>(),
  )
  return (
    <DayTooltipContext value={controller}>
      {children}
      {/* Pressing a day the tooltip explains does nothing, so it stays open. */}
      <UiTooltip controller={controller} delay={300} closeOnPress={false}>
        <TooltipContent sx={styles.dayTooltip}>
          {(state) => (state.payload ?? null) as React.ReactNode}
        </TooltipContent>
      </UiTooltip>
    </DayTooltipContext>
  )
}

/* -------------------------------------------------------------------------- */
/* Root                                                                       */
/* -------------------------------------------------------------------------- */

export type CalendarProps = WithSx<React.ComponentProps<typeof UiCalendar>> & {
  /** Day size. `lg` leaves room for a `CalendarDayHint`. @default 'md' */
  size?: CalendarSize
}

/**
 * Month grids for picking one date, several, or a range. Without children it
 * renders the navigation and one grid per month in `months`. Days of the
 * neighboring months stay blank, unless `showOutsideDays` is set or
 * `fixedWeeks` keeps every month at six full weeks.
 */
export function Calendar({
  size = 'md',
  months = 1,
  fixedWeeks = false,
  // Six fixed weeks of mostly blank cells would read as missing days, so
  // fixed weeks show the neighboring months' days by default.
  showOutsideDays = fixedWeeks,
  sx,
  children,
  ...props
}: CalendarProps) {
  return (
    <CalendarLayoutProvider size={size} months={months}>
      <UiCalendar
        months={months}
        fixedWeeks={fixedWeeks}
        showOutsideDays={showOutsideDays}
        {...props}
        {...stylex.props(styles.root, sx)}
      >
        {typeof children === 'function' ? (
          (state) => (
            <CalendarTooltipProvider>{children(state)}</CalendarTooltipProvider>
          )
        ) : (
          <CalendarTooltipProvider>
            {children ?? (
              <>
                <CalendarNav />
                <CalendarMonths />
              </>
            )}
          </CalendarTooltipProvider>
        )}
      </UiCalendar>
    </CalendarLayoutProvider>
  )
}

/* -------------------------------------------------------------------------- */
/* Navigation                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * Previous and Next at the two ends of the month captions, with a hidden
 * heading that announces the months shown as they change.
 */
export function CalendarNav({
  sx,
  children,
  ...props
}: WithSx<React.ComponentProps<'div'>>) {
  const { size } = useCalendarLayout()
  return (
    <div {...props} {...stylex.props(styles.nav, navSizes[size], sx)}>
      {children ?? (
        <>
          <CalendarHeading />
          <CalendarPrevious />
          <CalendarNext />
        </>
      )}
    </div>
  )
}

/**
 * Names the months shown for screen readers, which hear it change. Hidden,
 * since every month carries its own caption; pass `sx` to show it.
 */
export function CalendarHeading({
  sx,
  ...props
}: WithSx<React.ComponentProps<typeof UiCalendarHeading>>) {
  return (
    <UiCalendarHeading {...props} {...stylex.props(styles.visuallyHidden, sx)} />
  )
}

type StepProps = WithSx<React.ComponentProps<typeof UiCalendarPrevious>>

/** Shows the month before. A ghost icon button, disabled at `min`. */
export function CalendarPrevious({ sx, children, ...props }: StepProps) {
  const { size } = useCalendarLayout()
  return (
    <UiCalendarPrevious
      {...props}
      render={
        <Button
          variant="ghost"
          size={size === 'lg' ? 'md' : 'sm'}
          iconOnly
          sx={[styles.step, sx]}
        />
      }
    >
      {children ?? (
        <IconChevronLeft size={16} aria-hidden {...stylex.props(styles.flip)} />
      )}
    </UiCalendarPrevious>
  )
}

/** Shows the month after. A ghost icon button, disabled at `max`. */
export function CalendarNext({ sx, children, ...props }: StepProps) {
  const { size } = useCalendarLayout()
  return (
    <UiCalendarNext
      {...props}
      render={
        <Button
          variant="ghost"
          size={size === 'lg' ? 'md' : 'sm'}
          iconOnly
          sx={[styles.step, sx]}
        />
      }
    >
      {children ?? (
        <IconChevronRight size={16} aria-hidden {...stylex.props(styles.flip)} />
      )}
    </UiCalendarNext>
  )
}

/* -------------------------------------------------------------------------- */
/* Months and days                                                            */
/* -------------------------------------------------------------------------- */

/**
 * Lays months side by side, and stacks them when there isn't room. Without
 * children it renders a `CalendarMonth` for each month shown.
 */
export function CalendarMonths({
  sx,
  children,
  ...props
}: WithSx<React.ComponentProps<'div'>>) {
  const { months } = useCalendarLayout()
  return (
    <div {...props} {...stylex.props(styles.months, sx)}>
      {children ??
        Array.from({ length: months }, (_, offset) => (
          <CalendarMonth key={offset} offset={offset} />
        ))}
    </div>
  )
}

export interface CalendarMonthProps
  extends WithSx<
    Omit<React.ComponentProps<typeof UiCalendarGrid>, 'children'>
  > {
  /** Which of the months shown, from 0. @default 0 */
  offset?: number
  /**
   * Renders the day for a cell, to add a hint or data of your own:
   * `(cell) => <CalendarDay value={cell.date}>…</CalendarDay>`.
   */
  children?: (cell: CalendarGridCell) => React.ReactNode
}

/**
 * One month: its caption, the weekday names and a grid of days. Arrow keys
 * move across months without turning them.
 */
export function CalendarMonth({
  offset = 0,
  sx,
  children,
  ...props
}: CalendarMonthProps) {
  const { size } = useCalendarLayout()
  return (
    <UiCalendarGrid
      offset={offset}
      {...props}
      {...stylex.props(styles.grid, sx)}
    >
      {(grid) => (
        <>
          {/* The grid is already named by its month; this is the visible copy. */}
          <caption aria-hidden {...stylex.props(styles.caption, captionSizes[size])}>
            {grid.label}
          </caption>
          <UiCalendarWeekdays>
            {(index) => (
              <UiCalendarWeekday
                index={index}
                {...stylex.props(styles.weekday)}
              />
            )}
          </UiCalendarWeekdays>
          <UiCalendarWeeks>
            {children ?? ((cell) => <CalendarDay value={cell.date} />)}
          </UiCalendarWeeks>
        </>
      )}
    </UiCalendarGrid>
  )
}

export type CalendarDayProps = WithSx<
  React.ComponentProps<typeof UiCalendarDay>
> & {
  /**
   * Text shown on hover, keyboard focus and tap, such as why the day can't
   * be picked: `(day) => day.disabled && 'Minimum stay 3 nights'`. Return
   * nothing for no tooltip.
   */
  tooltip?: React.ReactNode | ((day: CalendarDayState) => React.ReactNode)
}

/**
 * A day. Shows the day of the month unless it has children; a children
 * function gets the day's state, to add a `CalendarDayHint` under the date.
 */
export function CalendarDay({
  value,
  tooltip,
  render,
  sx,
  ...props
}: CalendarDayProps) {
  const { size } = useCalendarLayout()
  const controller = React.use(DayTooltipContext)
  // A range's band rounds off at the month's edges as well as the week's, so
  // a stay across two months reads as two pieces, one in each grid.
  const parts = dateParts(value)
  const monthStart = parts?.day === 1
  const monthEnd = parts
    ? parts.day === daysInMonth(parts.year, parts.month)
    : false

  // A day with a tooltip is always a trigger, even while it has nothing to
  // say: swapping the element in and out would remount the focused day.
  const dayRender: CalendarDayProps['render'] =
    tooltip != null && controller
      ? (dayProps, state) => {
          const text = typeof tooltip === 'function' ? tooltip(state) : tooltip
          const payload = text === false || text === '' ? null : text
          return (
            <UiTooltipTrigger
              controller={controller}
              payload={payload ?? undefined}
              // The trigger adds `type="button"`, which a cell doesn't take.
              render={({ type: _type, ...triggerProps }) => (
                <td {...mergeProps(dayProps, triggerProps)} />
              )}
              // Tooltips don't open on touch; a tap on a day that can't be
              // picked would otherwise say nothing.
              onPointerUp={(event: React.PointerEvent<HTMLElement>) => {
                if (event.pointerType === 'touch' && payload != null) {
                  void controller.open({ payload, anchor: event.currentTarget })
                }
              }}
            />
          )
        }
      : render

  return (
    <UiCalendarDay
      value={value}
      render={dayRender}
      data-month-start={monthStart || undefined}
      data-month-end={monthEnd || undefined}
      {...props}
      {...stylex.props(calendarDay, styles.day, daySizes[size], sx)}
    />
  )
}

export interface CalendarDayHintProps
  extends WithSx<React.ComponentProps<'span'>> {
  /** `positive` marks a good value, such as the lowest fare. @default 'default' */
  tone?: 'default' | 'positive'
}

/**
 * A line of small text under the date, such as a nightly price or a fare.
 * Use with `size="lg"`, where a day is tall enough for two lines.
 */
export function CalendarDayHint({
  tone = 'default',
  sx,
  ...props
}: CalendarDayHintProps) {
  return (
    <span
      data-calendar-hint=""
      {...props}
      {...stylex.props(styles.hint, hintTones[tone], sx)}
    />
  )
}

/**
 * A row under the months for a summary and actions, like "4 nights" and a
 * button that clears the dates.
 */
export function CalendarFooter({
  sx,
  ...props
}: WithSx<React.ComponentProps<'div'>>) {
  return <div {...props} {...stylex.props(styles.footer, sx)} />
}

/** The state a `CalendarDay` children function receives. */
export type { CalendarDayState as CalendarDayRenderState }

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

// A selected end and a lone selected day fill with the brand color; days
// inside a range sit on a tinted band that joins the two ends.
const FILLED = '[data-selected]:not([data-range-middle])'
// The band stays square where it runs on into the next or previous day, and
// rounds off at the week's and the month's edges.
const JOINS_END =
  ':is([data-range-middle], [data-range-start]:not([data-range-end])):not(:last-child):not([data-month-end])'
const JOINS_START =
  ':is([data-range-middle], [data-range-end]:not([data-range-start])):not(:first-child):not([data-month-start])'

const styles = stylex.create({
  root: {
    position: 'relative',
    display: 'inline-flex',
    flexDirection: 'column',
    gap: sizes._6,
    maxWidth: '100%',
    color: colors.textPrimary,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontSize: fontSizes.small,
    lineHeight: lineHeights.tight,
    opacity: { default: 1, '[data-disabled]': 0.5 },
  },
  // Sits over the first row of captions, so the arrows flank the month names.
  nav: {
    position: 'absolute',
    insetInline: 0,
    top: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    pointerEvents: 'none',
  },
  step: {
    pointerEvents: 'auto',
    color: colors.textTertiary,
  },
  // Chevrons point the way the months turn, which reverses right to left.
  flip: {
    transform: { default: 'none', ':dir(rtl)': 'scaleX(-1)' },
  },
  visuallyHidden: {
    position: 'absolute',
    width: borders.hairline,
    height: borders.hairline,
    margin: `calc(${borders.hairline} * -1)`,
    padding: 0,
    overflow: 'hidden',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
    borderWidth: 0,
  },
  months: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    columnGap: sizes._12,
    rowGap: sizes._8,
  },
  // Rows sit 2px apart; days touch side by side so a range's band runs on.
  grid: {
    borderCollapse: 'separate',
    borderSpacing: '0 2px',
    marginBlock: `calc(${sizes._1} * -1)`,
    tableLayout: 'fixed',
    outlineStyle: 'none',
  },
  caption: {
    captionSide: 'top',
    marginBottom: sizes._2,
    fontWeight: fontWeights.medium,
    textAlign: 'center',
    color: colors.textPrimary,
    userSelect: 'none',
  },
  weekday: {
    height: sizes._12,
    padding: 0,
    fontSize: fontSizes.mini,
    fontWeight: fontWeights.normal,
    textAlign: 'center',
    color: colors.textTertiary,
    userSelect: 'none',
  },
  day: {
    position: 'relative',
    padding: 0,
    textAlign: 'center',
    verticalAlign: 'middle',
    fontVariantNumeric: 'tabular-nums',
    cursor: 'default',
    userSelect: 'none',
    WebkitTapHighlightColor: 'transparent',
    color: {
      default: colors.textPrimary,
      '[data-outside]': colors.textQuaternary,
      '[data-disabled]': colors.textQuaternary,
      [FILLED]: colors.brandText,
    },
    fontWeight: {
      default: fontWeights.normal,
      [FILLED]: fontWeights.medium,
    },
    textDecorationLine: {
      default: 'none',
      '[data-unavailable]:not([data-selected])': 'line-through',
    },
    // Rows and menu items change background instantly, with no transition.
    backgroundColor: {
      default: 'transparent',
      ':not([data-disabled]):not([data-selected]):hover': {
        default: null,
        [media.hover]: colors.bgHover,
      },
      '[data-range-middle]': colors.bgTint,
      [FILLED]: colors.brandBg,
    },
    // Today carries a hairline ring, which a filled day covers.
    boxShadow: {
      default: 'none',
      '[data-today]': `inset 0 0 0 ${borders.hairline} ${colors.borderControl}`,
    },
    borderStartStartRadius: { default: radii._4, [JOINS_START]: 0 },
    borderEndStartRadius: { default: radii._4, [JOINS_START]: 0 },
    borderStartEndRadius: { default: radii._4, [JOINS_END]: 0 },
    borderEndEndRadius: { default: radii._4, [JOINS_END]: 0 },
    outlineStyle: { default: 'none', ':focus-visible': 'solid' },
    outlineWidth: borders.ring,
    outlineOffset: borders.hairline,
    outlineColor: colors.focusRing,
    // Lifts the focus ring over the neighboring days, which would paint on it.
    zIndex: { default: 'auto', ':focus-visible': 1 },
  },
  // Inline-block on a line of its own: a struck-through day's line would
  // otherwise carry into the hint, which a block child can't undo.
  hint: {
    display: 'inline-block',
    width: '100%',
    marginTop: borders.hairline,
    fontSize: fontSizes.mini,
    fontWeight: fontWeights.normal,
    lineHeight: 1.1,
    textDecorationLine: 'none',
  },
  // Days with nothing to say still hand the shared tooltip over, empty; it
  // stays hidden until a day with text takes it.
  dayTooltip: {
    display: { default: 'flex', ':empty': 'none' },
  },
  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: sizes._4,
    minHeight: controls.heightMd,
    paddingTop: sizes._6,
    borderTopWidth: borders.hairline,
    borderTopStyle: 'solid',
    borderTopColor: colors.borderPrimary,
    color: colors.textSecondary,
  },
})

// On a filled day the hint takes the day's own color, a step quieter.
const hintTones = stylex.create({
  default: {
    color: {
      default: colors.textTertiary,
      [stylex.when.ancestor(
        ':is([data-selected]:not([data-range-middle]))',
        calendarDay,
      )]: 'inherit',
      [stylex.when.ancestor(':is([data-disabled])', calendarDay)]: 'inherit',
    },
    opacity: {
      default: 1,
      [stylex.when.ancestor(
        ':is([data-selected]:not([data-range-middle]))',
        calendarDay,
      )]: 0.75,
    },
  },
  positive: {
    color: {
      default: colors.greenInk,
      [stylex.when.ancestor(
        ':is([data-selected]:not([data-range-middle]))',
        calendarDay,
      )]: 'inherit',
      [stylex.when.ancestor(':is([data-disabled])', calendarDay)]: 'inherit',
    },
    opacity: {
      default: 1,
      [stylex.when.ancestor(
        ':is([data-selected]:not([data-range-middle]))',
        calendarDay,
      )]: 0.75,
    },
  },
})

const daySizes = stylex.create({
  md: {
    width: controls.heightMd,
    minWidth: controls.heightMd,
    height: controls.heightMd,
  },
  lg: {
    width: controls.heightLg,
    minWidth: controls.heightLg,
    height: controls.heightLg,
  },
})

// The caption row is as tall as the step buttons that flank it.
const captionSizes = stylex.create({
  md: { lineHeight: controls.heightSm },
  lg: { lineHeight: controls.heightMd },
})

const navSizes = stylex.create({
  md: { height: controls.heightSm },
  lg: { height: controls.heightMd },
})
