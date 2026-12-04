# Calendar

> Month grids for picking a date, several dates or a range, with room for a
> price or a fare under each day.

Source: `src/components/calendar.tsx`. Requires `Button` (`button.tsx`)
and `Tooltip` (`tooltip.tsx`). npm: `@tabler/icons-react` (chevrons). Built
on ui-sdk's Calendar (`@ui-sdk/react/calendar`); date math comes from
`@ui-sdk/core/date`.

## When to use

A date picked from a visible month: a booking, a due date shown inline, a
range of days off, a fare calendar.

Not for: a date field in a form (use `DatePicker`, which opens this in a
popup), dates people know by heart and type (a birthday: use an `Input`),
or showing activity over a year (use `Heatmap`).

## Good for

- A booking page for a hotel or a rental, picking check-in and check-out
  with the nightly price under each day.
- A flight search showing the cheapest fare for each date.
- A time-off request in an HR tool, choosing a range of workdays.
- A scheduling app, picking the day before choosing a time slot.

## Values

Values are ISO date strings such as `2026-12-14`, with no time or time
zone, so no date library is needed. A range is `[start, end]` and several
dates are a sorted array.

## Anatomy

Without children the calendar renders its navigation and a month for each
of `months`. Write the parts out to add a footer or data under each day:

```tsx
<Calendar>
  <CalendarNav />
  <CalendarMonths>
    <CalendarMonth>
      {(cell) => (
        <CalendarDay value={cell.date}>
          {(day) => (
            <>
              {day.label}
              <CalendarDayHint />
            </>
          )}
        </CalendarDay>
      )}
    </CalendarMonth>
  </CalendarMonths>
  <CalendarFooter />
</Calendar>
```

## Parts and props

Every part takes `sx`.

| Part | Description | Props |
|---|---|---|
| `Calendar` | Holds the value and the months shown. Renders a `<div>`. | `mode` (`'single'` default, `'multiple'`, `'range'`); `value` / `defaultValue` (`string \| string[] \| [string, string] \| null`) / `onValueChange(value, details)` (a range changes once both ends are picked); `size` (`'md'`: 32px days; `'lg'`: 40px with room for a hint); `months` (1); `pageBy` (`'month'` default, `'page'`); `month` / `defaultMonth` / `onMonthChange` (like `'2026-12'`); `min` / `max`; `unavailable` (`DateMatchers`: dates, `{ from, to }`, `{ weekday }`, `{ before }`, `{ after }`, a function, or a list); `minDays` / `maxDays` (range length, counting both ends); `allowUnavailable` (a range may hold unavailable days between its ends); `onAnchorChange(anchor, details)`; `fixedWeeks` (always six weeks); `showOutsideDays` (defaults to `fixedWeeks`); `weekStartsOn` (0 = Sunday; defaults to the locale’s); `locale` (defaults to the page’s); `today` (pins today); `disabled` / `readOnly`; `controller`. |
| `CalendarNav` | Previous and Next at the ends of the captions, with a hidden heading that announces the month. | |
| `CalendarHeading` | The visible month caption. Rendered by `CalendarMonth`; use it only in custom layouts. | |
| `CalendarPrevious`, `CalendarNext` | Ghost icon buttons that turn the months, disabled at `min` and `max`. | `aria-label` (default `'Previous month'` / `'Next month'`). |
| `CalendarMonths` | Lays months side by side and stacks them when there isn’t room. | |
| `CalendarMonth` | A month’s caption, weekday names and days. A `<table>` with the grid role. | `offset` (0: which of the months shown); `children` (`(cell) => ReactNode`). |
| `CalendarDay` | A day. A `<td>` with the gridcell role. | `value` (the ISO date, from the cell); `children` (`ReactNode \| (state) => ReactNode`; state has `date`, `label`, `selected`, `disabled`, `unavailable`, `today` and the range flags); `tooltip` (`ReactNode \| (state) => ReactNode`: why the day can’t be picked; return nothing for none). |
| `CalendarDayHint` | Small text under the date, such as a price. Use with `size="lg"`. | `tone` (`'default' \| 'positive'`: positive marks a good value, such as the lowest fare). |
| `CalendarFooter` | A row under the months for a summary and actions. | |

