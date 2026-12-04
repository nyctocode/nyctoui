# Label

> Names a control outside a Field. A press on the label reaches the
> control, whatever kind it is.

Source: `src/components/label.tsx`. Requires no other NyctoUI component.
npm: none beyond the setup packages. Built on ui-sdk's Label.

## When to use

A label for a control laid out by hand: a control in a toolbar, a settings
row, a form without `Field`. Unlike a native `<label>`, which only names
inputs, buttons and selects, `Label` names any control, such as a
segmented control or radio group, and a press on it focuses, checks or
clicks that control.

Reach for the closest part that fits first:

- In a `Field`, use `FieldLabel` (it also wires the description and error).
- Beside a checkbox or switch, use `CheckboxLabel`.
- On a slider, use `SliderLabel`.

## Good for

- Naming a segmented control or a radio group in a hand-built settings row.
- A label beside a switch in a preferences panel.
- A form laid out by hand, outside the Field part.
- Naming a slider or a color picker in an editor’s sidebar.

## Parts

| Export | Renders | Notes |
|---|---|---|
| `Label` | `<label>` | Wraps ui-sdk’s `Label`; takes its props and every `<label>` prop. |

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `htmlFor` | `string` | | The `id` of the control to name. Or put the control inside the label. |
| `disabled` | `boolean` | `false` | Dims the label to match a disabled control; the label can’t see the control’s state. |
| `render` | `ReactElement` | | Renders another element, such as a `PanelItemTitle`. It still names its control. |
| `sx` | `StyleXStyles` | | StyleX styles merged after the built-in ones. |

## Examples

```tsx
import { Input } from 'nyctoui/input'
import { Label } from 'nyctoui/label'

<div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
  <Label htmlFor="email">Email</Label>
  <Input id="email" type="email" placeholder="you@company.com" />
</div>
```

Naming a control a native label can’t, a segmented control. Pressing
"Density" focuses the selected segment, and screen readers name the group
Density:

```tsx
import { Label } from 'nyctoui/label'
import { SegmentedControl, SegmentedControlItem } from 'nyctoui/segmented-control'

<Label htmlFor="density">Density</Label>
<SegmentedControl id="density" defaultValue="compact">
  <SegmentedControlItem value="compact">Compact</SegmentedControlItem>
  <SegmentedControlItem value="comfortable">Comfortable</SegmentedControlItem>
</SegmentedControl>
```

Inline, beside a select in a toolbar:

```tsx
<div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
  <Label htmlFor="grouping">Group by</Label>
  <Select items={groupings} defaultValue="status">
    <SelectTrigger id="grouping">
      <SelectValue />
    </SelectTrigger>
    <SelectContent>…</SelectContent>
  </Select>
</div>
```

Disabled, dimmed with its control:

```tsx
<Label htmlFor="workspace-url" disabled>Workspace URL</Label>
<Input id="workspace-url" defaultValue="nyctocode" disabled />
```

## Behavior and accessibility

- Gives the control its accessible name, for any control with an `id`.
- A press on the label focuses a text field, toggles a checkbox or switch,
  and focuses the selected item of a group.
- Pass `disabled` whenever the control is disabled, so the label dims too.

## Styling

- 14px medium text in the primary text color, matching `FieldLabel`; no
  margin or layout of its own, so the surrounding layout decides spacing.
- `disabled` (`[data-disabled]`) turns the text tertiary.
- Override with `sx`, merged last. No `className` or `style` props.

## Do and don't

- Do use `FieldLabel` inside a `Field` instead.
- Do give every control a visible label or, if there is truly no room, an
  `aria-label`.
- Do point `htmlFor` at the control’s `id`, so a press on the label reaches
  the control.
- Do write the label as a noun or a short statement, like "Theme" or "Email
  me on mentions".
- Don't use a placeholder as the only label.
- Don't use a label as a heading for a group of fields. Use a heading or a
  fieldset legend.
