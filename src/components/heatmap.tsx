import * as React from 'react'
import {
  Tooltip as UiTooltip,
  TooltipTrigger as UiTooltipTrigger,
  createTooltipController,
} from '@ui-sdk/react/tooltip'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'

import {
  borders,
  colors,
  fontSizes,
  fontWeights,
  fonts,
  heatmap,
  heatmapSize,
  lineHeights,
  media,
  sizes,
} from '../styles/tokens.stylex'
import { scrollAreaRoot } from '../styles/markers.stylex'
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaViewport,
} from './scroll-area'
import { TooltipContent } from './tooltip'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

/* -------------------------------------------------------------------------- */
/* Shared types                                                               */
/* -------------------------------------------------------------------------- */

/** Intensity step: 0 is empty, 4 is the highest. */
export type HeatmapLevel = 0 | 1 | 2 | 3 | 4

/** Props every heatmap shares: how values map to shades, and the root element. */
interface HeatmapScaleProps
  extends WithSx<Omit<React.ComponentProps<'div'>, 'onSelect'>> {
  /**
   * Value that fills a cell to the top step; the steps split 0 to `max`
   * evenly. Defaults to the largest value. Set it lower so one outlier
   * doesn’t wash out every other cell.
   */
  max?: number
  /**
   * The lowest value of steps 1 to 4, e.g. `[1, 3, 6, 10]`. Replaces the even
   * split, for data where most values are small. Values under the first are
   * empty.
   */
  thresholds?: [number, number, number, number]
  /** `green` for activity; `neutral` for a page that keeps color for status. @default 'green' */
  color?: 'green' | 'neutral'
  /**
   * `sm` is a 10px square, dense enough for a year of days. `md` is 16px,
   * for small grids where every row carries a label. @default 'sm'
   */
  size?: 'sm' | 'md'
}

/* -------------------------------------------------------------------------- */
/* Internal model                                                             */
/* -------------------------------------------------------------------------- */

// Both public roots reduce their data to this: a matrix of cells, each with
// an id, a step and its text, plus the labels around it. The grid, the
// keyboard handling and the tooltip only ever see this.
interface ModelCell {
  id: string
  level: HeatmapLevel
  label: string
}

interface Model {
  /** `label` is drawn beside the row; rows without one leave a gap. */
  rows: Array<{ key: string; label?: string }>
  columns: Array<{ key: string; label?: string }>
  columnGroups?: Array<HeatmapColumnGroup>
  /** `cells[row][column]`; `null` where the grid has a hole. */
  cells: Array<Array<ModelCell | null>>
  /** Where the tab stop starts when nothing is selected. */
  initialFocus: string | null
}

interface Selection {
  selected?: string | null
  defaultSelected?: string | null
  onSelectedChange?: (id: string | null) => void
}

interface HeatmapContextValue {
  model: Model
  selectable: boolean
  selected: string | null
  focused: string | null
  /** Stable across renders, so memoized cells skip re-rendering. */
  toggle: (id: string) => void
  setFocused: (id: string) => void
  gridLabel: Pick<React.AriaAttributes, 'aria-label' | 'aria-labelledby'>
}

const HeatmapContext = React.createContext<HeatmapContextValue | null>(null)

function useHeatmapContext(part: string) {
  const context = React.useContext(HeatmapContext)
  if (!context) {
    throw new Error(`${part} must be used inside a Heatmap or HeatmapCalendar`)
  }
  return context
}

function levelOf(
  value: number,
  max: number,
  thresholds: HeatmapScaleProps['thresholds'],
): HeatmapLevel {
  if (thresholds) {
    return thresholds.filter((min) => value >= min).length as HeatmapLevel
  }
  if (value <= 0) return 0
  return Math.min(4, Math.ceil((value / max) * 4)) as HeatmapLevel
}

/** Calls the latest `fn`, through a function whose identity never changes. */
function useStableCallback<Args extends Array<unknown>>(
  fn: (...args: Args) => void,
) {
  const ref = React.useRef(fn)
  React.useLayoutEffect(() => {
    ref.current = fn
  })
  return React.useCallback((...args: Args) => ref.current(...args), [])
}

