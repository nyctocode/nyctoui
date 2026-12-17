import * as React from 'react'
import { ScrollArea as UiScrollArea } from '@ui-sdk/react/scroll-area'
import { renderElement, type PartProps } from '@ui-sdk/react/primitive'
import { IconArrowDown, IconArrowUp } from '@tabler/icons-react'
import * as stylex from '@stylexjs/stylex'
import type { StyleXStyles } from '@stylexjs/stylex'
import type {
  CellData,
  RowData,
  TableFeatures,
} from '@tanstack/react-table'

import {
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
  table as tableVars,
} from '../styles/tokens.stylex'
import { scrollAreaRoot, tableRow, tableViewport } from '../styles/markers.stylex'
import {
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaViewport,
} from './scroll-area'

type WithSx<Props> = Omit<Props, 'className' | 'style'> & {
  /** StyleX styles merged after the built-in ones. */
  sx?: StyleXStyles
}

export type TableDensity = 'compact' | 'regular' | 'comfortable'
export type TableAlign = 'start' | 'center' | 'end'
export type TableSortDirection = 'asc' | 'desc' | false

// Lets a TanStack column carry its alignment and whether it takes up the
// table's spare width, so `columnProps` can read both.
declare module '@tanstack/react-table' {
  interface ColumnMeta<
    in out TFeatures extends TableFeatures,
    in out TData extends RowData,
    TValue extends CellData = CellData,
  > {
    /** Aligns the column's header and cells. Numbers read best at `end`. */
    align?: TableAlign
    /**
     * Gives the column no fixed width, so it takes whatever the other
     * columns leave. Use it on one wide text column of a sized table.
     */
    grow?: boolean
  }
}

/* -------------------------------------------------------------------------- */
/* Context                                                                    */
/* -------------------------------------------------------------------------- */

type Section = 'head' | 'body' | 'foot'

const SectionContext = React.createContext<{ section: Section; sticky: boolean }>(
  { section: 'body', sticky: false },
)

interface RowState {
  pinned: 'top' | 'bottom' | false
  pinOffset: number
}

const RowContext = React.createContext<RowState>({ pinned: false, pinOffset: 0 })

const HeadContext = React.createContext<{ sort: TableSortDirection | undefined }>({
  sort: undefined,
})

/* -------------------------------------------------------------------------- */
/* Container, viewport and toolbar                                            */
/* -------------------------------------------------------------------------- */

/**
 * The card a table sits in: surface, ring and rounded corners. Holds an
 * optional `TableToolbar` above and below a `TableViewport`. A `<div>` by
 * default.
 */
export function TableContainer({ render, sx, ...props }: WithSx<PartProps<'div'>>) {
  return renderElement(
    'div',
    { ...props, ...stylex.props(styles.container, sx) },
    render,
  )
}

export interface TableViewportProps
  extends WithSx<React.ComponentProps<typeof UiScrollArea>> {
  /**
   * The element that scrolls, for a virtualizer or for scrolling a row into
   * view. `ref` reaches the outer frame instead.
   */
  viewportRef?: React.Ref<HTMLDivElement>
}

/**
 * Scrolls the table both ways with thin overlay scrollbars. The header
 * sticks to its top and pinned columns to its sides. It grows with its rows;
 * give it a `maxHeight` (or a `height` inside a sized layout) through `sx` to
 * scroll vertically.
 */
export function TableViewport({
  viewportRef,
  sx,
  children,
  ...props
}: TableViewportProps) {
  return (
    <UiScrollArea
      type="hover"
      {...props}
      {...stylex.props(styles.viewport, scrollAreaRoot, tableViewport, sx)}
    >
      {/* No edge fade: it would wash out the sticky header and pinned columns. */}
      <ScrollAreaViewport ref={viewportRef} fade={false} sx={styles.scroller}>
        <ScrollAreaContent>{children}</ScrollAreaContent>
      </ScrollAreaViewport>
      <ScrollAreaScrollbar orientation="vertical" sx={styles.scrollbarY} />
      <ScrollAreaScrollbar orientation="horizontal" />
    </UiScrollArea>
  )
}

