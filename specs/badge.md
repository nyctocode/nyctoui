# Badge

> A short, non-interactive label for a status, a count or a category. Quiet
> by default; a status hue only when the badge reports one.

Source: `src/components/badge.tsx`, plus the internal helper
`src/components/tone.ts` (shared tone colors). Requires no other NyctoUI
component. npm: none beyond the setup packages. Built on ui-sdk's
`renderElement` (no behavior of its own).

## When to use

- A status on a row or heading: Deployed, Failed, In review.
- A count or a category: "3 new", "main", "Beta".

Not for: anything people press (use a `Button`), choosing between options
(use a segmented control), or a notice about the page (use a `Banner` or
`Callout`).

## Good for

- A deploy or build list in a CI dashboard, marking runs Failed or Canceled.
- An issue tracker row showing the label, such as Bug or Design.
- A billing page showing an invoice as Overdue.
- A version list in package or API docs, marking one as Latest or
  Deprecated.

## Parts

| Export | Renders | Notes |
|---|---|---|
| `Badge` | `<span>` | Takes every `<span>` prop and `render`. Carries `data-tone`. |
| `BadgeDot` | `<span aria-hidden>` | A 6px dot in the badge’s color, before the text. |
| `BadgeTone`, `BadgeVariant` | types | `'neutral' \| 'red' \| 'orange' \| 'yellow' \| 'green' \| 'blue'`, `'soft' \| 'outline'`. |

## Props

### Badge

| Prop | Type | Default | Description |
|---|---|---|---|
| `tone` | `BadgeTone` | `'neutral'` | Color. Use a hue only for status. |
| `variant` | `'soft' \| 'outline'` | `'soft'` | A tinted fill, or a hairline on a transparent fill. |
| `render` | `ReactElement \| (props) => ReactElement` | | Renders another element, such as a link: `render={<a href="…" />}`. |
| `sx` | `StyleXStyles` | | StyleX styles merged after the built-in ones. |

### BadgeDot

| Prop | Type | Default | Description |
|---|---|---|---|
| `sx` | `StyleXStyles` | | |

## Tones

- `neutral`: categories and counts.
- `blue`: information. `green`: success. `yellow` and `orange`: warnings.
  `red`: failures.

Each hue fills with a tint of its color and writes its text in a darker ink
of the same hue, so it reads on cards and popovers as well as on the page.

## Examples

```tsx
import { Badge, BadgeDot } from 'nyctoui/badge'

export function DeployStatus() {
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <Badge>Draft</Badge>
      <Badge tone="blue">
        <BadgeDot />
        In review
      </Badge>
      <Badge tone="green">
        <BadgeDot />
        Deployed
      </Badge>
      <Badge tone="red">
        <BadgeDot />
        Failed
      </Badge>
    </div>
  )
}
```

Outline, for a marker that should sit back further:

```tsx
<Badge variant="outline">Default</Badge>
<Badge variant="outline" tone="blue">Latest</Badge>
```

With an icon. Badges are the one place icons are 12px, so they fit the
20px height; hide them from assistive technology:

```tsx
import { IconCircleCheck, IconGitBranch } from '@tabler/icons-react'
import { Badge } from 'nyctoui/badge'

<Badge>
  <IconGitBranch size={12} aria-hidden />
  main
</Badge>
<Badge tone="green">
  <IconCircleCheck size={12} aria-hidden />
  Passed
</Badge>
```

## Behavior and accessibility

- Plain text: no role, not focusable (unless `render` makes it a link).
- Color never carries the status alone. Write it out ("Failed", not only a
  red dot), so it reads the same to people who can’t tell the hues apart
  and to screen readers.
- `BadgeDot` and icons marked `aria-hidden` are skipped by screen readers.

## Styling

- 20px tall, 12px medium text with tabular numbers, `radii._2` corners,
  no wrapping, `user-select: none`.
- Override with `sx` (StyleX styles), merged last. No `className` or
  `style` props.
- `[data-tone]` names the tone on the element.

## Do and don't

- Do keep badges short: one or two words, or a number.
- Do use `neutral` unless the badge reports a status.
- Do badge only the states people need to notice or act on, such as Failed,
  Overdue or Needs review. When nothing needs doing, plain text is enough.
- Do write the status out next to any dot or icon, so it doesn’t rely on
  color.
- Don't make a badge the only way to act on something; it isn’t a button.
- Don't use icons larger than 12px inside a badge.
- Don't put a green "Active" badge on every healthy row. When every row has
  one, none of them stands out; badge the exceptions.
- Don't use a badge for metadata like dates, durations or counts of things.
  Write those as secondary text.