interface HeatmapRootProps
  extends Omit<HeatmapScaleProps, 'max' | 'thresholds'>,
    Selection {
  model: Model
  /** Lays the grid out but hides it, until the real data is known. */
  pending?: boolean
}

function HeatmapRoot({
  model,
  pending = false,
  color = 'green',
  size = 'sm',
  selected: selectedProp,
  defaultSelected,
  onSelectedChange,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  sx,
  children,
  ...props
}: HeatmapRootProps) {
  const selectable =
    selectedProp !== undefined ||
    defaultSelected !== undefined ||
    onSelectedChange !== undefined
  const [uncontrolled, setUncontrolled] = React.useState(defaultSelected ?? null)
  const selected = selectedProp !== undefined ? selectedProp : uncontrolled
  const toggle = useStableCallback((id: string) => {
    const next = id === selected ? null : id
    if (selectedProp === undefined) setUncontrolled(next)
    onSelectedChange?.(next)
  })

  // One tab stop for the whole grid. It starts on the selected cell, or the
  // model's starting cell, and falls back there if the data drops it.
  const [focusedId, setFocusedId] = React.useState<string | null>(null)
  const ids = React.useMemo(
    () => new Set(model.cells.flat().flatMap((cell) => (cell ? [cell.id] : []))),
    [model],
  )
  const firstId = model.cells.flat().find(Boolean)?.id ?? null
  const focused =
    focusedId !== null && ids.has(focusedId)
      ? focusedId
      : selected !== null && ids.has(selected)
        ? selected
        : model.initialFocus !== null && ids.has(model.initialFocus)
          ? model.initialFocus
          : firstId
  const setFocused = React.useCallback((id: string) => setFocusedId(id), [])

  const context: HeatmapContextValue = {
    model,
    selectable,
    selected,
    focused,
    toggle,
    setFocused,
    gridLabel: { 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledby },
  }

  return (
    <HeatmapContext.Provider value={context}>
      <div
        {...props}
        aria-hidden={pending || undefined}
        {...stylex.props(
          styles.root,
          color === 'neutral' && neutralScale,
          size === 'md' && mediumSize,
          pending && styles.pending,
          sx,
        )}
      >
        {children ?? (
          <>
            <HeatmapGrid />
            <HeatmapLegend />
          </>
        )}
      </div>
    </HeatmapContext.Provider>
  )
}

/* -------------------------------------------------------------------------- */
/* Heatmap                                                                    */
/* -------------------------------------------------------------------------- */

/** One row or column. */
export interface HeatmapAxisItem {
  /** Identifies the row or column in `data` and `selected`. */
  key: string
  /** Drawn beside the row or above the column. Leave it out to skip one, so labels don’t crowd. */
  label?: string
  /** Full name for the default cell text, e.g. “Monday” for “Mon”. Defaults to `label`, then `key`. */
  name?: string
}

/** A label over a run of columns, such as a month over its weeks. */
export interface HeatmapColumnGroup {
  label?: string
  /** How many columns it covers. */
  span: number
}

/** One value. Entries for the same cell are added together. */
export interface HeatmapDatum {
  row: string
  column: string
  value: number
}

/** One cell, as passed to `label`. */
export interface HeatmapCell {
  row: HeatmapAxisItem
  column: HeatmapAxisItem
  /** Sum of the data in the cell; 0 when there is none. */
  value: number
  level: HeatmapLevel
}

/** Which cell is selected: its row and column keys. */
export interface HeatmapCellKey {
  row: string
  column: string
}

