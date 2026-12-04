# Tooltip

> A short label that shows when a control is hovered or focused. Use it to
> name an icon button and show its shortcut.

Source: `src/components/tooltip.tsx`. Requires no other NyctoUI component.
npm: none beyond the setup packages. Built on ui-sdk's Tooltip
(`@ui-sdk/react/tooltip`).

## When to use

Name an icon-only button for sighted mouse and keyboard users, and show its
shortcut: "Archive E", "Bold ⌘ B".

Not for: anything people need to read (it never opens on touch, and screen
readers don’t rely on it; use a `Popover`), or interactive content.

## Good for

- Naming icon buttons in an editor toolbar, with their shortcuts.
- The full name of a truncated row in a sidebar.
- Exact time on a relative date such as "2h ago" in a feed.
- The name of a collaborator’s avatar in a document header.

## Anatomy

The shorthand covers most uses:

```tsx
<Tooltip content="Copy link" shortcut={<Kbd>C</Kbd>}>
  <Button iconOnly aria-label="Copy link" />
</Tooltip>
```

Parts, for a custom delay, offsets, or more content:

```tsx
<TooltipProvider>
  <Tooltip>
    <TooltipTrigger />
    <TooltipContent>
      <TooltipShortcut />
    </TooltipContent>
  </Tooltip>
</TooltipProvider>
```

## Parts and props

| Part | Renders | Props |
|---|---|---|
| `Tooltip` | nothing of its own; with `content`, also the trigger and bubble | `content` (the text; then `children` is the trigger element); `shortcut` (keys after the text); `side` (`'top'`), `align` (`'center'`); `open` / `defaultOpen` / `onOpenChange(open, details)`; `disabled`; `delay` (ms before opening; default the provider’s, 500); `closeOnPress` (true). |
| `TooltipProvider` | nothing | `delay` (500). Tooltips inside share it, and once one has opened, its neighbors open at once. |
| `TooltipTrigger` | `<button>` | `render`: e.g. `<Button iconOnly aria-label="…" />`. |
| `TooltipContent` | `<div>` in the top layer | `side` (`'top'`), `align` (`'center'`), `sideOffset` (6), `alignOffset` (0), `sx`. |
| `TooltipShortcut` | `<span>` | Keys after the label, a step quieter, aligned to the end. `sx`. |

## Examples

```tsx
import { IconLink } from '@tabler/icons-react'
import { Button } from 'nyctoui/button'
import { Tooltip } from 'nyctoui/tooltip'

<Tooltip content="Copy link">
  <Button iconOnly aria-label="Copy link">
    <IconLink size={16} />
  </Button>
</Tooltip>
```

A toolbar group with shortcuts. Hover one, then slide along the row:

```tsx
import { IconBold, IconItalic } from '@tabler/icons-react'
import { Kbd, KbdGroup, SpecialKeys } from 'nyctoui/kbd'
import { Tooltip, TooltipProvider } from 'nyctoui/tooltip'

const tools = [
  { label: 'Bold', key: 'B', icon: IconBold },
  { label: 'Italic', key: 'I', icon: IconItalic },
]

<TooltipProvider>
  <div role="toolbar" aria-label="Formatting">
    {tools.map(({ label, key, icon: Icon }) => (
      <Tooltip
        key={label}
        content={label}
        shortcut={<KbdGroup><Kbd>{SpecialKeys.Cmd}</Kbd><Kbd>{key}</Kbd></KbdGroup>}
      >
        <Button iconOnly size="sm" variant="ghost" aria-label={label}>
          <Icon size={16} />
        </Button>
      </Tooltip>
    ))}
  </div>
</TooltipProvider>
```

Composed from parts, opening at once and below:

```tsx
import { Tooltip, TooltipContent, TooltipShortcut, TooltipTrigger } from 'nyctoui/tooltip'

<Tooltip delay={0}>
  <TooltipTrigger render={<Button iconOnly variant="ghost" aria-label="Archive" />}>
    <IconArchive size={16} />
  </TooltipTrigger>
  <TooltipContent side="bottom" align="start">
    Archive
    <TooltipShortcut><Kbd>E</Kbd></TooltipShortcut>
  </TooltipContent>
</Tooltip>
```

## Behavior and accessibility

- Opens on hover after the delay and at once on keyboard focus; closes on
  Escape, blur, pointer leave and (by default) press.
- Never opens on touch. An icon-only trigger needs an `aria-label` matching
  the tooltip text; the tooltip is not its name.
- The trigger child must take a ref and spread props, as every NyctoUI
  control does.
- Renders in place, in the top layer; placement and flipping are automatic.

## Styling

- A small bubble in 12px text with the shortcut a step quieter. Enters
  like the other popups (scale 0.97 and fade), and skips the entrance
  when it opens instantly from a neighbor (`[data-instant]`).
- Override with `sx` on `TooltipContent` and `TooltipShortcut`. No
  `className` or `style` props.

## Do and don't

- Do keep it to a few words and a shortcut.
- Do wrap toolbars, or the whole app, in one `TooltipProvider`.
- Do add a tooltip to every icon-only button, with the same words as its
  `aria-label`.
- Do show the shortcut with the `shortcut` prop, so people can learn it.
- Don't put a tooltip on a control whose visible text already says the
  same thing.
- Don't put links or buttons inside a tooltip.
- Don't put anything people need to read to finish a task in a tooltip. It
  never opens on touch.
- Don't use a tooltip to explain why a control is disabled. Write the reason
  next to it.
