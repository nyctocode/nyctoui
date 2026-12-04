# Table

> Rows and columns of data that sort, select, pin and scroll both ways.
> The parts draw the table; any data source, such as TanStack Table,
> supplies the rows, state and column sizes.

Source: `src/components/table.tsx`. Requires `ScrollArea`
(`scroll-area.tsx`). npm: `@tabler/icons-react` (sort arrows),
`@tanstack/react-table` (types only: `columnProps` reads its columns, and
the file adds `align` and `grow` to its `ColumnMeta`). Plain parts render
through `renderElement` (`@ui-sdk/react/primitive`).

## When to use

Data people scan, compare and act on across columns: customers, invoices,
deployments, members, API keys.

Not for: settings rows with one control each (use `Panel`), a hierarchy
(use `Tree`), or a layout grid.

## Good for

- A list of customers in a CRM, sortable by name, plan and last seen.
- Transactions in a banking or a finance app.
- Orders in a store admin, with selection for bulk actions.
- Usage per project in a cloud console, with pinned totals.

## What it does and doesn’t do

The parts render real table elements and own the look: density, dividers,
row states, sticky header, pinned rows and columns. They hold no data and
no state. Sorting, filtering, selection, pagination and column sizes come
from your data layer; the docs use `@tanstack/react-table` v9 and pass its
values to the parts as props.

Every row is exactly one row height (32, 40 or 48px by `density`) and cells
stay on one line, so a long table is easy to scan, rows pin at known
offsets and a virtualizer can place rows without measuring them. Text that
doesn’t fit truncates in a table with a `width`, and widens the column in
one without.

## Anatomy

```tsx
<TableContainer>
  <TableToolbar />          {/* optional, above or below */}
  <TableViewport>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>
            <TableHeadButton />
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>
            <TableActions />
          </TableCell>
        </TableRow>
        <TableEmpty />      {/* in place of the rows */}
      </TableBody>
      <TableFooter />
    </Table>
  </TableViewport>
</TableContainer>
```

## Parts and props

Every part takes `sx`; the plain `<div>` and `<span>` parts also take
`render`.

Column layout props, on `TableHead` and `TableCell`: `align` (`'start'`
default, `'center'`, `'end'`: use `end` for numbers); `width` (px; holds
exactly in a table with a `width`); `pinned` (`'start' | 'end' | false`:
sticks while the table scrolls sideways); `offset` (px from the pinned
side: the widths of the pinned columns before it); `edge` (marks the
pinned column next to the scrolling ones, which shows a divider and shadow
while content scrolls under it).

| Part | Description | Props |
|---|---|---|
| `TableContainer` | The card: surface, ring and rounded corners. A `<div>`. | |
| `TableViewport` | Scrolls the table both ways with overlay scrollbars. A `<div>`; cap its height with `sx`. | `viewportRef` (the scrolling element, for a virtualizer; `ref` reaches the outer frame). |
| `TableToolbar` | A row of controls above or below the table, with a divider on the side touching it. | |
| `TableToolbarText` | Quiet 12px text for a toolbar, such as a count. | |
| `Table` | A `<table>`. | `density` (`'compact'` 32px, `'regular'` 40px default, `'comfortable'` 48px); `width` (total px, such as `table.getTotalSize()`; switches to a fixed layout and still fills the container). |
| `TableHeader` | A `<thead>`. | `sticky` (`true`). |
| `TableBody` | A `<tbody>`. | |
| `TableFooter` | A `<tfoot>` in medium weight, for totals. | |
| `TableRow` | A `<tr>`; body rows highlight on hover. | `selected` (tints the row and sets `data-selected`); `pinned` (`'top' \| 'bottom' \| false`); `pinOffset` (pinned rows between this one and its edge). |
| `TableHead` | A `<th scope="col">`. | The column layout props; `sort` (`'asc' \| 'desc' \| false`: sets `aria-sort` and the arrow of a `TableHeadButton` inside; leave it out on columns that don’t sort). |
| `TableHeadButton` | A column label as a `<button>`, for sorting or as a menu trigger. | |
| `TableCell` | A `<td>` that stays on one line. | The column layout props. |
| `TableActions` | Row controls, hidden until the row is hovered or focused or their menu is open; always shown on touch screens. | |
| `TableEmpty` | One full-width row of centered, muted text in place of the rows. A `<tr>`. | `colSpan` (the number of columns). |

`columnProps(column)` is a function, not a part: it reads a TanStack
column (`getSize`, `getIsPinned`, `getStart`, `getAfter` when their
features are registered, and `meta.align`, `meta.grow`) into `TableHead`
and `TableCell` props. Spread it on the column’s head and every cell so
header, cells and pinned offsets agree to the pixel.

