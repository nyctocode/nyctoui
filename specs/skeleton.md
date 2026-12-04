# Skeleton

> A placeholder in the shape of content that is still loading, so the page
> keeps its layout when the content arrives.

Source: `src/components/skeleton.tsx`. Requires no other NyctoUI component.
npm: none beyond the setup packages. Built on ui-sdk's `renderElement` (no
behavior of its own).

## When to use

Any wait long enough to notice (over ~400ms) where you know the shape of
what is coming: a list of rows, a card, an avatar and a name.

Not for: a task with a known end, such as an upload (use `Progress`), or a
button that is waiting (use its `loading` state).

## Good for

- A feed or an inbox loading its first page of rows.
- A profile header loading its avatar and name.
- Dashboard cards waiting for their numbers.
- A product grid in a shop while images load.

## Parts

| Export | Renders | Notes |
|---|---|---|
| `Skeleton` | `<div aria-hidden>` | Takes every `<div>` prop and `render`. |
| `SkeletonShape` | type | `'block' \| 'text' \| 'pill' \| 'circle'`. |

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `shape` | `'block' \| 'text' \| 'pill' \| 'circle'` | `'block'` | A full-width 80px block with 8px corners; a full-width line of 14px text; a 32px pill (a button); a 32px circle (an avatar). |
| `render` | `ReactElement \| (props) => ReactElement` | | Renders another element, such as a `<span>` inside text. |
| `sx` | `StyleXStyles` | | StyleX styles merged after the built-in ones. Set the size here. |

## Examples

```tsx
import * as stylex from '@stylexjs/stylex'
import { Skeleton } from 'nyctoui/skeleton'
import { sizes } from 'nyctoui/tokens.stylex'

export function PostSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading post" {...stylex.props(styles.card)}>
      <div {...stylex.props(styles.header)}>
        <Skeleton shape="circle" />
        <div {...stylex.props(styles.lines)}>
          <Skeleton shape="text" sx={styles.medium} />
          <Skeleton shape="text" sx={styles.short} />
        </div>
      </div>
      <Skeleton />
    </div>
  )
}

const styles = stylex.create({
  card: { display: 'flex', flexDirection: 'column', gap: sizes._8 },
  header: { display: 'flex', alignItems: 'center', gap: sizes._6 },
  lines: { display: 'flex', flexDirection: 'column', gap: sizes._3, flexGrow: 1 },
  medium: { width: '60%' },
  short: { width: '35%' },
})
```

Swapping in content without a jump: give each row the same height whether
it holds the data or a skeleton.

```tsx
{rows === undefined
  ? Array.from({ length: 4 }, (_, i) => (
      <div key={i} {...stylex.props(styles.row)}>
        <Skeleton shape="text" sx={styles.medium} />
      </div>
    ))
  : rows.map((row) => (
      <div key={row.id} {...stylex.props(styles.row)}>{row.name}</div>
    ))}
```

## Behavior and accessibility

- Every skeleton has `aria-hidden`: empty shapes mean nothing read aloud.
  Mark the loading region with `aria-busy="true"` and a label instead, and
  clear it when the content is in.
- Skeletons breathe slowly (an opacity pulse). Under
  `prefers-reduced-motion: reduce` they hold still.

## Styling

- A tinted neutral fill on the page or a card.
- Override with `sx`, merged last: width and height belong there. No
  `className` or `style` props.

## Do and don't

- Do draw skeletons at the size of the content they stand for, so nothing
  moves when it arrives.
- Do vary the widths of `text` lines, as real text would.
- Do show about as many rows as usually load, not one or fifty.
- Don't show a skeleton for an instant wait; it flashes. Delay it or skip it.
- Don't use a skeleton for an error or an empty result; show those states.
- Don't use a skeleton when you don’t know the content’s size. Use a spinner
  or progress.
- Don't put a spinner and skeletons in the same area. Pick one way to show
  loading.
