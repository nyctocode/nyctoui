# Tree

> Nested, expandable rows for a sidebar, with arrow-key navigation and
> optional drag and drop. Built from sidebar rows.

Source: `src/components/tree.tsx`. Requires `Sidebar` (`sidebar.tsx`, and
through it `Button`, `Drawer`, `Resizable` and `ScrollArea`). npm:
`@tabler/icons-react` (chevron, drag handle), `@dnd-kit/core` (drag and
drop), `react-dom`. Built on ui-sdk's Tree (`@ui-sdk/react/tree`).

## When to use

A hierarchy people browse and rearrange in a sidebar: folders, documents
and sub-pages, projects and their views.

Not for: a flat list of links (use `Sidebar` items), a hierarchy shown as
data with columns (use `Table`), or two levels that never change (use
`Accordion` or sidebar groups).

## Good for

- A file tree in a code editor or a cloud drive.
- Pages and subpages in a notes or a wiki app, with drag to reorder.
- A folder list in an email client.
- Categories and subcategories in a store admin.

## Anatomy

```tsx
<Tree>
  <TreeItem>
    <TreeItem />
  </TreeItem>
</Tree>
```

Usually placed inside a `Sidebar`’s `SidebarContent`, whose rows it reuses.

## Props

### Tree

A nested list with the `tree` role. Give it an `aria-label`.

| Prop | Type | Default | Description |
|---|---|---|---|
| `expanded` | `ReadonlyArray<string>` | | Ids of the expanded items, when controlled. |
| `defaultExpanded` | `ReadonlyArray<string>` | | Ids expanded on first render, when uncontrolled. |
| `onExpandedChange` | `(expanded: string[]) => void` | | Called when an item opens or closes. |
| `onMove` | `(move: TreeMove) => void` | | Called with `{ id, parentId, index }` when an item is dropped somewhere new. Passing it turns dragging on. |
| `canMove` | `(move: TreeMove) => boolean` | | Return `false` to refuse a drop. |
| `sx` | `StyleXStyles` | | StyleX styles merged after the built-in ones. |

### TreeItem

| Prop | Type | Default | Description |
|---|---|---|---|
| `id` | `string` | | Unique within the tree; identifies the item in `expanded`. |
| `label` | `ReactNode` | | The row’s text. |
| `textValue` | `string` | | Plain-text name for typeahead and move announcements, when `label` isn’t a string. |
| `icon` | `ReactNode` | | Icon before the label. |
| `expandedIcon` | `ReactNode` | | Shown instead of `icon` while expanded. |
| `render` | `ReactElement \| function` | | Makes the row a link. Without it the row toggles the item. |
| `active` | `boolean` | | Marks the row as the current page. |
| `actions` | `ReactNode` | | Trailing controls, shown on hover or focus. |
| `collapsible` | `boolean` | `true` | `false` for a parent that always shows its children. |
| `draggable` | `boolean` | `true` | `false` pins the item. Needs `onMove` on the tree. |
| `droppable` | `boolean` | `true` | `false` for an item that can’t take children, such as a file. |
| `onClick` | `(event) => void` | | Called when the row is pressed. |
| `children` | `ReactNode` | | Nested `TreeItem`s. An item with children can expand. |
| `sx` | `StyleXStyles` | | |

### Also exported

- `TreeMove`: `{ id, parentId: string | null, index }`. `index` counts the
  new parent’s children without the moved item, so remove it first, then
  insert.
- `moveTreeItem(items, move)`: applies a move to nested `{ id, children }`
  data and returns a new array. Use it in `onMove`.
- Types `TreeProps`, `TreeItemProps`.

## Examples

```tsx
import { Tree, TreeItem } from 'nyctoui/tree'
import { IconFolder, IconFolderOpen } from '@tabler/icons-react'

<Tree aria-label="Folders" defaultExpanded={['design']}>
  <TreeItem
    id="design"
    label="Design"
    icon={<IconFolder size={16} />}
    expandedIcon={<IconFolderOpen size={16} />}
  >
    <TreeItem id="brand" label="Brand" />
  </TreeItem>
</Tree>
```

Links, the current page and row actions:

```tsx
<Tree aria-label="Pages" expanded={expanded} onExpandedChange={setExpanded}>
  <TreeItem
    id="handbook"
    label="Handbook"
    render={<Link to="/handbook" />}
    active={pathname === '/handbook'}
    actions={
      <Button variant="ghost" size="sm" iconOnly aria-label="Add page" onClick={() => addChild('handbook')}>
        <IconPlus size={16} />
      </Button>
    }
  >
    <TreeItem id="onboarding" label="Onboarding" render={<Link to="/handbook/onboarding" />} />
  </TreeItem>
</Tree>
```

Drag and drop. The tree reports the move and leaves the data to you:

```tsx
import { moveTreeItem } from 'nyctoui/tree'

const [items, setItems] = React.useState(initial)

function renderItem(item: Item) {
  return (
    <TreeItem key={item.id} id={item.id} label={item.title} droppable={item.kind === 'folder'}>
      {item.children?.map(renderItem)}
    </TreeItem>
  )
}

<Tree aria-label="Files" onMove={(move) => setItems((current) => moveTreeItem(current, move))}>
  {items.map(renderItem)}
</Tree>
```

## Behavior and accessibility

- Follows the WAI-ARIA tree view pattern: each row is a `treeitem` with
  `aria-level`, `aria-posinset` and `aria-setsize`; branches add
  `aria-expanded` and own a `group` of children.
- One Tab stop: Tab lands on the current page, the row focused last, or
  the first row. A row’s actions come next in the tab order, for that row
  only.
- ArrowUp / ArrowDown move through visible rows; ArrowRight opens a branch
  or steps into it; ArrowLeft closes it or steps out to the parent; Home
  and End jump to the ends; `*` opens every sibling branch; typing jumps
  by name; Enter toggles a row or follows its link.
- With `onMove`, Space picks a row up; ArrowUp / ArrowDown step through
  every place it can go; Space or Enter drops it; Escape puts it back.
  Moves are announced.
- Dragging with a pointer: a line shows where the item lands, the
  pointer’s horizontal position picks the level, and a ring means it goes
  inside that row. Resting on a closed folder opens it. An item can never
  be dropped into itself or its descendants.

## Styling

- Rows are sidebar rows: 32px, `radii._4`, highlighting instantly; the
  active row keeps its fill on hover. Children indent one step per level.
- A dropped row flashes briefly.
- Override with `sx`. No `className` or `style` props.

## Do and don't

- Do control `expanded` when the open state should follow the route or be
  saved.
- Do set `droppable={false}` on leaves that can’t hold children.
- Do give each item a clear label and an icon that shows its type, such as
  folder or file.
- Do open the branches people need first with `defaultExpanded`.
- Do check moves in `canMove`, so items can only be dropped where they
  belong.
- Don't nest more than four or five levels in a sidebar.
- Don't use a tree for a flat list. Use a sidebar or a list.