export interface HeatmapProps extends HeatmapScaleProps {
  /** Top to bottom. */
  rows: Array<HeatmapAxisItem>
  /** Start to end. */
  columns: Array<HeatmapAxisItem>
  /** Labels over runs of columns, drawn above the column labels. Spans should add up to the column count. */
  columnGroups?: Array<HeatmapColumnGroup>
  /** Values by cell. Cells with no entry are empty. */
  data: Array<HeatmapDatum>
  /**
   * Text for a cell’s tooltip and its accessible name.
   * @default "Monday, 9am: 4"
   */
  label?: (cell: HeatmapCell) => string
  /** Selected cell, or `null`. For controlled use. */
  selected?: HeatmapCellKey | null
  /** Cell selected at first. For uncontrolled use. */
  defaultSelected?: HeatmapCellKey | null
  /**
   * Called when a cell is clicked or picked with Enter or Space; picking the
   * selected cell clears it. Passing this or either selection prop makes
   * cells selectable.
   */
  onSelectedChange?: (cell: HeatmapCellKey | null) => void
}

// Separates row and column keys in a cell id. A control character, so it
// can't turn up in a key by accident.
const SEPARATOR = '\u001f'
const cellId = (row: string, column: string) => `${row}${SEPARATOR}${column}`
const toCellKey = (id: string | null | undefined) => {
  if (id == null) return id
  const [row, column] = id.split(SEPARATOR)
  return { row, column }
}
const fromCellKey = (key: HeatmapCellKey | null | undefined) =>
  key == null ? key : cellId(key.row, key.column)

const nameOf = (item: HeatmapAxisItem) => item.name ?? item.label ?? item.key

/**
 * A grid of cells shaded by value, with rows and columns you define: hours
 * by weekday, services by region, anything with two axes.
 *
 * `<Heatmap rows={…} columns={…} data={…} aria-label="…" />` renders the
 * grid and a legend. Compose `HeatmapGrid` and `HeatmapLegend` inside it to
 * lay them out yourself. For days of the year, use `HeatmapCalendar`.
 */
export function Heatmap({
  rows,
  columns,
  columnGroups,
  data,
  max,
  thresholds,
  label,
  selected,
  defaultSelected,
  onSelectedChange,
  ...props
}: HeatmapProps) {
  const model = React.useMemo<Model>(() => {
    const totals = new Map<string, number>()
    for (const { row, column, value } of data) {
      const id = cellId(row, column)
      totals.set(id, (totals.get(id) ?? 0) + value)
    }
    const top = max ?? Math.max(1, ...totals.values())
    const text =
      label ?? ((cell: HeatmapCell) => `${nameOf(cell.row)}, ${nameOf(cell.column)}: ${cell.value}`)

    return {
      rows,
      columns,
      columnGroups,
      cells: rows.map((row) =>
        columns.map((column) => {
          const id = cellId(row.key, column.key)
          const value = totals.get(id) ?? 0
          const level = levelOf(value, top, thresholds)
          return { id, level, label: text({ row, column, value, level }) }
        }),
      ),
      initialFocus: null,
    }
  }, [rows, columns, columnGroups, data, max, thresholds, label])

  return (
    <HeatmapRoot
      {...props}
      model={model}
      selected={fromCellKey(selected)}
      defaultSelected={fromCellKey(defaultSelected)}
      onSelectedChange={
        onSelectedChange && ((id) => onSelectedChange(toCellKey(id) ?? null))
      }
    />
  )
}

/* -------------------------------------------------------------------------- */
/* HeatmapCalendar                                                            */
/* -------------------------------------------------------------------------- */

/** One entry of calendar input. Entries on the same day are added together. */
export interface HeatmapCalendarDatum {
  /** A `Date`, or a string starting with `YYYY-MM-DD` (an ISO timestamp works). */
  date: string | Date
  value: number
}

/** One day, as passed to `label`. */
export interface HeatmapCalendarDay {
  /** The day, at local midnight. */
  date: Date
  /** The day as `YYYY-MM-DD`, the form `selected` uses. */
  key: string
  /** Sum of the data on that day; 0 when there is none. */
  value: number
  level: HeatmapLevel
}