/**
 * A row of controls above or below the table: search, filters, a count, page
 * buttons. Draws a divider on the side that touches the table and wraps on
 * narrow screens. A `<div>` by default.
 */
export function TableToolbar({ render, sx, ...props }: WithSx<PartProps<'div'>>) {
  return renderElement(
    'div',
    { ...props, ...stylex.props(styles.toolbar, sx) },
    render,
  )
}

/** Quiet 12px text for a toolbar, such as “24 of 132”. A `<span>` by default. */
export function TableToolbarText({
  render,
  sx,
  ...props
}: WithSx<PartProps<'span'>>) {
  return renderElement(
    'span',
    { ...props, ...stylex.props(styles.toolbarText, sx) },
    render,
  )
}

/* -------------------------------------------------------------------------- */
/* Table and sections                                                         */
/* -------------------------------------------------------------------------- */

export interface TableProps extends WithSx<React.ComponentProps<'table'>> {
  /**
   * Row height: 32, 40 or 48px. Every row is exactly this tall, so content
   * stays on one line and truncates.
   * @default 'regular'
   */
  density?: TableDensity
  /**
   * Total width in px, for tables whose columns have fixed widths, such as
   * TanStack's `table.getTotalSize()`. Switches to a fixed layout so cells
   * keep their widths and truncate; the table still fills its container.
   * Leave it out to size columns to their content.
   */
  width?: number
}

/**
 * The `<table>`. Lives in a `TableViewport` for scrolling; works on its own
 * for a short, static table.
 */
export function Table({ density = 'regular', width, sx, ...props }: TableProps) {
  return (
    <table
      {...props}
      {...stylex.props(
        styles.table,
        densities[density],
        width != null && styles.fixed(width),
        sx,
      )}
    />
  )
}

export interface TableHeaderProps extends WithSx<React.ComponentProps<'thead'>> {
  /**
   * Keeps the header in view while the viewport scrolls.
   * @default true
   */
  sticky?: boolean
}

/** The `<thead>`. Its rows hold `TableHead` cells. */
export function TableHeader({ sticky = true, sx, ...props }: TableHeaderProps) {
  const value = React.useMemo(() => ({ section: 'head' as const, sticky }), [sticky])
  return (
    <SectionContext value={value}>
      <thead {...props} {...stylex.props(sx)} />
    </SectionContext>
  )
}

const bodySection = { section: 'body' as const, sticky: false }
const footSection = { section: 'foot' as const, sticky: false }

/** The `<tbody>`. Holds `TableRow`s, or a `TableEmpty` when there are none. */
export function TableBody({ sx, ...props }: WithSx<React.ComponentProps<'tbody'>>) {
  return (
    <SectionContext value={bodySection}>
      <tbody {...props} {...stylex.props(sx)} />
    </SectionContext>
  )
}

/** The `<tfoot>`, for totals. Its text is medium weight. */
export function TableFooter({ sx, ...props }: WithSx<React.ComponentProps<'tfoot'>>) {
  return (
    <SectionContext value={footSection}>
      <tfoot {...props} {...stylex.props(sx)} />
    </SectionContext>
  )
}

/* -------------------------------------------------------------------------- */
/* Row                                                                        */
/* -------------------------------------------------------------------------- */

export interface TableRowProps extends WithSx<React.ComponentProps<'tr'>> {
  /** Tints the row and sets `data-selected`, for a checked row. */
  selected?: boolean
  /**
   * Sticks the row to the top (under the header) or the bottom of the
   * viewport while the rest scroll past.
   */
  pinned?: 'top' | 'bottom' | false
  /**
   * How many pinned rows sit between this one and its edge, so stacked
   * pinned rows don’t overlap. TanStack’s `row.getPinnedIndex()` for top
   * rows; count from the end for bottom rows.
   * @default 0
   */
  pinOffset?: number
}

/**
 * A `<tr>`. Body rows highlight on hover; `selected` tints them.
 */
export function TableRow({
  selected = false,
  pinned = false,
  pinOffset = 0,
  sx,
  ...props
}: TableRowProps) {
  const value = React.useMemo(() => ({ pinned, pinOffset }), [pinned, pinOffset])
  return (
    <RowContext value={value}>
      <tr
        data-selected={selected ? '' : undefined}
        data-pinned={pinned || undefined}
        {...props}
        {...stylex.props(tableRow, sx)}
      />
    </RowContext>
  )
}

