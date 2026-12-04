# Heatmap

> A grid of cells shaded by value. Define both axes yourself, or use the
> calendar, which lays out a year of days as weeks by weekdays.

Source: `src/components/heatmap.tsx`. Requires `ScrollArea`
(`scroll-area.tsx`) and `Tooltip` (`tooltip.tsx`). npm: none beyond the
setup packages. Its own grid behavior; tooltips come from ui-sdk's Tooltip
(`@ui-sdk/react/tooltip`).

## When to use

Activity over time at a glance: contributions per day, deploys by weekday
and hour, incidents per week of a cycle.

Not for: exact values people compare (use `Table` or a chart), a single
trend (a chart reads better), or picking a date (use `Calendar`).

## Good for

- A contribution graph of commits or activity over a year on a profile page.
- Deploys or incidents by weekday and hour in an ops dashboard.
- Bookings by day and time slot in a restaurant or a gym app.
- Habit or workout streaks in a fitness tracker.

## Anatomy

```tsx
<Heatmap>            {/* or <HeatmapCalendar> */}
  <HeatmapGrid />
  <HeatmapLegend />
</Heatmap>
```

With no children, either root renders both parts. Write them out to place
the legend yourself or put something beside it.

## Props

Both roots share the scale props: `max` (default: the largest value; the
value that fills the top step, the steps split 0 to `max` evenly);
`thresholds` (`[number, number, number, number]`: the lowest value of steps
1 to 4, replacing the even split); `color` (`'green'` default, `'neutral'`:
gray to the brand color, for pages where color is kept for status); `size`
(`'sm'` default: 10px squares, dense enough for a year; `'md'`: 16px).
Both take `sx` and need `aria-label` or `aria-labelledby`.

| Part | Description | Props |
|---|---|---|
| `Heatmap` | A grid with axes you define. Renders a `<div>`. | `rows`, `columns` (`Array<{ key, label?, name? }>`: `label` is drawn beside or above; `name` is used in the default cell text; leave labels out so they don’t crowd); `columnGroups` (`Array<{ label?, span }>`: labels over runs of columns); `data` (`Array<{ row, column, value }>`; entries for one cell are summed; cells with none are empty); `label` (`(cell: HeatmapCell) => string`: the tooltip and accessible name; the cell has `row`, `column`, `value`, `level`); `selected` / `defaultSelected` (`{ row, column } \| null`) / `onSelectedChange(cell)`; the scale props. |
| `HeatmapCalendar` | The same grid with a column per week, a row per weekday and months named above. | `data` (`Array<{ date: string \| Date, value }>`: one per day or one per event; strings start with `YYYY-MM-DD`); `endDate` (default today, in the reader’s time zone); `startDate` (default 52 weeks before `endDate`); `weekStartsOn` (`0` Sunday default, `1` Monday); `locale` (`'en-US'`); `label` (`(day: HeatmapCalendarDay) => string`; the day has `date`, `key`, `value`, `level`); `selected` / `defaultSelected` (`'YYYY-MM-DD' \| null`) / `onSelectedChange(date)`; the scale props. |
| `HeatmapGrid` | The cells and their labels in a scroll area. A `<table role="grid">`; `sx` styles the frame. | `sx`. |
| `HeatmapLegend` | The scale from empty to highest, at the end of its row. | `less` (`'Less'`); `more` (`'More'`); `sx`. |

Types: `HeatmapLevel`, `HeatmapAxisItem`, `HeatmapColumnGroup`,
`HeatmapDatum`, `HeatmapCell`, `HeatmapCellKey`, `HeatmapProps`,
`HeatmapCalendarDatum`, `HeatmapCalendarDay`, `HeatmapCalendarProps`,
`HeatmapGridProps`, `HeatmapLegendProps`.

## Examples

```tsx
import { Heatmap } from 'nyctoui/heatmap'

<Heatmap
  aria-label="Deploys by weekday and hour"
  rows={[{ key: 'mon', label: 'Mon', name: 'Monday' }, { key: 'tue', name: 'Tuesday' }]}
  columns={hours.map((hour) => ({ key: String(hour), label: hour % 6 === 0 ? `${hour}:00` : undefined }))}
  data={deploys.map((d) => ({ row: d.weekday, column: String(d.hour), value: 1 }))}
  label={(cell) => `${cell.value} deploys`}
/>
```

A year of activity:

```tsx
import { HeatmapCalendar } from 'nyctoui/heatmap'

<HeatmapCalendar
  aria-label="Contributions in the last year"
  data={days.map((day) => ({ date: day.date, value: day.count }))}
  label={(day) => `${day.value} contributions on ${day.date}`}
/>
```

A quarter starting on Mondays, capped and neutral, with a selection that
filters a list below:

```tsx
const [day, setDay] = React.useState<string | null>(null)

<HeatmapCalendar
  aria-label="Incidents this quarter"
  startDate="2026-10-01"
  endDate="2026-12-31"
  weekStartsOn={1}
  max={10}
  color="neutral"
  data={incidents}
  selected={day}
  onSelectedChange={setDay}
/>
```

Composed, with a note beside the legend:

```tsx
import { HeatmapGrid, HeatmapLegend } from 'nyctoui/heatmap'

<HeatmapCalendar aria-label="Reviews" data={reviews}>
  <HeatmapGrid />
  <div>
    <span>Counts reviews you submitted.</span>
    <HeatmapLegend less="Fewer" more="More" />
  </div>
</HeatmapCalendar>
```

## Behavior and accessibility

- The grid is one Tab stop. Arrow keys move between cells, Home and End go
  to the ends of a row, and Ctrl or ⌘ with them to the first and last cell.
- Hovering, focusing or tapping a cell shows its text in a tooltip; the
  same text is the cell’s accessible name.
- With a selection prop, clicking a cell or pressing Enter picks it;
  picking it again clears it.
- Where the grid doesn’t fit, it scrolls sideways and opens on the last
  columns, while row labels stay put.
- Without `endDate`, the server can’t know the reader’s today, so the
  calendar holds its space hidden until the page loads. Pass `endDate`
  for server-rendered pages that must show at once.

## Styling

- Five steps, from an empty cell to the highest; green by default,
  neutral on request. Cells are 10px (`sm`) or 16px (`md`) squares with
  small radii and a gap of one grid unit.
- Labels are 12px tertiary text.
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do write a `label` that says the value and what it counts.
- Do set `max` or `thresholds` when one outlier would wash out the rest.
- Do give the grid an `aria-label` that says what it counts, such as
  "Deploys by weekday and hour".
- Do show a `HeatmapLegend` so people can read what each shade means.
- Don't rely on color alone for something people must read exactly;
  link to the numbers.
- Don't label every row and column on a dense grid; skip some so the labels
  don’t crowd the cells.
