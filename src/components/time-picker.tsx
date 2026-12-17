import * as React from 'react'
import {
  Popover as UiPopover,
  PopoverContent as UiPopoverContent,
  PopoverTrigger as UiPopoverTrigger,
} from '@ui-sdk/react/popover'
import {
  TimeInput as UiTimeInput,
  TimeInputSegment as UiTimeInputSegment,
} from '@ui-sdk/react/time-input'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import { IconClock } from '@tabler/icons-react'

import {
  SCALE,
  borders,
  colors,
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
import { InputGroup } from './input'
import type { InputSize } from './input'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

/** A 12- or 24-hour clock. */
export type TimePickerHourCycle = 12 | 24

/* -------------------------------------------------------------------------- */
/* Time values                                                                */
/* -------------------------------------------------------------------------- */

// Values are 24-hour "HH:mm" strings, like a native time input's.
function parseTime(value: string | null | undefined) {
  if (!value) return null
  const match = /^(\d{1,2}):(\d{2})/.exec(value)
  if (!match) return null
  const hour = Number(match[1])
  const minute = Number(match[2])
  if (hour > 23 || minute > 59) return null
  return { hour, minute }
}

const pad = (n: number) => String(n).padStart(2, '0')
const formatTime = (hour: number, minute: number) => `${pad(hour)}:${pad(minute)}`

// What the wheels show while there is no value yet. Nothing is committed
// until a column moves.
const FALLBACK = { hour: 12, minute: 0 }

const DAY = 24 * 60

/**
 * The allowed times, in minutes since midnight, from `min` and `max`. When
 * `min` is later than `max` the range runs overnight, as for a night shift
 * from 22:00 to 06:00.
 */
interface Range {
  min: number
  max: number
}

function toRange(min: string | undefined, max: string | undefined): Range | null {
  const from = parseTime(min)
  const to = parseTime(max)
  if (!from && !to) return null
  return {
    min: from ? from.hour * 60 + from.minute : 0,
    max: to ? to.hour * 60 + to.minute : DAY - 1,
  }
}

function inRange(range: Range | null, minutes: number) {
  if (!range) return true
  return range.min <= range.max
    ? minutes >= range.min && minutes <= range.max
    : minutes >= range.min || minutes <= range.max
}

/**
 * The allowed time on the minute grid nearest to `minutes`, so a wheel that
 * settles outside the range moves back to its edge.
 */
function nearestInRange(range: Range, minutes: number, step: number) {
  let best = minutes
  let bestDistance = Infinity
  for (let t = 0; t < DAY; t += step) {
    if (!inRange(range, t)) continue
    // Distance around the clock, so 23:50 is close to 00:10.
    const d = Math.min(Math.abs(t - minutes), DAY - Math.abs(t - minutes))
    if (d < bestDistance) {
      best = t
      bestDistance = d
    }
  }
  return best
}

/* -------------------------------------------------------------------------- */
/* Locale clock                                                               */
/* -------------------------------------------------------------------------- */

interface Clock {
  hourCycle: TimePickerHourCycle
  am: string
  pm: string
}

// The server can't know the reader's language. ui-sdk's TimeInput renders
// English there too, so the first render matches, then both switch.
const SERVER_CLOCK: Clock = { hourCycle: 12, am: 'AM', pm: 'PM' }
const clocks = new Map<string, Clock>()

function readClock(locale: string | undefined): Clock {
  const tag =
    locale ??
    (document.documentElement.lang || navigator.language || 'en-US')
  let clock = clocks.get(tag)
  if (clock) return clock
  try {
    const cycle = new Intl.DateTimeFormat(tag, { hour: 'numeric' })
      .resolvedOptions().hourCycle
    const twelve = new Intl.DateTimeFormat(tag, {
      hour: 'numeric',
      hourCycle: 'h12',
    })
    const period = (hour: number) =>
      twelve
        .formatToParts(new Date(2000, 0, 1, hour))
        .find((part) => part.type === 'dayPeriod')?.value
    clock = {
      hourCycle: cycle === 'h11' || cycle === 'h12' ? 12 : 24,
      am: period(9) ?? 'AM',
      pm: period(21) ?? 'PM',
    }
  } catch {
    clock = SERVER_CLOCK
  }
  clocks.set(tag, clock)
  return clock
}

const subscribeNever = () => () => {}

function useClock(locale: string | undefined) {
  return React.useSyncExternalStore(
    subscribeNever,
    () => readClock(locale),
    () => SERVER_CLOCK,
  )
}

/* -------------------------------------------------------------------------- */
/* Context                                                                    */
/* -------------------------------------------------------------------------- */

interface TimePickerContextValue {
  value: string | null
  setValue: (value: string | null) => void
  hourCycle: TimePickerHourCycle
  minuteStep: number
  min: string | undefined
  max: string | undefined
  locale: string | undefined
  disabled: boolean
  size: InputSize
  field: HTMLElement | null
  setField: (element: HTMLElement | null) => void
}

const TimePickerContext = React.createContext<TimePickerContextValue | null>(
  null,
)

function useControllable<T>(
  value: T | undefined,
  defaultValue: T,
  onChange: ((value: T) => void) | undefined,
) {
  const [own, setOwn] = React.useState(defaultValue)
  const controlled = value !== undefined
  const current = controlled ? value : own
  const set = React.useCallback(
    (next: T) => {
      if (!controlled) setOwn(next)
      onChange?.(next)
    },
    [controlled, onChange],
  )
  return [current, set] as const
}

/* -------------------------------------------------------------------------- */
/* Root                                                                       */
/* -------------------------------------------------------------------------- */

export interface TimePickerProps
  extends WithSx<Omit<React.ComponentProps<'div'>, 'defaultValue' | 'onChange'>> {
  /** The time, as a 24-hour `"HH:mm"` string, or `null`. */
  value?: string | null
  /** The time it starts with, when uncontrolled. @default null */
  defaultValue?: string | null
  /** Called when the time is typed, scrolled to or cleared. */
  onValueChange?: (value: string | null) => void
  /** A 12- or 24-hour clock. Defaults to the locale's. */
  hourCycle?: TimePickerHourCycle
  /** The minutes the wheel offers, in steps of this many. @default 1 */
  minuteStep?: number
  /**
   * The earliest time, like `"09:00"`. Earlier rows are dimmed and the
   * wheel won't stop on them; typed, an earlier time is invalid.
   */
  min?: string
  /** The latest time, like `"17:30"`. A `max` before `min` runs overnight. */
  max?: string
  /** The language whose clock and AM/PM labels it shows. Defaults to the page's. */
  locale?: string
  /** Whether it can't be used. */
  disabled?: boolean
  /** The popup's open state. */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

/**
 * A time field with a wheel popup. People type the time, or open the popup
 * and scroll, drag or tap the hour and the minute into place. The value is
 * a 24-hour `"HH:mm"` string on any clock.
 */
export function TimePicker({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  hourCycle: hourCycleProp,
  minuteStep = 1,
  min,
  max,
  locale,
  disabled = false,
  open,
  defaultOpen,
  onOpenChange,
  sx,
  children,
  ...props
}: TimePickerProps) {
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange)
  const clock = useClock(locale)
  const [field, setField] = React.useState<HTMLElement | null>(null)
  const context = React.useMemo(
    () => ({
      value,
      setValue,
      hourCycle: hourCycleProp ?? clock.hourCycle,
      minuteStep,
      min,
      max,
      locale,
      disabled,
      size: 'md' as InputSize,
      field,
      setField,
    }),
    [value, setValue, hourCycleProp, clock.hourCycle, minuteStep, min, max, locale, disabled, field],
  )
  return (
    <TimePickerContext value={context}>
      <div {...props} {...stylex.props(styles.root, sx)}>
        <UiPopover
          open={open}
          defaultOpen={defaultOpen}
          onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined}
        >
          {children}
        </UiPopover>
      </div>
    </TimePickerContext>
  )
}