Types: `TableDensity`, `TableAlign`, `TableSortDirection`, `TableProps`,
`TableHeaderProps`, `TableRowProps`, `TableHeadProps`, `TableCellProps`,
`TableViewportProps`, `TableColumnLike`.

## Examples

Static data:

```tsx
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableHeader, TableRow, TableViewport,
} from 'nyctoui/table'

<TableContainer>
  <TableViewport>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Company</TableHead>
          <TableHead align="end">Seats</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {customers.map((customer) => (
          <TableRow key={customer.id}>
            <TableCell>{customer.company}</TableCell>
            <TableCell align="end">{customer.seats}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </TableViewport>
</TableContainer>
```

With TanStack Table, sized and sortable:

```tsx
import {
  columnSizingFeature, createColumnHelper, rowSortingFeature, tableFeatures, useTable,
} from '@tanstack/react-table'
import { TableEmpty, TableHeadButton, columnProps } from 'nyctoui/table'

const features = tableFeatures({ columnSizingFeature, rowSortingFeature })
const helper = createColumnHelper<typeof features, Customer>()
const columns = helper.columns([
  helper.accessor('company', { header: 'Company', size: 200, meta: { grow: true } }),
  helper.accessor('seats', { header: 'Seats', size: 90, meta: { align: 'end' } }),
])

const table = useTable({ features, columns, data })

<Table width={table.getTotalSize()}>
  <TableHeader>
    {table.getHeaderGroups().map((group) => (
      <TableRow key={group.id}>
        {group.headers.map((header) => (
          <TableHead key={header.id} {...columnProps(header.column)} sort={header.column.getIsSorted()}>
            <TableHeadButton onClick={header.column.getToggleSortingHandler()}>
              <table.FlexRender header={header} />
            </TableHeadButton>
          </TableHead>
        ))}
      </TableRow>
    ))}
  </TableHeader>
  <TableBody>
    {table.getRowModel().rows.length === 0 ? (
      <TableEmpty colSpan={columns.length}>No customers match.</TableEmpty>
    ) : (
      table.getRowModel().rows.map((row) => (
        <TableRow key={row.id}>
          {row.getAllCells().map((cell) => (
            <TableCell key={cell.id} {...columnProps(cell.column)}>
              <table.FlexRender cell={cell} />
            </TableCell>
          ))}
        </TableRow>
      ))
    )}
  </TableBody>
</Table>
```

A toolbar and row actions:

```tsx
import { TableActions, TableToolbar, TableToolbarText } from 'nyctoui/table'

<TableContainer>
  <TableToolbar>
    <Input size="sm" placeholder="Filter…" aria-label="Filter customers" />
    <TableToolbarText>{rows.length} customers</TableToolbarText>
  </TableToolbar>
  <TableViewport>
    <Table density="compact">
      …
      <TableCell align="end">
        <TableActions>
          <Button variant="ghost" size="sm" iconOnly aria-label={`Edit ${row.company}`}>
            <IconPencil size={16} />
          </Button>
        </TableActions>
      </TableCell>
    </Table>
  </TableViewport>
</TableContainer>
```

For thousands of rows, virtualize the body with
`@tanstack/react-virtual`, pointing it at `viewportRef`; every row is one
known height, so pass it as the estimate.

## Behavior and accessibility

- Real `<table>` markup: headers are `<th scope="col">`, and sorted columns
  carry `aria-sort`. Sort through a `TableHeadButton`, so the header is a
  focusable button.
- Selected rows carry `data-selected`; pair them with a `Checkbox` in the
  first cell, named per row (“Select Northwind”).
- Name icon-only buttons in `TableActions` per row. Actions are revealed
  on hover and on focus, so keyboard users reach them.

## Styling

- Row heights 32 / 40 / 48px; 14px cells with tabular figures; hairline
  dividers. The header is 12px medium tertiary text and sticks while the
  viewport scrolls.
- Pinned columns and rows show a divider and shadow only while content
  passes under them.
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do right-align numbers (`align="end"`).
- Do show `TableEmpty` with a reason and, where it helps, a way out (“No
  customers match. Clear filters”).
- Do pick the `density` from how people read the data: compact for scanning
  many rows, comfortable for a few rich ones.
- Do make a row open with a link or a button in its main cell. A click on
  the whole row can’t be reached by keyboard.
- Do keep IDs, emails and other long values on one line, and give their
  columns enough width.
- Do show the data as a list on phones when it’s read mostly there.
- Don't put multi-line content in a cell; link to a detail view instead.
- Don't use a table for items that don’t share the same columns. Use a list
  or cards.
- Don't put a status badge in every row. Use plain text and badge only the
  exceptions.
- Don't put a button or a filter inside the header of a sortable column; it
  ends up inside the sort button.
- Don't turn on every feature at once. Add sorting, pinning or selection
  when the task needs it.
