# Drawer

> A panel that slides in from the edge of the screen and can be swiped
> away, for details beside a list or a sheet on a phone.

Source: `src/components/drawer.tsx`, plus the internal helper
`src/components/dialog-layout.ts` (layout shared with `Dialog`). Requires
`button`. npm: `@tabler/icons-react` (the ×). Built on ui-sdk's Drawer
(`@ui-sdk/react/drawer`).

## When to use

- `side="right"` (default): an item’s details beside a list, filters,
  settings for a selection.
- `side="left"`: navigation on a small screen.
- `side="bottom"`: a sheet with a short list of choices on a phone, within
  thumb reach.

Not for: a decision that blocks everything (use `Dialog` or `AlertDialog`).

## Good for

- An issue’s details sliding in beside the list in a project tool, while the
  list stays visible.
- Filters on a phone in a shopping app, as a bottom sheet.
- A shopping cart that slides in from the side of a store.
- A row inspector in an admin table, with the record’s fields and history.

## Anatomy

```tsx
<Drawer>
  <DrawerTrigger />
  <DrawerContent>
    <DrawerHeader>
      <DrawerTitle />
      <DrawerCloseButton />
      <DrawerDescription />
    </DrawerHeader>
    <DrawerBody />
    <DrawerFooter>
      <DrawerClose />
    </DrawerFooter>
  </DrawerContent>
</Drawer>
```

## Parts and props

| Part | Renders | Props |
|---|---|---|
| `Drawer` | nothing | `side` (`'left' \| 'right' \| 'bottom'`, default `'right'`): the edge it slides from and is swiped back to; `open` / `defaultOpen` / `onOpenChange(open, details)`; `modal` (`true` default; `false` leaves the page usable); `disablePointerDismissal`. |
| `DrawerTrigger` | `<button>` | `render`, e.g. `<Button />`. |
| `DrawerContent` | `<div>` in the top layer, with the backdrop | `size` (`'sm' \| 'md' \| 'lg'`, default `'md'`: side drawer width 320, 400 or 560px; a bottom drawer spans the screen up to 640px); `container` (render inside another element, such as a `Phone` screen); `initialFocus`; `sx`. |
| `DrawerHeader` | `<div>` | `sx`. |
| `DrawerTitle` | `<h2>` | Names the drawer. `render`, `sx`. |
| `DrawerDescription` | `<p>` | `render`, `sx`. |
| `DrawerBody` | `<div>` | Fills the panel and scrolls. `sx`. |
| `DrawerFooter` | `<div>` | Actions pinned to the bottom, aligned to the end. `sx`. |
| `DrawerClose` | `<button>` | `render`. |
| `DrawerCloseButton` | ghost icon `Button` with × | `aria-label` (default `'Close'`), `sx`. |

Types: `DrawerSide`, `DrawerProps`, `DrawerSize`, `DrawerContentProps`.

## Examples

```tsx
import { Button } from 'nyctoui/button'
import {
  Drawer, DrawerBody, DrawerCloseButton, DrawerContent,
  DrawerHeader, DrawerTitle, DrawerTrigger,
} from 'nyctoui/drawer'

<Drawer side="right">
  <DrawerTrigger render={<Button />}>Open issue</DrawerTrigger>
  <DrawerContent>
    <DrawerHeader>
      <DrawerTitle>ENG-142 Offline mode for drafts</DrawerTitle>
      <DrawerCloseButton />
    </DrawerHeader>
    <DrawerBody>…</DrawerBody>
  </DrawerContent>
</Drawer>
```

With actions; the footer stays pinned while the body scrolls:

```tsx
import { DrawerClose, DrawerFooter } from 'nyctoui/drawer'

<DrawerContent>
  <DrawerHeader>
    <DrawerTitle>Filters</DrawerTitle>
    <DrawerCloseButton />
  </DrawerHeader>
  <DrawerBody>…</DrawerBody>
  <DrawerFooter>
    <DrawerClose render={<Button />}>Cancel</DrawerClose>
    <Button variant="primary" onClick={apply}>Apply</Button>
  </DrawerFooter>
</DrawerContent>
```

A bottom sheet with a grab handle:

```tsx
<Drawer side="bottom">
  <DrawerTrigger render={<Button />}>Sort</DrawerTrigger>
  <DrawerContent>
    <DrawerHeader>
      <DrawerTitle>Sort by</DrawerTitle>
    </DrawerHeader>
    <DrawerBody>…</DrawerBody>
  </DrawerContent>
</Drawer>
```

Navigation on the left; close it when a link is followed:

```tsx
const [open, setOpen] = React.useState(false)

<Drawer side="left" open={open} onOpenChange={setOpen}>
  <DrawerTrigger render={<Button iconOnly variant="ghost" aria-label="Menu" />}>
    <IconMenu2 size={16} />
  </DrawerTrigger>
  <DrawerContent size="sm">
    <DrawerHeader><DrawerTitle>Navigation</DrawerTitle></DrawerHeader>
    <DrawerBody>
      <a href="/inbox" onClick={() => setOpen(false)}>Inbox</a>
    </DrawerBody>
  </DrawerContent>
</Drawer>
```

## Behavior and accessibility

- Drag or swipe the panel back toward its edge to close it; a quick flick
  closes it faster. Escape and a backdrop tap close it too.
- Modal by default: focus is trapped inside and returns to the trigger on
  close; the page behind is inert and doesn’t scroll.
- `DrawerTitle` names it. Give every drawer a title and a way to close it
  from inside.
- The drawer moves its own panel and dims its own backdrop: don’t override
  `transform` or the backdrop’s opacity.

## Styling

- The panel floats 8px from the screen edges with the dialog’s surface,
  border and radius; it shares the dialog’s header, body and footer layout.
- Bottom sheets keep clear of the home indicator with
  `env(safe-area-inset-bottom)` (needs `viewport-fit=cover` in the app’s
  viewport meta).
- With reduced motion the panel appears without sliding.
- Override size and surface with `sx`. No `className` or `style` props.

## Do and don't

- Do use a bottom sheet for short choices on phones and a side drawer on
  larger screens.
- Do keep the list it belongs to visible beside a right drawer when there
  is room (`modal={false}`).
- Do give every drawer a visible close, such as `DrawerCloseButton`,
  especially when it isn’t `modal` and there’s no backdrop to click.
- Do keep the last item’s content in place while the drawer slides out, so
  it doesn’t go blank on the way.
- Do set `disablePointerDismissal` when the drawer holds a form.
- Don't put a drawer inside a drawer.
- Don't use a drawer for a short confirmation or a two-field form. That’s a
  dialog.
- Don't use a drawer for content that should push the page aside. That’s a
  resizable panel or a sidebar layout.