function usePicker(part: string) {
  const context = React.use(TimePickerContext)
  if (!context) throw new Error(`${part} must be inside a TimePicker.`)
  return context
}

/* -------------------------------------------------------------------------- */
/* Field                                                                      */
/* -------------------------------------------------------------------------- */

export interface TimePickerFieldProps extends WithSx<React.ComponentProps<'div'>> {
  /** Control height; matches `Input` and `Button`. @default 'md' */
  size?: InputSize
}

/** The input box around the `TimePickerInput` and the trigger. The popup lines up under it. */
export function TimePickerField({ size = 'md', sx, ...props }: TimePickerFieldProps) {
  const parent = usePicker('TimePickerField')
  const context = React.useMemo(() => ({ ...parent, size }), [parent, size])
  return (
    <TimePickerContext value={context}>
      <InputGroup
        ref={parent.setField}
        size={size}
        {...props}
        sx={[styles.field, sx]}
      />
    </TimePickerContext>
  )
}

export type TimePickerInputProps = WithSx<
  Omit<
    React.ComponentProps<typeof UiTimeInput>,
    'value' | 'defaultValue' | 'onValueChange' | 'hourCycle' | 'children'
  >
>

/**
 * Where the time is typed, one part at a time: click the hour and type
 * `930`, then `p`. Arrow keys step the part in focus. Give it an
 * `aria-label`, or put the picker in a `Field`.
 */