/* -------------------------------------------------------------------------- */
/* Cells                                                                      */
/* -------------------------------------------------------------------------- */

interface ColumnLayoutProps {
  /** Text alignment. Use `end` for numbers. @default 'start' */
  align?: TableAlign
  /** Width in px. Holds exactly in a table with a `width`. */
  width?: number
  /** Sticks the cell to the inline start or end while the table scrolls sideways. */
  pinned?: 'start' | 'end' | false
  /**
   * Distance in px from the pinned edge: the widths of the pinned columns
   * before it (start) or after it (end).
   * @default 0
   */
  offset?: number
  /**
   * Marks the pinned column next to the scrolling ones. It shows a divider
   * and shadow while content scrolls under it.
   */
  edge?: boolean
}

export interface TableHeadProps
  extends WithSx<Omit<React.ComponentProps<'th'>, 'align'>>,
    ColumnLayoutProps {
  /**
   * The column’s current sort. Sets `aria-sort` and the arrow of a
   * `TableHeadButton` inside. Leave it out on columns that don’t sort.
   */
  sort?: TableSortDirection
}

/**
 * A header cell, `<th scope="col">`. Small, medium-weight, muted text. Put a
 * `TableHeadButton` inside for a sortable column or a column menu.
 */
export function TableHead({
  align = 'start',
  width,
  pinned = false,
  offset = 0,
  edge = false,
  sort,
  sx,
  children,
  ...props
}: TableHeadProps) {
  const { sticky } = React.use(SectionContext)
  const ariaSort =
    sort === undefined
      ? undefined
      : sort === 'asc'
        ? 'ascending'
        : sort === 'desc'
          ? 'descending'
          : 'none'
  const value = React.useMemo(() => ({ sort }), [sort])

  return (
    <th
      scope="col"
      aria-sort={ariaSort}
      {...props}
      {...stylex.props(
        styles.cell,
        styles.head,
        alignStyles[align],
        width != null && styles.width(width),
        sticky && styles.stickyHead,
        pinned === 'start' && styles.pinStart(offset),
        pinned === 'end' && styles.pinEnd(offset),
        edge && pinned === 'start' && styles.edgeStart,
        edge && pinned === 'end' && styles.edgeEnd,
        styles.layer((sticky ? HEAD : 0) + (pinned ? PINNED_COLUMN : 0)),
        sx,
      )}
    >
      <HeadContext value={value}>{children}</HeadContext>
    </th>
  )
}

export type TableCellProps = WithSx<Omit<React.ComponentProps<'td'>, 'align'>> &
  ColumnLayoutProps

/**
 * A body or footer cell, `<td>`. Stays on one line; text that doesn’t fit
 * truncates in a table with a `width`.
 */
export function TableCell({
  align = 'start',
  width,
  pinned = false,
  offset = 0,
  edge = false,
  sx,
  ...props
}: TableCellProps) {
  const { section } = React.use(SectionContext)
  const row = React.use(RowContext)
  const body = section === 'body'

  return (
    <td
      {...props}
      {...stylex.props(
        styles.cell,
        body ? styles.body : styles.foot,
        alignStyles[align],
        width != null && styles.width(width),
        row.pinned === 'top' && styles.pinTop(row.pinOffset),
        row.pinned === 'bottom' && styles.pinBottom(row.pinOffset),
        pinned === 'start' && styles.pinStart(offset),
        pinned === 'end' && styles.pinEnd(offset),
        edge && pinned === 'start' && styles.edgeStart,
        edge && pinned === 'end' && styles.edgeEnd,
        styles.layer((row.pinned ? PINNED_ROW : 0) + (pinned ? PINNED_COLUMN : 0)),
        sx,
      )}
    />
  )
}

/**
 * Takes the place of the rows when there are none: one full-width cell with
 * centered, muted text. A `<tr>`.
 */
