# Select

> Picks one value from a list. The list opens over the trigger with the
> current choice in place.

Source: `src/components/select.tsx`. Requires no other NyctoUI component.
npm: `@tabler/icons-react` (chevron, check, search). Built on ui-sdk's
Select (`@ui-sdk/react/select`).

## When to use

Choosing one value in a form or a toolbar from a known list: a status, an
assignee, a time zone, "Group by".

Not for: actions (use a `Dropdown`), two to five options always visible
(use a `SegmentedControl`), several values (use a `TagInput`), or a list
people search more than browse (use `Command`; a `searchable` select works
for a few dozen items).

## Good for

- Country or time zone on a profile form, with search.
- A role picker when inviting a teammate: Admin, Member, Viewer.
- Sort order in a list toolbar.
- Choosing a currency or a language in settings.

## Anatomy

```tsx
<Select>
  <SelectTrigger>
    <SelectValue />
  </SelectTrigger>
  <SelectContent>
    <SelectGroup>
      <SelectLabel />
      <SelectItem />
    </SelectGroup>
    <SelectSeparator />
    <SelectItem />
  </SelectContent>
</Select>
```

Searchable: `SelectContent searchable` holds `SelectSearch`, `SelectEmpty`
and a `SelectList` of items.

## Parts and props

Every part except `Select` takes `sx`.

| Part | Description | Props |
|---|---|---|
| `Select` | ui-sdk’s `Select` root. Renders no element. | `items` (`Record<string, string>`: labels for values, so `SelectValue` shows one before the list first opens); `value` / `defaultValue` (`Value \| null`) / `onValueChange(value, details)`; `open` / `defaultOpen` / `onOpenChange`; `disabled`; `name`. |
| `SelectTrigger` | The closed control; chevron built in. | `size` (`'sm' \| 'md' \| 'lg'`, default `'md'`). Takes `id` for a `Label`. |
| `SelectValue` | The selected item’s label. | `placeholder`: shown while nothing is selected. |
| `SelectContent` | The popup, in the top layer. | `alignItemWithTrigger` (true: opens over the trigger with the selected item in place; false: drops below like a menu); `side` (`'bottom'`), `align` (`'start'`), `sideOffset` (6), `collisionPadding` (8) when not aligned; `searchable` (leaves children as they are, for a search above a list). |
| `SelectItem` | One option, with a check when selected. | `value`, `icon` (before the label), `disabled`. |
| `SelectGroup` | Groups related options. | |
| `SelectLabel` | Heading for a group. | |
| `SelectSeparator` | Hairline between options. | |
| `SelectSearch` | An `<input>` above the list of a searchable content. | `placeholder` (`'Search…'`), `aria-label` (default `'Search'`). |
| `SelectList` | The scrolling list under a `SelectSearch`. | |
| `SelectEmpty` | Shown when the search matches nothing. | |

Types: `SelectSize`, `SelectProps`, `SelectTriggerProps`,
`SelectContentProps`, `SelectItemProps`.

## Examples

```tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'nyctoui/select'

const items = { light: 'Light', dark: 'Dark', system: 'System' }

<Select items={items} defaultValue="system">
  <SelectTrigger aria-label="Theme">
    <SelectValue />
  </SelectTrigger>
  <SelectContent>
    {Object.entries(items).map(([value, label]) => (
      <SelectItem key={value} value={value}>{label}</SelectItem>
    ))}
  </SelectContent>
</Select>
```

Groups and a placeholder:

```tsx
import { SelectGroup, SelectLabel, SelectSeparator } from 'nyctoui/select'

<Select items={assignees}>
  <SelectTrigger aria-label="Assignee">
    <SelectValue placeholder="Assign to…" />
  </SelectTrigger>
  <SelectContent>
    <SelectGroup>
      <SelectLabel>Members</SelectLabel>
      <SelectItem value="ada">Ada Lovelace</SelectItem>
      <SelectItem value="grace">Grace Hopper</SelectItem>
    </SelectGroup>
    <SelectSeparator />
    <SelectItem value="unassigned">No assignee</SelectItem>
  </SelectContent>
</Select>
```

Searchable, controlled:

```tsx
import { SelectEmpty, SelectList, SelectSearch } from 'nyctoui/select'

const [value, setValue] = React.useState<string | null>('todo')

<Select items={labels} value={value} onValueChange={setValue}>
  <SelectTrigger aria-label="Status">
    <SelectValue />
  </SelectTrigger>
  <SelectContent searchable>
    <SelectSearch placeholder="Change status…" aria-label="Search statuses" />
    <SelectEmpty>No statuses found.</SelectEmpty>
    <SelectList>
      {statuses.map((status) => (
        <SelectItem key={status.value} value={status.value} icon={status.icon}>
          {status.label}
        </SelectItem>
      ))}
    </SelectList>
  </SelectContent>
</Select>
```

With a visible label:

```tsx
<Label htmlFor="grouping">Group by</Label>
<Select items={groupings} defaultValue="status">
  <SelectTrigger id="grouping"><SelectValue /></SelectTrigger>
  <SelectContent>…</SelectContent>
</Select>
```

## Behavior and accessibility

- Opens on click, Enter, Space or the arrow keys; the selected item is
  focused. Arrow keys move, typing jumps to an item by name, Enter selects,
  Escape closes and returns focus to the trigger.
- In a searchable select, typing narrows the items while the arrow keys
  keep moving through them; `SelectEmpty` shows only under `[data-empty]`
  and stays mounted for announcements.
- Name the trigger with a `Field`, a `Label`, or `aria-label`.
- `name` submits the value through a hidden input.

## Styling

- The trigger matches `Input`: hairline border, `radii._4` corners, 24 / 32
  / 40px. The popup uses the popup surface with a `sizes._2` inset and
  `radii._4` items; items highlight instantly.
- Long labels truncate with an ellipsis in the trigger.
- Enters from `scale(0.97)` and opacity 0; respects reduced motion.
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do pass `items` so the trigger shows the label on first render.
- Do order options in a way people expect (alphabetical, or by frequency).
- Do give the select a visible label.
- Do write a placeholder that hints at the choice, like "Choose a time
  zone", not "Select…".
- Do group options with `SelectGroup` and `SelectLabel` when the list passes
  eight or so.
- Do turn on `searchable` for long lists such as countries.
- Don't use a select for fewer than three options; use a segmented control
  or switch.
- Don't use a select for actions. That’s a dropdown.
- Don't use a select for yes or no. That’s a switch or a checkbox.