export function TimePickerInput({ sx, disabled, ...props }: TimePickerInputProps) {
  const picker = usePicker('TimePickerInput')
  return (
    <UiTimeInput
      locale={picker.locale}
      min={picker.min}
      max={picker.max}
      disabled={disabled ?? picker.disabled}
      {...props}
      value={picker.value}
      onValueChange={(next) => picker.setValue(next)}
      hourCycle={picker.hourCycle}
      {...stylex.props(styles.input, inputSizes[picker.size], sx)}
    >
      {({ segments }) =>
        segments.map((segment) => (
          <UiTimeInputSegment
            key={segment.key}
            segment={segment}
            {...stylex.props(
              segment.editable ? styles.segment : styles.literal,
              segment.type === 'dayPeriod' && styles.period,
            )}
          />
        ))
      }
    </UiTimeInput>
  )
}

/** Opens the wheels. A ghost icon button. */
export function TimePickerTrigger({
  'aria-label': ariaLabel = 'Choose time',
  sx,
  children,
  ...props
}: WithSx<React.ComponentProps<typeof UiPopoverTrigger>>) {
  const picker = usePicker('TimePickerTrigger')
  return (
    <UiPopoverTrigger
      aria-label={ariaLabel}
      disabled={picker.disabled}
      {...props}
      render={
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          sx={[styles.addonButton, addonSizes[picker.size], sx]}
        />
      }
    >
      {children ?? <IconClock size={16} aria-hidden />}
    </UiPopoverTrigger>
  )
}

/* -------------------------------------------------------------------------- */
/* Popup                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * The popup. Opens under the field, aligned to its start, with the hour
 * wheel in focus. Without children it renders a `TimePickerWheel`.
 */
export function TimePickerContent({
  side = 'bottom',
  align = 'start',
  sideOffset = 6,
  collisionPadding = 8,
  anchor,
  sx,
  children,
  ...props
}: WithSx<React.ComponentProps<typeof UiPopoverContent>>) {
  const picker = usePicker('TimePickerContent')
  return (
    <UiPopoverContent
      side={side}
      align={align}
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      anchor={anchor ?? picker.field}
      {...props}
      {...stylex.props(styles.popup, sx)}
    >
      {children ?? <TimePickerWheel />}
    </UiPopoverContent>
  )
}

/* -------------------------------------------------------------------------- */
/* Wheel                                                                      */
/* -------------------------------------------------------------------------- */

export interface TimePickerWheelProps
  extends WithSx<Omit<React.ComponentProps<'div'>, 'defaultValue' | 'onChange'>> {
  /** The time, as `"HH:mm"`. Inside a `TimePicker` it follows the picker's. */
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  /** A 12- or 24-hour clock. Defaults to the picker's, then the locale's. */
  hourCycle?: TimePickerHourCycle
  /** The minutes offered, in steps of this many. @default 1 */
  minuteStep?: number
  /** The earliest time. Defaults to the picker's. */
  min?: string
  /** The latest time. Defaults to the picker's. */
  max?: string
  locale?: string
  disabled?: boolean
}

/**
 * Scrolling columns for the hour, the minute and, on a 12-hour clock, AM or
 * PM, under one highlight band. It scrolls natively, so touch flicks keep
 * their momentum, and each notch of a mouse wheel moves one row. Arrow
 * keys, Page Up and Down, Home and End step the column in focus. Inside a
 * `TimePicker` it drives the picker; on its own, as beside a `Calendar`,
 * give it `value` or `defaultValue` and an `aria-label`.
 */
