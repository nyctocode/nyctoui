# Segmented Control

> Picks one of a few options from a row of segments, with a raised panel
> that slides to the choice.

Source: `src/components/segmented-control.tsx`. Requires no other NyctoUI
component. npm: none beyond the setup packages. Built on ui-sdk's
Segmented Control (`@ui-sdk/react/segmented-control`) and its indicator.

## When to use

Two to five short options that switch a view or a setting: List / Board,
Day / Week / Month, Light / Dark / System.

Not for: more than five options or long labels (use a `Select`), on/off
(use a `Switch`), or actions (use buttons).

## Good for

- Switching a dashboard between Day, Week and Month.
- Choosing List or Grid view in a file browser.
- Picking Light, Dark or System in appearance settings.
- Choosing Monthly or Yearly billing on a pricing page.

## Parts

| Export | Renders | Notes |
|---|---|---|
| `SegmentedControl` | `<div role="radiogroup">` with the sliding indicator | Wraps ui-sdk’s `SegmentedControl`; takes its props (`orientation`, `readOnly`, `required`, `loop`, `controller`, …). |
| `SegmentedControlItem` | `<button role="radio">` + hidden native radio | Segments share the width equally. |
| `SegmentedControlSize` | type | `'sm' \| 'md' \| 'lg'`. |

## Props

### SegmentedControl

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string \| null` | | The checked item’s value, when controlled. |
| `defaultValue` | `string \| null` | | The item checked at first, when uncontrolled. |
| `onValueChange` | `(value, details) => void` | | Runs when the choice wants to change. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 24, 32 or 40px, matching `Button` and `Input`. |
| `name` | `string` | | Submits the value with a form. |
| `disabled` | `boolean` | `false` | Disables every item. |
| `loop` | `boolean` | `true` | Arrow keys wrap at the ends. |
| `sx` | `StyleXStyles` | | StyleX styles merged after the built-in ones. |

### SegmentedControlItem

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | | What the control’s value becomes when this is checked. |
| `iconOnly` | `boolean` | `false` | Squares the segment for one 16px icon. Pass `aria-label`. |
| `disabled` | `boolean` | `false` | Skips the item. |
| `sx` | `StyleXStyles` | | |

## Examples

```tsx
import { SegmentedControl, SegmentedControlItem } from 'nyctoui/segmented-control'

<SegmentedControl aria-label="Deployments" defaultValue="live">
  <SegmentedControlItem value="live">Live</SegmentedControlItem>
  <SegmentedControlItem value="previews">Previews</SegmentedControlItem>
  <SegmentedControlItem value="archived">Archived</SegmentedControlItem>
</SegmentedControl>
```

Icons only:

```tsx
import { IconLayoutGrid, IconLayoutKanban, IconList } from '@tabler/icons-react'

<SegmentedControl aria-label="Layout" defaultValue="list">
  <SegmentedControlItem value="list" iconOnly aria-label="List">
    <IconList size={16} aria-hidden />
  </SegmentedControlItem>
  <SegmentedControlItem value="board" iconOnly aria-label="Board">
    <IconLayoutKanban size={16} aria-hidden />
  </SegmentedControlItem>
  <SegmentedControlItem value="grid" iconOnly aria-label="Grid">
    <IconLayoutGrid size={16} aria-hidden />
  </SegmentedControlItem>
</SegmentedControl>
```

In a `Field`, whose label names it:

```tsx
import { Field, FieldDescription, FieldLabel } from 'nyctoui/field'

<Field>
  <FieldLabel>Density</FieldLabel>
  <SegmentedControl name="density" defaultValue="compact">
    <SegmentedControlItem value="compact">Compact</SegmentedControlItem>
    <SegmentedControlItem value="comfortable">Comfortable</SegmentedControlItem>
  </SegmentedControl>
  <FieldDescription>Row height in lists and tables.</FieldDescription>
</Field>
```

Beside a button of the same size:

```tsx
<SegmentedControl size="sm" aria-label="Range" defaultValue="week">…</SegmentedControl>
<Button size="sm">Export</Button>
```

## Behavior and accessibility

- A radio group: one Tab stop on the checked segment; arrow keys check the
  next or previous one and wrap (`loop={false}` stops at the ends);
  disabled items are skipped.
- Needs a name: `aria-label`, a `Field`, or a `Label` pointing at its `id`.
- Each item has a hidden native radio, so `name` submits with a form.

## Styling

- The track has the secondary button’s tinted fill; the checked segment
  sits on a raised card that slides between segments. It doesn’t slide on
  first paint (`[data-activation-direction="none"]`) or under reduced
  motion.
- Item states: `[data-checked]`, `[data-disabled]`; disabled is 50%
  opacity, without dimming twice when the whole control is disabled.
- Override with `sx`. No `className` or `style` props.

## Do and don't

- Do keep labels to one short word each.
- Do apply the choice immediately, as with tabs.
- Do use it for two to five options that should all be visible at once.
- Do give the control a label, visible or with `aria-label`, that says what
  the options choose.
- Do use `iconOnly` items with an `aria-label` each, and a tooltip when the
  icon alone could be read two ways.
- Don't mix icon-only and labelled segments in one control.
- Don't use it for page navigation. Each segment would really be a link.
- Don't use it for a plain on and off. That’s a switch.
- Don't squeeze in more options than fit on a phone. Use a select.