Also exported: `createCalendarController` and the types
`CalendarController`, `CalendarDayState` (also as
`CalendarDayRenderState`), `CalendarGridCell`, `CalendarMode`,
`CalendarValue`, `DateMatchers`, `CalendarSize`, `CalendarProps`,
`CalendarMonthProps`, `CalendarDayProps`, `CalendarDayHintProps`.
`CalendarLayoutProvider`, `useCalendarLayout` and
`CalendarTooltipProvider` are shared with `DatePicker`; don’t use them
directly.

## Examples

```tsx
import { Calendar } from 'nyctoui/calendar'

<Calendar aria-label="Due date" defaultValue="2026-12-14" />
```

A range over two months, turning both at once:

```tsx
<Calendar aria-label="Trip" mode="range" months={2} pageBy="page" defaultValue={['2026-12-14', '2026-12-18']} />
```

Weekends unavailable, inside a window:

```tsx
<Calendar
  aria-label="Delivery date"
  min="2026-12-03"
  max="2027-01-31"
  unavailable={[{ weekday: 0 }, { weekday: 6 }]}
/>
```

Fares under each day, the lowest marked:

```tsx
import {
  Calendar, CalendarDay, CalendarDayHint, CalendarMonth, CalendarMonths, CalendarNav,
} from 'nyctoui/calendar'

<Calendar aria-label="Departure" size="lg" unavailable={{ weekday: 2 }}>
  <CalendarNav />
  <CalendarMonths>
    <CalendarMonth>
      {(cell) => (
        <CalendarDay value={cell.date}>
          {(day) => (
            <>
              {day.label}
              {!day.unavailable && (
                <CalendarDayHint tone={fares[day.date] === lowest ? 'positive' : 'default'}>
                  ${fares[day.date]}
                </CalendarDayHint>
              )}
            </>
          )}
        </CalendarDay>
      )}
    </CalendarMonth>
  </CalendarMonths>
</Calendar>
```

Saying why a day can’t be picked:

```tsx
<CalendarDay
  value={cell.date}
  tooltip={(day) => day.disabled && !day.unavailable && 'Minimum stay 2 nights'}
/>
```

## Behavior and accessibility

- The grid takes one Tab stop. Arrow keys move by day and week, Page Up
  and Page Down by month, Home and End to the week’s ends; Enter or Space
  picks.
- In a range, the first pick sets the start and the range previews up to
  the focused day; Escape drops an unfinished range.
- Days outside `min` / `max` can’t take focus, and the arrows stop at
  their months. Unavailable days can be focused (and are struck through)
  so screen readers still hear them, but can’t be picked.
- A day’s tooltip shows on hover, keyboard focus and tap, since a phone
  has no hover. The calendar shares one tooltip among its days.
- Month and weekday names come from `locale`.

## Styling

- Days are 32px (`md`) or 40px (`lg`) with `radii._4` corners. Selected
  days fill with the brand color in medium weight; a range draws a
  `bgTint` band between its ends, squared where days join. Today carries a
  hairline ring; unavailable days are struck through.
- With `fixedWeeks`, outside days use a quieter color and the height never
  changes as months turn.
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do set `min` and `max` when the valid window is known.
- Do explain disabled days with `tooltip` when the reason isn’t obvious.
- Do use `mode="range"` for anything with a start and an end, such as a stay
  or a leave request, and `minDays` or `maxDays` for length rules.
- Do show two `months` when ranges often cross from one month into the next.
- Don't put more than a short number or word in a `CalendarDayHint`.
- Don't use a calendar for a birth date or any date far from today. Typing
  it is faster; use a date field.
- Don't block out long stretches of days with no reason given. People think
  the calendar is broken.
