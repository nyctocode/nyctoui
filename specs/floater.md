# Floater

> A bar or a button that floats over a page and rests against its edges.
> Drag or throw it to another spot, and it settles on the closest one
> allowed.

Source: `src/components/floater.tsx`. Requires no other NyctoUI component.
npm: `@tabler/icons-react` (the grip glyph). Built on `@ui-sdk/core`
(`bindDrag`, `announce`, and the velocity and projection helpers from
`@ui-sdk/core/gesture`); ui-sdk has no component of its own for it.

## When to use

Controls that stay in reach over content people are looking at, and that
they should be able to move out of the way: the controls of a call or a
screen share, a floating action button, a recording bar, a markup toolbar.

Not for: a menu or a form that belongs to a trigger (use `Dropdown`,
`Popover` or `Dialog`), a notice (use `Toast`), or actions that need a
fixed place on the page.

## Good for

- The controls of a video call or a screen share, kept above the shared
  content and moved out of the way.
- A floating action button in a notes or mail app, such as “New note”,
  which people can throw into another corner.
- A recording bar with a timer and a Stop button, while someone captures
  their screen.
- A markup toolbar beside a document or an image under review.

## Anatomy

```tsx
<Floater>
  <FloaterHandle />
  {/* buttons, a timer, a status */}
</Floater>
```

Without a `FloaterHandle` the whole floater drags, and a press that doesn’t
move still clicks the button under it. With one, only the handle drags.

## Where it rests

A pinned placement is `{ side, offset }`: the edge it rests against, and
where along it from 0 (the left or top end) to 1 (the right or bottom end).
An unpinned one is `{ x, y }`, each from 0 to 1 across the room it moves in,
so it keeps its place in proportion as that room resizes.
Props also take the names `'top-left'`, `'top'`, `'top-right'`,
`'right'`, `'bottom-right'`, `'bottom'`, `'bottom-left'` and `'left'`.

Two props pin it, and they combine:

- `sides` picks the edges it may rest against (all four by default).
  `sides={false}` pins it to nothing: it rests wherever it is dropped,
  inside the insets, and `snap` is ignored.
- `snap` picks the spots along each edge: `'start'`, `'center'`, `'end'`
  (all three by default). `snap={false}` lets it rest wherever it was
  dropped along the edge.

Dropped anywhere, it glides to the closest allowed spot, projected from how
fast it was thrown. Pinned with `sides={['bottom']}` and dragged from the
bottom-right corner to the middle of the page, it lands at the bottom
center; with `snap={false}` too, it stays where it was let go along the
bottom.

```tsx
<Floater sides={['bottom']} />                     // bottom left, center or right
<Floater snap={['center']} />                      // the middle of any edge
<Floater snap={['start', 'end']} />                // the four corners
<Floater sides={['left', 'right']} snap={false} /> // anywhere along the sides
<Floater sides={false} />                          // anywhere at all
```

## Where it moves

Over the page by default: the viewport, in the top layer. `contained`
moves it within its nearest positioned ancestor instead. `boundary` takes a
ref to any other element to move within, such as the canvas of an editor
beside its sidebar: it rests against that element's edges, can't be dragged
out of it, and follows it as it scrolls or resizes.

```tsx
const canvas = React.useRef<HTMLDivElement>(null)

<div style={{ position: 'relative' }}>
  <Sidebar />
  <div ref={canvas}>…</div>
  <Floater contained boundary={canvas} variant="plain">…</Floater>
</div>
```

## Parts and props

Every part takes `sx`.

| Part | Description | Props |
|---|---|---|
| `Floater` | The floating layer. Draws a raised pill around its contents unless `plain`. A `<div>`. | `placement` / `defaultPlacement` (`FloaterPlacement` or a name; `'bottom-right'` default); `onPlacementChange(placement, { reason: 'drag' \| 'keyboard' })`; `sides` (`FloaterSide[]` or `false`; all four); `snap` (`FloaterStop[]` or `false`; `['start', 'center', 'end']`); `contained` (`false`: floats inside its nearest positioned ancestor instead of over the page); `boundary` (`RefObject<HTMLElement \| null>`, the element it moves within); `inset` (`sizes._8`, the gap to the edges; safe areas are added over the page); `variant` (`'surface'` default, `'plain'` for a single button); `disabled`. Name it with `aria-label`. |
| `FloaterHandle` | The grip that drags the floater. | `aria-label` (`'Move'`); `children` (replaces the grip glyph, which turns with the floater). |

