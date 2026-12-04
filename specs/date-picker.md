# Date Picker

> A date field with a calendar popup. Type a date or pick one, alone or as
> a range.

Source: `src/components/date-picker.tsx`. Requires `Button`
(`button.tsx`), `Calendar` (`calendar.tsx`), `Input` (`input.tsx`) and
`Tooltip` (`tooltip.tsx`). npm: `@tabler/icons-react` (calendar, ×).
Built on ui-sdk's Date Picker (`@ui-sdk/react/date-picker`).

## When to use

A date or a date range in a form or a toolbar: a due date, a report’s
period, check-in and check-out.

Not for: a calendar that should always be visible (use `Calendar`), or
dates far in the past people type faster than they browse (a birthday:
an `Input` with `autoComplete="bday"` is enough).

## Good for

- A due date on a task in a project tool.
- Check-in and check-out on a hotel or rental booking form.
- A report’s date range in an analytics dashboard, with presets like Last 7
  days.
- An appointment date in a clinic’s booking flow.

## Anatomy

```tsx
<DatePicker>
  <DatePickerField>
    <DatePickerInput />
    <DatePickerInput end />
    <DatePickerClear />
    <DatePickerTrigger />
  </DatePickerField>
  <DatePickerHint />
  <DatePickerContent>
    <DatePickerPresets>
      <DatePickerPreset />
    </DatePickerPresets>
    <DatePickerCalendar>
      <CalendarNav />
      <CalendarMonths />
      <CalendarFooter />
    </DatePickerCalendar>
  </DatePickerContent>
</DatePicker>
```

The popup is a `Calendar`: the root takes the same options (`min`,
`unavailable`, `minDays`, …), and `DatePickerCalendar` takes the same
parts. Without children, `DatePickerContent` shows the navigation and the
months.

## Parts and props

Every part takes `sx`.

| Part | Description | Props |
|---|---|---|
| `DatePicker` | Holds the value and the open state, and takes every `Calendar` option. Renders a `<div>`. | `mode` (`'single'` default, `'range'`); `value` / `defaultValue` (`string \| [string, string] \| null`); `onValueChange(value, details)` (picked, typed and committed, cleared, or set by a preset); `calendarSize` (`'md' \| 'lg'`); `months` (1); `min` / `max` / `unavailable` (also invalid when typed); `minDays` / `maxDays` / `allowUnavailable`; `open` / `defaultOpen` / `onOpenChange`; `closeOnSelect` (`true`); `name` / `startName` / `endName` (submit ISO dates); `required` / `disabled` / `readOnly`; `today`; `controller`. |
| `DatePickerField` | The input box around the inputs and buttons; the popup lines up under it. | `size` (`'sm' \| 'md' \| 'lg'`, default `'md'`). |
| `DatePickerInput` | Where a date is typed. Renders an `<input>`. | `end` (holds a range’s end); `placeholder`; name it with `aria-label` or a `Field`. |
| `DatePickerTrigger` | A ghost icon button that opens the popup, named by the chosen date. | |
| `DatePickerClear` | Clears the value and focuses the input; hidden while empty. | `aria-label` (default `'Clear date'`). |
| `DatePickerHint` | Describes the expected format; read with the input. Renders a `<span>`. | `children` (`ReactNode \| (state) => ReactNode`; `state.example` is a date in the locale’s format). |
| `DatePickerContent` | The popup, in the top layer. | `side` (`'bottom'`; flips when it would clip); `align` (`'start'`); `anchor`. |
| `DatePickerCalendar` | Lays out the `Calendar` parts beside presets. | |
| `DatePickerPresets` | A column of presets beside the calendar, with the group role. | `aria-label`. |
| `DatePickerPreset` | Picks its value and closes the popup; shows as selected while it matches. A `<button>`. | `value` (`string \| [string, string]`). |

Also exported: `createDatePickerController` and the types
`DatePickerController`, `DatePickerMode`, `DatePickerValue`,
`DatePickerProps`, `DatePickerFieldProps`.

## Examples