export interface HeatmapCalendarProps extends HeatmapScaleProps {
  /** Values by day. Days with no entry are empty. */
  data: Array<HeatmapCalendarDatum>
  /**
   * Last day shown. Defaults to today in the reader’s timezone, which a
   * server can’t know, so the grid stays hidden until the page loads.
   */
  endDate?: string | Date
  /** First day shown. Defaults to 52 weeks before `endDate`. */
  startDate?: string | Date
  /** First row of each column: 0 is Sunday, 1 is Monday. @default 0 */
  weekStartsOn?: 0 | 1
  /** Locale for month, weekday and date names. @default 'en-US' */
  locale?: string
  /**
   * Text for a day’s tooltip and its accessible name.
   * @default "4 on Mar 3, 2026", or "No activity on …"
   */
  label?: (day: HeatmapCalendarDay) => string
  /** Selected day as `YYYY-MM-DD`, or `null`. For controlled use. */
  selected?: string | null
  /** Day selected at first. For uncontrolled use. */
  defaultSelected?: string | null
  /**
   * Called when a day is clicked or picked with Enter or Space; picking the
   * selected day clears it. Passing this or either selection prop makes days
   * selectable.
   */
  onSelectedChange?: (date: string | null) => void
}

// Today only changes at midnight, which a long-open page can live with.
const subscribeNothing = () => () => {}
const getToday = () => toDateKey(new Date())
const getNoToday = () => null
// Any fixed day lays out the same grid, give or take a column, so the
// hidden placeholder holds the right space while the real today is unknown.
const PLACEHOLDER_END = '2024-12-31'

/**
 * A heatmap of days, like GitHub’s contribution graph: one column per week,
 * one row per weekday, months named above. Built on the same grid as
 * `Heatmap`, with axes made from dates.
 */
export function HeatmapCalendar({
  data,
  endDate,
  startDate,
  weekStartsOn = 0,
  locale = 'en-US',
  max,
  thresholds,
  label,
  ...props
}: HeatmapCalendarProps) {
  const today = React.useSyncExternalStore(subscribeNothing, getToday, getNoToday)
  const endKey = endDate === undefined ? (today ?? PLACEHOLDER_END) : toDateKey(endDate)
  const startKey = startDate === undefined ? undefined : toDateKey(startDate)

  const model = React.useMemo(() => {
    const end = fromDateKey(endKey)
    const start = startKey ? fromDateKey(startKey) : addDays(end, -7 * 52 + 1)
    return buildCalendar({ data, start, end, max, thresholds, weekStartsOn, locale, label })
  }, [data, endKey, startKey, max, thresholds, weekStartsOn, locale, label])

  return (
    <HeatmapRoot
      {...props}
      model={model}
      pending={endDate === undefined && today === null}
    />
  )
}

