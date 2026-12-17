# Time Picker

> A time field with a wheel popup. Type the time, or scroll, flick or tap
> the hour and minute into place.

Source: `src/components/time-picker.tsx`. Requires `Button`
(`button.tsx`) and `Input` (`input.tsx`). npm: `@tabler/icons-react`
(clock). Built on ui-sdk's Time Input (`@ui-sdk/react/time-input`) and
Popover (`@ui-sdk/react/popover`).

## When to use

A time of day in a form or a setting: a meeting’s start, quiet hours, a
pickup slot, an alarm.

Not for: a duration (1 h 30 min), or a short list of free slots (show the
slots as buttons or a `Select`).

## Good for

- A meeting’s start time in a calendar or booking app, beside a Date
  Picker.
- Quiet hours or a daily digest time in notification settings.
- A pickup or delivery slot on a quarter-hour grid in a shop’s checkout.
- An alarm or reminder in a mobile web app, with the wheel always open.

## Anatomy

```tsx
<TimePicker>
  <TimePickerField>
    <TimePickerInput />
    <TimePickerTrigger />
  </TimePickerField>
  <TimePickerContent>
    <TimePickerWheel />
  </TimePickerContent>
</TimePicker>
```

Without children, `TimePickerContent` renders a `TimePickerWheel`.
`TimePickerWheel` also works on its own, outside a `TimePicker`.

## Parts and props

Every part takes `sx`.

| Part | Description | Props |
|---|---|---|
| `TimePicker` | Holds the value, the clock and the popup’s open state. Renders a `<div>`. | `value` / `defaultValue` (`string \| null`, `"HH:mm"`); `onValueChange(value)`; `hourCycle` (`12 \| 24`, default the locale’s); `minuteStep` (1); `min` / `max` (`"09:00"`; rows outside are dimmed, a `max` before `min` runs overnight); `locale`; `disabled`; `open` / `defaultOpen` / `onOpenChange`. |
| `TimePickerField` | The input box around the input and the trigger; the popup lines up under it. | `size` (`'sm' \| 'md' \| 'lg'`, default `'md'`). |
| `TimePickerInput` | Where the time is typed, one segment per part (ui-sdk Time Input). A group of spinbuttons. | `name` / `form` / `required` (submits `"HH:mm"`); `min` / `max` (default the picker’s; invalid outside); `readOnly`; name it with `aria-label` or a `Field`. |
| `TimePickerTrigger` | A ghost icon button that opens the wheels. | `aria-label` (default `'Choose time'`). |
| `TimePickerContent` | The popup, in the top layer, with the hour wheel in focus. | `side` (`'bottom'`); `align` (`'start'`); `anchor`. |
| `TimePickerWheel` | Hour, minute and, on a 12-hour clock, AM/PM columns under one band. Inside a `TimePicker` it drives the picker. A `<div>` with the group role. | `value` / `defaultValue` / `onValueChange` (on its own); `hourCycle`; `minuteStep`; `min` / `max`; `locale`; `disabled`; `aria-label`. |

Also exported: the types `TimePickerHourCycle`, `TimePickerProps`,
`TimePickerFieldProps`, `TimePickerInputProps`, `TimePickerWheelProps`.

## Examples

```tsx
import {
  TimePicker, TimePickerContent, TimePickerField, TimePickerInput, TimePickerTrigger,
} from 'nyctoui/time-picker'

<TimePicker defaultValue="09:30">
  <TimePickerField>
    <TimePickerInput aria-label="Meeting time" />
    <TimePickerTrigger />
  </TimePickerField>
  <TimePickerContent />
</TimePicker>
```

Quarter hours only:

```tsx
<TimePicker value={time} onValueChange={setTime} minuteStep={15}>…</TimePicker>
```

A pickup window. Rows outside it are dimmed:

```tsx
<TimePicker defaultValue="16:45" min="09:00" max="17:30" minuteStep={15}>…</TimePicker>
```

With a Date Picker. Join the two values when the form submits
(`${date}T${time}`):

```tsx
<DatePicker defaultValue="2026-12-18" name="date">…</DatePicker>
<TimePicker defaultValue="14:30" minuteStep={5}>
  <TimePickerField>
    <TimePickerInput aria-label="Time" name="time" />
    <TimePickerTrigger />
  </TimePickerField>
  <TimePickerContent />
</TimePicker>
```

A calendar and a wheel in one popup. A popover caps its width, so let it
widen, and let the wheel wrap under the month on a phone:

```tsx
import { Calendar } from 'nyctoui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from 'nyctoui/popover'
import { TimePickerWheel } from 'nyctoui/time-picker'

<Popover>
  <PopoverTrigger render={<Button />}>Schedule send</PopoverTrigger>
  <PopoverContent align="center" sx={styles.popup /* maxWidth: var(--available-width) */}>
    <div {...stylex.props(styles.row) /* flex, wrap, centered */}>
      <Calendar aria-label="Send date" value={date} onValueChange={setDate} />
      <TimePickerWheel aria-label="Send time" value={time} onValueChange={setTime} />
    </div>
  </PopoverContent>
</Popover>
```

## Behavior and accessibility

- The value is a 24-hour `"HH:mm"` string on either clock, like a native
  time input’s.
- Typing: click the hour and type `930`, then `p`; the arrow keys step the
  part in focus.
- The wheels scroll natively with scroll snap, so a touch flick keeps its
  momentum and settles on a row; nothing commits while a finger is down.
  Each notch of a mouse wheel moves one row on a short ease-out glide that
  chains when notches come quickly; a trackpad scrolls freely and snaps.
  Tapping a row glides to it.
- Each column is a spinbutton named Hour, Minute or AM/PM. Arrow keys,
  Page Up and Down (5 rows), Home and End step it at once, with no glide.
- With `min` and `max`, rows outside the range are dimmed (opacity 0.5).
  The wheels scroll past them but don’t stop there: settling on one glides
  to the nearest allowed time, and keys, wheel notches and taps skip them.
  A typed time outside the range marks the field invalid.
- A time between minute steps still counts; the wheel shows the step
  before it until a column moves.
- On touch screens the input’s text is 16px, so iOS doesn’t zoom.

## Styling

- `TimePickerField` is the `Input` box: 24 / 32 / 40px, `radii._4`.
- Rows are `sizes._16` (32px), five visible; one `bgHover` band marks the
  chosen row and the rows above and below fade out with a mask. Rows change
  color at once, like menu items.
- The popup uses the popup surface, enters from `scale(0.97)` and opacity
  0, and respects reduced motion (the wheel glide turns into a jump too).
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do let people type the time as well; typing `930p` is faster than
  scrolling when they know it.
- Do set `minuteStep` when only some minutes make sense, such as 15 for
  appointments.
- Do leave `hourCycle` to the locale unless the product has one clock
  everywhere.
- Do pair it with a Date Picker for a date and a time.
- Don't use it for a duration. A time picker is a time of day.
- Don't offer every minute when only a few slots are free; list those
  slots instead.
- Don't hide the label unless the context makes the time’s purpose obvious.