```tsx
import {
  DatePicker, DatePickerContent, DatePickerField, DatePickerInput, DatePickerTrigger,
} from 'nyctoui/date-picker'

<DatePicker defaultValue="2026-12-14">
  <DatePickerField>
    <DatePickerInput aria-label="Due date" />
    <DatePickerTrigger />
  </DatePickerField>
  <DatePickerContent />
</DatePicker>
```

A range with an input for each end. The popup stays open after the start
and closes once the end is picked:

```tsx
import { InputAddon } from 'nyctoui/input'

<DatePicker mode="range" months={2}>
  <DatePickerField>
    <DatePickerInput aria-label="From" placeholder="From" />
    <InputAddon aria-hidden>–</InputAddon>
    <DatePickerInput end aria-label="To" placeholder="To" />
    <DatePickerTrigger />
  </DatePickerField>
  <DatePickerContent />
</DatePicker>
```

Presets. The app works out relative dates; `@ui-sdk/core/date` has the
helpers:

```tsx
import { addDays, startOfMonth } from '@ui-sdk/core/date'
import { CalendarMonths, CalendarNav } from 'nyctoui/calendar'
import { DatePickerCalendar, DatePickerPreset, DatePickerPresets } from 'nyctoui/date-picker'

const presets: Array<[string, [string, string]]> = [
  ['Today', [today, today]],
  ['Last 7 days', [addDays(today, -6), today]],
  ['This month', [startOfMonth(today), today]],
]

<DatePicker mode="range" max={today}>
  <DatePickerField>…</DatePickerField>
  <DatePickerContent>
    <DatePickerPresets aria-label="Presets">
      {presets.map(([label, value]) => (
        <DatePickerPreset key={label} value={value}>{label}</DatePickerPreset>
      ))}
    </DatePickerPresets>
    <DatePickerCalendar>
      <CalendarNav />
      <CalendarMonths />
    </DatePickerCalendar>
  </DatePickerContent>
</DatePicker>
```

A hint and a clear button:

```tsx
import { DatePickerClear, DatePickerHint } from 'nyctoui/date-picker'

<DatePicker defaultValue="2026-12-14">
  <DatePickerField>
    <DatePickerInput aria-label="Start date" />
    <DatePickerClear />
    <DatePickerTrigger />
  </DatePickerField>
  <DatePickerHint>{(state) => `For example, ${state.example}`}</DatePickerHint>
  <DatePickerContent />
</DatePicker>
```

Where typing isn’t needed, put a `Calendar` in a `Popover` behind a
button, and control `open` to close it once a date is picked.

## Behavior and accessibility

- The input reads dates in the locale’s order, ISO dates and month names
  (12/14, Dec 14, 2026-12-14), and formats the date once it is committed
  with Enter or on blur. Text that isn’t a date marks the field invalid
  and keeps the last good value. The value is always an ISO date string.
- Alt+ArrowDown or the trigger opens the popup with focus on the selected
  day; the calendar’s keys work inside it; Escape closes it and returns
  focus.
- The trigger is named by the chosen date, so screen readers hear it.
- On touch screens the inputs’ text is 16px, so iOS doesn’t zoom.

## Styling

- `DatePickerField` is the `Input` box: 24 / 32 / 40px, `radii._4`.
- The popup uses the popup surface, enters from `scale(0.97)` and opacity
  0, and respects reduced motion.
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do give every input a name (`aria-label` or a `Field`), including the
  end input of a range.
- Do add a `DatePickerHint` when the expected format isn’t obvious.
- Do set `min`, `max` and `unavailable` to the dates that make sense, so
  wrong ones can’t be chosen.
- Do add `DatePickerPresets` for ranges people pick again and again, such as
  Last 30 days or This quarter.
- Do add `DatePickerClear` when the date is optional.
- Don't block typing; people type dates faster than they click.
- Don't use a range picker when only one date is needed.
- Don't use a date picker for text that isn’t a calendar date, like a card’s
  expiry month.
- Don't hide the label unless the context makes the date’s purpose obvious.
