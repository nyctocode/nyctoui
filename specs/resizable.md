# Resizable

> Panels that share a row or a column, resized by dragging the hairline
> between them or with the keyboard.

Source: `src/components/resizable.tsx`. Requires no other NyctoUI
component. npm: none beyond the setup packages. Built on ui-sdk's Resizable
(`@ui-sdk/react/resizable`).

## When to use

Split views where people choose how much room each side gets: a file tree
beside an editor, an inbox beside a message, an editor above a terminal.

Not for: the app’s main sidebar (use `SidebarLayout`, which resizes and
collapses on its own), or a layout people never need to adjust.

## Good for

- A code editor with a file tree, the editor and a terminal below.
- An email client with a mailbox list beside a reading pane.
- A SQL tool with the query on top and results below.
- A design tool with layers on one side and the canvas in the middle.

## Anatomy

```tsx
<Resizable>
  <ResizablePanel />
  <ResizableHandle />
  <ResizablePanel />
</Resizable>
```

Give the group a size: its panels share whatever it has. A panel without a
`defaultSize` takes what is left. Groups nest, so a panel can hold a
vertical group of its own.

## Parts and props

Every part takes `sx`.

| Part | Description | Props |
|---|---|---|
| `Resizable` | The group; lays its panels out in a row or a column. | `orientation` (`'horizontal'` default, `'vertical'`); `layout` / `defaultLayout` (`number[]`, each panel’s size in percent); `onLayoutChange(layout, details)` (every frame of a drag and every key); `onLayoutCommit(layout, details)` (once, when the drag or key press ends: save here); `autoSaveId` (saves in `localStorage` and restores on the next visit; give panels an `id`); `storage` (anything with `getItem` / `setItem`, such as a cookie store); `controller`; `step` (1); `largeStep` (10); `disabled`. |
| `ResizablePanel` | One pane. Clips what overflows; put a `ScrollArea` inside for content that scrolls. | `id`; `defaultSize`, `minSize`, `maxSize` (`ResizableSize`: a number in percent, or `'240px'`, `'30%'`, `'12rem'`); `collapsible`; `collapsedSize` (0: at 0 its content leaves the tab order). |
| `ResizableHandle` | The focusable separator between two panels. | `aria-label` (name it, e.g. “Resize files”); `grip` (`false`: shows a small knob on the line); `disabled`. |

Re-exported from ui-sdk: `createResizableController`,
`resizableStorageKey`, and the types `ResizableController`,
`ResizableLayoutChangeDetails`, `ResizableLayoutCommitDetails`,
`ResizableSize`, `ResizableStorage`. Also `ResizableProps`,
`ResizablePanelProps`, `ResizableHandleProps`.

## Examples

```tsx
import { Resizable, ResizableHandle, ResizablePanel } from 'nyctoui/resizable'

<Resizable sx={styles.frame}>
  <ResizablePanel defaultSize={30} minSize={20}>Files</ResizablePanel>
  <ResizableHandle aria-label="Resize files" />
  <ResizablePanel minSize={40}>
    <Resizable orientation="vertical">
      <ResizablePanel defaultSize={65} minSize={30}>page.tsx</ResizablePanel>
      <ResizableHandle aria-label="Resize terminal" />
      <ResizablePanel minSize={20}>Terminal</ResizablePanel>
    </Resizable>
  </ResizablePanel>
</Resizable>
```

Pixel bounds and collapsing. Pixel bounds hold as the group resizes:

```tsx
<Resizable sx={styles.frame} autoSaveId="docs-outline">
  <ResizablePanel id="outline" defaultSize="200px" minSize="160px" maxSize="320px" collapsible>
    Outline
  </ResizablePanel>
  <ResizableHandle aria-label="Resize outline" />
  <ResizablePanel id="page" minSize={30}>Introduction</ResizablePanel>
</Resizable>
```

A grip, for a handle between two panels of the same color:

```tsx
<ResizableHandle grip aria-label="Resize channels" />
```

## Behavior and accessibility

- The handle is a focusable `separator` with its value and bounds. Arrow
  keys move it by `step` (1%), Shift with an arrow by `largeStep` (10%);
  Home and End move it as far as the panels allow. Vertical groups use
  ArrowUp and ArrowDown.
- A `collapsible` panel closes when dragged below half its minimum, or
  when its handle is focused and Enter is pressed; Enter again restores it.
- Escape during a drag puts the panels back.
- `disabled` fixes the handles and takes them out of the tab order.

## Styling

- The handle is a hairline with a hit area wider than it looks; a bar
  fades in while it is hovered, dragged or focused.
- Override with `sx` on any part. No `className` or `style` props.

## Do and don't

- Do set a `minSize` on every panel so content never squeezes to nothing.
- Do save with `onLayoutCommit` or `autoSaveId`, never on every change.
- Do name every `ResizableHandle` with an `aria-label`, such as "Resize
  terminal", when a layout has more than one.
- Do make a side panel `collapsible` when people often want it out of the
  way.
- Don't put more than three panels in one group; nest instead.
- Don't wrap panels in extra boxes to resize them. Put the content straight
  in `ResizablePanel`.
- Don't use resizable panels on phones. Show one panel at a time there.
