# Dropdown

> A menu composed from parts: actions with shortcuts, groups, submenus,
> checkbox and radio choices.

Source: `src/components/dropdown.tsx`. Requires no other NyctoUI component;
its trigger is usually a `Button` (`nyctoui/button`). npm:
`@tabler/icons-react` (check marks, submenu arrow). Built on ui-sdk's Menu.

## When to use

A list of actions or choices that opens from a trigger: "More actions" on a
row, a sort menu, a view switcher, an account menu.

Not for: choosing a value in a form (use a select), searching a long list
(use a command palette or combobox), or a panel with text fields (use a
popover; inside a menu, arrow keys move between items).

## Good for

- A row’s "More" menu in a file list, with Rename, Move and Delete.
- An account menu in an app header, with profile, settings and sign out.
- View options in a table toolbar, with checkbox items for visible columns
  and radio items for sort order.
- A "Share" menu with a submenu of people or channels.

## Anatomy

```tsx
<Dropdown>
  <DropdownTrigger />
  <DropdownContent>
    <DropdownItem>
      <DropdownShortcut />
    </DropdownItem>
    <DropdownSeparator />
    <DropdownGroup>
      <DropdownLabel />
      <DropdownCheckboxItem />
    </DropdownGroup>
    <DropdownRadioGroup>
      <DropdownRadioItem />
    </DropdownRadioGroup>
    <DropdownSub>
      <DropdownSubTrigger />
      <DropdownSubContent />
    </DropdownSub>
  </DropdownContent>
</Dropdown>
```

## Parts and props

Every part except `Dropdown`, `DropdownTrigger` and `DropdownSub` takes
`sx` (StyleX styles merged last). Items take `icon` (a 16px icon shown
before the label, tinted quieter than it).