export function TimePickerWheel({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  hourCycle: hourCycleProp,
  minuteStep: minuteStepProp,
  min: minProp,
  max: maxProp,
  locale: localeProp,
  disabled: disabledProp,
  sx,
  ...props
}: TimePickerWheelProps) {
  const picker = React.use(TimePickerContext)
  const [own, setOwn] = useControllable(valueProp, defaultValue, onValueChange)
  const bound = picker && valueProp === undefined
  const value = bound ? picker.value : own
  const setValue = bound ? picker.setValue : setOwn

  const clock = useClock(localeProp ?? picker?.locale)
  const hourCycle = hourCycleProp ?? picker?.hourCycle ?? clock.hourCycle
  const minuteStep = Math.max(1, minuteStepProp ?? picker?.minuteStep ?? 1)
  const disabled = disabledProp ?? picker?.disabled ?? false
  const min = minProp ?? picker?.min
  const max = maxProp ?? picker?.max
  const range = React.useMemo(() => toRange(min, max), [min, max])

  // With no value yet, the wheels rest on an allowed time.
  const parsed = parseTime(value)
  const time =
    parsed ??
    (range && !inRange(range, FALLBACK.hour * 60 + FALLBACK.minute)
      ? (() => {
          const t = nearestInRange(range, FALLBACK.hour * 60, minuteStep)
          return { hour: Math.floor(t / 60), minute: t % 60 }
        })()
      : FALLBACK)
  // Latest time for the column handlers, which run from scroll timers.
  const timeRef = React.useRef(time)
  timeRef.current = time

  const pm = time.hour >= 12
  // An hour is allowed when any minute on the grid within it is.
  const hourAllowed = (hour: number) => {
    if (!range) return true
    for (let m = 0; m < 60; m += minuteStep) {
      if (inRange(range, hour * 60 + m)) return true
    }
    return false
  }
  const hours = React.useMemo(
    () =>
      hourCycle === 12
        ? [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((h, i) => ({
            label: String(h),
            text: String(h),
            disabled: !hourAllowed(i + (pm ? 12 : 0)),
          }))
        : Array.from({ length: 24 }, (_, h) => ({
            label: pad(h),
            text: pad(h),
            disabled: !hourAllowed(h),
          })),
    [hourCycle, pm, range, minuteStep],
  )
  const minutes = React.useMemo(
    () =>
      Array.from({ length: Math.ceil(60 / minuteStep) }, (_, i) => ({
        label: pad(i * minuteStep),
        text: pad(i * minuteStep),
        disabled: !inRange(range, time.hour * 60 + i * minuteStep),
      })),
    [minuteStep, range, time.hour],
  )
  const periods = React.useMemo(
    () => [
      {
        label: clock.am,
        text: clock.am,
        disabled: !Array.from({ length: 12 }, (_, h) => h).some(hourAllowed),
      },
      {
        label: clock.pm,
        text: clock.pm,
        disabled: !Array.from({ length: 12 }, (_, h) => h + 12).some(hourAllowed),
      },
    ],
    [clock.am, clock.pm, range, minuteStep],
  )

  const hourIndex = hourCycle === 12 ? time.hour % 12 : time.hour
  const minuteIndex = Math.min(
    minutes.length - 1,
    Math.floor(time.minute / minuteStep),
  )
  const periodIndex = time.hour >= 12 ? 1 : 0

  const commit = (hour: number, minute: number) => {
    // A row outside the range can still be scrolled past; settling on one
    // moves to the nearest allowed time, and the wheels glide there.
    if (range && !inRange(range, hour * 60 + minute)) {
      const t = nearestInRange(range, hour * 60 + minute, minuteStep)
      hour = Math.floor(t / 60)
      minute = t % 60
    }
    const next = formatTime(hour, minute)
    if (next !== value) setValue(next)
  }

  return (
    <div
      role="group"
      aria-disabled={disabled || undefined}
      data-disabled={disabled ? '' : undefined}
      {...props}
      {...stylex.props(styles.wheel, disabled && styles.wheelDisabled, sx)}
    >
      <span aria-hidden {...stylex.props(styles.band)} />
      <WheelColumn
        label="Hour"
        options={hours}
        index={hourIndex}
        disabled={disabled}
        onIndexChange={(i) => {
          const { hour, minute } = timeRef.current
          const next = hourCycle === 12 ? (i % 12) + (hour >= 12 ? 12 : 0) : i
          commit(next, minute)
        }}
      />
      <span aria-hidden {...stylex.props(styles.colon)}>:</span>
      <WheelColumn
        label="Minute"
        options={minutes}
        index={minuteIndex}
        disabled={disabled}
        onIndexChange={(i) => commit(timeRef.current.hour, i * minuteStep)}
      />
      {hourCycle === 12 && (
        <WheelColumn
          label="AM/PM"
          options={periods}
          index={periodIndex}
          disabled={disabled}
          sx={styles.periodColumn}
          onIndexChange={(i) => {
            const { hour, minute } = timeRef.current
            commit((hour % 12) + i * 12, minute)
          }}
        />
      )}
    </div>
  )
}

// One row of the wheel, in px, for the scroll maths: `sizes._16`.
const ROW = 16 * SCALE
// How long a column waits after its last scroll event before it counts as
// settled, where `scrollend` is missing (Safari).
const SETTLE_MS = 120

interface WheelOption {
  label: string
  text: string
  /** Outside `min` and `max`: dimmed, and skipped by keys and notches. */
  disabled?: boolean
}

interface WheelColumnProps {
  label: string
  options: Array<WheelOption>
  index: number
  disabled: boolean
  onIndexChange: (index: number) => void
  sx?: StyleXStyles
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// A mouse wheel moves in notches of 120 (`wheelDeltaY`, or lines in
// Firefox); a trackpad sends small, continuous deltas. Notches step one row
// each, so a wheel feels like a dial; a trackpad scrolls natively and snaps.
function isNotch(event: WheelEvent) {
  if (event.deltaMode !== 0) return true
  const legacy = (event as WheelEvent & { wheelDeltaY?: number }).wheelDeltaY
  return legacy !== undefined && legacy !== 0 && legacy % 120 === 0
}

function WheelColumn({
  label,
  options,
  index,
  disabled,
  onIndexChange,
  sx,
}: WheelColumnProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [live, setLive] = React.useState(index)
  // Bumped when a settle lands on a dimmed row, so the column glides back
  // even if the corrected value keeps its index.
  const [resync, setResync] = React.useState(0)
  const mounted = React.useRef(false)
  const last = options.length - 1

  // Everything the native listeners read, kept current without re-binding.
  const state = React.useRef({
    index,
    last,
    options,
    onIndexChange,
    frame: 0,
    target: null as number | null,
    touching: false,
    timer: 0,
  })
  state.current.index = index
  state.current.last = last
  state.current.options = options
  state.current.onIndexChange = onIndexChange

  const api = React.useMemo(() => {
    const s = state.current
    const clamp = (i: number) => Math.max(0, Math.min(s.last, i))
    const read = () => clamp(Math.round((ref.current?.scrollTop ?? 0) / ROW))
    const commit = (i: number) => {
      if (i === s.index) return
      s.onIndexChange(i)
      if (s.options[i]?.disabled) setResync((n) => n + 1)
    }
    // The nearest allowed row from `from`, moving by `dir`; null past the end.
    const seek = (from: number, dir: number) => {
      for (let i = clamp(from); i >= 0 && i <= s.last; i += dir) {
        if (!s.options[i]?.disabled) return i
      }
      return null
    }
    const stop = () => {
      cancelAnimationFrame(s.frame)
      s.target = null
      if (ref.current) ref.current.style.scrollSnapType = ''
    }
    // Glides to a row on an ease-out curve. A new target mid-glide starts
    // from where the column is, so fast notches chain without a jump. Snap
    // is off while it runs, or the browser would snap every frame.
    const scrollTo = (i: number, animate: boolean) => {
      const el = ref.current
      if (!el) return
      const to = i * ROW
      if (!animate || prefersReducedMotion()) {
        stop()
        el.scrollTop = to
        setLive(i)
        return
      }
      cancelAnimationFrame(s.frame)
      const from = el.scrollTop
      const rows = Math.abs(to - from) / ROW
      if (rows < 0.01) return stop()
      const duration = Math.min(140 + rows * 25, 360)
      const start = performance.now()
      s.target = i
      el.style.scrollSnapType = 'none'
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration)
        const eased = 1 - (1 - t) ** 3
        el.scrollTop = from + (to - from) * eased
        if (t < 1) s.frame = requestAnimationFrame(tick)
        else stop()
      }
      s.frame = requestAnimationFrame(tick)
    }
    const settle = () => {
      window.clearTimeout(s.timer)
      if (s.target === null && !s.touching) commit(read())
    }
    return { clamp, read, commit, seek, stop, scrollTo, settle }
  }, [])

  // Follow the value when it changes from elsewhere: typed in the field, or
  // another column carrying the hour over.
  React.useLayoutEffect(() => {
    const s = state.current
    const first = !mounted.current
    mounted.current = true
    if (s.target === index) return
    if (s.target === null && api.read() === index && !s.touching) {
      setLive(index)
      return
    }
    if (s.touching) return
    // Placed at once on mount; afterwards it glides, so a correction back
    // into the range reads as the wheel settling rather than a jump.
    api.scrollTo(index, !first)
  }, [index, resync, api])

  // Native listeners: `wheel` must be able to cancel, and React's is passive.
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const s = state.current

    const onScroll = () => {
      setLive(api.read())
      if (s.target !== null || s.touching) return
      window.clearTimeout(s.timer)
      s.timer = window.setTimeout(api.settle, SETTLE_MS)
    }
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || !isNotch(event) || event.deltaY === 0) return
      const from = s.target ?? api.read()
      const next = api.seek(from + Math.sign(event.deltaY), Math.sign(event.deltaY))
      // At either end, or the range's, the page scrolls on, as past a list.
      if (next === null || next === from) return
      event.preventDefault()
      api.scrollTo(next, true)
      api.commit(next)
    }
    const onTouchStart = () => {
      s.touching = true
      api.stop()
    }
    const onTouchEnd = () => {
      s.touching = false
      // The flick's momentum keeps scrolling; settle once it stops.
      window.clearTimeout(s.timer)
      s.timer = window.setTimeout(api.settle, SETTLE_MS)
    }
    // A column that was hidden (a closed popup kept mounted) has no layout
    // to scroll; place it again once it has a size.
    const resize = new ResizeObserver(() => {
      if (el.clientHeight > 0 && s.target === null && !s.touching) {
        api.scrollTo(s.index, false)
      }
    })

    el.addEventListener('scroll', onScroll, { passive: true })
    el.addEventListener('scrollend', api.settle)
    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchend', onTouchEnd, { passive: true })
    el.addEventListener('touchcancel', onTouchEnd, { passive: true })
    resize.observe(el)
    return () => {
      el.removeEventListener('scroll', onScroll)
      el.removeEventListener('scrollend', api.settle)
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchend', onTouchEnd)
      el.removeEventListener('touchcancel', onTouchEnd)
      resize.disconnect()
      window.clearTimeout(s.timer)
      cancelAnimationFrame(s.frame)
    }
  }, [api])

  // Keys repeat many times a second, so they jump without a glide.
  const onKeyDown = (event: React.KeyboardEvent) => {
    const from = state.current.target ?? index
    // Where each key aims, and which way to look for an allowed row.
    const steps: Record<string, [number, number]> = {
      ArrowUp: [from - 1, -1],
      ArrowDown: [from + 1, 1],
      PageUp: [from - 5, -1],
      PageDown: [from + 5, 1],
      Home: [0, 1],
      End: [last, -1],
    }
    if (!(event.key in steps)) return
    event.preventDefault()
    const [aim, dir] = steps[event.key]
    const next = api.seek(aim, dir) ?? api.seek(aim, -dir)
    if (next === null) return
    api.scrollTo(next, false)
    api.commit(next)
  }

  const current = options[index]
  return (
    <div {...stylex.props(styles.columnSlot, sx)}>
      <div
        ref={ref}
        role="spinbutton"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={index}
        aria-valuetext={current?.text}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : 0}
        onKeyDown={onKeyDown}
        {...stylex.props(styles.column)}
      >
        {options.map((option, i) => (
          <div
            key={option.label}
            aria-hidden
            data-selected={i === live ? '' : undefined}
            data-disabled={option.disabled ? '' : undefined}
            onClick={() => {
              if (disabled || option.disabled) return
              api.scrollTo(i, true)
              api.commit(i)
            }}
            {...stylex.props(styles.row)}
          >
            {option.label}
          </div>
        ))}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