export function TableEmpty({
  colSpan,
  sx,
  children,
  ...props
}: WithSx<React.ComponentProps<'tr'>> & {
  /** The number of columns, so the cell spans them all. */
  colSpan: number
}) {
  return (
    <tr {...props}>
      <td colSpan={colSpan} {...stylex.props(styles.empty, sx)}>
        {children}
      </td>
    </tr>
  )
}

/* -------------------------------------------------------------------------- */
/* Head button and actions                                                    */
/* -------------------------------------------------------------------------- */

/**
 * A column label as a button, for sorting or for a column menu. Inside a
 * `TableHead` with a `sort`, it shows that column’s arrow (and a faint one on
 * hover while unsorted); wire `onClick` to the sort toggle. For a menu, pass
 * it as a trigger: `<DropdownTrigger render={<TableHeadButton />}>`.
 */
export function TableHeadButton({
  sx,
  children,
  ...props
}: WithSx<React.ComponentProps<'button'>>) {
  const { sort } = React.use(HeadContext)
  // 12px, like the checkbox glyph: a 16px arrow would outweigh the 12px label.
  const Arrow = sort === 'desc' ? IconArrowDown : IconArrowUp
  return (
    <button
      type="button"
      {...props}
      {...stylex.props(stylex.defaultMarker(), styles.headButton, sx)}
    >
      {children}
      {sort !== undefined && (
        <span aria-hidden {...stylex.props(styles.sortIcon, sort ? styles.sortIconOn : null)}>
          <Arrow size={12} stroke={2.5} />
        </span>
      )}
    </button>
  )
}

/**
 * Row controls at the end of a row, such as a `⋯` menu. Hidden until the row
 * is hovered or holds focus, and while its menu is open; always shown on
 * touch screens. A `<div>` by default.
 */
export function TableActions({ render, sx, ...props }: WithSx<PartProps<'div'>>) {
  return renderElement(
    'div',
    { ...props, ...stylex.props(styles.actions, sx) },
    render,
  )
}

/* -------------------------------------------------------------------------- */
/* TanStack Table                                                             */
/* -------------------------------------------------------------------------- */

/**
 * The parts of a TanStack Table column that `columnProps` reads. Sizing and
 * pinning methods exist only when their features are registered.
 */
export interface TableColumnLike {
  getSize?: () => number
  getIsPinned?: () => 'start' | 'end' | false
  getStart?: (position?: 'start' | 'end' | 'center' | false) => number
  getAfter?: (position?: 'start' | 'end' | 'center' | false) => number
  columnDef: { meta?: { align?: TableAlign; grow?: boolean } }
}

/**
 * Reads a TanStack Table column’s width, alignment and pinning as props for
 * `TableHead` and `TableCell`:
 * `<TableCell {...columnProps(cell.column)}>`.
 */