// Days are handled as local calendar dates, built from their parts, so a
// daylight-saving change never skips or repeats one.
function addDays(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

function toDateKey(date: string | Date) {
  if (typeof date === 'string') return date.slice(0, 10)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function fromDateKey(key: string) {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function buildCalendar({
  data,
  start,
  end,
  max,
  thresholds,
  weekStartsOn,
  locale,
  label,
}: {
  data: Array<HeatmapCalendarDatum>
  start: Date
  end: Date
  max: number | undefined
  thresholds: HeatmapScaleProps['thresholds']
  weekStartsOn: 0 | 1
  locale: string
  label: HeatmapCalendarProps['label']
}): Model {
  const totals = new Map<string, number>()
  for (const { date, value } of data) {
    const key = toDateKey(date)
    totals.set(key, (totals.get(key) ?? 0) + value)
  }

  const days: Array<{ date: Date; key: string; value: number }> = []
  for (let date = start; date <= end; date = addDays(date, 1)) {
    const key = toDateKey(date)
    days.push({ date, key, value: totals.get(key) ?? 0 })
  }
  const top = max ?? Math.max(1, ...days.map((day) => day.value))

  const dateFormat = new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
  const number = new Intl.NumberFormat(locale)
  const text =
    label ??
    ((day: HeatmapCalendarDay) =>
      `${day.value === 0 ? 'No activity' : number.format(day.value)} on ${dateFormat.format(day.date)}`)

  // Pad the first week back to its first weekday, then fill columns of
  // seven. The padding cells are holes, not empty days.
  const lead = (start.getDay() - weekStartsOn + 7) % 7
  const weekCount = Math.ceil((lead + days.length) / 7)
  const cells: Array<Array<ModelCell | null>> = Array.from({ length: 7 }, () =>
    Array<ModelCell | null>(weekCount).fill(null),
  )
  const weekFirsts: Array<Date | undefined> = []
  days.forEach((day, i) => {
    const slot = lead + i
    const week = Math.floor(slot / 7)
    const level = levelOf(day.value, top, thresholds)
    cells[slot % 7][week] = { id: day.key, level, label: text({ ...day, level }) }
    // The day that names the week's month: the 1st, or the very first day.
    if (i === 0 || day.date.getDate() === 1) weekFirsts[week] ??= day.date
  })

  // A month is named over the first week holding its 1st. A name with under
  // three columns before the next would run into it, so it is left blank.
  const monthName = new Intl.DateTimeFormat(locale, { month: 'short' })
  const starts = weekFirsts.flatMap((date, week) => (date ? [{ week, date }] : []))
  const columnGroups = starts.map((month, i) => {
    const span = (starts[i + 1]?.week ?? weekCount) - month.week
    return { label: span < 3 ? undefined : monthName.format(month.date), span }
  })

  const short = new Intl.DateTimeFormat(locale, { weekday: 'short' })
  // 2024-01-07 was a Sunday.
  const rows = Array.from({ length: 7 }, (_, d) => {
    const date = new Date(2024, 0, 7 + weekStartsOn + d)
    // Every other weekday, as on GitHub, so the labels don't crowd.
    const shown = [1, 3, 5].includes(date.getDay())
    return { key: String(date.getDay()), label: shown ? short.format(date) : undefined }
  })

  return {
    rows,
    columns: Array.from({ length: weekCount }, (_, w) => ({ key: String(w) })),
    columnGroups,
    cells,
    initialFocus: toDateKey(end),
  }
}

/* -------------------------------------------------------------------------- */
/* Grid                                                                       */
/* -------------------------------------------------------------------------- */

/** Props go to the `<table>`; `sx` styles the frame around it and the row labels. */
export type HeatmapGridProps = WithSx<React.ComponentProps<'table'>>

/**
 * The cells, with column labels above and row labels beside them. Scrolls
 * sideways when it doesn’t fit, opening on the last columns. Arrow keys move
 * between cells, Home and End to the ends of a row.
 */
export function HeatmapGrid({ sx, onKeyDown, ...props }: HeatmapGridProps) {
  const { model, selectable, selected, focused, toggle, setFocused, gridLabel } =
    useHeatmapContext('HeatmapGrid')
  const { rows, columns, columnGroups, cells } = model
  const tableRef = React.useRef<HTMLTableElement>(null)
  const viewportRef = React.useRef<HTMLDivElement>(null)
  const [tooltip] = React.useState(() => createTooltipController<string>())
  const baseId = React.useId()

  // Open on the last columns: for a timeline, the latest.
  React.useLayoutEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return
    const rtl = getComputedStyle(viewport).direction === 'rtl'
    viewport.scrollLeft = rtl ? -viewport.scrollWidth : viewport.scrollWidth
  }, [])

  const position = React.useMemo(() => {
    const map = new Map<string, [number, number]>()
    cells.forEach((row, r) =>
      row.forEach((cell, c) => cell && map.set(cell.id, [r, c])),
    )
    return map
  }, [cells])

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTableElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return
    // Read the cell from the focused element, not from state: a held key
    // can fire again before React has rendered the last move.
    const id = (event.target as HTMLElement).dataset.cell
    const from = id === undefined ? undefined : position.get(id)
    if (id === undefined || !from) return
    const [r, c] = from
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl'
    const all = event.ctrlKey || event.metaKey

    let target: ModelCell | null | undefined
    switch (event.key) {
      case 'ArrowUp':
        target = cells[r - 1]?.[c]
        break
      case 'ArrowDown':
        target = cells[r + 1]?.[c]
        break
      case 'ArrowLeft':
        target = cells[r][c + (rtl ? 1 : -1)]
        break
      case 'ArrowRight':
        target = cells[r][c + (rtl ? -1 : 1)]
        break
      case 'Home':
        target = (all ? cells.flat() : cells[r]).find(Boolean)
        break
      case 'End':
        target = [...(all ? cells.flat() : cells[r])].reverse().find(Boolean)
        break
      case 'Enter':
      case ' ':
        if (!selectable) return
        event.preventDefault()
        toggle(id)
        return
      default:
        return
    }
    event.preventDefault()
    if (!target) return
    setFocused(target.id)
    tableRef.current
      ?.querySelector<HTMLElement>(`[data-cell="${CSS.escape(target.id)}"]`)
      ?.focus()
  }

  const showRowLabels = rows.some((row) => row.label)
  const showColumnLabels = columns.some((column) => column.label)
  const headerRows = (Number(Boolean(columnGroups)) + Number(showColumnLabels)) as 0 | 1 | 2

  return (
    <div {...stylex.props(styles.frame, sx)}>
      {/* Outside the scroll area, so the labels stay put as columns scroll.
          For the eye only: each cell's name already says where it is. */}
      {showRowLabels && (
        <div aria-hidden {...stylex.props(styles.rowLabels, headerOffset[headerRows])}>
          {rows.map((row) => (
            <span key={row.key} {...stylex.props(styles.rowLabel)}>
              {row.label}
            </span>
          ))}
        </div>
      )}
      <ScrollArea sx={styles.scrollArea}>
        <ScrollAreaViewport ref={viewportRef} tabIndex={-1}>
          <ScrollAreaContent sx={styles.scrollContent}>
            <table
              role="grid"
              {...gridLabel}
              {...props}
              ref={tableRef}
              onKeyDown={handleKeyDown}
              {...stylex.props(styles.table)}
            >
              {/* Hidden from screen readers for the same reason: read out,
                  the headers would repeat on every move. */}
              {headerRows > 0 && (
                <thead aria-hidden>
                  {columnGroups && (
                    <tr>
                      {columnGroups.map((group, i) => (
                        <th key={i} colSpan={group.span} {...stylex.props(styles.columnLabel)}>
                          <span {...stylex.props(styles.columnText)}>{group.label}</span>
                        </th>
                      ))}
                    </tr>
                  )}
                  {showColumnLabels && (
                    <tr>
                      {columns.map((column) => (
                        <th key={column.key} {...stylex.props(styles.columnLabel)}>
                          <span {...stylex.props(styles.columnText)}>{column.label}</span>
                        </th>
                      ))}
                    </tr>
                  )}
                </thead>
              )}
              <tbody>
                {cells.map((row, r) => (
                  <tr key={rows[r]?.key ?? r} {...stylex.props(styles.row)}>
                    {row.map((cell, c) =>
                      cell ? (
                        <HeatmapCellView
                          key={cell.id}
                          id={cell.id}
                          triggerId={`${baseId}-${r}-${c}`}
                          level={cell.level}
                          label={cell.label}
                          tabbable={cell.id === focused}
                          selectable={selectable}
                          selected={cell.id === selected}
                          tooltip={tooltip}
                          onToggle={toggle}
                          onFocusCell={setFocused}
                        />
                      ) : (
                        <td key={c} aria-hidden {...stylex.props(styles.hole)} />
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollAreaContent>
        </ScrollAreaViewport>
        <ScrollAreaScrollbar orientation="horizontal" />
      </ScrollArea>

      {/* One tooltip for every cell: each hands it its text. */}
      <UiTooltip controller={tooltip} delay={300} closeOnPress={false}>
        <TooltipContent>{(state) => String(state.payload ?? '')}</TooltipContent>
      </UiTooltip>
    </div>
  )
}

interface HeatmapCellViewProps {
  id: string
  triggerId: string
  level: HeatmapLevel
  label: string
  tabbable: boolean
  selectable: boolean
  selected: boolean
  tooltip: ReturnType<typeof createTooltipController<string>>
  onToggle: (id: string) => void
  onFocusCell: (id: string) => void
}

// Memoized on plain values, so moving focus or selection re-renders the two
// cells that changed rather than every cell in the grid.
const HeatmapCellView = React.memo(function HeatmapCellView({
  id,
  triggerId,
  level,
  label,
  tabbable,
  selectable,
  selected,
  tooltip,
  onToggle,
  onFocusCell,
}: HeatmapCellViewProps) {
  return (
    <UiTooltipTrigger
      id={triggerId}
      controller={tooltip}
      payload={label}
      render={<td />}
      data-cell={id}
      data-level={level}
      data-selected={selected ? '' : undefined}
      aria-label={label}
      aria-selected={selectable ? selected : undefined}
      tabIndex={tabbable ? 0 : -1}
      onFocus={() => onFocusCell(id)}
      onClick={selectable ? () => onToggle(id) : undefined}
      // Tooltips don't open on touch, which would leave a phone with no way
      // to read a value. A tap opens this one by hand.
      onPointerUp={(event: React.PointerEvent<HTMLElement>) => {
        if (event.pointerType === 'touch') {
          void tooltip.open({ payload: label, anchor: event.currentTarget })
        }
      }}
      {...stylex.props(styles.swatch, levelStyles[level], styles.cell)}
    />
  )
})

/* -------------------------------------------------------------------------- */
/* Legend                                                                     */
/* -------------------------------------------------------------------------- */

export interface HeatmapLegendProps
  extends WithSx<Omit<React.ComponentProps<'div'>, 'children'>> {
  /** Text before the scale. @default 'Less' */
  less?: React.ReactNode
  /** Text after the scale. @default 'More' */
  more?: React.ReactNode
}

const LEVELS: Array<HeatmapLevel> = [0, 1, 2, 3, 4]

/** The scale from empty to highest, between “Less” and “More”. Sits at the end of its row. */
export function HeatmapLegend({
  less = 'Less',
  more = 'More',
  sx,
  ...props
}: HeatmapLegendProps) {
  useHeatmapContext('HeatmapLegend')
  return (
    <div {...props} {...stylex.props(styles.legend, sx)}>
      <span>{less}</span>
      <span aria-hidden {...stylex.props(styles.legendScale)}>
        {LEVELS.map((level) => (
          <span key={level} {...stylex.props(styles.swatch, levelStyles[level])} />
        ))}
      </span>
      <span>{more}</span>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

// Square size, gap and corner come from `heatmapSize` vars, so `size` can swap
// them in one place.
const CELL = heatmapSize.cell
const GAP = heatmapSize.gap
// Height of one row of column labels.
const LABEL_ROW = sizes._8
// Room around the grid for a cell's focus ring, which the scroll area would
// otherwise clip. Taken back with a negative margin so the grid stays flush.
const RING_ROOM = sizes._2

const mediumSize = stylex.createTheme(heatmapSize, {
  cell: sizes._8,
  gap: sizes._2,
  radius: sizes._2,
})

// The neutral steps live in tokens so a tint can turn them with the rest of
// the palette; the top step is the brand fill.
const neutralScale = stylex.createTheme(heatmap, {
  level1: heatmap.neutral1,
  level2: heatmap.neutral2,
  level3: heatmap.neutral3,
  level4: colors.brandBg,
})

const levelStyles = stylex.create({
  0: { backgroundColor: heatmap.empty },
  1: { backgroundColor: heatmap.level1 },
  2: { backgroundColor: heatmap.level2 },
  3: { backgroundColor: heatmap.level3 },
  4: { backgroundColor: heatmap.level4 },
})

// Row labels start below however many rows of column labels there are.
const headerOffset = stylex.create({
  0: { paddingBlockStart: 0 },
  1: { paddingBlockStart: `calc(${LABEL_ROW} + ${GAP})` },
  2: { paddingBlockStart: `calc(2 * (${LABEL_ROW} + ${GAP}))` },
})

const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: sizes._4,
    // As wide as the grid, so the legend lines up with its end.
    width: 'fit-content',
    maxWidth: '100%',
    minWidth: 0,
    color: colors.textTertiary,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontSize: fontSizes.mini,
    fontWeight: fontWeights.normal,
  },
  pending: {
    visibility: 'hidden',
  },
  frame: {
    display: 'flex',
    minWidth: 0,
  },
  rowLabels: {
    display: 'flex',
    flexDirection: 'column',
    flexShrink: 0,
    gap: GAP,
    paddingInlineEnd: sizes._3,
  },
  rowLabel: {
    height: CELL,
    lineHeight: CELL,
    whiteSpace: 'nowrap',
  },
  scrollArea: {
    flexGrow: 1,
    margin: `calc(${RING_ROOM} * -1)`,
  },
  scrollContent: {
    padding: RING_ROOM,
    // Room under the last row for the scrollbar, only when it is there.
    paddingBlockEnd: {
      default: RING_ROOM,
      [stylex.when.ancestor(
        ':has(> [data-orientation="horizontal"])',
        scrollAreaRoot,
      )]: `calc(${RING_ROOM} + ${sizes._5})`,
    },
  },
  table: {
    borderCollapse: 'separate',
    borderSpacing: GAP,
    // The spacing also runs round the outside; this takes it back.
    margin: `calc(-1 * ${GAP})`,
    userSelect: 'none',
  },
  columnLabel: {
    height: LABEL_ROW,
    padding: 0,
    fontWeight: fontWeights.normal,
    lineHeight: lineHeights.none,
    verticalAlign: 'top',
    textAlign: 'start',
  },
  // No width of its own, so a label longer than its column runs on past it
  // instead of widening the column.
  columnText: {
    display: 'block',
    width: 0,
    overflow: 'visible',
    whiteSpace: 'nowrap',
  },
  row: {
    height: CELL,
  },
  hole: {
    width: CELL,
    height: CELL,
    padding: 0,
  },
  // A hairline inside every square keeps empty cells visible on any surface
  // and the edges crisp where two steps of the scale meet.
  swatch: {
    display: 'block',
    boxSizing: 'border-box',
    width: CELL,
    height: CELL,
    borderRadius: heatmapSize.radius,
    boxShadow: `inset 0 0 0 1px ${colors.borderTranslucent}`,
  },
  // Like list rows, a cell reacts at once, with no transition.
  cell: {
    display: 'table-cell',
    minWidth: CELL,
    padding: 0,
    cursor: 'default',
    boxShadow: {
      default: `inset 0 0 0 1px ${colors.borderTranslucent}`,
      ':hover': {
        default: null,
        [media.hover]: `inset 0 0 0 1px ${colors.textTertiary}`,
      },
      // Restated under the hover query, whose doubled class would otherwise
      // outrank the press while the pointer is over the control.
      ':active': { default: `inset 0 0 0 1px ${colors.textSecondary}`, [media.hover]: `inset 0 0 0 1px ${colors.textSecondary}` },
    },
    outlineStyle: {
      default: 'none',
      '[data-selected]': 'solid',
      ':focus-visible': 'solid',
    },
    outlineWidth: { default: borders.hairline, ':focus-visible': borders.ring },
    outlineOffset: borders.hairline,
    outlineColor: {
      default: colors.textPrimary,
      ':focus-visible': colors.focusRing,
    },
  },
  legend: {
    display: 'flex',
    alignItems: 'center',
    gap: sizes._3,
    // Pushed to the end of whatever row or column it sits in.
    marginInlineStart: 'auto',
    lineHeight: lineHeights.snug,
    whiteSpace: 'nowrap',
  },
  legendScale: {
    display: 'flex',
    gap: GAP,
  },
})
