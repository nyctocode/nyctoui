# Button

> A pill-shaped action in four variants and three sizes, with icon-only and
> loading states. `ButtonLink` is the same look on a link.

Source: `src/components/button.tsx`. Requires no other NyctoUI component.
npm: `@tabler/icons-react` (the loading spinner). Built on ui-sdk's Button.

## When to use

- **Button** for an action on the current page: save, create, open a menu,
  submit a form.
- **ButtonLink** for navigation that looks like a button: "Next: Settings",
  "View on GitHub". It renders an `<a>`, so it keeps link semantics.

Not for: navigation inside running text (use a plain link), toggles that
stay on (use a switch or checkbox), or choosing one of several options (use
a segmented control or select).

## Good for

- Save and Cancel at the foot of a settings form.
- Toolbar actions in a document editor, as small ghost buttons with icons.
- A Delete project action on a danger zone settings card.
- A Pay or Place order action at the end of a checkout.

## Parts

| Export | Renders | Notes |
|---|---|---|
| `Button` | `<button>` | Wraps ui-sdk's `Button`; takes its props (`render`, `focusableWhenDisabled`, `onClick`, …). |
| `ButtonLink` | `<a>` | Takes anchor props and `render`. |
| `ButtonVariant`, `ButtonSize` | types | `'primary' \| 'secondary' \| 'ghost' \| 'danger'`, `'sm' \| 'md' \| 'lg'`. |

## Props

### Button

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `'primary' \| 'secondary' \| 'ghost' \| 'danger'` | `'secondary'` | Visual treatment. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Height 24, 32 or 40px, the same scale as inputs and selects. |
| `iconOnly` | `boolean` | `false` | Square button for a single icon. Requires `aria-label`. |
| `loading` | `boolean` | `false` | Spinner over the label; keeps the width, blocks presses, stays focusable. |
| `disabled` | `boolean` | `false` | Dims to 50% and ignores presses. |
| `sx` | `StyleXStyles` | | StyleX styles merged after the built-in ones. |

An `onClick` that returns a promise keeps the button pending until it
settles.

### ButtonLink

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | as Button | `'secondary'` | |
| `size` | as Button | `'md'` | |
| `iconOnly` | `boolean` | `false` | Requires `aria-label`. |
| `render` | `ReactElement \| function` | | Replaces the `<a>`, for a router link: `render={<Link to="/" />}`. |
| `sx` | `StyleXStyles` | | |

Plus every `<a>` prop (`href`, `target`, `rel`, …).

## Variants

- `primary`: the one main action in a view. Near-black, near-white in dark
  mode. Use at most one per area.
- `secondary` (default): a borderless tinted fill, for everything else.
- `ghost`: transparent until hovered, for toolbars and rows of actions.
- `danger`: red, for actions that destroy something.

## Examples

```tsx
import { Button } from 'nyctoui/button'

export function Actions() {
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <Button variant="primary">Save</Button>
      <Button>Cancel</Button>
      <Button variant="ghost">Skip</Button>
      <Button variant="danger">Delete</Button>
    </div>
  )
}
```

Icons are children at `size={16}`; the gap between icon and label scales
with the size:

```tsx
import { IconDots, IconPlus } from '@tabler/icons-react'
import { Button } from 'nyctoui/button'

<Button variant="primary">
  <IconPlus size={16} />
  New issue
</Button>

<Button iconOnly variant="ghost" aria-label="More actions">
  <IconDots size={16} />
</Button>
```

Loading while an action runs:

```tsx
import * as React from 'react'
import { Button } from 'nyctoui/button'

export function SaveButton({ save }: { save: () => Promise<void> }) {
  const [saving, setSaving] = React.useState(false)
  return (
    <Button
      variant="primary"
      loading={saving}
      onClick={async () => {
        setSaving(true)
        try {
          await save()
        } finally {
          setSaving(false)
        }
      }}
    >
      Save changes
    </Button>
  )
}
```

A link that looks like a button:

```tsx
import { ButtonLink } from 'nyctoui/button'

<ButtonLink href="https://github.com/nyctocode/nyctoui" target="_blank" rel="noreferrer">
  View on GitHub
</ButtonLink>
```

With a router, pass its link through `render`, for example
`<ButtonLink render={<Link to="/settings" />}>Settings</ButtonLink>`.

As the trigger of another component, pass `Button` through that
component's `render` prop: `<DropdownTrigger render={<Button />}>`. While
the popup is open the trigger carries `data-open` and the button shows its
pressed state.

## Behavior and accessibility

- Activates with Enter and Space, like a native button.
- `iconOnly` buttons have no visible text: always pass `aria-label`.
- `loading` sets `aria-busy` and keeps the button focusable, so focus isn't
  lost when a form submits.
- `disabled` buttons are skipped by Tab. Use `focusableWhenDisabled` when a
  disabled button should still be reachable, for example to show a tooltip
  explaining why.
- `ButtonLink` is a real link: it navigates, can open in a new tab, and is
  announced as a link.

## Styling

- Override with `sx` (StyleX styles), merged last:
  `<Button sx={styles.wide}>` with `const styles = stylex.create({ wide: { width: '100%' } })`.
- No `className` or `style` props.
- States: hover and pressed tints, `[data-disabled]` at 50% opacity, the
  shared neutral focus ring, and `[data-open]` while a popup it triggers is
  open.
- Use NyctoUI's tokens (`sizes`, `colors`, …) in overrides, so the button
  stays on the grid.

## Do and don't

- Do keep one `primary` button per area; the rest are `secondary` or
  `ghost`.
- Do size every control in a row the same (`sm`, `md` or `lg`) so their
  edges line up.
- Do name the action with a verb and its object: "Save changes", "Send
  invite", "Delete project", never "OK" or "Click here".
- Do set `loading` while the action runs, so people can see it’s working and
  don’t press twice.
- Do give an `iconOnly` button an `aria-label`, and a tooltip with the same
  words for people who don’t know the icon.
- Don't put a `Button` inside a link or another button; use `ButtonLink` or
  `render` instead.
- Don't use icon sizes other than 16 inside a button (14 is fine in `sm`
  icon-only buttons).
- Don't use `danger` for an irreversible action without asking first.
  Confirm it in an alert dialog.
- Don't use a button to go to another page. Use `ButtonLink`, or a link, so
  it behaves like one.