Types: `FloaterPlacement` (`FloaterEdgePlacement \| FloaterFreePlacement`),
`FloaterEdgePlacement`, `FloaterFreePlacement`, `FloaterPlacementName`, `FloaterSide`,
`FloaterStop`, `FloaterPlacementChangeDetails`, `FloaterProps`,
`FloaterHandleProps`.

## Examples

Call controls over a stage, pinned to the top and bottom:

```tsx
import { Button } from 'nyctoui/button'
import { Floater, FloaterHandle } from 'nyctoui/floater'

<div style={{ position: 'relative', height: 320 }}>
  <Floater contained defaultPlacement="bottom" sides={['top', 'bottom']} aria-label="Call controls">
    <FloaterHandle />
    <Button iconOnly variant="ghost" aria-label="Mute"><IconMicrophone size={16} /></Button>
    <Button iconOnly variant="ghost" aria-label="Share screen"><IconScreenShare size={16} /></Button>
    <Button variant="danger"><IconPhoneOff size={16} />Leave</Button>
  </Floater>
</div>
```

A floating action button that keeps to the corners:

```tsx
<Floater variant="plain" snap={['start', 'end']}>
  <Button iconOnly size="lg" variant="primary" aria-label="New note">
    <IconPlus size={16} />
  </Button>
</Floater>
```

Controlled, to save where people left it:

```tsx
const [placement, setPlacement] = React.useState<FloaterPlacement>({ side: 'bottom', offset: 1 })

<Floater placement={placement} onPlacementChange={setPlacement}>…</Floater>
```

## Behavior and accessibility

- Mouse, pen and touch all drag it. The drag starts after the pointer
  moves 3px, so a tap still presses the button under it, and a drag never
  clicks what it ends on. Fields inside keep their own press.
- Over the page it opens in the top layer (`popover="manual"`), so it sits
  above the page with no z-index, and modal dialogs opened later cover it.
  `contained` floats it with `position: absolute` instead.
- It keeps its spot as the window, the container or its own size changes.
- On a left or right edge the `surface` lays its contents out in a
  column. The root carries `data-side`, `data-orientation`,
  `data-dragging` and `data-disabled` for styles of your own.
- A focused `FloaterHandle` moves the floater to the next spot with the
  arrow keys; from any control inside, Alt with an arrow does the same,
  which is how a floater without a handle moves. With `snap={false}` an
  arrow along the edge slides it 48px, and unpinned an arrow moves it 48px
  in any direction. Each move is announced, such as
  “Moved to bottom right”. Escape during a drag puts it back.
- `disabled` fixes it in place: no dragging and no keys.

## Styling

- `surface` is a popup surface (`bgPopover`, `borderPopover`,
  `shadows.popover`) shaped as a pill with a 4px inset, so pill buttons
  nest in its curve. `plain` draws nothing.
- A drop glides onto its spot on the sheet curve (`motion.drawer`,
  `motion.easeDrawer`); under reduced motion it moves at once. It fades
  and scales in from 0.97 when it mounts.
- Override with `sx` on either part. No `className` or `style` props.

## Do and don't

- Do name the floater with `aria-label`, such as “Call controls”, so it
  reads as one group.
- Do add a `FloaterHandle` when the floater holds fields or many buttons,
  so a press on them never starts a drag.
- Do limit `sides` to where it can’t cover what people work on, such as
  `['top', 'bottom']` for a bar over a slide.
- Do save the placement from `onPlacementChange` when people should find
  it where they left it.
- Don't use a floater for a menu or a dialog. Those belong to a trigger.
- Don't show more than one floater on a page. Two of them fight over the
  same corners.
- Don't put primary page actions only in a floater. It can end up
  anywhere, so the action needs a fixed home too.