| Part | Description | Props |
|---|---|---|
| `Dropdown` | Root; renders no element. Wraps ui-sdk's `Menu` and takes its props. | `open` / `defaultOpen` / `onOpenChange(open, details)`; `modal` (`'pointer'` default: an outside press only closes; `true` also locks scroll and makes the page inert); `onAction`. |
| `DropdownTrigger` | The button that opens the menu. Renders a plain `<button>`. Carries `data-open` while open. | `render`: pass `<Button />` for a styled trigger. |
| `DropdownContent` | The popup. | `side` (`'bottom'`), `align` (`'start'`), `sideOffset` (6), `alignOffset` (0), `collisionPadding` (8), `finalFocus`, `bare` (drops the padded list, for a custom panel). |
| `DropdownItem` | An action; closes the menu when chosen. | `onClick`, `variant` (`'default' \| 'danger'`), `disabled`, `icon`, `label` (typeahead text when children aren't plain text). |
| `DropdownLinkItem` | An item that is a link; renders `<a>`. | `href`, `render` (router link), `closeOnSelect` (true), `icon`. |
| `DropdownCheckboxItem` | Toggles; keeps the menu open. | `checked` / `defaultChecked`, `onCheckedChange(checked, details)`, `icon`. |
| `DropdownRadioGroup` | Holds radio items; one value at a time. | `value` / `defaultValue`, `onValueChange(value, details)`. |
| `DropdownRadioItem` | One choice in a radio group; keeps the menu open. | `value`, `closeOnSelect` (false), `icon`. |
| `DropdownSub` | A submenu. | `open` / `defaultOpen` / `onOpenChange`, `delay`. |
| `DropdownSubTrigger` | The item that opens a submenu; the arrow is built in. | `icon`. |
| `DropdownSubContent` | The submenu popup. | Same as `DropdownContent`. |
| `DropdownGroup` | Groups related items. | |
| `DropdownLabel` | A heading for a group. | |
| `DropdownSeparator` | A hairline divider. | |
| `DropdownShortcut` | A hint aligned to the end of an item: a shortcut, a time, a count. | |

## Examples

A row's actions menu, with a Button as trigger:

```tsx
import { IconCopy, IconDots, IconPencil, IconTrash } from '@tabler/icons-react'
import { Button } from 'nyctoui/button'
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownSeparator,
  DropdownShortcut,
  DropdownTrigger,
} from 'nyctoui/dropdown'

export function IssueActions() {
  return (
    <Dropdown>
      <DropdownTrigger render={<Button iconOnly variant="ghost" aria-label="Issue actions" />}>
        <IconDots size={16} />
      </DropdownTrigger>
      <DropdownContent align="end">
        <DropdownItem icon={<IconPencil size={16} />} onClick={() => console.log('rename')}>
          Rename…
          <DropdownShortcut>⇧R</DropdownShortcut>
        </DropdownItem>
        <DropdownItem icon={<IconCopy size={16} />}>Duplicate</DropdownItem>
        <DropdownSeparator />
        <DropdownItem icon={<IconTrash size={16} />} variant="danger">
          Delete
        </DropdownItem>
      </DropdownContent>
    </Dropdown>
  )
}
```

A labelled trigger:

```tsx
<Dropdown>
  <DropdownTrigger render={<Button />}>Options</DropdownTrigger>
  <DropdownContent>
    <DropdownItem>Rename…</DropdownItem>
    <DropdownItem variant="danger">Delete</DropdownItem>
  </DropdownContent>
</Dropdown>
```

Choices that keep the menu open:

```tsx
import * as React from 'react'
import { Button } from 'nyctoui/button'
import {
  Dropdown,
  DropdownCheckboxItem,
  DropdownContent,
  DropdownGroup,
  DropdownLabel,
  DropdownRadioGroup,
  DropdownRadioItem,
  DropdownSeparator,
  DropdownTrigger,
} from 'nyctoui/dropdown'

export function ViewMenu() {
  const [sort, setSort] = React.useState('updated')
  const [showDone, setShowDone] = React.useState(true)
  return (
    <Dropdown>
      <DropdownTrigger render={<Button />}>View</DropdownTrigger>
      <DropdownContent>
        <DropdownGroup>
          <DropdownLabel>Sort by</DropdownLabel>
          <DropdownRadioGroup value={sort} onValueChange={setSort}>
            <DropdownRadioItem value="updated">Last updated</DropdownRadioItem>
            <DropdownRadioItem value="created">Created</DropdownRadioItem>
            <DropdownRadioItem value="priority">Priority</DropdownRadioItem>
          </DropdownRadioGroup>
        </DropdownGroup>
        <DropdownSeparator />
        <DropdownCheckboxItem checked={showDone} onCheckedChange={setShowDone}>
          Show completed
        </DropdownCheckboxItem>
      </DropdownContent>
    </Dropdown>
  )
}
```

A submenu:

```tsx
<DropdownSub>
  <DropdownSubTrigger>Move to</DropdownSubTrigger>
  <DropdownSubContent>
    <DropdownItem>Backlog</DropdownItem>
    <DropdownItem>In progress</DropdownItem>
  </DropdownSubContent>
</DropdownSub>
```

## Behavior and accessibility

- Opens on click, Enter, Space or ArrowDown on the trigger. Focus moves
  into the menu; Escape or an outside press closes it and returns focus to
  the trigger.
- Arrow keys move between items and wrap. Typing jumps to an item by name.
  ArrowRight opens a submenu, ArrowLeft closes it; submenus also open on
  hover.
- Disabled items are skipped by the keyboard and can't be chosen.
- Checkbox and radio items keep the menu open, so several can be changed in
  a row.
- An icon-only trigger needs `aria-label`.
- The popup renders in place, in the browser's top layer: there is no
  portal and no z-index. Anchoring, flipping at the viewport edges and
  collision padding are automatic.

## Styling

- The popup uses the popup surface: `bgPopover`, `borderPopover`,
  `shadows.popover`, `radii._6`, with items at `radii._4` and 14px text.
- It enters from `scale(0.97)` and opacity 0 on `motion.easeOutQuad`,
  keyed on `[data-starting-style]` / `[data-ending-style]`, and respects
  reduced motion.
- Items highlight instantly (no transition) under the pointer or keyboard:
  `[data-highlighted]`. Checked items carry `[data-checked]`. Danger items
  are red.
- Data attributes: trigger `[data-open]`; content `[data-side]`,
  `[data-align]`, `[data-nested]` (submenus); items `[data-highlighted]`,
  `[data-disabled]`, `[data-checked]` / `[data-unchecked]`.
- Override with `sx` on any part. Popup content sets its own color, font
  and size, so it doesn't inherit text styles from where it is rendered.

## Do and don't

- Do use `render={<Button />}` for the trigger, so it matches the other
  controls and shows a pressed state while open.
- Do put destructive actions last, after a separator, with
  `variant="danger"`.
- Do use `DropdownShortcut` for shortcut hints, not for extra description.
- Do write each item as a short action: "Rename", "Duplicate", "Move to…".
- Do group related items with `DropdownGroup` and `DropdownSeparator` once
  the menu passes a handful of items, and keep destructive ones at the end.
- Do keep the main actions out of the menu, on visible buttons; the menu is
  for the rest.
- Don't put inputs or other focusable controls inside items; use a popover.
- Don't nest submenus more than one level deep.
- Don't use a dropdown for site navigation. Use links in a sidebar or a
  header.
- Don't put more than ten or twelve items in one menu without groups.
- Don't use a dropdown to choose a form value. That’s a select.