// Fades the rows above and below the band into the surface, so the columns
// read as drums rather than lists with hard edges.
const FADE =
  'linear-gradient(to bottom, transparent, black 38%, black 62%, transparent)'

const styles = stylex.create({
  root: {
    display: 'inline-flex',
    flexDirection: 'column',
    gap: sizes._3,
    minWidth: 0,
  },
  field: {
    // The trigger sits closer to the edge than text would, as in Date Picker.
    paddingInlineEnd: sizes._2,
  },
  input: {
    display: 'flex',
    alignItems: 'center',
    flexGrow: 1,
    minWidth: 0,
    height: '100%',
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontWeight: fontWeights.normal,
    fontVariantNumeric: 'tabular-nums',
    color: colors.textPrimary,
    outlineStyle: 'none',
    cursor: { default: 'text', '[data-disabled]': 'not-allowed' },
  },
  segment: {
    boxSizing: 'content-box',
    width: '2ch',
    margin: 0,
    paddingInline: sizes._1,
    borderWidth: 0,
    borderRadius: radii._2,
    backgroundColor: {
      default: 'transparent',
      ':focus': colors.bgActive,
    },
    color: { default: colors.textPrimary, '[data-empty]': colors.textQuaternary },
    fontFamily: 'inherit',
    fontSize: 'inherit',
    fontVariantNumeric: 'tabular-nums',
    textAlign: 'center',
    caretColor: 'transparent',
    outlineStyle: 'none',
    cursor: 'inherit',
    '::placeholder': {
      color: colors.textQuaternary,
      opacity: 1,
    },
  },
  period: {
    width: 'auto',
    minWidth: '2ch',
    fieldSizing: 'content',
    marginInlineStart: sizes._1,
  },
  literal: {
    color: colors.textTertiary,
    userSelect: 'none',
  },
  addonButton: {
    color: colors.textTertiary,
    marginInlineStart: 'auto',
  },
  popup: {
    boxSizing: 'border-box',
    maxWidth: 'var(--available-width)',
    maxHeight: 'var(--available-height)',
    padding: sizes._3,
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
  wheel: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    isolation: 'isolate',
    color: colors.textPrimary,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontSize: fontSizes.small,
    lineHeight: lineHeights.tight,
    fontVariantNumeric: 'tabular-nums',
  },
  wheelDisabled: {
    opacity: 0.5,
    pointerEvents: 'none',
  },
  // One band across every column marks the chosen row.
  band: {
    position: 'absolute',
    zIndex: -1,
    insetInline: 0,
    top: `calc(50% - ${sizes._8})`,
    height: sizes._16,
    borderRadius: radii._4,
    backgroundColor: colors.bgHover,
    pointerEvents: 'none',
  },
  colon: {
    color: colors.textTertiary,
    userSelect: 'none',
    // Optically centered between the digits, which sit on the baseline.
    marginBlockStart: `calc(${sizes._1} * -1)`,
  },
  // The column is masked, which would fade a ring drawn on it, so the ring
  // goes on this unmasked slot.
  columnSlot: {
    borderRadius: radii._4,
    outlineStyle: { default: 'none', ':has(:focus-visible)': 'solid' },
    outlineWidth: borders.ring,
    outlineOffset: `calc(${borders.ring} * -1)`,
    outlineColor: colors.focusRing,
  },
  periodColumn: {
    marginInlineStart: sizes._2,
  },
  column: {
    boxSizing: 'border-box',
    width: sizes._24,
    height: sizes._80,
    // Two rows of padding above and below, so the first and last rows can
    // reach the band.
    paddingBlock: sizes._32,
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    scrollSnapType: 'y mandatory',
    scrollbarWidth: 'none',
    touchAction: 'pan-y',
    WebkitTapHighlightColor: 'transparent',
    maskImage: FADE,
    outlineStyle: 'none',
    cursor: 'default',
    userSelect: 'none',
  },
  // Rows change color at once, like menu items: no transition to trail the scroll.
  row: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: sizes._16,
    scrollSnapAlign: 'center',
    whiteSpace: 'nowrap',
    color: {
      default: colors.textTertiary,
      '[data-selected]': colors.textPrimary,
    },
    // Outside min and max: still scrollable past, never settled on.
    opacity: { default: 1, '[data-disabled]': 0.5 },
  },
})

// Touch devices get 16px so iOS does not zoom the page on focus.
const inputSizes = stylex.create({
  sm: { fontSize: { default: fontSizes.mini, [media.coarse]: '16px' } },
  md: { fontSize: { default: fontSizes.small, [media.coarse]: '16px' } },
  lg: { fontSize: { default: fontSizes.regular, [media.coarse]: '16px' } },
})

// A 24px button would fill a 24px field edge to edge; it shrinks to fit.
const addonSizes = stylex.create({
  sm: { width: sizes._10, height: sizes._10 },
  md: {},
  lg: {},
})