export function columnProps(column: TableColumnLike): ColumnLayoutProps {
  const meta = column.columnDef.meta
  const pinned = column.getIsPinned?.() ?? false
  const props: ColumnLayoutProps = { align: meta?.align ?? 'start' }

  if (!meta?.grow && column.getSize) props.width = column.getSize()
  if (pinned === 'start') {
    props.pinned = 'start'
    props.offset = column.getStart?.('start') ?? 0
    // The last start column has nothing pinned after it.
    props.edge = (column.getAfter?.('start') ?? 0) === 0
  } else if (pinned === 'end') {
    props.pinned = 'end'
    props.offset = column.getAfter?.('end') ?? 0
    props.edge = (column.getStart?.('end') ?? 0) === 0
  }
  return props
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

// Stacking inside the table, which isolates itself so none of this leaks out:
// pinned columns over scrolling cells, pinned rows over both, the sticky
// header over everything.
const PINNED_COLUMN = 1
const PINNED_ROW = 2
const HEAD = 4

// Row states paint as an image over the cell's opaque surface, so a sticky
// cell stays opaque while it tints with its row.
const overlay = (color: string) => `linear-gradient(${color}, ${color})`

const densities = stylex.create({
  compact: { [tableVars.rowHeight]: tableVars.rowCompact },
  regular: { [tableVars.rowHeight]: tableVars.rowRegular },
  comfortable: { [tableVars.rowHeight]: tableVars.rowComfortable },
})

const alignStyles = stylex.create({
  start: { textAlign: 'start' },
  center: { textAlign: 'center' },
  end: { textAlign: 'end' },
})

// Hairline plus a short soft shadow on the side facing the scrolling columns.
const edgeShadowStart = `inset -1px 0 0 ${colors.borderTranslucentStrong}, 6px 0 8px -6px ${tableVars.edgeShadow}`
const edgeShadowEnd = `inset 1px 0 0 ${colors.borderTranslucentStrong}, -6px 0 8px -6px ${tableVars.edgeShadow}`

const styles = stylex.create({
  container: {
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    minWidth: 0,
    // Clips the corners; the toolbar and viewport inside are square.
    overflow: 'hidden',
    borderRadius: radii._5,
    backgroundColor: colors.bgCard,
    boxShadow: shadows.card,
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontSize: fontSizes.small,
    lineHeight: lineHeights.snug,
    color: colors.textPrimary,
  },
  viewport: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
    minWidth: 0,
    minHeight: 0,
    overflow: 'hidden',
  },
  scroller: {
    flexGrow: 1,
    minHeight: 0,
  },
  // Starts below the header, so the thumb never covers the column labels.
  scrollbarY: {
    marginTop: `calc(${tableVars.rowHeight} + ${sizes._1})`,
  },
  toolbar: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: sizes._4,
    minHeight: sizes._24,
    boxSizing: 'border-box',
    paddingInline: sizes._6,
    paddingBlock: sizes._4,
    borderColor: colors.borderTranslucentStrong,
    borderStyle: 'solid',
    borderWidth: 0,
    borderBottomWidth: { default: 0, ':first-child': borders.hairline },
    borderTopWidth: { default: 0, ':last-child:not(:first-child)': borders.hairline },
  },
  toolbarText: {
    fontSize: fontSizes.mini,
    color: colors.textTertiary,
    fontVariantNumeric: 'tabular-nums',
    whiteSpace: 'nowrap',
  },
  table: {
    width: '100%',
    borderCollapse: 'separate',
    borderSpacing: 0,
    tableLayout: 'auto',
    isolation: 'isolate',
    fontFamily: fonts.regular,
    fontFeatureSettings: fonts.features,
    fontSize: fontSizes.small,
    lineHeight: lineHeights.snug,
    color: colors.textPrimary,
    fontVariantNumeric: 'tabular-nums',
  },
  fixed: (width: number) => ({
    width,
    minWidth: '100%',
    tableLayout: 'fixed',
  }),
  cell: {
    boxSizing: 'border-box',
    height: tableVars.rowHeight,
    paddingBlock: 0,
    paddingInline: sizes._6,
    verticalAlign: 'middle',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    backgroundColor: colors.bgCard,
    // The outer columns line up with the card's 16px inset.
    paddingInlineStart: { default: sizes._6, ':first-child': sizes._8 },
    paddingInlineEnd: { default: sizes._6, ':last-child': sizes._8 },
  },
  head: {
    fontSize: fontSizes.mini,
    fontWeight: fontWeights.medium,
    color: colors.textTertiary,
    borderBottomWidth: borders.hairline,
    borderBottomStyle: 'solid',
    borderBottomColor: colors.borderTranslucentStrong,
  },
  stickyHead: {
    position: 'sticky',
    top: 0,
  },
  body: {
    // A divider under every row but the last; the toolbar or footer below
    // draws its own.
    borderBottomWidth: {
      default: borders.hairline,
      [stylex.when.ancestor(':last-child', tableRow)]: 0,
    },
    borderBottomStyle: 'solid',
    borderBottomColor: colors.borderTranslucentStrong,
    // Rows change background at once, as list rows do everywhere. Hover is
    // gated on a real pointer, or a tapped row keeps its tint on a phone.
    backgroundImage: {
      default: null,
      [stylex.when.ancestor(':hover', tableRow)]: {
        default: null,
        [media.hover]: overlay(colors.bgHover),
      },
      [stylex.when.ancestor('[data-selected]', tableRow)]: overlay(colors.bgTint),
      [stylex.when.ancestor(':is([data-selected]:hover)', tableRow)]: {
        default: overlay(colors.bgTint),
        [media.hover]: overlay(colors.bgTintHover),
      },
    },
  },
  foot: {
    fontWeight: fontWeights.medium,
    borderTopWidth: {
      default: 0,
      [stylex.when.ancestor(':first-child', tableRow)]: borders.hairline,
    },
    borderTopStyle: 'solid',
    borderTopColor: colors.borderTranslucentStrong,
  },
  width: (width: number) => ({ width }),
  layer: (z: number) => ({ zIndex: z === 0 ? null : z }),
  pinStart: (offset: number) => ({
    position: 'sticky',
    insetInlineStart: offset,
  }),
  pinEnd: (offset: number) => ({
    position: 'sticky',
    insetInlineEnd: offset,
  }),
  // Stacks under the sticky header, one row height per pinned row above.
  pinTop: (offset: number) => ({
    position: 'sticky',
    top: `calc(${tableVars.rowHeight} * ${offset + 1})`,
  }),
  pinBottom: (offset: number) => ({
    position: 'sticky',
    bottom: `calc(${tableVars.rowHeight} * ${offset})`,
  }),
  // Only while there is something scrolled under the column.
  edgeStart: {
    boxShadow: {
      default: null,
      [stylex.when.ancestor(':is([data-overflow-x]:not([data-at-x-start]))', tableViewport)]: {
        default: edgeShadowStart,
        ':dir(rtl)': edgeShadowEnd,
      },
    },
  },
  edgeEnd: {
    boxShadow: {
      default: null,
      [stylex.when.ancestor(':is([data-overflow-x]:not([data-at-x-end]))', tableViewport)]: {
        default: edgeShadowEnd,
        ':dir(rtl)': edgeShadowStart,
      },
    },
  },
  empty: {
    height: sizes._80,
    paddingInline: sizes._8,
    textAlign: 'center',
    verticalAlign: 'middle',
    whiteSpace: 'normal',
    fontSize: fontSizes.small,
    color: colors.textTertiary,
    backgroundColor: colors.bgCard,
  },
  headButton: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: sizes._2,
    flexShrink: 0,
    verticalAlign: 'middle',
    height: sizes._12,
    // The label lines up with the cells below; the hover fill reaches past it.
    // No percentage max-width: it would resolve against a wrapper that the
    // negative margins have already made too narrow, squeezing the label.
    marginInline: `calc(${sizes._3} * -1)`,
    paddingInline: sizes._3,
    borderWidth: 0,
    borderRadius: radii._3,
    backgroundColor: {
      default: 'transparent',
      ':hover': { default: null, [media.hover]: colors.bgHover },
      ':active': { default: colors.bgActive, [media.hover]: colors.bgActive },
      '[data-open]': colors.bgActive,
    },
    color: {
      default: 'inherit',
      ':hover': { default: null, [media.hover]: colors.textPrimary },
      '[data-open]': colors.textPrimary,
    },
    fontFamily: 'inherit',
    fontSize: 'inherit',
    fontWeight: 'inherit',
    lineHeight: 'inherit',
    cursor: 'default',
    outlineStyle: { default: 'none', ':focus-visible': 'solid' },
    outlineWidth: borders.ring,
    outlineOffset: `calc(${borders.ring} * -1)`,
    outlineColor: colors.focusRing,
    transitionProperty: 'background-color, color',
    transitionDuration: motion.control,
    transitionTimingFunction: motion.easeOutQuad,
  },
  // Always laid out, so the label doesn't shift when the arrow appears.
  sortIcon: {
    display: 'inline-flex',
    flexShrink: 0,
    opacity: {
      default: 0,
      [stylex.when.ancestor(':hover')]: 0.5,
      [stylex.when.ancestor(':focus-visible')]: 0.5,
      // Without hover the faint arrow is the only sign a column sorts.
      [media.noHover]: 0.5,
    },
  },
  sortIconOn: {
    opacity: 1,
    color: colors.textPrimary,
  },
  actions: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: sizes._2,
    opacity: {
      default: 0,
      [stylex.when.ancestor(':hover', tableRow)]: 1,
      [stylex.when.ancestor(':focus-within', tableRow)]: 1,
      ':has([data-open])': 1,
      [media.noHover]: 1,
    },
  },
})
