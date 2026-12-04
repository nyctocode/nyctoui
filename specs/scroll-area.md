# Scroll Area

> A native scroll container with a thin scrollbar that fades in while you
> hover or scroll, and fades away after.

Source: `src/components/scroll-area.tsx`. Requires no other NyctoUI
component. npm: none beyond the setup packages. Built on ui-sdk's Scroll
Area (`@ui-sdk/react/scroll-area`).

## When to use

A region that scrolls inside a page: a sidebar list, a log, a popover with
long content, a table wider than its column. It keeps native scrolling
(momentum, keyboard, find-in-page) and draws a quiet overlay bar instead
of the platform one.

Not for: the page itself (let the document scroll), or lists of thousands
of rows (virtualize the content; the area doesn’t).

## Good for

- A long list inside a fixed-height popover or a sidebar.
- A chat history that scrolls inside the conversation pane.
- A wide code sample or a log that scrolls sideways.
- A grid of templates inside a dialog.

## Anatomy

```tsx
<ScrollArea>
  <ScrollAreaViewport>
    <ScrollAreaContent />
  </ScrollAreaViewport>
  <ScrollAreaScrollbar>
    <ScrollAreaThumb />
  </ScrollAreaScrollbar>
</ScrollArea>
```

A scrollbar renders its own thumb, so `ScrollAreaThumb` is only needed to
style it. Leave a scrollbar out and that axis still scrolls, with no bar.

## Parts and props

Every part takes `render` and `sx`.

| Part | Description | Props |
|---|---|---|
| `ScrollArea` | Groups the viewport and scrollbars. Renders a `<div>`. | `overflowEdgeThreshold` (`number \| { xStart, xEnd, yStart, yEnd }`, default 0): pixels to scroll before an edge counts as overflowing. |
| `ScrollAreaViewport` | The element that scrolls. Renders a `<div>`; takes a `ref`. | `fade` (`true`): fades content at an edge with more to scroll to; the fade grows with the distance scrolled. |
| `ScrollAreaContent` | Wraps what scrolls, so the area can track its size. Renders a `<div>`. | Padding goes here, so the bar overlays it. |
| `ScrollAreaScrollbar` | A thin overlay bar for one axis. Renders a `<div>`. | `orientation` (`'vertical'` default, `'horizontal'`); `visibility` (`'auto'` default: on hover and scroll; `'always'`); `keepMounted` (`false`: keeps the bar in the DOM when its axis doesn’t overflow); `children` (default `<ScrollAreaThumb />`). |
| `ScrollAreaThumb` | The draggable thumb. Renders a `<div>`. | |

## Examples

The area takes its size from outside: give the root a height through `sx`,
or let a flex or grid parent size it.

```tsx
import {
  ScrollArea, ScrollAreaContent, ScrollAreaScrollbar, ScrollAreaViewport,
} from 'nyctoui/scroll-area'
import * as stylex from '@stylexjs/stylex'
import { sizes } from 'nyctoui/tokens.stylex'

const styles = stylex.create({
  frame: { height: '18rem' },
  content: { padding: sizes._8 },
})

<ScrollArea sx={styles.frame}>
  <ScrollAreaViewport>
    <ScrollAreaContent sx={styles.content}>…</ScrollAreaContent>
  </ScrollAreaViewport>
  <ScrollAreaScrollbar />
</ScrollArea>
```

Both directions, one scrollbar per axis:

```tsx
<ScrollArea sx={styles.frame}>
  <ScrollAreaViewport>
    <ScrollAreaContent><table>…</table></ScrollAreaContent>
  </ScrollAreaViewport>
  <ScrollAreaScrollbar />
  <ScrollAreaScrollbar orientation="horizontal" />
</ScrollArea>
```

A list as the content, with the bar always shown and no fade:

```tsx
<ScrollArea sx={styles.frame}>
  <ScrollAreaViewport fade={false}>
    <ScrollAreaContent render={<ul />}>
      {members.map((name) => <li key={name}>{name}</li>)}
    </ScrollAreaContent>
  </ScrollAreaViewport>
  <ScrollAreaScrollbar visibility="always" />
</ScrollArea>
```

## Behavior and accessibility

- The viewport is the native scroller, so wheel, touch, keyboard and
  find-in-page all work. It gets a focus ring when focused by keyboard.
- The bar stays while the thumb is held, even if the pointer leaves the
  area, and fades out a moment after hovering and scrolling both stop.
- Each bar shows only while its axis overflows.

## Styling

- A 10px bar inset 2px from the edge; the thumb is the primary text color
  at low opacity, a step darker on hover and again while dragged.
- The fade masks 16px at each edge with more to scroll to.
- Opacity fades use `motion.control` on the way in and linger before
  fading out.
- Override with `sx` on any part (for example `opacity` keys on the
  thumb). No `className` or `style` props.

## Do and don't

- Do put padding on `ScrollAreaContent`, not the viewport.
- Do give the area a bounded size.
- Do pick the `orientation` from the content: vertical for lists, horizontal
  for a wide row, both for a canvas.
- Do set `visibility` to keep the bar showing when people need to see
  there’s more, such as a short list that ends exactly at the edge.
- Don't nest scroll areas on the same axis.
- Don't hide the scrollbar with nothing else to show there’s more content.
